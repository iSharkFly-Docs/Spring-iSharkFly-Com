# ToolCallingAdvisor {#ToolCallingAdvisor}

`ToolCallingAdvisor` 是在 Spring AI 2.0 中拥有工具执行生命周期的递归 advisor。它由 `DefaultChatClient` 自动注册，并驱动请求/响应循环，直到模型产生没有工具调用的响应。

本页面是构建器 API、配置选项、钩子方法和扩展模式的参考。有关循环的概念概述，请参阅[工具调用循环](/spring/spring-ai/api/tools#the-tool-calling-loop)。有关更广泛的递归 advisor 模式，请参阅[递归 Advisors](/spring/spring-ai/api/advisors-recursive)。

## 概述 {#overview}

`ToolCallingAdvisor` 实现了 `CallAdvisor` 和 `StreamAdvisor`，以及 `ToolAdvisor` 标记接口。标记接口是 `DefaultChatClient` 用来强制确保链中恰好存在一个工具 advisor 的机制——参见[单一 ToolAdvisor 不变性](/spring/spring-ai/api/tools/tool-calling-advisor#single-tooladvisor-invariant)。

默认的 `ToolCallingAdvisor.DEFAULT_ORDER` 是 `Ordered.HIGHEST_PRECEDENCE + 300`。这高于默认的 `MessageChatMemoryAdvisor` 顺序（`HIGHEST_PRECEDENCE + 200`），这使内存 advisor 默认放置在工具循环**外部**。参见[内存和工具循环](/spring/spring-ai/api/tools#memory-and-the-tool-loop)。

::: info 注意
`MessageChatMemoryAdvisor` 和 `ChatMemory` API 自 2.1.0 起已弃用，将在 3.0.0 中移除，取而代之的是[会话记忆](/spring/spring-ai/api/session)；参见[迁移到会话记忆](/spring/spring-ai/api/chat-memory#chat-memory-migration)。
:::

## 构建器 {#builder}

通过 `ToolCallingAdvisor.builder()` 构建 `ToolCallingAdvisor`：

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .toolCallingManager(toolCallingManager)
    .advisorOrder(BaseAdvisor.HIGHEST_PRECEDENCE + 300)
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(toolCallingAdvisor)
    .build();
```

::: info 注意
大多数应用程序不直接构建 `ToolCallingAdvisor`——`DefaultChatClient` 会使用合理的默认值自动注册一个。仅在需要非默认设置或要用自定义子类替换时才手动构建它。
:::

### 构建器选项 {#builder-options}

| 选项 | 描述 | 默认值 |
| --- | --- | --- |
| `toolCallingManager(ToolCallingManager)` | 用于执行工具调用的 `ToolCallingManager` 实例。 | 自动构建的实例 |
| `toolExecutionEligibilityChecker(ToolExecutionEligibilityChecker)` | 决定模型响应是否应触发另一次工具调用迭代的谓词。默认检查 `chatResponse.hasToolCalls()`。覆盖以应用特定于提供商的停止原因逻辑（例如，除了工具调用存在外还检查完成原因字段）。 | `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()` |
| `advisorOrder(int)` | Advisor 在链中应用的顺序。必须在 `BaseAdvisor.HIGHEST_PRECEDENCE` 和 `BaseAdvisor.LOWEST_PRECEDENCE` 之间。决定哪些其他 advisor 在循环内部与外部运行。 | `HIGHEST_PRECEDENCE + 300` |
| `conversationHistoryEnabled(boolean)` | Advisor 是否在迭代之间内部维护对话历史。当为 `true`（默认）时，循环内的每次 LLM 调用都会收到先前工具调用和响应的完整历史，由 advisor 本身管理。当为 `false` 时，advisor 只转发最新消息——当循环内的 `MemoryAdvisor` 接管历史管理时有用。 | `true` |
| `disableInternalConversationHistory()` | `conversationHistoryEnabled(false)` 的快捷方式。 | — |

### `ToolExecutionEligibilityChecker` {#checker}

`ToolExecutionEligibilityChecker` 是一个函数式接口：

```java
@FunctionalInterface
public interface ToolExecutionEligibilityChecker {
    boolean isToolCallResponse(@Nullable ChatResponse chatResponse);
}
```

默认检查器在响应携带工具调用时触发下一次迭代。为特定于提供商的行为覆盖它：

```java
ToolExecutionEligibilityChecker strictChecker = response ->
    response != null
        && response.hasToolCalls()
        && "tool_calls".equals(response.getMetadata().getFinishReason());

var advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(strictChecker)
    .build();
```

### 对话历史行为 {#conversation-history}

默认情况下，`ToolCallingAdvisor` 在其循环内保持完整的对话历史（用户消息、模型响应、工具调用请求、工具响应）。每次后续迭代都会向模型发送完整历史。

当内存位于循环**外部**时，这是正确的行为，因为外部内存 advisor 只看到最终的用户/助手交换——每次迭代的历史是 `ToolCallingAdvisor` 的私有关注点。

在以下情况下设置 `disableInternalConversationHistory()`：

- 您正在将 `MemoryAdvisor` 放置在循环**内部**（它将自己管理每次迭代的历史）。
- 您正在自己驱动循环，只想转发最新消息。

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .disableInternalConversationHistory()  // 循环内的内存 advisor 处理历史
    .advisorOrder(BaseAdvisor.HIGHEST_PRECEDENCE + 300)
    .build();

var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .order(BaseAdvisor.HIGHEST_PRECEDENCE + 400)  // 在循环内
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(chatMemoryAdvisor, toolCallingAdvisor)
    .build();
```

::: tip 提示
使用自动注册的 `ToolCallingAdvisor` 时，`DefaultChatClient` 会检测放置在循环内的任何 `MemoryAdvisor` 并自动禁用内部历史——您不需要自己调用 `disableInternalConversationHistory()`。手动调用仅在直接构建 `ToolCallingAdvisor` 时需要。参见[内存：循环内部](/spring/spring-ai/api/tools#inside-the-loop)。
:::

## 钩子方法 {#hooks}

`ToolCallingAdvisor` 在循环中定义明确的点暴露受保护的钩子方法。子类覆盖这些钩子以自定义行为，而无需重新实现循环本身。

有两个并行的系列——一个用于调用（阻塞）路径，一个用于流（响应式）路径。自定义子类应覆盖相关对以处理两种模式。

### 调用路径钩子 {#call-hooks}

```java
protected ChatClientRequest doInitializeLoop(
        ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain);

protected ChatClientRequest doBeforeCall(
        ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain);

protected ChatClientResponse doAfterCall(
        ChatClientResponse chatClientResponse, CallAdvisorChain callAdvisorChain);

protected ChatClientResponse doFinalizeLoop(
        ChatClientResponse chatClientResponse, CallAdvisorChain callAdvisorChain);

protected List<Message> doGetNextInstructionsForToolCall(
        ChatClientRequest chatClientRequest,
        ChatClientResponse chatClientResponse,
        ToolExecutionResult toolExecutionResult);
```

| 钩子 | 何时以及用途 |
| --- | --- |
| `doInitializeLoop` | 一次，在第一次迭代之前。用于设置会话范围的状态（索引、缓存、增强的提示词）。 |
| `doBeforeCall` | 每次迭代之前。用于注入或移除工具、修改选项或添加每次迭代的上下文。返回的请求是发送到模型的内容。 |
| `doAfterCall` | 每次迭代的模型响应之后。用于记录每次迭代的观测或在循环决定是否继续之前转换响应。 |
| `doFinalizeLoop` | 一次，循环结束后。用于发出聚合指标、清理会话状态或附加最终转换。 |
| `doGetNextInstructionsForToolCall` | 决定下一次迭代发送给模型的消息。默认行为取决于 `conversationHistoryEnabled`：当为 `true` 时，返回完整的对话历史；当为 `false` 时，只返回系统消息和最新的工具响应。这只影响转发到链的其余部分的内容——[工具调用限制](/spring/spring-ai/api/tools#tool-call-limits)始终根据当前回合的完整历史评估，与此设置无关。 |

### 流路径钩子 {#stream-hooks}

```java
protected ChatClientRequest doInitializeLoopStream(
        ChatClientRequest chatClientRequest, StreamAdvisorChain streamAdvisorChain);

protected ChatClientRequest doBeforeStream(
        ChatClientRequest chatClientRequest, StreamAdvisorChain streamAdvisorChain);

protected ChatClientResponse doAfterStream(
        ChatClientResponse chatClientResponse, StreamAdvisorChain streamAdvisorChain);

protected Flux<ChatClientResponse> doFinalizeLoopStream(
        Flux<ChatClientResponse> chatClientResponseFlux, StreamAdvisorChain streamAdvisorChain);

protected List<Message> doGetNextInstructionsForToolCallStream(
        ChatClientRequest chatClientRequest,
        ChatClientResponse chatClientResponse,
        ToolExecutionResult toolExecutionResult);
```

流变体遵循与调用变体相同的语义。`doAfterStream` 对跨迭代块聚合的响应进行操作；`doFinalizeLoopStream` 可以转换整个输出 `Flux`。

### 子类示例 {#subclass-example}

`ToolSearchToolCallingAdvisor` 是 `ToolCallingAdvisor` 子类的具体示例。它覆盖 `doInitializeLoop` 和 `doInitializeLoopStream` 以在会话开始时索引工具集并增强系统消息，以及 `doBeforeCall` 和 `doBeforeStream` 以在每次迭代中仅注入到目前为止发现的工具。循环的其余部分从基类继承。

```java
public class MyAuditingToolCallingAdvisor extends ToolCallingAdvisor {

    private final AuditService audit;

    @Override
    protected ChatClientResponse doAfterCall(
            ChatClientResponse response, CallAdvisorChain chain) {
        var toolCalls = response.chatResponse().getResult().getOutput().getToolCalls();
        for (var call : toolCalls) {
            audit.recordIntent(call.name(), call.arguments());
        }
        return response;
    }

    public static Builder<?> builder() {
        return new Builder<>();
    }

    public static class Builder<T extends Builder<T>> extends ToolCallingAdvisor.Builder<T> {

        private AuditService audit;

        public T audit(AuditService audit) {
            this.audit = audit;
            return self();
        }

        @Override
        public MyAuditingToolCallingAdvisor build() {
            // 通过受保护的 getter 使用从 ToolCallingAdvisor.Builder 继承的字段。
            return new MyAuditingToolCallingAdvisor(
                getToolCallingManager(),
                getToolExecutionEligibilityChecker(),
                getAdvisorOrder(),
                isConversationHistoryEnabled(),
                audit);
        }
    }
}
```

自引用泛型模式（`Builder<T extends Builder<T>>`）让子类构建器可以链式调用继承的设置器而不丢失子类类型。如果需要支持 `DefaultChatClient` 用于每次调用调整的复制语义，请覆盖 `newCopy()` 和 `copy()`。

## 单一 `ToolAdvisor` 不变性 {#single-tooladvisor-invariant}

`ToolAdvisor` 是一个标记接口。`DefaultChatClient` 使用它来强制确保任何给定的 advisor 链中恰好存在一个工具 advisor。该不变性防止堆叠两个工具调用 advisor 导致的微妙双重执行错误。

实际上：

- 自动注册的 `ToolCallingAdvisor` 算作那一个。
- 如果您注册第二个实现 `ToolAdvisor` 的 advisor（例如，自定义子类），`DefaultChatClient` 会跳过默认注册并使用您的——不变性被保留。
- 如果您同时注册两个自定义的实现 `ToolAdvisor` 的 advisor，链构建会快速失败并显示明确的错误。

要在 Spring Boot 应用程序中替换默认值，请通过自动配置注册您的子类——参见[自定义 ToolAdvisor：自动配置集成](/spring/spring-ai/api/tools#custom-tool-advisor-autoconfig)。

## 用户控制的流式 {#user-controlled-streaming}

[用户控制的工具执行](/spring/spring-ai/api/tools#user-controlled-tool-execution)涵盖了阻塞变体；本节涵盖流式。

使用 `.stream()` 手动驱动循环时，每次迭代产生一个块 `Flux`。您使用 `ChatClientMessageAggregator` 聚合块以进行工具调用检测，同时仍将原始流转发到下游订阅者（例如 SSE 端点）：

```java
ChatClient chatClient = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder().toolCallbacks(tools).build();

String question = "What is the weather in Amsterdam and Paris?";
Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

AtomicReference<ChatClientResponse> ref = new AtomicReference<>();

new ChatClientMessageAggregator().aggregateChatClientResponse(
    chatClient.prompt()
        .messages(prompt.getInstructions())
        .options(chatOptions)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .stream()
        .chatClientResponse()
        .doOnNext(chunk -> forwardToSse(chunk)),  // 侧通道发射
    ref::set
).blockLast();

ChatClientResponse response = ref.get();

while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);

    AtomicReference<ChatClientResponse> nextRef = new AtomicReference<>();
    new ChatClientMessageAggregator().aggregateChatClientResponse(
        chatClient.prompt()
            .messages(result.conversationHistory())
            .options(chatOptions)
            .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
            .stream()
            .chatClientResponse()
            .doOnNext(chunk -> forwardToSse(chunk)),
        nextRef::set
    ).blockLast();

    response = nextRef.get();
}
```

这种模式很冗长。在大多数情况下，您应该更喜欢[将自定义 advisor 放置在循环内](/spring/spring-ai/api/tools/tool-calling-advisor#observing-the-tool-calling-loop)——您保留框架的循环，只拦截块流。

## 观察工具调用循环 {#observing-the-tool-calling-loop}

对于大多数观察用例——将中间进度流式传输到 UI、将工具调用事件转发到审计日志、记录每次迭代的指标——不需要禁用自动注册或自己驱动循环。通过给它一个大于 `ToolCallingAdvisor.DEFAULT_ORDER` 的顺序，将自定义 advisor 放置在循环**内部**：

```java
public class ToolCallObservingAdvisor implements CallAdvisor, StreamAdvisor {

    private final Consumer<ChatClientResponse> observer;

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE + 400;  // 在 ToolCallingAdvisor（order 300）内部
    }

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {
        // 每次迭代的请求包括来自先前迭代的 ToolResponseMessages
        request.prompt().getInstructions().forEach(msg -> log.debug("Message: {}", msg));
        ChatClientResponse response = chain.nextCall(request);
        observer.accept(response);
        return response;
    }

    @Override
    public Flux<ChatClientResponse> adviseStream(ChatClientRequest request, StreamAdvisorChain chain) {
        // 观察每个块，包括工具调用请求块
        return chain.nextStream(request).doOnNext(observer);
    }
}
```

将观察 advisor 与自动注册的 `ToolCallingAdvisor` 一起注册：

```java
var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(new ToolCallObservingAdvisor(chunk -> forwardToSse(chunk)))
    .build();

String response = chatClient.prompt()
    .user("What is the weather in Amsterdam and Paris?")
    .tools(new WeatherTools())
    .call()
    .content();
```

`ToolCallObservingAdvisor` 在每次迭代时运行；主调用者不会收到工具调用块，因为 `ToolCallingAdvisor` 将它们从其返回的流中过滤掉。
流式调用者仍然会收到工具调用参数增量，它们不是工具调用（参见[流式工具调用参数](/spring/spring-ai/api/tools#streaming-tool-call-arguments)）。

## Return Direct {#return-direct}

当工具的 `ToolMetadata` 有 `returnDirect = true` 时，`ToolCallingAdvisor`：

1. 正常执行工具调用。
2. 检测 `ToolExecutionResult` 中的 `returnDirect` 标志。
3. 跳出循环。
4. 将工具执行结果直接作为 `ChatResponse` 返回给调用者，其生成内容是工具的输出。

模型永远不会看到工具结果——往返被跳过。当工具的输出是最终答案（例如 RAG 检索）或工具应该终止代理的推理循环时，这很有用。

::: info 注意
如果模型在单次迭代中请求多个工具调用，则只有当**所有**被调用的工具都有 `returnDirect = true` 时，`returnDirect` 才会被执行。否则结果会发送回模型，循环继续。参见 [Return Direct](/spring/spring-ai/api/tools#return-direct) 了解如何在工具定义上声明该标志。
:::

## 暂停以等待确认 {#pausing-for-confirmation}

当 `ToolCallingManager` 通过抛出 `ToolCallConfirmationRequiredException` 报告工具调用需要人员确认时，`ToolCallingAdvisor` 在不运行回复的任何调用的情况下停止循环。
它将回复返回给调用者，并在响应元数据中的 `ToolCallDecisions.AWAITING_DECISION_METADATA_KEY` 下列出等待决定的调用的键。
流式传输时，最后一个块携带工具调用和键，并保留回复的完成原因。

Advisor 在循环暂停时不保持任何状态。
应用程序通过 `ToolCallingManager` 运行决定，并将工具结果作为其下一个请求发送，这会启动新的循环。
哪些调用需要确认在管理器上配置，而不是在 advisor 上。
参见[工具调用确认](/spring/spring-ai/api/tools/tool-call-confirmation)。

## 选择退出自动注册 {#opting-out}

要全局禁用 `ToolCallingAdvisor` 自动注册（对于自动配置的 `ChatClient` 的每次调用）：

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

仅对单次调用禁用它：

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

关闭自动注册后，通过 `.tools(...)` 传递的工具会发送到模型，但响应中的工具调用**不会**自动执行。然后您处于[用户控制模式](/spring/spring-ai/api/tools#user-controlled-tool-execution)。

## 另请参阅 {#see-also}

- [Tool Calling：工具调用循环](/spring/spring-ai/api/tools#the-tool-calling-loop)——概念概述
- [Tool Calling：内存和工具循环](/spring/spring-ai/api/tools#memory-and-the-tool-loop)——内部/外部排序
- [Tool Calling：扩展循环](/spring/spring-ai/api/tools#extending-the-loop)——用于自定义子类的自动配置扩展点
- [Tool Search Tool](/spring/spring-ai/api/tools/tool-search-tool)——`ToolSearchToolCallingAdvisor`，实现渐进式工具公开的具体子类
- [工具调用确认](/spring/spring-ai/api/tools/tool-call-confirmation)——暂停循环直到人员允许或拒绝工具调用
- [递归 Advisors](/spring/spring-ai/api/advisors-recursive)——底层递归 advisor 模式
- [Advisors](/spring/spring-ai/api/advisors)——更广泛的 advisor 系统
