# 扩展点 {#session-extending}

会话是一个日志和关于它的一些规则。
本页列出了您可以在这些规则上构建而无需更改 Spring AI 的内容：您自己的事件类型、从日志派生的状态、会话 advisor 周围的 advisor、装饰的服务和您自己的存储。

## 您自己的事件类型 {#session-extending-event-types}

事件类型是一个名称。
`EventType.of(name)` 给您一个，每个存储都保留它。

```java
static final EventType AUDIT = EventType.of("ACME.AUDIT");

sessionService.appendEvent(SessionEvent.builder()
    .sessionId(sessionId)
    .type(AUDIT)
    .payload("action", "exported")
    .build());

// 该类型的每个事件，最旧的在前
List<SessionEvent> audits = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(AUDIT)).build());
```

- 名称由大写字母、数字、`_` 和 `.` 组成，以字母开头，最多 64 个字符。
- 以您自己的前缀开始，如上面的 `ACME.`。
  Spring AI 可能在以后的版本中添加事件类型，前缀将您的与它们分开。
- 数据进入 payload，一个存储为 JSON 的 map。
- 您自己类型的事件不是对话的一部分。
  `EventFilter.active()`，会话 advisor 和压缩的读取，只选择消息事件，所以这样的事件永远不会发送给模型，压缩既不读取也不覆盖它。
- 从整个日志读取您的事件，如上所述。
  活动视图不是寻找它们的地方：带有 `activeView(true)` 的过滤器只返回在最新压缩后追加的事件。
- 像每个事件一样，它在会话存在期间永不更改或删除。

## 状态作为最新事件 {#session-extending-state}

日志是仅追加的，所以变化的状态不是更新的字段。
它是某个类型的最新事件：谁持有会话，它在等待什么，它使用了多少。
读取它是按类型的一次读取：

```java
List<SessionEvent> newest = sessionService.getEvents(sessionId,
    EventFilter.builder().eventTypes(Set.of(CLAIM)).lastN(1).build());
```

