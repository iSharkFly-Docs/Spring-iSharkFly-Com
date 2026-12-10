# Session 概念 {#session-concepts}

四个概念描述了对话如何存储和读取：会话、其事件、它们形成的对话轮次以及模型看到的日志视图。

![核心 session 类型](/spring/spring-ai/images/session/session-core-classes.svg)

## Session {#session-concepts-session}

`Session` 是一次连续对话的标识。
它是一个不可变值，只保存元数据；事件单独存储并按需读取。

| 字段 | 描述 |
| --- | --- |
| `id` | 会话的标识符：请求的标识符，或随机 UUID。 |
| `createdAt` | 会话创建时间。 |
| `expiresAt` | 会话过期时间。服务创建的会话始终有过期时间：请求的 `timeToLive`，或服务默认的 60 天。直接构建的 `Session` 没有过期时间，所以永不过期，除非其构建器设置了一个。 |
| `metadata` | 任意元数据：所有者、代理属性、标签以及应用程序添加的任何内容。 |

会话没有所有者字段。
它属于谁是其元数据的一个属性，采用 Spring Session 的 principal-name 索引形式：每个存储都为 `SessionAttributes.PRINCIPAL_NAME` 建立索引，所以 `findByMetadata(SessionAttributes.PRINCIPAL_NAME, "alice")` 列出用户的会话。
`SessionAttributes.AGENT_NAME`、`AGENT_VERSION` 和 `AGENT_MODEL` 标记会话运行的代理，用于列表和 UI；`SessionAttributes.agentName(session)` 读取它们。

```java
Session session = sessionService.create(CreateSessionRequest.builder()
    .id("session-abc")                       // 可选：否则为随机 UUID
    .timeToLive(Duration.ofDays(7))          // 可选：否则为服务默认值
    .metadata(SessionAttributes.PRINCIPAL_NAME, "alice")
    .metadata(SessionAttributes.AGENT_NAME, "support")
    .build());
```

对已占用 id 的 `create` 会抛出 `SessionAlreadyExistsException`，现有会话保持不变：同时创建相同 id 的两个调用者得到一个会话和一个异常，所以第二个可以读取第一个创建的内容。

## SessionEvent {#session-concepts-event}

`SessionEvent` 是一个带有 `EventType` 的不可变值。
`MESSAGE` 事件包装一个 Spring AI `Message`，并只添加消息有意省略的内容：身份、所有权、排序和框架标志。
每个其他事件类型在同一日志中记录运行时状态，并在 `payload` map 中携带其数据而不是消息。

| 字段 | 描述 |
| --- | --- |
| `id` | 事件的标识，默认为随机 UUID。事件 id 在会话间是唯一的。 |
| `sessionId` | 事件所属的会话。 |
| `timestamp` | 事件记录时间，默认为 `Instant.now()`。 |
| `type` | 事件记录的内容；`MESSAGE` 是默认值，表示对话消息。 |
| `message` | `MESSAGE` 事件的 Spring AI 消息。对于没有消息的事件，`getMessage()` 会抛出异常；先用 `hasMessage()` 测试。 |
| `payload` | 非消息事件的 JSON 可序列化数据；消息事件为空。 |
| `metadata` | 框架标志如 `METADATA_SYNTHETIC`、`METADATA_COMPACTION_SOURCE` 和 `METADATA_COMPACTION_ID`，以及应用程序添加的任何内容。 |

