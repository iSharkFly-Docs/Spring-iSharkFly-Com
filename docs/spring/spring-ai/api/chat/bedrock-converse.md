# Bedrock Converse API

[Amazon Bedrock Converse API](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html) 提供了一个统一的对话式 AI 模型接口，具有增强的功能，包括函数/工具调用、多模态输入和流式响应。

Bedrock Converse API 具有以下高级特性：

- 工具/函数调用：支持对话过程中的函数定义和工具使用
- 多模态输入：能够在对话中处理文本和图像输入
- 流式支持：实时流式传输模型响应
- 系统消息：支持系统级指令和上下文设置

::: tip 提示
Bedrock Converse API 在多个模型提供商之间提供了统一的接口，同时处理 AWS 特定的身份验证和基础设施问题。
目前，Converse API [支持的模型](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html) 包括：
`Amazon Titan`、`Amazon Nova`、`AI21 Labs`、`Anthropic Claude`、`Cohere Command`、`Meta Llama`、`Mistral AI`。
:::

::: info 注意
按照 Bedrock 的建议，Spring AI 正在过渡到使用 Amazon Bedrock 的 Converse API 来实现 Spring AI 中的所有聊天对话功能。
虽然现有的 [InvokeModel API](/spring/spring-ai/api/bedrock-chat) 支持对话应用程序，但我们强烈建议对所有聊天对话模型采用 Converse API。

Converse API 不支持 Embedding 操作，因此这些操作将保留在当前 API 中，现有 `InvokeModel API` 中的 Embedding 模型功能将继续维护。
:::

## 前提条件 {#prerequisites}

请参阅 [Amazon Bedrock 入门](https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started.html) 来设置 API 访问权限。

- 获取 AWS 凭证：如果您还没有 AWS 账户和配置好的 AWS CLI，这个视频指南可以帮助您进行配置：[AWS CLI &amp; SDK Setup in Less Than 4 Minutes!](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb)。您应该能够获得您的访问密钥和安全密钥。
- 启用要使用的模型：前往 [Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home)，从左侧的 [Model Access](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess) 菜单中，配置对您要使用的模型的访问权限。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称已经有了重大变更。
请参阅 [升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) 了解更多信息。
:::

将 `spring-ai-starter-model-bedrock-converse` 依赖项添加到您项目的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-bedrock-converse</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock-converse'
}
```
:::

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分，将 Spring AI BOM 添加到您的构建文件中。
:::

### 聊天属性 {#chat-properties}

前缀 `spring.ai.bedrock.aws` 是用于配置 AWS Bedrock 连接的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 要使用的 AWS 区域 | us-east-1 |
| spring.ai.bedrock.aws.timeout | 整个 API 调用的 AWS 最大持续时间 | 5m |
| spring.ai.bedrock.aws.connection-timeout | 建立连接时的最大等待时间 | 5s |
| spring.ai.bedrock.aws.connection-acquisition-timeout | 从连接池获取新连接的最大等待时间 | 30s |
| spring.ai.bedrock.aws.async-read-timeout | 读取异步响应的最大持续时间 | 30s |
| spring.ai.bedrock.aws.access-key | AWS 访问密钥 | \- |
| spring.ai.bedrock.aws.secret-key | AWS 私有密钥 | \- |
| spring.ai.bedrock.aws.session-token | 临时凭证的 AWS 会话 Token | \- |
| spring.ai.bedrock.aws.profile.name | AWS 配置文件名称 | \- |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 凭证文件路径 | \- |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 配置文件路径 | \- |

::: info 注意
聊天自动配置的启用和禁用现在通过前缀为 `spring.ai.model.chat` 的顶级属性进行配置。

要启用，设置 spring.ai.model.chat=bedrock-converse（默认已启用）

要禁用，设置 spring.ai.model.chat=none（或任何不匹配 bedrock-converse 的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.bedrock.converse.chat` 是为 Converse API 配置聊天模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.bedrock.converse.chat.enabled（已移除且不再有效） | 启用 Bedrock Converse 聊天模型。 | true |
| spring.ai.model.chat | 启用 Bedrock Converse 聊天模型。 | bedrock-converse |
| spring.ai.bedrock.converse.chat.model | 要使用的模型 ID。您可以使用 [支持的模型和模型特性](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html) | 无。从 AWS Bedrock 控制台选择您的 [modelId](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/models)。 |
| spring.ai.bedrock.converse.chat.temperature | 控制输出的随机性。值范围为 [0.0,1.0] | 0.8 |
| spring.ai.bedrock.converse.chat.top-p | 采样时考虑的 Token 的最大累积概率。 | AWS Bedrock 默认值 |
| spring.ai.bedrock.converse.chat.top-k | 生成下一个 Token 时的 Token 选择数量。 | AWS Bedrock 默认值 |
| spring.ai.bedrock.converse.chat.max-tokens | 生成响应中的最大 Token 数。 | 500 |

## 运行时选项 {#chat-options}

使用可移植的 `ChatOptions` 或 `BedrockChatOptions` 可移植构建器来创建模型配置，例如 temperature、maxToken、topP 等。

在启动时，可以使用 `BedrockConverseProxyChatModel(api, options)` 构造函数或 `spring.ai.bedrock.converse.chat.*` 属性配置默认选项。

在运行时，您可以通过向 `Prompt` 调用添加新的、特定于请求的选项来覆盖默认选项：

