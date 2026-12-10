# Google GenAI Chat

[Google GenAI API](https://ai.google.dev/gemini-api/docs) 允许开发者通过 Gemini Developer API 或 Vertex AI 使用 Google 的 Gemini 模型构建生成式 AI 应用程序。
Google GenAI API 支持多模态提示作为输入，并输出文本或代码。
多模态模型能够处理来自多种模态的信息，包括图像、视频和文本。例如，您可以向模型发送一张饼干盘的照片，并要求它为您提供这些饼干的配方。

Gemini 是由 Google DeepMind 开发的一系列生成式 AI 模型，专为多模态用例设计。Gemini API 让您可以访问[各种模型](https://ai.google.dev/gemini-api/docs/models)，如 Gemini Flash-Lite、Gemini Flash 或 Gemini Pro。

此实现提供两种认证模式：

- **Gemini Developer API**：使用 API 密钥进行快速原型开发和开发
- **Vertex AI**：使用 Google Cloud 凭证进行具有企业功能的生产部署

[Gemini API 参考](https://ai.google.dev/api)

## 前提条件 {#prerequisites}

选择以下认证方法之一：

### 选项 1：Gemini Developer API（API 密钥） {#option-1-gemini-developer-api-api-key}

- 从 [Google AI Studio](https://aistudio.google.com/app/apikey) 获取 API 密钥
- 将 API 密钥设置为环境变量或在应用程序属性中设置

### 选项 2：Vertex AI（Google Cloud） {#option-2-vertex-ai-google-cloud}

- 安装适合您操作系统的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 通过运行以下命令进行认证。
  将 `PROJECT_ID` 替换为您的 Google Cloud 项目 ID，将 `ACCOUNT` 替换为您的 Google Cloud 用户名。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称已有重大变更。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 Google GenAI Chat 客户端提供 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai'
}
```
:::

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

### Chat 属性 {#chat-properties}

::: info 注意
Chat 自动配置的启用和禁用现在通过前缀为 `spring.ai.model.chat` 的顶级属性进行配置。

要启用，spring.ai.model.chat=google-genai（默认启用）

要禁用，spring.ai.model.chat=none（或任何不匹配 google-genai 的值）

此更改是为了允许配置多个模型。
:::

#### 连接属性 {#connection-properties}

前缀 `spring.ai.google.genai` 用作让您连接到 Google GenAI 的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.chat | 启用 Chat Model 客户端 | google-genai |
| spring.ai.google.genai.api-key | Gemini Developer API 的 API 密钥。提供时，客户端使用 Gemini Developer API 而不是 Vertex AI。 | \- |
| spring.ai.google.genai.project-id | Google Cloud Platform 项目 ID（Vertex AI 模式必需） | \- |
| spring.ai.google.genai.location | Google Cloud 区域（Vertex AI 模式必需） | \- |
| spring.ai.google.genai.credentials-uri | Google Cloud 凭证的 URI。提供时，它用于创建用于认证的 `GoogleCredentials` 实例。 | \- |

#### Chat Model 属性 {#chat-model-properties}

前缀 `spring.ai.google.genai.chat` 是让您配置 Google GenAI Chat 的 chat model 实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.google.genai.chat.model | 支持使用的 [Google GenAI Chat 模型](https://ai.google.dev/gemini-api/docs/models)，包括 `gemini-2.5-flash`、`gemini-2.5-flash-lite`、`gemini-2.5-pro`、`gemini-3.1-pro-preview`、`gemini-3.1-flash-lite` 和 `gemini-3.5-flash`。 | gemini-2.5-flash |
| spring.ai.google.genai.chat.response-mime-type | 生成的候选文本的输出响应 MIME 类型。 | `text/plain`：（默认）文本输出或 `application/json`：JSON 响应。 |
| spring.ai.google.genai.chat.google-search-retrieval | 使用 Google 搜索 Grounding 功能 | `true` 或 `false`，默认 `false`。 |
| spring.ai.google.genai.chat.include-server-side-tool-invocations | 当为 true 时，API 响应在响应元数据中包含服务器端工具调用和响应（例如 Google Search 调用），允许观察服务器的工具使用情况。仅支持 Gemini Developer API（MLDev），不支持 Vertex AI。参见[服务器端工具调用](#server-side-tool-invocations)。 | `false` |
| spring.ai.google.genai.chat.temperature | 控制输出的随机性。值的范围可以在 [0.0,1.0] 之间，包含边界。接近 1.0 的值将产生更多样化的响应，而接近 0.0 的值通常会产生较少意外的响应。 | \- |
| spring.ai.google.genai.chat.top-k | 采样时考虑的最大 Token 数。生成模型使用组合的 Top-k 和 nucleus 采样。Top-k 采样考虑 topK 个最可能的 Token 集合。 | \- |
| spring.ai.google.genai.chat.top-p | 采样时考虑的 Token 的最大累积概率。生成模型使用组合的 Top-k 和 nucleus 采样。Nucleus 采样考虑概率总和至少为 topP 的最小 Token 集合。 | \- |
| spring.ai.google.genai.chat.candidate-count | 要返回的生成响应消息数量。此值必须在 [1, 8] 之间，包含边界。默认为 1。 | 1 |
| spring.ai.google.genai.chat.max-output-tokens | 要生成的最大 Token 数。 | \- |
| spring.ai.google.genai.chat.frequency-penalty | 用于减少重复的频率惩罚。 | \- |
| spring.ai.google.genai.chat.presence-penalty | 用于减少重复的存在惩罚。 | \- |
| spring.ai.google.genai.chat.thinking-budget | 思考过程的思考预算。参见[思考配置](#thinking-config)。 | \- |
| spring.ai.google.genai.chat.thinking-level | 模型应生成的思考 Token 级别。有效值：`LOW`、`HIGH`、`THINKING_LEVEL_UNSPECIFIED`。参见[思考配置](#thinking-config)。 | \- |
| spring.ai.google.genai.chat.include-thoughts | 为函数调用启用思考签名。对于 Gemini 3 Pro **必需**，以避免工具调用循环期间的验证错误。参见[思考签名](#thought-signatures)。 | false |
| spring.ai.google.genai.chat.tool-callbacks | 要向 ChatModel 注册的 Tool Callbacks。 | \- |
| spring.ai.google.genai.chat.safety-settings | 用于控制安全过滤器的安全设置列表，如 [Google GenAI 安全设置](https://ai.google.dev/gemini-api/docs/safety-settings)所定义。每个安全设置可以有方法、阈值和类别。 | \- |
| spring.ai.google.genai.chat.cached-content-name | 用于此请求的缓存内容名称。当与 `use-cached-content=true` 一起设置时，将使用缓存内容作为上下文。参见[缓存内容](#cached-content)。 | \- |
| spring.ai.google.genai.chat.use-cached-content | 是否在可用时使用缓存内容。当为 true 且设置了 `cached-content-name` 时，系统将使用缓存内容。 | false |
| spring.ai.google.genai.chat.auto-cache-threshold | 自动缓存超过此 Token 阈值的提示。设置后，大于此值的提示将自动缓存以供重用。设置为 null 以禁用自动缓存。 | \- |
| spring.ai.google.genai.chat.auto-cache-ttl | 自动缓存内容的生存时间（Duration），采用 ISO-8601 格式（例如 `PT1H` 表示 1 小时）。在启用自动缓存时使用。 | PT1H |
| spring.ai.google.genai.chat.enable-cached-content | 启用 `GoogleGenAiCachedContentService` bean 以管理缓存内容。 | true |
| spring.ai.google.genai.chat.service-tier | 用于请求的服务层级。有效值：`STANDARD`、`PRIORITY`、`FLEX`。 | \- |
| spring.ai.google.genai.chat.tool-choice.mode | 控制提供工具时模型如何选择函数。有效值：`AUTO`（模型决定）、`ANY`（始终调用函数）、`VALIDATED`（函数调用或自然语言）、`NONE`（无函数调用）。参见[工具选择](#tool-choice)。 | \- |
| spring.ai.google.genai.chat.tool-choice.allowed-function-names | 模型可以调用的函数名称的逗号分隔列表。仅在 `tool-choice.mode` 为 `ANY` 或 `VALIDATED` 时应用；对于其他模式忽略。 | \- |

::: tip 提示
所有以 `spring.ai.google.genai.chat` 为前缀的属性都可以在运行时通过向 `Prompt` 调用添加请求特定的 [chat-options](#chat-options) 来覆盖。
:::

## 运行时选项 {#chat-options}

[GoogleGenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai/src/main/java/org/springframework/ai/google/genai/GoogleGenAiChatOptions.java) 提供模型配置，如 temperature、topK 等。

在启动时，可以使用 `GoogleGenAiChatModel(client, options)` 构造函数或 `spring.ai.google.genai.chat.*` 属性配置默认选项。

在运行时，您可以通过向 `Prompt` 调用添加新的、请求特定的选项来覆盖默认选项。
例如，要覆盖特定请求的默认 temperature：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        GoogleGenAiChatOptions.builder()
            .temperature(0.4)
        .build()
    ));
```

::: tip 提示
除了模型特定的 `GoogleGenAiChatOptions`，您还可以使用可移植的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例，使用 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建。
:::

## 工具调用 {#tool-calling}

`GoogleGenAiChatModel` 支持工具调用。模型可以请求工具执行，但不会自己运行工具 — Spring AI 处理执行。

对于大多数应用程序，使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient` — 参见[工具调用](/spring/spring-ai/api/tools)。对于您自己驱动循环的低级控制，参见 [ChatModel 工具调用](/spring/spring-ai/api/tools/chatmodel-tool-calling)。

参见下面的[服务器端工具调用](/spring/spring-ai/api/chat/google-genai-chat#server-side-tool-invocations)了解 Google 的内置工具（Search、Maps、URL Context）以及如何将它们与客户端函数调用结合使用。

### 工具选择 {#tool-choice}

`GoogleGenAiChatOptions.ToolChoice` 配置提供工具时模型如何选择函数。
它映射到 Google GenAI 的 [FunctionCallingConfig](https://ai.google.dev/api/generate-content#v1beta.FunctionCallingConfig)。

| 模式 | 行为 |
| --- | --- |
| `AUTO` | 模型决定是调用函数还是返回自然语言响应（默认行为）。 |
| `ANY` | 模型始终预测函数调用。当设置 `allowedFunctionNames` 时，调用限于这些函数。 |
| `VALIDATED` | 模型可以调用函数或返回自然语言响应。当设置 `allowedFunctionNames` 时，调用限于这些函数。 |
| `NONE` | 模型不调用任何函数，返回自然语言响应。 |

::: info 注意
`allowedFunctionNames` 仅在模式为 `ANY` 或 `VALIDATED` 时应用，对于 `AUTO` 和 `NONE` 会被静默忽略。
:::

#### 程序化配置 {#programmatic-configuration}

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What is the weather in Paris?",
        GoogleGenAiChatOptions.builder()
            .toolChoice(new GoogleGenAiChatOptions.ToolChoice(
                GoogleGenAiChatOptions.ToolChoice.Mode.ANY,
                List.of("get_weather")))
            .build()
    ));
```

要应用模式而不限制特定函数：

```java
GoogleGenAiChatOptions.builder()
    .toolChoice(new GoogleGenAiChatOptions.ToolChoice(
        GoogleGenAiChatOptions.ToolChoice.Mode.NONE, null))
    .build();
```

#### 基于属性的配置 {#property-based-configuration}

```application.properties
# 强制模型始终调用函数
spring.ai.google.genai.chat.tool-choice.mode=ANY

# 可选地限制特定函数（仅在模式为 ANY 或 VALIDATED 时应用）
spring.ai.google.genai.chat.tool-choice.allowed-function-names=get_weather,get_forecast
```

或在 YAML 中：

```yaml
spring:
  ai:
    google:
      genai:
        chat:
          tool-choice:
            mode: ANY
            allowed-function-names:
              - get_weather
              - get_forecast
```

## 服务器端工具调用 {#server-side-tool-invocations}

当通过 `googleSearchRetrieval(true)` 启用 Google Search 或其他服务器端工具时，模型在服务器上执行这些工具。默认情况下，这些调用对客户端不可见 — 您只看到最终的文本响应。设置 `includeServerSideToolInvocations(true)` 使 API 在响应内容中包含服务器的工具调用和响应，允许您观察模型搜索了什么以及收到了什么结果。

::: warning 警告
此功能仅支持 **Gemini Developer API**（MLDev / API 密钥认证）。**不支持** Vertex AI。
:::

### 配置 {#configuration}

通过应用程序属性启用：

```application.properties
spring.ai.google.genai.chat.google-search-retrieval=true
spring.ai.google.genai.chat.include-server-side-tool-invocations=true
```

或在运行时程序化地：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What are the latest developments in quantum computing?",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.0-flash")
            .googleSearchRetrieval(true)
            .includeServerSideToolInvocations(true)
            .build()
    ));
