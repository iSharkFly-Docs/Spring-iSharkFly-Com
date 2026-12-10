# Chat Model API {#ChatModel}

Chat Model API 为开发者提供了将 AI 驱动的聊天补全功能集成到应用程序中的能力。它利用预训练的语言模型，如 GPT（Generative Pre-trained Transformer），根据用户的自然语言输入生成类似人类的响应。

该 API 通常的工作方式是将提示或部分对话发送给 AI 模型，然后模型根据其训练数据和对自然语言模式的理解生成对话的补全或延续。完成的响应随后返回给应用程序，可以呈现给用户或用于进一步处理。

`Spring AI Chat Model API` 被设计为一个简单且可移植的接口，用于与各种 [AI 模型](/spring/spring-ai/concepts#_models) 交互，使开发者能够以最小的代码更改在不同模型之间切换。
这种设计符合 Spring 模块化和可互换性的理念。

此外，借助 `Prompt` 用于输入封装和 `ChatResponse` 用于输出处理等配套类，Chat Model API 统一了与 AI 模型的通信。
它管理请求准备和响应解析的复杂性，提供直接简化的 API 交互。

您可以在[可用实现](/spring/spring-ai/api/chatmodel#_available_implementations)部分找到更多可用实现的信息，以及在 [Chat Models 比较](/spring/spring-ai/api/chat/comparison)部分找到详细的比较。

## API 概述 {#api-overview}

本节提供 Spring AI Chat Model API 接口和相关类的指南。

### ChatModel {#chatmodel}

以下是 [ChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatModel.java) 接口定义：

```java
public interface ChatModel extends Model<Prompt, ChatResponse>, StreamingChatModel {

	default String call(String message) {...}

    @Override
	ChatResponse call(Prompt prompt);
}
```

带有 `String` 参数的 `call()` 方法简化了初始使用，避免了更复杂的 `Prompt` 和 `ChatResponse` 类的复杂性。
在实际应用中，更常见的是使用接受 `Prompt` 实例并返回 `ChatResponse` 的 `call()` 方法。

### StreamingChatModel {#streamingchatmodel}

以下是 [StreamingChatModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/StreamingChatModel.java) 接口定义：

```java
public interface StreamingChatModel extends StreamingModel<Prompt, ChatResponse> {

    default Flux<String> stream(String message) {...}

    @Override
	Flux<ChatResponse> stream(Prompt prompt);
}
```

`stream()` 方法接受与 `ChatModel` 类似的 `String` 或 `Prompt` 参数，但它使用响应式 Flux API 流式传输响应。

### Prompt {#prompt}

[Prompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-client-chat/src/main/java/org/springframework/ai/chat/prompt/Prompt.java) 是一个 `ModelRequest`，它封装了一个 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 对象列表和可选的模型请求选项。
以下列表显示了 `Prompt` 类的截断版本，省略了构造函数和其他实用方法：

```java
public class Prompt implements ModelRequest<List<Message>> {

    private final List<Message> messages;

    private ChatOptions modelOptions;

	@Override
	public ChatOptions getOptions() {...}

	@Override
	public List<Message> getInstructions() {...}

    // 省略构造函数和实用方法
}
```

#### Message {#message}

`Message` 接口封装了 `Prompt` 的文本内容、元数据属性集合以及称为 `MessageType` 的分类。

接口定义如下：

```java
public interface Content {

	String getText();

	Map<String, Object> getMetadata();
}

public interface Message extends Content {

	MessageType getMessageType();
}
```

多模态消息类型还实现了 `MediaContent` 接口，提供 `Media` 内容对象列表。

```java
public interface MediaContent extends Content {

	Collection<Media> getMedia();

}
```

`Message` 接口有各种实现，对应于 AI 模型可以处理的消息类别：

![Spring AI Message API](/spring/spring-ai/images/spring-ai-message-api.jpg)

聊天补全端点根据对话角色区分消息类别，有效地由 `MessageType` 映射。

例如，OpenAI 识别不同对话角色的消息类别，如 `system`、`user`、`function` 或 `assistant`。

虽然 `MessageType` 一词可能暗示特定的消息格式，但在此上下文中，它有效地指定了消息在对话中扮演的角色。

对于不使用特定角色的 AI 模型，`UserMessage` 实现作为标准类别，通常代表用户生成的查询或指令。
要了解 `Prompt` 和 `Message` 的实际应用及其关系，特别是在这些角色或消息类别的上下文中，请参阅 [Prompts](/spring/spring-ai/api/prompt) 部分的详细解释。

#### Chat Options {#chat-options}

表示可以传递给 AI 模型的选项。`ChatOptions` 类是 `ModelOptions` 的子类，用于定义可以传递给 AI 模型的一些可移植选项。
`ChatOptions` 类定义如下：

```java
public interface ChatOptions extends ModelOptions {

	String getModel();
	Double getFrequencyPenalty();
	Integer getMaxTokens();
	Double getPresencePenalty();
	List<String> getStopSequences();
	Double getTemperature();
	Integer getTopK();
	Double getTopP();
	ChatOptions.Builder<?> mutate();

}
```

此外，每个特定模型的 ChatModel/StreamingChatModel 实现都可以有自己的选项传递给 AI 模型。例如，OpenAI Chat Completion 模型有自己的选项，如 `logitBias`、`seed` 和 `user`。

Spring AI 提供了一个复杂的系统来配置和使用 Chat Models。
它允许在启动时设置默认配置，同时提供在每个请求基础上覆盖这些设置的灵活性。
这种方法使开发者能够轻松使用不同的 AI 模型并根据需要调整参数，所有这些都在 Spring AI 框架提供的一致接口内完成。

使用 `ChatModel.call() / ChatModel/stream()` 时，传递的 prompt 需要包含一组完整的选项，这些选项将完全优先于模型中设置的选项（或在 `Prompt` 中使用 `null` 选项以使用模型的默认值）。

[ChatClient](/spring/spring-ai/api/chatclient) 抽象允许增量方法，用户可以提供一个"增量"定制器，在每个请求基础上覆盖默认选项。

以下流程图说明了 Spring AI 如何处理 Chat Models 的配置和执行：

![chat model conversions](/spring/spring-ai/images/chat-model-conversions.png)

1. 启动配置 - ChatModel/StreamingChatModel 使用"启动"Chat Options 初始化。
   这些选项在 ChatModel 初始化期间设置，旨在提供默认配置。
2. 运行时配置 - 对于每个请求，Prompt 可以包含运行时 Chat Options：这些完全覆盖启动选项。
3. 输入处理 - "转换输入"步骤将输入指令转换为原生的、模型特定的格式。
4. 输出处理 - "转换输出"步骤将模型的响应转换为标准化的 `ChatResponse` 格式。

### ChatResponse {#ChatResponse}

`ChatResponse` 类的结构如下：

```java
public class ChatResponse implements ModelResponse<Generation> {

    private final ChatResponseMetadata chatResponseMetadata;
	private final List<Generation> generations;

	@Override
	public ChatResponseMetadata getMetadata() {...}

    @Override
	public List<Generation> getResults() {...}

    // 省略其他方法
}
```

[ChatResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/ChatResponse.java) 类保存 AI 模型的输出，每个 `Generation` 实例包含单个 prompt 可能产生的多个输出之一。

`ChatResponse` 类还携带关于 AI 模型响应的 `ChatResponseMetadata` 元数据。

### Generation {#Generation}

最后，[Generation](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/model/Generation.java) 类从 `ModelResult` 扩展，表示模型输出（assistant 消息）和相关元数据：

```java
public class Generation implements ModelResult<AssistantMessage> {

	private final AssistantMessage assistantMessage;
	private ChatGenerationMetadata chatGenerationMetadata;

	@Override
	public AssistantMessage getOutput() {...}

	@Override
	public ChatGenerationMetadata getMetadata() {...}

    // 省略其他方法
}
```

### Message Parts {#message-parts}

`AssistantMessage`、`UserMessage`、`ToolResponseMessage` 的内容是有序的 `MessagePart` 条目列表，可通过 `getParts()` 获取。
Part 是以下类型之一，全部在 `org.springframework.ai.chat.messages.part` 包中：

| Part | 内容 |
| --- | --- |
| `TextPart` | 一段文本。 |
| `ReasoningPart` | 模型的推理：文本、可选摘要、`redacted` 标志，以及必须原样返回的提供者负载（如签名）。 |
| `ToolCallPart` | 工具调用，包装 `AssistantMessage.ToolCall`；提供者特定的额外字段位于其属性中。 |
| `ToolResultPart` | 带有内容部分列表的工具结果，用于工具结果携带文本以外的内容时。 |
| `MediaPart` | 图像、音频、视频或文档 `Media`。 |
| `UnknownPart` | Spring AI 不建模的提供者块，保留为原始 JSON 以便可以重放给同一提供者。 |

熟悉的访问器是按部分顺序对 parts 的视图：`getText()` 连接 `TextPart` 条目，`getMedia()` 选择 `MediaPart` 条目，在 `AssistantMessage` 上 `getToolCalls()` 选择完整的 `ToolCallPart` 条目，`getReasoning()` 选择 `ReasoningPart` 条目。
有 parts 但没有 text part 的消息具有空文本。

通过构造函数或 `content(...)`、`text(...)`、`toolCalls(...)` 和 `media(...)` 构建器方法构建的消息以传统顺序获取其 parts：首先是文本，然后是工具调用，然后是媒体，因此现有代码保持不变地工作。
要控制顺序，直接添加 parts：

```java
UserMessage question = UserMessage.builder()
    .part(TextPart.of("What changed between these two charts?"))
    .part(MediaPart.of(firstChart))
    .part(MediaPart.of(secondChart))
    .build();

ChatResponse response = chatModel.call(new Prompt(question));
AssistantMessage answer = response.getResult().getOutput();
for (ReasoningPart reasoning : answer.getReasoning()) {
    System.out.println("Reasoning: " + reasoning.text());
}
System.out.println(answer.getText());
```

Part 可以携带带有 `provider`、`kind` 和不透明 `data` 的 `OpaquePayload`，例如 Anthropic thinking 签名或 Gemini thought 签名。
生成负载的 chat model 在下一个请求中原样重放它，其他 chat models 跳过它，因此对话历史可以在提供者之间移动。
提供者页面记录了每个 chat model 生成的负载和属性。

流式传输时，每个块携带其 parts，标记有它们所属内容块的索引和 `partial` 标志，参见 `StreamingParts`。
`MessageAggregator`，由 `ChatClient` 和 advisors 使用，从块重建完整的 parts 并剥离流属性，因此聚合的消息等于阻塞调用返回的消息。
部分 `ToolCallPart` 是工具调用参数增量，仅为显示而流式传输：它不是工具调用，聚合器跳过它，完整调用在同一索引处跟随，参见[流式工具调用参数](/spring/spring-ai/api/tools#streaming-tool-call-arguments)。

## 可用实现 {#available-implementations}

此图说明了统一接口 `ChatModel` 和 `StreamingChatModel` 用于与来自不同提供者的各种 AI 聊天模型交互，允许轻松集成和在不同 AI 服务之间切换，同时为客户端应用程序维护一致的 API。

![spring ai chat completions clients](/spring/spring-ai/images/spring-ai-chat-completions-clients.jpg)

- [OpenAI Chat Completion](/spring/spring-ai/api/chat/openai-chat)（流式、多模态和函数调用支持）
- [Ollama Chat Completion](/spring/spring-ai/api/chat/ollama-chat)（流式、多模态和函数调用支持）
- [Amazon Bedrock](/spring/spring-ai/api/bedrock)
- [Mistral AI Chat Completion](/spring/spring-ai/api/chat/mistralai-chat)（流式和函数调用支持）
- [Anthropic Chat Completion](/spring/spring-ai/api/chat/anthropic-chat)（流式和函数调用支持）
- [Qxotic jinfer Chat](/spring/spring-ai/api/chat/jinfer-chat)（JVM 内本地推理；流式、多模态和函数调用支持）

::: tip 提示
在 [Chat Models 比较](/spring/spring-ai/api/chat/comparison)部分找到可用 Chat Models 的详细比较。
:::

## Chat Model API {#chat-model-api}

Spring AI Chat Model API 建立在 Spring AI `Generic Model API` 之上，提供 Chat 特定的抽象和实现。
这允许轻松集成和在不同 AI 服务之间切换，同时为客户端应用程序维护一致的 API。
以下类图说明了 Spring AI Chat Model API 的主要类和接口。

![spring ai chat api](/spring/spring-ai/images/spring-ai-chat-api.jpg)
