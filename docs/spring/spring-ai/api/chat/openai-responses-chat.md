# OpenAI Responses API

Spring AI 通过 `OpenAiResponsesChatModel` 支持 OpenAI 的 Responses API (`/v1/responses`)，这是除了 [OpenAI Chat](/spring/spring-ai/api/chat/openai-chat) 中描述的 Chat Completions 之外的第二个 OpenAI `ChatModel`。

Responses API 是 OpenAI 新功能发布的端点。
选择它有两个原因：

- **推理与工具调用结合。** 从 GPT-5.4 开始，Chat Completions 不支持使用 `none` 以外的推理努力程度进行工具调用。而 Responses 支持。如果您正在当前旗舰模型上构建代理，这是一个正确性差距，而非缺失功能。
- **推理摘要和服务器执行的工具。** Web 搜索、文件搜索、代码解释器、远程 MCP 和图像生成在 OpenAI 自己的请求中运行，并返回推理摘要而非隐藏它们。

::: warning 警告
`OpenAiResponsesChatModel` 是**无状态的**。
每次调用都发送完整的 `Prompt`；从不要求 OpenAI 记住您的对话。
这里的 "Responses API" 并不意味着 "OpenAI 为您存储会话线程" - 请参阅[无状态性](#statelessness)。
:::

::: warning 警告
目前还没有聊天记忆仓库持久化消息部分，因此只有 `InMemoryChatMemoryRepository` 保留完整对话（包括推理）。
预计在 2.1.0-M2 中实现记忆功能

在连续性丢失的情况下，对话仍然有效，答案仍然正确；模型每轮从头开始推理。
在单个工具循环内，连续性始终保持，因为聊天记忆位于循环之外。
:::

## 前提条件 {#prerequisites}

与 [OpenAI Chat](/spring/spring-ai/api/chat/openai-chat) 相同：通过 `spring.ai.openai.api-key` 设置 API 密钥，并在类路径上添加 `spring-ai-starter-model-openai` starter。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

## 选择端点 {#selecting-the-endpoint}

OpenAI 是 Spring AI 的默认聊天提供者，`ChatClient` 自动配置需要恰好一个 `ChatModel` bean，因此两个 OpenAI 端点是互斥的，而非同时配置。
一个属性决定您使用哪一个：

```properties
# chat-completions (default) | responses
spring.ai.openai.chat.api=responses
```

使用 `responses` 时，自动配置创建单个 `OpenAiResponsesChatModel` bean，而不创建 `OpenAiChatModel` bean。
连接设置保持在 `spring.ai.openai` 下。

如果您确实需要两者 - 例如用 Chat Completions 进行廉价分类，用 Responses 进行代理 - 保持属性为默认值并自己声明第二个模型：

```java
@Bean
OpenAiResponsesChatModel agentChatModel() {
	return OpenAiResponsesChatModel.builder()
		.options(OpenAiResponsesChatOptions.builder()
			.model("gpt-5-mini")
			.reasoningEffort("medium")
			.build())
		.build();
}
```

请注意，第二个 `ChatModel` bean 会使 `ChatClient` 自动配置变得模糊，因此请将其中一个标记为 `@Primary` 或显式构建您的 `ChatClient` 实例。

## 聊天属性 {#chat-properties}

`spring.ai.openai.responses` 前缀配置模型。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.responses.model | 要使用的模型。 | gpt-5-mini |
| spring.ai.openai.responses.max-output-tokens | 生成 token 的上限，包括推理 token。 | \- |
| spring.ai.openai.responses.temperature | 采样温度。 | \- |
| spring.ai.openai.responses.top-p | 核采样。 | \- |
| spring.ai.openai.responses.reasoning-effort | `none`、`minimal`、`low`、`medium` 或 `high`。 | \- |
| spring.ai.openai.responses.reasoning-summary | `auto`、`concise` 或 `detailed`。 | \- |
| spring.ai.openai.responses.verbosity | `low`、`medium` 或 `high`。 | \- |
| spring.ai.openai.responses.strict | 工具模式是否以 strict 方式发送。 | false |
| spring.ai.openai.responses.parallel-tool-calls | 模型是否可以同时请求多个工具。 | \- |
| spring.ai.openai.responses.max-tool-calls | 单次响应中工具调用的上限。 | \- |
| spring.ai.openai.responses.tool-choice | `auto`、`none`、`required`，或命名函数或托管工具类型的 JSON 对象。 | \- |
| spring.ai.openai.responses.include | 额外的响应字段，例如 `web_search_call.results`。 | \- |
| spring.ai.openai.responses.truncation | `auto` 在上下文溢出时丢弃项目，`disabled` 则失败。 | \- |
| spring.ai.openai.responses.service-tier | 处理层级。 | \- |
| spring.ai.openai.responses.prompt-cache-key | 提示缓存的缓存键。 | \- |
| spring.ai.openai.responses.safety-identifier | 稳定的、非识别性的终端用户 ID。 | \- |
| spring.ai.openai.responses.metadata | 附加到响应的任意键/值对。 | \- |
| spring.ai.openai.responses.extra-body | 额外的请求体属性。 | \- |
| spring.ai.openai.responses.hosted-tools.web-search.enabled | 启用服务器端 Web 搜索。 | false |
| spring.ai.openai.responses.hosted-tools.web-search.search-context-size | `low`、`medium` 或 `high`。 | \- |
| spring.ai.openai.responses.hosted-tools.web-search.allowed-domains | 将结果限制在这些域名。 | \- |
| spring.ai.openai.responses.hosted-tools.file-search.vector-store-ids | 要搜索的向量存储；设置一个即启用该工具。 | \- |
| spring.ai.openai.responses.hosted-tools.file-search.max-num-results | 最大结果数。 | \- |
| spring.ai.openai.responses.hosted-tools.code-interpreter.enabled | 启用服务器端 Python 执行。 | false |
| spring.ai.openai.responses.hosted-tools.image-generation.enabled | 启用服务器端图像生成。 | false |

连接属性（`api-key`、`base-url`、`timeout`、`max-retries`、`proxy`、`custom-headers`、Microsoft Foundry 和 GitHub Models 标志）与其他 OpenAI 模型在 `spring.ai.openai` 下共享，可以在 `spring.ai.openai.responses` 下按模型覆盖。

所有这些也可以通过 `OpenAiResponsesChatOptions` 按请求设置：

```java
ChatResponse response = chatModel.call(new Prompt("Plan a two-day trip to Rome.",
		OpenAiResponsesChatOptions.builder()
			.model("gpt-5-mini")
			.reasoningEffort("medium")
			.reasoningSummary("auto")
			.maxOutputTokens(1024)
			.build()));
```

## 无状态性 {#statelessness}

Spring AI 目前仅实现 Responses API 的无状态模式

因此，每次请求都发送 `store: false`，且不可配置。
两个原因，都是正确性而非偏好：

- OpenAI 没有什么需要保留的。对话存在于 `Prompt` 中，既不支持 `previous_response_id` 也不支持服务器端对话，因此存储的响应只会是无人读取的副本。
- 这是推理重放能够工作的关键。使用 `store: true` 时，OpenAI 在服务器端保留推理供 `previous_response_id` 引用，不返回推理以供回传，因此 `include: ["reasoning.encrypted_content"]` 不产生任何结果，连续性会悄然丢失。

因此，响应不会由 OpenAI 代表 Spring AI 保留；您组织的数据保留设置仍适用于请求本身。

## 助手轮次的无损重放 {#lossless-replay}

推理模型以**不透明加密 blob** 的形式返回其思维链，您无法读取。
要在工具调用或后续轮次中保持模型的思维链，必须在下一次请求中准确回传该 blob。
丢弃它不会产生错误 - 只会得到更差的答案、更多的 token 和重复的工作。

因此，整个助手轮次不是一条消息，而是类型化项目的记录 - 推理项目、它产生的函数调用，然后是文本消息。
该记录是助手消息的有序 `List<MessagePart>`，每个项目一个部分，因此交错得以保留，加密 blob 与其所属的推理一起传输：

| 输出项目 | 消息部分 |
| --- | --- |
| `reasoning` | `ReasoningPart`，其 `payload()` 是 `OpaquePayload("openai.responses", "encrypted_content", <blob>)` |
| `message` | `TextPart` |
| `function_call` | `ToolCallPart`，其 `ToolCall.id()` 是 `call_id` |
| `image_generation_call` 带结果 | `MediaPart`，也可通过 `getMedia()` 访问 |
| 其他任何内容，包括 SDK 尚未建模的项目类型 | `UnknownPart`，原样保存项目 |

在下一次请求中，每个部分按部分顺序转换回它来源的项目。
项目 ID、项目状态和助手消息 `phase` 随部分的 `attributes()` 一起携带，因为没有它们就无法重建项目。

有两件事故意不重放：前一个助手轮次的引用 `annotations`，它们在生成元数据上保持可读但对模型无用；以及生成的媒体，API 对此没有输入项目。

推理部分仅在其负载来自此提供者时才重放，这由 `ReasoningPart.replayableTo("openai.responses")` 报告。
Responses API 拒绝没有自己加密内容的推理，因此由 Anthropic 或 Bedrock 产生的推理部分，或在途中丢失负载的推理部分，会以 `DEBUG` 日志跳过而非发送后被拒绝。
轮次仍然继续；模型只是从头开始推理。

## 工具调用 {#tool-calling}

应用程序端工具通过 `ToolCallingAdvisor` 的工作方式与 `OpenAiChatModel` 完全相同。
模型不运行自己的工具循环。

```java
String answer = ChatClient.create(chatModel)
	.prompt()
	.advisors(ToolCallingAdvisor.builder().build())
	.tools(new WeatherTools())
	.user("What is the weather in Paris?")
	.call()
	.content();
```

此端点有两个特定行为：

- **除非您设置 `strict`，否则工具模式以非严格方式发送。** 当标志被省略时，Responses API 尝试严格模式，而 Spring AI 生成的模式经常不满足它，因此显式发送它可以使工具在两个 OpenAI 模型之间行为一致。
- **服务器执行的工具永远不会作为工具调用出现。**
  它们在生成元数据的 `openai.responses.hosted_tool_calls` 键下报告，因此 `ToolCallingAdvisor` 永远不会查找名为 `web_search` 的本地回调。

## 服务器执行的工具 {#server-executed-tools}

这些在 OpenAI 的请求中运行；您的应用程序无需执行任何操作。

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5-mini")
	.hostedTools(
			new HostedTool.WebSearch("high", List.of("spring.io")),
			HostedTool.FileSearch.of("vs_abc123"),
			HostedTool.CodeInterpreter.of(),
			HostedTool.Mcp.of("my-server", "https://mcp.example.com"),
			HostedTool.ImageGeneration.of())
	.build();
```

`HostedTool.Raw` 是 Spring AI 类型化之前 OpenAI 发布的工具的逃生通道：

```java
new HostedTool.Raw(Map.of("type", "local_shell"))
```

来自 Web 和文件搜索的引用位于生成元数据的 `annotations` 键下。
生成的图像作为 `Media` 到达助手消息，标记为项目报告的 `output_format`。

MCP 批准往返未实现，因此 `HostedTool.Mcp` 在构造时拒绝 `requireApproval = "always"`：`mcp_approval_request` 会在工具未运行的情况下结束轮次。请使用 `never`。

## 推理 {#reasoning}

```java
var options = OpenAiResponsesChatOptions.builder()
	.model("gpt-5-mini")
	.reasoningEffort("medium")
	.reasoningSummary("auto")
	.build();

ChatResponse response = chatModel.call(new Prompt("...", options));
String summary = response.getResult().getMetadata().get(OpenAiResponsesMetadata.REASONING_CONTENT);
```

OpenAI 从不返回原始推理文本 - 只有摘要和加密 blob。
推理 token 计数可通过原生使用对象获得，`response.getMetadata().getUsage().getNativeUsage()`。

Spring AI 始终在请求中添加 `include: ["reasoning.encrypted_content"]`。
这是此模型上仅有的两个框架级默认值之一，它的存在是为了正确性：如果 blob 不返回，重放推理轮次就不可能而非仅仅降级。
另一个是上面描述的非严格工具模式。

## 结构化输出 {#structured-output}

`ChatClient.entity()` 工作方式不变。
在底层，`response_format` 变成 `text.format`。

```java
ActorFilms films = ChatClient.create(chatModel)
	.prompt("Generate the filmography for a random actor.")
	.call()
	.entity(ActorFilms.class);
```

## 多模态输入 {#multimodal-input}

支持图像（通过 URL 或字节）和 PDF。

```java
var media = Media.builder()
	.mimeType(MimeTypeUtils.IMAGE_PNG)
	.data(new ClassPathResource("/chart.png"))
	.build();

String description = ChatClient.create(chatModel)
	.prompt()
	.user(user -> user.text("Explain this chart.").media(media))
	.call()
	.content();
```

此端点不支持音频输入和输出，会以明确消息拒绝；请使用 `OpenAiChatModel` 处理音频。

## 轮次记录的类型化访问 {#typed-access-to-the-turn-transcript}

对于您需要记录而非扁平化消息的情况，请读取部分：

```java
ChatResponse response = chatModel.call(new Prompt("..."));
AssistantMessage message = response.getResult().getOutput();

for (MessagePart part : message.getParts()) {
	if (part instanceof ReasoningPart reasoning) {
		System.out.println("thought: " + reasoning.summary());
	}
	else if (part instanceof ToolCallPart toolCall) {
		System.out.println("calls: " + toolCall.toolCall().name());
	}
	else if (part instanceof UnknownPart hostedTool) {
		System.out.println("ran server-side: " + hostedTool.kind());
	}
}
```

`getReasoning()`、`getToolCalls()`、`getMedia()` 和 `getText()` 是同一列表的视图，因此熟悉的访问器继续工作。
没有 OpenAI 特定的 `AssistantMessage` 子类：部分是提供者中立的，这使得重放在流聚合或聊天记忆往返后仍能工作。

## 元数据参考 {#metadata-reference}

助手消息不携带元数据。
轮次报告的超出其部分的所有内容都描述单个响应而非消息，因此它位于生成和响应元数据上；消息元数据被某些聊天记忆仓库持久化而被其他仓库丢弃，这使它成为放置重要内容的错误位置。
这与 `OpenAiChatModel` 不同，后者在消息上发布 `id`、`role`、`finishReason`、`refusal`、`annotations` 和 `reasoningContent`。
下面的键在适用时保持这些名称，因此交换 bean 只会改变您读取它们的位置。

在生成元数据上，使用 `response.getResult().getMetadata()` 读取：

| 键 | 含义 |
| --- | --- |
| `getFinishReason()` | `STOP`、`TOOL_CALLS`、`LENGTH` 或 `CONTENT_FILTER`，通过类型化访问器而非键 |
| `openai.responses.status` | `completed`、`incomplete`、`failed` 等 |
| `openai.responses.incomplete_reason` | `max_output_tokens` 或 `content_filter` |
| `openai.responses.hosted_tool_calls` | 服务器执行的工具调用，作为 `{type, id, status}` 条目 |
| `refusal` | 模型的拒绝文本，或空字符串 |
| `annotations` | 附加到生成文本的引用 |
| `reasoningContent` | 推理摘要，每个推理项目一行 |

`reasoningContent` 是一个扁平化视图，发布在 `OpenAiChatModel` 和 DeepSeek 使用的键下。
权威形式是 `ReasoningPart`，它保持每个推理项目分开，位于它所证明的工具调用之间，并携带重放所需的加密内容。

`openai.responses.hosted_tool_calls` 总结单个请求内的活动，因此下一轮没有什么需要重放的；每个项目的权威副本是它映射到的 `UnknownPart`，它原样保存项目。

`annotations` 键仅在名称上与 `OpenAiChatModel` 匹配。
此模型发布 `List<Map<String, Object>>`；`OpenAiChatModel` 发布 OpenAI SDK 自己的注释对象。
当您将一个 bean 换成另一个时，转换条目的代码需要调整。

在响应元数据上，使用 `response.getMetadata()` 读取：

| 键 | 含义 |
| --- | --- |
| `getId()` | 响应的 `resp_...` ID，通过类型化访问器 |
| `openai.responses.created_at` | 响应创建时间，以纪元以来的秒数表示 |
| `openai.responses.status` | `completed`、`incomplete`、`failed` 等 |
| `openai.responses.incomplete_reason` | `max_output_tokens` 或 `content_filter` |

请注意，`response.getMetadata()` 在流聚合期间从固定字段集重建，因此 `openai.responses.*` 键存在于每个流式块上，但不存在于聚合响应上。
`getId()`、`getModel()` 和 `getUsage()` 在聚合后保留。

完成原因：
`STOP`、`TOOL_CALLS`、`LENGTH`（由于 `max_output_tokens` 而不完整）和 `CONTENT_FILTER`。
`failed` 响应引发 `OpenAiResponsesException` 而非返回空答案。

## 限制 {#limitations}

| 领域 | 行为 |
| --- | --- |
| `n`、停止序列、频率和存在惩罚、`seed`、`logit_bias`、`topK` | 没有 Responses 等效项。每个选项警告一次并忽略。 |
| 音频输入和输出 | 端点不支持。以明确消息拒绝。 |
| 服务器端对话状态 | 未实现；参见[无状态性](#statelessness)。 |
| `store` | 始终作为 `false` 发送且不可配置，因为存储的响应不返回可重放的推理。参见[无状态性](#statelessness)。 |
| 后台执行、上下文压缩、MCP 批准、WebSocket 模式 | 未实现。 |
| 使用存储支持的聊天记忆的推理连续性 | 丢失，因为还没有仓库持久化消息部分。使用 `InMemoryChatMemoryRepository` 和在工具循环内保留。参见[无损重放](#lossless-replay)。 |
| OpenAI 兼容后端（vLLM、Ollama、LiteLLM、网关） | 经常实现 `/v1/chat/completions` 但不实现 `/v1/responses`。Chat Completions 因此保持为默认值。 |
| GitHub Models | GitHub Models 不支持 Responses API |

## 从 Chat Completions 迁移 {#migrating-from-chat-completions}

1. 设置 `spring.ai.openai.chat.api=responses`。
2. 将选项属性从 `spring.ai.openai.chat.**` 移动到 `spring.ai.openai.responses.**`。大多数名称保持不变；`max-tokens` 变为 `max-output-tokens`，`response-format`/`verbosity` 从您的角度来看保持不变。
3. 删除任何 `n`、停止序列、惩罚、`seed` 或 `logit_bias` 设置 - 它们在这里被忽略。
4. 将 `id`、`role`、`finishReason`、`refusal`、`annotations` 或 `reasoningContent` 的任何读取从助手消息的元数据移动到 `response.getResult().getMetadata()`。此模型在消息上不发布任何内容；参见[元数据参考](#metadata-reference)。
5. 如果您依赖跨轮次的推理连续性，请根据[无损重放](#lossless-replay)中的表格检查您的聊天记忆仓库。今天只有 `InMemoryChatMemoryRepository` 保留它。
6. 删除任何 `store` 设置。此端点始终发送 `store=false`；如果您依赖 OpenAI 保留 Chat Completions 输出，这里不再发生。
7. 将任何请求时的 `OpenAiChatOptions` 替换为 `OpenAiResponsesChatOptions`。`OpenAiChatOptions` 构建器像任何其他提供者的选项一样合并到此模型：`model`、`temperature`、`top-p`、`max-tokens` 和 tools 保持不变，但 OpenAI 特定设置如 `reasoningEffort`、`responseFormat` 和 `toolChoice` 不会。
8. `ChatClient` 代码、advisors、`.tools()` 和 `.entity()` 无需更改。