```

### 访问服务器端工具调用元数据 {#accessing-server-side-tool-invocation-metadata}

启用后，服务器端工具调用可在响应消息元数据中的 `serverSideToolInvocations` 键下获取：

```java
ChatResponse response = chatModel.call(prompt);

Map<String, Object> metadata = response.getResult().getOutput().getMetadata();

@SuppressWarnings("unchecked")
List<Map<String, Object>> invocations =
    (List<Map<String, Object>>) metadata.get("serverSideToolInvocations");

if (invocations != null) {
    for (Map<String, Object> invocation : invocations) {
        String type = (String) invocation.get("type");       // "toolCall" 或 "toolResponse"
        String id = (String) invocation.get("id");            // 唯一调用 ID
        String toolType = (String) invocation.get("toolType"); // 例如 "GOOGLE_SEARCH_WEB"

        if ("toolCall".equals(type)) {
            Map<String, Object> args = (Map<String, Object>) invocation.get("args");
            // 检查模型搜索了什么
        } else if ("toolResponse".equals(type)) {
            Map<String, Object> responseData = (Map<String, Object>) invocation.get("response");
            // 检查模型收到了什么搜索结果
        }
    }
}
```

列表中的每个条目包含：

| 字段 | 描述 |
| --- | --- |
| `type` | `"toolCall"`（模型的调用请求）或 `"toolResponse"`（服务器的结果） |
| `id` | 将 `toolCall` 链接到其对应 `toolResponse` 的唯一标识符 |
| `toolType` | 服务器端工具的类型（例如 `GOOGLE_SEARCH_WEB`、`GOOGLE_SEARCH_IMAGE`、`URL_CONTEXT`、`GOOGLE_MAPS`） |
| `args` | （仅 toolCall）传递给工具的参数 |
| `response` | （仅 toolResponse）工具返回的结果 |

### 与客户端工具调用结合 {#combined-with-client-side-tool-calling}

服务器端工具调用与客户端工具调用协同工作。您可以在同一请求中同时启用 Google Search（服务器端）和自定义工具（客户端）：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What's the weather in San Francisco? Also search for the latest news about the city.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.0-flash")
            .googleSearchRetrieval(true)
            .includeServerSideToolInvocations(true)
            .toolCallbacks(List.of(
                FunctionToolCallback.builder("get_current_weather", new WeatherService())
                    .description("Get the current weather in a given location")
                    .inputType(WeatherRequest.class)
                    .build()))
            .build()
    ));

// 响应包含：
// - 来自客户端函数调用的天气数据（本地执行）
// - 在元数据中可见的 Google Search 调用（服务器端执行）
```