写入它必须对同时读取相同状态的第二个写入者安全。
带版本的 `appendEvents` 做到这一点：它只在日志自读取版本以来没有更改时追加，如[乐观并发](/spring/spring-ai/api/session/concepts#optimistic-concurrency)所述。

```java
for (int attempt = 0; attempt < 3; attempt++) {
    long version = sessionService.getEventVersion(sessionId);       (1)
    Optional<SessionEvent> current = newestClaim(sessionId);        (2)
    if (current.isPresent() && !isFree(current.get())) {
        throw new IllegalStateException("The session is taken");
    }
    SessionEvent claim = SessionEvent.builder().sessionId(sessionId).type(CLAIM).payload("owner", me).build();
    if (sessionService.appendEvents(sessionId, List.of(claim), version)) {   (3)
        return;
    }
}
throw new IllegalStateException("The session kept changing");       (4)
```

1. 首先版本。
2. 然后是决策依赖的内容。
3. `false` 意味着另一个写入者在此期间追加了：再次读取并再次决策。
4. 限制尝试次数：持续移动的日志不能永远占用调用者。

三条规则使这安全：

- **只使用版本检查的 `appendEvents` 写入状态事件。**
  在使用相同版本追加的多个写入者中，恰好一个被追加。
  每个存储都保证它，存储库契约测试检查它。
  普通的 `appendEvent` 没有检查，总是落地，所以一个对状态事件使用它的写入者为所有写入者打破规则。
- **在外围事务之外运行它。**
  自动配置的 `JdbcSessionRepository` 在应用程序的事务管理器中运行，当该管理器在同一个 `DataSource` 上时，所以调用者的事务包括在其中进行的会话调用。
  在具有可重复读或更高隔离级别（MySQL 和 MariaDB 的默认值）的事务内部，读取的版本看不到另一个写入者同时提交的内容。
  然后每次尝试都读取相同的旧版本并失败，在某些数据库上，失败的写入会抛出异常而不是返回 `false`。
- **预期任何追加都会移动版本**，不仅是另一个状态事件：memory advisor 存储的消息，或压缩。
  这就是为什么循环再次读取状态，不会在第一个 `false` 时放弃。

## 会话 advisor 周围的 advisor {#session-extending-advisors}

您自己的 advisor 从其他的顺序中获得其位置。
较低的顺序运行在更外面。

| Advisor | 顺序 | 运行 |
| --- | --- | --- |
| `SessionTurnAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 200` | 每次 `ChatClient` 调用一次，围绕工具调用循环。 |
| `ToolCallingAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 300` | 循环本身。 |
| `SessionMemoryAdvisor.DEFAULT_ORDER` | `HIGHEST_PRECEDENCE + 1000` | 每个循环回合一次。 |

所以顺序低于 `SessionTurnAdvisor.DEFAULT_ORDER` 的 advisor 看到整个轮次，包括会话 advisor，顺序高于循环的在每个回合运行。
表格给出默认值。
您以另一个顺序注册的工具调用循环会随之移动那一行，没有循环的 `ChatClient` 没有回合。

`SessionContexts` 从 advisor 上下文读取会话 advisor 读取的内容，这样您的 advisor 可以像它们一样命名和创建会话：

```java
public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
    String sessionId = SessionContexts.sessionId(request.context());                          (1)
    sessionService.findOrCreate(SessionContexts.createRequest(sessionId, request.context())); (2)
    // ... 在轮次之前
    ChatClientResponse response = chain.nextCall(request);
    // ... 在轮次之后
    return response;
}
```

1. 调用的会话 id；当调用没有时抛出 `IllegalStateException`。
2. 在 `SessionTurnAdvisor` 之前运行的 advisor 自己创建会话，使用相同的元数据。

这是阻塞路径。
在 `adviseStream` 中，轮次之后的工作属于返回的 flux，例如在 `doOnComplete` 中：放在 `chain.nextStream(request)` 之后的代码在 flux 组装时运行，在轮次之前。

上下文键是 `SessionMemoryAdvisor` 的常量：会话 id、会话元数据，以及 memory advisor 为请求和回复存储的事件的 id，如[上下文键](/spring/spring-ai/api/session/chat-client#session-chat-client-keys)列出的。

## 装饰服务 {#session-extending-service}

`SessionService` 是一个接口，会话 advisor 接受一个。
装饰器向每次读取和写入添加横切关注点，例如授权。
使用 Spring Boot，声明一个 `SessionServiceDecorator` bean：

```java
@Bean
SessionServiceDecorator authorizingSessionService() {
    return sessionService -> new AuthorizingSessionService(sessionService);
}
```

- **装饰器只应用于自动配置的服务。**
  当上下文恰好持有一个 `SessionRepository` bean（JDBC 启动器贡献）时，Spring AI 创建它。
  您自己的 `SessionService` bean 替换它，您在 `InMemorySessionRepository` 上手动构建的服务也是：装饰器不应用于任一个，所以自己包装这样的服务。
- **最后一个装饰器是最外面的。**
  装饰器按 bean 顺序应用：第一个包装服务本身，每个下一个包装结果。
  因此调用首先通过最后一个装饰器。
  必须在其他之前检查的装饰器给予最低优先级。

## 您自己的存储 {#session-extending-repository}

[实现存储库](/spring/spring-ai/api/session/jdbc#session-jdbc-custom)描述了 `SessionRepository` 的契约。
`spring-ai-test` 中的 `AbstractSessionRepositoryContractTests` 检查它：子类化它并返回您的存储库。
在它的测试中有本页的规则，存储必须遵守：您自己类型的事件通过存储，包括最长长度的名称；按类型读取返回该类型的事件；在使用相同版本追加的多个写入者中，恰好一个被追加。
