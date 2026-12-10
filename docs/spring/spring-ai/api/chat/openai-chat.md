# OpenAI Chat

Spring AI 支持来自 OpenAI 的各种 AI 语言模型。OpenAI 是 ChatGPT 背后的公司，凭借其创建的行业领先文本生成模型和 Embedding，在推动 AI 驱动的文本生成方面发挥了重要作用。

::: info 注意
从 `2.0.0-M5` 版本开始，Spring AI 在底层使用官方 `openai-java` SDK 来支持所有 OpenAI 模型。这个过渡预计是无缝的，对于现有 OpenAI API 属性和构建器的用户来说没有破坏性更改。如果您发现任何问题，请在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 向我们报告。
:::

## 前提条件 {#prerequisites}

您需要创建一个 OpenAI API 账户才能访问 ChatGPT 模型。

在 [OpenAI 注册页面](https://platform.openai.com/signup) 创建账户，并在 [API Keys 页面](https://platform.openai.com/account/api-keys) 生成 Token。

Spring AI 项目定义了一个名为 `spring.ai.openai.api-key` 的配置属性，您应该将其设置为从 openai.com 获取的 `API Key` 值。

您可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

为了在处理敏感信息（如 API 密钥）时增强安全性，您可以使用 Spring 表达式语言（SpEL）来引用自定义环境变量：

```yaml
# In application.yml
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# In your environment or .env file
export OPENAI_API_KEY=<your-openai-api-key>
```

您也可以在应用程序代码中以编程方式设置此配置：

```java
// Retrieve API key from a secure source or environment variable
String apiKey = System.getenv("OPENAI_API_KEY");
```

### 连接详情 {#connection-details}

基础 URL 和 API 密钥通过类型为 `OpenAiConnectionDetails` 的 Spring Boot `ConnectionDetails` Bean 进行解析。
默认情况下，该 Bean 由 `spring.ai.openai.base-url` 和 `spring.ai.openai.api-key` 属性支持。
要针对在容器中运行的兼容 OpenAI 的模型服务器进行开发或测试（例如通过 Testcontainers 或 Docker Compose），请声明您自己的 `OpenAiConnectionDetails` Bean 指向该容器。它会取代这两个属性，而模型级别的覆盖（如 `spring.ai.openai.chat.base-url` 和 `spring.ai.openai.chat.api-key`）仍然具有优先权。

```java
@TestConfiguration(proxyBeanMethods = false)
class OpenAiContainerConfiguration {

    @Bean
    OpenAiConnectionDetails openAiConnectionDetails(GenericContainer<?> modelServer) {
        return new OpenAiConnectionDetails() {

            @Override
            public String getBaseUrl() {
                return "http://" + modelServer.getHost() + ":" + modelServer.getFirstMappedPort() + "/v1";
            }

            @Override
            public String getApiKey() {
                return "";
            }

        };
    }

}
```

空的 API 密钥会禁用身份验证，这是大多数本地兼容 OpenAI 的服务器所期望的。

### 添加仓库和 BOM {#add-repositories-and-bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](/spring/spring-ai/getting-started#artifact-repositories)部分将这些仓库添加到您的构建系统。

为了帮助进行依赖管理，Spring AI 提供了一个 BOM（物料清单）以确保在整个项目中使用一致的 Spring AI 版本。请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建系统。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置和 starter 模块的构件名称有重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 OpenAI Chat Client 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖添加到项目的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```
:::

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件。
:::

### Chat 属性 {#chat-properties}

#### 重试属性 {#retry-properties}

前缀 `spring.ai.retry` 用作属性前缀，让您可以配置 OpenAI Chat 模型的重试机制。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠时间。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避时间。 | 3 分钟 |
| spring.ai.retry.on-client-errors | 如果为 false，则抛出 NonTransientAiException，并且不会对 `4xx` 客户端错误代码进行重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态码列表（例如抛出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 应触发重试的 HTTP 状态码列表（例如抛出 TransientAiException）。 | 空 |

#### 连接属性 {#connection-properties}

前缀 `spring.ai.openai` 用作属性前缀，让您可以连接到 OpenAI。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要连接的 URL | <https://api.openai.com> |
| spring.ai.openai.api-key | API 密钥 | \- |
| spring.ai.openai.organization-id | 可选，您可以指定用于 API 请求的组织。 | \- |
| spring.ai.openai.project-id | 可选，您可以指定用于 API 请求的项目。 | \- |
| spring.ai.openai.timeout | OpenAI 客户端的请求超时时间。 | 60 秒 |
| spring.ai.openai.max-retries | OpenAI 客户端的最大重试次数。 | 3 |
| spring.ai.openai.proxy | OpenAI 客户端的代理设置。 | \- |
| spring.ai.openai.custom-headers | 添加到 OpenAI 客户端请求的自定义 HTTP 头。 | 空 |
| spring.ai.openai.connection-pool-metrics-enabled | 是否为底层 OkHttp 客户端启用连接池指标。 | false |

::: tip 提示
对于属于多个组织的用户（或通过旧版用户 API 密钥访问项目的用户），您可以选择指定用于 API 请求的组织和项目。
这些 API 请求的使用量将计入指定组织和项目的使用量。
:::

#### User-Agent 头 {#user-agent-header}

Spring AI 会自动在所有发往 OpenAI 的请求中发送 `User-Agent: spring-ai` 头。
这有助于 OpenAI 识别来自 Spring AI 的请求，用于分析和支持目的。
此头会自动发送，Spring AI 用户无需进行任何配置。

如果您是构建兼容 OpenAI 服务的 API 提供商，您可以通过读取服务器传入请求的 `User-Agent` HTTP 头来跟踪 Spring AI 的使用情况。

#### 配置属性 {#configuration-properties}

::: info 注意
Chat 自动配置的启用和禁用现在通过前缀为 `spring.ai.model.chat` 的顶级属性进行配置。

要启用，spring.ai.model.chat=openai（默认启用）

要禁用，spring.ai.model.chat=none（或任何不匹配 openai 的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.openai.chat` 是用于配置 OpenAI Chat 模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled（已移除且不再有效） | 启用 OpenAI Chat 模型。 | true |
| spring.ai.model.chat | 启用 OpenAI Chat 模型。 | openai |
| spring.ai.openai.chat.base-url | 可选覆盖 `spring.ai.openai.base-url` 属性，以提供特定于 Chat 的 URL。 | \- |
| spring.ai.openai.chat.api-key | 可选覆盖 `spring.ai.openai.api-key`，以提供特定于 Chat 的 API 密钥。 | \- |
| spring.ai.openai.chat.organization-id | 可选，您可以指定用于 API 请求的组织。 | \- |
| spring.ai.openai.chat.project-id | 可选，您可以指定用于 API 请求的项目。 | \- |
| spring.ai.openai.chat.model | 要使用的 OpenAI Chat 模型名称。您可以选择以下模型：`gpt-5-mini`、`gpt-4o`、`gpt-4o-mini`、`gpt-4-turbo` 等。请参阅 [models](https://platform.openai.com/docs/models) 页面了解更多信息。 | `gpt-5-mini` |
| spring.ai.openai.chat.temperature | 控制生成完成内容表面创造性的采样温度。较高的值会使输出更随机，而较低的值会使结果更集中和确定。不建议对同一完成请求同时修改 `temperature` 和 `top_p`，因为这两个设置的交互难以预测。 | 0.8 |
| spring.ai.openai.chat.frequency-penalty | 介于 -2.0 和 2.0 之间的数字。正值会根据新 Token 在文本中的现有频率对其进行惩罚，从而降低模型逐字重复同一行的可能性。 | 0.0f |
| spring.ai.openai.chat.logit-bias | 修改指定 Token 出现在完成内容中的可能性。 | \- |
| spring.ai.openai.chat.max-tokens | 在 Chat 完成中生成的最大 Token 数。输入 Token 和生成 Token 的总长度受模型上下文长度的限制。**用于非推理模型**（例如 gpt-4o、gpt-3.5-turbo）。**不能用于推理模型**（例如 o1、o3、o4-mini 系列）。**与 maxCompletionTokens 互斥** - 同时设置两者将导致 API 错误。 | \- |
| spring.ai.openai.chat.max-completion-tokens | 可为完成生成的 Token 数量上限，包括可见输出 Token 和推理 Token。**推理模型必需**（例如 o1、o3、o4-mini 系列）。**不能用于非推理模型**（例如 gpt-4o、gpt-3.5-turbo）。**与 maxTokens 互斥** - 同时设置两者将导致 API 错误。 | \- |
| spring.ai.openai.chat.n | 为每个输入消息生成多少个 Chat 完成选项。请注意，您将根据所有选项中生成的 Token 数量付费。保持 `n` 为 1 以最小化成本。 | 1 |
| spring.ai.openai.chat.store | 是否存储此 Chat 完成请求的输出以供模型使用 | false |
| spring.ai.openai.chat.metadata | 开发者定义的标签和值，用于在 Chat 完成仪表板中筛选完成 | 空 map |
| spring.ai.openai.chat.output-modalities | 您希望模型为此请求生成的输出类型。大多数模型能够生成文本，这是默认设置。`gpt-audio` 模型也可用于生成音频。要请求此模型同时生成文本和音频响应，您可以使用：`text`、`audio`。不支持流式传输。 | \- |
| spring.ai.openai.chat.output-audio | 音频生成的音频参数。当使用 `output-modalities` 请求音频输出时必需：`audio`。需要 `gpt-audio` 模型，不支持流式完成。 | \- |
| spring.ai.openai.chat.presence-penalty | 介于 -2.0 和 2.0 之间的数字。正值会根据新 Token 是否出现在文本中对其进行惩罚，从而增加模型讨论新话题的可能性。 | \- |
| spring.ai.openai.chat.response-format.type | 兼容 `GPT-4o`、`GPT-4o mini`、`GPT-4 Turbo` 和所有比 `gpt-3.5-turbo-1106` 更新的 `GPT-3.5 Turbo` 模型。`JSON_OBJECT` 类型启用 JSON 模式，保证模型生成的消息是有效的 JSON。`JSON_SCHEMA` 类型启用[结构化输出](https://platform.openai.com/docs/guides/structured-outputs)，保证模型将匹配您提供的 JSON 模式。JSON_SCHEMA 类型还需要设置 `responseFormat.schema` 属性。 | \- |
| spring.ai.openai.chat.response-format.name | 响应格式模式名称。仅适用于 `responseFormat.type=JSON_SCHEMA` | custom_schema |
| spring.ai.openai.chat.response-format.schema | 响应格式 JSON 模式。仅适用于 `responseFormat.type=JSON_SCHEMA` | \- |
| spring.ai.openai.chat.response-format.strict | 响应格式 JSON 模式遵守严格性。仅适用于 `responseFormat.type=JSON_SCHEMA` | \- |
| spring.ai.openai.chat.seed | 此功能处于 Beta 阶段。如果指定，我们的系统将尽最大努力进行确定性采样，以便使用相同种子和参数的重复请求应返回相同的结果。 | \- |
| spring.ai.openai.chat.stop | 最多 4 个序列，API 将在此处停止生成更多 Token。 | \- |
| spring.ai.openai.chat.top-p | 温度采样的替代方案，称为核采样，其中模型考虑具有 `top_p` 概率质量的 Token 的结果。因此 0.1 意味着只考虑构成前 10% 概率质量的 Token。我们通常建议修改此参数或 `temperature`，但不要同时修改两者。 | \- |
| spring.ai.openai.chat.tools | 模型可能调用的工具列表。目前，仅支持函数作为工具。使用此项提供模型可能为其生成 JSON 输入的函数列表。 | \- |
| spring.ai.openai.chat.tool-choice | 控制模型调用哪个（如果有）函数。`none` 表示模型不会调用函数，而是生成消息。`auto` 表示模型可以在生成消息或调用函数之间选择。通过 `{"type: "function", "function": {"name": "my_function"}}` 指定特定函数会强制模型调用该函数。当没有函数时，默认为 `none`。当存在函数时，默认为 `auto`。 | \- |
| spring.ai.openai.chat.user | 代表您的最终用户的唯一标识符，可帮助 OpenAI 监控和检测滥用行为。 | \- |
| spring.ai.openai.chat.stream-usage | （仅用于流式传输）设置为添加一个带有整个请求 Token 使用统计信息的附加块。此块的 `choices` 字段是一个空数组，所有其他块也将包含一个 usage 字段，但值为 null。 | false |
| spring.ai.openai.chat.parallel-tool-calls | 是否在工具使用期间启用[并行函数调用](https://platform.openai.com/docs/guides/function-calling/parallel-function-calling)。 | true |
| spring.ai.openai.chat.reasoning-effort | 控制支持推理模型的推理强度。该值被转发到 OpenAI Chat Completions API；仅使用所选模型支持的值。对于启用推理时不支持函数工具的模型，请将此设置为 `none` 或使用兼容的 API/模型组合。 | \- |
| spring.ai.openai.chat.prompt-cache-key | OpenAI 用于优化类似请求缓存命中率的缓存键。提高延迟并降低成本。替换已弃用的 `user` 字段用于缓存目的。[了解更多](https://platform.openai.com/docs/guides/prompt-caching)。 | \- |
| spring.ai.openai.chat.safety-identifier | 帮助 OpenAI 检测违反使用政策的用户的稳定标识符。应该是哈希值（例如哈希用户名或电子邮件）。替换已弃用的 `user` 字段用于安全跟踪。[了解更多](https://platform.openai.com/docs/guides/safety-best-practices#safety-identifiers)。 | \- |
| spring.ai.openai.chat.http-headers | 要添加到 Chat 完成请求的可选 HTTP 头。要覆盖 `api-key`，您需要使用 `Authorization` 头键，并且必须在键值前加上 `Bearer` 前缀。 | \- |
| spring.ai.openai.chat.tool-callbacks | 要向 ChatModel 注册的 Tool Callbacks。 | \- |
| spring.ai.openai.chat.service-tier | 指定用于处理请求的[处理类型](https://platform.openai.com/docs/api-reference/responses/create#responses_create-service_tier)。 | \- |
| spring.ai.openai.chat.extra-body | 要包含在请求中的附加参数。接受任何被扁平化到 JSON 请求顶层的键值对。用于支持标准 OpenAI API 之外参数的兼容 OpenAI 服务器（vLLM、Ollama 等）。官方 OpenAI API 会以 400 错误拒绝未知参数。请参阅 [openai-compatible-servers](#openai-compatible-servers) 了解详情。 | \- |
| spring.ai.openai.chat.replay-reasoning-content | 是否将前一个助手消息的推理内容作为下一个请求的 `reasoning_content` 属性发送回去。兼容 OpenAI 的推理端点（如 DeepSeek 的思考模式）需要此属性并会拒绝没有它的请求，而其他端点（如 Groq）会拒绝此属性本身。对于后者设置为 `false`。默认在存在时重放。 | \- |

::: info 注意
当使用暴露兼容 OpenAI API 的本地 Docker Model Runner 时，如果服务器期望，您可能需要将 `/v1` 附加到基础 URL。
例如：`spring.ai.openai.chat.base-url=http://localhost:12434/engines/v1` 而不是 `http://localhost:12434/engines`。
:::

::: info 注意
当使用 GPT-5 模型（如 `gpt-5`、`gpt-5-mini` 和 `gpt-5-nano`）时，不支持 `temperature` 参数。
这些模型针对推理进行了优化，不使用温度。
指定温度值将导致错误。
相比之下，会话模型如 `gpt-5-chat` 支持 `temperature` 参数。
:::

::: info 注意
您可以为 `ChatModel` 和 `EmbeddingModel` 实现覆盖通用的 `spring.ai.openai.base-url` 和 `spring.ai.openai.api-key`。
如果设置了 `spring.ai.openai.chat.base-url` 和 `spring.ai.openai.chat.api-key` 属性，它们将优先于通用属性。
如果您想为不同的模型和不同的模型端点使用不同的 OpenAI 账户，这很有用。
:::

::: tip 提示
所有以 `spring.ai.openai.chat` 为前缀的属性都可以在运行时通过向 `Prompt` 调用添加请求特定的 [chat-options](#chat-options) 来覆盖。
:::

### Token 限制参数：模型特定用法 {#token-limit-parameters-model-specific-usage}

OpenAI 提供了两个互斥的参数来控制 Token 生成限制：

| 参数 | 用例 | 兼容模型 |
| --- | --- | --- |
| `maxTokens` | 非推理模型 | gpt-4o、gpt-4o-mini、gpt-4-turbo、gpt-3.5-turbo |
| `maxCompletionTokens` | 推理模型 | o1、o1-mini、o1-preview、o3、o4-mini 系列 |

::: warning 警告
这些参数是**互斥的**。同时设置两者将导致 OpenAI 返回 API 错误。
:::

#### 使用示例 {#usage-examples}

**对于非推理模型（gpt-4o、gpt-3.5-turbo）：**

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Explain quantum computing in simple terms.",
        OpenAiChatOptions.builder()
            .model("gpt-4o")
            .maxTokens(150)  // Use maxTokens for non-reasoning models
        .build()
    ));
```

**对于推理模型（o1、o3 系列）：**

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex math problem step by step: ...",
        OpenAiChatOptions.builder()
            .model("o1-preview")
            .maxCompletionTokens(1000)  // Use maxCompletionTokens for reasoning models
        .build()
    ));
```

**Builder 模式验证：**
OpenAI ChatOptions builder 使用"后设置优先"方法自动强制互斥性：

```java
// This will automatically clear maxTokens and use maxCompletionTokens
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .maxTokens(100)           // Set first
    .maxCompletionTokens(200) // This clears maxTokens and logs a warning
    .build();

// Result: maxTokens = null, maxCompletionTokens = 200
```

## 运行时选项 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 类提供模型配置，例如要使用的模型、温度、频率惩罚等。

在启动时，可以使用 `OpenAiChatModel(api, options)` 构造函数或 `spring.ai.openai.chat.*` 属性配置默认选项。

在运行时，您可以通过向 `Prompt` 调用添加新的、请求特定的选项来覆盖默认选项。
例如，要为特定请求覆盖默认模型和温度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("gpt-4o")
            .temperature(0.4)
        .build()
    ));
```

::: tip 提示
除了模型特定的 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java)，您还可以使用可移植的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例，通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建。
:::

## 速率限制元数据 {#rate-limit-metadata}

OpenAI 在[速率限制响应头](https://developers.openai.com/api/docs/guides/rate-limits/#rate-limits-in-headers)中报告您当前的请求和 Token 配额。
Spring AI 通过标准的 `ChatResponseMetadata#getRateLimit()` 访问器公开它们，该访问器返回一个从这些头填充的 `OpenAiRateLimit`。

```java
ChatResponse response = chatModel.call(prompt);

RateLimit rateLimit = response.getMetadata().getRateLimit();
rateLimit.getRequestsLimit();      // overall request ceiling
rateLimit.getRequestsRemaining();  // requests left in the current window
rateLimit.getRequestsReset();      // time until the request window resets

rateLimit.getTokensLimit();        // overall token ceiling
rateLimit.getTokensRemaining();    // tokens left in the current window
rateLimit.getTokensReset();        // time until the token window resets
```

如果响应不包含速率限制头，`getRateLimit()` 将返回一个 `EmptyRateLimit` 实例。

::: info 注意
速率限制元数据仅在 `call(Prompt)` 上填充。
在 `stream(Prompt)` 上读取它需要 SDK 的阻塞流式响应，这会在整个流期间占用工作线程，因此 `stream(Prompt)` 报告 `EmptyRateLimit`。
:::

## 工具调用 {#tool-calling}

`OpenAiChatModel` 支持工具调用。模型可以请求工具执行，但不会自己运行工具 - Spring AI 处理执行。

对于大多数应用程序，使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient` - 请参阅[工具调用](/spring/spring-ai/api/tools)。对于您自己驱动循环的低级控制，请参阅 [ChatModel 工具调用](/spring/spring-ai/api/tools/chatmodel-tool-calling)。

## 多模态 {#multimodal}

多模态是指模型同时理解和处理来自各种来源的信息的能力，包括文本、图像、音频和其他数据格式。
OpenAI 支持文本、视觉和音频输入模态。

### 视觉 {#vision}

提供视觉多模态支持的 OpenAI 模型包括 `gpt-4`、`gpt-4o` 和 `gpt-4o-mini`。
请参阅[视觉](https://platform.openai.com/docs/guides/vision)指南了解更多信息。

OpenAI [用户消息 API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) 可以在消息中包含 base64 编码的图像列表或图像 URL。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 接口通过引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 类型来支持多模态 AI 模型。
此类型包含消息中媒体附件的数据和详细信息，使用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 来存储原始媒体数据。

下面是从 [OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L293) 摘录的代码示例，说明如何使用 `gpt-4o` 模型将用户文本与图像融合。

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        OpenAiChatOptions.builder().model("gpt-4o").build()));
```

用户消息的内容部分按其[消息部分](/spring/spring-ai/api/chatmodel#message-parts)的顺序发送，因此文本和图像可以交错。
使用 `UserMessage.builder().part(TextPart.of("Look at ")).part(MediaPart.of(image)).part(TextPart.of("this."))` 构建的消息以文本、图像、文本的顺序到达模型。
使用构造函数或 `text(...)` 和 `media(...)` 设置器构建的消息保持文本在前、媒体在后的顺序。

::: tip 提示
从 2024 年 6 月 17 日起，GPT_4_VISION_PREVIEW 将仅对此模型的现有用户继续可用。如果您不是现有用户，请使用 GPT_4_O 或 GPT_4_TURBO 模型。更多详情[请参阅这里](https://platform.openai.com/docs/deprecations/2024-06-06-gpt-4-32k-and-vision-preview-models)
:::

或者使用 `gpt-4o` 模型的等效图像 URL：

```java
var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG,
                URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        OpenAiChatOptions.builder().model("gpt-4o").build()));
```

::: tip 提示
您也可以传递多张图像。
:::

该示例展示了一个模型以 `multimodal.test.png` 图像作为输入：

![Multimodal Test Image](/spring/spring-ai/images/multimodal.test.png)

以及文本消息 "Explain what do you see on this picture?"，并生成如下响应：

```
This is an image of a fruit bowl with a simple design. The bowl is made of metal with curved wire edges that
create an open structure, allowing the fruit to be visible from all angles. Inside the bowl, there are two
yellow bananas resting on top of what appears to be a red apple. The bananas are slightly overripe, as
indicated by the brown spots on their peels. The bowl has a metal ring at the top, likely to serve as a handle
for carrying. The bowl is placed on a flat surface with a neutral-colored background that provides a clear
view of the fruit inside.
```

### 音频 {#audio}

提供输入音频多模态支持的 OpenAI 模型包括 `gpt-audio`。
请参阅[音频](https://platform.openai.com/docs/guides/audio)指南了解更多信息。

OpenAI [用户消息 API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) 可以在消息中包含 base64 编码的音频文件列表。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 接口通过引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 类型来支持多模态 AI 模型。
此类型包含消息中媒体附件的数据和详细信息，使用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 来存储原始媒体数据。
目前，OpenAI 仅支持以下媒体类型：`audio/mp3` 和 `audio/wav`。

下面是从 [OpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/c9a3e66f90187ce7eae7eb78c462ec622685de6c/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/OpenAiChatModelIT.java#L442) 摘录的代码示例，说明如何使用 `gpt-audio` 模型将用户文本与音频文件融合。

```java
var audioResource = new ClassPathResource("speech1.mp3");

var userMessage = new UserMessage("What is this recording about?",
        List.of(new Media(MimeTypeUtils.parseMimeType("audio/mp3"), audioResource)));

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder().model("gpt-audio").build()));
```

::: tip 提示
您也可以传递多个音频文件。
:::

### 音频输出 {#output-audio}

提供输入音频多模态支持的 OpenAI 模型包括 `gpt-audio`。
请参阅[音频](https://platform.openai.com/docs/guides/audio)指南了解更多信息。

OpenAI [助手消息 API](https://platform.openai.com/docs/api-reference/chat/create#chat-create-messages) 可以在消息中包含 base64 编码的音频文件列表。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 接口通过引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 类型来支持多模态 AI 模型。
此类型包含消息中媒体附件的数据和详细信息，使用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 来存储原始媒体数据。
目前，OpenAI 仅支持以下音频类型：`audio/mp3` 和 `audio/wav`。

下面是一个代码示例，说明如何使用 `gpt-audio` 模型响应用户文本和音频字节数组：

```java
var userMessage = new UserMessage("Tell me joke about Spring Framework");

ChatResponse response = chatModel.call(new Prompt(List.of(userMessage),
        OpenAiChatOptions.builder()
            .model("gpt-audio")
            .outputModalities(List.of("text", "audio"))
            .outputAudio(new AudioParameters(Voice.ALLOY, AudioResponseFormat.WAV))
            .build()));

String text = response.getResult().getOutput().getText(); // audio transcript

byte[] waveAudio = response.getResult().getOutput().getMedia().get(0).getDataAsByteArray(); // audio data
```

您必须在 `OpenAiChatOptions` 中指定 `audio` 模态才能生成音频输出。
`AudioParameters` 类提供音频输出的声音和音频格式。

## 消息部分 {#message-parts}

响应的每个选项是一个 `Generation`，其 `AssistantMessage` 将选项作为有序的[消息部分](/spring/spring-ai/api/chatmodel#message-parts)保存：

| Chat Completions 字段 | 消息部分 |
| --- | --- |
| `reasoning_content` 或 `reasoning`（仅限兼容 OpenAI 的服务器） | 带有推理文本且无负载的 `ReasoningPart` |
| `content` | `TextPart` |
| `function` 工具调用 | `ToolCallPart`；工具调用的额外字段（如果有）是其 `OpaquePayload`（参见 [tool-call-additional-properties](#tool-call-additional-properties)） |
| `audio` | `MediaPart` |

部分按以下顺序排列：推理、文本、工具调用、音频。
没有内容的选项没有 `TextPart`，但 `getText()` 仍然返回空字符串，就像以前一样。

当助手消息被发送回去时，其部分被折叠成单个 Chat Completions 消息，因为 API 无法交错它们：

- 文本部分连接成 `content`；
- 推理部分连接成 `reasoning_content`，除非另一个提供者签署了其中一些（例如 Anthropic thinking），在这种情况下不发送推理，或者除非重放被关闭（参见 [replay-reasoning-content](#replay-reasoning-content)）；
- `ToolCallPart` 变成 `tool_calls`，恢复其额外字段；
- 媒体和任何其他部分不发送。

::: info 注意
没有负载的推理部分可以重放到任何提供者，因此另一个 Chat 模型产生的没有签名的推理在历史重放到 `OpenAiChatModel` 时作为 `reasoning_content` 发送。
一个例子是 `OpenAiResponsesChatModel` 轮次的推理文本，其推理项不携带加密内容，就像兼容 Responses 的服务器背后的开源模型（如 `gpt-oss`）返回的那样。
如果您的目标服务器拒绝该字段，请将 `replayReasoningContent` 设置为 `false`（参见 [replay-reasoning-content](#replay-reasoning-content)）。
:::

在流式传输时，每个块的推理和文本增量是带有合成索引的部分部分，以便 `MessageAggregator` 重建一个 `ReasoningPart` 和一个 `TextPart`。
当工具调用流式传输时，其每个参数增量立即作为部分 `ToolCallPart` 到达，这仅用于显示，不是工具调用（参见[流式工具调用参数](/spring/spring-ai/api/tools#streaming-tool-call-arguments)）。
一旦模型完成其工具调用，又一个块将它们作为完整的 `ToolCallPart` 携带，索引与它们的增量相同，只有这些由 `getToolCalls()` 返回。

## 结构化输出 {#structured-outputs}

OpenAI 提供自定义的[结构化输出](https://platform.openai.com/docs/guides/structured-outputs) API，确保您的模型生成严格符合您提供的 `JSON Schema` 的响应。
除了现有的 Spring AI 模型无关的[结构化输出](/spring/spring-ai/api/structured-output)之外，这些 API 提供增强的控制和精度。

::: info 注意
目前，OpenAI 支持 [JSON Schema 语言的子集](https://platform.openai.com/docs/guides/structured-outputs/supported-schemas)格式。
:::

### 配置 {#configuration}

Spring AI 允许您通过使用 `OpenAiChatOptions` 构建器以编程方式或通过应用程序属性配置响应格式。

#### 使用 Chat Options 构建器 {#using-the-chat-options-builder}

您可以使用 `OpenAiChatOptions` 构建器以编程方式设置响应格式，如下所示：

```java
String jsonSchema = """
        {
            "type": "object",
            "properties": {
                "steps": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "explanation": { "type": "string" },
                            "output": { "type": "string" }
                        },
                        "required": ["explanation", "output"],
                        "additionalProperties": false
                    }
                },
                "final_answer": { "type": "string" }
            },
            "required": ["steps", "final_answer"],
            "additionalProperties": false
        }
        """;

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OpenAiChatOptions.builder()
            .model(ChatModel.GPT_4_O_MINI)
            .responseFormat(new ResponseFormat(ResponseFormat.Type.JSON_SCHEMA, this.jsonSchema))
            .build());

ChatResponse response = this.openAiChatModel.call(this.prompt);
```

::: info 注意
请遵守 OpenAI [JSON Schema 语言的子集](https://platform.openai.com/docs/guides/structured-outputs/supported-schemas)格式。
:::

#### 与 BeanOutputConverter 工具集成 {#integrating-with-beanoutputconverter-utilities}

您可以利用现有的 [BeanOutputConverter](/spring/spring-ai/api/structured-output/converters#_bean_output_converter) 工具从您的领域对象自动生成 JSON Schema，然后将结构化响应转换为特定领域的实例：

::: code-group
```java [Java]
record MathReasoning(
    @JsonProperty(required = true, value = "steps") Steps steps,
    @JsonProperty(required = true, value = "final_answer") String finalAnswer) {

    record Steps(
        @JsonProperty(required = true, value = "items") Items[] items) {

        record Items(
            @JsonProperty(required = true, value = "explanation") String explanation,
            @JsonProperty(required = true, value = "output") String output) {
        }
    }
}

var outputConverter = new BeanOutputConverter<>(MathReasoning.class);

var jsonSchema = this.outputConverter.getJsonSchema();

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OpenAiChatOptions.builder()
            .model(ChatModel.GPT_4_O_MINI)
            .responseFormat(new ResponseFormat(ResponseFormat.Type.JSON_SCHEMA, this.jsonSchema))
            .build());

ChatResponse response = this.openAiChatModel.call(this.prompt);
String content = this.response.getResult().getOutput().getText();

MathReasoning mathReasoning = this.outputConverter.convert(this.content);
```

```kotlin [Kotlin]
data class MathReasoning(
	val steps: Steps,
	@get:JsonProperty(value = "final_answer") val finalAnswer: String) {

	data class Steps(val items: Array<Items>) {

		data class Items(
			val explanation: String,
			val output: String)
	}
}

val outputConverter = BeanOutputConverter(MathReasoning::class.java)

val jsonSchema = outputConverter.jsonSchema;

val prompt = Prompt("how can I solve 8x + 7 = -23",
	OpenAiChatOptions.builder()
		.model(ChatModel.GPT_4_O_MINI)
		.responseFormat(ResponseFormat(ResponseFormat.Type.JSON_SCHEMA, jsonSchema))
		.build())

val response = openAiChatModel.call(prompt)
val content = response.getResult().getOutput().getText()

val mathReasoning = outputConverter.convert(content)
```
:::

::: info 注意
虽然这对于 JSON Schema 是可选的，但 OpenAI [要求](https://platform.openai.com/docs/guides/structured-outputs/all-fields-must-be-required#all-fields-must-be-required)结构化响应的必填字段才能正常工作。Kotlin 反射用于根据类型的可空性和参数的默认值推断哪些属性是必需的，因此在大多数情况下不需要 `@get:JsonProperty(required = true)`。`@get:JsonProperty(value = "custom_name")` 可用于自定义属性名称。确保使用此 `@get:` 语法在相关 getter 上生成注解，请参阅[相关文档](https://kotlinlang.org/docs/annotations.html#annotation-use-site-targets)。
:::

#### 通过应用程序属性配置 {#configuring-via-application-properties}

或者，当使用 OpenAI 自动配置时，您可以通过以下应用程序属性配置所需的响应格式：

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-4o-mini

spring.ai.openai.chat.response-format.type=JSON_SCHEMA
spring.ai.openai.chat.response-format.name=MySchemaName
spring.ai.openai.chat.response-format.schema={"type":"object","properties":{"steps":{"type":"array","items":{"type":"object","properties":{"explanation":{"type":"string"},"output":{"type":"string"}},"required":["explanation","output"],"additionalProperties":false}},"final_answer":{"type":"string"}},"required":["steps","final_answer"],"additionalProperties":false}
spring.ai.openai.chat.response-format.strict=true
```

## 示例控制器 {#sample-controller}

[创建](https://start.spring.io/) 一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-openai` 添加到您的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加一个 `application.properties` 文件，以启用和配置 OpenAi Chat 模型：

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.chat.model=gpt-4o
spring.ai.openai.chat.temperature=0.7
```

::: tip 提示
将 `api-key` 替换为您的 OpenAI 凭据。
:::

这将创建一个 `OpenAiChatModel` 实现，您可以将其注入到您的类中。
这是一个简单的 `@RestController` 类示例，它使用 Chat 模型进行文本生成。

```java
@RestController
public class ChatController {

    private final OpenAiChatModel chatModel;

    @Autowired
    public ChatController(OpenAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map<String,String> generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```

## 手动配置 {#manual-configuration}

[OpenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatModel.java) 实现了 `ChatModel` 和 `StreamingChatModel`，并使用[低级 API](#low-level-api) 连接到 OpenAI 服务。

将 `spring-ai-openai` 依赖添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件。
:::

接下来，创建一个 `OpenAiChatModel` 并使用它进行文本生成：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .model("gpt-4o-mini")
        .temperature(0.4)
        .maxTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// Or with streaming responses
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OpenAiChatOptions` 提供 Chat 请求的配置信息。
`OpenAiChatOptions.Builder` 是 Chat 配置的流畅选项构建器。

## API 密钥管理 {#api-key-management}

Spring AI 通过 `ApiKey` 接口及其实现提供灵活的 API 密钥管理。默认实现 `SimpleApiKey` 适用于大多数用例，但您也可以为更复杂的场景创建自定义实现。

### 默认配置 {#default-configuration}

默认情况下，Spring Boot 自动配置将使用 `spring.ai.openai.api-key` 属性创建一个 API 密钥 Bean：

```properties
spring.ai.openai.api-key=your-api-key-here
```

### 自定义 API 密钥配置 {#custom-api-key-configuration}

您可以使用构建器模式创建带有自己的 `ApiKey` 实现的自定义 `OpenAiChatModel` 实例：

```java
ApiKey customApiKey = new ApiKey() {
    @Override
    public String getValue() {
        // Custom logic to retrieve API key
        return "your-api-key-here";
    }
};

// Create a chat model with the custom API key
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .apiKey(customApiKey.getValue())
        .build())
    .build();
// Build the ChatClient using the custom chat model
ChatClient openAiChatClient = ChatClient.builder(chatModel).build();
```

这在以下情况下很有用：

- 从安全密钥存储中检索 API 密钥
- 动态轮换 API 密钥
- 实现自定义 API 密钥选择逻辑

## 可观测性 {#observability}

Spring AI 在每次 OpenAI 调用的两个层次发出 Micrometer 观测：

- **Chat 模型层。** `gen_ai.client.operation` 观测包装每次对 `OpenAiChatModel.call(...)` 或 `.stream(...)` 的调用，携带请求参数、响应元数据和 Token 使用情况。请参阅[可观测性参考](/spring/spring-ai/observability/)了解完整的标签和指标集。
- **HTTP 层。** `okhttp.requests` 观测包装每次到 OpenAI API 的 HTTP 尝试，携带 HTTP 方法、URI、状态码和异常标签。每个请求还在线路上传播 `traceparent` 到任何下游服务（AI 网关、兼容 OpenAI 的推理服务器、代理）。

在带有 `spring-boot-starter-actuator` 和追踪桥接器（`micrometer-tracing-bridge-otel` 或 `micrometer-tracing-bridge-brave`）的 Spring Boot 应用程序中，两个层次都会自动连接 - 无需选择加入。
对于非 Boot 应用程序，将 `ObservationRegistry` 传递给 `OpenAiChatModel.builder()`：

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .build();
```

### 连接池指标（选择加入） {#connection-pool-metrics-opt-in}

Spring AI 还可以将 OkHttp 连接池计量器（`okhttp.pool.connection.count`，带有 `state=active|idle` 和 `client.kind=sync|async`）绑定到应用程序的 `MeterRegistry`。
这些是次要遥测 - 对容量调优有用，但对追踪或每请求延迟不是必需的 - 因此默认禁用。

要在 Spring Boot 应用程序中启用它们：

```properties
spring.ai.openai.chat.connection-pool-metrics-enabled=true
```

对于非 Boot 应用程序，直接将 `MeterRegistry` 传递给构建器；只要提供了注册表，计量器就会绑定：

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .observationRegistry(observationRegistry)
    .meterRegistry(meterRegistry)
    .build();
```

### HTTP 调度器执行器（高级） {#http-dispatcher-executor-advanced}

默认情况下，Spring AI 管理 OkHttp 调度器的执行器 - 一个无限制的平台线程池，复制 SDK 的默认行为。
对于高 HTTP 并发的工作负载，或者要利用 Java 21+ 虚拟线程，您可以提供自己的 `ExecutorService`：

```java
OpenAiChatModel chatModel = OpenAiChatModel.builder()
    .options(...)
    .dispatcherExecutor(Executors.newVirtualThreadPerTaskExecutor())
    .build();
```

同一个执行器支持同步和异步（流式）客户端。
当您提供自己的执行器时，您拥有其生命周期 - Spring AI 永远不会对其调用 `shutdown()`。
当省略时，内部执行器会自动创建和清理。

::: warning 警告
**流式 HTTP 观测不在 Chat 模型观测下嵌套**

对于同步调用，`okhttp.requests` span 正确嵌套在 `gen_ai.client.operation` span 下 - 完整的追踪树按预期形成。

对于流式调用，`okhttp.requests` span 被触发并记录在注册表中，计时器记录在 `MeterRegistry` 中，`traceparent` 仍然在出站请求上传播 - 但该 span **不**嵌套在 Chat 模型 span 下。
这是因为 OpenAI SDK 的异步流式实现在调用 Spring AI 的 HTTP 客户端之前跳转到 `ForkJoinPool.commonPool()`，在该边界处丢弃了调用线程的观测上下文。
Spring AI 无法从其 HTTP 客户端包装器内部恢复上下文。

如果您需要在追踪 UI 中将流式 HTTP span 与其父 Chat 模型 span 关联，请按 span 名称 `okhttp.requests` 和主机 `api.openai.com` 过滤，并通过追踪 ID 或时间戳范围连接到相应的 `gen_ai.client.operation` span。
OpenAI Java SDK 上游正在追求流式的内置父链接。
:::

## 自定义 HTTP 客户端 {#customizing-the-http-client}

Spring AI 在底层使用官方 `openai-java` SDK，并使用 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端配置其 HTTP 传输。
您可以通过暴露一个或多个 `OpenAiHttpClientBuilderCustomizer` Bean 来在创建底层 `OkHttpClient` 之前拦截该构建器。
每个自定义器接收每个 OpenAI 模型（Chat、Embedding、图像、音频、审核）使用的相同构建器，因此自定义会统一应用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传播头、自定义日志记录）；
- 交换调度器 `ExecutorService`（例如，将异步 I/O 路由到虚拟线程）；
- 配置构建器公开的代理、SSL、主机名验证或连接池大小。

当存在多个自定义器时，它们按 `@Order` / `Ordered` 顺序应用，在 Spring AI 自己的默认值之后，因此用户代码优先。

通过 `OpenAi*Model.Builder` 手动连接模型时也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 在兼容 OpenAI 的服务器上使用额外参数 {#openai-compatible-servers}

像 vLLM、Ollama 等兼容 OpenAI 的推理服务器通常支持超出 OpenAI 标准 API 定义的附加参数。
例如，这些服务器可能接受官方 OpenAI API 不识别的参数，如 `top_k`、`repetition_penalty` 或其他采样控制。

`extraBody` 选项允许您将任意参数传递给这些服务器。
`extraBody` 中提供的任何键值对都包含在 JSON 请求的顶层，使您能够在使用 Spring AI 的 OpenAI 客户端的同时利用服务器特定的功能。

::: warning 警告
`extraBody` 参数用于兼容 OpenAI 的服务器，而非官方 OpenAI API。
官方 OpenAI API 应用严格验证，如果遇到无法识别的字段，将返回 HTTP 400 错误（`"Unknown parameter: 'extra_body'"`）。

如果您正在与官方 OpenAI API 通信，您**永远不应该**填充 `extraBody` 参数。

另请注意，`extraBody` Map 在序列化期间故意扁平化到 JSON 请求的顶层。因此设置 `extraBody(Map.of("custom_flag", true))` 会在 JSON 负载的根部产生 `{"custom_flag": true}`，与官方 SDK 的行为匹配。
:::

### 通过属性配置 {#configuration-with-properties}

您可以使用 Spring Boot 属性配置额外参数。
`spring.ai.openai.chat.extra-body` 下的每个属性都成为请求中的顶层参数：

```properties
spring.ai.openai.base-url=http://localhost:8000
spring.ai.openai.chat.model=meta-llama/Llama-3-8B-Instruct
spring.ai.openai.chat.temperature=0.7
spring.ai.openai.chat.extra-body.top_k=50
spring.ai.openai.chat.extra-body.repetition_penalty=1.1
```

此配置将产生如下 JSON 请求：

```json
{
  "model": "meta-llama/Llama-3-8B-Instruct",
  "temperature": 0.7,
  "top_k": 50,
  "repetition_penalty": 1.1,
  "messages": [...]
}
```

### 使用构建器进行运行时配置 {#runtime-configuration-with-builder}

您还可以在运行时使用选项构建器指定额外参数：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Tell me a creative story",
        OpenAiChatOptions.builder()
            .model("meta-llama/Llama-3-8B-Instruct")
            .temperature(0.7)
            .extraBody(Map.of(
                "top_k", 50,
                "repetition_penalty", 1.1,
                "frequency_penalty", 0.5
            ))
            .build()
    ));
```

### 示例：vLLM 服务器 {#example-vllm-server}

当使用 Llama 模型运行 vLLM 时，您可能想使用 vLLM 特定的采样参数：

```properties
spring.ai.openai.base-url=http://localhost:8000
spring.ai.openai.chat.model=meta-llama/Llama-3-70B-Instruct
spring.ai.openai.chat.extra-body.top_k=40
spring.ai.openai.chat.extra-body.top_p=0.95
spring.ai.openai.chat.extra-body.repetition_penalty=1.05
spring.ai.openai.chat.extra-body.min_p=0.05
```

请参阅 [vLLM 文档](https://docs.vllm.ai/en/latest/)了解支持的采样参数完整列表。

### 示例：Ollama 服务器 {#example-ollama-server}

当通过兼容 OpenAI 的端点使用 Ollama 时，您可以传递 Ollama 特定的参数：

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .model("llama3.2")
    .extraBody(Map.of(
        "num_predict", 100,
        "top_k", 40,
        "repeat_penalty", 1.1
    ))
    .build();

ChatResponse response = chatModel.call(new Prompt("Generate text", options));
```

请查阅 [Ollama API 文档](https://github.com/ollama/ollama/blob/main/docs/api.md)了解可用参数。

::: info 注意
`extraBody` 参数接受任何 `Map<String, Object>`，允许您传递目标服务器支持的任何参数。
Spring AI 不验证这些参数 - 它们直接传递给服务器。
这种设计为与各种兼容 OpenAI 的实现一起工作提供了最大的灵活性。
:::

### 推理模型的推理内容 {#reasoning-content-from-reasoning-models}

一些支持推理模型的兼容 OpenAI 服务器（如 DeepSeek R1、带推理解析器的 vLLM）在其 API 响应中通过 `reasoning_content` 字段暴露模型的内部思维链。
此字段包含模型用于得出最终答案的逐步推理过程。

Spring AI 将此字段映射到 `AssistantMessage` 的 `ReasoningPart`，可通过 `getReasoning()` 获取。
相同的文本也写入 `AssistantMessage` 元数据的 `reasoningContent` 键。
该元数据键已弃用，将在未来版本中移除；新代码应读取部分。

::: warning 警告
**关于 `reasoning_content` 可用性的重要区别：**

- **兼容 OpenAI 的服务器**（DeepSeek、vLLM）：在 Chat Completions API 响应中暴露 `reasoning_content` ✅
- **官方 OpenAI 模型**（GPT-5、o1、o3）：在 Chat Completions API 响应中**不**暴露推理文本 ❌

官方 OpenAI 推理模型在使用 Chat Completions API 时隐藏思维链内容。
它们仅在使用统计中暴露 `reasoning_tokens` 计数。
要从官方 OpenAI 模型获取推理摘要，请通过 [`OpenAiResponsesChatModel`](/spring/spring-ai/api/chat/openai-responses-chat) 使用 OpenAI 的 Responses API。
该端点也是唯一支持在 GPT-5.4 及更高版本上同时进行推理和工具调用的端点。

**回退行为：** 当服务器未提供 `reasoning_content`（例如官方 OpenAI Chat Completions）时，`getReasoning()` 为空，已弃用的 `reasoningContent` 元数据字段为空字符串。
:::

#### 访问推理内容 {#accessing-reasoning-content}

使用兼容服务器时，您可以从消息部分访问推理内容。

**直接使用 ChatModel：**

```java
// Configure to use DeepSeek R1 or vLLM with a reasoning model
ChatResponse response = chatModel.call(
    new Prompt("Which number is larger: 9.11 or 9.8?")
);

// Get the assistant message
AssistantMessage message = response.getResult().getOutput();

// Access the reasoning content from the parts
for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning.text());
}

// The final answer is in the regular text
System.out.println("\nFinal answer:");
System.out.println(message.getText());
```

**使用 ChatClient：**

```java
ChatClient chatClient = ChatClient.create(chatModel);

String result = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse()
    .getResult()
    .getOutput()
    .getText();

// To access reasoning content with ChatClient, retrieve the full response
ChatResponse response = chatClient.prompt()
    .user("Which number is larger: 9.11 or 9.8?")
    .call()
    .chatResponse();

AssistantMessage message = response.getResult().getOutput();
List<ReasoningPart> reasoning = message.getReasoning();
```

当助手消息是后续请求历史的一部分时，其推理部分作为 `reasoning_content` 发送回去，这是 DeepSeek 在思考模式下对助手工具调用消息的要求。

#### 流式推理内容 {#streaming-reasoning-content}

在流式传输时，每个块将其推理增量作为部分 `ReasoningPart` 携带，将其文本增量作为部分 `TextPart` 携带，因此您可以在它们到达时追加它们：

```java
Flux<ChatResponse> responseFlux = chatModel.stream(
    new Prompt("Solve this logic puzzle...")
);

StringBuilder reasoning = new StringBuilder();
StringBuilder answer = new StringBuilder();

responseFlux.subscribe(chunk -> {
    AssistantMessage message = chunk.getResult().getOutput();

    // Accumulate the reasoning deltas
    for (ReasoningPart part : message.getReasoning()) {
        reasoning.append(part.text());
    }

    // Accumulate the final answer
    answer.append(message.getText());
});
```

由 `ChatClient` 或 `MessageAggregator` 生成的聚合响应包含完整的 `ReasoningPart` 后跟完整的 `TextPart`。

::: info 注意
流式块的已弃用 `reasoningContent` 元数据键保存的是到目前为止累积的推理，而不是增量，因此不能追加。
它保留一个版本，以便后设置优先的元数据聚合仍然产生完整文本。
:::

#### 示例：DeepSeek R1 {#example-deepseek-r1}

DeepSeek R1 是一个暴露其内部推理过程的推理模型：

```properties
spring.ai.openai.api-key=${DEEPSEEK_API_KEY}
spring.ai.openai.base-url=https://api.deepseek.com
spring.ai.openai.chat.model=deepseek-reasoner
```

当您向 DeepSeek R1 发出请求时，响应将包含推理内容（模型的思考过程）和最终答案。

请参阅 [DeepSeek API 文档](https://api-docs.deepseek.com/guides/reasoning_model)了解有关推理模型的更多详情。

#### 示例：带推理解析器的 vLLM {#example-vllm-with-reasoning-parser}

当配置了推理解析器时，vLLM 支持推理模型：

```bash
vllm serve deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B \
    --enable-reasoning \
    --reasoning-parser deepseek_r1
```

```properties
spring.ai.openai.base-url=http://localhost:8000
spring.ai.openai.chat.model=deepseek-ai/DeepSeek-R1-Distill-Qwen-1.5B
```

请查阅 [vLLM 推理输出文档](https://docs.vllm.ai/en/latest/features/reasoning_outputs.html)了解支持的推理模型和解析器。

::: info 注意
`reasoning_content` 的可用性完全取决于您使用的推理服务器。
并非所有兼容 OpenAI 的服务器都会暴露推理内容，即使使用具有推理能力的模型也是如此。
请始终参考您服务器的 API 文档以了解响应中可用的字段。
:::

#### 在多轮对话中重放推理内容 {#replay-reasoning-content}

当携带推理的助手消息包含在后续请求中时，Spring AI 将该推理重放为下一个请求的 `reasoning_content` 属性（参见 [message-parts](#message-parts) 了解哪些推理部分会被重放）。
一些兼容 OpenAI 的推理端点 - 如 DeepSeek 的思考模式 - 需要此属性，如果缺少会返回 HTTP 400。
其他端点，如 Groq，则完全拒绝此属性。

您可以使用 `spring.ai.openai.chat.replay-reasoning-content`（或 `OpenAiChatOptions.replayReasoningContent`）控制此行为。
当未设置（默认）时，只要存在就会重放内容。
设置为 `false` 以禁止重放：

```properties
# Disable reasoning content replay (e.g. for Groq)
spring.ai.openai.chat.replay-reasoning-content=false
```

或通过选项按请求设置：

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .replayReasoningContent(false)
    .build();

ChatResponse response = chatModel.call(new Prompt(messages, options));
```

### 兼容 OpenAI 提供者的工具调用附加属性 {#tool-call-additional-properties}

一些兼容 OpenAI 的提供者在其响应中的工具调用对象上附加额外字段。
一个常见的例子是 Google Gemini 的兼容 OpenAI 端点，它返回多轮工具调用所需的 `thought_signature` 字段：

```json
{
  "tool_calls": [
    {
      "id": "call_1",
      "type": "function",
      "function": { "name": "get_weather", "arguments": "{\"location\":\"Seoul\"}" },
      "extra_content": { "google": { "thought_signature": "..." } }
    }
  ]
}
```

如果后续请求中没有这些提供者特定的字段，某些模型会拒绝工具调用历史。

Spring AI 自动捕获提供者响应中工具调用对象上存在的任何额外字段，并在助手消息包含在后续请求中时逐字重放它们。
无需配置 - 该行为对阻塞和流式流程都是透明的。

额外字段以 JSON 对象字符串形式存储在相应 `ToolCallPart` 的 `OpaquePayload` 中，提供者为 `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`，类型为 `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES`，因此它们与消息部分一起保留：

```java
AssistantMessage message = response.getResult().getOutput();
for (MessagePart part : message.getParts()) {
    if (part instanceof ToolCallPart toolCallPart && toolCallPart.payload() != null
            && OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER.equals(toolCallPart.payload().provider())) {
        String extraFields = toolCallPart.payload().data(); // {"extra_content":{"google":{...}}}
    }
}
```

在一个版本中，它们也被写入 `openai.tool_calls.additional_properties` 消息元数据键，这是一个从工具调用 id 到相同 JSON 字符串的映射。
该键已弃用：在重放时首先使用部分负载，只有当工具调用部分没有该负载时才读取元数据映射，例如从早期版本写入的 Chat 记忆恢复的部分。

::: info 注意
这仅适用于工具调用对象本身的额外字段。
嵌套 `function` 对象内的额外字段不会保留。
:::