::: info 注意
服务器端工具调用仅供观察 — 客户端不执行它们。它们在元数据中与客户端函数调用分开呈现，以避免干扰工具执行循环。
:::

服务器端工具调用和响应部分也按顺序保留在消息部分中，作为 provider 为 `google`、kind 为 `toolCall` 或 `toolResponse` 的 `UnknownPart`，以原始 JSON 形式持有 Gemini 部分。
它们永远不是工具调用，因此 `ToolCallingAdvisor` 不会尝试执行它们。
当助手消息被发送回 Gemini 时，例如在工具调用循环的下一轮中，它们连同思考签名一起原样重放。

## 思考配置 {#thinking-config}

Gemini 模型支持"思考"能力，允许模型在生成响应之前进行更深入的推理。这通过 `ThinkingConfig` 控制，包括三个相关选项：`thinkingBudget`、`thinkingLevel` 和 `includeThoughts`。

### 思考级别 {#thinking-level}

`thinkingLevel` 选项控制模型生成的推理 Token 的深度。这适用于支持思考的模型（例如 Gemini 3 Pro Preview）。

| 值 | 描述 |
| --- | --- |
| `THINKING_LEVEL_UNSPECIFIED` | 模型使用其默认行为。 |
| `MINIMAL` | 匹配大多数查询的"无思考"设置。最小化延迟。 |
| `LOW` | 低思考。最少的推理 Token。 |
| `MEDIUM` | 大多数任务的平衡思考。 |
| `HIGH` | 广泛思考。用于需要深入分析和逐步推理的复杂问题。 |

