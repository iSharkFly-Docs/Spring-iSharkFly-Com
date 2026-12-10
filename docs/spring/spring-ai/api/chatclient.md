# Chat Client API {#ChatClient}

`ChatClient` 提供了一个流畅的 API 用于与 AI 模型进行通信。
它支持同步和流式编程模型。

::: info 注意
请参阅本文档底部的[实现说明](/spring/spring-ai/api/chatclient#_implementation_notes)，了解 `ChatClient` 中命令式和响应式编程模型的组合使用。
:::

流畅 API 提供了构建 [Prompt](/spring/spring-ai/api/prompt#_prompt) 各组成部分的方法，该 Prompt 作为输入传递给 AI 模型。
`Prompt` 包含指导 AI 模型输出和行为的指令文本。从 API 的角度来看，提示由消息集合组成。

AI 模型处理两种主要类型的消息：用户消息（来自用户的直接输入）和系统消息（由系统生成用于引导对话）。

这些消息通常包含占位符，在运行时根据用户输入进行替换，以自定义 AI 模型对用户输入的响应。

还可以指定 Prompt 选项，例如要使用的 AI 模型名称以及控制生成输出随机性或创造性的温度设置。

## 创建 ChatClient {#creating-a-chatclient}

`ChatClient` 使用 `ChatClient.Builder` 对象创建。
您可以获取任何 [ChatModel](/spring/spring-ai/api/chatmodel) Spring Boot 自动配置的自动配置 `ChatClient.Builder` 实例，或以编程方式创建一个。

### 使用自动配置的 ChatClient.Builder {#using-an-autoconfigured-chatclient-builder}

在最简单的用例中，Spring AI 提供 Spring Boot 自动配置，为您创建一个原型 `ChatClient.Builder` bean 以注入到您的类中。
以下是一个检索对简单用户请求的 `String` 响应的简单示例。

```java
@RestController
class MyController {

    private final ChatClient chatClient;

    public MyController(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    @GetMapping("/ai")
    String generation(String userInput) {
        return this.chatClient.prompt()
            .user(userInput)
            .call()
            .content();
    }
}
```

在这个简单示例中，用户输入设置了用户消息的内容。
`call()` 方法向 AI 模型发送请求，`content()` 方法将 AI 模型的响应作为 `String` 返回。

### 使用多个 Chat 模型 {#working-with-multiple-chat-models}

在单个应用程序中，有几种场景可能需要使用多个 chat 模型：

- 为不同类型的任务使用不同的模型（例如，用强大的模型处理复杂推理，用更快、更便宜的模型处理简单任务）
- 当一个模型服务不可用时实现回退机制
- 对不同模型或配置进行 A/B 测试
- 根据用户偏好为用户提供模型选择
- 组合专门的模型（一个用于代码生成，另一个用于创意内容等）

默认情况下，Spring AI 自动配置单个 `ChatClient.Builder` bean。
但是，您可能需要在应用程序中使用多个 chat 模型。
以下是处理这种场景的方法：

#### 单一模型类型的多个 ChatClient {#multiple-chatclients-with-a-single-model-type}

本节涵盖一个常见用例，即您需要创建多个 ChatClient 实例，它们都使用相同的底层模型类型但配置不同。
您可以使用自动配置的 `ChatClient.Builder`，因为它是原型作用域的，这意味着每个注入点都会创建一个新实例：

```java
@Configuration
class ChatClientConfig {

    @Bean
    ChatClient defaultChatClient(ChatClient.Builder builder) {
        return builder.build();
    }

    @Bean
    ChatClient customChatClient(ChatClient.Builder builder) {
        return builder.defaultSystem("You are a helpful assistant.").build();
    }
}
```

#### 不同模型类型的 ChatClient {#chatclients-for-different-model-types}

当使用多个 AI 模型时，您可能会想通过使用 `ChatClient.create(chatModel)` 或 `ChatClient.builder(chatModel)` 来定义单独的 `ChatClient` bean。
但是，这样做会绕过自动配置的 `ChatClient.Builder`，这意味着可观测性和 `ChatClientBuilderCustomizer` bean 会被忽略。

要保留可观测性和自定义器，您应该注入 `ChatClientBuilderConfigurer` 来创建自定义构建器。
`ChatClientBuilderConfigurer` 应用所有注册的 `ChatClientBuilderCustomizer` bean 并连接可观测性，与自动配置内部所做的一样。

当应用程序上下文中存在多个 `ChatModel` bean 时，Spring 无法无歧义地解析自动配置的 `ChatClient.Builder` bean 的 `ChatModel` 依赖项。
要解决此问题，您可以将其中一个 `ChatClient` bean 标记为 `@Primary`。如果您手动定义它们，您可能还需要将其中一个 `ChatModel` bean 标记为 `@Primary`，或者定义自己的 `ChatClient.Builder` bean 来覆盖自动配置的那个。

```java
import io.micrometer.observation.ObservationRegistry;
import org.springframework.ai.anthropic.AnthropicChatModel;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.ToolCallingAdvisor;
import org.springframework.ai.chat.client.advisor.observation.AdvisorObservationConvention;
import org.springframework.ai.chat.client.observation.ChatClientObservationConvention;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.model.chat.client.autoconfigure.ChatClientBuilderConfigurer;
import org.springframework.ai.openai.OpenAiChatModel;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

@Configuration
public class ChatClientConfig {

    @Bean
    @Primary
    public ChatClient openAiChatClient(OpenAiChatModel chatModel, ChatClientBuilderConfigurer configurer,
            ObjectProvider<ObservationRegistry> observationRegistry,
            ObjectProvider<ChatClientObservationConvention> chatClientObservationConvention,
            ObjectProvider<AdvisorObservationConvention> advisorObservationConvention,
            ObjectProvider<ToolCallingAdvisor.Builder<?>> toolCallingAdvisorBuilder) {
        return buildChatClient(chatModel, configurer, observationRegistry,
                chatClientObservationConvention, advisorObservationConvention, toolCallingAdvisorBuilder);
    }

    @Bean
    public ChatClient anthropicChatClient(AnthropicChatModel chatModel, ChatClientBuilderConfigurer configurer,
            ObjectProvider<ObservationRegistry> observationRegistry,
            ObjectProvider<ChatClientObservationConvention> chatClientObservationConvention,
            ObjectProvider<AdvisorObservationConvention> advisorObservationConvention,
            ObjectProvider<ToolCallingAdvisor.Builder<?>> toolCallingAdvisorBuilder) {
        return buildChatClient(chatModel, configurer, observationRegistry,
                chatClientObservationConvention, advisorObservationConvention, toolCallingAdvisorBuilder);
    }

    private ChatClient buildChatClient(ChatModel chatModel, ChatClientBuilderConfigurer configurer,
            ObjectProvider<ObservationRegistry> observationRegistry,
            ObjectProvider<ChatClientObservationConvention> chatClientObservationConvention,
            ObjectProvider<AdvisorObservationConvention> advisorObservationConvention,
            ObjectProvider<ToolCallingAdvisor.Builder<?>> toolCallingAdvisorBuilder) {
        ChatClient.Builder builder = ChatClient.builder(chatModel,
                observationRegistry.getIfUnique(() -> ObservationRegistry.NOOP),
                chatClientObservationConvention.getIfUnique(),
                advisorObservationConvention.getIfUnique(),
                toolCallingAdvisorBuilder.getIfAvailable());
        return configurer.configure(builder).build();
    }
}
```

然后您可以使用 `@Qualifier` 注解将这些 bean 注入到应用程序组件中：

```java
@Configuration
public class ChatClientExample {

    @Bean
    CommandLineRunner cli(
            @Qualifier("openAiChatClient") ChatClient openAiChatClient,
            @Qualifier("anthropicChatClient") ChatClient anthropicChatClient) {

        return args -> {
            var scanner = new Scanner(System.in);
            ChatClient chat;

            // Model selection
            System.out.println("\nSelect your AI model:");
            System.out.println("1. OpenAI");
            System.out.println("2. Anthropic");
            System.out.print("Enter your choice (1 or 2): ");

            String choice = scanner.nextLine().trim();

            if (choice.equals("1")) {
                chat = openAiChatClient;
                System.out.println("Using OpenAI model");
            } else {
                chat = anthropicChatClient;
                System.out.println("Using Anthropic model");
            }

            // Use the selected chat client
            System.out.print("\nEnter your question: ");
            String input = scanner.nextLine();
            String response = chat.prompt(input).call().content();
            System.out.println("ASSISTANT: " + response);

            scanner.close();
        };
    }
}
```

#### 多个 OpenAI 兼容 API 端点 {#multiple-openai-compatible-api-endpoints}

您可以使用构建器创建多个 `OpenAiChatModel` 实例来连接不同的 OpenAI 兼容 API。
当您需要与多个提供者合作时，这特别有用。

```java
@Service
public class MultiModelService {

    private static final Logger logger = LoggerFactory.getLogger(MultiModelService.class);

    public void multiClientFlow() {
        try {
            // Create a new OpenAiChatModel for Groq (Llama3)
            OpenAiChatModel groqModel = OpenAiChatModel.builder()
                .options(OpenAiChatOptions.builder()
                    .baseUrl("https://api.groq.com/openai/v1")
                    .apiKey(System.getenv("GROQ_API_KEY"))
                    .model("llama3-70b-8192")
                    .temperature(0.5)
                    .build())
                .build();

            // Create a new OpenAiChatModel for GPT-4
            OpenAiChatModel gpt4Model = OpenAiChatModel.builder()
                .options(OpenAiChatOptions.builder()
                    .baseUrl("https://api.openai.com")
                    .apiKey(System.getenv("OPENAI_API_KEY"))
                    .model("gpt-4")
                    .temperature(0.7)
                    .build())
                .build();

            // Simple prompt for both models
            String prompt = "What is the capital of France?";

            String groqResponse = ChatClient.builder(groqModel).build().prompt(prompt).call().content();
            String gpt4Response = ChatClient.builder(gpt4Model).build().prompt(prompt).call().content();

            logger.info("Groq (Llama3) response: {}", groqResponse);
            logger.info("OpenAI GPT-4 response: {}", gpt4Response);
        }
        catch (Exception e) {
            logger.error("Error in multi-client flow", e);
        }
    }
}
```

## ChatClient 流畅 API {#chatclient-fluent-api}

`ChatClient` 流畅 API 允许您通过重载的 `prompt` 方法以三种不同方式创建提示来启动流畅 API：

- `prompt()`：这个无参方法让您开始使用流畅 API，允许您构建用户、系统和提示的其他部分。
- `prompt(Prompt prompt)`：这个方法接受一个 `Prompt` 参数，让您传入使用 Prompt 的非流畅 API 创建的 `Prompt` 实例。
- `prompt(String content)`：这是一个类似于前一个重载的便捷方法。它接受用户的文本内容。

## ChatClient 响应 {#chatclient-responses}

`ChatClient` API 使用流畅 API 提供了多种格式化 AI 模型响应的方式。

### 返回 ChatResponse {#returning-a-chatresponse}

AI 模型的响应是由 `link:/spring/spring-ai/api/chatmodel#ChatResponse[ChatResponse]` 类型定义的丰富结构。
它包含有关响应生成方式的元数据，还可以包含多个响应，称为 [Generation](/spring/spring-ai/api/chatmodel#Generation)，每个都有自己的元数据。
元数据包括用于创建响应的令牌数（每个令牌大约是 3/4 个单词）。
这些信息很重要，因为托管的 AI 模型根据每个请求使用的令牌数收费。

下面展示了一个返回包含元数据的 `ChatResponse` 对象的示例，通过在 `call()` 方法后调用 `chatResponse()`。

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();
```

#### 完成原因类别 {#finish-reason-categories}

每个 `Generation` 报告模型停止的原因，使用其提供者使用的名称：`stop`、`end_turn`、`STOP`、`content_filter`、`refusal`、`SAFETY` 等。
`getFinishReason()` 返回该原始名称。
`getFinishReasonCategory()` 将其映射到每个提供者都相同的 `FinishReasonCategory`：

| 类别 | 含义 |
| --- | --- |
| `COMPLETED` | 模型完成了回答。|
| `TRUNCATED` | 长度或令牌限制截断了回答。|
| `TOOL_CALL` | 模型请求调用工具。|
| `FILTERED` | 安全过滤器停止了回答，或模型拒绝回答。|
| `OTHER` | 提供者没有共享含义的原因，或 Spring AI 不知道的原因。|
| `UNSPECIFIED` | 提供者没有给出原因。|

类别与原始完成原因一起读取：

```java
ChatResponse chatResponse = chatClient.prompt()
    .user("Tell me a joke")
    .call()
    .chatResponse();

ChatGenerationMetadata metadata = chatResponse.getResult().getMetadata();
if (metadata.getFinishReasonCategory() == FinishReasonCategory.FILTERED) {
    // A safety filter stopped the answer, or the model refused to answer.
    String reason = metadata.getFinishReason();
}
```

`ChatResponse.hasFinishReasonCategory(...)` 告知响应的任何生成是否以某个类别完成。

每个 chat 模型对自己的完成原因进行分类，因为它知道其提供者的名称含义并能看到完整的提供者响应。
这也涵盖了仅从完成原因无法判断的停止情况：

- OpenAI 在单独的字段中报告模型的拒绝，带有普通的 `stop`。
  生成是 `FILTERED`，拒绝在消息的 `refusal` 元数据中。
- Gemini 和 Ollama 在模型请求工具时报告普通停止。
  生成是 `TOOL_CALL`。

自定义 `ChatModel` 使用 `ChatGenerationMetadata.builder().finishReasonCategory(...)` 设置类别。
对于不带类别的生成，它从原始完成原因的常见名称（如 `stop`、`length` 和 `content_filter`）派生。

在流中，每个块按该块所持有的内容进行分类。
提供者分散在多个块上的停止，例如 OpenAI 的拒绝或 Gemini 的工具调用后跟带有完成原因的块，因此不是最后一个块的类别，也不是聚合响应的类别。

### 返回实体 {#returning-an-entity}

您通常希望返回从返回的 `String` 映射的实体类。
`entity()` 方法提供此功能。

例如，给定 Java 记录：

```java
record ActorFilms(String actor, List<String> movies) {}
```

您可以使用 `entity()` 方法轻松将 AI 模型的输出映射到此记录，如下所示：

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class);
```

还有一个带有签名 `entity(ParameterizedTypeReference<T> type)` 的重载 `entity` 方法，让您指定泛型 List 等类型：

```java
List<ActorFilms> actorFilms = chatClient.prompt()
    .user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorFilms>>() {});
```

#### 可靠性开关：EntityParamSpec {#reliability-switches-entityparamspec}

所有 `entity()` 重载都接受一个可选的 `Consumer<EntityParamSpec>`，它启用两个独立的、可组合的行为：

- `validateSchema()` — 根据实体 schema 验证 JSON 响应，失败时自动重试并提供错误反馈。
- `useProviderStructuredOutput()` — 将 schema 作为 API 级约束发送给提供者，而不是作为提示文本。

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

有关这些开关、支持的提供者、限制和底层转换器 API 的完整详细信息，请参阅[结构化输出](/spring/spring-ai/api/structured-output)参考。

#### 当安全过滤器停止响应时 {#when-a-safety-filter-stops-the-response}

被安全过滤器停止或模型拒绝回答的响应通常是空的、被截断的或明确的拒绝文本。
它不是所请求的实体，解析它会导致无法说明原因的错误。
当 `entity()` 转换的生成以 `FILTERED` [类别](#finish-reason-categories)完成，且其文本为空或无法转换时，`entity()` 抛出 `ContentFilteredException`：

```java
try {
    ActorFilms actorFilms = chatClient.prompt()
        .user("Generate the filmography for a random actor.")
        .call()
        .entity(ActorFilms.class);
}
catch (ContentFilteredException ex) {
    String reason = ex.getFinishReason(); // as the provider named it, for example "content_filter"
    String text = ex.getText();           // what the provider returned, possibly empty
}
```

解析错误（如果有）是异常的原因。
尽管如此仍能转换的过滤响应将作为实体返回。

guardrail advisor 的拒绝以同样的方式报告，使用 `GuardrailRefusalException`，它是 `ContentFilteredException`（参见 [Advisors](/spring/spring-ai/api/advisors)）。

`responseEntity()` 不会为过滤的响应抛出异常。
它返回带有 `null` 实体的响应，完成原因从响应中读取。
`content()`、`chatResponse()` 和流式返回提供者留下的响应。

### 流式响应 {#streaming-responses}

`stream()` 方法让您获取异步响应，如下所示：

```java
Flux<String> output = chatClient.prompt()
    .user("Tell me a joke")
    .stream()
    .content();
```

您还可以使用方法 `Flux<ChatResponse> chatResponse()` 流式传输 `ChatResponse`。

将来，我们将提供一个便捷方法，让您使用响应式 `stream()` 方法返回 Java 实体。
同时，您应该使用[结构化输出转换器](/spring/spring-ai/api/structured-output/converters)显式转换聚合的响应，如下所示。
这也演示了在流畅 API 中使用参数，将在文档的后面部分详细讨论。

```java
var converter = new BeanOutputConverter<>(new ParameterizedTypeReference<List<ActorsFilms>>() {});

Flux<String> flux = this.chatClient.prompt()
    .user(u -> u.text("""
                        Generate the filmography for a random actor.
                        {format}
                      """)
            .param("format", this.converter.getFormat()))
    .stream()
    .content();

String content = this.flux.collectList().block().stream().collect(Collectors.joining());

List<ActorsFilms> actorFilms = this.converter.convert(this.content);
```

## 提示模板 {#prompt-templates}

`ChatClient` 流畅 API 让您提供带有在运行时替换的变量的用户和系统文本作为模板。

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by {composer}")
            .param("composer", "John Williams"))
    .call()
    .content();
```

在内部，ChatClient 使用 `PromptTemplate` 类处理用户和系统文本，并依赖给定的 `TemplateRenderer` 实现在运行时用提供的值替换变量。
默认情况下，Spring AI 使用 `StTemplateRenderer` 实现，它基于 Terence Parr 开发的开源 [StringTemplate](https://www.stringtemplate.org/) 引擎。

Spring AI 还为不需要模板处理的情况提供了 `NoOpTemplateRenderer`。

::: info 注意
直接在 `ChatClient` 上配置的 `TemplateRenderer`（通过 `.templateRenderer()`）仅适用于直接在 `ChatClient` 构建器链中定义的提示内容（例如，通过 `.user()`、`.system()`）。
它**不会**影响 `QuestionAnswerAdvisor` 等 [Advisors](/spring/spring-ai/api/retrieval-augmented-generation#_questionansweradvisor) 内部使用的模板，这些 Advisors 有自己的模板自定义机制（参见[自定义 Advisor 模板](/spring/spring-ai/api/retrieval-augmented-generation#_custom_template)）。
:::

如果您更愿意使用不同的模板引擎，您可以直接向 ChatClient 提供 `TemplateRenderer` 接口的自定义实现。您也可以继续使用默认的 `StTemplateRenderer`，但使用自定义配置。

例如，默认情况下，模板变量由 `{}` 语法标识。
如果您计划在提示中包含 JSON，您可能想使用不同的语法以避免与 JSON 语法冲突。例如，您可以使用 `<` 和 `>` 分隔符。

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by <composer>")
            .param("composer", "John Williams"))
    .templateRenderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .call()
    .content();
```

## call() 返回值 {#call-return-values}

在 `ChatClient` 上指定 `call()` 方法后，响应类型有几个不同的选项。

- `String content()`：返回响应的 String 内容

- `ChatResponse chatResponse()`：返回包含多个生成和响应元数据的 `ChatResponse` 对象，例如用于创建响应的令牌数。

- `ChatClientResponse chatClientResponse()`：返回一个 `ChatClientResponse` 对象，包含 `ChatResponse` 对象和 ChatClient 执行上下文，让您访问在 advisor 执行过程中使用的额外数据（例如 RAG 流程中检索到的相关文档）。

- `entity()` 返回 Java 类型

  - `entity(ParameterizedTypeReference<T> type)`：用于返回实体类型的 `Collection`。
  - `entity(Class<T> type)`：用于返回特定的实体类型。
  - `entity(StructuredOutputConverter<T> structuredOutputConverter)`：用于指定 `StructuredOutputConverter` 实例将 `String` 转换为实体类型。
  - `entity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`：如上，带有可选的 [EntityParamSpec](/spring/spring-ai/api/chatclient#_entityparamspec) 配置。
  - `entity(Class<T> type, Consumer<EntityParamSpec> spec)`：如上，带有可选的 [EntityParamSpec](/spring/spring-ai/api/chatclient#_entityparamspec) 配置。
  - `entity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`：如上，带有可选的 [EntityParamSpec](/spring/spring-ai/api/chatclient#_entityparamspec) 配置。

- `responseEntity()` 同时返回 `ChatResponse` 和 Java 类型。当您需要在单次调用中访问完整的 AI 模型响应（带有元数据和生成）和结构化输出实体时，这非常有用。

  - `responseEntity(Class<T> type)`：用于返回包含完整 `ChatResponse` 对象和特定实体类型的 `ResponseEntity`。
  - `responseEntity(Class<T> type, Consumer<EntityParamSpec> spec)`：如上，带有可选的 [EntityParamSpec](/spring/spring-ai/api/chatclient#_entityparamspec) 配置。
  - `responseEntity(ParameterizedTypeReference<T> type)`：用于返回包含完整 `ChatResponse` 对象和实体类型 `Collection` 的 `ResponseEntity`。
  - `responseEntity(ParameterizedTypeReference<T> type, Consumer<EntityParamSpec> spec)`：如上，带有可选的 [EntityParamSpec](/spring/spring-ai/api/chatclient#_entityparamspec) 配置。
  - `responseEntity(StructuredOutputConverter<T> structuredOutputConverter)`：用于返回包含完整 `ChatResponse` 对象和使用指定 `StructuredOutputConverter` 转换的实体的 `ResponseEntity`。
  - `responseEntity(StructuredOutputConverter<T> converter, Consumer<EntityParamSpec> spec)`：如上，带有可选的 [EntityParamSpec](/spring/spring-ai/api/chatclient#_entityparamspec) 配置。

您也可以调用 `stream()` 方法而不是 `call()`。

::: info 注意
调用 `call()` 方法实际上不会触发 AI 模型执行。相反，它只是指示 Spring AI 是使用同步调用还是流式调用。
实际的 AI 模型调用发生在调用 `content()`、`chatResponse()` 和 `responseEntity()` 等方法时。
:::

## stream() 返回值 {#stream-return-values}

在 `ChatClient` 上指定 `stream()` 方法后，响应类型有几个选项：

- `Flux<String> content()`：返回 AI 模型生成的字符串的 `Flux`。
- `Flux<ChatResponse> chatResponse()`：返回 `ChatResponse` 对象的 `Flux`，其中包含有关响应的额外元数据。
- `Flux<ChatClientResponse> chatClientResponse()`：返回 `ChatClientResponse` 对象的 `Flux`，包含 `ChatResponse` 对象和 ChatClient 执行上下文，让您访问在 advisor 执行过程中使用的额外数据（例如 RAG 流程中检索到的相关文档）。

## 消息元数据 {#message-metadata}

ChatClient 支持向用户消息和系统消息添加元数据。
元数据提供有关消息的额外上下文和信息，可供 AI 模型或下游处理使用。

### 向用户消息添加元数据 {#adding-metadata-to-user-messages}

您可以使用 `metadata()` 方法向用户消息添加元数据：

```java
// Adding individual metadata key-value pairs
String response = chatClient.prompt()
    .user(u -> u.text("What's the weather like?")
        .metadata("messageId", "msg-123")
        .metadata("userId", "user-456")
        .metadata("priority", "high"))
    .call()
    .content();

// Adding multiple metadata entries at once
Map<String, Object> userMetadata = Map.of(
    "messageId", "msg-123",
    "userId", "user-456",
    "timestamp", System.currentTimeMillis()
);

String response = chatClient.prompt()
    .user(u -> u.text("What's the weather like?")
        .metadata(userMetadata))
    .call()
    .content();
```

### 向系统消息添加元数据 {#adding-metadata-to-system-messages}

同样，您可以向系统消息添加元数据：

```java
// Adding metadata to system messages
String response = chatClient.prompt()
    .system(s -> s.text("You are a helpful assistant.")
        .metadata("version", "1.0")
        .metadata("model", "gpt-4"))
    .user("Tell me a joke")
    .call()
    .content();
```

### 默认元数据支持 {#default-metadata-support}

您还可以在 ChatClient 构建器级别配置默认元数据：

```java
@Configuration
class Config {
    @Bean
    ChatClient chatClient(ChatClient.Builder builder) {
        return builder
            .defaultSystem(s -> s.text("You are a helpful assistant")
                .metadata("assistantType", "general")
                .metadata("version", "1.0"))
            .defaultUser(u -> u.text("Default user context")
                .metadata("sessionId", "default-session"))
            .build();
    }
}
```

### 元数据验证 {#metadata-validation}

ChatClient 验证元数据以确保数据完整性：

- 元数据键不能为 null 或空
- 元数据值不能为 null
- 传递 Map 时，键和值都不能包含 null 元素

```java
// This will throw an IllegalArgumentException
chatClient.prompt()
    .user(u -> u.text("Hello")
        .metadata(null, "value"))  // Invalid: null key
    .call()
    .content();

// This will also throw an IllegalArgumentException
chatClient.prompt()
    .user(u -> u.text("Hello")
        .metadata("key", null))    // Invalid: null value
    .call()
    .content();
```

### 访问元数据 {#accessing-metadata}

元数据包含在生成的 UserMessage 和 SystemMessage 对象中，可以通过消息的 `getMetadata()` 方法访问。
这在处理 advisor 中的消息或检查对话历史时特别有用。

## 使用默认值 {#using-defaults}

在 `@Configuration` 类中创建带有默认系统文本的 `ChatClient` 可以简化运行时代码。
通过设置默认值，您在调用 `ChatClient` 时只需要指定用户文本，无需在运行时代码路径中为每个请求设置系统文本。

### 默认系统文本 {#default-system-text}

在以下示例中，我们将配置系统文本始终以海盗的声音回复。
为了避免在运行时代码中重复系统文本，我们将在 `@Configuration` 类中创建一个 `ChatClient` 实例。

```java
@Configuration
class Config {

    @Bean
    ChatClient chatClient(ChatClient.Builder builder) {
        return builder.defaultSystem("You are a friendly chat bot that answers question in the voice of a Pirate")
                .build();
    }

}
```

以及调用它的 `@RestController`：

```java
@RestController
class AIController {

	private final ChatClient chatClient;

	AIController(ChatClient chatClient) {
		this.chatClient = chatClient;
	}

	@GetMapping("/ai/simple")
	public Map<String, String> completion(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
		return Map.of("completion", this.chatClient.prompt().user(message).call().content());
	}
}
```

通过 curl 调用应用程序端点时，结果是：

```bash
❯ curl localhost:8080/ai/simple
{"completion":"Why did the pirate go to the comedy club? To hear some arrr-rated jokes! Arrr, matey!"}
```

### 带参数的默认系统文本 {#default-system-text-with-parameters}

在以下示例中，我们将在系统文本中使用占位符，以便在运行时而非设计时指定完成的声音。

```java
@Configuration
class Config {

    @Bean
    ChatClient chatClient(ChatClient.Builder builder) {
        return builder.defaultSystem("You are a friendly chat bot that answers question in the voice of a {voice}")
                .build();
    }

}
```

```java
@RestController
class AIController {
	private final ChatClient chatClient;

	AIController(ChatClient chatClient) {
		this.chatClient = chatClient;
	}

	@GetMapping("/ai")
	Map<String, String> completion(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message, String voice) {
		return Map.of("completion",
				this.chatClient.prompt()
						.system(sp -> sp.param("voice", voice))
						.user(message)
						.call()
						.content());
	}

}
```

通过 httpie 调用应用程序端点时，结果是：

```
http localhost:8080/ai voice=='Robert DeNiro'
{
    "completion": "You talkin' to me? Okay, here's a joke for ya: Why couldn't the bicycle stand up by itself? Because it was two tired! Classic, right?"
}
```

### 其他默认值 {#other-defaults}

在 `ChatClient.Builder` 级别，您可以指定默认提示配置。

- `defaultOptions(ChatOptions chatOptions)`：传入 `ChatOptions` 类中定义的可移植选项或模型特定选项，如 `OpenAiChatOptions` 中的选项。
  有关模型特定 `ChatOptions` 实现的更多信息，请参阅 JavaDocs。
- `defaultTools(Object... tools)`：注册一个或多个默认工具，这些工具将对每个请求可用。接受 `ToolCallback`、`ToolCallbackProvider` 或带有 `@Tool` 注解方法的 POJO 的异构混合。
- `defaultToolContext(Map<String, Object> toolContext)`：设置工具执行的默认上下文。
- `defaultSystem(String text)`、`defaultSystem(Resource text)`、`defaultSystem(Consumer<PromptSystemSpec> systemSpecConsumer)`：这些方法让您定义默认系统文本。
- `defaultUser(String text)`、`defaultUser(Resource text)`、`defaultUser(Consumer<UserSpec> userSpecConsumer)`：这些方法让您定义用户文本。
  `Consumer<UserSpec>` 允许您使用 lambda 指定用户文本和任何默认参数。
- `defaultTemplateRenderer(TemplateRenderer templateRenderer)`：设置提示模板的默认 `TemplateRenderer`。
- `defaultAdvisors(Advisor... advisor)`、`defaultAdvisors(List<Advisor> advisors)`：Advisor 允许修改用于创建 `Prompt` 的数据。
  `QuestionAnswerAdvisor` 实现通过将上下文信息附加到提示来启用 `检索增强生成` 模式。
- `defaultAdvisors(Consumer<AdvisorSpec> advisorSpecConsumer)`：此方法允许您定义一个 `Consumer` 来使用 `AdvisorSpec` 配置多个 advisor。Advisor 可以修改用于创建最终 `Prompt` 的数据。
  `Consumer<AdvisorSpec>` 让您指定 lambda 来添加 advisor，如 `QuestionAnswerAdvisor`，它通过根据用户文本附加相关上下文信息来支持 `检索增强生成`。

您可以在运行时使用不带 `default` 前缀的相应方法覆盖这些默认值。

- `options(ChatOptions.Builder optionsCustomizer)`
- `tools(Object... tools)`
- `toolContext(Map<String, Object> toolContext)`
- `messages(Message... messages)`、`messages(List<Message> messages)`
- `system(String text)`、`system(Resource text)`、`system(Consumer<PromptSystemSpec> systemSpecConsumer)`
- `user(String text)`、`user(Resource text)`、`user(Consumer<UserSpec> userSpecConsumer)`
- `templateRenderer(TemplateRenderer templateRenderer)`
- `advisors(Advisor... advisor)`、`advisors(List<Advisor> advisors)`
- `advisors(Consumer<AdvisorSpec> advisorSpecConsumer)`

![chat client options merging](/spring/spring-ai/images/chat-client-options-merging.png)

## 变更 ChatClient {#mutating-the-chatclient}

您可以使用 `mutate()` 方法从现有实例创建带有复制设置的新 `ChatClient`（或 `ChatClientRequestSpec`）：

- 在 `ChatClient` 上：`Builder mutate()` 返回一个使用客户端默认设置初始化的 `ChatClient.Builder`。
- 在 `ChatClientRequestSpec` 上：`Builder mutate()` 返回一个使用请求当前设置初始化的 `ChatClient.Builder`。

这对于创建派生客户端或请求而无需重新定义所有选项很有用。

## Advisors {#advisors}

[Advisors API](/spring/spring-ai/api/advisors) 提供了一种灵活而强大的方式来拦截、修改和增强 Spring 应用程序中的 AI 驱动交互。

调用带有用户文本的 AI 模型时，一个常见的模式是使用上下文数据附加或增强提示。

这些上下文数据可以是不同类型的。常见类型包括：

- **您自己的数据**：这是 AI 模型未经训练的数据。
  即使模型见过类似数据，附加的上下文数据在生成响应时具有优先权。
- **对话历史**：Chat 模型的 API 是无状态的。
  如果您告诉 AI 模型您的名字，它不会在后续交互中记住。
  必须随每个请求发送对话历史，以确保在生成响应时考虑先前的交互。

### ChatClient 中的 Advisor 配置 {#advisor-configuration-in-chatclient}

ChatClient 流畅 API 提供了一个 `AdvisorSpec` 接口用于配置 advisor。
此接口提供添加参数、一次设置多个参数以及向链中添加一个或多个 advisor 的方法。

```java
interface AdvisorSpec {
    AdvisorSpec param(String k, Object v);
    AdvisorSpec params(Map<String, Object> p);
    AdvisorSpec advisors(Advisor... advisors);
    AdvisorSpec advisors(List<Advisor> advisors);
}
```

::: warning 警告
advisor 添加到链中的顺序至关重要，因为它决定了它们的执行顺序。
每个 advisor 以某种方式修改提示或上下文，一个 advisor 所做的更改会传递给链中的下一个。
:::

```java
ChatClient.builder(chatModel)
    .build()
    .prompt()
    .advisors(a -> a
        .advisors(
            MessageChatMemoryAdvisor.builder(chatMemory).build(),
            QuestionAnswerAdvisor.builder(vectorStore).build()
        )
        .param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .user(userText)
    .call()
    .content();
```

在此配置中，`MessageChatMemoryAdvisor` 将首先执行，将对话历史添加到提示中。
然后，`QuestionAnswerAdvisor` 将根据用户的问题和添加的对话历史执行搜索，可能提供更相关的结果。

::: info 注意
`MemoryAdvisor.CONVERSATION_ID` 必须通过 `.param()` 在每次使用 memory advisor 的调用中提供。省略它会在运行时抛出 `IllegalArgumentException`。
:::

[了解 Question Answer Advisor](/spring/spring-ai/api/retrieval-augmented-generation#_questionansweradvisor)

### 检索增强生成 {#retrieval-augmented-generation}

请参阅[检索增强生成](/spring/spring-ai/api/retrieval-augmented-generation)指南。

### 日志记录 {#logging}

`SimpleLoggerAdvisor` 是一个 advisor，记录 `ChatClient` 的 `request` 和 `response` 数据。
这对于调试和监控您的 AI 交互很有用。

::: tip 提示
Spring AI 支持 LLM 和向量存储交互的可观测性。
有关更多信息，请参阅[可观测性](/spring/spring-ai/observability/)指南。
:::

要启用日志记录，在创建 ChatClient 时将 `SimpleLoggerAdvisor` 添加到 advisor 链中。
建议将其添加到链的末尾：

```java
ChatResponse response = ChatClient.create(chatModel).prompt()
        .advisors(new SimpleLoggerAdvisor())
        .user("Tell me a joke?")
        .call()
        .chatResponse();
```

要查看日志，将 advisor 包的日志级别设置为 `DEBUG`：

```
logging.level.org.springframework.ai.chat.client.advisor=DEBUG
```

将此添加到您的 `application.properties` 或 `application.yaml` 文件。

您可以使用以下构造函数自定义从 `AdvisedRequest` 和 `ChatResponse` 记录的数据：

```java
SimpleLoggerAdvisor(
    Function<ChatClientRequest, String> requestToString,
    Function<ChatResponse, String> responseToString,
    int order
)
```

示例用法：

```java
SimpleLoggerAdvisor customLogger = new SimpleLoggerAdvisor(
    request -> "Custom request: " + request.prompt().getUserMessage(),
    response -> "Custom response: " + response.getResult(),
    0
);
```

这允许您根据特定需求定制记录的信息。

::: tip 提示
在生产环境中记录敏感信息时要小心。
:::

### 工具调用 {#tool-calling}

除非显式禁用自动注册（见下文），`ChatClient` 总是在 advisor 链中自动注册一个 `ToolCallingAdvisor`。
这确保了即使在调用中没有配置静态工具，由另一个 advisor 在运行时动态注入的工具也能正确处理。

```java
String response = ChatClient.builder(chatModel)
    .build()
    .prompt("What day is tomorrow?")
    .tools(new DateTimeTools())   // ToolCallingAdvisor is auto-registered
    .call()
    .content();
```

默认情况下，`ToolCallingAdvisor` 在 `Ordered.HIGHEST_PRECEDENCE + 300` 注册。

#### 禁用自动注册 {#disabling-auto-registration}

##### 全局（所有调用） {#globally-all-calls}

设置 `spring.ai.chat.client.tool-calling.enabled=false` 以禁用自动配置的 `ChatClient` 的所有调用的自动注册：

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

设置此属性后，工具仍会作为定义发送到 AI 模型，但响应中的工具调用不会自动执行。
使用[用户控制的工具执行](/spring/spring-ai/api/tools#user-controlled-tool-execution)自行驱动循环。

##### 每次调用 {#per-call}

您可以使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 为单次调用禁用自动注册：

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .content();
```

或者您可以提供自己的 `ToolCallingAdvisor`（或任何其他实现 `ToolAdvisor` 的 advisor）——在这种情况下，自动注册会自动被抑制，因为链中已经包含一个 `ToolAdvisor`。

您可以通过 `.advisors()` 传递自定义 advisor：

```java
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .advisors(customAdvisor)    // auto-registration suppressed
    .call()
    .content();
```

#### 自定义默认 ToolCallingAdvisor {#customizing-the-default-toolcallingadvisor}

`spring.ai.chat.client.tool-calling.*` 属性控制自动配置的 `ToolCallingAdvisor`：

| 属性 | 默认值 | 描述 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-calling.enabled` | `true` | 设置为 `false` 以禁用所有调用的 `ToolCallingAdvisor` 自动注册。工具仍会发送到模型，但工具调用不会自动执行。|
| `spring.ai.chat.client.tool-calling.advisor-order` | `Ordered.HIGHEST_PRECEDENCE + 300` | 自动注册的 `ToolCallingAdvisor` 在 advisor 链中的位置。|

##### Spring Boot：advisor 顺序属性 {#spring-boot-advisor-order-property}

调整自动注册 advisor 的最简单方法是通过 `spring.ai.chat.client.tool-calling.advisor-order` 属性。
它控制 `ToolCallingAdvisor` 在 advisor 链中插入的位置：

```properties
spring.ai.chat.client.tool-calling.advisor-order=0
```

该值必须低于应该在工具调用循环*内部*运行的任何 advisor 的顺序（即在每次迭代中重复），并且高于应该在循环*外部*运行的任何 advisor 的顺序（即每个用户请求只执行一次）。
默认值是 `ToolCallingAdvisor.DEFAULT_ORDER`。

##### Spring Boot：用户控制的工具执行 {#spring-boot-user-controlled-tool-execution}

要观察工具调用循环的每次迭代——例如将中间块转发到 UI——使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 按调用禁用自动注册的 advisor 并自己驱动循环。
参见[用户控制的工具执行——使用 ChatClient](/spring/spring-ai/api/tools#user-controlled-tool-execution) 获取完整示例。

##### Spring Boot：自定义 `MessageChatMemoryAdvisor` bean {#spring-boot-custom-267-bean}

对于更深入的自定义——例如提供自定义 `ToolCallingManager`——声明一个 `ToolCallingAdvisor.Builder<?>` bean。
Spring Boot 对自动配置 bean 的 `@ConditionalOnMissingBean` 意味着您的 bean 具有优先权：

```java
@Bean
ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager myToolCallingManager) {
    return ToolCallingAdvisor.builder()
        .toolCallingManager(myToolCallingManager)
        .advisorOrder(Ordered.LOWEST_PRECEDENCE);
}
```

然后 `ChatClient.Builder` bean 自动连接此自定义构建器。

##### 不使用 Spring Boot {#without-spring-boot}

不使用 Spring Boot 自动配置时，直接将预配置的 `ToolCallingAdvisor.Builder` 传递给 `ChatClient.builder()`：

```java
ToolCallingManager customManager = ToolCallingManager.builder()
    // custom resolver, exception processor, etc.
    .build();

ChatClient chatClient = ChatClient
    .builder(chatModel, observationRegistry, null, null,
            ToolCallingAdvisor.builder().toolCallingManager(customManager))
    .build();

// Every prompt that registers tools will use customManager in the auto-registered advisor
chatClient.prompt("What day is tomorrow?")
    .tools(new DateTimeTools())
    .call()
    .content();
```

#### ToolAdvisor 标记接口 {#tooladvisor-marker-interface}

`ToolAdvisor` 是一个标记接口，向 `ChatClient` 表明 advisor 链已经处理工具执行。在自定义 advisor 上实现此接口可防止自动注册第二个 `ToolCallingAdvisor`。

有关更多详细信息，请参见[扩展循环：自定义 ToolAdvisor](/spring/spring-ai/api/tools#extending-the-loop)。

## 聊天记忆 {#chat-memory}

::: info 注意
`MessageChatMemoryAdvisor` 和 `ChatMemory` API 自 2.1.0 起已弃用，计划在 3.0.0 中移除，取而代之的是[会话记忆](/spring/spring-ai/api/session)；参见[迁移到会话记忆](/spring/spring-ai/api/chat-memory#chat-memory-migration)。
:::

`ChatMemory` 接口表示聊天对话记忆的存储。
它提供向对话添加消息、从对话检索消息以及清除对话历史的方法。

目前有一个内置实现：`MessageWindowChatMemory`。

`MessageWindowChatMemory` 是一个聊天记忆实现，它维护最多指定最大大小（默认：20 条消息）的消息窗口。
当消息数超过此限制时，较旧的消息会被驱逐，但系统消息会被保留。
如果添加新的系统消息，所有先前的系统消息都会从记忆中移除。
这确保了最新的上下文始终可用于对话，同时保持记忆使用有界。

`MessageWindowChatMemory` 由 `ChatMemoryRepository` 抽象支持，该抽象提供聊天对话记忆的存储实现。
有几个可用的实现，包括 `InMemoryChatMemoryRepository`、`JdbcChatMemoryRepository`、`CassandraChatMemoryRepository`、`Neo4jChatMemoryRepository`、`MongoChatMemoryRepository` 和 `RedisChatMemoryRepository`。

::: warning 警告
`MemoryAdvisor.CONVERSATION_ID` 参数对于所有 memory advisor 都是**必需的**。它必须通过 `.advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))` 在每次调用时提供。省略它会抛出 `IllegalArgumentException`。没有默认的对话 ID。
:::

有关更多详细信息和使用示例，请参阅[聊天记忆](/spring/spring-ai/api/chat-memory)文档。

### MemoryAdvisor 标记接口 {#memoryadvisor-marker-interface}

`MemoryAdvisor` 是由 `BaseChatMemoryAdvisor` 扩展的标记接口。
`DefaultChatClient` 使用此标记在自动注册逻辑中检测下游 memory advisor。

不扩展 `BaseChatMemoryAdvisor` 但应参与此检测的自定义 memory advisor 应该实现 `MemoryAdvisor`。

## 实现说明 {#implementation-notes}

`ChatClient` 中命令式和响应式编程模型的组合使用是 API 的独特方面。
通常应用程序要么是响应式的，要么是命令式的，而不是两者兼有。

- 自定义 Model 实现的 HTTP 客户端交互时，必须同时配置 RestClient 和 WebClient。
- 流式传输仅通过响应式栈支持。
  命令式应用程序必须为此包含响应式栈（例如 spring-boot-starter-webflux）。
- 非流式传输仅通过 Servlet 栈支持。
  响应式应用程序必须为此包含 Servlet 栈（例如 spring-boot-starter-web）并预期某些调用会阻塞。
- 工具调用是命令式的，导致阻塞工作流。
  这也导致部分/中断的 Micrometer observations（例如 ChatClient span 和工具调用 span 未连接，前者因此保持不完整）。
- 内置 advisor 对标准调用执行阻塞操作，对流式调用执行非阻塞操作。
  用于 advisor 流式调用的 Reactor Scheduler 可以通过每个 Advisor 类的 Builder 进行配置。
