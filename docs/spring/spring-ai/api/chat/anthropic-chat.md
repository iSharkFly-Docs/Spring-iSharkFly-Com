# Anthropic Chat

Spring AI 通过官方 [Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java) 支持 Anthropic 的 Claude 模型，提供通过 Anthropic API 访问 Claude 的能力。

## 前提条件 {#prerequisites}

在 [Anthropic Console](https://console.anthropic.com/) 创建账户，并在 [API Keys 页面](https://console.anthropic.com/settings/keys) 生成 API 密钥。

### 添加仓库和 BOM {#add-repositories-and-bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](/spring/spring-ai/getting-started#artifact-repositories)部分将这些仓库添加到您的构建系统中。

为了帮助管理依赖，Spring AI 提供了一个 BOM（物料清单）以确保在整个项目中使用一致的 Spring AI 版本。请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#auto-configuration}

Spring Boot 自动配置通过 `spring-ai-starter-model-anthropic` starter 提供。

**Maven**

将其添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-anthropic</artifactId>
</dependency>
```

**Gradle**

或添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-anthropic'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

### 配置属性 {#configuration-properties}

使用 `spring.ai.anthropic.*` 属性配置 Anthropic 连接和聊天选项：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.anthropic.api-key` | Anthropic API 密钥 | \- |
| `spring.ai.anthropic.base-url` | API 基础 URL | `https://api.anthropic.com` |
| `spring.ai.anthropic.timeout` | 在启动时内置到共享 HTTP 客户端的构造时默认超时。可以通过在 `ChatClient` 上设置 `AnthropicChatOptions.timeout()` 或每个请求的 prompt 选项来按调用覆盖。 | `60s` |
| `spring.ai.anthropic.max-retries` | 失败请求的最大重试次数 | `2` |
| `spring.ai.anthropic.custom-headers.*` | 添加到所有 Anthropic 客户端请求的自定义 HTTP 头 | \- |
| `spring.ai.anthropic.chat.model` | 模型名称 | `claude-haiku-4-5` |
| `spring.ai.anthropic.chat.max-tokens` | 最大 Token 数 | `4096` |
| `spring.ai.anthropic.chat.temperature` | 已弃用，将被忽略并记录 `WARN` 日志；请移除此属性。 | \- |
| `spring.ai.anthropic.chat.top-p` | 已弃用，将被忽略并记录 `WARN` 日志；请移除此属性。 | \- |
| `spring.ai.anthropic.chat.top-k` | 已弃用，将被忽略并记录 `WARN` 日志；请移除此属性。 | \- |
| `spring.ai.anthropic.chat.cache-options.strategy` | 使用的缓存策略 | `NONE` |
| `spring.ai.anthropic.chat.cache-options.multi-block-system-caching` | 为每个系统消息使用单独的块 | `false` |
| `spring.ai.anthropic.chat.http-headers` | 传递给单个 API 调用的每请求 HTTP 头。 | \- |
| `spring.ai.anthropic.chat.inference-geo` | 处理请求的地理区域（`us` 或 `eu`） | \- |
| `spring.ai.anthropic.chat.web-search-tool.max-uses` | 每个请求的最大网络搜索次数 | \- |
| `spring.ai.anthropic.chat.web-search-tool.allowed-domains` | 用于限制搜索结果的域名逗号分隔列表 | \- |
| `spring.ai.anthropic.chat.web-search-tool.blocked-domains` | 从搜索结果中排除的域名逗号分隔列表 | \- |
| `spring.ai.anthropic.chat.web-search-tool.user-location.city` | 用于本地化搜索结果的城市 | \- |
| `spring.ai.anthropic.chat.web-search-tool.user-location.country` | ISO 3166-1 alpha-2 国家代码 | \- |
| `spring.ai.anthropic.chat.web-search-tool.user-location.region` | 地区或州 | \- |
| `spring.ai.anthropic.chat.web-search-tool.user-location.timezone` | IANA 时区标识符 | \- |
| `spring.ai.anthropic.chat.service-tier` | 容量路由：`auto`（如果可用则使用优先级）或 `standard_only`（始终使用标准）。请参阅[服务层级](https://docs.claude.com/en/api/service-tiers)。 | \- |

## 手动配置 {#manual-configuration}

[AnthropicChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatModel.java) 实现了 `ChatModel` 接口，并使用官方 Anthropic Java SDK 连接到 Claude。

**Maven**

将 `spring-ai-anthropic` 依赖添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-anthropic</artifactId>
</dependency>
```

**Gradle**

或添加到 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-anthropic'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

### 认证 {#authentication}

通过编程方式或环境变量配置您的 API 密钥：

```java
var chatOptions = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(1024)
    .apiKey(System.getenv("ANTHROPIC_API_KEY"))
    .build();

var chatModel = AnthropicChatModel.builder()
    .options(chatOptions)
    .build();
```

或设置环境变量让 SDK 自动检测：

```bash
export ANTHROPIC_API_KEY=<your-api-key>
```

```java
// API 密钥将从 ANTHROPIC_API_KEY 环境变量自动检测
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder()
        .model("claude-sonnet-4-20250514")
        .maxTokens(1024)
        .build())
    .build();
```

### 基本用法 {#basic-usage}

```java
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 或使用流式响应
Flux<ChatResponse> stream = chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

## 运行时选项 {#chat-options}

[AnthropicChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java) 类提供模型配置，例如要使用的模型、最大 Token 数和停止序列。

在启动时，使用 `AnthropicChatModel.builder().defaultOptions(options).build()` 构造函数配置默认选项。

在运行时，您可以通过向 `Prompt` 调用添加新的、特定于请求的选项来覆盖默认选项。
例如，要为特定请求覆盖默认模型和最大 Token 数：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(2048)
        .build()
    ));