#### 通过属性配置 {#configuration-via-properties}

```application.properties
spring.ai.google.genai.chat.model=gemini-3.1-pro-preview
spring.ai.google.genai.chat.thinking-level=HIGH
```

#### 程序化配置 {#programmatic-configuration-2}

```java
import org.springframework.ai.google.genai.common.GoogleGenAiThinkingLevel;

ChatResponse response = chatModel.call(
    new Prompt(
        "Explain the theory of relativity in simple terms.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .thinkingLevel(GoogleGenAiThinkingLevel.HIGH)
            .build()
    ));
```

### 思考预算 {#thinking-budget}

`thinkingBudget` 选项为思考过程设置 Token 预算：

- **正值**：思考的最大 Token 数（例如 `8192`）
- **零（`0`）**：完全禁用思考
- **未设置**：模型根据查询复杂性自动决定

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex math problem step by step.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.5-pro")
            .thinkingBudget(8192)
            .build()
    ));
```

### 选项兼容性 {#option-compatibility}

::: warning 警告
**`thinkingLevel` 和 `thinkingBudget` 是互斥的。** 您不能在同一请求中同时使用两者 - 这样做会导致 API 错误。

- 对于 **Gemini 3.x** 模型使用 `thinkingLevel`。Gemini 3 Pro 仅支持 `LOW` 和 `HIGH`；Gemini 3 Flash 模型支持所有级别（`MINIMAL`、`LOW`、`MEDIUM`、`HIGH`）。
- 对于 **Gemini 2.5** 系列模型使用 `thinkingBudget`（Token 计数）。
:::

您可以将 `includeThoughts` 与 `thinkingLevel` 或 `thinkingBudget` 结合使用（但不能同时使用两者）：

```java
// 对于 Gemini 3.x（例如 Pro）：使用 thinkingLevel + includeThoughts
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this complex scenario.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .thinkingLevel(GoogleGenAiThinkingLevel.HIGH)
            .includeThoughts(true)
            .build()
    ));

// 对于 Gemini 2.5：使用 thinkingBudget + includeThoughts
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this complex scenario.",
        GoogleGenAiChatOptions.builder()
            .model("gemini-2.5-pro")
            .thinkingBudget(8192)
            .includeThoughts(true)
            .build()
    ));
