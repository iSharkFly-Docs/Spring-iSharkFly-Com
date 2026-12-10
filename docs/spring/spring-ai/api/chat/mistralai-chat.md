# Mistral AI Chat

Spring AI 支持 Mistral AI 的各种 AI 语言模型。你可以与 Mistral AI 语言模型进行交互，并基于 Mistral 模型创建多语言对话助手。

::: tip 提示
Mistral AI 还提供与 OpenAI API 兼容的端点。
查看 [OpenAI API 兼容性](/spring/spring-ai/api/chat/mistralai-chat#_openai_api_compatibility) 章节，了解如何使用 [Spring AI OpenAI](/spring/spring-ai/api/chat/openai-chat) 集成与 Mistral 端点通信。
:::

## 前提条件 {#prerequisites}

你需要在 Mistral AI 创建一个 API 来访问 Mistral AI 语言模型。

在 [Mistral AI 注册页面](https://auth.mistral.ai/ui/registration) 创建账户，并在 [API Keys 页面](https://console.mistral.ai/api-keys/) 生成令牌。

Spring AI 项目定义了一个名为 `spring.ai.mistralai.api-key` 的配置属性，你应该将其设置为从 console.mistral.ai 获取的 `API Key` 值。

你可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.mistralai.api-key=<your-mistralai-api-key>
```

为了在处理 API 密钥等敏感信息时增强安全性，你可以使用 Spring 表达式语言（SpEL）来引用自定义环境变量：

```yaml
# In application.yml
spring:
  ai:
    mistralai:
      api-key: ${MISTRALAI_API_KEY}
```

```bash
# In your environment or .env file
export MISTRALAI_API_KEY=<your-mistralai-api-key>
```

你也可以在应用程序代码中以编程方式设置此配置：

```java
// Retrieve API key from a secure source or environment variable
String apiKey = System.getenv("MISTRALAI_API_KEY");
```

### 添加仓库和 BOM {#add-repositories-and-bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参考 [构件仓库](/spring/spring-ai/getting-started#artifact-repositories) 章节将这些仓库添加到你的构建系统中。

为了帮助进行依赖管理，Spring AI 提供了 BOM（物料清单）以确保在整个项目中使用一致的 Spring AI 版本。请参考 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 章节将 Spring AI BOM 添加到你的构建系统中。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置和 starter 模块的构件名称已发生重大变化。
请参考 [升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) 获取更多信息。
:::

Spring AI 为 Mistral AI Chat Client 提供 Spring Boot 自动配置。
要启用它，请将以下依赖添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip 提示
请参考 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 章节将 Spring AI BOM 添加到你的构建文件中。
:::

### Chat 属性 {#chat-properties}

#### 重试属性 {#retry-properties}

前缀 `spring.ai.retry` 用作属性前缀，让你可以配置 Mistral AI chat 模型的重试机制。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠时间。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避时间。 | 3 分钟 |
| spring.ai.retry.on-client-errors | 如果为 false，则抛出 NonTransientAiException，并且不会对 `4xx` 客户端错误代码尝试重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态码列表（例如抛出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 应触发重试的 HTTP 状态码列表（例如抛出 TransientAiException）。 | 空 |

#### 连接属性 {#connection-properties}

前缀 `spring.ai.mistralai` 用作属性前缀，让你可以连接到 OpenAI。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.mistralai.base-url | 要连接的 URL | <https://api.mistral.ai> |
| spring.ai.mistralai.api-key | API 密钥 | \- |

#### 配置属性 {#configuration-properties}

::: info 注意
chat 自动配置的启用和禁用现在通过前缀为 `spring.ai.model.chat` 的顶级属性进行配置。

要启用，spring.ai.model.chat=mistral（默认启用）

要禁用，spring.ai.model.chat=none（或任何不匹配 mistral 的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.mistralai.chat` 是让你配置 Mistral AI chat 模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.mistralai.chat.enabled（已移除且不再有效） | 启用 Mistral AI chat 模型。 | true |
| spring.ai.model.chat | 启用 Mistral AI chat 模型。 | mistral |
| spring.ai.mistralai.chat.base-url | 可选覆盖 `spring.ai.mistralai.base-url` 属性以提供特定于 chat 的 URL。 | \- |
| spring.ai.mistralai.chat.api-key | 可选覆盖 `spring.ai.mistralai.api-key` 以提供特定于 chat 的 API Key。 | \- |
| spring.ai.mistralai.chat.model | 要使用的 Mistral AI Chat 模型 | `open-mistral-7b`、`open-mixtral-8x7b`、`open-mixtral-8x22b`、`mistral-small-latest`、`mistral-large-latest` |
| spring.ai.mistralai.chat.temperature | 采样温度，用于控制生成补全的表观创造性。较高的值会使输出更随机，而较低的值会使结果更集中和确定性。不建议对同一补全请求同时修改 `temperature` 和 `top_p`，因为这两个设置的交互难以预测。 | 0.8 |
| spring.ai.mistralai.chat.max-tokens | chat 补全中要生成的最大 token 数。输入 token 和生成 token 的总长度受模型上下文长度的限制。 | \- |
| spring.ai.mistralai.chat.safe-prompt | 指示是否在所有对话之前注入安全提示。 | false |
| spring.ai.mistralai.chat.random-seed | 此功能处于 Beta 阶段。如果指定，我们的系统将尽最大努力进行确定性采样，使得具有相同种子和参数的重复请求应该返回相同的结果。 | \- |
| spring.ai.mistralai.chat.stop | 如果检测到此 token 则停止生成。或者在提供数组时，如果检测到其中任何一个 token 则停止。 | \- |
| spring.ai.mistralai.chat.top-p | 温度采样的替代方法，称为核采样，模型会考虑具有 top_p 概率质量的 token 的结果。因此 0.1 意味着只考虑构成前 10% 概率质量的 token。我们通常建议修改此项或 `temperature`，但不要同时修改两者。 | \- |
| spring.ai.mistralai.chat.response-format | 指定模型必须输出的格式的对象。设置为 `{ "type": "json_object" }` 启用 JSON 模式，这保证模型生成的消息是有效的 JSON。设置为 `{ "type": "json_schema" }` 并提供模式启用原生结构化输出，这保证模型将匹配你提供的 JSON 模式。有关更多详细信息，请参阅 [结构化输出](#structured-output) 章节。 | \- |
| spring.ai.mistralai.chat.reasoning-effort | 控制可调推理模型的推理努力级别。有效值包括 `high` 或 `none`。 | \- |
| spring.ai.mistralai.chat.tools | 模型可能调用的工具列表。目前，仅支持函数作为工具。使用此选项提供模型可能为其生成 JSON 输入的函数列表。 | \- |
| spring.ai.mistralai.chat.tool-choice | 控制模型调用哪个（如果有的话）函数。`none` 表示模型不会调用函数而是生成消息。`auto` 表示模型可以在生成消息或调用函数之间选择。通过 `{"type: "function", "function": {"name": "my_function"}}` 指定特定函数会强制模型调用该函数。当没有函数存在时，默认为 `none`。如果存在函数，默认为 `auto`。 | \- |
| spring.ai.mistralai.chat.tool-callbacks | 要向 ChatModel 注册的 Tool Callbacks。 | \- |

::: info 注意
你可以为 `ChatModel` 和 `EmbeddingModel` 实现覆盖通用的 `spring.ai.mistralai.base-url` 和 `spring.ai.mistralai.api-key`。
如果设置了 `spring.ai.mistralai.chat.base-url` 和 `spring.ai.mistralai.chat.api-key` 属性，它们将优先于通用属性。
如果你想为不同的模型和不同的模型端点使用不同的 Mistral AI 账户，这会很有用。
:::

::: tip 提示
所有以 `spring.ai.mistralai.chat` 为前缀的属性都可以在运行时通过向 `Prompt` 调用添加请求特定的 [chat 选项](#chat-options) 来覆盖。
:::

## 运行时选项 {#chat-options}

[MistralAiChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatOptions.java) 提供模型配置，例如要使用的模型、温度、频率惩罚等。

在启动时，可以使用 `MistralAiChatModel(api, options)` 构造函数或 `spring.ai.mistralai.chat.*` 属性配置默认选项。

在运行时，你可以通过向 `Prompt` 调用添加新的、请求特定的选项来覆盖默认选项。
例如，要覆盖特定请求的默认模型和温度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        MistralAiChatOptions.builder()
            .model(MistralAiApi.ChatModel.MISTRAL_LARGE.getValue())
            .temperature(0.5)
        .build()
    ));
```

::: tip 提示
除了模型特定的 [MistralAiChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatOptions.java) 之外，你还可以使用通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建的可移植 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例。
:::

## 工具调用 {#tool-calling}

`MistralAiChatModel` 支持工具调用。模型可以请求工具执行，但不会自己运行工具 - Spring AI 处理执行。

对于大多数应用程序，使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient` - 请参阅 [工具调用](/spring/spring-ai/api/tools)。对于你自己驱动循环的低级控制，请参阅 [ChatModel 工具调用](/spring/spring-ai/api/tools/chatmodel-tool-calling)。

## 结构化输出 {#structured-output}

Mistral AI 通过 JSON Schema 支持原生结构化输出，确保模型生成严格符合你指定结构的响应。
此功能适用于 Mistral Small 及更高版本的模型。

### 使用 ChatClient 和原生结构化输出 {#using-chatclient-with-native-structured-output}

使用结构化输出最简单的方法是使用 `ChatClient` 高级 API 和 `ENABLE_NATIVE_STRUCTURED_OUTPUT` advisor：

```java
record ActorsFilms(String actor, List<String> movies) {}

ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography of 5 movies for Tom Hanks.")
    .call()
    .entity(ActorsFilms.class);
```

此方法自动：
\- 从你的 Java 类生成 JSON schema
\- 配置模型使用原生结构化输出
\- 将响应解析为你指定的类型

### 直接使用 ResponseFormat {#using-responseformat-directly}

为了获得更多控制，你可以将 `ResponseFormat` 类与 `MistralAiChatOptions` 一起使用：

```java
record MovieRecommendation(String title, String director, int year, String plotSummary) {}

var options = MistralAiChatOptions.builder()
    .model(MistralAiApi.ChatModel.MISTRAL_SMALL.getValue())
    .responseFormat(ResponseFormat.jsonSchema(MovieRecommendation.class))
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Recommend a classic science fiction movie.", options));
```

`ResponseFormat` 类提供了几个工厂方法：

- `ResponseFormat.text()` - 返回纯文本输出（默认）
- `ResponseFormat.jsonObject()` - 返回有效的 JSON（无模式强制）
- `ResponseFormat.jsonSchema(Class<?>)` - 从 Java 类生成模式
- `ResponseFormat.jsonSchema(String)` - 使用 JSON schema 字符串
- `ResponseFormat.jsonSchema(Map)` - 使用 JSON schema map

### JSON 模式 vs 结构化输出 {#json-mode-vs-structured-output}

Mistral AI 支持两种 JSON 相关模式：

- **JSON 模式**（`json_object`）：保证有效的 JSON 输出，但不强制特定结构
- **结构化输出**（`json_schema`）：保证输出匹配你的 JSON schema

```java
// JSON Mode - any valid JSON
var jsonMode = MistralAiChatOptions.builder()
    .responseFormat(ResponseFormat.jsonObject())
    .build();

// Structured Output - specific schema enforced
var structuredOutput = MistralAiChatOptions.builder()
    .responseFormat(ResponseFormat.jsonSchema(MyClass.class))
    .build();
```

有关结构化输出的更多信息，请参阅 [结构化输出](/spring/spring-ai/api/structured-output) 文档。

## 推理模型 {#reasoning-models}

Mistral 提供两种推理方法：

- 可调：通过 `reasoning_effort` 参数在 Mistral Small 4 和 Mistral Medium 3.5 上可用。使模型能够进行不同程度的思考。
- 原生：适用于 Magistral 模型系列。这些模型始终生成推理痕迹，专门为深度推理任务构建。

### 推理努力 {#reasoning-effort}

你可以使用 `MistralAiChatOptions` 中的 `reasoningEffort` 属性配置推理努力。
这允许你调整模型在生成响应之前花费在推理上的计算努力量。

```java
var options = MistralAiChatOptions.builder()
    .model(MistralAiApi.ChatModel.MISTRAL_SMALL.getValue()) // Or any adjustable reasoning model
    .reasoningEffort(MistralAiApi.ChatCompletionRequest.ReasoningEffort.HIGH)
    .build();

ChatResponse response = chatModel.call(
    new Prompt("Solve this complex math problem...", options));
```

### 推理内容 {#reasoning-content}

Mistral 将答案内容作为有序的块列表返回：推理模型的思考、文本和引用的参考。
Spring AI 按块顺序将每个块映射到 `AssistantMessage` 的一个 `MessagePart`：

- 思考块变成 `ReasoningPart`，可通过 `getReasoning()` 读取。
  它的 `provider` 属性（`MessagePart.PROVIDER_ATTRIBUTE`）设置为 `mistral_ai`，Mistral 附加到思考的签名保留在其有效载荷中。
- 文本块变成 `TextPart`，`getText()` 将它们连接起来。
- 引用参考或图像块变成 `UnknownPart`，它将块保存为 JSON，因此它可以在原位重放。
  思考中的引用不保留在 `ReasoningPart` 中；从 `reference_thinking_content` 元数据中读取它们。
- 工具调用，Mistral 在单独的字段中返回，变成跟随内容的 `ToolCallPart`。

流式传输时，思考和文本增量由 `MessageAggregator` 聚合成每次增量运行的一个部分。

```java
ChatResponse response = chatModel.call(new Prompt("Solve this complex math problem..."));

AssistantMessage message = response.getResult().getOutput();

for (ReasoningPart reasoning : message.getReasoning()) {
    System.out.println("Model's thinking process:");
    System.out.println(reasoning.text());
}
```

Mistral 建议将推理模型的思考与对话的其余部分一起发送回来。
因此，助手消息按部分顺序作为内容块重放，其推理作为思考块，这样推理在工具调用循环的回合之间得以保留。
只有 Mistral 产生的推理会被重放，如其 `provider` 属性所示：当对话历史在没有其消息部分的情况下存储或重建时，它会丢失，并且其他提供商产生的推理不会被发送。
没有推理部分的助手消息（例如由早期版本构建的消息）回退到 `thinking_content` 元数据键下的思考，它在文本之前作为思考块重放。
没有推理或其他 Mistral 块的助手消息像以前一样作为其文本发送。

以下元数据键也在 `AssistantMessage` 上可用：

- `reference_content`：将模型响应链接到其源文档的唯一键，用于可追溯性和引用。
- `reference_thinking_content`：将模型的推理步骤链接到其源文档的唯一键，用于可追溯性和引用（可能仅对推理模型可访问）。
- `thinking_content`：思考文本，已弃用，建议使用 `getReasoning()`。

## 多模态 {#multimodal}

多模态是指模型同时理解和处理来自各种来源的信息的能力，包括文本、图像、音频和其他数据格式。
Mistral AI 支持文本和视觉模态。

### 视觉 {#vision}

Mistral AI 模型提供视觉多模态支持。
请参阅 [Vision](https://docs.mistral.ai/capabilities/vision/) 指南获取更多信息。

Mistral AI [User Message API](https://docs.mistral.ai/api/#tag/chat/operation/chat_completion_v1_chat_completions_post) 可以在消息中包含 base64 编码图像或图像 URL 列表。
Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-client-chat/src/main/java/org/springframework/ai/chat/messages/Message.java) 接口通过引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 类型来促进多模态 AI 模型。
此类型包含有关消息中媒体附件的数据和详细信息，使用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 来处理原始媒体数据。

下面是从 `MistralAiChatModelIT.java` 摘录的代码示例，说明了用户文本与图像的融合。

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_LARGE.getValue()).build()));
```

或等效的图像 URL：

```java
var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG,
                URI.create("https://docs.spring.io/spring-ai/reference/_images/multimodal.test.png")));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        ChatOptions.builder().model(MistralAiApi.ChatModel.MISTRAL_LARGE.getValue()).build()));
