# ChatClient 集成 {#session-chat-client}

`SessionAdvisors` 将会话连接到 `ChatClient`，这样应用程序代码永远不需要手动加载或追加历史记录。
`ChatClient` 是会话的一个接口，本身是无状态的：advisor 读取视图并追加事件，会话保持状态。
`SessionAdvisors` 构建两个 advisor，每个对应 `ChatClient` 调用的一个位置：

- `SessionMemoryAdvisor` 在每次模型调用时工作，在工具调用循环内部。
  它将活动视图加载到提示词中，并存储请求的用户消息或工具结果以及模型的回复。
- `SessionTurnAdvisor` 在每次 `ChatClient` 调用时工作，在循环外部，所以无论循环如何结束它都能看到调用的最终响应。
  一次调用是会话的一个[轮次](/spring/spring-ai/api/session/concepts#session-concepts-turn)：用户消息、工具回合和回复。
  它在首次使用时创建会话，存储没有模型回合结束的工具循环的结果，并在调用返回后压缩会话。

每个单独提供的功能：

| 注册的 | 您获得的 |
| --- | --- |
| 两者都通过 `SessionAdvisors` | 会话：历史、压缩，以及没有模型回合结束的循环的结果。 |
| 仅 `SessionMemoryAdvisor` | 历史，没有压缩；`returnDirect` 工具的结果不存储。 |
| 仅 `SessionTurnAdvisor` | 对话中什么都没有：它不存储消息。 |

两者都在 `spring-ai-session-advisor` 中；核心模块不依赖于 `ChatClient`。

![会话 advisor 围绕工具调用循环](/spring/spring-ai/images/session/spring-ai-session-advisors.png)

## Advisor 做什么 {#what-the-advisors-do}

![通过会话 advisor 的 ChatClient 调用](/spring/spring-ai/images/session/session-chat-client-sequence.svg)

在每次模型调用时，memory advisor：

1. 从 `SESSION_ID_CONTEXT_KEY` 解析会话 id，该键必须存在于每个请求上，如果会话不存在则创建。
   Advisor 创建的会话获得 `SESSION_METADATA_CONTEXT_KEY` 的元数据，如[代理属性](/spring/spring-ai/api/session/concepts#session-concepts-session)。
2. 使用配置的 `eventFilter` 读取活动视图，与每请求的合并，始终在视图内：压缩覆盖的事件永远不会到达提示词。
3. 构建提示词：首先是最新存储的系统消息（如果有）和请求的系统消息，精确重复的只出现一次；然后是请求尚未携带的历史；然后是请求的消息。
   从工具循环的第二回合开始，循环的提示词携带到目前为止的轮次，所以只有它之前的历史被前置。
4. 存储请求的尾部用户消息，受 `MessageFilter` 约束，或其工具结果，始终存储。
5. 模型响应后，存储回复，受 `MessageFilter` 约束，除了带有工具调用的回复，它始终被存储。

在每次 `ChatClient` 调用时，turn advisor 查找或创建会话，并回答早期轮次留下没有结果的工具调用；一旦调用返回，它存储没有模型回合结束的循环的工具结果（`returnDirect` 工具，或超出的工具调用限制）并运行压缩触发器。

## 设置 {#setup}

`SessionAdvisors` 在 `ChatClient` 自己注册的工具调用循环周围以默认顺序构建两个 advisor：turn advisor 在外部（`Ordered.HIGHEST_PRECEDENCE + 200`），memory advisor 在内部（`HIGHEST_PRECEDENCE + 1000`）。

![会话 advisor](/spring/spring-ai/images/session/session-advisors-classes.svg)

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService)
        .compaction(new TurnCountTrigger(20), WindowCompactionStrategy.builder().lastTurns(10).build())
        .asyncCompaction(true)                                    // 在返回回复后压缩
        .sessionIdInToolContext(true)                             // 让会话工具找到会话 id
        .memory(memory -> memory.eventFilter(EventFilter.lastN(50)))  // 自定义 memory advisor
        .build())                                                 // 一个 List<Advisor>：turn，然后 memory
    .build();

String answer = chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(sessionId))
    .call()
    .content();
```

要自己放置 advisor，逐个构建它们：

```java
SessionTurnAdvisor turn = SessionTurnAdvisor.builder(sessionService)
    .compactionTrigger(new TurnCountTrigger(20))
    .compactionStrategy(WindowCompactionStrategy.builder().lastTurns(10).build())
    .asyncCompaction(true)
    .build();

SessionMemoryAdvisor memory = SessionMemoryAdvisor.builder(sessionService)
    .eventFilter(EventFilter.lastN(50))
    .messageFilter(MessageFilter.skipEmptyMessages())
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(turn, memory)
    .build();