```

### 模型支持 {#model-support}

思考配置选项是特定于模型的：

| 模型 | 模型 ID | thinkingLevel | thinkingBudget | 备注 |
| --- | --- | --- | --- | --- |
| Gemini 3 Pro Preview | `gemini-3.1-pro-preview` | ✅ 仅 `LOW` 和 `HIGH` | ⚠️ 仅向后兼容 | 使用 `thinkingLevel`。无法禁用思考。需要**全球**端点。 |
| Gemini 3.5 Flash | `gemini-3.5-flash` | ✅ 所有级别 | ❌ 不支持 | 使用 `thinkingLevel`，包括 `MINIMAL` 和 `MEDIUM` 的任何级别。 |
| Gemini 3.1 Flash-Lite | `gemini-3.1-flash-lite` | ✅ 所有级别 | ❌ 不支持 | 使用 `thinkingLevel`，包括 `MINIMAL` 和 `MEDIUM` 的任何级别。 |
| Gemini 2.5 Pro | `gemini-2.5-pro` | ❌ 不支持 | ✅ 支持 | 使用 `thinkingBudget`。设置为 0 禁用，-1 为动态。 |
| Gemini 2.5 Flash | `gemini-2.5-flash` | ❌ 不支持 | ✅ 支持 | 使用 `thinkingBudget`。设置为 0 禁用，-1 为动态。 |
| Gemini 2.5 Flash-Lite | `gemini-2.5-flash-lite` | ❌ 不支持 | ✅ 支持 | 默认禁用思考。设置 `thinkingBudget` 以启用。 |
| Gemini 2.0 Flash | `gemini-2.0-flash-001` | ❌ 不支持 | ❌ 不支持 | 思考不可用。 |

::: warning 警告
- 在不支持的模型（例如 Gemini 2.5 或更早版本）上使用 `thinkingLevel` 将导致 API 错误。
- 在 Gemini 3 Pro 模型上使用 `MINIMAL` 或 `MEDIUM` 将导致 `IllegalArgumentException`。
- Gemini 3 Pro Preview 仅在**全球**端点上可用。设置 `spring.ai.google.genai.location=global` 或 `GOOGLE_CLOUD_LOCATION=global`。
- 查看 [Google GenAI 思考文档](https://ai.google.dev/gemini-api/docs/thinking)了解最新的模型能力。
:::

::: info 注意
启用思考功能会增加 Token 使用量和 API 成本。请根据查询的复杂性适当使用。
:::

## 思考签名 {#thought-signatures}

Gemini 3 Pro 引入了思考签名，这是在函数调用期间保留模型推理上下文的不透明字节数组。当启用 `includeThoughts` 时，模型返回的思考签名必须在**同一轮**的工具调用循环中传回。

### 思考签名何时重要 {#when-thought-signatures-matter}

**重要**：思考签名验证仅适用于**当前轮** - 特别是在模型进行函数调用（包括并行和顺序）的工具调用循环期间。API **不会**验证对话历史中先前轮次的思考签名。

根据 [Google 的文档](https://ai.google.dev/gemini-api/docs/thought-signatures)：

- 验证仅对当前轮内的函数调用强制执行
- 先前轮次的签名不需要保留
- 在当前轮的函数调用中缺少签名会导致 Gemini 3 Pro 的 HTTP 400 错误
- 对于并行函数调用，只有第一个 `functionCall` 部分携带签名

对于 Gemini 2.5 Pro 和更早的模型，思考签名是可选的，API 比较宽松。

### 配置 {#configuration-2}

使用配置属性启用思考签名：

```application.properties
spring.ai.google.genai.chat.model=gemini-3.1-pro-preview
spring.ai.google.genai.chat.include-thoughts=true
```

或在运行时程序化地：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Your question here",
        GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .includeThoughts(true)
            .toolCallbacks(callbacks)
            .build()
    ));
```

### 通过 ChatClient 自动处理（推荐） {#automatic-handling-via-chatclient-recommended}

当使用带有 `ToolCallingAdvisor` 的 `ChatClient`（推荐方法）时，Spring AI 自动处理思考签名：

1. **提取**模型响应中的思考签名
2. 在发送函数响应时将它们**附加**到正确的 `functionCall` 部分
3. 在单轮内的函数调用期间正确**传播**（包括并行和顺序）

```java
@Bean
ToolCallback weatherFunction() {
    return FunctionToolCallback.builder("weatherFunction", new WeatherService())
        .description("Get the weather in a location")
        .inputType(WeatherRequest.class)
        .build();
}

// 为带有函数调用的 Gemini 3 Pro 启用 includeThoughts
String response = ChatClient.create(this.chatModel)
        .prompt("What's the weather like in Boston?")
        .options(GoogleGenAiChatOptions.builder()
            .model("gemini-3.1-pro-preview")
            .includeThoughts(true)
            .build())
        .tools(weatherFunction)
        .call()
        .content();
```

### 用户控制的工具执行与思考签名 {#user-controlled-tool-execution-with-thought-signatures}

