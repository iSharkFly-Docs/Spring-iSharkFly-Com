# 压缩 {#session-compaction}

随着对话增长，它会超出模型的上下文窗口。
压缩减少活动视图以适应，同时保持对话连贯。
两个抽象驱动它：**触发器**说何时，**策略**说什么离开视图。

## 入口点 {#entry-point}

`SessionService.compact(id, trigger, strategy)` 在活动视图上评估触发器，只有当它触发时才运行策略。
策略的结果被记录为一个 `COMPACTION` 边界事件，后跟摘要事件，在一次版本检查的追加中；当没有任何东西应该离开视图时，什么都不写入。
日志永不修改：边界命名从那时起构成视图的事件。

```java
CompactionResult result = sessionService.compact(sessionId,
        new TurnCountTrigger(20),
        WindowCompactionStrategy.builder().lastTurns(10).build());

result.isUnchanged();           // 没有离开视图，什么都没写入
result.coveredEvents();         // 离开视图的事件；它们保留在日志中
result.pinnedEvents();          // 保持在视图最前面：系统提示词、前言、先前的摘要
result.preservedEvents();       // 保留的最近事件原样
result.summary();               // 摘要轮次，作为消息；对于普通窗口为空
result.tokensEstimatedSaved();  // 一个估计值，扣除摘要

// 无条件压缩
sessionService.compact(sessionId, request -> true, strategy);
```

使用 `ChatClient`，[`SessionTurnAdvisor`](/spring/spring-ai/api/session/chat-client) 在调用返回后调用 `compact`，所以应用程序很少自己调用它。

![压缩类型](/spring/spring-ai/images/session/session-compaction-classes.svg)

![一次压缩过程](/spring/spring-ai/images/session/session-compaction-sequence.svg)

## 触发器 {#triggers}

`CompactionTrigger` 是一个函数式接口，根据 `CompactionRequest` 决定：会话、其活动视图和视图的轮次计数。

```java
// 视图中超过 20 个轮次：计算非合成用户消息
new TurnCountTrigger(20);

// 视图的估计 token 达到 4000
TokenCountTrigger.builder().threshold(4000).build();
TokenCountTrigger.builder().threshold(4000).tokenCountEstimator(myEstimator).build();

// 多个中的任何一个
CompositeCompactionTrigger.anyOf(new TurnCountTrigger(20), TokenCountTrigger.builder().threshold(4000).build());
```

`TokenCountTrigger` 计算发送给模型的内容，最新存储的系统消息、摘要和对话，使用 `TokenCountEstimator`（默认 JTokkit），与 token 预算使用的度量相同，所以阈值和预算以相同的单位表示。

## 窗口策略 {#the-window-strategy}

`WindowCompactionStrategy` 保持最近的对话在视图中，覆盖其余部分。
`CompactionWindow` 说保留多少：最后的事件、最后的轮次，或适合 token 预算的内容。

```java
WindowCompactionStrategy.builder().lastEvents(20).build();     // 默认窗口：最后 20 个事件
WindowCompactionStrategy.builder().lastTurns(10).build();      // 最后 10 个轮次
WindowCompactionStrategy.builder().tokenBudget(4000).build();  // 适合 4000 估计 token 的内容

WindowCompactionStrategy.builder()
    .window(CompactionWindow.lastTurns(10))
    .tokenCountEstimator(myEstimator)                           // 用于 token 预算和保存估计
    .build();
```

| 窗口 | 保留 | 最适合 |
| --- | --- | --- |
| `lastEvents(n)` | 最后 `n` 个对话事件 | 可预测的、无成本的窗口 |
| `lastTurns(n)` | 最后 `n` 个完整轮次，所以窗口跟随对话的形状：十个短轮次和十个工具密集型轮次都计为十 | 轮次结构的对话 |
| `tokenBudget(maxTokens)` | 估计 token 适合预算的最新事件，作为连续后缀，在固定事件的 token 扣除后 | 硬上下文窗口限制 |