```

### 聊天选项 {#chat-options-2}

| 选项 | 描述 | 默认值 |
| --- | --- | --- |
| model | 要使用的 Claude 模型名称。模型包括：`claude-sonnet-4-20250514`、`claude-opus-4-20250514`、`claude-3-5-sonnet-20241022`、`claude-3-5-haiku-20241022` 等。请参阅 [Claude 模型](https://docs.anthropic.com/en/docs/about-claude/models)。 | `claude-sonnet-4-20250514` |
| maxTokens | 响应中生成的最大 Token 数。 | 4096 |
| temperature | 已弃用，将被忽略并记录 `WARN` 日志；请移除此选项。 | \- |
| topP | 已弃用，将被忽略并记录 `WARN` 日志；请移除此选项。 | \- |
| topK | 已弃用，将被忽略并记录 `WARN` 日志；请移除此选项。 | \- |
| stopSequences | 将导致模型停止生成的自定义序列。 | \- |
| apiKey | 用于认证的 API 密钥。如果未设置，则从 `ANTHROPIC_API_KEY` 环境变量自动检测。 | \- |
| baseUrl | Anthropic API 的基础 URL。 | <https://api.anthropic.com> |
| timeout | 每次调用的超时覆盖。当通过 `ChatClient.Builder.defaultOptions()` 或每个请求的 `ChatClient.prompt().options(...)` 设置时，它仅限制该调用并覆盖 `spring.ai.anthropic.timeout` 构造时默认值。 | 60 秒 |
| maxRetries | 失败请求的最大重试次数。 | 2 |
| proxy | HTTP 客户端的代理设置。 | \- |
| customHeaders | 包含在所有请求中的自定义 HTTP 头（客户端级别）。 | \- |
| httpHeaders | 每请求 HTTP 头。这些通过 `MessageCreateParams.putAdditionalHeader()` 添加到单个 API 调用。用于请求级别跟踪、beta API 头或路由。 | \- |
| cacheOptions | 配置提示缓存行为的选项。包括缓存策略、多块缓存、TTL 和内容长度要求。 | \- |
| thinking | 思考配置。使用便捷构建器 `thinkingEnabled(budgetTokens)`、`thinkingEnabled(budgetTokens, display)`、`thinkingAdaptive()`、`thinkingAdaptive(display)` 或 `thinkingDisabled()`，或传递原始 `ThinkingConfigParam`。`display` 参数控制思考内容在响应中的显示方式：`SUMMARIZED`（浓缩摘要）或 `OMITTED`（已编辑，仅签名）。 | \- |
| outputConfig | 结构化输出（JSON schema）和努力程度控制的输出配置。使用 `outputConfig(OutputConfig)` 进行完全控制，或使用便捷方法 `outputSchema(String)` 和 `effort(OutputConfig.Effort)`。需要 `claude-sonnet-4-6` 或更新版本。 | \- |
| inferenceGeo | 控制处理请求的地理区域。支持的值：`us`、`eu`。用于数据驻留合规性。可通过 `spring.ai.anthropic.chat.inference-geo` 配置。 | \- |
| serviceTier | 控制请求的容量路由。使用 `MessageCreateParams.ServiceTier.AUTO` 机会性地使用优先级容量，或 `STANDARD_ONLY` 始终使用标准容量。请参阅[服务层级](https://docs.claude.com/en/api/service-tiers)。 | \- |

### 工具调用选项 {#tool-calling-options}

| 选项 | 描述 | 默认值 |
| --- | --- | --- |
| toolChoice | 控制模型调用哪个工具（如果有）。使用 `ToolChoiceAuto`、`ToolChoiceAny`、`ToolChoiceTool` 或 `ToolChoiceNone`。 | AUTO |
| toolCallbacks | 要向模型注册的工具回调列表。 | \- |
| disableParallelToolUse | 当为 true 时，模型每个响应最多使用一个工具。 | false |

::: tip 提示
除了模型特定的 [AnthropicChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-anthropic/src/main/java/org/springframework/ai/anthropic/AnthropicChatOptions.java)，您还可以使用可移植的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例，通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建。
:::

## 速率限制元数据 {#rate-limit-metadata}

Anthropic API 在每个响应中包含[速率限制头](https://docs.anthropic.com/en/api/rate-limits#response-headers)，报告您当前的请求和 Token 预算以及每个窗口何时重置。
Spring AI 通过标准的 `ChatResponseMetadata#getRateLimit()` 访问器公开此数据，它返回一个从响应头填充的 `AnthropicRateLimit`。

可移植的 `RateLimit` 接口公开请求和 Token 系列：

```java
ChatResponse response = chatModel.call(prompt);

RateLimit rateLimit = response.getMetadata().getRateLimit();
rateLimit.getRequestsLimit();      // 总请求上限
rateLimit.getRequestsRemaining();  // 当前窗口剩余请求数
rateLimit.getRequestsReset();      // 请求窗口重置时间

rateLimit.getTokensLimit();        // 总 Token 上限
rateLimit.getTokensRemaining();    // 当前窗口剩余 Token 数
rateLimit.getTokensReset();        // Token 窗口重置时间
```

Anthropic 还报告输入 Token 和输出 Token 的单独桶。
这些由 `AnthropicRateLimit` 具体类型公开：

```java
if (response.getMetadata().getRateLimit() instanceof AnthropicRateLimit anthropic) {
    anthropic.getInputTokensLimit();
    anthropic.getInputTokensRemaining();
    anthropic.getInputTokensReset();

    anthropic.getOutputTokensLimit();
    anthropic.getOutputTokensRemaining();
    anthropic.getOutputTokensReset();
}
```

如果 Anthropic 在给定响应中没有返回任何速率限制头，`getRateLimit()` 将返回一个 `EmptyRateLimit` 实例，这与其他 Spring AI 提供者使用的约定一致。

速率限制元数据在同步 `call(Prompt)` 和流式 `stream(Prompt)` 路径上都会被填充。
对于流式响应，头在流开始时读取一次，并附加到携带最终使用情况的响应块，因此 `getRateLimit()` 在那里解析为填充的 `AnthropicRateLimit`。

::: info 注意
为了读取响应头，流式路径在 `Schedulers.boundedElastic()` 工作线程上消费 Anthropic SDK 的阻塞流，因此流式调用在流持续期间占用一个工作线程。
:::

## 工具调用 {#tool-calling}

`AnthropicChatModel` 支持工具调用。Claude 可以请求工具执行但不会自己运行工具 - Spring AI 处理执行。

对于大多数应用程序，使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient` - 请参阅[工具调用](/spring/spring-ai/api/tools)。对于您自己驱动循环的低级控制（例如，当将工具调用与[提示缓存](/spring/spring-ai/api/chat/anthropic-chat#_prompt_caching)结合时），请参阅 [ChatModel 工具调用](/spring/spring-ai/api/tools/chatmodel-tool-calling)。

### 工具选择选项 {#tool-choice-options}

使用 `toolChoice` 选项控制 Claude 选择哪个工具：

```java
import com.anthropic.models.messages.ToolChoiceAny;
import com.anthropic.models.messages.ToolChoiceTool;
import com.anthropic.models.messages.ToolChoiceNone;

// 强制 Claude 使用任何可用工具
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceAny.builder().build())
    .toolCallbacks(...)
    .build();

// 强制 Claude 使用特定工具
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceTool.builder().name("getCurrentWeather").build())
    .toolCallbacks(...)
    .build();

// 完全阻止工具使用
var options = AnthropicChatOptions.builder()
    .toolChoice(ToolChoiceNone.builder().build())
    .toolCallbacks(...)
    .build();
```

::: tip 提示
Anthropic Java SDK 为常见的工具选择提供了便捷的静态工厂方法，可以使您的代码更简洁：

- `ToolChoice.auto()` 可以代替 `ToolChoice.ofAuto(...)`。
- `ToolChoice.any()` 可以代替 `ToolChoice.ofAny(...)`。
- `ToolChoice.none()` 可以代替 `ToolChoice.ofNone(...)`。
:::

## 流式处理 {#streaming}

Anthropic SDK 模块支持同步和流式响应。流式处理允许 Claude 在生成响应时逐步返回。

```java
Flux<ChatResponse> stream = chatModel.stream(new Prompt("Tell me a story"));

stream.subscribe(response -> {
    String content = response.getResult().getOutput().getContent();
    if (content != null) {
        System.out.print(content);
    }
});
```

## 扩展思考 {#extended-thinking}

Anthropic Claude 模型支持"思考"功能，允许模型在提供最终答案之前展示其推理过程。这对于需要逐步推理的复杂问题特别有用，例如数学、逻辑和分析任务。

::: info 注意
**支持的模型**

思考功能由以下 Claude 模型支持：

- Claude 4 模型（`claude-opus-4-20250514`、`claude-sonnet-4-20250514`）
- Claude 3.7 Sonnet（`claude-3-7-sonnet-20250219`）

**模型能力：**

- **Claude 3.7 Sonnet**：返回完整的思考输出。
- **Claude 4 模型**：支持摘要思考和增强的工具集成。

所有支持模型的 API 请求结构相同，但输出行为有所不同。
:::

### 思考配置 {#thinking-configuration}

要启用思考，需要设置思考预算。
`budgetTokens` 必须 &gt;= 1024 且小于 `maxTokens`。

### 便捷构建器方法 {#convenience-builder-methods}

`AnthropicChatOptions.Builder` 提供了思考配置的便捷方法：

```java
// 使用特定 Token 预算启用思考
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L)    // 预算必须 >= 1024 且 < maxTokens
    .build();

// 让 Claude 自适应决定是否思考
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .thinkingAdaptive()
    .build();

// 显式禁用思考
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .thinkingDisabled()
    .build();
```

您也可以直接使用原始 SDK `ThinkingConfigParam`：

```java
import com.anthropic.models.messages.ThinkingConfigParam;
import com.anthropic.models.messages.ThinkingConfigEnabled;

var options = AnthropicChatOptions.builder()
    .thinking(ThinkingConfigParam.ofEnabled(
        ThinkingConfigEnabled.builder().budgetTokens(10000L).build()))
    .build();