当使用手动工具执行循环时，您必须通过在对话历史中保留原始 `AssistantMessage` 来保存思考签名。
每个思考签名作为携带它的消息部分的 `OpaquePayload` 传递（参见[消息部分](#message-parts)），Spring AI 在转换消息时将其恢复到确切的 Gemini 部分上。

**手动工具执行与思考签名的要求：**

1. 如果您需要检查签名，请从部分中读取它们：

   ```java
   AssistantMessage assistantMessage = response.getResult().getOutput();
   for (MessagePart part : assistantMessage.getParts()) {
       OpaquePayload payload = part.payload();
       if (payload != null && GoogleGenAiChatModel.GOOGLE_PROVIDER.equals(payload.provider())) {
           // kind 是 GoogleGenAiChatModel.PAYLOAD_THOUGHT_SIGNATURE，
           // data 是 Base64 编码的签名
       }
   }
   ```

2. 在发送函数响应时，在消息历史中包含原始的 `AssistantMessage`，保持其部分完整。
   Spring AI 将自动将思考签名附加到正确的部分。

3. 对于 Gemini 3 Pro，在当前轮次中未能保留思考签名将导致 API 返回 HTTP 400 错误。

::: info 注意
消息元数据仍然将响应的所有签名作为字节数组的 `thoughtSignatures` 列表携带，用于保留消息元数据但不保留消息部分的聊天记忆。
当助手消息的任何部分都不携带 Google payload 时，该列表的签名会按顺序附加到其函数调用上，这就是早期版本编写的消息如何继续重放。
:::

::: warning 警告
只有当前轮的函数调用需要思考签名。当开始新的对话轮次（完成函数调用轮后）时，您不需要保留前一轮的签名。
:::

::: info 注意
启用 `includeThoughts` 会增加 Token 使用量，因为思考过程包含在响应中。这会影响 API 成本，但提供更好的推理透明度。
:::

## 消息部分 {#message-parts}

响应候选是单个 `Generation`，其 `AssistantMessage` 按顺序持有 Gemini 部分作为[消息部分](/spring/spring-ai/api/chatmodel#message-parts)：

| Gemini 部分 | 消息部分 |
| --- | --- |
| 思考文本（`thought: true`） | `ReasoningPart` |
| 文本 | `TextPart` |
| `functionCall` | `ToolCallPart`，以函数调用 id 作为 `ToolCall` id |
| `inlineData` | `MediaPart` |
| 其他任何内容：服务器端 `toolCall` 和 `toolResponse`、`executableCode`、`codeExecutionResult`、`fileData` | provider 为 `google` 的 `UnknownPart`，以原始 JSON 形式持有 Gemini 部分 |

思考签名是携带它的部分的 `OpaquePayload`。
`getText()` 仅返回答案文本，思考摘要可通过 `getReasoning()` 获取：

```java
AssistantMessage message = chatModel.call(prompt).getResult().getOutput();

String answer = message.getText();
List<String> thoughts = message.getReasoning().stream().map(ReasoningPart::text).toList();
```

当消息被发送回 Gemini 时，每个部分都按接收时的原样重放：思考作为思考部分，每个签名在其自己的部分上，未知部分原样。
由其他提供者生成的推理和未知部分会被跳过。

在流式传输时，每个块都携带响应 id，其部分带有合成的内容块索引，以便 `MessageAggregator` 连接连续的文本或思考增量，并保留 Gemini 在部分的最后一个增量上发送的签名。

## 多模态 {#multimodal}

多模态是指模型同时理解和处理来自各种（输入）来源的信息的能力，包括`文本`、`pdf`、`图像`、`音频`和其他数据格式。

### 图像、音频、视频 {#image-audio-video}

Google 的 Gemini AI 模型通过理解和整合文本、代码、音频、图像和视频来支持此功能。
有关更多详细信息，请参阅博客文章 [Introducing Gemini](https://blog.google/technology/ai/google-gemini-ai/#introducing-gemini)。

Spring AI 的 `Message` 接口通过引入 Media 类型来支持多模态 AI 模型。
此类型使用 Spring 的 `org.springframework.util.MimeType` 和 `java.lang.Object` 来存储原始媒体数据，包含消息中媒体附件的数据和信息。

以下是从 [GoogleGenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai/src/test/java/org/springframework/ai/google/genai/GoogleGenAiChatModelIT.java) 提取的简单代码示例，演示了用户文本与图像的组合。

```java
byte[] data = new ClassPathResource("/vertex-test.png").getContentAsByteArray();

var userMessage = UserMessage.builder()
			.text("Explain what do you see o this picture?")
			.media(List.of(new Media(MimeTypeUtils.IMAGE_PNG, data)))
			.build();

ChatResponse response = chatModel.call(new Prompt(List.of(this.userMessage)));
```

`UserMessage` 的部分按顺序发送到 Gemini，因此当消息从部分构建时，文本和媒体可以交错，例如 `UserMessage.builder().part(TextPart.of("Look at ")).part(MediaPart.of(image)).part(TextPart.of("this.")).build()`。
使用 `text(...)` 和 `media(...)` 构建的消息保持先文本后媒体的顺序。

### PDF {#pdf}

Google GenAI 提供对 PDF 输入类型的支持。
使用 `application/pdf` 媒体类型将 PDF 文件附加到消息：

```java
var pdfData = new ClassPathResource("/spring-ai-reference-overview.pdf");

var userMessage = UserMessage.builder()
			.text("You are a very professional document summarization specialist. Please summarize the given document.")
			.media(List.of(new Media(new MimeType("application", "pdf"), pdfData)))
			.build();

var response = this.chatModel.call(new Prompt(List.of(userMessage)));
```

## 缓存内容 {#cached-content}

Google GenAI 的[上下文缓存](https://ai.google.dev/gemini-api/docs/caching)允许您缓存大量内容（如长文档、代码仓库或媒体）并在多个请求中重用。这显著降低了 API 成本并改善了对相同内容的重复查询的响应延迟。

### 优势 {#benefits}

- **成本降低**：缓存的 Token 以比常规输入 Token 低得多的费率计费（通常便宜 75-90%）
- **性能改进**：重用缓存内容减少了大型上下文的处理时间
- **一致性**：相同的缓存上下文确保多个请求间的响应一致性

### 缓存要求 {#cache-requirements}

- 最小缓存大小：32,768 个 Token（大约 25,000 个单词）
- 最大缓存持续时间：默认 1 小时（可通过 TTL 配置）
- 缓存内容必须包含系统指令或对话历史

### 使用缓存内容服务 {#using-cached-content-service}

Spring AI 提供 `GoogleGenAiCachedContentService` 用于程序化缓存管理。使用 Spring Boot 自动配置时，该服务会自动配置。

#### 创建缓存内容 {#creating-cached-content}

```java
@Autowired
private GoogleGenAiCachedContentService cachedContentService;

// 使用大型文档创建缓存内容
String largeDocument = "... your large context here (>32k tokens) ...";

CachedContentRequest request = CachedContentRequest.builder()
    .model("gemini-2.5-flash")
    .contents(List.of(
        Content.builder()
            .role("user")
            .parts(List.of(Part.fromText(largeDocument)))
            .build()
    ))
    .displayName("My Large Document Cache")
    .ttl(Duration.ofHours(1))
    .build();

GoogleGenAiCachedContent cachedContent = cachedContentService.create(request);
String cacheName = cachedContent.getName(); // 保存此值以供重用
```

#### 在 Chat 请求中使用缓存内容 {#using-cached-content-in-chat-requests}

创建缓存内容后，在聊天请求中引用它：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Summarize the key points from the document",
        GoogleGenAiChatOptions.builder()
            .useCachedContent(true)
            .cachedContentName(cacheName) // 使用缓存内容名称
            .build()
    ));
```

或通过配置属性：

```application.properties
spring.ai.google.genai.chat.use-cached-content=true
spring.ai.google.genai.chat.cached-content-name=cachedContent/your-cache-name
```

#### 管理缓存内容 {#managing-cached-content}

`GoogleGenAiCachedContentService` 提供全面的缓存管理：

```java
// 检索缓存内容
GoogleGenAiCachedContent content = cachedContentService.get(cacheName);

// 更新缓存 TTL
CachedContentUpdateRequest updateRequest = CachedContentUpdateRequest.builder()
    .ttl(Duration.ofHours(2))
    .build();
GoogleGenAiCachedContent updated = cachedContentService.update(cacheName, updateRequest);

// 列出所有缓存内容
List<GoogleGenAiCachedContent> allCaches = cachedContentService.listAll();

// 删除缓存内容
boolean deleted = cachedContentService.delete(cacheName);

// 延长缓存 TTL
GoogleGenAiCachedContent extended = cachedContentService.extendTtl(cacheName, Duration.ofMinutes(30));

// 清理过期缓存
int removedCount = cachedContentService.cleanupExpired();
```

#### 异步操作 {#asynchronous-operations}

所有操作都有异步变体：

```java
CompletableFuture<GoogleGenAiCachedContent> futureCache =
    cachedContentService.createAsync(request);

CompletableFuture<GoogleGenAiCachedContent> futureGet =
    cachedContentService.getAsync(cacheName);

CompletableFuture<Boolean> futureDelete =
    cachedContentService.deleteAsync(cacheName);
```

### 自动缓存 {#auto-caching}

Spring AI 可以在提示超过指定的 Token 阈值时自动缓存大型提示：

```application.properties
# 自动缓存大于 100,000 个 Token 的提示
spring.ai.google.genai.chat.auto-cache-threshold=100000
# 设置自动缓存 TTL 为 1 小时
spring.ai.google.genai.chat.auto-cache-ttl=PT1H
```

或程序化地：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        largePrompt,
        GoogleGenAiChatOptions.builder()
            .autoCacheThreshold(100000)
            .autoCacheTtl(Duration.ofHours(1))
            .build()
    ));
```

::: info 注意
自动缓存对于一次性大型上下文很有用。对于重复使用相同上下文，手动创建和引用缓存内容更高效。
:::

### 监控缓存使用情况 {#monitoring-cache-usage}

缓存内容包含可通过服务访问的使用元数据：

```java
GoogleGenAiCachedContent content = cachedContentService.get(cacheName);

// 检查缓存是否过期
boolean expired = content.isExpired();

// 获取剩余 TTL
Duration remaining = content.getRemainingTtl();

// 获取使用元数据
CachedContentUsageMetadata metadata = content.getUsageMetadata();
if (metadata != null) {
    System.out.println("Total tokens: " + metadata.totalTokenCount().orElse(0));
}
```

### 最佳实践 {#best-practices}

1. **缓存生命周期**：根据您的用例设置适当的 TTL。对于频繁更改的内容使用较短的 TTL，对于静态内容使用较长的 TTL。
2. **缓存命名**：使用描述性的显示名称以便于识别缓存内容。
3. **清理**：定期清理过期的缓存以保持组织性。
4. **Token 阈值**：仅缓存超过最小阈值（32,768 个 Token）的内容。
5. **成本优化**：在多个请求间重用缓存内容以最大化成本节省。

### 配置示例 {#configuration-example}

完整的配置示例：

```application.properties
# 启用缓存内容服务（默认启用）
spring.ai.google.genai.chat.enable-cached-content=true

# 使用特定的缓存内容
spring.ai.google.genai.chat.use-cached-content=true
spring.ai.google.genai.chat.cached-content-name=cachedContent/my-cache-123

# 自动缓存配置
spring.ai.google.genai.chat.auto-cache-threshold=50000
spring.ai.google.genai.chat.auto-cache-ttl=PT30M
```

## 示例控制器 {#sample-controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目并将 `spring-ai-starter-model-google-genai` 添加到您的 pom（或 gradle）依赖项中。

在 `src/main/resources` 目录下添加 `application.properties` 文件，以启用和配置 Google GenAI chat model：

### 使用 Gemini Developer API（API 密钥） {#using-gemini-developer-api-api-key}

```application.properties
spring.ai.google.genai.api-key=YOUR_API_KEY
spring.ai.google.genai.chat.model=gemini-2.5-flash
spring.ai.google.genai.chat.temperature=0.5
```

### 使用 Vertex AI {#using-vertex-ai}

```application.properties
spring.ai.google.genai.project-id=PROJECT_ID
spring.ai.google.genai.location=LOCATION
spring.ai.google.genai.chat.model=gemini-2.5-flash
spring.ai.google.genai.chat.temperature=0.5
```

::: tip 提示
将 `project-id` 替换为您的 Google Cloud 项目 ID，`location` 是 Google Cloud 区域，
如 `us-central1`、`europe-west1` 等…​
:::

::: info 注意
每个模型都有自己支持的区域集，您可以在模型页面上找到支持的区域列表。
:::

这将创建一个 `GoogleGenAiChatModel` 实现，您可以将其注入到您的类中。
这是一个使用 chat model 进行文本生成的简单 `@Controller` 类示例。

```java
@RestController
public class ChatController {

    private final GoogleGenAiChatModel chatModel;

    @Autowired
    public ChatController(GoogleGenAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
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

[GoogleGenAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai/src/main/java/org/springframework/ai/google/genai/GoogleGenAiChatModel.java) 实现了 `ChatModel` 并使用 `com.google.genai.Client` 连接到 Google GenAI 服务。

将 `spring-ai-google-genai` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建一个 `GoogleGenAiChatModel` 并将其用于文本生成：

### 使用 API 密钥 {#using-api-key}

```java
Client genAiClient = Client.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

var chatModel = new GoogleGenAiChatModel(genAiClient,
    GoogleGenAiChatOptions.builder()
        .model(ChatModel.GEMINI_2_0_FLASH)
        .temperature(0.4)
    .build());

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));
```

### 使用 Vertex AI {#using-vertex-ai-2}

```java
Client genAiClient = Client.builder()
    .project(System.getenv("GOOGLE_CLOUD_PROJECT"))
    .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
    .vertexAI(true)
    .build();