### 一次过程 {#one-pass}

无论窗口如何，一次过程做相同的事情：

![窗口策略如何选择切点](/spring/spring-ai/images/session/session-compaction-activity.svg)

1. 最新存储的系统消息被固定在视图最前面，永不被摘要。
   每个较早存储的系统消息被取代，在切割的过程中离开视图，无论它位于何处，即使在保留的窗口内。
2. 第一个轮次之前的事件，预先设定的前言，也被固定。
3. 没有摘要器，前一次过程留下的摘要被固定并继续；有摘要器，它被作为先前摘要交给摘要器，并被新摘要覆盖。
4. 窗口给出轮次间的原始切点。
   切点向前移动到下一个轮次开始，所以轮次永不分割，当它会覆盖所有内容时向后移动到最新轮次，所以即使最新轮次单独超出窗口也会保留。
5. 切点之前的轮次离开视图（被覆盖），其余的留下（被保留）。

固定事件不使用事件或轮次窗口的槽位，首先从 token 预算扣除。
设置 token 预算大小，使固定事件为对话留出空间，或将系统提示词排除在会话之外。

无论窗口如何，有两个保证：

- **保留的窗口从轮次开始。**
  工具结果或助手回复永远不会在没有开始其轮次的用户消息的情况下被保留。
- **最新轮次始终被保留。**
  当它单独超出窗口时，例如一个长工具调用循环，它仍然保留，所以压缩永远不会覆盖正在进行的轮次。
  当没有轮次可以切割时，什么都不被覆盖，不调用摘要器。

```
3 个事件的窗口   [u1, a1, u2, a2a, | a2b, u3, a3]   原始切点落在轮次 2 内部
保留            [u1, a1, u2, a2a, a2b, | u3, a3]   移动到下一个轮次开始
```

### 棘手的情况 {#the-tricky-cases}

`S` 是存储的系统消息，`U` 和 `A` 是用户和助手消息，`Σ` 是摘要轮次。

| 情况 | 之前的视图 | 窗口 | 之后的视图 | 被覆盖 |
| --- | --- | --- | --- | --- |
| 切点落在轮次中间 | `U1 A1 U2 A2a A2b U3 A3` | `lastEvents(3)` | `U3 A3` | `U1 A1 U2 A2a A2b` |
| 仅最新轮次超出窗口 | `U1 A1 U2 A2 A3 A4` | `lastEvents(2)` | `U2 A2 A3 A4` | `U1 A1` |
| 整个历史是一个超大轮次 | `U1 A1 A2 A3` | `lastEvents(2)` | 不变 | 无 |
| 会话中途更新系统消息，不需要切割 | `S:v1 U1 A1 S:v2 U2 A2` | `lastEvents(20)` | 不变 | 无 |
| 系统提示词存储在旧轮次中 | `U1 S A1 U2 A2 U3 A3` | `lastEvents(2)` | `S U3 A3` | `U1 A1 U2 A2` |
| 带系统提示词的 token 预算（11 token，轮次 21） | `S U A U A` | `tokenBudget(45)` | `S U A` | 较旧的轮次 |
| 带先前摘要的摘要器 | `Σold U1 A1 U2 A2 U3 A3` | `lastEvents(2)` + 摘要器 | `Σnew U3 A3` | `Σold U1 A1 U2 A2` |

在第四种情况下，`S:v1` 保留在视图中直到切割覆盖它；advisor 只使用最新存储的系统消息。
在第六种情况下，系统提示词的 token 首先从预算扣除，剩余 34，所以只有最新轮次适合；没有它两个轮次（42）都可以。

## 摘要离开视图的内容 {#session-compaction-summarizer}

`CompactionSummarizer` 将被覆盖的轮次压缩成一个摘要轮次来代替它们：一个用户"影子提示词"和一个助手摘要，所以模型继续看到用户/助手交替。
它是一个函数式接口，接收 `SummaryRequest`，会话，要构建的先前摘要，被覆盖的事件和用于连续性的保留事件，并返回摘要轮次的消息。
返回空消息的摘要器拒绝：视图保持原样，什么都不写入，所以失败的模型调用永远不会丢失历史。