```

压缩触发器和策略一起设置：只设置一个会使 `build()` 抛出异常。
使用 `asyncCompaction(true)`，压缩在回复返回后在 advisor 的 `Scheduler` 上运行，所以摘要策略不会向回复的延迟添加模型调用；调用者的上下文，例如安全上下文，随之传递：阻塞调用者的线程局部变量，或响应式调用者在 Reactor 上下文中携带的内容。
每次从一个 advisor 对一个会话运行一次压缩；新轮次的写入超越的压缩将它们保留在视图中并以相同的摘要落地，只有另一个压缩的边界，或持续超越它的轮次，才会使其退让直到下一个轮次。
压缩是尽力而为的：失败被记录，回复返回。

使用 `sessionIdInToolContext(true)`，turn advisor 将会话 id 放入每次调用的工具上下文中，这样[会话召回工具](/spring/spring-ai/api/session/recall#session-recall-tool)可以在调用上不需要 `toolContext(..)` 就能找到它。
它默认关闭：调用的每个工具都会看到会话 id，MCP 服务器将其作为请求元数据接收。
[给工具会话 id](/spring/spring-ai/api/session/recall#session-recall-session-id) 列出了后果。

::: info 注意
Memory advisor 的默认顺序将其放在 `ToolCallingAdvisor` 循环内部，所以它每回合运行一次。
这是故意的：每回合的提示词从会话重建，只有每回合的尾部消息和模型的回复被存储。
`SessionMemoryAdvisor` 是一个 `MemoryAdvisor`，所以 `ChatClient` 自己注册的循环在关闭其自己的历史的情况下运行，只发送系统提示词和最后一个工具结果；配置为打开历史的循环发送到目前为止的轮次，加载的历史以此结束，只有重叠之前的历史被前置。
消息按内容比较，不是按身份，所以当存储库不保留消息元数据时检查也成立。
空白系统消息，循环对没有系统消息的请求的替代，不会发送。
:::

## 上下文键 {#session-chat-client-keys}

| 键 | 值 | 用途 |
| --- | --- | --- |
| `SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY` | `"chat_memory_conversation_id"`，等于 `MemoryAdvisor.CONVERSATION_ID` | 调用运行的会话。`SessionAdvisors.session(id)` 设置它。省略它会抛出 `IllegalStateException`：共享的默认会话会静默合并不同用户的历史。 |
| `SessionMemoryAdvisor.SESSION_METADATA_CONTEXT_KEY` | `"chat_memory_session_metadata"` | Advisor 在首次使用时创建的会话的元数据 `Map<String, Object>`；对现有会话忽略。使用 `.defaultAdvisors(a -> a.param(SESSION_METADATA_CONTEXT_KEY, Map.of(SessionAttributes.AGENT_NAME, "support")))` 设置一次代理属性；传递自己的 map 的请求整体替换该默认值。 |
| `SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY` | `"chat_memory_event_filter"` | 合并到 advisor 上的每请求 `EventFilter`。 |
| `SessionMemoryAdvisor.REQUEST_EVENT_ID_CONTEXT_KEY` | `"chat_memory_request_event_id"` | 由 advisor 设置：存储请求的尾部用户或工具消息的事件的 id；当没有存储时不存在。从转发的请求或从 `call().chatClientResponse().context()` 读取它。 |
| `SessionMemoryAdvisor.RESPONSE_EVENT_IDS_CONTEXT_KEY` | `"chat_memory_response_event_ids"` | 由 advisor 在响应上设置：存储回复的助手消息的事件的 id，一个 `List<String>`，当没有存储时为空。 |

## 每请求过滤器 {#session-chat-client-filter}

使用 `EVENT_FILTER_CONTEXT_KEY` 传递 `EventFilter` 以缩小一次调用的历史，而不需要重新配置 advisor：

```java
String answer = chatClient.prompt()
    .user("Quick summary please")
    .advisors(a -> a
        .param(SessionMemoryAdvisor.SESSION_ID_CONTEXT_KEY, sessionId)
        .param(SessionMemoryAdvisor.EVENT_FILTER_CONTEXT_KEY, EventFilter.lastN(5)))
    .call()
    .content();
```

请求的过滤器使用 `EventFilter.merge` 合并到 advisor 的上面：它的类型和窗口获胜，标志被 OR 运算，视图始终被合并。
参见[事件过滤](/spring/spring-ai/api/session/event-filter)。

## 存储什么 {#session-chat-client-stored}

虽然 `EventFilter` 控制哪些存储的事件加载到提示词中，`MessageFilter` 控制首先存储哪些消息。
过滤器拒绝的消息永远不会持久化；传出的提示词不受影响。

|  | `EventFilter`（读取侧） | `MessageFilter`（写入侧） |
| --- | --- | --- |
| 应用时 | 在模型调用前加载历史 | 追加请求的消息和回复 |
| 操作对象 | 存储的 `SessionEvent` | 即将存储的 `Message` |
| 被拒绝的项目 | 保留在日志中，从提示词隐藏 | 从不写入 |
| 工具消息 | 没有对应物的工具调用或结果从提示词中删除 | 始终存储，无论过滤器怎么说 |

```java
SessionMemoryAdvisor.builder(sessionService)
    // 永不存储包含 "confidential" 的消息，仍然跳过空回复
    .messageFilter(MessageFilter.containsText("confidential").negate().and(MessageFilter.skipEmptyMessages()))
    .build();