```

### 思考显示设置 {#thinking-display-setting}

默认情况下，完整的思考输出会在响应中返回。您可以使用 `display` 参数控制这一点以减少 Token 成本：

- **`SUMMARIZED`** — Claude 仍然完整思考，但返回浓缩摘要而不是原始思维链。在提供推理洞察的同时减少输出 Token。
- **`OMITTED`** — 执行思考但完全从响应中编辑。只返回加密签名（需要用于多轮连续性）。最低输出 Token 成本。

```java
import com.anthropic.models.messages.ThinkingConfigEnabled;
import com.anthropic.models.messages.ThinkingConfigAdaptive;

// 启用思考并使用摘要显示
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.SUMMARIZED)
    .build();

// 启用思考并省略显示
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L, ThinkingConfigEnabled.Display.OMITTED)
    .build();

// 自适应思考并使用摘要显示
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingAdaptive(ThinkingConfigAdaptive.Display.SUMMARIZED)
    .build();
```

::: info 注意
显示设置不影响最终答案的质量 - 无论如何 Claude 执行相同量的思考。它只控制在响应中返回什么思考内容。
:::

### 非流式示例 {#non-streaming-example}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

// 响应是单个生成，其消息按顺序保存内容块：
// ReasoningPart（思考或已编辑思考）、TextPart、ToolCallPart 等
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ReasoningPart reasoning) {
        if (AnthropicChatModel.PAYLOAD_REDACTED_THINKING.equals(reasoning.payload().kind())) {
            // 安全编辑的推理：没有文本，只有要重放的不透明负载
            System.out.println("Redacted thinking");
        }
        else {
            // Claude 的推理；签名在 reasoning.payload().data() 中
            System.out.println("Thinking: " + reasoning.text());
        }
    }
    else if (part instanceof TextPart text) {
        System.out.println("Answer: " + text.text());
    }
}
// 便捷视图
System.out.println(message.getReasoning());  // ReasoningParts
System.out.println(message.getText());       // TextParts 连接
```

### 流式示例 {#streaming-example}

思考在流式模式下完全支持。
每个流式块携带一个部分，标记它所属的内容块索引（参见 `StreamingParts`）：思考增量作为部分 `ReasoningPart` 到达，签名作为仅携带负载的部分 `ReasoningPart`，文本增量作为部分 `TextPart`。
已编辑的思考块和 Spring AI 尚未建模的任何块（如服务器工具使用或其结果）在块完成后作为一个完整部分到达。
工具使用在其块开始时宣布，其每个输入增量跟随，作为部分 `ToolCallPart`，这些不是工具调用（参见 link:/spring/spring-ai/api/tools#streaming-tool-call-arguments[流式工具调用参数]）。
完整的工具调用在响应的最终块中到达，与以前完全一样。
`MessageAggregator`（由 `ChatClient` 和顾问使用）从这些块重建有序部分。

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(16000)
    .thinkingEnabled(10000L)
    .build();

Flux<ChatResponse> stream = chatModel.stream(
    new Prompt("Are there an infinite number of prime numbers such that n mod 4 == 3?", options));

stream.subscribe(response -> {
    AssistantMessage message = response.getResult().getOutput();
    for (MessagePart part : message.getParts()) {
        if (part instanceof ReasoningPart reasoning && reasoning.text() != null) {
            // 思考增量；这些块上 getText() 为空
            System.out.print(reasoning.text());
        }
        else if (part instanceof TextPart text) {
            // 答案增量
            System.out.print(text.text());
        }
    }
});
```

流末尾的聚合消息与上面的非流式响应形状相同：`getParts()` 按块顺序保存完整的 `ReasoningPart`（文本加签名）、`TextPart` 和任何 `ToolCallPart`。

::: info 注意
在一个版本中，流式块还携带元数据键 `thinking`（`AnthropicChatModel.THINKING_METADATA_KEY`，在思考增量上为 `true`）、`thinkingText`（`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`，思考增量）、`signature` 和早期版本的 `data`。
它们已弃用；请改用读取部分。
:::

### 响应结构 {#response-structure}

当启用思考时，响应消息包含以下部分：

| 部分 | 负载 | 描述 |
| --- | --- | --- |
| **`ReasoningPart`** | `OpaquePayload("anthropic", "signature", ...)` | Claude 的推理在 `text()` 中。负载是必须原样重放的加密签名。 |
| **`ReasoningPart`（已编辑）** | `OpaquePayload("anthropic", "redacted_thinking", ...)` | 安全编辑的推理，由 `AnthropicChatModel.PAYLOAD_REDACTED_THINKING` 负载类型标识。`text()` 为 `null`。 |
| **`TextPart`** | *(无)* | 答案文本，也可通过 `getText()` 连接获得。 |
| **`ToolCallPart`** | *(无)* | 工具调用，也可通过 `getToolCalls()` 获得。 |
| **`UnknownPart`** | *(无)* | Spring AI 尚未建模的块（服务器工具使用、网络搜索和代码执行结果、容器上传），保留为原始 JSON。它按原样重放到 Anthropic，例如继续用 `pause_turn` 暂停的回合，或继续引用网络搜索结果。来自其他提供者的部分不会重放。 |

### 带工具调用的思考 {#thinking-with-tool-calls}

当启用思考且 Claude 决定调用工具时，该响应中的思考块会自动保留并在后续请求中与工具结果一起重放。
从重放中省略思考块不会使请求失败，但 Anthropic 会静默地在没有扩展思考的情况下回答它；Spring AI 在发生这种情况时会记录警告。

不需要特殊配置。
无论您使用自动管理的工具循环（带有 `ToolCallingAdvisor` 的 `ChatClient`）还是通过 `ToolCallingManager` 手动驱动循环，Spring AI 都会透明地处理重放。

## 多模态支持 {#multi-modal-support}

Anthropic SDK 模块支持多模态输入，允许您在提示中发送图像和 PDF 文档以及文本。

### 图像输入 {#image-input}

使用 `Media` 类将图像发送给 Claude 进行分析：

```java
var imageResource = new ClassPathResource("/test-image.png");