`ChatModelSummarizer` 向 `ChatModel` 请求滚动摘要，如果较小的模型应该做它，则使用它自己的 `ChatOptions`。
先前的摘要作为上下文反馈，所以每个摘要都建立在其前身之上，第一个 `overlapSize` 保留事件被引用以保持连续性；存储的系统消息永不包含。

```java
CompactionStrategy strategy = WindowCompactionStrategy.builder()
    .lastTurns(10)
    .summarizer(ChatModelSummarizer.builder(chatModel)
        .chatOptions(ChatOptions.builder().model("small-model").build())  // 可选：摘要调用的选项
        .overlapSize(2)                             // 引用的保留事件以保持连续性；默认 2
        .systemPrompt("...")                        // 可选：摘要调用的系统提示词
        .shadowPrompt("Fasse unser Gespräch zusammen.")  // 可选：开启摘要轮次的用户消息
        .eventFormatter(event -> ...)               // 可选：事件如何在提示词中呈现
        .onSummarizationFailure(request -> ...)     // 可选：在失败的调用或空回复时调用
        .build())
    .build();
```

摘要调用直接发送到 `ChatModel`：没有 advisor 看到它，它永远不会作为对话存储。

失败的模型调用或 null 或空白回复以 `WARN` 记录，调用失败回调，视图保持不变。
模型调用的异常从 `SessionService.compact` 传播出去；`SessionTurnAdvisor` 捕获并记录它，所以用户的调用仍然成功。

`EventText.of(event)` 是事件的单行呈现，token 估计和默认提示词使用：`User: ...`、`Assistant: ...`、`Assistant [tool calls: name(args)]`、`Tool [responses: name -> data]`。
因此，工具调用和工具结果计算它们的完整呈现，而不是它们的 `getText()`，对于两者都是 `null`。

## 一次过程如何记录 {#session-compaction-boundary}

策略回答一个问题：视图现在应该是什么样子？
存储被问另一个问题：我写什么？
无论策略如何，答案都有一个形状：一个 `COMPACTION` 事件，其 payload 是 `CompactionBoundary`，后跟每个摘要消息一个合成 `MESSAGE` 事件，使用 `appendEvents(sessionId, events, expectedVersion)` 追加。

- **视图按 id 命名，不按位置。**
  边界按视图顺序列出固定、摘要和保留事件的 id；在第一个边界之前存储的固定系统消息被每个后来的边界再次命名。
- **没有命名的被覆盖。**
  被覆盖的事件不列出；`coveredEventCount` 和 `tokensEstimatedSaved` 保留用于报告。
- **视图在每次读取时投影。**
  `CompactionBoundary.project(log)` 根据日志解析最新边界的 id，然后追加边界之后的每个事件。
  边界本身和较旧的边界都不在视图中。

```
之前的日志      U1 A1 ⊥1 Σold U2 A2 U3 A3
之前的视图     Σold U2 A2 U3 A3                 (⊥1 命名 Σold；U2 A2 U3 A3 跟在它后面)

带 lastEvents(2) 的摘要过程：
  covered   = [Σold U2 A2]      pinned = []      preserved = [U3 A3]      summary = [Σnew]

追加的        ⊥2 {summary: [Σnew], preserved: [U3, A3]}   Σnew

之后的日志       U1 A1 ⊥1 Σold U2 A2 U3 A3 ⊥2 Σnew
之后的视图      Σnew U3 A3
```

每个现有事件保持其位置和内容。
`Σold` 保留在日志中，所以它仍然显示在此次过程之前模型被告知的内容。
新摘要由投影放在 `U3` 前面，而不是由写入：写入是普通追加，这保持了它的低成本并保持日志是忠实的记录。