```

| 工厂 | 行为 |
| --- | --- |
| `MessageFilter.all()` | 存储每条消息。 |
| `MessageFilter.skipEmptyMessages()` | 跳过没有文本、没有工具调用和没有媒体的助手消息；默认值。一些模型拒绝作为历史重放的空助手消息。 |
| `MessageFilter.byMessageType(types...)` | 只存储列出的消息类型。 |
| `MessageFilter.containsText(keyword)` | 只存储文本包含关键字的消息，不区分大小写。 |

`MessageFilter` 是一个函数式接口，过滤器使用 `and()`、`or()` 和 `negate()` 组合。
自定义过滤器替换默认值，所以将其与 `skipEmptyMessages()` 组合以保持该保护。

工具调用和工具结果始终存储，无论过滤器怎么说：任一半单独会使每个提供商拒绝提示词。
要将工具流量排除在提示词之外，在读取时隐藏它；然后 advisor 删除没有其结果的工具调用：

```java
SessionMemoryAdvisor.builder(sessionService)
    .eventFilter(EventFilter.builder().messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT)).build())
    .build();
```

## 工具调用完整性 {#session-chat-client-integrity}

每个提供商都拒绝带有工具调用的助手消息后面没有回答它的工具消息的提示词。
Advisor 在两端防止这种情况发生，而不触及日志：

- **窗口保持轮次完整。**
  `lastN` 窗口由存储库扩展到它所在轮次的开始，所以工具调用永远不会在没有其结果的情况下被读取。
- **读取保护。**
  加载历史后，其调用没有全部被紧随其后的工具消息回答的助手工具调用从提示词中删除，回答没有前面调用的工具消息也是如此。
  Advisor 记录一个 `WARN` 命名可能的原因：隐藏 `TOOL` 事件的 `messageTypes` 过滤器，或中途失败的循环。
- **写入侧。**
  工具调用和工具结果始终存储。
  在调用后没有模型回合结束的循环不存储自己的结果：`returnDirect` 工具，或超出的工具调用限制。
  `SessionTurnAdvisor` 然后存储它们：直接返回的结果，或者，对于超出，运行的调用的结果，打破限制的调用的超出，以及之后调用的说明。
- **早期轮次留下未结束的调用。**
  一个轮次可以以存储的工具调用结束而没有结果：循环在[需要确认的工具调用](/spring/spring-ai/api/tools/tool-call-confirmation)上暂停，用户发送了新消息而不是决定，或者循环在存储回复后失败。
  当下一个轮次开始时，`SessionTurnAdvisor` 用 `SessionTurnAdvisor.UNANSWERED_TOOL_RESULT`，"No result was recorded for this tool call."，回答日志中每个这样的调用，这样模型看到调用，读取保护没有什么要删除的。
  文本说日志知道的内容，仅此而已：在失败的循环之后工具可能已经运行。
  带有这些调用结果的请求，这就是确认如何恢复的，被保持原样。
  写入是版本检查的：如果另一个写入者先存储了结果，什么都不添加。

从日志记录的内容得出三个限制：

- **一个会话一次一个调用。**
  日志不说轮次是否仍在运行。
  对其工具仍在运行的会话的第二次调用找到与放弃暂停后相同的未结束工具调用，并回答它；真正的结果然后作为第二个答案到达，读取保护删除它。
  对一个会话的两个并发调用也会交错它们的消息。
  在您的应用程序中序列化会话的调用。
- **新输入关闭暂停。**
  一旦接受了新消息，暂停的调用就被回答了。
  之后不要恢复该确认：它的工具结果将是第二个答案。
  要记录该人拒绝，在接受新消息之前自己拒绝调用；参见[放弃的暂停](/spring/spring-ai/api/tools/tool-call-confirmation#abandoned-pauses)。
- **全有或全无。**
  带有一些未结束调用结果的请求整体保持原样；然后读取保护从提示词中删除回复和这些结果。

## 流式传输和线程 {#streaming-and-threads}

两个 advisor 在 `Scheduler` 上运行它们的会话读取和写入，默认为 `BaseAdvisor.DEFAULT_SCHEDULER`，对于 `call()` 和 `stream()`。
在流中，回复的聚合和压缩被发布回调度器，所以没有任何东西在模型的流式线程上运行。
流式块不携带 `RESPONSE_EVENT_IDS_CONTEXT_KEY`。