var userMessage = UserMessage.builder()
    .text("What do you see in this image?")
    .media(List.of(new Media(MimeTypeUtils.IMAGE_PNG, imageResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

支持的图像格式：PNG、JPEG、GIF、WebP。图像可以作为以下形式提供：

- 字节数组（自动 base64 编码）
- HTTPS URL（直接传递给 API）

### PDF 文档输入 {#pdf-document-input}

发送 PDF 文档供 Claude 分析：

```java
var pdfResource = new ClassPathResource("/document.pdf");

var userMessage = UserMessage.builder()
    .text("Please summarize this document.")
    .media(List.of(new Media(new MimeType("application", "pdf"), pdfResource)))
    .build();

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage)));
```

### 多个媒体项 {#multiple-media-items}

您可以在单个消息中包含多个图像或文档：

```java
var userMessage = UserMessage.builder()
    .text("Compare these two images.")
    .media(List.of(
        new Media(MimeTypeUtils.IMAGE_PNG, image1Resource),
        new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .build();
```

文本首先发送，然后是媒体，每个一个内容块。

### 交错文本和媒体 {#interleaving-text-and-media}

要控制每个图像相对于文本的位置，请从部分构建消息。
每个 `MessagePart` 成为一个内容块，按添加部分的顺序：

```java
var userMessage = UserMessage.builder()
    .part(TextPart.of("The first chart:"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image1Resource)))
    .part(TextPart.of("The second chart:"))
    .part(MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, image2Resource)))
    .part(TextPart.of("Which one shows the larger growth?"))
    .build();
```

当提示缓存应用于用户消息时，缓存断点放在最后一个文本块上。

## 引用 {#citations}

Anthropic 的[引用 API](https://docs.anthropic.com/en/docs/build-with-claude/citations) 允许 Claude 在生成响应时引用提供文档的特定部分。
当在提示中包含引用文档时，Claude 可以引用源材料，并在响应元数据中返回引用元数据（字符范围、页码或内容块）。

引用有助于改善：

- **准确性验证**：用户可以根据源材料验证 Claude 的响应
- **透明度**：准确查看文档的哪些部分提供了响应信息
- **合规性**：满足受监管行业中源归属的要求
- **信任**：通过显示信息来源建立信心

::: info 注意
**支持的模型**

引用在 Claude 3.7 Sonnet 和 Claude 4 模型（Opus 和 Sonnet）上支持。

**文档类型**

支持三种类型的引用文档：

- **纯文本**：具有字符级引用的文本内容
- **PDF**：具有页面级引用的 PDF 文档
- **自定义内容**：具有块级引用的用户定义内容块
:::

### 创建引用文档 {#creating-citation-documents}

使用 `AnthropicCitationDocument` 构建器创建可以被引用的文档：

#### 纯文本文档 {#plain-text-documents}

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889 in Paris, France. " +
               "It stands 330 meters tall and was designed by Gustave Eiffel.")
    .title("Eiffel Tower Facts")
    .citationsEnabled(true)
    .build();
```

#### PDF 文档 {#pdf-documents}

```java
// 从文件路径
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdfFile("path/to/document.pdf")
    .title("Technical Specification")
    .citationsEnabled(true)
    .build();

// 从字节数组
byte[] pdfBytes = loadPdfBytes();
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Product Manual")
    .citationsEnabled(true)
    .build();
```

#### 自定义内容块 {#custom-content-blocks}

对于细粒度的引用控制，使用自定义内容块：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .customContent(
        "The Great Wall of China is approximately 21,196 kilometers long.",
        "It was built over many centuries, starting in the 7th century BC.",
        "The wall was constructed to protect Chinese states from invasions."
    )
    .title("Great Wall Facts")
    .citationsEnabled(true)
    .build();
```

### 在请求中使用引用 {#using-citations-in-requests}

在聊天选项中包含引用文档：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "When was the Eiffel Tower built and how tall is it?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(1024)
            .citationDocuments(document)
            .build()
    )
);
```

#### 多个文档 {#multiple-documents}

您可以提供多个文档供 Claude 引用：

```java
AnthropicCitationDocument parisDoc = AnthropicCitationDocument.builder()
    .plainText("Paris is the capital city of France with a population of 2.1 million.")
    .title("Paris Information")
    .citationsEnabled(true)
    .build();

AnthropicCitationDocument eiffelDoc = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was designed by Gustave Eiffel for the 1889 World's Fair.")
    .title("Eiffel Tower History")
    .citationsEnabled(true)
    .build();

ChatResponse response = chatModel.call(
    new Prompt(
        "What is the capital of France and who designed the Eiffel Tower?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .citationDocuments(parisDoc, eiffelDoc)
            .build()
    )
);
```

### 缓存引用文档 {#caching-citation-documents}

引用文档作为第一个用户消息的一部分发送，通常很大且在请求之间相同，这使它们自然适合[提示缓存](/spring/spring-ai/api/chat/anthropic-chat#_prompt_caching)。
当 `NONE` 或 `TOOLS_ONLY` 以外的缓存策略激活时，缓存断点放置在最后一个引用文档块上。
断点覆盖请求中的所有文档，Anthropic 在发送相同文档的后续请求中从缓存读取它们。

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Annual Report")
    .citationsEnabled(true)
    .build();

AnthropicChatOptions options = AnthropicChatOptions.builder()
    .citationDocuments(document)
    .cacheOptions(AnthropicCacheOptions.builder()
        .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
        .build())
    .build();
```

文档断点使用 `MessageType.SYSTEM` TTL 并消耗每个请求允许的四个缓存断点之一。
`TOOLS_ONLY` 不缓存文档，因为文档块上的断点也会缓存它之前的系统提示。

在多轮对话中，文档仅附加到第一个用户消息，因此随着对话增长缓存前缀保持稳定。

### 访问引用 {#accessing-citations}

引用在响应元数据中返回：

```java
ChatResponse response = chatModel.call(prompt);

// 从元数据获取引用
@SuppressWarnings("unchecked")
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

// 可选：直接从元数据获取引用计数
Integer citationCount = (Integer) response.getMetadata().get("citationCount");
System.out.println("Total citations: " + citationCount);

// 处理每个引用
for (Citation citation : citations) {
    System.out.println("Document: " + citation.getDocumentTitle());
    System.out.println("Location: " + citation.getLocationDescription());
    System.out.println("Cited text: " + citation.getCitedText());
    System.out.println("Document index: " + citation.getDocumentIndex());
    System.out.println();
}
```

### 引用类型 {#citation-types}

引用根据文档类型包含不同的位置信息：

#### 字符位置（纯文本） {#character-location-plain-text}

对于纯文本文档，引用包括字符索引：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CHAR_LOCATION) {
    int start = citation.getStartCharIndex();
    int end = citation.getEndCharIndex();
    String text = citation.getCitedText();
    System.out.println("Characters " + start + "-" + end + ": " + text);
}
```

#### 页面位置（PDF） {#page-location-pdf}

对于 PDF 文档，引用包括页码：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.PAGE_LOCATION) {
    int startPage = citation.getStartPageNumber();
    int endPage = citation.getEndPageNumber();
    System.out.println("Pages " + startPage + "-" + endPage);
}
```

#### 内容块位置（自定义内容） {#content-block-location-custom-content}

对于自定义内容，引用引用特定内容块：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CONTENT_BLOCK_LOCATION) {
    int startBlock = citation.getStartBlockIndex();
    int endBlock = citation.getEndBlockIndex();
    System.out.println("Content blocks " + startBlock + "-" + endBlock);
}
```

### 完整示例 {#complete-example}

这是一个演示引用用法的完整示例：

```java
// 创建引用文档
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("Spring AI is an application framework for AI engineering. " +
               "It provides a Spring-friendly API for developing AI applications. " +
               "The framework includes abstractions for chat models, embedding models, " +
               "and vector databases.")
    .title("Spring AI Overview")
    .citationsEnabled(true)
    .build();

// 使用文档调用模型
ChatResponse response = chatModel.call(
    new Prompt(
        "What is Spring AI?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(1024)
            .citationDocuments(document)
            .build()
    )
);

// 显示响应
System.out.println("Response: " + response.getResult().getOutput().getText());
System.out.println("\nCitations:");

// 处理引用
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

if (citations != null && !citations.isEmpty()) {
    for (int i = 0; i < citations.size(); i++) {
        Citation citation = citations.get(i);
        System.out.println("\n[" + (i + 1) + "] " + citation.getDocumentTitle());
        System.out.println("    Location: " + citation.getLocationDescription());
        System.out.println("    Text: " + citation.getCitedText());
    }
} else {
    System.out.println("No citations were provided in the response.");
}
```

### 最佳实践 {#best-practices}

1. **使用描述性标题**：为引用文档提供有意义的标题，以帮助用户在引用中识别来源。
2. **检查空引用**：并非所有响应都会包含引用，因此在访问之前始终验证引用元数据是否存在。
3. **考虑文档大小**：较大的文档提供更多上下文，但消耗更多输入 Token，可能影响响应时间。
4. **利用多个文档**：当回答跨多个来源的问题时，在单个请求中提供所有相关文档，而不是进行多次调用。
5. **使用适当的文档类型**：为简单内容选择纯文本，为现有文档选择 PDF，当您需要对引用粒度进行细粒度控制时选择自定义内容块。

### 引用文档选项 {#citation-document-options}

#### 上下文字段 {#context-field}

可选地提供有关文档的上下文，该上下文不会被引用但可以指导 Claude 的理解：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("...")
    .title("Legal Contract")
    .context("This is a merger agreement dated January 2024 between Company A and Company B")
    .build();
```

#### 控制引用 {#controlling-citations}

