# 将 Anthropic 模块迁移到官方 Java SDK {#anthropic-migration}

在 `2.0.0-M3` 版本中，`spring-ai-anthropic` 在官方 `com.anthropic:anthropic-java` SDK 之上进行了重写，取代了手写的 `RestClient` / `WebClient` 实现。之前的 `AnthropicApi` 类是一个包含 47 个嵌套 DTO 记录的 2300 行文件。

新模块是 SDK 之上的轻量级适配器，而不是并行 API。Spring AI 的价值在于其自身的抽象 - `ChatModel`、`ChatClient`、advisors、可观测性、自动配置 - 以及跨提供商工作的功能。SDK 已经涵盖的功能（cache-control 建模、流式传输、速率限制处理）在之前模块中的包装器被删除而不是继续保留，因此应用程序直接使用 SDK 的类型。这保持了较小的接口面积，并避免了 Anthropic 发布新 SDK 版本时的漂移。

Maven 坐标、`spring-ai-starter-model-anthropic` Boot starter 和 `spring.ai.anthropic.*` 配置属性均保持不变。
`ChatClient` API 保持不变。
`ChatModel.call(Prompt)` 和 `ChatModel.stream(Prompt)` 保持其签名不变。
`AnthropicChatOptions` 保留所有现有字段，并为 skills、web search、service tier、inference geo 和 structured output 添加新字段。

## Anthropic Java SDK 3.x {#anthropic-sdk-3}

Spring AI 现在使用 Anthropic Java SDK `3.4.0`，API 版本为 `2026-10-21`。
此升级不需要额外的依赖版本更改。

从 Java 配置和 prompt 选项中移除 `temperature`、`topP` 和 `topK`，包括显式默认值。
移除相应的 `spring.ai.anthropic.chat.temperature`、`spring.ai.anthropic.chat.top-p` 和 `spring.ai.anthropic.chat.top-k` 属性，包括它们的遗留 `.options` 别名。
Java 方法和 Boot 属性为了兼容性而保留并标记为已弃用。
非空采样值，无论是作为模型默认值还是作为请求覆盖设置的，都会被丢弃且永远不会发送到 API。
当构建模型时以及对于每个携带这些值的请求，都会记录一条列出丢弃值的 `WARN` 消息。
Extended thinking 不再需要设置 `temperature(1.0)`。

API Key 现在使用 `Authorization: Bearer` 头而不是 `X-Api-Key`。
更新依赖于之前头的代理、请求拦截器和头白名单。
覆盖认证的自定义拦截器现在必须替换 `Authorization`。

直接 SDK 调用者必须使用 `addUserMessageOfContentBlockParams` 和 `addAssistantMessageOfContentBlockParams` 而不是它们的 `OfBlockParams` 等效项。
`MessageParam` 现在是角色特定消息类型的联合，其内容访问器使用 `contentBlockParams`、`asContentBlockParams` 和 `isContentBlockParams`。
`HttpRequest.body()` 和重命名的 `RequestOptions.timeout()` 和 `RequestOptions.followRedirects()` 访问器返回 `Optional`。
`HttpRequest` 构建器需要 base URL。