事件追加一次且永不更改。
压缩不会标记或移动它：它追加一个 `COMPACTION` 事件，定义从那时起的视图（参见 [session-concepts-view](#session-concepts-view)）。

```java
// 一个消息事件，时间戳为当前时间
SessionEvent event = SessionEvent.builder()
    .sessionId(sessionId)
    .message(new UserMessage("Hello"))
    .build();

// 带有元数据和确定性时间戳
SessionEvent custom = SessionEvent.builder()
    .sessionId(sessionId)
    .timestamp(Instant.parse("2026-06-01T12:00:00Z"))
    .message(new AssistantMessage("Response"))
    .metadata("model", "gpt-5")
    .build();

// 应用程序自己的事件：没有消息，而是有 payload
SessionEvent progress = SessionEvent.builder()
    .sessionId(sessionId)
    .type(EventType.of("MY_APP.PROGRESS"))
    .payload("step", "research")
    .build();
```

### 事件类型 {#event-types}

`EventType` 是开放的：类型就是其名称。
众所周知的类型是 `MESSAGE`（对话消息）和 `COMPACTION`（压缩边界，其 payload 是 `CompactionBoundary`）。
应用程序使用 `EventType.of("MY_APP.PROGRESS")` 定义自己的：大写字母、数字、下划线和点，最多 64 个字符。
每个存储都保留名称，按类型过滤适用于任何类型；只有 `MESSAGE` 事件参与提示词组装和压缩。

`EventType.canCarryMessage()` 表示该类型的事件是否持有消息。
`SessionService.getMessages()` 和 `getActiveMessages()` 跳过不持有消息的事件。

### 消息类型 {#message-types}

| 消息 | 合成的 | 含义 | 压缩 |
| --- | --- | --- | --- |
| `UserMessage` | 否 | 真实用户输入；它开始一个轮次 | 与其轮次一起覆盖 |
| `AssistantMessage` | 否 | 代理的回复，有或没有工具调用 | 与其轮次一起覆盖，永不与其工具结果分离 |
| `ToolResponseMessage` | 否 | 工具的输出 | 与其轮次一起覆盖 |
| `SystemMessage` | 否 | 存储的系统提示词：配置，不是对话；存储是可选的 | 最新的被固定在视图最前面，较早的被覆盖；永不摘要。参见[系统消息](/spring/spring-ai/api/session/system-messages) |
| `UserMessage` | 是 | 开启摘要轮次的影子提示词 | 被普通窗口固定；被下一个摘要替换和覆盖 |
| `AssistantMessage` | 是 | 结束摘要轮次的摘要 | 如上；其文本作为先前摘要提供给下一个摘要 |

`SessionEvent.isSynthetic()` 对压缩写入的事件为 `true`；`EventFilter.excludeSynthetic(true)` 在读取时隐藏它们。

## 轮次 {#session-concepts-turn}

轮次是对话的原子单位：一条用户消息加上到下一条用户消息之前的所有内容，即助手回复、工具调用和工具结果。
它也是[聊天记忆](/spring/spring-ai/api/chat-memory)驱逐的单位，以及一次带工具轮次的 `ChatClient` 调用所达成的；其中的一次模型调用是一个回合。

```
轮次 1: [USER "What is Spring AI?"]  [ASSISTANT "Spring AI is..."]
轮次 2: [USER "Can it use tools?"]   [ASSISTANT (tool call)]  [TOOL result]  [ASSISTANT "Yes, ..."]
轮次 3: [USER "Show me an example"]  [ASSISTANT "Here is..."]
```

使用轮次而不是消息计数可以防止压缩分割工具调用和其结果，或者在保留引发回复的问题的同时覆盖回复。
读取遵循相同的规则：`lastN` 窗口扩展到它所在轮次的开始（`SessionEvent.isTurnStart()` 标记用户消息），所以从窗口构建的提示词也永远不会从轮次中间开始。
`CompactionRequest.currentTurnCount()` 计算非合成用户消息，所以摘要轮次的影子提示词不会膨胀 `TurnCountTrigger` 看到的计数。

## 活动视图 {#session-concepts-view}

日志是仅追加的：事件追加一次，永不编辑、移动或标记。
随时间变化的是**视图**，即发送给模型的日志部分。
压缩追加一个 `COMPACTION` 边界事件，按 id 命名视图开始的事件：固定事件（最新存储的系统消息，以及对于普通窗口，较早的摘要）、代替被覆盖内容的摘要事件，以及保留的最近事件。
边界之后追加的所有内容也在视图中；边界之前的其他所有内容都被**覆盖**。

![事件的生命周期](/spring/spring-ai/images/session/session-event-lifecycle.svg)

- **在视图中：**上下文窗口的一部分。
- **被覆盖：**最新边界没有命名它：旧的轮次、被较新的系统消息取代的存储系统消息，或被较新摘要替换的摘要。
  后来的边界只会命名它压缩的视图中的事件，所以被覆盖的事件保持被覆盖状态。
  它保留在日志中，`EventFilter.all()` 仍然可以读取它。
- **消失：**只有当整个会话被删除时，使用 `delete` 或 `deleteExpiredSessions`。
  压缩永不删除。

视图是一个投影。
使用 `EventFilter.active()` 的读取返回最新边界命名的事件，按其顺序，然后是此后追加的所有内容；`CompactionBoundary.project(log)` 是参考实现。
视图是对话：边界命名消息事件，所以在它之前记录的其他类型事件不在视图中，而在它之后记录的在视图中。
使用 `eventTypes` 且不带视图从日志读取运行时状态。

## SessionService {#session-concepts-service}

`SessionService` 是应用程序和 advisor 使用的 API；`DefaultSessionService` 在 `SessionRepository` 之上实现它。
一个会话从创建到清理，由任何集成、您自己的循环或 `ChatClient` advisor 驱动：

![会话从创建到清理](/spring/spring-ai/images/session/session-lifecycle-sequence.svg)

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(InMemorySessionRepository.builder().build())
    .defaultTimeToLive(Duration.ofDays(30))    // 默认 60 天
    .allowSystemMessages(false)                // 默认值；参见系统消息
    .build();

// 1. 创建
Session session = sessionService.create(CreateSessionRequest.builder().build());

// 2. 追加事件；简写将 Message 包装在 SessionEvent 中
sessionService.appendMessage(session.id(), new UserMessage("What is Spring AI?"));
sessionService.appendMessage(session.id(), new AssistantMessage("Spring AI is..."));

// 3. 活动视图，作为提示词的消息
List<Message> history = sessionService.getActiveMessages(session.id());

// 4. 整个日志，作为事件
List<SessionEvent> log = sessionService.getEvents(session.id(), EventFilter.all());

// 5. 当触发器触发时压缩
sessionService.compact(session.id(), new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

// 6. 删除一个会话，或从调度器删除每个过期的会话
sessionService.delete(session.id());
int removed = sessionService.deleteExpiredSessions(Instant.now());
```

| 方法 | 描述 |
| --- | --- |
| `create(CreateSessionRequest)` | 使用请求的 id、生存时间和元数据创建会话。对已占用的 id 抛出 `SessionAlreadyExistsException`。 |
| `findOrCreate(CreateSessionRequest)` | 具有请求 id 的会话，如果没有则根据请求创建。在并发首次使用下是安全的：存储的会话获胜。 |
| `findById(id)` | 会话，或 `null`。 |
| `findByMetadata(name, value)` | 元数据在索引键下持有该值的会话，最旧的在前。 |
| `appendEvent(event)`, `appendMessage(id, message)` | 向日志追加事件。除非设置了 `allowSystemMessages(true)`，否则 `SystemMessage` 会被拒绝。 |
| `appendEvents(id, events, expectedVersion)`, `getEventVersion(id)` | 一次追加多个事件，仅当日志版本仍然是读取的版本时；移动时返回 `false`。版本在每次追加新事件和每次成功批处理时推进。参见[乐观并发](#optimistic-concurrency)。 |
| `getEvents(id, filter)`, `getEvents(id)` | [过滤器](/spring/spring-ai/api/session/event-filter)选择的事件，按日志顺序；没有过滤器时为整个日志。 |
| `getMessages(id)`, `getActiveMessages(id)` | 整个日志的消息，或活动视图的消息。 |
| `searchEvents(id, query)` | 关键字搜索在整个日志中找到的消息事件，一次一页；参见[召回](/spring/spring-ai/api/session/recall)。 |
| `compact(id, trigger, strategy)` | 在活动视图上评估触发器，当它触发时，运行策略并记录结果。参见[压缩](/spring/spring-ai/api/session/compaction)。 |
| `delete(id)` | 删除会话及其事件。没有墓碑。 |
| `deleteExpiredSessions(before)` | 删除在该时刻之前过期的每个会话及其事件，并返回计数。会话不会自动清理：从调度器调用它。 |

### 幂等追加 {#idempotent-appends}

对已提交 id 的重试 `appendEvent` 是空操作，不是错误或重复，不会推进日志版本。
`InMemorySessionRepository` 检查会话的事件中是否有该 id；`JdbcSessionRepository` 在插入前查找它。
在 JDBC 存储中，事件 id 是整个事件表的主键，所以重用属于另一个会话的 id 会抛出 `IllegalStateException`，而不是被视为重放。
默认 id 是随机 UUID，所以这只在调用者提供自己的 id 时才重要。

### 乐观并发 {#optimistic-concurrency}

`SessionRepository.getEventVersion(sessionId)` 是一个计数器，在每次追加新事件和每次成功的 `appendEvents` 调用时推进。
两者也在 `SessionService` 上，含义相同，所以任何建立在日志上的东西都可以像压缩一样写入：读取版本，读取写入依赖的内容，然后 `appendEvents(sessionId, events, expectedVersion)`，在 `false` 时再次读取。
`DefaultSessionService.compact` 读取它，然后是最新边界，然后是视图，从策略结果构建边界和摘要事件，并将版本传递给 `appendEvents(sessionId, events, expectedVersion)`。
当另一个写入者在此期间更改了日志时，比较并交换返回 `false`。
如果更新的边界已落地，此结果被丢弃：它站在一个已消失的视图上。
如果是追加，结果被变基：自读取视图以来追加的事件原样加入保留的尾部，相同的摘要保持，写入被重试，最多两次。
所以追加不会浪费摘要，压缩永远不会覆盖模型即将看到的内容，只有持续超越写入的会话才会使其退让直到下一轮。

### 排序 {#ordering}

事件按插入顺序返回，而不是按挂钟时间戳。
JDBC 存储库为此保持一个单调的 `seq` 列，所以压缩写入的摘要事件，标记为压缩时间，位于边界放置它们的位置。
