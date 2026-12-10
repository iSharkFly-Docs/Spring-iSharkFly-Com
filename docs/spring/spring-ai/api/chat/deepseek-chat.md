# DeepSeek Chat

Spring AI 支持来自 DeepSeek 的各种 AI 语言模型。您可以与 DeepSeek 语言模型进行交互，并基于 DeepSeek 模型创建多语言对话助手。

## 前提条件 {#prerequisites}

您需要在 DeepSeek 创建一个 API 密钥才能访问 DeepSeek 语言模型。

在 [DeepSeek 注册页面](https://platform.deepseek.com/sign_up) 创建账户，并在 [API Keys 页面](https://platform.deepseek.com/api_keys) 生成 Token。

Spring AI 项目定义了一个名为 `spring.ai.deepseek.api-key` 的配置属性，您应该将其设置为从 API Keys 页面获取的 `API Key` 值。

您可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.deepseek.api-key=<your-deepseek-api-key>
```

为了在处理 API 密钥等敏感信息时增强安全性，您可以使用 Spring 表达式语言（SpEL）来引用自定义环境变量：

```yaml
# In application.yml
spring:
  ai:
    deepseek:
      api-key: ${DEEPSEEK_API_KEY}
```

```bash
# In your environment or .env file
export DEEPSEEK_API_KEY=<your-deepseek-api-key>
```

您也可以在应用程序代码中以编程方式设置此配置：

```java
// Retrieve API key from a secure source or environment variable
String apiKey = System.getenv("DEEPSEEK_API_KEY");
```

### 添加仓库和 BOM {#add-repositories-and-bom}

Spring AI 构件发布在 Spring Milestone 和 Snapshot 仓库中。
请参阅 [构件仓库](/spring/spring-ai/getting-started#artifact-repositories) 部分将这些仓库添加到您的构建系统中。

为了帮助进行依赖管理，Spring AI 提供了 BOM（物料清单）以确保在整个项目中使用一致的 Spring AI 版本。请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#auto-configuration}

Spring AI 为 DeepSeek Chat 模型提供了 Spring Boot 自动配置。
要启用它，请将以下依赖添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-deepseek</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-deepseek'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建文件中。
:::

### Chat 属性 {#chat-properties}

#### 重试属性 {#retry-properties}

前缀 `spring.ai.retry` 用作属性前缀，让您可以配置 DeepSeek Chat 模型的重试机制。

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

前缀 `spring.ai.deepseek` 用作属性前缀，让您可以连接到 DeepSeek。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.deepseek.base-url | 要连接的 URL | `https://api.deepseek.com` |
| spring.ai.deepseek.api-key | API 密钥 | \- |

#### 配置属性 {#configuration-properties}

::: info 注意
Chat 自动配置的启用和禁用现在通过前缀为 `spring.ai.model.chat` 的顶级属性进行配置。

要启用，设置 spring.ai.model.chat=deepseek（默认已启用）

要禁用，设置 spring.ai.model.chat=none（或任何不匹配 deepseek 的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.deepseek.chat` 是让您配置 DeepSeek Chat 模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.deepseek.chat.enabled（已移除且不再有效） | 启用 DeepSeek chat 模型。 | true |
| spring.ai.model.chat | 启用 DeepSeek chat 模型。 | deepseek |
| spring.ai.deepseek.chat.base-url | 可选地覆盖 spring.ai.deepseek.base-url 以提供特定于 chat 的 URL | `https://api.deepseek.com/` |
| spring.ai.deepseek.chat.api-key | 可选地覆盖 spring.ai.deepseek.api-key 以提供特定于 chat 的 API 密钥 | \- |
| spring.ai.deepseek.chat.completions-path | Chat completions 端点的路径 | `/chat/completions` |
| spring.ai.deepseek.chat.beta-prefix-path | Beta 功能端点的前缀路径 | `/beta` |
| spring.ai.deepseek.chat.model | 要使用的模型 ID。您可以使用 deepseek-v4-flash、deepseek-v4-pro、deepseek-chat 或 deepseek-reasoner。 | deepseek-v4-flash |
| spring.ai.deepseek.chat.frequency-penalty | -2.0 到 2.0 之间的数字。正值会根据新 Token 在当前文本中的现有频率对其进行惩罚，从而降低模型逐字重复同一行的可能性。 | 0.0f |
| spring.ai.deepseek.chat.max-tokens | Chat 完成中生成的最大 Token 数。输入 Token 和生成 Token 的总长度受模型上下文长度的限制。 | \- |
| spring.ai.deepseek.chat.presence-penalty | -2.0 到 2.0 之间的数字。正值会根据新 Token 是否出现在当前文本中对其进行惩罚，从而增加模型讨论新话题的可能性。 | 0.0f |
| spring.ai.deepseek.chat.stop | 最多 4 个序列，API 将在这些序列处停止生成更多 Token。 | \- |
| spring.ai.deepseek.chat.temperature | 使用的采样温度，介于 0 和 2 之间。较高的值（如 0.8）会使输出更加随机，而较低的值（如 0.2）会使输出更加集中和确定性。我们通常建议修改此参数或 top_p，但不要同时修改两者。 | 1.0F |
| spring.ai.deepseek.chat.top-p | 一种替代温度采样的方法，称为核采样，模型会考虑具有 top_p 概率质量的 Token 结果。因此 0.1 意味着只考虑构成前 10% 概率质量的 Token。我们通常建议修改此参数或 temperature，但不要同时修改两者。 | 1.0F |
| spring.ai.deepseek.chat.logprobs | 是否返回输出 Token 的对数概率。如果为 true，则返回消息内容中返回的每个输出 Token 的对数概率。 | \- |
| spring.ai.deepseek.chat.top-logprobs | 一个介于 0 到 20 之间的整数，指定在每个 Token 位置返回的最可能 Token 数量，每个都有关联的对数概率。如果使用此参数，必须将 logprobs 设置为 true。 | \- |
| spring.ai.deepseek.chat.thinking.type | 控制思考模式和非思考模式之间的切换。设置为 `enabled` 时，使用思考模式；设置为 `disabled` 时，使用非思考模式。 | \- |
| spring.ai.deepseek.chat.reasoning-effort | 控制 DeepSeek 模型的推理努力级别。对于普通请求，默认为 `high`；对于复杂的 Agent 风格请求（如 Claude Code、OpenCode），会自动使用 `max`。 | \- |
| spring.ai.deepseek.chat.tool-callbacks | 要向 ChatModel 注册的工具回调。 | \- |

::: info 注意
您可以为 `ChatModel` 实现覆盖通用的 `spring.ai.deepseek.base-url` 和 `spring.ai.deepseek.api-key`。
如果设置了 `spring.ai.deepseek.chat.base-url` 和 `spring.ai.deepseek.chat.api-key` 属性，它们将优先于通用属性。
如果您想为不同的模型和不同的模型端点使用不同的 DeepSeek 账户，这将非常有用。
:::

::: tip 提示
所有以 `spring.ai.deepseek.chat` 为前缀的属性都可以在运行时通过向 `Prompt` 调用添加请求特定的 [chat-options](#chat-options) 来覆盖。
:::

## 运行时选项 {#chat-options}

[DeepSeekChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java) 提供模型配置，例如要使用的模型、温度、频率惩罚等。

在启动时，可以通过 `DeepSeekChatModel(api, options)` 构造函数或 `spring.ai.deepseek.chat.*` 属性配置默认选项。

在运行时，您可以通过向 `Prompt` 调用添加新的请求特定选项来覆盖默认选项。
例如，要为特定请求覆盖默认模型和温度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates. Please provide the JSON response without any code block markers such as ```json```.",
        DeepSeekChatOptions.builder()
            .withModel(DeepSeekApi.ChatModel.DEEPSEEK_V4_PRO.getValue())
            .withTemperature(0.8f)
        .build()
    ));