请参阅 [Anthropic API 迁移指南](https://platform.claude.com/docs/en/api/migration-2026-10-21#java)了解上游更改。

## 变更内容 {#what-changed}

| 领域 | 变更 |
| --- | --- |
| `AnthropicChatModel` 构造 | 移除了公共构造函数。使用 `AnthropicChatModel.builder()`。 |
| `org.springframework.ai.anthropic.api.AnthropicApi` 及其嵌套 DTO | 已移除。对于直接 API 访问，使用 SDK 的 `com.anthropic.client.AnthropicClient`。 |
| `AnthropicCacheOptions`、`AnthropicCacheStrategy`、`AnthropicCacheTtl`、`CacheBreakpointTracker`、`CacheEligibilityResolver` | 从 `org.springframework.ai.anthropic.api`（和 `api.utils`）移动到根 `org.springframework.ai.anthropic` 包。枚举值不变。 |
| `CitationDocument` | 重命名为 `AnthropicCitationDocument`。 |
| `AnthropicCacheType`、`StreamHelper`、`metadata.AnthropicRateLimit` | 移除，无直接替代。 |
| 默认 `maxTokens` | 从 `500` 更改为 `4096`。 |
| 传递依赖 `com.squareup.okhttp3:okhttp` | 新增，由 `com.anthropic:anthropic-java` 引入。 |

## 如果您仅使用 ChatClient 或 ChatModel {#if-you-use-only-423-or-424}

如果您的代码如下所示，则无需迁移：

```java
@Autowired ChatClient.Builder builder;

String response = builder.build()
    .prompt("Tell me a joke")
    .call()
    .content();
```

自动配置生成一个连接到基于新 SDK 实现的 `AnthropicChatModel` bean。调用代码不受影响。

需要注意的一个行为变化是新的默认 `maxTokens` 值（请参阅 [default-max-tokens](#default-max-tokens)）。

## 如果您以编程方式构造 `AnthropicChatModel` {#programmatic-construction}

用构建器替换直接构造函数使用：

```java
// 之前
AnthropicApi anthropicApi = new AnthropicApi(apiKey);
AnthropicChatModel chatModel = new AnthropicChatModel(anthropicApi,
    AnthropicChatOptions.builder().model("claude-haiku-4-5").maxTokens(2048).build(),
    retryTemplate,
    toolCallingManager);

// 之后
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .apiKey(apiKey)
    .defaultOptions(AnthropicChatOptions.builder()
        .model("claude-haiku-4-5")
        .maxTokens(2048)
        .build())
    .toolCallingManager(toolCallingManager)
    .build();
```

构建器还接受 `baseUrl`、`timeout`、`maxRetries`、`proxy`、`customHeaders`、`observationRegistry` 和 `observationConvention`。
没有 `retryTemplate` 构建器方法；重试现在由 SDK 处理（请参阅 [retry-behavior](#retry-behavior)）。

## 如果您导入了 Cache 或 Citation 类型 {#if-you-imported-cache-or-citation-types}

cache 和 citation 辅助类从 `api`（和 `api.utils`）子包移动到根 `org.springframework.ai.anthropic` 包。
按如下方式更新导入：

| 旧导入 | 新导入 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheOptions` | `org.springframework.ai.anthropic.AnthropicCacheOptions` |
| `org.springframework.ai.anthropic.api.AnthropicCacheStrategy` | `org.springframework.ai.anthropic.AnthropicCacheStrategy` |
| `org.springframework.ai.anthropic.api.AnthropicCacheTtl` | `org.springframework.ai.anthropic.AnthropicCacheTtl` |
| `org.springframework.ai.anthropic.api.utils.CacheBreakpointTracker` | `org.springframework.ai.anthropic.CacheBreakpointTracker` |
| `org.springframework.ai.anthropic.api.utils.CacheEligibilityResolver` | `org.springframework.ai.anthropic.CacheEligibilityResolver` |
| `org.springframework.ai.anthropic.api.CitationDocument` | `org.springframework.ai.anthropic.AnthropicCitationDocument` |

`AnthropicCacheStrategy` 的枚举值（`NONE`、`TOOLS_ONLY`、`SYSTEM_ONLY`、`SYSTEM_AND_TOOLS`、`CONVERSATION_HISTORY`）和 `AnthropicCacheTtl`（`FIVE_MINUTES`、`ONE_HOUR`）保持不变。
`plainText(...)`、`pdf(...)` 和 `customContent(...)` 工厂方法仍存在于重命名的 `AnthropicCitationDocument` 中。

## 如果您直接使用 AnthropicApi {#if-you-used-425-directly}

`AnthropicApi`、其嵌套 DTO 记录和 `AnthropicCacheType` 已移除。在使用 SDK 客户端之前，考虑 `AnthropicChatModel` 是否涵盖了您正在做的事情。通常是的，而且您保留了框架集成。

`AnthropicChatModel` 在原始 `AnthropicClient` 之上添加了以下功能：

- 提供商中立的请求和响应类型（`Prompt`、`ChatResponse`、`Generation`、`Usage`），因此应用程序代码不依赖于 `com.anthropic.*`。
- 与 `ToolCallback` 和 `ToolCallingManager` 循环集成的工具调用，包括自动多轮执行。
- 作为 Reactor `Flux<ChatResponse>` 的流式传输，而不是 SDK 基于回调的 `AsyncStreamResponse`。
- 带有策略建模、TTL 控制和 4 断点强制执行的 Prompt 缓存（`AnthropicCacheOptions`）。
- 带有四种位置变体的 `Citation` 在 `ChatResponseMetadata` 下公开。
- Skills、内置 web search、service tier、inference geo 和 structured output 作为 `AnthropicChatOptions` 字段，全部可从 `spring.ai.anthropic.chat.*` 绑定。
- Spring Boot 自动配置和 Micrometer 可观测性。
- 模型之上的 `ChatClient` 管道（advisors、消息模板、RAG、对话记忆、structured-output 转换器）。
- 提供商可移植性：相同的 `ChatClient` 代码可在 OpenAI、Bedrock、Google GenAI 和其他提供商上运行。

对于典型的 chat 使用，切换到 `AnthropicChatModel.builder()`（请参阅 [programmatic-construction](#programmatic-construction)）：

```java
// 之前
AnthropicApi api = new AnthropicApi(apiKey);
AnthropicApi.ChatCompletionRequest req = new AnthropicApi.ChatCompletionRequest(
    AnthropicApi.ChatModel.CLAUDE_HAIKU_4_5.getValue(),
    List.of(new AnthropicApi.AnthropicMessage(List.of(new AnthropicApi.ContentBlock("hello")), AnthropicApi.Role.USER)),
    null, 1024, null, 0.7, null, null, null, null, false);
ResponseEntity<AnthropicApi.ChatCompletionResponse> resp = api.chatCompletionEntity(req);

// 之后
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .apiKey(apiKey)
    .defaultOptions(AnthropicChatOptions.builder()
        .model("claude-haiku-4-5")
        .maxTokens(1024)
        .build())
    .build();
ChatResponse response = chatModel.call(new Prompt("hello"));
```

如果您确实需要 `AnthropicChatModel` 未暴露的 Anthropic API 表面（beta 端点、files API、custom skills CRUD），请使用 SDK 客户端。此时您在框架之外 - 没有可观测性，没有提供商中立性，没有 `ChatClient` 管道：

```java
import com.anthropic.client.AnthropicClient;
import com.anthropic.client.okhttp.AnthropicOkHttpClient;
import com.anthropic.models.messages.MessageCreateParams;
import com.anthropic.models.messages.Model;

AnthropicClient client = AnthropicOkHttpClient.builder().apiKey(apiKey).build();
MessageCreateParams params = MessageCreateParams.builder()
    .model(Model.CLAUDE_HAIKU_4_5)
    .maxTokens(1024)
    .addUserMessage("hello")
    .build();
com.anthropic.models.messages.Message message = client.messages().create(params);
```

手写的记录类型在 SDK 的 `com.anthropic.models.messages.*` 下有直接对应：

| 移除的类型（旧 `AnthropicApi.*`） | SDK 替代（`com.anthropic.models.messages.*`） |
| --- | --- |
| `ChatCompletionRequest` | `MessageCreateParams` |
| `ChatCompletionResponse` | `Message` |
| `AnthropicMessage` | `MessageParam` |
| `ContentBlock` | `ContentBlock`（密封联合：`TextBlock`、`ToolUseBlock`、`ThinkingBlock`、`RedactedThinkingBlock`、`ServerToolUseBlock`、`WebSearchToolResultBlock`、`ContainerUploadBlock` 等） |
| `Tool` | `Tool` |
| `ToolChoiceAuto` / `ToolChoiceAny` / `ToolChoiceTool` / `ToolChoiceNone` | `ToolChoice`（密封联合，包含 `ToolChoiceAuto`、`ToolChoiceAny`、`ToolChoiceTool`、`ToolChoiceNone` 变体） |
| `Source`（图像 / PDF 媒体） | `Base64ImageSource`、`UrlImageSource`、`Base64PdfSource`、`UrlPdfSource` |
| `MessageStartEvent`、`ContentBlockStartEvent`、`ContentBlockDeltaEvent`、`MessageDeltaEvent` 等 | `RawMessageStreamEvent`（密封联合） |

::: info 注意
`ToolUseBlock.input()` 返回 SDK 的 `JsonValue`，而不是 JSON 字符串。在 `JsonValue` 上调用 `.toString()` 会产生 Java map 语法（`{key=value}`），看起来像 JSON 但不是。使用 `JsonValue.Visitor<T>` 遍历它或通过 Jackson 序列化以获取真正的 JSON 字符串。
:::

## 移除以支持 SDK 等效项 {#removed-in-favor-of-sdk-equivalents}

这些类型被删除是因为 SDK 已经暴露了相同的概念。直接使用 SDK 类型。

| 已移除 | 替代 |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheType` | `com.anthropic.models.messages.CacheControlEphemeral`。旧枚举仅携带字面值 `ephemeral`，这也是 API 支持的唯一 cache-control 类型。 |
| `org.springframework.ai.anthropic.api.StreamHelper` | `com.anthropic.core.http.AsyncStreamResponse<RawMessageStreamEvent>`。`StreamHelper` 是旧 `WebClient` 流式路径的内部 SSE 合并辅助器；SDK 现在原生提供流事件，Spring AI 在内部将它们桥接到 Reactor `Flux`。调用 `ChatModel.stream(Prompt)` 的代码不受影响。 |
| `org.springframework.ai.anthropic.metadata.AnthropicRateLimit` | `com.anthropic.errors.RateLimitException`（在重试耗尽后由 SDK 抛出），加上 SDK 响应对象上的头。用异常处理替换从 `ChatResponseMetadata` 读取速率限制元数据的代码。 |

## 行为变更 {#behavior-changes}

### Prompt 级选项不再与模型默认值合并 {#prompt-option-merging}

之前的模块通过 `ModelOptionsUtils.copyToTarget(...)` 和 `ModelOptionsUtils.merge(...)` 将 prompt 级 `AnthropicChatOptions` 合并到模型级默认值中，因此 `model`、`stopSequences` 和任何其他未设置的字段都从模型的默认值填充：

```java
// 之前：仅设置 maxTokens；model + stopSequences 从默认值继承。
Prompt prompt = new Prompt(
    "Tell me a joke",
    AnthropicChatOptions.builder().maxTokens(2048).build());
chatModel.call(prompt);
```

新模块不进行合并。
Prompt 级选项实例按原样使用；如果 prompt 没有选项，则使用模型默认值。

```java
// 之后：prompt 级选项必须是"完整的"，或为 null。
Prompt prompt = new Prompt(
    "Tell me a joke",
    chatModel.getOptions().mutate().maxTokens(2048).build());
chatModel.call(prompt);
```

这是 [升级到 2.0.0-M5 - ChatOptions 处理](/spring/spring-ai/upgrade-notes#upgrading-to-2-0-0-M5) 中更广泛变更的前向移植，提前为 Anthropic 着陆。
`ChatClient` 在到达模型之前执行自己的合并，因此使用 `ChatClient` 的调用者不受影响。

### 默认 `maxTokens` 现在是 4096 {#default-max-tokens}

`AnthropicChatOptions` 将 `maxTokens` 默认值从 `500` 改为 `4096`。
之前的默认值经常截断响应；新值与其他 Spring AI chat 模块匹配。

如果您依赖 `500` 来限制成本，请显式设置它：

```properties
spring.ai.anthropic.chat.max-tokens=500
```

### 重试使用 SDK `maxRetries`，而不是 `RetryTemplate` {#retry-behavior}

之前的模块在其构造函数中接受 Spring Retry `RetryTemplate`。
重试现在由 SDK 处理并通过 `maxRetries`（默认 `2`）配置：

```properties
spring.ai.anthropic.max-retries=5
```

任何专门为 Anthropic 模块连接的 `RetryTemplate` bean 都可以移除。
如需更精细的控制，请通过自定义 `AnthropicSetup` 配置 SDK 客户端。

### 流式 thinking 事件 {#streaming-thinking-events}

两个变更影响订阅原始 `Flux<ChatResponse>` 流（而不是让 `ChatClient` 或 `MessageAggregator` 折叠它）的用户。

现在每个流式块都携带一个 `MessagePart`，标记有其所属内容块的索引（`StreamingParts.partIndex`），对于 delta 还有 `StreamingParts.isPartial`。
SDK 将 thinking 文本及其签名作为单独的事件传递，模块以这种方式转发它们：带有 thinking 文本的部分 `ReasoningPart`，然后是仅携带签名负载的部分 `ReasoningPart`，然后是作为部分 `TextPart` 的文本 delta。
`MessageAggregator` 和 `ChatClient` 的内置聚合合并每个块的部分并按块顺序重建消息。

流式块形状的完整集合：

| 块 | 块消息携带 |
| --- | --- |
| Thinking 文本 delta | 块索引处的部分 `ReasoningPart(text)`；`getText()` 为空 |
| Thinking 签名 delta | 带有空文本和 `OpaquePayload("anthropic", "signature", ...)` 的部分 `ReasoningPart` |
| Redacted thinking 块 | 没有文本但带有 `OpaquePayload("anthropic", "redacted_thinking", ...)` 的完整 `ReasoningPart` |
| Server tool use 或 result、container upload | 完整的 `UnknownPart` 持有块 JSON，在块停止时发出 |
| 文本 delta | 块索引处的部分 `TextPart`；`getText()` 返回 delta |
| 最终块（`message_delta`） | 其块索引处的完整 `ToolCallPart`、finish reason 和 usage；`getText()` 为空 |
| 同步 thinking 块（非流式） | 一个 `Generation`，其消息按块顺序持有 `ReasoningPart`、`TextPart` 和 `ToolCallPart` |

在一个版本中，thinking、签名和 redacted 块还携带之前的元数据键 `properties.thinking = true`、`properties.thinkingText`、`properties.signature` 和 `properties.data`。
它们已弃用并将被移除；请改为读取 parts。
非流式响应不再为每个 thinking 块发出一个 `Generation` 或 `signature` 和 `data` 元数据键。

### Prompt 缓存变更 {#prompt-caching-changes}

如果您配置了 `AnthropicCacheOptions`，需要了解三个行为：

- **4 断点限制在 Spring AI 中强制执行，而不是在 API 中。** Anthropic 允许每个请求最多 4 个缓存断点。之前的模块传递标记并让 API 拒绝超出的。`CacheBreakpointTracker` 现在保持计数并静默跳过超过 4 的添加，记录一次性 `WARN`。达到上限的最可能方式是 `SYSTEM_AND_TOOLS` 与多块系统缓存和 citation 文档结合。之前因 API 错误失败的请求现在可能以减少的缓存成功，因此请在升级后检查您的缓存命中率。
- **`AnthropicCacheStrategy.NONE` 表示"未设置"，而不是"已禁用"。** 在 prompt 级别设置 `NONE` 会回退到模型默认值。要在模型默认值启用缓存时关闭缓存，请构建第二个以 `AnthropicCacheOptions.disabled()` 作为默认值的 `AnthropicChatModel`。
- **Tool 缓存 TTL 取自 `MessageType.SYSTEM`。** `resolveToolCacheControl` 查找 `messageTypeTtl(MessageType.SYSTEM)`，无论策略如何。设置 `messageTypeTtl(MessageType.USER, ONE_HOUR)` 对工具缓存没有影响。

### Citation 文档一致性在客户端验证 {#citation-document-consistency-is-validated-client-side}

Anthropic API 要求单个请求中带有 citation 配置的每个 `DocumentBlockParam` 共享相同的 `citations.enabled` 值。
`AnthropicChatOptions.validateCitationConsistency()` 现在强制执行此操作，并在发送请求之前抛出 `IllegalArgumentException`。之前的模块让 API 返回 HTTP 400。
混合启用和禁用 citation 文档的测试或调用站点现在将在构建时失败，而不是在网络调用时失败。

## 新的 OkHttp 传递依赖 {#new-okhttp-transitive-dependency}

`com.anthropic:anthropic-java` 引入了 `com.squareup.okhttp3:okhttp`。
大多数应用程序不会注意到；如果您有严格的依赖收敛规则或现有的 OkHttp 固定版本，您可能需要一个 `<dependencyManagement>` 条目。

## 新功能 {#new-capabilities}

迁移还启用了几个 Anthropic 功能。请参阅 [Anthropic Chat](/spring/spring-ai/api/chat/anthropic-chat) 获取完整参考。

- 原生 skills（`AnthropicSkill`、`AnthropicSkillContainer`）。
- 内置 web search 工具（`AnthropicWebSearchTool`）。
- Service tier 选择（`AnthropicServiceTier`）。
- 数据驻留的 Inference geo（`us`、`eu`）。
- 通过 `JsonOutputFormat` 和 `Effort` 的原生 structured output（需要 `claude-sonnet-4-6` 或更新版本）。
- Extended-thinking 显示模式（summarized / omitted）。
- 带有四种位置变体的 `Citation` 类型（`CHAR_LOCATION`、`PAGE_LOCATION`、`CONTENT_BLOCK_LOCATION`、`WEB_SEARCH_RESULT_LOCATION`）。
- `AnthropicChatOptions#httpHeaders` 上的每请求 HTTP 头，与 `AbstractAnthropicOptions` 上客户端级的 `customHeaders` 不同。`customHeaders` 在客户端上设置一次并应用于每个请求；`httpHeaders` 按 `Prompt` 设置并在请求构建时合并。对请求跟踪、beta-API 切换和路由很有用。

## 静默失败的情况 {#things-that-fail-silently}

编译错误很容易发现。这些不会抛出异常；它们会产生不同的输出。

- **部分 prompt 级选项。** `new Prompt(text, AnthropicChatOptions.builder().maxTokens(2048).build())` 不再从模型的默认值继承 `model`、`stopSequences` 等（请参阅 [prompt-option-merging](#prompt-option-merging)）。没有编译错误，没有异常；请求以不同的值运行。如果升级后输出发生漂移并且您直接调用 `ChatModel`，请首先查看这里。
- 如果升级后成本上升，请检查您是否依赖旧的 `500` Token `maxTokens` 默认值来限制响应。
- **超过四个的缓存断点被丢弃。** 将多块系统缓存与工具和 citation 文档堆叠可能会超过 Anthropic 的 4 断点上限。`CacheBreakpointTracker` 跳过多余的并记录一次 `WARN`。缓存命中率下降但没有错误。
- 过时的 `org.springframework.ai.anthropic.api.AnthropicCache*` 导入是升级后大多数编译错误的来源。项目范围的查找替换可以修复它们。