```java
var options = BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .temperature(0.6)
        .maxTokens(300)
        .toolCallbacks(List.of(FunctionToolCallback.builder("getCurrentWeather", new WeatherService())
            .description("Get the weather in location. Return temperature in 36°F or 36°C format. Use multi-turn if needed.")
            .inputType(WeatherService.Request.class)
            .build()))
        .build();

String response = ChatClient.create(this.chatModel)
    .prompt("What is current weather in Amsterdam?")
    .options(options)
    .call()
    .content();
```

## 提示缓存 {#prompt-caching}

AWS Bedrock 的 [提示缓存功能](https://docs.aws.amazon.com/bedrock/latest/userguide/prompt-caching.html) 允许您缓存常用提示，以降低成本并提高重复交互的响应时间。
当您缓存一个提示时，后续的相同请求可以重用缓存的内容，显著减少处理的输入 Token 数量。

::: info 注意
**支持的模型**

提示缓存支持通过 AWS Bedrock 提供的 Claude 3.x、Claude 4.x 和 Amazon Nova 模型。

**Token 要求**

不同的模型有不同的最小 Token 阈值才能使缓存有效：
\- Claude Sonnet 4 和大多数模型：1024+ Token
\- 特定模型的要求可能有所不同 - 请查阅 AWS Bedrock 文档
:::

### 缓存策略 {#cache-strategies}

Spring AI 通过 `BedrockCacheStrategy` 枚举提供策略性缓存放置：

- `NONE`：完全禁用提示缓存（默认）
- `SYSTEM_ONLY`：仅缓存系统消息内容
- `TOOLS_ONLY`：仅缓存工具定义（仅限 Claude 模型）
- `SYSTEM_AND_TOOLS`：同时缓存系统消息和工具定义（仅限 Claude 模型）
- `CONVERSATION_HISTORY`：在聊天记忆场景中缓存整个对话历史

这种策略性方法确保最佳的缓存断点放置，同时保持在 AWS Bedrock 的 4 个断点限制内。

::: info 注意
**Amazon Nova 限制**

Amazon Nova 模型（Nova Micro、Lite、Pro、Premier）仅支持对 `system` 和 `messages` 内容进行缓存。
它们**不**支持对 `tools` 进行缓存。

如果您尝试对 Nova 模型使用 `TOOLS_ONLY` 或 `SYSTEM_AND_TOOLS` 策略，AWS 将返回 `ValidationException`。
对于 Amazon Nova 模型，请使用 `SYSTEM_ONLY` 策略。
:::

### 启用提示缓存 {#enabling-prompt-caching}

通过在 `BedrockChatOptions` 上设置 `cacheOptions` 并选择一个 `strategy` 来启用提示缓存。

#### 仅系统缓存 {#system-only-caching}

最常见的用例 - 在多个请求之间缓存系统指令：

```java
// Cache system message content
ChatResponse response = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage("You are a helpful AI assistant with extensive knowledge..."),
            new UserMessage("What is machine learning?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(500)
            .build()
    )
);
```

#### 仅工具缓存 {#tools-only-caching}

缓存大型工具定义，同时保持系统提示动态（仅限 Claude 模型）：

```java
// Cache tool definitions only
ChatResponse response = chatModel.call(
    new Prompt(
        "What's the weather in San Francisco?",
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.TOOLS_ONLY)
                .build())
            .toolCallbacks(weatherToolCallbacks)  // Large tool definitions
            .maxTokens(500)
            .build()
    )
);
```

::: info 注意
此策略仅在 Claude 模型上受支持。
Amazon Nova 模型将返回 `ValidationException`。
:::

#### 系统和工具缓存 {#system-and-tools-caching}

同时缓存系统指令和工具定义以实现最大重用（仅限 Claude 模型）：

```java
// Cache system message and tool definitions
ChatResponse response = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage("You are a weather analysis assistant..."),
            new UserMessage("What's the weather like in Tokyo?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(weatherToolCallbacks)
            .maxTokens(500)
            .build()
    )
);
```

::: info 注意
此策略使用 2 个缓存断点（一个用于工具，一个用于系统）。
仅在 Claude 模型上受支持。
:::

#### 对话历史缓存 {#conversation-history-caching}

为多轮聊天机器人和助手缓存不断增长的对话历史：

::: info 注意
`MessageChatMemoryAdvisor` 和 `ChatMemory` API 自 2.1.0 版本起已弃用，将在 3.0.0 版本中移除，建议使用 [会话记忆](/spring/spring-ai/api/session)；请参阅 [迁移到会话记忆](/spring/spring-ai/api/chat-memory#chat-memory-migration)。
:::

```java
// Cache conversation history with ChatClient and memory
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultSystem("You are a personalized career counselor...")
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

String response = chatClient.prompt()
    .user("What career advice would you give me?")
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .options(BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .cacheOptions(BedrockCacheOptions.builder()
            .strategy(BedrockCacheStrategy.CONVERSATION_HISTORY)
            .build())
        .maxTokens(500)
        .build())
    .call()
    .content();
```

#### 工具结果缓存 {#tool-result-caching}

多轮工具调用会在每轮添加一个助手 `toolUse` 消息和一个用户 `toolResult` 消息。
仅使用对话历史缓存时，这些附加的工具结果保留在用户消息缓存点之后，并在下一个请求中被再次处理。

启用 `cacheToolResults` 可在请求中最后一个工具结果消息之后添加另一个缓存点：

```java
BedrockCacheOptions cacheOptions = BedrockCacheOptions.builder()
    .strategy(BedrockCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

该选项默认为 `false`，仅在 `CONVERSATION_HISTORY` 策略下生效。
当存在多轮工具调用时，只有最后一个工具结果消息会获得额外的缓存点，从而使所有前面的工具输出成为缓存前缀的一部分。
此额外的点计入 AWS Bedrock 的每请求缓存检查点限制。

相同的选项可以通过 Spring Boot 属性进行配置：

```yaml
spring:
  ai:
    bedrock:
      converse:
        chat:
          cache-options:
            strategy: CONVERSATION_HISTORY
            cache-tool-results: true
```

#### 多块系统消息缓存 {#multi-block-system-message-caching}

当使用 advisor（例如 RAG 上下文注入）时，您的系统提示可能由多个 `SystemMessage` 实例组成：一个静态前缀（您的基础指令）和一个动态后缀（advisor 注入的上下文，每次请求都会变化）。

默认情况下，当启用 `SYSTEM_ONLY` 或 `SYSTEM_AND_TOOLS` 缓存时，每个 `SystemMessage` 都作为单独的 `SystemContentBlock` 发出，缓存点放置在**最后一个块之后**。
如果该内容的任何部分在请求之间发生变化，整个系统缓存将失效 - 导致每次请求都产生 1.25 倍的缓存写入成本，而不是便宜得多的缓存读取。

`multiBlockSystemCaching` 选项通过将缓存点放置在**倒数第二个**系统块之后（即静态前缀和动态后缀之间的边界）来解决此问题，因此即使最后一个块自由变化，静态部分仍然保持缓存。

```java
BedrockCacheOptions cacheOptions = BedrockCacheOptions.builder()
    .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
    .multiBlockSystemCaching(true)
    .ttl(BedrockCacheTtl.ONE_HOUR)
    .build();

BedrockChatOptions chatOptions = BedrockChatOptions.builder()
    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
    .cacheOptions(cacheOptions)
    .build();

// Static system prompt (will be cached)
SystemMessage staticPrompt = new SystemMessage("You are an expert assistant...");
// Dynamic RAG context (injected by advisor, changes each request)
SystemMessage dynamicContext = new SystemMessage("Relevant context: " + ragResults);

Prompt prompt = new Prompt(List.of(staticPrompt, dynamicContext, new UserMessage("...")), chatOptions);
```

这会生成形如 `[text(static), cachePoint, text(dynamic)]` 的 Bedrock `system` 数组，因此只有静态前缀参与缓存键。

::: info 注意
如果只有一个 `SystemMessage`，缓存点将放置在该单个块之后（与默认行为相同）。
`multiBlockSystemCaching` 选项仅在有两个或更多系统消息时才会改变放置位置。
:::

::: warning 警告
消息顺序很重要。缓存点始终放置在倒数第二个系统块之后，因此静态内容必须在消息列表中排在动态内容之前。如果您将基础指令注册为第一个 `SystemMessage`，并让 advisor 在之后附加动态上下文，这种顺序自然就满足了。
:::

#### 使用 ChatClient 流式 API {#using-chatclient-fluent-api}

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .system("You are an expert document analyst...")
    .user("Analyze this large document: " + document)
    .options(BedrockChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .cacheOptions(BedrockCacheOptions.builder()
            .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
            .build())
        .build())
    .call()
    .content();
```

### 使用示例 {#usage-example}

以下是一个完整的示例，演示了带有成本跟踪的提示缓存：

```java
// Create system content that will be reused multiple times
String largeSystemPrompt = "You are an expert software architect specializing in distributed systems...";
// (Ensure this is 1024+ tokens for cache effectiveness)

// First request - creates cache
ChatResponse firstResponse = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(largeSystemPrompt),
            new UserMessage("What is microservices architecture?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(500)
            .build()
    )
);

// Access cache-related token usage from metadata
Integer cacheWrite1 = (Integer) firstResponse.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead1 = (Integer) firstResponse.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");

System.out.println("Cache creation tokens: " + cacheWrite1);
System.out.println("Cache read tokens: " + cacheRead1);

// Second request with same system prompt - reads from cache
ChatResponse secondResponse = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(largeSystemPrompt),  // Same prompt - cache hit
            new UserMessage("What are the benefits of event sourcing?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(500)
            .build()
    )
);

Integer cacheWrite2 = (Integer) secondResponse.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead2 = (Integer) secondResponse.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");

System.out.println("Cache creation tokens: " + cacheWrite2); // Should be 0
System.out.println("Cache read tokens: " + cacheRead2);      // Should be > 0
```

### Token 使用跟踪 {#token-usage-tracking}

AWS Bedrock 通过响应提供特定于缓存的指标。
缓存指标可以通过两种方法访问：

#### 原生使用对象（推荐用于可观测性） {#native-usage-object-recommended-for-observability}

对于可观测性处理程序和指标收集，通过原生 `TokenUsage` 对象访问缓存指标：

```java
import software.amazon.awssdk.services.bedrockruntime.model.TokenUsage;

ChatResponse response = chatModel.call(/* ... */);

// Access cache metrics from native TokenUsage object
TokenUsage tokenUsage = (TokenUsage) response.getMetadata()
    .getUsage()
    .getNativeUsage();

if (tokenUsage != null) {
    Integer cacheWrite = tokenUsage.cacheWriteInputTokens();
    Integer cacheRead = tokenUsage.cacheReadInputTokens();
    System.out.println("Cache write: " + cacheWrite + ", Cache read: " + cacheRead);
}
```

#### 元数据 Map（向后兼容） {#metadata-map-backward-compatible}

缓存指标也可以通过元数据 Map 访问，以实现向后兼容：

```java
ChatResponse response = chatModel.call(/* ... */);

// Access cache metrics from metadata Map
Integer cacheWrite = (Integer) response.getMetadata()
    .getMetadata()
    .get("cacheWriteInputTokens");
Integer cacheRead = (Integer) response.getMetadata()
    .getMetadata()
    .get("cacheReadInputTokens");
```

特定于缓存的指标包括：

- `cacheWriteInputTokens`：返回创建缓存条目时使用的 Token 数量
- `cacheReadInputTokens`：返回从现有缓存条目读取的 Token 数量

当您首次发送缓存提示时：
\- `cacheWriteInputTokens` 将大于 0
\- `cacheReadInputTokens` 将为 0

当您再次发送相同的缓存提示时（在 5 分钟 TTL 内）：
\- `cacheWriteInputTokens` 将为 0
\- `cacheReadInputTokens` 将大于 0

### 实际用例 {#real-world-use-cases}

#### 法律文档分析 {#legal-document-analysis}

通过在多个问题之间缓存文档内容，高效分析大型法律合同或合规文档：

```java
// Load a legal contract (PDF or text)
String legalContract = loadDocument("merger-agreement.pdf"); // ~3000 tokens

// System prompt with legal expertise
String legalSystemPrompt = "You are an expert legal analyst specializing in corporate law. " +
    "Analyze the following contract and provide precise answers about terms, obligations, and risks: " +
    legalContract;

// First analysis - creates cache
ChatResponse riskAnalysis = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(legalSystemPrompt),
            new UserMessage("What are the key termination clauses and associated penalties?")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(1000)
            .build()
    )
);

// Subsequent questions reuse cached document - 90% cost savings
ChatResponse obligationAnalysis = chatModel.call(
    new Prompt(
        List.of(
            new SystemMessage(legalSystemPrompt), // Same content - cache hit
            new UserMessage("List all financial obligations and payment schedules.")
        ),
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                .build())
            .maxTokens(1000)
            .build()
    )
);
```

#### 批量代码审查 {#batch-code-review}

使用一致的审查标准处理多个代码文件，同时缓存审查指南：

```java
// Define comprehensive code review guidelines
String reviewGuidelines = """
    You are a senior software engineer conducting code reviews. Apply these criteria:
    - Security vulnerabilities and best practices
    - Performance optimizations and memory usage
    - Code maintainability and readability
    - Testing coverage and edge cases
    - Design patterns and architecture compliance
    """;

List<String> codeFiles = Arrays.asList(
    "UserService.java", "PaymentController.java", "SecurityConfig.java"
);

List<String> reviews = new ArrayList<>();

for (String filename : codeFiles) {
    String sourceCode = loadSourceFile(filename);

    ChatResponse review = chatModel.call(
        new Prompt(
            List.of(
                new SystemMessage(reviewGuidelines), // Cached across all reviews
                new UserMessage("Review this " + filename + " code:\n\n" + sourceCode)
            ),
            BedrockChatOptions.builder()
                .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                .cacheOptions(BedrockCacheOptions.builder()
                    .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                    .build())
                .maxTokens(800)
                .build()
        )
    );

    reviews.add(review.getResult().getOutput().getText());
}

// Guidelines cached after first request, subsequent reviews are faster and cheaper
```

#### 带知识库的客户支持 {#customer-support-with-knowledge-base}

创建一个缓存产品知识库的客户支持系统，以提供一致、准确的响应：

```java
// Load comprehensive product knowledge
String knowledgeBase = """
    PRODUCT DOCUMENTATION:
    - API endpoints and authentication methods
    - Common troubleshooting procedures
    - Billing and subscription details
    - Integration guides and examples
    - Known issues and workarounds
    """ + loadProductDocs(); // ~2500 tokens

@Service
public class CustomerSupportService {

    public String handleCustomerQuery(String customerQuery, String customerId) {
        ChatResponse response = chatModel.call(
            new Prompt(
                List.of(
                    new SystemMessage("You are a helpful customer support agent. " +
                        "Use this knowledge base to provide accurate solutions: " + knowledgeBase),
                    new UserMessage("Customer " + customerId + " asks: " + customerQuery)
                ),
                BedrockChatOptions.builder()
                    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                    .cacheOptions(BedrockCacheOptions.builder()
                        .strategy(BedrockCacheStrategy.SYSTEM_ONLY)
                        .build())
                    .maxTokens(600)
                    .build()
            )
        );

        return response.getResult().getOutput().getText();
    }
}

// Knowledge base is cached across all customer queries
// Multiple support agents can benefit from the same cached content
```

#### 多租户 SaaS 应用程序 {#multi-tenant-saas-application}

在不同租户之间缓存共享的工具定义，同时为每个租户自定义系统提示：

```java
// Shared tool definitions (cached once, used across all tenants)
List<FunctionToolCallback> sharedTools = createLargeToolRegistry(); // ~2000 tokens

// Tenant-specific configuration
@Service
public class MultiTenantAIService {

    public String processRequest(String tenantId, String userQuery) {
        // Load tenant-specific system prompt (changes per tenant)
        String tenantPrompt = loadTenantSystemPrompt(tenantId);

        ChatResponse response = chatModel.call(
            new Prompt(
                List.of(
                    new SystemMessage(tenantPrompt), // Tenant-specific, not cached
                    new UserMessage(userQuery)
                ),
                BedrockChatOptions.builder()
                    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
                    .cacheOptions(BedrockCacheOptions.builder()
                        .strategy(BedrockCacheStrategy.TOOLS_ONLY)
                        .build())
                    .toolCallbacks(sharedTools) // Shared tools - cached
                    .maxTokens(500)
                    .build()
            )
        );

        return response.getResult().getOutput().getText();
    }
}

// Tools cached once, each tenant gets customized system prompt
```

### 最佳实践 {#best-practices}

1. **选择正确的策略**：

   - 对于可重用的系统提示和指令，使用 `SYSTEM_ONLY`（适用于所有模型）
   - 当您有大型稳定工具但动态系统提示时，使用 `TOOLS_ONLY`（仅限 Claude）
   - 当系统和工具都很大且稳定时，使用 `SYSTEM_AND_TOOLS`（仅限 Claude）
   - 对于多轮对话，将 `CONVERSATION_HISTORY` 与 ChatClient 记忆一起使用
   - 使用 `NONE` 显式禁用缓存

2. **满足 Token 要求**：专注于缓存满足最小 Token 要求的内容（大多数模型为 1024+ Token）。

3. **重用相同内容**：缓存在提示内容完全匹配时效果最好。
   即使是微小的更改也需要新的缓存条目。

4. **监控 Token 使用情况**：使用元数据指标跟踪缓存有效性：

   ```text
   Integer cacheWrite = (Integer) response.getMetadata().getMetadata().get("cacheWriteInputTokens");
   Integer cacheRead = (Integer) response.getMetadata().getMetadata().get("cacheReadInputTokens");
   if (cacheRead != null && cacheRead > 0) {
       System.out.println("Cache hit: " + cacheRead + " tokens saved");
   }
   ```

5. **策略性缓存放置**：实现会根据您选择的策略自动在最佳位置放置缓存断点，确保符合 AWS Bedrock 的 4 个断点限制。

6. **缓存生命周期**：AWS Bedrock 缓存的默认 TTL（生存时间）为 5 分钟，但也支持 1 小时的 TTL 持续时间。
   每次缓存访问都会重置计时器。
   这可以使用 `BedrockCacheOptions` 上的 `BedrockCacheTtl` 或通过 `spring.ai.bedrock.converse.chat.cache-options.ttl` 属性进行配置。

7. **模型兼容性**：注意特定于模型的限制：

   - **Claude 模型**：支持所有缓存策略
   - **Amazon Nova 模型**：仅支持 `SYSTEM_ONLY` 和 `CONVERSATION_HISTORY`（不支持工具缓存）

8. **工具稳定性**：当使用 `TOOLS_ONLY`、`SYSTEM_AND_TOOLS` 或 `CONVERSATION_HISTORY` 策略时，确保工具保持稳定。
   更改工具定义将由于级联失效而使所有下游缓存断点失效。

### 缓存失效和级联行为 {#cache-invalidation-and-cascade-behavior}

AWS Bedrock 遵循具有级联失效的分层缓存模型：

**缓存层次结构**：`工具 → 系统 → 消息`

每个级别的更改会使该级别及所有后续级别失效：

| 变更内容 | 工具缓存 | 系统缓存 | 消息缓存 |
| --- | --- | --- | --- |
| 工具 | ❌ 失效 | ❌ 失效 | ❌ 失效 |
| 系统 | ✅ 有效 | ❌ 失效 | ❌ 失效 |
| 消息 | ✅ 有效 | ✅ 有效 | ❌ 失效 |

**使用 `SYSTEM_AND_TOOLS` 策略的示例**：

```java
// Request 1: Cache both tools and system
ChatResponse r1 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("System prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(tools)
            .build()
    )
);
// Result: Both caches created

// Request 2: Change only system prompt (tools same)
ChatResponse r2 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("DIFFERENT system prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(tools) // SAME tools
            .build()
    )
);
// Result: Tools cache HIT (reused), system cache MISS (recreated)

// Request 3: Change tools (system same as Request 2)
ChatResponse r3 = chatModel.call(
    new Prompt(
        List.of(new SystemMessage("DIFFERENT system prompt"), new UserMessage("Question")),
        BedrockChatOptions.builder()
            .cacheOptions(BedrockCacheOptions.builder()
                .strategy(BedrockCacheStrategy.SYSTEM_AND_TOOLS)
                .build())
            .toolCallbacks(newTools) // DIFFERENT tools
            .build()
    )
);
// Result: BOTH caches MISS (tools change invalidates everything downstream)
```

### 实现细节 {#implementation-details}

Spring AI 中的提示缓存实现遵循以下关键设计原则：

1. **策略性缓存放置**：缓存断点根据选择的策略自动放置在最佳位置，确保符合 AWS Bedrock 的 4 个断点限制。
2. **提供商可移植性**：缓存配置通过 `BedrockChatOptions` 完成，而不是通过单个消息，在切换不同 AI 提供商时保持兼容性。
3. **线程安全**：缓存断点跟踪采用线程安全机制实现，以正确处理并发请求。
4. **UNION 类型模式**：AWS SDK 使用 UNION 类型，其中缓存点作为单独的块添加，而不是作为属性。
   这与直接 API 方法不同，但确保了类型安全和 API 合规性。
5. **增量缓存**：`CONVERSATION_HISTORY` 策略将缓存断点放置在最后一条用户消息上，启用增量缓存，其中每个对话轮次都建立在之前缓存的前缀之上。

### 成本考虑 {#cost-considerations}

AWS Bedrock 提示缓存定价（大约，因模型而异）：

- **缓存写入**：比基础输入 Token 贵约 25%
- **缓存读取**：便宜约 90%（仅为基础输入 Token 价格的 10%）
- **盈亏平衡点**：仅需 1 次缓存读取，您就已经省钱了

**成本计算示例**：

```java
// System prompt: 2000 tokens
// User question: 50 tokens

// Without caching (5 requests):
// Cost: 5 × (2000 + 50) = 10,250 tokens at base rate

// With caching (5 requests):
// Request 1: 2000 tokens × 1.25 (cache write) + 50 = 2,550 tokens
// Requests 2-5: 4 × (2000 × 0.10 (cache read) + 50) = 4 × 250 = 1,000 tokens
// Total: 2,550 + 1,000 = 3,550 tokens equivalent

// Savings: (10,250 - 3,550) / 10,250 = 65% cost reduction
```

## 推理 {#reasoning}

当启用扩展思考时，响应是一个单独的 `Generation`，其消息按照 Bedrock 返回的顺序为每个 Converse 内容块保存一个 `MessagePart`：通常是一个 `ReasoningPart`，然后是一个 `TextPart` 和任何 `ToolCallPart`。
因此，`getResult()` 会将推理、文本和工具调用一起返回。

```java
var options = BedrockChatOptions.builder()
    .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
    .maxTokens(4096)
    .requestParameters(Map.of("thinking", Map.of("type", "enabled", "budget_tokens", 1024)))
    .build();

ChatResponse response = chatModel.call(new Prompt("Which number is larger: 9.11 or 9.8?", options));
AssistantMessage message = response.getResult().getOutput();

for (ReasoningPart reasoning : message.getReasoning()) {
    if (reasoning.text() != null) {
        // Redacted reasoning has no text, only the opaque payload to replay
        System.out.println("Reasoning: " + reasoning.text());
    }
}
System.out.println("Answer: " + message.getText());
```

| Part | 载荷 | 描述 |
| --- | --- | --- |
| **`ReasoningPart`** | `OpaquePayload("bedrock", "signature", ...)` | `text()` 中的签名推理。载荷是签名，必须原样重放。 |
| **`ReasoningPart`（已编辑）** | `OpaquePayload("bedrock", "redacted_content", ...)` | Bedrock 保留的推理，由 `ConverseApiUtils.PAYLOAD_REDACTED_CONTENT` 载荷类型标识。`text()` 为 `null`，载荷数据是 Base64 编码的已编辑内容。 |
| **`ReasoningPart`（未签名）** | *(无)* | 没有签名返回的推理，例如由 OpenAI gpt-oss 模型返回。它在重放到 Bedrock 时不带签名。 |
| **`TextPart`** | *(无)* | 答案文本，也可以通过 `getText()` 连接获取。 |
| **`ToolCallPart`** | *(无)* | 工具调用，也可以通过 `getToolCalls()` 获取。 |

提供商和载荷类型可作为 `ConverseApiUtils` 的 `BEDROCK_PROVIDER`、`PAYLOAD_SIGNATURE` 和 `PAYLOAD_REDACTED_CONTENT` 常量使用。
Bedrock 返回的每个推理部分还带有设置为 `bedrock` 的 `provider` 属性（`MessagePart.PROVIDER_ATTRIBUTE`），这是识别没有载荷的未签名推理为 Bedrock 自身产生的方式。
其他内容块类型，如引用，尚未映射到部分。

推理在流式模式下完全支持。
每个增量块都带有一个标记了其所属内容块索引的部分（参见 `StreamingParts`）：推理增量作为部分 `ReasoningPart` 到达，文本增量作为部分 `TextPart` 到达。
签名在其块完成后作为带有空文本和载荷的部分 `ReasoningPart` 到达，已编辑的推理作为一个完整的 `ReasoningPart` 到达。
工具使用在其块开始时宣布，其每个输入增量随后到达，作为不是工具调用的部分 `ToolCallPart`（参见 link:/spring/spring-ai/api/tools#streaming-tool-call-arguments[流式工具调用参数]）。
响应的最终块携带完整的工具调用，以及任何块从未完成的推理。
`MessageAggregator`（由 `ChatClient` 和 advisor 使用）从这些块重建有序的部分，因此聚合的消息与非流式响应具有相同的形状。

## 工具调用 {#tool-calling}

`BedrockProxyChatModel` 支持工具调用。模型可以请求工具执行，但不会自己运行工具 - Spring AI 处理执行。

对于大多数应用程序，使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient` - 参见 [工具调用](/spring/spring-ai/api/tools)。对于您自己驱动循环的低级控制（例如，当将工具调用与提示缓存结合时），参见 [ChatModel 工具调用](/spring/spring-ai/api/tools/chatmodel-tool-calling)。

### 带工具调用的推理 {#reasoning-with-tool-calls}

当启用扩展思考并且模型决定调用工具时，来自该响应的签名推理部分会自动保留，并在后续请求中与工具结果一起重放。
Amazon Bedrock 要求这些推理块出现在重放中 - 省略它们会导致 API 错误。
助手消息按部分顺序重放，因此签名的推理保持在它导致的工具调用之前。

不需要特殊配置。
无论您使用自动管理的工具循环（带 `ToolCallingAdvisor` 的 `ChatClient`）还是通过 `ToolCallingManager` 手动驱动循环，Spring AI 都会透明地处理重放，在同步和流式模式下都是如此。
任何持有 Bedrock 推理部分的 `AssistantMessage` 都能正确重放，包括从保留消息部分的聊天记忆恢复的消息。
由另一个提供商产生的推理不会被重放，因为 Bedrock 会拒绝它无法验证的推理。
未签名的推理仅在其 `provider` 属性表明 Bedrock 产生它时才会重放，因此当对话历史在没有部分属性的情况下存储或重建时，它会丢失。

## 结构化输出 {#structured-output}

AWS Bedrock 通过 JSON Schema 支持原生结构化输出，确保模型生成严格符合您指定结构的响应。
此功能适用于 [支持的模型](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)，包括 Anthropic Claude 和 Amazon Nova。

### 使用 ChatClient 和原生结构化输出 {#using-chatclient-with-native-structured-output}

使用结构化输出的最简单方法是使用 `ChatClient` 高级 API 和 `ENABLE_NATIVE_STRUCTURED_OUTPUT` advisor：

```java
record ActorsFilms(String actor, List<String> movies) {}

ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
    .options(ToolCallingChatOptions.builder()
        .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
        .build())
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);
```

此方法自动：

- 从您的 Java 类生成 JSON schema
- 通过 AWS Bedrock `OutputConfig` API 在 `BedrockChatOptions` 上设置 `outputSchema`
- 将 JSON 响应解析为您指定的类型

### 直接使用 outputSchema {#using-outputschema-directly}

为了获得更多控制，您可以直接在 `BedrockChatOptions` 上设置 JSON schema：

```java
String jsonSchema = """
        {
            "type": "object",
            "properties": {
                "actor": { "type": "string" },
                "movies": {
                    "type": "array",
                    "items": { "type": "string" }
                }
            },
            "required": ["actor", "movies"],
            "additionalProperties": false
        }
        """;

ChatResponse response = chatModel.call(
    new Prompt("Generate the filmography for a random actor.",
        BedrockChatOptions.builder()
            .model("us.anthropic.claude-haiku-4-5-20251001-v1:0")
            .outputSchema(jsonSchema)
            .build()));

String content = response.getResult().getOutput().getText();
```

::: info 注意
AWS Bedrock 结构化输出在构造 `OutputConfig` 时内部使用固定的 schema 名称 `response_schema`。
schema JSON 直接传递给 AWS SDK 的 `JsonSchemaDefinition`。
:::

更多信息，请参阅 [结构化输出](/spring/spring-ai/api/structured-output) 文档。

## 多模态 {#multimodal}

多模态是指模型同时理解和处理来自各种来源的信息的能力，包括文本、图像、视频、pdf、doc、html、md 和更多数据格式。

Bedrock Converse API 支持多模态输入，包括文本和图像输入，并可以基于组合输入生成文本响应。

您需要一个支持多模态输入的模型，例如 Anthropic Claude 或 Amazon Nova 模型。

### 图像 {#images}

对于支持视觉多模态的 [模型](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference-supported-models-features.html)，例如 Amazon Nova、Anthropic Claude、Llama 3.2，Bedrock Converse API 允许您在载荷中包含多个图像。这些模型可以分析传递的图像并回答问题、对图像进行分类，以及根据提供的指令总结图像。

目前，Bedrock Converse 支持 `image/jpeg`、`image/png`、`image/gif` 和 `image/webp` MIME 类型的 `base64` 编码图像。

Spring AI 的 `Message` 接口通过引入 `Media` 类型支持多模态 AI 模型。
它包含消息中媒体附件的数据和信息，使用 Spring 的 `org.springframework.util.MimeType` 和 `java.lang.Object` 作为原始媒体数据。

`UserMessage` 的各部分按其顺序发送，每个都是一个内容块。
使用 `text(...)` 和 `media(...)` 构建的消息会在媒体之前发送文本。
要将媒体放在文本之前或之间（Amazon Nova 建议将媒体放在指令之前），请从部分构建消息：

```java
var userMessage = UserMessage.builder()
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .part(TextPart.of("Explain what do you see on this picture?"))
    .build();
```

空白文本部分不会被发送，因为 Converse API 会拒绝空文本块。

下面是一个简单的代码示例，演示了用户文本与图像的组合。

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Explain what do you see on this picture?")
        .media(Media.Format.IMAGE_PNG, new ClassPathResource("/test.png")))
    .call()
    .content();

logger.info(response);
```

它以 `test.png` 图像作为输入：

![多模态测试图像](/spring/spring-ai/images/multimodal.test.png)

以及文本消息 "Explain what do you see on this picture?"，并生成类似以下的响应：

```
The image shows a close-up view of a wire fruit basket containing several pieces of fruit.
...
```

### 视频 {#video}

[Amazon Nova 模型](https://docs.aws.amazon.com/nova/latest/userguide/modalities-video.html) 允许您在载荷中包含单个视频，可以以 base64 格式或通过 Amazon S3 URI 提供。

目前，Bedrock Nova 支持 `video/x-matroska`、`video/quicktime`、`video/mp4`、`video/webm`、`video/x-flv`、`video/mpeg`、`video/x-ms-wmv` 和 `video/3gpp` MIME 类型的视频。

Spring AI 的 `Message` 接口通过引入 `Media` 类型支持多模态 AI 模型。
它包含消息中媒体附件的数据和信息，使用 Spring 的 `org.springframework.util.MimeType` 和 `java.lang.Object` 作为原始媒体数据。

下面是一个简单的代码示例，演示了用户文本与视频的组合。

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Explain what do you see in this video?")
        .media(Media.Format.VIDEO_MP4, new ClassPathResource("/test.video.mp4")))
    .call()
    .content();

logger.info(response);
```

它以 `test.video.mp4` 视频作为输入：

![多模态测试视频](/spring/spring-ai/images/test.video.jpeg)

以及文本消息 "Explain what do you see in this video?"，并生成类似以下的响应：

```
The video shows a group of baby chickens, also known as chicks, huddled together on a surface
...
```

### 文档 {#documents}

对于某些模型，Bedrock 允许您通过 Converse API 文档支持在载荷中包含文档，可以以字节形式提供。
文档支持有两种不同的变体，如下所述：

- **文本文档类型**（txt、csv、html、md 等），重点是文本理解。这些用例包括基于文档文本元素回答问题。
- **媒体文档类型**（pdf、docx、xlsx），重点是基于视觉的理解来回答问题。这些用例包括基于图表、图形等回答问题。

目前 Anthropic [PDF 支持（测试版）](https://docs.anthropic.com/en/docs/build-with-claude/pdf-support) 和 Amazon Bedrock Nova 模型支持文档多模态。

下面是一个简单的代码示例，演示了用户文本与媒体文档的组合。

```java
String response = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text(
            "You are a very professional document summarization specialist. Please summarize the given document.")
        .media(Media.Format.DOC_PDF, new ClassPathResource("/spring-ai-reference-overview.pdf")))
    .call()
    .content();