```

::: tip 提示
除了模型特定的 [DeepSeekChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatOptions.java)，您还可以使用通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建的可移植 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例。
:::

## 示例控制器（自动配置） {#sample-controller-auto-configuration}

[创建](https://start.spring.io/) 一个新的 Spring Boot 项目，并将 `spring-ai-starter-model-deepseek` 添加到您的 pom（或 gradle）依赖中。

在 `src/main/resources` 目录下添加 `application.properties` 文件以启用和配置 DeepSeek Chat 模型：

```application.properties
spring.ai.deepseek.api-key=YOUR_API_KEY
spring.ai.deepseek.chat.model=deepseek-v4-pro
spring.ai.deepseek.chat.temperature=0.8
```

::: tip 提示
将 `api-key` 替换为您的 DeepSeek 凭据。
:::

这将创建一个 `DeepSeekChatModel` 实现，您可以将其注入到您的类中。
以下是一个使用 chat 模型进行文本生成的简单 `@Controller` 类示例。

```java
@RestController
public class ChatController {

    private final DeepSeekChatModel chatModel;

    @Autowired
    public ChatController(DeepSeekChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        var prompt = new Prompt(new UserMessage(message));
        return chatModel.stream(prompt);
    }
}
```

## 工具调用 {#tool-calling}

`DeepSeekChatModel` 支持工具调用。模型可以请求执行工具，但不会自己运行工具 — Spring AI 处理执行。

对于大多数应用程序，请使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient` — 参见 [工具调用](/spring/spring-ai/api/tools)。对于需要自己驱动循环的低级控制，请参见 [ChatModel 工具调用](/spring/spring-ai/api/tools/chatmodel-tool-calling)。