```

::: tip 提示
你也可以传递多张图像。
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

## OpenAI API 兼容性 {#openai-api-compatibility}

Mistral 与 OpenAI API 兼容，你可以使用 [Spring AI OpenAI](/spring/spring-ai/api/chat/openai-chat) 客户端与 Mistral 通信。
为此，你需要将 OpenAI 基础 URL 配置为 Mistral AI 平台：`spring.ai.openai.chat.base-url=https://api.mistral.ai/v1`，并选择一个 Mistral 模型：`spring.ai.openai.chat.model=mistral-small-latest`，以及设置 Mistral AI API 密钥：`spring.ai.openai.chat.api-key=<YOUR MISTRAL API KEY`。

查看 [MistralWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/MistralWithOpenAiChatModelIT.java) 测试以获取通过 Spring AI OpenAI 使用 Mistral 的示例。

## 示例控制器（自动配置） {#sample-controller-auto-configuration}

[创建](https://start.spring.io/) 一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-mistral-ai` 添加到你的 pom（或 gradle）依赖中。

在 `src/main/resources` 目录下添加 `application.properties` 文件以启用和配置 Mistral AI chat 模型：

```application.properties
spring.ai.mistralai.api-key=YOUR_API_KEY
spring.ai.mistralai.chat.model=mistral-small-latest
spring.ai.mistralai.chat.temperature=0.7
```

::: tip 提示
将 `api-key` 替换为你的 Mistral AI 凭据。
:::

这将创建一个 `MistralAiChatModel` 实现，你可以将其注入到你的类中。
这是一个使用 chat 模型进行文本生成的简单 `@RestController` 类示例。

```java
@RestController
public class ChatController {

    private final MistralAiChatModel chatModel;

    @Autowired
    public ChatController(MistralAiChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map<String,String> generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        var prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }
}
```

## 手动配置 {#manual-configuration}

[MistralAiChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiChatModel.java) 实现了 `ChatModel` 和 `StreamingChatModel`，并使用 [底层 API](#low-level-api) 连接到 Mistral AI 服务。

将 `spring-ai-mistral-ai` 依赖添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip 提示
请参考 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 章节将 Spring AI BOM 添加到你的构建文件中。
:::

接下来，创建一个 `MistralAiChatModel` 并使用它进行文本生成：

```java
var mistralAiApi = new MistralAiApi(System.getenv("MISTRAL_AI_API_KEY"));

var chatModel = new MistralAiChatModel(this.mistralAiApi, MistralAiChatOptions.builder()
                .model(MistralAiApi.ChatModel.MISTRAL_LARGE.getValue())
                .temperature(0.4)
                .maxTokens(200)
                .build());

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// Or with streaming responses
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`MistralAiChatOptions` 提供 chat 请求的配置信息。
`MistralAiChatOptions.Builder` 是一个流式选项构建器。

### 底层 MistralAiApi 客户端 {#low-level-api}

[MistralAiApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralAiApi.java) 提供了用于 [Mistral AI API](https://docs.mistral.ai/api/) 的轻量级 Java 客户端。

这是一个展示如何以编程方式使用 API 的简单代码片段：

```java
MistralAiApi mistralAiApi = new MistralAiApi(System.getenv("MISTRAL_AI_API_KEY"));

ChatCompletionMessage chatCompletionMessage =
    new ChatCompletionMessage("Hello world", Role.USER);

// Sync request
ResponseEntity<ChatCompletion> response = this.mistralAiApi.chatCompletionEntity(
    new ChatCompletionRequest(List.of(this.chatCompletionMessage), MistralAiApi.ChatModel.MISTRAL_LARGE.getValue(), 0.8, false));

// Streaming request
Flux<ChatCompletionChunk> streamResponse = this.mistralAiApi.chatCompletionStream(
        new ChatCompletionRequest(List.of(this.chatCompletionMessage), MistralAiApi.ChatModel.MISTRAL_LARGE.getValue(), 0.8, true));
```

有关更多信息，请参阅 [MistralAiApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralAiApi.java) 的 JavaDoc。

#### MistralAiApi 示例 {#mistralaiapi-samples}

- [MistralAiApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/MistralAiApiIT.java) 测试提供了如何使用轻量级库的一些通用示例。
- [PaymentStatusFunctionCallingIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/tool/PaymentStatusFunctionCallingIT.java) 测试展示了如何使用底层 API 调用工具函数。
  基于 [Mistral AI Function Calling](https://docs.mistral.ai/guides/function-calling/) 教程。

## Mistral AI OCR {#mistral-ai-ocr}

Spring AI 支持使用 Mistral AI 进行光学字符识别（OCR）。这允许你从文档中提取文本和图像数据。

## 前提条件 {#prerequisites-2}

你需要在 Mistral AI 创建一个 API 来访问 Mistral AI 语言模型。
在 [Mistral AI 注册页面](https://auth.mistral.ai/ui/registration) 创建账户，并在 [API Keys 页面](https://console.mistral.ai/api-keys/) 生成令牌。

### 添加依赖 {#add-dependencies}

要使用 Mistral AI OCR API，你需要将 `spring-ai-mistral-ai` 依赖添加到项目中。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

### 底层 MistralOcrApi 客户端 {#low-level-mistralocrapi-client}

[MistralOcrApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralOcrApi.java) 提供了用于 [Mistral AI OCR API](https://docs.mistral.ai/api/#tag/OCR) 的轻量级 Java 客户端。

这是一个展示如何以编程方式使用 API 的简单代码片段：

```java
MistralOcrApi mistralAiApi = new MistralOcrApi(System.getenv("MISTRAL_AI_API_KEY"));

String documentUrl = "https://arxiv.org/pdf/2201.04234";
MistralOcrApi.OCRRequest request = new MistralOcrApi.OCRRequest(
        MistralOcrApi.OCRModel.MISTRAL_OCR_LATEST.getValue(), "test_id",
        new MistralOcrApi.OCRRequest.DocumentURLChunk(documentUrl), List.of(0, 1, 2), true, 5, 50);

ResponseEntity<MistralOcrApi.OCRResponse> response = mistralAiApi.ocr(request);
```

有关更多信息，请参阅 [MistralOcrApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/api/MistralOcrApi.java) 的 JavaDoc。

#### MistralOcrApi 示例 {#mistralocrapi-sample}

- [MistralOcrApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/test/java/org/springframework/ai/mistralai/api/MistralOcrApiIT.java) 测试提供了如何使用轻量级库的一些通用示例。