默认情况下，所有文档的引用是禁用的（选择加入行为）。
要启用引用，显式设置 `citationsEnabled(true)`：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889...")
    .title("Historical Facts")
    .citationsEnabled(true)  // 显式为此文档启用引用
    .build();
```

您也可以提供没有引用的文档作为背景上下文：

```java
AnthropicCitationDocument backgroundDoc = AnthropicCitationDocument.builder()
    .plainText("Background information about the industry...")
    .title("Context Document")
    // citationsEnabled 默认为 false - Claude 将使用此文档但不会引用它
    .build();
```

::: info 注意
Anthropic 要求请求中所有文档的引用设置保持一致。
您不能在同一请求中混合启用引用和禁用引用的文档。
:::

## 提示缓存 {#prompt-caching}

Anthropic 的[提示缓存](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)通过跨 API 调用缓存重复上下文来降低成本和延迟。Anthropic SDK 模块支持具有可配置策略、TTL 和每消息类型设置的提示缓存。

### 缓存策略 {#caching-strategies}

通过 `AnthropicCacheStrategy` 提供五种缓存策略：

| 策略 | 描述 |
| --- | --- |
| `NONE` | 无缓存（默认）。不添加缓存控制头。 |
| `SYSTEM_ONLY` | 缓存系统消息内容和引用文档。最多使用 2 个缓存断点。 |
| `TOOLS_ONLY` | 仅缓存工具定义。使用 1 个缓存断点。 |
| `SYSTEM_AND_TOOLS` | 缓存系统消息、工具定义和引用文档。最多使用 3 个缓存断点。 |
| `CONVERSATION_HISTORY` | 缓存系统消息、工具定义、引用文档和对话消息。最多使用 4 个缓存断点。 |

::: info 注意
Anthropic 允许每个请求最多 4 个缓存断点。实现跟踪断点使用情况，并在达到限制后停止添加缓存控制。
:::

### 基本用法 {#basic-usage-2}

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .maxTokens(1024)
    .cacheOptions(AnthropicCacheOptions.builder()
        .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
        .build())
    .build();

ChatResponse response = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are an expert assistant with deep domain knowledge..."),
        new UserMessage("What is the capital of France?")),
        options));
```

### 缓存配置选项 {#cache-configuration-options}

`AnthropicCacheOptions` 提供对缓存行为的细粒度控制：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.SYSTEM_AND_TOOLS)
    .messageTypeTtl(MessageType.SYSTEM, AnthropicCacheTtl.ONE_HOUR)     // 1 小时 TTL
    .messageTypeMinContentLength(MessageType.SYSTEM, 100)                   // 最小 100 字符
    .multiBlockSystemCaching(true)                                          // 每块缓存
    .build();
```

| 选项 | 描述 | 默认值 |
| --- | --- | --- |
| `strategy` | 使用的缓存策略。 | `NONE` |
| `messageTypeTtl` | 每消息类型的 TTL。可用值：`FIVE_MINUTES`、`ONE_HOUR`。 | 所有类型为 `FIVE_MINUTES` |
| `messageTypeMinContentLength` | 缓存消息类型之前所需的最小内容长度。 | `1` |
| `contentLengthFunction` | 计算内容长度的自定义函数（例如，Token 计数）。 | `String::length` |
| `multiBlockSystemCaching` | 当为 `true` 时，每个系统消息成为单独的可缓存块；缓存控制应用于倒数第二个块（静态前缀模式）。当为 `false` 时，所有系统消息合并为一个块。 | `false` |
| `cacheToolResults` | 当为 `true` 时，缓存断点放置在请求的最后一个工具结果消息上，以便工具输出在工具调用轮次之间被缓存。对 `CONVERSATION_HISTORY` 生效。 | `false` |

### 缓存工具结果 {#caching-tool-results}

当一个回合触发工具调用时，每轮附加一个助手 `tool_use` 消息和一个用户 `tool_result` 消息，增长的历史记录在每轮发送回 Anthropic。默认情况下 `CONVERSATION_HISTORY` 断点落在最后一个用户消息上，因此工具结果 - 在它之后附加 - 落在每个断点之外，并在每轮作为未缓存输入计费。当工具输出很大时这是浪费的。

启用 `cacheToolResults` 在请求的最后一个工具结果块上放置断点。在下一轮 Anthropic 从缓存读取上一轮的工具结果而不是重新处理它们：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .cacheToolResults(true)
    .build();
```

断点在每轮移动到最新的工具结果，因此前几轮的工具输出从缓存读取，而最新的被写入。这消耗一个额外的缓存断点（Anthropic 允许每个请求最多四个），为 `CONVERSATION_HISTORY` 下的工具、系统和最后用户断点留出空间。
如果引用文档也存在，五个断点竞争四个槽位，工具定义断点被丢弃。
这不影响缓存，因为工具定义在请求中位于系统提示之前，并由系统断点覆盖。TTL 和最小内容长度可通过 `messageTypeTtl(MessageType.TOOL, ...)` 和 `messageTypeMinContentLength(MessageType.TOOL, ...)` 配置。

### 多块系统缓存 {#multi-block-system-caching}

当您同时拥有静态系统提示和动态指令时，使用多块系统缓存仅缓存静态部分：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
    .multiBlockSystemCaching(true)
    .build();

ChatResponse response = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are an expert knowledge base assistant..."),  // 静态（缓存）
        new SystemMessage("Today's date is 2025-02-23. User timezone: PST"), // 动态
        new UserMessage("What are the latest updates?")),
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .cacheOptions(cacheOptions)
            .build()));
```

### Spring Boot 配置 {#spring-boot-configuration}

通过 `application.properties` 或 `application.yml` 配置提示缓存：

```properties
spring.ai.anthropic.chat.cache-options.strategy=SYSTEM_AND_TOOLS
spring.ai.anthropic.chat.cache-options.multi-block-system-caching=true
```

### 访问缓存 Token 使用情况 {#accessing-cache-token-usage}

缓存 Token 指标通过原生 SDK `Usage` 对象可用：

```java
ChatResponse response = chatModel.call(prompt);

com.anthropic.models.messages.Usage sdkUsage =
    (com.anthropic.models.messages.Usage) response.getMetadata().getUsage().getNativeUsage();
long cacheCreation = sdkUsage.cacheCreationInputTokens().orElse(0L);
long cacheRead = sdkUsage.cacheReadInputTokens().orElse(0L);

System.out.println("Cache creation tokens: " + cacheCreation);
System.out.println("Cache read tokens: " + cacheRead);
```

在第一个请求上，`cacheCreationInputTokens` 将非零（写入缓存的 Token）。在具有相同缓存前缀的后续请求上，`cacheReadInputTokens` 将非零（以降低成本从缓存读取的 Token）。

### 对话历史缓存 {#conversation-history-caching}

`CONVERSATION_HISTORY` 策略缓存整个对话上下文，包括系统消息、工具定义和最后一个用户消息。这对于多轮对话非常有用，否则增长的上下文将在每个请求上重新处理：

```java
var cacheOptions = AnthropicCacheOptions.builder()
    .strategy(AnthropicCacheStrategy.CONVERSATION_HISTORY)
    .build();

var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-20250514")
    .cacheOptions(cacheOptions)
    .build();

// 第一轮
ChatResponse response1 = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are a helpful assistant."),
        new UserMessage("What is machine learning?")),
        options));

// 第二轮 - 前一个上下文被缓存
ChatResponse response2 = chatModel.call(
    new Prompt(List.of(
        new SystemMessage("You are a helpful assistant."),
        new UserMessage("What is machine learning?"),
        new AssistantMessage(response1.getResult().getOutput().getText()),
        new UserMessage("Can you give me an example?")),
        options));