## Chat 前缀补全 {#chat-prefix-completion}

Chat 前缀补全遵循 Chat Completion API，用户提供助手的前缀消息，让模型补全消息的其余部分。

使用前缀补全时，用户必须确保消息列表中的最后一条消息是标记为前缀的 `AssistantMessage`，通过将 `DeepSeekChatModel.PREFIX_METADATA_KEY`（`deepseek.prefix`）元数据条目设置为 `true`。

以下是 chat 前缀补全的完整 Java 代码示例。在此示例中，我们将助手的前缀消息设置为 "\`\`\`python\\n" 以强制模型输出 Python 代码，并将 stop 参数设置为 ['\`'] 以防止模型提供额外的解释。

```java
@RestController
public class CodeGenerateController {

    private final DeepSeekChatModel chatModel;

    @Autowired
    public ChatController(DeepSeekChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generatePythonCode")
    public String generate(@RequestParam(value = "message", defaultValue = "Please write quick sort code") String message) {
		UserMessage userMessage = new UserMessage(message);
		Message assistantMessage = AssistantMessage.builder()
			.content("```python\\n")
			.properties(Map.of(DeepSeekChatModel.PREFIX_METADATA_KEY, true))
			.build();
		Prompt prompt = new Prompt(List.of(userMessage, assistantMessage), ChatOptions.builder().stopSequences(List.of("```")).build());
		ChatResponse response = chatModel.call(prompt);
		return response.getResult().getOutput().getText();
    }
}
```

## 推理支持 {#reasoning-support}

支持此功能的模型将其思维链内容作为 `AssistantMessage` 的 `ReasoningPart` 返回，可通过 `getReasoning()` 获取（参见 [消息部分](#message-parts)）。

```java
public void deepSeekReasoningExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    // Get the CoT content generated by the model
    AssistantMessage assistantMessage = response.getResult().getOutput();
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

### 思考模式 {#thinking-mode}

DeepSeek 模型支持思考模式和非思考模式之间的切换。
思考模式可以通过 `Thinking` 选项控制，该选项接受 `Thinking.ENABLED`（思考模式）或 `Thinking.DISABLED`（非思考模式）。
当禁用思考时，模型不会产生任何推理内容。