logger.info(response);
```

它以 `spring-ai-reference-overview.pdf` 文档作为输入：

![多模态测试 PNG](/spring/spring-ai/images/test.pdf.png)

以及文本消息 "You are a very professional document summarization specialist. Please summarize the given document."，并生成类似以下的响应：

```
**Introduction:**
- Spring AI is designed to simplify the development of applications with artificial intelligence (AI) capabilities, aiming to avoid unnecessary complexity.
...
```

### 安全考虑 {#security-considerations}

当 `Media` 内容作为指向 `http`/`https` 资源的 `String` 或 `java.net.URL` 提供时，`BedrockProxyChatModel` 会在将其转发到 Amazon Bedrock 之前在服务器端获取字节。
获取由不受信任的调用者提供的 URL（例如，聊天用户粘贴的 URL）是经典的服务器端请求伪造（SSRF）风险：没有保护措施，应用程序服务器可能被迫访问从未打算暴露的内部服务。

默认情况下，`BedrockProxyChatModel` 通过 `MediaFetcher` 获取，该获取器阻止对非全局可达地址的请求，包括回环、链路本地和私有使用范围，以及不太常见的范围，如 IPv6 唯一本地地址和 IPv4 运营商级 NAT 空间。

::: warning 警告
此黑名单是深度防御，不能替代将获取限制为已知良好主机。
黑名单只能拒绝它已经知道的地址范围，因此它不能保证覆盖每个当前或未来的非公共地址范围。
如果您的应用程序接受来自不受信任用户的媒体 URL，请配置 `MediaFetcher` 使用显式主机白名单，而不是仅依赖黑名单。
:::

```java
MediaFetcher mediaFetcher = new MediaFetcher(Set.of("*.trusted-cdn.com", "images.example.com"));

BedrockProxyChatModel chatModel = BedrockProxyChatModel.builder()
    .bedrockRuntimeClient(runtimeClient)
    .bedrockRuntimeAsyncClient(asyncClient)
    .mediaFetcher(mediaFetcher)
    .build();
```

只有白名单中的主机（精确匹配或 `*.suffix` 通配符）才会被获取；无论黑名单允许什么，每个其他主机在发出任何网络请求之前都会被拒绝。

## 示例 Controller {#sample-controller}

创建一个新的 Spring Boot 项目并将 `spring-ai-starter-model-bedrock-converse` 添加到您的依赖项中。

在 `src/main/resources` 下添加 `application.properties` 文件：

```properties
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.timeout=10m
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}
# session token is only required for temporary credentials
spring.ai.bedrock.aws.session-token=${AWS_SESSION_TOKEN}

spring.ai.bedrock.converse.chat.temperature=0.8
spring.ai.bedrock.converse.chat.top-k=15
```

以下是使用聊天模型的示例 controller：

```java
@RestController
public class ChatController {

    private final ChatClient chatClient;

    @Autowired
    public ChatController(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatClient.prompt(message).call().content());
    }

    @GetMapping("/ai/generateStream")
    public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).stream().content();
    }
}
```
