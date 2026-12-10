# Perplexity Chat

[Perplexity AI](https://perplexity.ai/) 提供了一项独特的 AI 服务，将其语言模型与实时搜索功能相结合。它提供多种模型并支持对话式 AI 的流式响应。

Spring AI 通过复用现有的 [OpenAI](/spring/spring-ai/api/chat/openai-chat) 客户端与 Perplexity AI 集成。要开始使用，您需要获取 [Perplexity API Key](https://docs.perplexity.ai/guides/getting-started)，配置 base URL，并选择一个支持的[模型](https://docs.perplexity.ai/guides/model-cards)。

![spring ai perplexity integration](/spring/spring-ai/images/spring-ai-perplexity-integration.jpg)

::: info 注意
Perplexity API 与 OpenAI API 并非完全兼容。
Perplexity 将实时网络搜索结果与其语言模型响应相结合。
与 OpenAI 不同，Perplexity 不暴露 `toolCalls` - `function call` 机制。
此外，目前 Perplexity 不支持多模态消息。
:::

请查看 [PerplexityWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/PerplexityWithOpenAiChatModelIT.java) 测试用例，了解如何将 Perplexity 与 Spring AI 配合使用的示例。

## 前提条件 {#prerequisites}

- **创建 API Key**：
  访问[此处](https://docs.perplexity.ai/guides/getting-started)创建 API Key。
  在您的 Spring AI 项目中使用 `spring.ai.openai.api-key` 属性进行配置。
- **设置 Perplexity Base URL**：
  将 `spring.ai.openai.base-url` 属性设置为 `https://api.perplexity.ai`。
- **选择 Perplexity 模型**：
  使用 `spring.ai.openai.chat.model=<model name>` 属性指定模型。
  请参阅[支持的模型](https://docs.perplexity.ai/guides/model-cards)了解可用选项。

您可以在 `application.properties` 文件中设置这些配置属性：

```properties
spring.ai.openai.api-key=<your-perplexity-api-key>
spring.ai.openai.base-url=https://api.perplexity.ai
spring.ai.openai.chat.model=llama-3.1-sonar-small-128k-online
```

为了在处理敏感信息（如 API Key）时增强安全性，您可以使用 Spring 表达式语言（SpEL）引用自定义环境变量：

```yaml
# 在 application.yml 中
spring:
  ai:
    openai:
      api-key: ${PERPLEXITY_API_KEY}
      base-url: ${PERPLEXITY_BASE_URL}
      chat:
        model: ${PERPLEXITY_MODEL}
```

```bash
# 在您的环境或 .env 文件中
export PERPLEXITY_API_KEY=<your-perplexity-api-key>
export PERPLEXITY_BASE_URL=https://api.perplexity.ai
export PERPLEXITY_MODEL=llama-3.1-sonar-small-128k-online
```

您也可以在应用程序代码中以编程方式设置这些配置：

```java
// 从安全来源或环境变量获取配置
String apiKey = System.getenv("PERPLEXITY_API_KEY");
String baseUrl = System.getenv("PERPLEXITY_BASE_URL");
String model = System.getenv("PERPLEXITY_MODEL");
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
| spring.ai.openai.base-url | 要连接的 URL。必须设置为 `https://api.perplexity.ai` | \- |
| spring.ai.openai.chat.api-key | 您的 Perplexity API Key | \- |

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
| spring.ai.model.chat | 启用 OpenAI chat 模型。 | openai |
| spring.ai.openai.chat.model | 支持的 [Perplexity 模型](https://docs.perplexity.ai/guides/model-cards)之一。例如：`llama-3.1-sonar-small-128k-online`。 | \- |
| spring.ai.openai.chat.base-url | 可选，覆盖 spring.ai.openai.base-url 以提供 chat 专用 URL。必须设置为 `https://api.perplexity.ai` | \- |
| spring.ai.openai.chat.temperature | 响应中的随机程度，取值范围为 0（包含）到 2（不包含）。较高的值使输出更随机，较低的值使输出更集中和确定性。要求范围：`0 < x < 2`。 | 0.2 |
| spring.ai.openai.chat.frequency-penalty | 大于 0 的乘法惩罚。大于 1.0 的值根据新 Token 在当前文本中的现有频率进行惩罚，降低模型逐字重复相同内容的可能性。值为 1.0 表示无惩罚。与 presence_penalty 不兼容。要求范围：`x > 0`。 | 1 |
| spring.ai.openai.chat.max-tokens | API 返回的最大完成 Token 数。max_tokens 中请求的 Token 总数加上消息中发送的提示 Token 数不得超过请求模型的上下文窗口 Token 限制。如果未指定，模型将生成 Token 直到达到其停止 Token 或上下文窗口末尾。 | \- |
| spring.ai.openai.chat.presence-penalty | 取值范围在 -2.0 到 2.0 之间。正值根据新 Token 是否出现在当前文本中进行惩罚，增加模型讨论新话题的可能性。与 `frequency_penalty` 不兼容。要求范围：`-2 < x < 2` | 0 |
| spring.ai.openai.chat.top-p | 核采样阈值，取值范围在 0 到 1 之间（包含）。对于每个后续 Token，模型考虑具有 top_p 概率质量的 Token 结果。我们建议修改 top_k 或 top_p 其中之一，而不是同时修改两者。要求范围：`0 < x < 1` | 0.9 |
| spring.ai.openai.chat.stream-usage | （仅用于流式传输）设置为添加一个包含整个请求 Token 使用统计信息的附加块。此块的 `choices` 字段为空数组，所有其他块也将包含 usage 字段，但值为 null。 | false |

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
            .model("llama-3.1-sonar-large-128k-online")
            .temperature(0.4)
        .build()
    ));
```

::: tip 提示
除了模型特定的 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 之外，您还可以使用可移植的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例，通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建。
:::

## 工具调用 {#tool-calling}

::: info 注意
Perplexity 不支持显式工具调用。相反，它将搜索结果直接集成到响应中。有关 Spring AI 通用工具调用架构，请参阅[工具调用](/spring/spring-ai/api/tools)。
:::

## 多模态 {#multimodal}

::: info 注意
目前，Perplexity API 不支持媒体内容。
:::

## 示例控制器 {#sample-controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-openai` 添加到您的 pom（或 gradle）依赖中。

在 `src/main/resources` 目录下添加 `application.properties` 文件，以启用和配置 OpenAi chat 模型：

```application.properties
spring.ai.openai.api-key=<PERPLEXITY_API_KEY>
spring.ai.openai.base-url=https://api.perplexity.ai
spring.ai.openai.chat.model=llama-3.1-sonar-small-128k-online
spring.ai.openai.chat.temperature=0.7

# Perplexity API 不支持 embeddings，因此我们需要禁用它。
spring.ai.model.embedding=none
```

::: tip 提示
将 `api-key` 替换为您的 Perplexity Api key。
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

## 支持的模型 {#supported-models}

Perplexity 支持多个针对搜索增强对话式 AI 优化的模型。请参阅[支持的模型](https://docs.perplexity.ai/guides/model-cards)了解详情。

## 参考资料 {#references}

- [文档首页](https://docs.perplexity.ai/home)
- [API 参考](https://docs.perplexity.ai/api-reference/chat-completions)
- [入门指南](https://docs.perplexity.ai/guides/getting-started)
- [速率限制](https://docs.perplexity.ai/guides/rate-limits)
