# Chat 响应元数据

使用 AI（如 OpenAI 的 ChatGPT）会消耗资源并根据通过 API 向 AI 发出的使用量和请求生成 AI 提供商返回的指标。
消耗通常以在给定时间范围内（如每月）发出的请求或使用的 token 形式计算，AI 提供商使用此信息来衡量消耗并重置限制。
您的速率限制直接由您在 AI 提供商注册时选择的计划决定。
例如，您可以通过链接查看 OpenAI 的 [速率限制](https://platform.openai.com/docs/guides/rate-limits?context=tier-free) 和 [计划](https://openai.com/pricing#language-models) 的详细信息。

为了帮助深入了解您的 AI（模型）消耗和一般使用情况，Spring AI 提供了一个 API 来内省 AI 提供商在其 API 中返回的元数据。

Spring AI 定义了 3 种主要类型来检查这些指标：`ChatResponseMetadata`、`RateLimit` 和 `Usage`。
所有这些类型都可以从由 AI 请求发起和返回的 `ChatResponse` 中以编程方式访问。

## `ChatResponseMetadata` {#ChatResponseMetadata}

当通过 AI 提供商的 API 发出 AI 请求并返回 AI 响应时，Spring AI 会自动创建 `ChatResponseMetadata` 实例。
您可以使用以下方式从 `ChatResponse` 访问 AI 提供商元数据：

**从 `ChatResponse` 访问 `ChatResponseMetadata`**

```java
ChatResponse response = chatModel.call(prompt);

ChatResponseMetadata metadata = response.getMetadata();

String id = metadata.getId();
String model = metadata.getModel();
RateLimit rateLimit = metadata.getRateLimit();
Usage usage = metadata.getUsage();
PromptMetadata promptMetadata = metadata.getPromptMetadata();
```

您可以想象，可以使用 AI 对您自己的 Spring 应用程序进行速率限制，或以自动化、智能和实时的方式限制 `Prompt` 大小（这会影响您的 token 使用量）。
至少，您可以简单地收集这些指标来监控和报告您的消耗。

## Rate Limit {#RateLimit}

`RateLimit` 接口提供对 AI 提供商在进行 AI 请求时返回的 API 使用实际信息的访问。

**`RateLimit` 接口**

```java
interface RateLimit {

	Long getRequestsLimit();

	Long getRequestsRemaining();

	Duration getRequestsReset();

	Long getTokensLimit();

	Long getTokensRemaining();

	Duration getTokensReset();

}
```

`requestsLimit` 和 `requestsRemaining` 让您知道，根据您注册时选择的 AI 提供商计划，您总共可以发出多少 AI 请求以及在给定时间范围内的剩余余额。
`requestsReset` 返回时间范围到期和您的限制根据所选计划重置之前的 `Duration`。
`tokensLimit`、`tokensRemaining` 和 `tokensReset` 的方法类似，但侧重于 token 限制、余额和重置。

**从 `ChatResponseMetadata` 访问 `RateLimit`**

```java
RateLimit rateLimit = metadata.getRateLimit();

Long tokensRemaining = rateLimit.getTokensRemaining();

// 对 RateLimit 元数据做一些有趣的事情
```

像 [OpenAI](https://platform.openai.com/docs/guides/rate-limits/rate-limits-in-headers) 这样的 AI 提供商在其 REST API 响应的 HTTP 头中返回速率限制信息。
当模型实现映射这些头时，它们通过 `RateLimit` 公开。

支持因模型实现而异。
当速率限制信息不可用时，`getRateLimit()` 返回一个 `EmptyRateLimit`，其访问器返回零而不是 `null`。
使用 `instanceof EmptyRateLimit` 来区分缺失的速率限制和真正的零值。

## Usage {#Usage}

`Usage` 数据可以从 `ChatResponseMetadata` 对象获取。
`Usage` 接口定义如下：

**`Usage` 接口**

```java
interface Usage {

	Integer getPromptTokens();

	Integer getCompletionTokens();

	default Integer getTotalTokens() { ... }

	Object getNativeUsage();

}
```

方法名称不言自明：它们告诉您 AI 处理 `Prompt` 和生成响应所需的 token。
`totalTokens` 是 `promptTokens` 和 `completionTokens` 的总和。
Spring AI 默认计算此值，但该信息也在 AI 响应中由像 OpenAI 这样的提供商返回。

### 与 ChatModel 一起使用 {#using-with-chatmodel}

以下是一个完整示例，展示如何使用 OpenAI 的 ChatModel 跟踪使用量：

```java
@SpringBootConfiguration
public class Configuration {

	@Bean
	public OpenAiChatModel openAiChatModel() {
		return OpenAiChatModel.builder()
			.options(OpenAiChatOptions.builder()
				.apiKey(System.getenv("OPENAI_API_KEY"))
				.build())
			.build();
	}

}

@Service
public class ChatService {

	private final OpenAiChatModel chatModel;

	public ChatService(OpenAiChatModel chatModel) {
		this.chatModel = chatModel;
	}

	public void demonstrateUsage() {
		// 创建聊天提示
		Prompt prompt = new Prompt("What is the weather like today?");

		// 获取聊天响应
		ChatResponse response = this.chatModel.call(prompt);

		// 访问使用信息
		Usage usage = response.getMetadata().getUsage();

		// 获取标准使用指标
		System.out.println("Prompt Tokens: " + usage.getPromptTokens());
		System.out.println("Completion Tokens: " + usage.getCompletionTokens());
		System.out.println("Total Tokens: " + usage.getTotalTokens());

		// 访问具有详细 token 信息的原生 OpenAI 使用数据
		if (usage.getNativeUsage() instanceof com.openai.models.completions.CompletionUsage nativeUsage) {

			// 详细的提示 token 信息
			nativeUsage.promptTokensDetails().ifPresent(details -> {
				System.out.println("Prompt Tokens Details:");
				details.audioTokens().ifPresent(tokens -> System.out.println("- Audio Tokens: " + tokens));
				details.cachedTokens().ifPresent(tokens -> System.out.println("- Cached Tokens: " + tokens));
			});

			// 详细的完成 token 信息
			nativeUsage.completionTokensDetails().ifPresent(details -> {
				System.out.println("Completion Tokens Details:");
				details.reasoningTokens().ifPresent(tokens -> System.out.println("- Reasoning Tokens: " + tokens));
				details.acceptedPredictionTokens().ifPresent(tokens -> System.out.println("- Accepted Prediction Tokens: " + tokens));
				details.audioTokens().ifPresent(tokens -> System.out.println("- Audio Tokens: " + tokens));
				details.rejectedPredictionTokens().ifPresent(tokens -> System.out.println("- Rejected Prediction Tokens: " + tokens));
			});
		}
	}
}
```

### 与 ChatClient 一起使用 {#using-with-chatclient}

如果您使用 `ChatClient`，可以使用 `ChatResponse` 对象访问使用信息：

```java
ChatResponse response = chatClient.prompt("What is the weather like today?")
		.call()
		.chatResponse();

Usage usage = response.getMetadata().getUsage();
```

## 提示缓存使用指标 {#prompt-cache-usage-metrics}

对于支持提示缓存的提供商，`Usage` 接口提供对缓存指标的统一访问，无需特定于提供商的转换：

```java
Usage usage = response.getMetadata().getUsage();

// 统一的缓存指标 - 适用于所有提供商
Long cacheReadTokens = usage.getCacheReadInputTokens();
Long cacheWriteTokens = usage.getCacheWriteInputTokens();

if (cacheReadTokens != null && cacheReadTokens > 0) {
	System.out.println("Cache hit: " + cacheReadTokens + " tokens read from cache");
}
if (cacheWriteTokens != null && cacheWriteTokens > 0) {
	System.out.println("Cache write: " + cacheWriteTokens + " tokens written to cache");
}
```

这些方法对于不支持提示缓存的提供商返回 `null`。

下表显示了按提供商划分的提示缓存指标可用性：

| 提供商 | Cache Read Tokens | Cache Write Tokens |
| --- | --- | --- |
| Anthropic | 是 | 是（`cacheCreationInputTokens`） |
| AWS Bedrock | 是 | 是 |
| OpenAI | 是（`cachedTokens`） | 否 |
| Google Gemini | 是（`cachedContentTokenCount`） | 否 |
| DeepSeek | 否 | 否 |
| Mistral | 否 | 否 |
| Ollama | 否 | 否 |
| Qxotic jinfer | 是 | 否 |

::: info 注意
对于详细的特定于提供商的缓存指标（例如 Gemini 中按模态的缓存细分），使用 `getNativeUsage()` 访问提供商的原生使用对象。
:::

## 多步骤流程中的累积使用量 {#cumulative-usage-across-multi-step-flows}

当响应通过多步骤流程（如工具调用循环）产生时，`getUsage()` 报告该交换中每个模型调用的**累积** token 使用量，而不仅仅是最后一次调用。
例如，触发一次工具调用的 `ChatClient` 对话至少执行两次模型调用，返回的 `getUsage()` 反映两者的总和。

```java
ChatResponse response = chatClient.prompt("What is the weather in Paris?")
		.tools(new WeatherTools())
		.call()
		.chatResponse();

// 工具调用循环中所有模型调用的累积
Usage usage = response.getMetadata().getUsage();
int totalTokens = usage.getTotalTokens();
```

累积总数通过 `org.springframework.ai.support.UsageCalculator` 计算，该类对标准 token 计数和统一缓存指标（`getCacheReadInputTokens()` / `getCacheWriteInputTokens()`）求和。

::: warning 警告
特定于提供商的原生使用对象无法跨响应合并。
因此，一旦使用量跨多个模型调用聚合（例如工具调用循环之后），`getNativeUsage()` 返回 `null`；它仅对单次调用响应保留。
如果您需要提供商的原生使用对象，请从单个 `ChatModel` 调用而不是多步骤 `ChatClient` 交换中读取它。
:::