```java
public void deepSeekThinkingExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .thinking(Thinking.DISABLED)
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    AssistantMessage assistantMessage = response.getResult().getOutput();
    // No reasoning part is produced when thinking is disabled
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

思考模式也可以通过 `enableThinking()` 和 `disableThinking()` 构建器便捷方法切换，或通过 `spring.ai.deepseek.chat.thinking.type` 属性全局配置。

### 推理努力 {#reasoning-effort}

DeepSeek 模型允许您通过 `ReasoningEffort` 选项控制推理努力级别。
对于普通请求，`ReasoningEffort.HIGH` 是默认值，而对于复杂的 Agent 风格请求（如 Claude Code、OpenCode），会自动使用 `ReasoningEffort.MAX`。

```java
public void deepSeekReasoningEffortExample() {
    DeepSeekChatOptions promptOptions = DeepSeekChatOptions.builder()
            .reasoningEffort(ReasoningEffort.MAX)
            .build();
    Prompt prompt = new Prompt("9.11 and 9.8, which is greater?", promptOptions);
    ChatResponse response = chatModel.call(prompt);

    AssistantMessage assistantMessage = response.getResult().getOutput();
    List<ReasoningPart> reasoning = assistantMessage.getReasoning();
    String text = assistantMessage.getText();
}
```

推理努力也可以通过 `reasoningEffortHigh()` 和 `reasoningEffortMax()` 构建器便捷方法设置，或通过 `spring.ai.deepseek.chat.reasoning-effort` 属性全局配置。

## 推理模型多轮对话 {#reasoning-model-multi-round-conversation}

在每轮对话中，模型输出思维链（`reasoning_content`）和最终答案（`content`）。在下一轮对话中，前几轮的思维链不会被连接到上下文中，如下图所示：

![Multimodal Test Image](/spring/spring-ai/images/deepseek_r1_multiround_example.png)

Spring AI 将早期助手消息的推理作为 `reasoning_content` 发送回去，当请求不携带工具时 API 会忽略它。

携带工具的请求在思考模式下有所不同：根据 DeepSeek 文档，对话中的每条助手消息都必须携带其 `reasoning_content`，否则 API 可能会拒绝请求。
Spring AI 将每条助手消息的推理部分作为其 `reasoning_content` 重放（参见 [消息部分](#message-parts)），因此由 `ChatClient` 或 `ToolCallingManager` 驱动的工具调用循环可以正常工作，无论是否流式传输。
持有由其他提供商签名的推理（例如 Anthropic thinking）的对话无法以这种方式继续，因为此类推理不会被重放。
注意：只有内存中的 [chat memory](/spring/spring-ai/api/chat-memory) 仓库保留消息部分。
从任何其他仓库恢复的对话已丢失其推理，因此在思考模式下携带工具的后续请求不满足该要求。

## 消息部分 {#message-parts}

响应的每个选择是一个 `Generation`，其 `AssistantMessage` 将选择保存为有序的 [消息部分](/spring/spring-ai/api/chatmodel#message-parts)：

| DeepSeek 字段 | 消息部分 |
| --- | --- |
| `reasoning_content` | 带有推理文本但无负载的 `ReasoningPart` |
| `content` | `TextPart` |
| 工具调用 | `ToolCallPart` |

这些部分遵循该顺序：推理、文本、工具调用，这是 DeepSeek 生成它们的唯一顺序。
DeepSeek 消息的每种内容类型只有一个字段，而不是内容块列表，并且在思考模式下与工具调用交错的推理跨越多条助手消息，每个工具调用轮次一条。
内容为空的选择没有 `TextPart`，除非它没有其他部分，在这两种情况下 `getText()` 都返回空字符串。

::: info 注意
返回的消息是 `DeepSeekAssistantMessage`，它已被弃用并将被移除。
其 `getReasoningContent()` 和 `getPrefix()` 访问器是推理部分和 `DeepSeekChatModel.PREFIX_METADATA_KEY` 元数据条目的视图；请改为读取这些内容。
:::

当助手消息被发送回去时，其部分会折叠成单个 DeepSeek 消息：

- 文本部分连接成 `content`；
- 推理部分连接成 `reasoning_content`，除非其他提供商签名了其中一些（例如 Anthropic thinking），在这种情况下不会发送推理；
- `ToolCallPart` 变成 `tool_calls`；
- 任何其他部分不会被发送。

在流式传输时，每个块的推理和文本增量是带有合成索引的部分部分，以便 `MessageAggregator` 重建一个 `ReasoningPart` 和一个 `TextPart`。
当工具调用流式传输时，它的每个参数增量都会立即作为部分 `ToolCallPart` 到达，这仅适用于显示目的，不是工具调用（参见 [流式工具调用参数](/spring/spring-ai/api/tools#streaming-tool-call-arguments)）。
一旦模型完成其工具调用，还会有一个块携带它们作为完整的 `ToolCallPart`，索引与其增量相同，只有这些才会被 `getToolCalls()` 返回。

## 手动配置 {#manual-configuration}

[DeepSeekChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/DeepSeekChatModel.java) 实现了 `ChatModel` 和 `StreamingChatModel`，并使用 [低级 API](#low-level-api) 连接到 DeepSeek 服务。

将 `spring-ai-deepseek` 依赖添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-deepseek</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-deepseek'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建一个 `DeepSeekChatModel` 并使用它进行文本生成：

```java
DeepSeekApi deepSeekApi = DeepSeekApi.builder()
        .apiKey(System.getenv("DEEPSEEK_API_KEY"))
        .build();
