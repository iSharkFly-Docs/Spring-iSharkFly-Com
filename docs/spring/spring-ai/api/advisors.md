# Advisors API {#Advisors}

Spring AI Advisors API 提供了一种灵活而强大的方式来拦截、修改和增强 Spring 应用程序中的 AI 驱动交互。
通过利用 Advisors API，开发者可以创建更复杂、可重用和可维护的 AI 组件。

关键优势包括封装重复出现的生成式 AI 模式、转换发送到和来自大型语言模型（LLM）的数据，以及提供跨各种模型和用例的可移植性。

您可以使用 [ChatClient API](/spring/spring-ai/api/chatclient#_advisor_configuration_in_chatclient) 配置现有的 advisors，如以下示例所示：

```java
SessionService sessionService = ... // 初始化您的 session memory
VectorStore vectorStore = ... // 初始化您的 vector store

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build()) // session memory advisors
    .defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore).build()) // RAG advisor
    .build();

var conversationId = "678";

String response = this.chatClient.prompt()
    // 在运行时设置 advisor 参数
    .advisors(advisor -> advisor.param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .user(userText)
    .call()
	.content();
```

建议在构建时使用构建器的 `defaultAdvisors()` 方法注册 advisors。

Advisors 还参与可观测性栈，因此您可以查看与其执行相关的指标和跟踪。

- [了解 Question Answer Advisor](/spring/spring-ai/api/retrieval-augmented-generation#_questionansweradvisor)
- [了解 Chat Memory Advisor](/spring/spring-ai/api/chat-memory#_memory_in_chat_client)

## 核心组件 {#core-components}

API 由用于非流式场景的 `CallAdvisor` 和 `CallAdvisorChain`，以及用于流式场景的 `StreamAdvisor` 和 `StreamAdvisorChain` 组成。
它还包括 `ChatClientRequest` 来表示未封装的 Prompt 请求，`ChatClientResponse` 用于 Chat Completion 响应。两者都持有 `advise-context` 以在 advisor 链中共享状态。

![Advisors API Classes](/spring/spring-ai/images/advisors-api-classes.jpg)

`adviseCall()` 和 `adviseStream()` 是关键的 advisor 方法，通常执行诸如检查未封装的 Prompt 数据、自定义和增强 Prompt 数据、调用 advisor 链中的下一个实体、可选地阻止请求、检查 chat completion 响应以及抛出异常以指示处理错误等操作。

此外，`getOrder()` 方法确定 advisor 在链中的顺序，而 `getName()` 提供唯一的 advisor 名称。

Advisor Chain 由 Spring AI 框架创建，允许按其 `getOrder()` 值排序顺序调用多个 advisors。
较低的值先执行。
最后一个 advisor 自动添加，将请求发送到 LLM。

以下流程图说明了 advisor 链与 Chat Model 之间的交互：

![Advisors API Flow](/spring/spring-ai/images/advisors-flow.jpg)

1. Spring AI 框架从用户的 `Prompt` 创建一个 `ChatClientRequest`，以及一个空的 advisor `context` 对象。
2. 链中的每个 advisor 处理请求，可能修改它。或者，它可以选择通过不调用下一个实体来阻止请求。在后一种情况下，advisor 负责填充响应。
3. 由框架提供的最终 advisor 将请求发送到 `Chat Model`。
4. Chat Model 的响应然后通过 advisor 链传回并转换为 `ChatClientResponse`。后者包含共享的 advisor `context` 实例。
5. 每个 advisor 可以处理或修改响应。
6. 通过提取 `ChatCompletion` 将最终的 `ChatClientResponse` 返回给客户端。

### Advisor 顺序 {#advisor-order}

advisor 链中 advisors 的执行顺序由 `getOrder()` 方法确定。需要理解的关键点：

- 具有较低 order 值的 advisors 首先执行。

- advisor 链作为栈操作：

  - 链中的第一个 advisor 是第一个处理请求的。
  - 它也是最后一个处理响应的。

- 要控制执行顺序：

  - 将 order 设置为接近 `Ordered.HIGHEST_PRECEDENCE` 以确保 advisor 在链中首先执行（请求处理第一，响应处理最后）。
  - 将 order 设置为接近 `Ordered.LOWEST_PRECEDENCE` 以确保 advisor 在链中最后执行（请求处理最后，响应处理第一）。

- 较高的值被解释为较低的优先级。

- 如果多个 advisors 具有相同的 order 值，它们的执行顺序不能保证。

::: info 注意
order 和执行序列之间看似矛盾是由于 advisor 链的栈式特性：

- 具有最高优先级（最低 order 值）的 advisor 被添加到栈顶。
- 当栈展开时，它将第一个处理请求。
- 当栈回卷时，它将最后一个处理响应。
:::

作为提醒，这里是 Spring `Ordered` 接口的语义：

```java
public interface Ordered {

    /**
     * 最高优先级值的常量。
     * @see java.lang.Integer#MIN_VALUE
     */
    int HIGHEST_PRECEDENCE = Integer.MIN_VALUE;

    /**
     * 最低优先级值的常量。
     * @see java.lang.Integer#MAX_VALUE
     */
    int LOWEST_PRECEDENCE = Integer.MAX_VALUE;

    /**
     * 获取此对象的 order 值。
     * <p>较高的值被解释为较低的优先级。因此，
     * 具有最低值的对象具有最高优先级（有点
     * 类似于 Servlet {@code load-on-startup} 值）。
     * <p>相同的 order 值将导致受影响对象的任意排序位置。
     * @return order 值
     * @see #HIGHEST_PRECEDENCE
     * @see #LOWEST_PRECEDENCE
     */
    int getOrder();
}
```

::: tip 提示
对于需要在输入和输出两侧都在链中第一的用例：

1. 为每一侧使用单独的 advisors。
2. 用不同的 order 值配置它们。
3. 使用 advisor context 在它们之间共享状态。
:::

## API 概述 {#api-overview}

主要的 Advisor 接口位于 `org.springframework.ai.chat.client.advisor.api` 包中。以下是创建自己的 advisor 时会遇到的关键接口：

```java
public interface Advisor extends Ordered {

	String getName();

}
```

用于同步和响应式 Advisors 的两个子接口是

```java
public interface CallAdvisor extends Advisor {

	ChatClientResponse adviseCall(
		ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain);

}
```

和

```java
public interface StreamAdvisor extends Advisor {

	Flux<ChatClientResponse> adviseStream(
		ChatClientRequest chatClientRequest, StreamAdvisorChain streamAdvisorChain);

}
```

要在您的 Advice 实现中继续 chain of Advice，请使用 `CallAdvisorChain` 和 `StreamAdvisorChain`：

接口是

```java
public interface CallAdvisorChain extends AdvisorChain {

	/**
	 * 使用给定的请求调用 {@link CallAdvisorChain} 中的下一个 {@link CallAdvisor}。
	 */
	ChatClientResponse nextCall(ChatClientRequest chatClientRequest);

	/**
	 * 返回在创建时包含在此链中的所有 {@link CallAdvisor} 实例的列表。
	 */
	List<CallAdvisor> getCallAdvisors();

}
```

和

```java
public interface StreamAdvisorChain extends AdvisorChain {

	/**
	 * 使用给定的请求调用 {@link StreamAdvisorChain} 中的下一个 {@link StreamAdvisor}。
	 */
	Flux<ChatClientResponse> nextStream(ChatClientRequest chatClientRequest);

	/**
	 * 返回在创建时包含在此链中的所有 {@link StreamAdvisor} 实例的列表。
	 */
	List<StreamAdvisor> getStreamAdvisors();

}
```

## 实现 Advisor {#implementing-an-advisor}

要创建 advisor，请实现 `CallAdvisor` 或 `StreamAdvisor`（或两者）。要实现的关键方法是用于非流式的 `nextCall()` 或用于流式 advisors 的 `nextStream()`。

### 示例 {#examples}

我们将提供一些实践示例来说明如何为观察和增强用例实现 advisors。

#### 日志记录 Advisor {#logging-advisor}

我们可以实现一个简单的日志记录 advisor，在调用链中下一个 advisor 之前记录 `ChatClientRequest`，之后记录 `ChatClientResponse`。
请注意，该 advisor 只观察请求和响应，不修改它们。
此实现支持非流式和流式场景。

```java
public class SimpleLoggerAdvisor implements CallAdvisor, StreamAdvisor {

	private static final Logger logger = LoggerFactory.getLogger(SimpleLoggerAdvisor.class);

	@Override
	public String getName() { (1)
		return this.getClass().getSimpleName();
	}

	@Override
	public int getOrder() { (2)
		return 0;
	}

	@Override
	public ChatClientResponse adviseCall(ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain) {
		logRequest(chatClientRequest);

		ChatClientResponse chatClientResponse = callAdvisorChain.nextCall(chatClientRequest);

		logResponse(chatClientResponse);

		return chatClientResponse;
	}

	@Override
	public Flux<ChatClientResponse> adviseStream(ChatClientRequest chatClientRequest,
			StreamAdvisorChain streamAdvisorChain) {
		logRequest(chatClientRequest);

		Flux<ChatClientResponse> chatClientResponses = streamAdvisorChain.nextStream(chatClientRequest);

		return new ChatClientMessageAggregator().aggregateChatClientResponse(chatClientResponses, this::logResponse); (3)
	}

	private void logRequest(ChatClientRequest request) {
		logger.debug("request: {}", request);
	}

	private void logResponse(ChatClientResponse chatClientResponse) {
		logger.debug("response: {}", chatClientResponse);
	}

}
```

1. 为 advisor 提供唯一名称。
2. 您可以通过设置 order 值来控制执行顺序。较低的值先执行。
3. `MessageAggregator` 是一个实用类，将 Flux 响应聚合为单个 ChatClientResponse。
   这在记录或其他观察整个响应而不是流中单个项目的处理时很有用。
   请注意，您不能在 `MessageAggregator` 中更改响应，因为它是只读操作。

#### Re-Reading (Re2) Advisor {#re-reading-re2-advisor}

"[Re-Reading Improves Reasoning in Large Language Models](https://arxiv.org/pdf/2309.06275)" 文章介绍了一种称为 Re-Reading (Re2) 的技术，可以提高大型语言模型的推理能力。
Re2 技术需要像这样增强输入 prompt：

```
{Input_Query}
Read the question again: {Input_Query}
```

实现一个将 Re2 技术应用于用户输入查询的 advisor 可以这样做：

```java
public class ReReadingAdvisor implements BaseAdvisor {

	private static final String DEFAULT_RE2_ADVISE_TEMPLATE = """
			{re2_input_query}
			Read the question again: {re2_input_query}
			""";

	private final String re2AdviseTemplate;

	private int order = 0;

	public ReReadingAdvisor() {
		this(DEFAULT_RE2_ADVISE_TEMPLATE);
	}

	public ReReadingAdvisor(String re2AdviseTemplate) {
		this.re2AdviseTemplate = re2AdviseTemplate;
	}

	@Override
	public ChatClientRequest before(ChatClientRequest chatClientRequest, AdvisorChain advisorChain) { (1)
		String augmentedUserText = PromptTemplate.builder()
			.template(this.re2AdviseTemplate)
			.variables(Map.of("re2_input_query", chatClientRequest.prompt().getUserMessage().getText()))
			.build()
			.render();

		return chatClientRequest.mutate()
			.prompt(chatClientRequest.prompt().augmentUserMessage(augmentedUserText))
			.build();
	}

	@Override
	public ChatClientResponse after(ChatClientResponse chatClientResponse, AdvisorChain advisorChain) {
		return chatClientResponse;
	}

	@Override
	public int getOrder() { (2)
		return this.order;
	}

	public ReReadingAdvisor withOrder(int order) {
		this.order = order;
		return this;
	}

}
```

1. `before` 方法应用 Re-Reading 技术增强用户的输入查询。
2. 您可以通过设置 order 值来控制执行顺序。较低的值先执行。

#### Spring AI 内置 Advisors {#spring-ai-built-in-advisors}

Spring AI 框架提供了几个内置 advisors 来增强您的 AI 交互。以下是可用 advisors 的概述：

##### Chat Memory Advisors {#chat-memory-advisors}

这些 advisors 在 chat memory store 中管理对话历史：

- `SessionMemoryAdvisor` 和 `SessionTurnAdvisor`，由 `SessionAdvisors` 一起构建

  将对话保存在 [session](/spring/spring-ai/api/session) 中，这是一个仅追加的事件日志，并从其视图构建每个 prompt。参见 [ChatClient 集成](/spring/spring-ai/api/session/chat-client)。

- `MessageChatMemoryAdvisor`，自 2.1.0 起弃用，将在 3.0.0 中移除，建议使用 session advisors

  检索 memory 并将其作为消息集合添加到 prompt。这种方法维护对话历史的结构。注意，并非所有 AI 模型都支持此方法。

- `VectorStoreChatMemoryAdvisor`

  从 VectorStore 检索 memory 并将其添加到 prompt 的系统文本中。此 advisor 对于从大型数据集高效搜索和检索相关信息很有用。

##### Question Answering Advisor {#question-answering-advisor}

- `QuestionAnswerAdvisor`

  此 advisor 使用 vector store 提供问答能力，实现 Naive RAG（检索增强生成）模式。

- `RetrievalAugmentationAdvisor`

  Advisor 使用 `org.springframework.ai.rag` 包中定义的构建块实现常见的检索增强生成（RAG）流程，并遵循模块化 RAG 架构。

##### Reasoning Advisor {#reasoning-advisor}

- `ReReadingAdvisor`

  为 LLM 推理实现重新阅读策略，称为 RE2，以增强输入阶段的理解。
  基于文章：[Re-Reading Improves Reasoning in LLMs](https://arxiv.org/pdf/2309.06275)。

##### Tool Calling Advisor {#tool-calling-advisor}

- `ToolCallingAdvisor`

  将工具调用循环作为 advisor 链的一部分处理。此 advisor 总是由 `ChatClient` 自动注册（除非显式禁用），因此即使没有配置静态工具，另一个 advisor 在运行时注入的工具也受支持。它执行模型请求的工具调用并将结果发回，迭代直到不再需要工具调用。实现 `ToolAdvisor`，这是一个标记接口，防止第二个 `ToolCallingAdvisor` 被自动注册。

  有关完整文档，请参见 [递归 Advisors - ToolCallingAdvisor](/spring/spring-ai/api/advisors-recursive#_toolcallingadvisor) 和 [ChatClient - 工具调用](/spring/spring-ai/api/chatclient#_tool_calling)。

##### Content Safety Advisor {#content-safety-advisor}

- `SafeGuardAdvisor`

  一个简单的 advisor，旨在防止模型生成有害或不适当的内容。

  当它阻止请求时，回复是其失败响应而不是模型的答案。
  回复带有 `GuardrailRefusal.FINISH_REASON` 完成原因标记，`GuardrailRefusal.isRefusal(chatResponse)` 将其与答案区分开来。
  您自己的护栏 advisor 应该使用 `GuardrailRefusal.generation(text)` 构建其拒绝，以便诸如 `StructuredOutputValidationAdvisor` 之类的 advisors 不会干扰它。
  `SemanticCacheAdvisor` 不缓存拒绝。
  memory advisors 像存储任何其他回复一样存储它。

  拒绝不是 `entity(...)` 的调用者请求的结构化输出。
  因此 `ChatClient.entity(...)` 抛出 `GuardrailRefusalException`，它携带带有拒绝的响应。
  拒绝以 `FILTERED` [完成原因类别](/spring/spring-ai/api/chatclient#finish-reason-categories) 完成，该异常是 `ContentFilteredException`，因此一个 `catch` 涵盖护栏的拒绝和提供者的安全停止。
  `responseEntity(...)` 返回带有 `null` 实体的响应。

  ```java
  try {
      Order order = chatClient.prompt().user(message).call().entity(Order.class);
  }
  catch (GuardrailRefusalException ex) {
      reply(ex.getRefusal()); // 护栏代替答案说的话
  }
  ```

### 流式 vs 非流式 {#streaming-vs-non-streaming}

![Advisors Streaming vs Non-Streaming Flow](/spring/spring-ai/images/advisors-non-stream-vs-stream.jpg)

- 非流式 advisors 处理完整的请求和响应。
- 流式 advisors 将请求和响应作为连续流处理，使用响应式编程概念（例如，响应的 Flux）。

```java
@Override
public Flux<ChatClientResponse> adviseStream(ChatClientRequest chatClientRequest, StreamAdvisorChain chain) {

    return  Mono.just(chatClientRequest)
            .publishOn(Schedulers.boundedElastic())
            .map(request -> {
                // 这可以由阻塞和非阻塞线程执行。
                // Advisor before next 部分
            })
            .flatMapMany(request -> chain.nextStream(request))
            .map(response -> {
                // Advisor after next 部分
            });
}
```

### 最佳实践 {#best-practices}

1. 保持 advisors 专注于特定任务以获得更好的模块化。
2. 在必要时使用 `adviseContext` 在 advisors 之间共享状态。
3. 实现 advisor 的流式和非流式版本以获得最大灵活性。
4. 仔细考虑链中 advisors 的顺序以确保正确的数据流。

## 破坏性 API 变更 {#breaking-api-changes}

### Advisor 接口 {#advisor-interfaces}

- 在 1.0 M2 中，有单独的 `RequestAdvisor` 和 `ResponseAdvisor` 接口。

  - `RequestAdvisor` 在 `ChatModel.call` 和 `ChatModel.stream` 方法之前调用。
  - `ResponseAdvisor` 在这些方法之后调用。

- 在 1.0 M3 中，这些接口被替换为：

  - `CallAroundAdvisor`
  - `StreamAroundAdvisor`

- 以前是 `ResponseAdvisor` 一部分的 `StreamResponseMode` 已被移除。

- 在 1.0.0 中这些接口被替换：

  - `CallAroundAdvisor` → `CallAdvisor`，`StreamAroundAdvisor` → `StreamAdvisor`，`CallAroundAdvisorChain` → `CallAdvisorChain` 和 `StreamAroundAdvisorChain` → `StreamAdvisorChain`。
  - `AdvisedRequest` → `ChatClientRequest` 和 `AdivsedResponse` → `ChatClientResponse`。

### Context Map 处理 {#context-map-handling}

- 在 1.0 M2 中：

  - context map 是一个单独的方法参数。
  - map 是可变的并沿链传递。

- 在 1.0 M3 中：

  - context map 现在是 `AdvisedRequest` 和 `AdvisedResponse` 记录的一部分。
  - map 是不可变的。
  - 要更新 context，请使用 `updateContext` 方法，它创建一个包含更新内容的新不可修改 map。
