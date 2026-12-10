# OpenAI Decision 模型

Spring AI 通过 [Decision 模型](/spring/spring-ai/api/decision) API 支持 [OpenAI Decisions API](https://developers.openai.com/api/reference/resources/decisions/methods/create)。
Decision 模型从一组已知的可能结果中选择一个结果，例如是或否、几个类别之一或量表上的一个级别，并告诉您每个结果的可能性。

`OpenAiDecisionModel` 使用 Decisions API，这是一个与聊天补全分开的端点。
默认情况下，它使用 `gpt-6-luna` 模型。

## 先决条件 {#prerequisites}

1. 创建 OpenAI 账户并获取 API 密钥。
   您可以在 [OpenAI 注册页面](https://platform.openai.com/signup)注册，并在 [API 密钥页面](https://platform.openai.com/account/api-keys)创建 API 密钥。
2. 将 Spring AI OpenAI starter 添加到您的项目，如[自动配置](#auto-configuration)中所述。

## 自动配置 {#auto-configuration}

Spring AI 为 OpenAI decision 模型提供 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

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

如果您的应用程序不使用 decision 模型，请使用 `spring.ai.model.decision=none` 关闭其自动配置，如 [decision-properties](#decision-properties) 中所述。

### 连接属性 {#connection-properties}

前缀 `spring.ai.openai` 是用于配置与 OpenAI 连接的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.openai.base-url | 要连接的 URL。 | `https://api.openai.com` |
| spring.ai.openai.api-key | API 密钥。 | \- |
| spring.ai.openai.organization-id | 用于请求的组织（如果有）。 | \- |
| spring.ai.openai.timeout | OpenAI 客户端的请求超时。 | `60s` |
| spring.ai.openai.max-retries | OpenAI 客户端的最大重试次数。 | `3` |
| spring.ai.openai.proxy | OpenAI 客户端的代理设置。 | \- |
| spring.ai.openai.custom-headers | 添加到 OpenAI 客户端请求的自定义 HTTP 头。 | 空 |
| spring.ai.openai.connection-pool-metrics-enabled | 是否为 OkHttp 客户端启用连接池指标。 | `false` |

### Decision 属性 {#decision-properties}

::: info 注意
`spring.ai.model.decision` 属性启用和禁用 decision 自动配置。

要启用它，请设置 `spring.ai.model.decision=openai`（这是默认值）。

要禁用它，请设置 `spring.ai.model.decision=none`，或任何与 `openai` 不匹配的值。
:::

前缀 `spring.ai.openai.decision` 是用于配置 OpenAI decision 模型的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.model.decision | 启用 OpenAI decision 模型。 | `openai` |
| spring.ai.openai.decision.base-url | 要连接的 URL。 | `https://api.openai.com` |
| spring.ai.openai.decision.api-key | API 密钥。 | \- |
| spring.ai.openai.decision.organization-id | 用于请求的组织（如果有）。 | \- |
| spring.ai.openai.decision.model | 用于调节的模型名称。 | `gpt-6-luna` |
| spring.ai.openai.decision.safety-identifier | 最终用户的稳定标识符，发送给 OpenAI 以帮助检测滥用。 | \- |

::: info 注意
当设置了 `spring.ai.openai.decision.base-url`、`spring.ai.openai.decision.api-key` 和 `spring.ai.openai.decision.organization-id` 属性时，它们优先于通用的 `spring.ai.openai` 属性。
当您为不同的模型使用不同的 OpenAI 账户时，这很有用。
:::

::: tip 提示
您可以使用 `DecisionPrompt` 的 [decision-options](#decision-options) 在一次调用中更改 `spring.ai.openai.decision.model` 和 `spring.ai.openai.decision.safety-identifier` 属性。
:::

## 运行时选项 {#decision-options}

`OpenAiDecisionOptions` 类保存 decision 调用的设置。
启动时，模型使用 `spring.ai.openai.decision` 属性的设置。
您可以通过在提示上设置选项来为一次调用更改其中的一些：

```java
DecisionResponse response = openAiDecisionModel.call(DecisionPrompt.builder()
    .text("My new headphones arrived yesterday, but the left side doesn't work. Can I get my money back?")
    .question("defect", YesNoQuestion.builder()
        .text("Does the customer report a defect?")
        .whenYes("Part of the item does not work as it should")
        .whenNo("The item works, and the message is about something else")
        .build())
    .question("topic", ChoiceQuestion.builder()
        .text("What is the message about?")
        .option("delivery", "Where an order is, or when it will arrive")
        .option("product", "A problem with an item the customer received")
        .option("account", "Login, address or payment details")
        .option("other", "None of the above")
        .build())
    .question("satisfaction", ScoreQuestion.of("How satisfied is the customer?", "unhappy", "neutral", "happy"))

    .options(OpenAiDecisionOptions.builder()
        .model("gpt-6-luna")
        .safetyIdentifier("user-12345")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

当您只更改模型时，可移植的 `DecisionOptions` 也可以工作。

在提示上，您可以设置 `model`、`safetyIdentifier`、`timeout`、`customHeaders` 和 `deploymentName`。
其他设置，如 `baseUrl`、`apiKey`、`organizationId`、`maxRetries` 和 `proxy`，在构建模型时配置客户端，因此它们对提示没有影响。

::: info 注意
`deploymentName` 和 Microsoft Foundry 及 GitHub Models 设置存在是为了与其他 OpenAI 模型保持一致。
请查阅这些平台的文档以了解它们是否提供 Decisions API。
:::

## 支持的功能 {#supported-features}

| 功能 | 支持 | 说明 |
| --- | --- | --- |
| 文本输入 | 是 |  |
| 带图像的文本 | 是 | 仅图像，且仅作为内联数据，不作为托管 URL。参见 [request-mapping](#request-mapping)。 |
| 字段输入 | 是 |  |
| 对话输入 | 是 | 工具调用和工具结果作为文本发送，推理不发送。 |
| 概率 | 是 | 适用于所有三种问题类型。 |
| 置信度 | 是 | 适用于选择和评分答案。 |
| 拒绝 | 是 | OpenAI 可以拒绝回答一个问题但仍然回答其他问题。 |
| 响应 ID | 是 | `x-request-id` 头的请求 ID。 |

## 请求映射 {#request-mapping}

每个问题在请求的 `questions` 中成为一个条目，位于问题的名称下。

| Spring AI 问题 | OpenAI 问题类型 | 说明 |
| --- | --- | --- |
| `YesNoQuestion` | `predicate` | API 没有标准字段。设置后，`whenYes` 和 `whenNo` 作为 `Answer "yes" if: ...` 和 `Answer "no" if: ...` 行添加到指令中。 |
| `ChoiceQuestion` | `choice` | 每个选项成为一个选择，带有其值和描述。OpenAI 建议使用后备选项，如 `other`，当选项不能覆盖每个输入时。 |
| `ScoreQuestion` | `score` | 每个级别成为一个级别，带有其标签和描述。 |

仅由文本组成的输入作为字符串发送。
任何其他输入作为一个用户消息发送，由以下部分组成，按顺序：

- 对于 `DecisionInput.content(...)`：其内容部分；
- 对于 `DecisionInput.fields(...)`：每个字段一个文本部分，格式为 `name: value`，映射和列表作为 JSON。
  包含内容部分的字段成为 `name:` 文本部分，后跟这些部分；
- 对于 `DecisionInput.conversation(...)`：消息角色后每个消息的部分。
  工具调用和工具结果成为额外的文本行，图像在它们出现的地方成为图像部分。

推理部分不发送。
支持的内容部分是 `TextPart` 和 `MediaPart`，唯一支持的媒体是图像。

Decisions API 仅接受图像作为内联 base64 数据 URL，而不是托管 URL。
将图像作为字节或 `Resource` 提供，例如 `MediaPart.of(new Media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("photo.png")))`。
持有托管 URL 的 `Media` 会被拒绝。

## 响应映射 {#response-mapping}

`predicate` 答案成为 `YesNoAnswer`，`choice` 答案成为 `ChoiceAnswer`，`score` 答案成为 `ScoreAnswer`。
被拒绝的问题获得 `RefusalAnswer`。

回答的模型和令牌使用情况来自响应体。
使用情况包括缓存和缓存写入输入令牌。

Decisions API 在响应体中不返回 ID。
相反，Spring AI 将 `x-request-id` 头的请求 ID 记录为响应的 ID。
您可以从 `response.getMetadata().getId()` 和 `gen_ai.response.id` 观测键获取它。
当您联系 OpenAI 询问决策时，请使用此 ID。

## 可观测性 {#observability}

Spring AI 将调用观测为 `decision` 操作，`gen_ai.system` 键为 `openai`。
参见 [Decision Model 可观测性](/spring/spring-ai/observability/#_decision_model)。

## 示例控制器 {#sample-controller}

starter 创建一个 `DecisionModel` bean，您可以将其注入到您的类中。
这是一个简单的 `@RestController`，使用它来分类客户消息：

```java
@RestController
public class DecisionController {

    private final DecisionModel decisionModel;

    public DecisionController(DecisionModel decisionModel) {
        this.decisionModel = decisionModel;
    }

    @GetMapping("/ai/decision")
    public Map<String, Object> triage(@RequestParam(value = "message",
            defaultValue = "Where is my order? I ordered it two weeks ago.") String message) {
        DecisionResponse response = this.decisionModel.call(DecisionPrompt.builder()
            .text(message)
            .question("defect", YesNoQuestion.of("Does the customer report a defect?"))
            .question("topic", ChoiceQuestion.of("What is the message about?",
                    "delivery", "product", "account", "other"))
            .build());
        return Map.of("defect", response.getYesNo("defect").isYes(),
                "topic", response.getChoice("topic").getValue());
    }

}
```

## 手动配置 {#manual-configuration}

如果您不使用 Spring Boot，您可以自己配置 `OpenAiDecisionModel`。
将 `spring-ai-openai` 依赖项添加到您的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```
:::

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件。
:::

然后创建一个 `OpenAiDecisionModel`，并使用它来分类客户消息：

```java
OpenAiDecisionModel decisionModel = OpenAiDecisionModel.builder()
    .options(OpenAiDecisionOptions.builder()
        .apiKey(System.getenv("OPENAI_API_KEY"))
        .model("gpt-6-luna")
        .build())
    .build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

## 自定义 HTTP 客户端 {#customizing-the-http-client}

Spring AI 在底层使用官方的 `openai-java` SDK，并使用由 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端配置其 HTTP 传输。
您可以通过暴露一个或多个 `OpenAiHttpClientBuilderCustomizer` bean 在底层 `OkHttpClient` 创建之前拦截该构建器。
每个定制器接收每个 OpenAI 模型（chat、embedding、image、audio、moderation）使用的相同构建器，因此定制统一应用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传播头、自定义日志记录）；
- 交换调度器 `ExecutorService`（例如，通过虚拟线程路由异步 I/O）；
- 配置构建器公开的代理、SSL、主机名验证或连接池大小。

当存在多个定制器时，它们按 `@Order` / `Ordered` 顺序应用，在 Spring AI 自己的默认值之后，因此用户代码获胜。

通过 `OpenAi*Model.Builder` 手动连接模型时，可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 示例代码 {#example-code}

`OpenAiDecisionModelIT` 测试有更多关于如何使用 OpenAI decision 模型的示例。