DeepSeekChatOptions options = DeepSeekChatOptions.builder()
        .model(DeepSeekApi.ChatModel.DEEPSEEK_V4_PRO.getValue())
        .temperature(0.4)
        .maxTokens(200)
        .build();
DeepSeekChatModel chatModel = DeepSeekChatModel.builder()
        .deepSeekApi(deepSeekApi)
        .options(options)
        .build();
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// Or with streaming responses
Flux<ChatResponse> streamResponse = chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`DeepSeekChatOptions` 提供 chat 请求的配置信息。
`DeepSeekChatOptions.Builder` 是一个流式选项构建器。

### 低级 DeepSeekApi 客户端 {#low-level-api}

[DeepSeekApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java) 是用于 [DeepSeek API](https://platform.deepseek.com/api-docs/) 的轻量级 Java 客户端。

以下是一个展示如何以编程方式使用 API 的简单代码片段：

```java
DeepSeekApi deepSeekApi =
    new DeepSeekApi(System.getenv("DEEPSEEK_API_KEY"));

ChatCompletionMessage chatCompletionMessage =
    new ChatCompletionMessage("Hello world", Role.USER);

// Sync request
ResponseEntity<ChatCompletion> response = deepSeekApi.chatCompletionEntity(
    new ChatCompletionRequest(List.of(chatCompletionMessage), DeepSeekApi.ChatModel.DEEPSEEK_V4_FLASH.getValue(), 0.7, false));

// Streaming request
Flux<ChatCompletionChunk> streamResponse = deepSeekApi.chatCompletionStream(
    new ChatCompletionRequest(List.of(chatCompletionMessage), DeepSeekApi.ChatModel.DEEPSEEK_V4_FLASH.getValue(), 0.7, true));
```

`chatCompletionStream` 将流式工具调用的块合并为一个块。
`chatCompletionStreamRaw` 返回服务器发送的块，包括每个工具调用参数增量。

有关更多信息，请参阅 [DeepSeekApi.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/main/java/org/springframework/ai/deepseek/api/DeepSeekApi.java) 的 JavaDoc。

#### DeepSeekApi 示例 {#deepseekapi-samples}

- [DeepSeekApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-deepseek/src/test/java/org/springframework/ai/deepseek/api/DeepSeekApiIT.java) 测试提供了一些关于如何使用该轻量级库的通用示例。