```

## 结构化输出 {#structured-output}

结构化输出约束 Claude 生成符合 JSON schema 的响应。Anthropic SDK 模块还支持 Anthropic 的努力程度控制，用于调整响应质量与速度。

::: info 注意
**模型要求**

结构化输出和努力程度控制需要 `claude-sonnet-4-6` 或更新版本。像 `claude-sonnet-4-20250514` 这样的旧模型不支持这些功能。

**Schema 要求**

使用 JSON schema 输出时，Anthropic 要求 schema 中所有对象类型都有 `"additionalProperties": false`。
:::

### JSON Schema 输出 {#json-schema-output}

使用 `outputSchema` 便捷方法将 Claude 的响应约束为特定 JSON schema：

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .outputSchema("""
        {
            "type": "object",
            "properties": {
                "name": {"type": "string"},
                "capital": {"type": "string"},
                "population": {"type": "integer"}
            },
            "required": ["name", "capital"],
            "additionalProperties": false
        }
        """)
    .build();

ChatResponse response = chatModel.call(new Prompt("Tell me about France.", options));
// 响应文本将是符合 schema 的有效 JSON
```

### 努力程度控制 {#effort-control}

控制 Claude 在响应上花费多少计算。较低的努力程度意味着更快、更便宜的响应；较高的努力程度意味着更彻底的推理。

| 努力程度 | 描述 |
| --- | --- |
| `LOW` | 快速简洁的响应，推理最少 |
| `MEDIUM` | 速度和彻底性之间的平衡权衡 |
| `HIGH` | 更彻底的推理和详细的响应 |
| `MAX` | 最大计算以获得最彻底的响应 |

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .effort(OutputConfig.Effort.LOW)
    .build();

ChatResponse response = chatModel.call(new Prompt("What is the capital of France?", options));
```

### 组合 Schema 和努力程度 {#combined-schema-and-effort}

您可以将 JSON schema 输出与努力程度控制结合：

```java
var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .outputSchema("""
        {
            "type": "object",
            "properties": {
                "answer": {"type": "integer"},
                "explanation": {"type": "string"}
            },
            "required": ["answer", "explanation"],
            "additionalProperties": false
        }
        """)
    .effort(OutputConfig.Effort.HIGH)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("What is 15 * 23? Show your reasoning.", options));
```

### 直接 OutputConfig {#direct-outputconfig}

要完全控制，直接使用 SDK 的 `OutputConfig`：

```java
import com.anthropic.models.messages.OutputConfig;
import com.anthropic.models.messages.JsonOutputFormat;
import com.anthropic.core.JsonValue;

var outputConfig = OutputConfig.builder()
    .effort(OutputConfig.Effort.HIGH)
    .format(JsonOutputFormat.builder()
        .schema(JsonOutputFormat.Schema.builder()
            .putAdditionalProperty("type", JsonValue.from("object"))
            .putAdditionalProperty("properties", JsonValue.from(Map.of(
                "name", Map.of("type", "string"))))
            .putAdditionalProperty("additionalProperties", JsonValue.from(false))
            .build())
        .build())
    .build();

var options = AnthropicChatOptions.builder()
    .model("claude-sonnet-4-6")
    .outputConfig(outputConfig)
    .build();

ChatResponse response = chatModel.call(new Prompt("Tell me about France.", options));
```

### StructuredOutputChatOptions 接口 {#structuredoutputchatoptions-interface}

`AnthropicChatOptions` 实现了 `StructuredOutputChatOptions` 接口，该接口提供可移植的 `getOutputSchema()` 方法。这允许结构化输出与 Spring AI 的通用结构化输出基础设施一起工作。

## 服务层级 {#service-tier}

Anthropic 提供不同的[服务层级](https://docs.claude.com/en/api/service-tiers)来控制 API 请求的容量路由。您可以使用 `AnthropicServiceTier.AUTO` 在可用时机会性地使用优先级容量（更低延迟），或 `STANDARD_ONLY` 始终使用标准容量。

通过 Spring Boot 属性：

```properties
spring.ai.anthropic.chat.service-tier=auto
```

或每个请求编程方式：

```java
var options = AnthropicChatOptions.builder()
    .serviceTier(AnthropicServiceTier.AUTO)
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

## 每请求 HTTP 头 {#per-request-http-headers}

Anthropic SDK 模块支持每请求 HTTP 头，这些头被注入到单个 API 调用中。这与 `customHeaders`（在客户端级别为所有请求设置）不同。

每请求头用于：

- **请求跟踪**：为每个请求添加关联 ID 或跟踪头
- **Beta API 访问**：为特定请求包含 beta 功能头
- **路由**：为负载均衡添加路由或优先级头

```java
var options = AnthropicChatOptions.builder()
    .httpHeaders(Map.of(
        "X-Request-Id", "req-12345",
        "X-Custom-Tracking", "my-tracking-value"))
    .build();

ChatResponse response = chatModel.call(new Prompt("Hello", options));
```

::: info 注意
`httpHeaders` 是每请求的，通过 `MessageCreateParams.putAdditionalHeader()` 设置。它们不影响其他请求。对于应该应用于所有请求的头，请改用 `customHeaders`。
:::

## 示例控制器 {#sample-controller}

这是一个简单的 `@RestController` 类示例，使用聊天模型进行文本生成：

```java
@RestController
public class ChatController {

    private final AnthropicChatModel chatModel;

    public ChatController() {
        var options = AnthropicChatOptions.builder()
            .model("claude-sonnet-4-20250514")
            .maxTokens(1024)
            .apiKey(System.getenv("ANTHROPIC_API_KEY"))
            .build();
        this.chatModel = AnthropicChatModel.builder()
            .options(options)
            .build();
    }

    @GetMapping("/ai/generate")
    public Map<String, String> generate(
            @RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
    public Flux<ChatResponse> generateStream(
            @RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return chatModel.stream(prompt);
    }
}
```

## 访问原始响应 {#accessing-the-raw-response}

完整的 Anthropic SDK `Message` 对象在响应元数据中以 `"anthropic-response"` 键提供。这提供了对 Spring AI 抽象未显式映射的任何字段的访问：

```java
ChatResponse response = chatModel.call(new Prompt("Hello"));

com.anthropic.models.messages.Message rawMessage =
    (com.anthropic.models.messages.Message) response.getMetadata().get("anthropic-response");

// 访问原生 SDK 字段
rawMessage.stopReason();    // Optional<StopReason>
rawMessage.content();       // List<ContentBlock>
rawMessage.usage();         // 带有缓存 Token 详情的 Usage
```

::: info 注意
原始响应仅适用于同步调用。流式响应不包含它。
:::

## 技能 {#skills}

Anthropic 的[技能 API](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) 通过专门的、预打包的文档生成能力扩展了 Claude 的功能。
技能使 Claude 能够创建实际可下载的文件 - Excel 电子表格、PowerPoint 演示文稿、Word 文档和 PDF - 而不仅仅是描述这些文档可能包含的内容。

::: info 注意
**支持的模型**

技能在 Claude Sonnet 4、Claude Sonnet 4.5、Claude Opus 4 及更高版本模型上支持。

**要求**

- 技能需要代码执行功能（当配置技能时 Spring AI 会自动启用）
- 每个请求最多 8 个技能
- 生成的文件可通过 Files API 下载，有效期 24 小时
:::

### 预构建的 Anthropic 技能 {#pre-built-anthropic-skills}

Spring AI 通过 `AnthropicSkill` 枚举提供对 Anthropic 预构建技能的类型安全访问：

| 技能 | 描述 | 生成的文件类型 |
| --- | --- | --- |
| `XLSX` | Excel 电子表格生成和操作 | `.xlsx`（Microsoft Excel） |
| `PPTX` | PowerPoint 演示文稿创建 | `.pptx`（Microsoft PowerPoint） |
| `DOCX` | Word 文档生成 | `.docx`（Microsoft Word） |
| `PDF` | PDF 文档创建 | `.pdf`（便携式文档格式） |

### 基本用法 {#basic-usage-3}

通过将技能添加到 `AnthropicChatOptions` 来启用技能：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Create an Excel spreadsheet with Q1 2025 sales data. " +
        "Include columns for Month, Revenue, and Expenses with 3 rows of sample data.",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_5)
            .maxTokens(4096)
            .skill(AnthropicSkill.XLSX)
            .build()
    )
);