var chatModel = new GoogleGenAiChatModel(genAiClient,
    GoogleGenAiChatOptions.builder()
        .model(ChatModel.GEMINI_2_0_FLASH)
        .temperature(0.4)
    .build());

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));
```

`GoogleGenAiChatOptions` 提供 chat 请求的配置信息。
`GoogleGenAiChatOptions.Builder` 是流式选项构建器。

## 从 Vertex AI Gemini 迁移 {#migration-from-vertex-ai-gemini}

如果您之前使用的是 Vertex AI Gemini 实现（`spring-ai-vertex-ai-gemini`），该实现已被移除，请迁移到 Google GenAI：

主要区别：

1. **SDK**：Google GenAI 使用新的 `com.google.genai.Client` 而不是 `com.google.cloud.vertexai.VertexAI`
2. **认证**：支持 API 密钥和 Google Cloud 凭证（Vertex AI 模式）
3. **包名称**：类位于 `org.springframework.ai.google.genai` 而不是 `org.springframework.ai.vertexai.gemini`
4. **属性前缀**：使用 `spring.ai.google.genai` 而不是 `spring.ai.vertex.ai.gemini`

Google GenAI 支持使用 API 密钥进行快速原型开发以及通过 Google Cloud 凭证进行的 Vertex AI 生产部署。

## 底层 Java 客户端 {#low-level-api}

Google GenAI 实现构建在新的 Google GenAI Java SDK 之上，该 SDK 提供了用于访问 Gemini 模型的现代、精简的 API。
