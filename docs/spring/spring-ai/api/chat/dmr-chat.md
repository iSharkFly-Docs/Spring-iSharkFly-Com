# Docker Model Runner Chat

[Docker Model Runner](https://docs.docker.com/desktop/features/model-runner/) 是一个 AI 推理引擎，提供来自[多个提供商](https://hub.docker.com/u/ai)的广泛模型。

Spring AI 通过复用现有的基于 [OpenAI](/spring/spring-ai/api/chat/openai-chat) 的 `ChatClient` 与 Docker Model Runner 集成。
为此，将 base URL 设置为 `http://localhost:12434/engines/v1` 并选择一个提供的 [LLM 模型](https://hub.docker.com/u/ai)。

请查看 [DockerModelRunnerWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/DockerModelRunnerWithOpenAiChatModelIT.java) 测试用例，
了解如何将 Docker Model Runner 与 Spring AI 配合使用的示例。

## 前提条件 {#prerequisite}

- 下载 Docker Desktop for Mac 4.40.0。

选择以下选项之一启用 Model Runner：

选项 1：

- 启用 Model Runner `docker desktop enable model-runner --tcp 12434`。
- 将 base-url 设置为 `http://localhost:12434/engines/v1`

选项 2：

- 启用 Model Runner `docker desktop enable model-runner`。
- 使用 Testcontainers 并按如下方式设置 base-url：

```java
@Container
private static final DockerModelRunnerContainer DMR = new DockerModelRunnerContainer("alpine/socat:1.7.4.3-r0");

@Bean
public OpenAiChatModel chatModel() {
	var baseUrl = DMR.getOpenAIEndpoint();
	return OpenAiChatModel.builder()
		.options(OpenAiChatOptions.builder().baseUrl(baseUrl).apiKey("test").build())
		.build();
}
```

您可以通过阅读 [Run LLMs Locally with Docker](https://www.docker.com/blog/run-llms-locally/) 博客文章了解更多关于 Docker Model Runner 的信息。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI starter 模块的构件 ID 自 1.0.0.M7 版本以来已重命名。模型、向量存储和 MCP starter 的依赖名称现在应遵循更新的命名模式。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 OpenAI Chat Client 提供 Spring Boot 自动配置。
要启用它，请将以下依赖添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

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
| spring.ai.openai.base-url | 要连接的 URL。必须设置为 `http://localhost:12434/engines/v1` | \- |
| spring.ai.openai.api-key | 任意字符串 | \- |

#### 配置属性 {#configuration-properties}

::: info 注意
chat 自动配置的启用和禁用现在通过前缀为 `spring.ai.model.chat` 的顶级属性进行配置。

要启用，`spring.ai.model.chat=openai`（默认已启用）

要禁用，`spring.ai.model.chat=none`（或任何不匹配 openai 的值）

此更改允许在您的应用程序中配置多个模型。
:::

前缀 `spring.ai.openai.chat` 是用于配置 OpenAI chat 模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.chat.enabled（已移除且不再有效） | 启用 OpenAI chat 模型。 | true |
| spring.ai.model.chat | 启用 OpenAI chat 模型。 | openai |
| spring.ai.openai.chat.base-url | 可选，覆盖 `spring.ai.openai.base-url` 以提供 chat 专用 URL。必须设置为 `http://localhost:12434/engines/v1` | \- |
| spring.ai.openai.chat.api-key | 可选，覆盖 spring.ai.openai.api-key 以提供 chat 专用 api-key | \- |
| spring.ai.openai.chat.model | 要使用的 [LLM 模型](https://hub.docker.com/u/ai) | \- |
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
            .model("ai/gemma3:4B-F16")
        .build()
    ));
```

::: tip 提示
除了模型特定的 [OpenAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiChatOptions.java) 之外，您还可以使用可移植的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例，通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建。
:::

## 工具调用 {#tool-calling}

Docker Model Runner 在所选模型支持时支持工具调用。Spring AI 处理工具执行循环。

对于大多数应用程序，使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient` - 请参阅[工具调用](/spring/spring-ai/api/tools)。对于需要自己驱动循环的低级控制，请参阅 [ChatModel 工具调用](/spring/spring-ai/api/tools/chatmodel-tool-calling)。

## 示例控制器 {#sample-controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-openai` 添加到您的 pom（或 gradle）依赖中。

在 `src/main/resources` 目录下添加 `application.properties` 文件，以启用和配置 OpenAi chat 模型：

```application.properties
spring.ai.openai.api-key=test
spring.ai.openai.base-url=http://localhost:12434/engines/v1
spring.ai.openai.chat.model=ai/gemma3:4B-F16

# Docker Model Runner 不支持 embeddings，因此我们需要禁用它。
spring.ai.model.embedding=none
```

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