// Claude 将生成实际的 Excel 文件
String responseText = response.getResult().getOutput().getText();
System.out.println(responseText);
// 输出："I've created an Excel spreadsheet with your Q1 2025 sales data..."
```

### 多个技能 {#multiple-skills}

您可以在单个请求中启用多个技能（最多 8 个）：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Create a sales report with both an Excel file containing the raw data " +
        "and a PowerPoint presentation summarizing the key findings.",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_5)
            .maxTokens(8192)
            .skill(AnthropicSkill.XLSX)
            .skill(AnthropicSkill.PPTX)
            .build()
    )
);
```

### 使用 AnthropicSkillContainer 进行高级配置 {#using-anthropicskillcontainer-for-advanced-configuration}

要更好地控制技能类型和版本，直接使用 `AnthropicSkillContainer`：

```java
AnthropicSkillContainer container = AnthropicSkillContainer.builder()
    .skill(AnthropicSkill.XLSX)
    .skill(AnthropicSkill.PPTX, "20251013") // 特定版本
    .build();

ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the quarterly report",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_5)
            .maxTokens(4096)
            .skillContainer(container)
            .build()
    )
);
```

### 下载生成的文件 {#downloading-generated-files}

当 Claude 使用技能生成文件时，响应包含文件 ID，可用于通过 Files API 下载实际文件。
Spring AI 提供 `AnthropicSkillsResponseHelper` 实用类用于提取文件 ID 和下载文件。

#### 提取文件 ID {#extracting-file-ids}

```java
import org.springframework.ai.anthropic.AnthropicSkillsResponseHelper;

ChatResponse response = chatModel.call(prompt);

// 从响应中提取所有文件 ID
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

for (String fileId : fileIds) {
    System.out.println("Generated file ID: " + fileId);
}
```

#### 下载所有文件 {#downloading-all-files}

`AnthropicSkillsResponseHelper` 提供了一个便捷方法来一次下载所有生成的文件。
这需要 `AnthropicClient` 实例（用于创建聊天模型的同一个）：

```java
import com.anthropic.client.AnthropicClient;

@Autowired
private AnthropicClient anthropicClient;

// 将所有文件下载到目标目录
Path targetDir = Path.of("generated-files");
Files.createDirectories(targetDir);

List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
        response, anthropicClient, targetDir);

for (Path file : savedFiles) {
    System.out.println("Downloaded: " + file.getFileName() +
                       " (" + Files.size(file) + " bytes)");
}
```

#### 提取容器 ID {#extracting-container-id}

对于带有技能的多轮对话，您可以提取容器 ID 以供重用：

```java
String containerId = AnthropicSkillsResponseHelper.extractContainerId(response);

if (containerId != null) {
    System.out.println("Container ID for reuse: " + containerId);
}
```

### 完整示例 {#complete-example-2}

这是一个展示技能使用和文件下载的完整示例：

```java
@Service
public class DocumentGenerationService {

    private final AnthropicChatModel chatModel;
    private final AnthropicClient anthropicClient;

    public DocumentGenerationService(AnthropicChatModel chatModel,
                                     AnthropicClient anthropicClient) {
        this.chatModel = chatModel;
        this.anthropicClient = anthropicClient;
    }

    public Path generateSalesReport(String quarter, Path outputDir) throws IOException {
        // 使用技能生成 Excel 报告
        ChatResponse response = chatModel.call(
            new Prompt(
                "Create an Excel spreadsheet with " + quarter + " sales data. " +
                "Include Month, Revenue, Expenses, and Profit columns.",
                AnthropicChatOptions.builder()
                    .model(Model.CLAUDE_SONNET_4_5)
                    .maxTokens(4096)
                    .skill(AnthropicSkill.XLSX)
                    .build()
            )
        );

        // 从响应中提取文件 ID
        List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

        if (fileIds.isEmpty()) {
            throw new RuntimeException("No file was generated");
        }

        // 下载所有生成的文件
        List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
                response, anthropicClient, outputDir);

        return savedFiles.get(0);
    }
}
```

### 最佳实践 {#best-practices-2}

1. **使用适当的模型**：技能在 Claude Sonnet 4 及更高版本模型上效果最好。确保使用支持的模型。
2. **设置足够的最大 Token 数**：文档生成可能需要大量 Token。对于复杂文档使用 `maxTokens(4096)` 或更高。
3. **在提示中明确具体**：提供关于文档结构、内容和格式的清晰、详细的说明。
4. **及时处理文件下载**：生成的文件在 24 小时后过期。生成后尽快下载文件。
5. **检查文件 ID**：在尝试下载之前始终验证是否返回了文件 ID。某些提示可能导致文本响应而不是文件生成。
6. **使用防御性错误处理**：将文件操作包装在 try-catch 块中以优雅地处理网络问题或过期文件。

```java
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

if (fileIds.isEmpty()) {
    // Claude 可能以文本响应而不是生成文件
    String text = response.getResult().getOutput().getText();
    log.warn("No files generated. Response: {}", text);
    return;
}

try {
    List<Path> files = AnthropicSkillsResponseHelper.downloadAllFiles(
            response, anthropicClient, targetDir);
    // 处理文件...
} catch (IOException e) {
    log.error("Failed to download file: {}", e.getMessage());
}
```

## 网络搜索 {#web-search}

Anthropic 的[网络搜索](https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/web-search)工具允许 Claude 在对话期间搜索网络并使用结果生成带引用的响应。

::: info 注意
- 网络搜索是内置的服务器端工具 - 不需要外部工具回调
- 网络搜索结果自动包含带 URL 的引用
- 您可以在同一请求中将网络搜索与其他工具（函数调用、代码执行、技能）结合使用
:::

### 基本用法 {#basic-usage-4}

通过向聊天选项添加 `AnthropicWebSearchTool` 来启用网络搜索：

```java
var webSearch = AnthropicWebSearchTool.builder().build();

ChatResponse response = chatModel.call(
    new Prompt("What is the latest released version of Spring AI?",
        AnthropicChatOptions.builder()
            .webSearchTool(webSearch)
            .build()));

String answer = response.getResult().getOutput().getText();
```

### 配置选项 {#configuration-options}

| 选项 | 描述 | 默认值 |
| --- | --- | --- |
| maxUses | Claude 每个请求可以执行的最大网络搜索次数 | \- |
| allowedDomains | 仅限制搜索结果到这些域名 | \- |
| blockedDomains | 从搜索结果中排除这些域名 | \- |
| userLocation | 用于本地化结果的大致用户位置（城市、国家、地区、时区） | \- |

### 域名过滤 {#domain-filtering}

限制或排除搜索结果中的特定域名：

```java
var webSearch = AnthropicWebSearchTool.builder()
    .allowedDomains(List.of("docs.spring.io", "github.com"))
    .blockedDomains(List.of("example.com"))
    .maxUses(5)
    .build();
```

### 用户位置 {#user-location}

提供大致位置以本地化搜索结果：

```java
var webSearch = AnthropicWebSearchTool.builder()
    .userLocation("San Francisco", "US", "California", "America/Los_Angeles")
    .build();
```

### 访问网络搜索结果 {#accessing-web-search-results}

网络搜索结果和引用在响应元数据中可用：

```java
ChatResponse response = chatModel.call(
    new Prompt("What happened in tech news today?",
        AnthropicChatOptions.builder()
            .webSearchTool(AnthropicWebSearchTool.builder().build())
            .build()));

// 获取网络搜索结果
@SuppressWarnings("unchecked")
List<AnthropicWebSearchResult> results =
    (List<AnthropicWebSearchResult>) response.getMetadata().get("web-search-results");

if (results != null) {
    for (AnthropicWebSearchResult result : results) {
        System.out.println("Title: " + result.title());
        System.out.println("URL: " + result.url());
        System.out.println("Page age: " + result.pageAge());
    }
}

// 获取网络搜索引用
@SuppressWarnings("unchecked")
List<Citation> citations =
    (List<Citation>) response.getMetadata().get("citations");

if (citations != null) {
    for (Citation citation : citations) {
        if (citation.getType() == Citation.LocationType.WEB_SEARCH_RESULT_LOCATION) {
            System.out.println("Source: " + citation.getUrl());
            System.out.println("Title: " + citation.getDocumentTitle());
            System.out.println("Cited text: " + citation.getCitedText());
        }
    }
}
```

