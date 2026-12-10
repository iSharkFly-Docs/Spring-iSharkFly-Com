# Session Memory {#Session}

Session memory 将对话保存为事件的仅追加日志，并从该日志的视图构建模型看到的提示。
[Chat Memory](/spring/spring-ai/api/chat-memory) 为每个对话 ID 存储一个扁平的消息列表，而 session 添加了 agent 在长对话中需要的内容：

- **结构化事件。**
  每条消息都是一个 `SessionEvent`，具有 ID、时间戳、其 session 和元数据；其他事件类型记录同一日志中发生的事情。
- **感知回合的压缩。**
  触发器决定历史何时增长过大，策略决定什么离开视图，始终在回合边界上，因此模型永远不会看到没有结果的工具调用或没有问题的答案。
  压缩永远不会更改日志：它追加一个边界，从那时起定义视图。
- **仓库 SPI。**
  `SessionRepository` 有一个用于测试的内存实现和一个用于生产的 JDBC 实现；您自己的存储通过相同的契约测试。

session 是状态；运行在其上的不是。
带有 session advisors 的 `ChatClient` 是一个这样的运行时，一个工具：它读取视图，调用模型，追加发生的事情，并且不保留自己的任何内容，因此一个回合可以由任何实例运行，下一个回合由另一个运行。
另一个工具，例如您自己的循环，通过相同的 `SessionService` 在同一 session 上运行。
后续构建在此拆分之上：session 将携带其状态、运行的回合、等待决定的回合，每个工具将以相同的方式读取和设置它。

## 模块 {#session-modules}

| 模块 | Artifact | 内容 |
| --- | --- | --- |
| Session | `spring-ai-session` | 核心：`Session`、`SessionEvent`、`SessionService`、带有 `InMemorySessionRepository` 的 `SessionRepository`、`EventFilter` 和压缩，包括 `ChatModelSummarizer`。不依赖 `ChatClient`。 |
| Session Advisor | `spring-ai-session-advisor` | `ChatClient` 集成：`SessionMemoryAdvisor`、`SessionTurnAdvisor` 和 `SessionAdvisors`。 |
| JDBC Session | `spring-ai-session-jdbc` | 用于 PostgreSQL、MySQL、MariaDB、Microsoft SQL Server 和 H2 的 `JdbcSessionRepository`，以及 schema 脚本。 |
| 自动配置 | `spring-ai-autoconfigure-model-session`、`spring-ai-autoconfigure-model-session-jdbc` | `SessionService` 和 `JdbcSessionRepository` beans 及其属性。 |
| Starter | `spring-ai-starter-model-session-jdbc` | 以上所有内容以及 Spring Boot 的 JDBC starter。 |

## 快速入门 {#quick-start}

添加 starter：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-session-jdbc</artifactId>
</dependency>
```

在类路径上有 `DataSource`，Spring Boot 会创建一个 `JdbcSessionRepository` 和一个 `SessionService` bean，从数据库元数据检测 SQL 方言，并初始化嵌入式数据库的 schema。
对于开发中的 PostgreSQL 或 MySQL，使用 `spring.ai.session.repository.jdbc.initialize-schema=always` 初始化 schema。

将 advisors 连接到 `ChatClient` 并在每次调用时传递 session ID：

```java
@Bean
ChatClient chatClient(ChatModel chatModel, SessionService sessionService) {
    return ChatClient.builder(chatModel)
        .defaultAdvisors(SessionAdvisors.builder(sessionService)
            .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
            .build())
        .build();
}

String answer = chatClient.prompt()
    .user("Hello!")
    .advisors(SessionAdvisors.session("session-abc"))
    .call()
    .content();
```

尚不存在的 session 在首次使用时创建。
每次调用都需要 session ID：没有回退，因为共享的默认 session 会默默地合并不同用户的历史记录。

在没有 Spring Boot 或在测试中，在内存仓库上构建服务：

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .build();
```

::: info 注意
`InMemorySessionRepository` 用于测试和演示：session 在重启时丢失且不跨实例共享。
:::

## 下一步 {#where-to-go-next}

- [概念](/spring/spring-ai/api/session/concepts)：sessions、events、turns、活动视图和 `SessionService` API。
- [事件过滤](/spring/spring-ai/api/session/event-filter)：读取返回什么，以及为什么窗口保持回合完整。
- [压缩](/spring/spring-ai/api/session/compaction)：触发器、窗口策略、摘要化以及如何记录一次传递。
- [召回](/spring/spring-ai/api/session/recall)：对日志的关键字搜索，以及提供给模型的 `conversation_search` 工具。
- [系统消息](/spring/spring-ai/api/session/system-messages)：为什么系统提示是配置，以及存储它的选择。
- [ChatClient 集成](/spring/spring-ai/api/session/chat-client)：advisors、它们的上下文键和它们存储的内容。
- [JDBC 仓库](/spring/spring-ai/api/session/jdbc)：表、方言、自动配置属性，以及如何编写您自己的仓库。
- [扩展点](/spring/spring-ai/api/session/extending)：您自己的事件类型、从日志派生的状态、围绕 session advisors 的 advisors 和装饰服务。
