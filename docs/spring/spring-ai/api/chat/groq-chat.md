# Groq Chat

[Groq](https://groq.com/) 是一个基于 LPU 的超快 AI 推理引擎，支持各种 [AI 模型](https://console.groq.com/docs/models)，
支持 `Tool/Function Calling` 并暴露兼容 `OpenAI API` 的端点。

Spring AI 通过复用现有的 [OpenAI](/spring/spring-ai/api/chat/openai-chat) 客户端与 [Groq](https://groq.com/) 集成。
为此，您需要获取 [Groq Api Key](https://console.groq.com/keys)，将 base-url 设置为 <https://api.groq.com/openai/v1>，并选择一个提供的 [Groq 模型](https://console.groq.com/docs/models)。

![spring ai groq integration](/spring/spring-ai/images/spring-ai-groq-integration.jpg)

::: info 注意
Groq API 与 OpenAI API 并非完全兼容。
请注意以下[兼容性限制](https://console.groq.com/docs/openai)。
此外，目前 Groq 不支持多模态消息。
:::

请查看 [GroqWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/GroqWithOpenAiChatModelIT.java) 测试用例，
了解如何将 Groq 与 Spring AI 配合使用的示例。

## 前提条件 {#prerequisites}

- **创建 API Key**：
  访问[此处](https://console.groq.com/keys)创建 API Key。
  Spring AI 项目定义了一个名为 `spring.ai.openai.api-key` 的配置属性，您应将其设置为从 groq.com 获取的 `API Key` 值。
- **设置 Groq URL**：
  您必须将 `spring.ai.openai.base-url` 属性设置为 `https://api.groq.com/openai/v1`。
- **选择 Groq 模型**：
  使用 `spring.ai.openai.chat.model=<model name>` 属性从可用的 [Groq 模型](https://console.groq.com/docs/models)中选择。

您可以在 `application.properties` 文件中设置这些配置属性：

```properties
spring.ai.openai.api-key=<your-groq-api-key>
spring.ai.openai.base-url=https://api.groq.com/openai/v1
spring.ai.openai.chat.model=llama3-70b-8192
```

为了在处理敏感信息（如 API Key）时增强安全性，您可以使用 Spring 表达式语言（SpEL）引用自定义环境变量：

```yaml
# 在 application.yml 中
spring:
  ai:
    openai:
      api-key: ${GROQ_API_KEY}
      base-url: ${GROQ_BASE_URL}
      chat:
        model: ${GROQ_MODEL}
```

```bash
# 在您的环境或 .env 文件中
export GROQ_API_KEY=<your-groq-api-key>
export GROQ_BASE_URL=https://api.groq.com/openai/v1
export GROQ_MODEL=llama3-70b-8192
```

您也可以在应用程序代码中以编程方式设置这些配置：

```java
// 从安全来源或环境变量获取配置
String apiKey = System.getenv("GROQ_API_KEY");
String baseUrl = System.getenv("GROQ_BASE_URL");
String model = System.getenv("GROQ_MODEL");
```

### 添加仓库和 BOM {#add-repositories-and-bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅[构件仓库](/spring/spring-ai/getting-started#artifact-repositories)部分将这些仓库添加到您的构建系统中。

为了帮助管理依赖，Spring AI 提供了 BOM（物料清单）以确保在整个项目中使用一致的 Spring AI 版本。请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置和 starter 模块的构件名称已有重大变更。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 OpenAI Chat Client 提供 Spring Boot 自动配置。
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
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

### Chat 属性 {#chat-properties}

#### 重试属性 {#retry-properties}

前缀 `spring.ai.retry` 用作属性前缀，让您配置 OpenAI chat 模型的重试机制。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠时间。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避时间。 | 3 分钟 |
| spring.ai.retry.on-client-errors | 如果为 false，则抛出 NonTransientAiException，且不对 `4xx` 客户端错误码进行重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态码列表（例如抛出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 应触发重试的 HTTP 状态码列表（例如抛出 TransientAiException）。 | 空 |

#### 连接属性 {#connection-properties}

前缀 `spring.ai.openai` 用作属性前缀，让您连接到 OpenAI。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 要连接的 URL。必须设置为 `https://api.groq.com/openai/v1` | \- |
| spring.ai.openai.api-key | Groq API Key | \- |

#### 配置属性 {#configuration-properties}

::: info 注意
chat 自动配置的启用和禁用现在通过前缀为 `spring.ai.model.chat` 的顶级属性进行配置。

要启用，spring.ai.model.chat=openai（默认已启用）

要禁用，spring.ai.model.chat=none（或任何不匹配 openai 的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.openai.chat` 是用于配置 OpenAI chat 模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled（已移除且不再有效） | 启用 OpenAI chat 模型。 | true |
| spring.ai.openai.chat | 启用 OpenAI chat 模型。 | openai |
| spring.ai.openai.chat.base-url | 可选，覆盖 spring.ai.openai.base-url 以提供 chat 专用 URL。必须设置为 `https://api.groq.com/openai/v1` | \- |
| spring.ai.openai.chat.api-key | 可选，覆盖 spring.ai.openai.api-key 以提供 chat 专用 api-key | \- |
| spring.ai.openai.chat.model | [可用模型](https://console.groq.com/docs/models)名称包括 `llama3-8b-8192`、`llama3-70b-8192`、`mixtral-8x7b-32768`、`gemma2-9b-it`。 | \- |
| spring.ai.openai.chat.temperature | 控制生成完成内容表观创造性的采样温度。较高的值使输出更随机，较低的值使结果更集中和确定性。不建议同时修改 temperature 和 top_p，因为这两个设置的交互难以预测。 | 0.8 |
| spring.ai.openai.chat.frequency-penalty | -2.0 到 2.0 之间的数字。正值根据新 Token 在当前文本中的现有频率进行惩罚，降低模型逐字重复相同内容的可能性。 | 0.0f |
| spring.ai.openai.chat.max-tokens | chat 完成中生成的最大 Token 数。输入 Token 和生成 Token 的总长度受模型上下文长度限制。 | \- |
| spring.ai.openai.chat.n | 为每条输入消息生成多少个 chat 完成选项。请注意，您将根据所有选项中生成的 Token 数量付费。保持 n 为 1 以最小化成本。 | 1 |
| spring.ai.openai.chat.presence-penalty | -2.0 到 2.0 之间的数字。正值根据新 Token 是否出现在当前文本中进行惩罚，增加模型讨论新话题的可能性。 | \- |
| spring.ai.openai.chat.response-format | 指定模型必须输出的格式的对象。设置为 `{ "type": "json_object" }` 启用 JSON 模式，可保证模型生成的消息是有效的 JSON。 | \- |
| spring.ai.openai.chat.seed | 此功能处于 Beta 阶段。如果指定，我们的系统将尽最大努力进行确定性采样，以便使用相同种子和参数的重复请求应返回相同结果。 | \- |
| spring.ai.openai.chat.stop | 最多 4 个序列，API 将在这些序列处停止生成更多 Token。 | \- |
| spring.ai.openai.chat.top-p | 温度采样的替代方案，称为核采样，模型考虑具有 top_p 概率质量的 Token 结果。因此 0.1 意味着只考虑构成前 10% 概率质量的 Token。我们通常建议修改此项或 temperature，但不要同时修改两者。 | \- |
| spring.ai.openai.chat.tools | 模型可能调用的工具列表。目前，仅支持函数作为工具。使用此项提供模型可能为其生成 JSON 输入的函数列表。 | \- |
| spring.ai.openai.chat.tool-choice | 控制模型调用哪个（如果有）函数。none 表示模型不会调用函数而是生成消息。auto 表示模型可以在生成消息或调用函数之间选择。通过 {"type: "function", "function": {"name": "my_function"&#125;&#125; 指定特定函数会强制模型调用该函数。当没有函数时默认为 none。当有函数时默认为 auto。 | \- |
| spring.ai.openai.chat.user | 表示最终用户的唯一标识符，可帮助 OpenAI 监控和检测滥用行为。 | \- |
| spring.ai.openai.chat.stream-usage | （仅用于流式传输）设置为添加一个包含整个请求 Token 使用统计信息的附加块。此块的 `choices` 字段为空数组，所有其他块也将包含 usage 字段，但值为 null。 | false |
| spring.ai.openai.chat.tool-callbacks | 要向 ChatModel 注册的 Tool Callbacks。 | \- |

::: tip 提示
所有以 `spring.ai.openai.chat` 为前缀的属性都可以在运行时通过向 `Prompt` 调用添加请求特定的 [chat-options](#chat-options) 来覆盖。
:::

## 运行时选项 {#chat-options}

[OpenAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 提供模型配置，例如要使用的模型、温度、频率惩罚等。

在启动时，可以通过 `OpenAiChatModel(api, options)` 构造函数或 `spring.ai.openai.chat.*` 属性配置默认选项。

在运行时，您可以通过向 `Prompt` 调用添加新的、请求特定的选项来覆盖默认选项。
例如，要为特定请求覆盖默认模型和温度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OpenAiChatOptions.builder()
            .model("mixtral-8x7b-32768")
            .temperature(0.4)
        .build()
    ));
```

::: tip 提示
除了模型特定的 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 之外，您还可以使用可移植的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例，通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建。
:::

## 工具调用 {#tool-calling}

Groq 在所选模型支持时支持[工具调用](https://console.groq.com/docs/tool-use)。Spring AI 处理工具执行循环。

::: tip 提示
请查看[支持的模型](https://console.groq.com/docs/tool-use)。
:::

对于大多数应用程序，使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient` - 请参阅[工具调用](/spring/spring-ai/api/tools)。对于需要自己驱动循环的低级控制，请参阅 [ChatModel 工具调用](/spring/spring-ai/api/tools/chatmodel-tool-calling)。

## 多模态 {#multimodal}

::: info 注意
目前 Groq API 不支持媒体内容。
:::

## 示例控制器 {#sample-controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-openai` 添加到您的 pom（或 gradle）依赖中。

在 `src/main/resources` 目录下添加 `application.properties` 文件，以启用和配置 OpenAi chat 模型：

```application.properties
spring.ai.openai.api-key=<GROQ_API_KEY>
spring.ai.openai.base-url=https://api.groq.com/openai/v1
spring.ai.openai.chat.model=llama3-70b-8192
spring.ai.openai.chat.temperature=0.7
```

::: tip 提示
将 `api-key` 替换为您的 OpenAI 凭据。
:::

这将创建一个 `OpenAiChatModel` 实现，您可以将其注入到您的类中。
以下是一个使用 chat 模型进行文本生成的简单 `@Controller` 类示例。

```java
@RestController
public class ChatController {

    private final OpenAiChatModel chatModel;

    @Autowired
    public ChatController(OpenAiChatModel chatModel) {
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
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建一个 `OpenAiChatModel` 并使用它进行文本生成：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder()
        .baseUrl("https://api.groq.com/openai/v1")
        .apiKey(System.getenv("GROQ_API_KEY"))
        .model("llama3-70b-8192")
        .temperature(0.4)
        .maxTokens(200)
        .build())
    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// 或者使用流式响应
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OpenAiChatOptions` 提供 chat 请求的配置信息。
`OpenAiChatOptions.Builder` 是流式选项构建器。