### Spring Boot 配置 {#spring-boot-configuration-2}

通过 `application.properties` 或 `application.yml` 配置网络搜索：

```properties
spring.ai.anthropic.chat.web-search-tool.max-uses=5
spring.ai.anthropic.chat.web-search-tool.allowed-domains=docs.spring.io,github.com
spring.ai.anthropic.chat.web-search-tool.user-location.city=San Francisco
spring.ai.anthropic.chat.web-search-tool.user-location.country=US
```

## 可观测性 {#observability}

Spring AI 在两层为每个 Anthropic 调用发出 Micrometer 观察：

- **聊天模型层。** `gen_ai.client.operation` 观察包装每个对 `AnthropicChatModel.call(...)` 或 `.stream(...)` 的调用，携带请求参数、响应元数据和 Token 使用情况。请参阅[可观测性参考](/spring/spring-ai/observability/)了解完整的标签和指标集。
- **HTTP 层。** `okhttp.requests` 观察包装每个到 Anthropic API 的 HTTP 尝试，携带 HTTP 方法、URI、状态码和异常标签。每个请求还在线路上传播 `traceparent` 到任何下游服务（AI 网关、OpenAI 兼容推理服务器、代理）。

对于 `call(...)` 和 `stream(...)`，`okhttp.requests` 观察嵌套在 `gen_ai.client.operation` 观察下，因此发送到 Anthropic 的 `traceparent` 携带调用者的跟踪。
一个例外是使用您自己通过 `AnthropicChatModel.builder().anthropicClientAsync(...)` 设置的异步客户端进行流式处理：Spring AI 继续使用该客户端，但其 HTTP 观察不嵌套在聊天模型观察下。

Anthropic Java SDK 也可以发出自己的 OpenTelemetry span。
Spring AI 在它构建的客户端中关闭它们，因为上面的观察已经覆盖了每个请求。
您自己构建并传递给 `AnthropicChatModel.builder()` 的客户端保持您给它的任何 SDK 跟踪设置。

在带有 `spring-boot-starter-actuator` 和跟踪桥（`micrometer-tracing-bridge-otel` 或 `micrometer-tracing-bridge-brave`）的 Spring Boot 应用程序中，两层都自动连接 - 无需选择加入。
对于非 Boot 应用程序，将 `ObservationRegistry` 传递给 `AnthropicChatModel.builder()`：

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### Anthropic 服务器端 span {#anthropic-server-side-spans}

Claude API 也可以为每个请求导出自己的 span，例如 `anthropic.messages.create`，到您的可观测性平台。
因为 Spring AI 在每个请求中发送 `traceparent` 头，这些 span 加入您应用程序的跟踪，在该请求的 `okhttp.requests` span 下。
这不需要代码或 Spring AI 配置；您在 Anthropic 侧设置。

1. 在 Claude Console 中，组织管理员添加遥测目的地：您的可观测性平台的 OTLP/HTTP 端点及其凭据。
   目的地必须覆盖您应用程序使用的 API 密钥的工作区。
   请参阅[将 OpenTelemetry 与 Claude API 一起使用](https://platform.claude.com/docs/en/manage-claude/opentelemetry/api)了解步骤。
2. 将应用程序的跟踪导出到同一可观测性平台，以便它可以将双方显示为一个跟踪。
3. 要查找 Anthropic span，按 `service.name` = `claude-platform` 过滤。

注意事项：

- Claude API 遵循 `traceparent` 中的采样标志：当您的应用程序不采样请求时，API 也不会为其发出 span。
  Spring Boot 默认采样 10% 的请求，您可以通过 `management.tracing.sampling.probability` 更改。
- Claude API 只读取 W3C `traceparent` 头，这是 Spring Boot 的默认值。
  如果您使用 B3 传播，也添加 W3C，例如使用 `management.tracing.propagation.type=w3c,b3`。
- AWS 上的 Claude Platform 尚不读取 `traceparent`，因此发送给它的请求的 span 总是启动它们自己的跟踪。

### 连接池指标（选择加入） {#connection-pool-metrics-opt-in}

Spring AI 还可以将 OkHttp 连接池计量器（`okhttp.pool.connection.count`，带有 `state=active|idle` 和 `client.kind=sync|async`）绑定到应用程序的 `MeterRegistry`。
这些是次要遥测 - 对容量调整有用但不是跟踪或每请求延迟所必需 - 因此默认禁用。

在 Spring Boot 应用程序中启用它们：

```properties
spring.ai.anthropic.chat.connection-pool-metrics-enabled=true
```

对于非 Boot 应用程序，直接将 `MeterRegistry` 传递给构建器；只要提供注册表，计量器就会绑定：

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTP 调度器执行器（高级） {#http-dispatcher-executor-advanced}

默认情况下 Spring AI 管理 OkHttp 调度器的执行器 - 一个无界的平台线程池，复制 SDK 的库存行为。
对于具有高 HTTP 并发的工作负载，或利用 Java 21+ 虚拟线程，您可以提供自己的 `ExecutorService`：

```java
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .options(...)
    .dispatcherExecutor(Executors.newVirtualThreadPerTaskExecutor())
    .build();
```

同一执行器支持同步和异步客户端。
当您提供自己的执行器时，您拥有其生命周期 - Spring AI 永远不会在其上调用 `shutdown()`。
当省略时，内部执行器会自动创建和清理。

## 日志记录 {#logging}

通过设置环境变量启用 SDK 日志记录：

```bash
export ANTHROPIC_LOG=debug
```

## 限制 {#limitations}

以下功能尚不支持：

- Amazon Bedrock 后端
- Google Vertex AI 后端

这些功能计划在未来版本中发布。

## 自定义 HTTP 客户端 {#customizing-the-http-client}

Spring AI 在底层使用官方 `anthropic-java` SDK，并使用由 `SpringAiAnthropicHttpClient.Builder` 构建的自定义 OkHttp 客户端配置其 HTTP 传输。
您可以通过暴露一个或多个 `AnthropicHttpClientBuilderCustomizer` bean 在底层 `OkHttpClient` 创建之前拦截该构建器。

```java
@FunctionalInterface
public interface AnthropicHttpClientBuilderCustomizer {
    void customize(SpringAiAnthropicHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（认证、传播头、自定义日志记录）；
- 交换调度器 `ExecutorService`（例如，通过虚拟线程路由异步 I/O）；
- 配置代理、SSL、主机名验证或构建器公开的连接池大小。

当应用程序上下文中存在多个定制器 bean 时，它们按 `@Order` / `@Priority` 顺序应用，在 Spring AI 自己的默认值之后，因此用户代码获胜。

::: info 注意
每个定制器对每个 `AnthropicChatModel` 调用**两次** - 一次用于支持模型的同步客户端，一次用于异步客户端。
实现应该是幂等的（即可以安全地调用多次）。
:::

通过 `AnthropicChatModel.Builder` 手动连接模型时也可以使用相同的钩子。
在这种情况下，定制器按注册顺序应用；`@Order` 注解在 Spring 的 bean 容器之外没有效果：

```java
var chatModel = AnthropicChatModel.builder()
    .options(AnthropicChatOptions.builder().model("claude-sonnet-4-20250514").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 其他资源 {#additional-resources}

- [官方 Anthropic Java SDK](https://github.com/anthropics/anthropic-sdk-java)
- [Anthropic API 文档](https://docs.anthropic.com/)
- [Claude 模型](https://docs.anthropic.com/en/docs/about-claude/models)
