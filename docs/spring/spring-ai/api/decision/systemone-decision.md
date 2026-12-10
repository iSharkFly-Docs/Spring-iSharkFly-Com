# System One Decision 模型

Spring AI 通过 [Decision 模型](/spring/spring-ai/api/decision) API 支持 System One 协议。
Decision 模型从一组已知的可能结果中选择一个结果，例如是或否、几个类别之一或量表上的一个级别，并告诉您每个结果的可能性。

System One 是 [TypeSafe](https://www.typesafe.ai) decision 模型的 `POST /v1/systemone` 协议。
[Laya](https://github.com/NandhaKishorM/laya)、[llmman](https://llmmanorg.github.io/) 和 [Ollama](https://ollama.com) 也提供服务，因此一个实现可以与所有四个一起工作。
`SystemOneDecisionModel` 构建在 `SystemOneClient` 之上，这是 `spring-ai-systemone` 模块中协议的客户端。

## 先决条件 {#prerequisites}

1. System One 服务器，例如：

   - TypeSafe：在 [typesafe.ai](https://www.typesafe.ai) 创建账户和 API 密钥；
   - Ollama 0.35 或更高版本，带有 decision 模型如 `d1-omni:600m`。
     我们建议使用 Ollama 0.40.4 或更高版本；
   - Laya，使用 `laya-serve`；
   - llmman 0.1.497 或更高版本，使用 `llmman serve`。

2. `spring-ai-starter-model-systemone` 依赖项，如[自动配置](#auto-configuration)中所述，或用于[手动配置](#manual-configuration)的 `spring-ai-systemone` 依赖项。

## 自动配置 {#auto-configuration}

Spring AI 为 System One decision 模型提供 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-systemone</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-systemone'
}
```
:::

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件。
:::

自动配置创建一个 `SystemOneClient` 和一个基于它的 `SystemOneDecisionModel`。
两者都是常规 bean：注入客户端以调用 `listModels()`，并定义您自己的任一类型的 bean 以替换自动配置的 bean。

如果您的应用程序不使用 decision 模型，请使用 `spring.ai.model.decision=none` 关闭其自动配置，如 [decision-properties](#decision-properties) 中所述。

### 连接属性 {#connection-properties}

前缀 `spring.ai.systemone` 是用于配置与 System One 服务器连接的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.systemone.api-key | API 密钥。自动配置的客户端需要，没有它不会创建。当您定义自己的 `SystemOneClient` bean 或基于自己客户端的 `SystemOneDecisionModel` bean 时不需要。 | \- |
| spring.ai.systemone.base-url | API 根。将其指向 Laya、llmman 或协议的另一个服务器。 | `https://api.typesafe.ai` |
| spring.ai.systemone.timeout | 每次尝试的读取超时。未设置时，应用程序的 `spring.http.clients.read-timeout` 适用，或当客户端构建自己的传输时为 `10s`。 | \- |
| spring.ai.systemone.retry.max-retries | 初始尝试后的重试次数。`0` 禁用重试。 | `2` |
| spring.ai.systemone.retry.initial-backoff | 第一次等待，每次进一步重试加倍。 | `500ms` |
| spring.ai.systemone.retry.max-backoff | 单次等待的上限。 | `5s` |
| spring.ai.systemone.retry.timeout | 一旦自第一次以来经过这么多时间，就不会开始进一步的尝试。 | `30s` |

客户端通过应用程序的 `RestClient.Builder` 发送请求（如果有的话），因此您的 `RestClientCustomizer` bean 和 `spring.http.clients` 设置，如连接超时、重定向和 SSL 包，都适用。
当您设置 `spring.ai.systemone.timeout` 时，客户端的请求工厂将从应用程序的 `ClientHttpRequestFactoryBuilder` 和 `spring.http.clients` 设置重新构建，使用该读取超时。
这将替换 `RestClientCustomizer` 安装的请求工厂，因此在这种情况下，请保持属性未设置，并在您自己的工厂上设置超时。
重试涵盖连接失败、请求超时、速率限制和服务器错误，并在速率限制时等待服务器要求的时间。
其他模型的 `spring.ai.retry` 属性不适用于此客户端。

### Decision 属性 {#decision-properties}

::: info 注意
`spring.ai.model.decision` 属性启用和禁用 decision 自动配置。

要启用它，请设置 `spring.ai.model.decision=systemone`（这是默认值）。

要禁用它，请设置 `spring.ai.model.decision=none`，或任何与 `systemone` 不匹配的值。
:::

前缀 `spring.ai.systemone.decision` 是用于配置 System One decision 模型的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.model.decision | 启用 System One decision 模型。 | `systemone` |
| spring.ai.systemone.decision.model | 模型名称或别名。未设置时，`SystemOneClient` 的默认模型适用：自动配置客户端的 `jev-latest`，或您定义的客户端 bean 的 `defaultModel(...)`。Ollama、Laya 和 llmman 没有 `jev-latest`，所以当您指向其中之一时设置它。 | \- |
| spring.ai.systemone.decision.provider | 在观测中记录的提供商名称，如 `laya` 或 `llmman`。 | `systemone` |

::: info 注意
当 Ollama 或 OpenAI starter 也在类路径上时，每个默认自动配置自己的 decision 模型。
使用 `spring.ai.model.decision` 选择一个，或限定注入点。
:::

::: tip 提示
您可以使用 `DecisionPrompt` 的 [decision-options](#decision-options) 在一次调用中更改模型。
:::

## 手动配置 {#manual-configuration}

没有 starter 时，自己配置 `SystemOneDecisionModel`。
将 `spring-ai-systemone` 依赖项添加到您的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-systemone</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-systemone'
}
```
:::

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件。
:::

`SystemOneClient` 保存连接设置：基础 URL、API 密钥、默认模型、它构建的传输的超时和重试策略。
模型接受客户端，以及可选的默认选项和用于观测的提供商名称。

```java
SystemOneClient client = SystemOneClient.builder()
    .apiKey(System.getenv("SYSTEMONE_API_KEY"))
    .defaultModel("jev-latest")
    .timeout(Duration.ofSeconds(10))
    .build();

SystemOneDecisionModel decisionModel = SystemOneDecisionModel.builder(client).build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

API 密钥是必需的。
基础 URL 默认为 `https://api.typesafe.ai`，默认模型为 `jev-latest`。

| 构建器方法 | 描述 | 默认值 |
| --- | --- | --- |
| `options(SystemOneDecisionOptions)` | 默认选项。当它们未设置模型时，使用客户端的默认模型。 | 客户端的默认模型 |
| `provider(String)` | 用于观测的提供商名称，如当客户端指向其中之一时的 `ollama`、`laya` 或 `llmman`。 | `systemone` |
| `observationRegistry(ObservationRegistry)` | 观测调用的注册表。 | `ObservationRegistry.NOOP` |
| `observationConvention(DecisionModelObservationConvention)` | 观测遵循的约定。 | 默认约定 |

## 后端 {#backends}

所有后端使用相同的协议。
它们的区别在于客户端指向的位置，以及响应遗漏的内容。

| 后端 | 客户端 | 模型 | 差异 |
| --- | --- | --- | --- |
| TypeSafe Jev | `baseUrl` `https://api.typesafe.ai`（默认），和您的 API 密钥 | `jev-latest`（默认），或另一个 `SystemOneModel` 别名 | 参考实现。它报告一个请求 ID，成为响应 ID。 |
| Ollama 0.35+ | `baseUrl` `http://localhost:11434`，和任何不为空的 API 密钥，如 `ollama` | 您拉取的模型，如 `d1-omni:600m`。Ollama 没有 `jev-latest`，所以设置 `defaultModel(...)`。 | 没有请求 ID。它拒绝没有文本的是/否问题。当字段顺序改变时，它可能会给出不同的答案。它在第一次调用时加载模型，所以给那次调用一个长超时。 |
| Laya 0.3.7+ | 您的 `laya-serve` 的 `baseUrl`，如 `http://localhost:8002`，以及设置时的 `LAYA_API_KEY` | Laya 的检查点名称，如 `english`。Laya 自动路由其他名称。 | 没有请求 ID。输出令牌始终为 `0`。它一次服务一个请求。 |
| llmman 0.1.497+ | `baseUrl` `http://127.0.0.1:17434`（`llmman serve` 的默认值），以及设置时的 `LLMMAN_API_KEYS` 之一，否则任何不为空的 API 密钥，如 `llmman` | 本地 GGUF 模型，如 `gemma4`。llmman 没有 `jev-latest`，所以设置 `defaultModel(...)`。 | 没有请求 ID。输出令牌始终为 `0`。 |

::: tip 提示
对于 Ollama，[`OllamaDecisionModel`](/spring/spring-ai/api/decision/ollama-decision) 使用相同的协议，并添加 Spring Boot 自动配置和模型拉取。
:::

后端使用不同的模型，所以它们的答案不同。
当您从一个后端移动到另一个后端时，再次检查您的阈值。

设置提供商名称以在观测中区分后端：

```java
SystemOneClient ollama = SystemOneClient.builder()
    .baseUrl("http://localhost:11434")
    .apiKey("ollama")
    .defaultModel("d1-omni:600m")
    .timeout(Duration.ofSeconds(60))
    .retryTemplate(SystemOneRetryUtils.noRetryTemplate())
    .build();

SystemOneDecisionModel decisionModel = SystemOneDecisionModel.builder(ollama)
    .provider("ollama")
    .build();
```

## 运行时选项 {#decision-options}

`SystemOneDecisionOptions` 保存模型名称，这是协议为每个请求采用的唯一设置。
您可以通过在提示上设置选项来为一次调用更改它：

```java
DecisionResponse response = decisionModel.call(DecisionPrompt.builder()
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

    .options(SystemOneDecisionOptions.builder()
        .model("jev-preview")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

可移植的 `DecisionOptions` 也可以工作。
超时、重试策略和头是 `SystemOneClient` 的设置，它们适用于每次调用。

## 支持的功能 {#supported-features}

| 功能 | 支持 | 说明 |
| --- | --- | --- |
| 文本输入 | 是 |  |
| 带图像的文本 | 否 | System One 仅对文本进行决策，因此输入中的图像会导致调用失败。 |
| 字段输入 | 是 | 使用 `LinkedHashMap` 以保持字段的顺序。 |
| 对话输入 | 是 | 工具调用和工具结果被发送，推理不发送。 |
| 概率 | 是 | 适用于所有三种问题类型。 |
| 置信度 | 是 | 适用于选择和评分答案。置信度为 `0` 可能意味着服务器没有报告。 |
| 拒绝 | 否 |  |
| 响应 ID | 取决于后端 | 只有 TypeSafe Jev 报告。参见[后端](#backends)。 |

## 请求映射 {#request-mapping}

每个问题在请求的 `questions` 中成为一个条目，位于问题的名称下。

| Spring AI 问题 | System One 问题 | 说明 |
| --- | --- | --- |
| `YesNoQuestion` | `noul` | 设置后，`whenYes` 和 `whenNo` 作为 `true` 和 `false` 标准发送。 |
| `ChoiceQuestion` | `choice` | 每个选项成为带有选项名称的标准，及其描述或 `null`。 |
| `ScoreQuestion` | `score` | 每个级别成为一个标准，从最低到最高：其标签，或当它有描述时的 `{"label", "description"}` 对象。 |

输入成为请求的 `state`：

- 对于 `DecisionInput.text(...)`，或仅由文本部分组成的输入：文本，作为字符串；
- 对于 `DecisionInput.fields(...)`：一个 JSON 对象，字段按映射的顺序排列。
  包含内容部分的字段成为它们的文本；
- 对于 `DecisionInput.conversation(...)`：一个 `{"messages": [...]}` 对象，每个有内容可发送的消息一个条目。
  每个条目有消息的 `role`，其文本作为 `content`，其工具调用作为 `tool_calls`，其工具结果作为 `tool_results`。
  当工具调用的参数是 JSON 时，作为嵌套对象发送。

System One 仅对文本进行决策。
输入中任何位置的 `MediaPart` 会导致调用失败。
在对话中，消息的推理部分和未知部分不发送。
没有任何内容可发送的消息，如仅有推理的消息，被省略。

## 响应映射 {#response-mapping}

`noul` 答案成为 `YesNoAnswer`。
`choice` 答案成为 `ChoiceAnswer`，带有每个选项的概率和置信度。
`score` 答案成为 `ScoreAnswer`，带有每个级别的概率和置信度。

Spring AI 根据提示检查答案。
对提示没有问的问题的答案，或错误类型的答案，会导致调用失败。
客户端不知道的类型的答案也会导致调用失败。

当服务器不发送置信度时，客户端报告置信度为 `0`，所以置信度为 `0` 可能意味着没有置信度。

回答的模型和令牌使用情况来自响应体。
当服务器在 `x-typesafe-request-id` 头中发送请求 ID 时，Spring AI 将其记录为响应的 ID。
您可以从 `response.getMetadata().getId()` 和 `gen_ai.response.id` 观测键获取它。
Ollama、Laya 和 llmman 不发送请求 ID，所以 ID 为 `null`，观测没有这样的键。

错误作为 `SystemOneException` 层次结构的异常出现，如 `SystemOneBadRequestException` 或 `SystemOneRateLimitException`，列在 [low-level-api](#low-level-api) 中。
它们在客户端的 `RetryTemplate` 重试后出现，默认情况下重试连接失败、请求超时、速率限制和服务器错误两次，并在速率限制时等待服务器要求的时间。
参见 `SystemOneRetryUtils` 了解默认策略，以及您自己的策略应该使用的谓词和包装器。

## 低级 SystemOneClient {#low-level-api}

`SystemOneClient` 是 `/v1/systemone` 协议的客户端，decision 模型构建在其上。
使用 starter 时它是一个常规 bean，`SystemOneDecisionModel` 是使用它的推荐方式。
当需要列出服务器的模型或按原样发送协议请求时，使用客户端本身。

### 构建器 {#builder}

| 构建器方法 | 描述 | 默认值 |
| --- | --- | --- |
| `apiKey(String)` | API 密钥，作为 bearer 令牌发送。必需，除非 `systemOneApi` 提供传输。 | \- |
| `apiKey(Supplier<String>)` | 每次请求都会查询，所以轮换的密钥无需重建客户端即可生效。 | \- |
| `baseUrl(String)` | API 根。 | `https://api.typesafe.ai` |
| `defaultModel(String)` | 应用于未命名模型的请求的模型。 | `jev-latest` |
| `timeout(Duration)` | 客户端构建的传输的读取超时。当您提供传输时不应用。 | `10s` |
| `retryTemplate(RetryTemplate)` | 如何重试瞬态故障。参见 `SystemOneRetryUtils` 了解默认策略和您自己策略的部分。 | `SystemOneRetryUtils.defaultRetryTemplate()` |
| `headers(HttpHeaders)` | 每次请求发送的头。调用两次发送两组。`Authorization`、`Content-Type` 和 `Accept` 由客户端在您的之后设置。 | 无 |
| `restClientBuilder(RestClient.Builder)` | 从中派生 HTTP 客户端的构建器。它被克隆，而不是更改，所以您保留对拦截器和可观测性的控制。 | 客户端构建自己的 |
| `systemOneApi(SystemOneApi)` | 完全组装的传输，代替所有其他传输设置。 | \- |

客户端是不可变的，可以在线程之间安全共享。

### 发送请求 {#sending-a-request}

`systemOne` 方法将状态作为文本、映射、列表或 `JsonContent`，问题作为映射。
使用 `SystemOneRequest.builder()` 构建的请求也可以为一次调用命名模型：

```java
SystemOneResponse response = client.systemOne(SystemOneRequest.builder()
    .state(JsonContent.object("message", "Help! My payouts have been failing for 3 days."))
    .model("jev-preview")
    .question("is_urgent", Noul.of("Does this convey urgency?"))
    .question("department", Choice.builder()
        .instructions("Which team should handle this?")
        .option("billing", "Payments, invoicing, refunds")
        .option("technical", "Bugs, outages, integrations")
        .build())
    .build());
```

服务器按发送的顺序读取状态、问题和标准，不同的顺序可以改变答案。
`Map.of(...)` 没有顺序，所以使用 `JsonContent.object(...)`、构建器的 `question(...)` 调用或 `LinkedHashMap` 构建具有多个键的内容。

### 读取答案 {#reading-the-answers}

```java
double urgency = response.noulValue("is_urgent");
String department = response.choiceValue("department");

ChoiceAnswer choice = response.choice("department");
choice.confidence();
choice.probabilityOf("billing");
choice.optionsAbove(0.1); // 阈值以上的选项，最可能的在前

response.usage().inputTokens();
response.requestId(); // 报告问题时引用它
```

请求另一种类型的答案会抛出 `SystemOneAnswerTypeException`，请求响应不携带的名称会抛出 `SystemOneMissingAnswerException`。
两者都说明您请求的名称和响应有什么。

### 列出模型 {#listing-the-models}

```java
for (ModelMetadata model : client.listModels()) {
    System.out.printf("%s: %s (%s)%n", model.name(), model.description(), model.releaseDate());
}
```

托管服务的别名在 `SystemOneModel` 中。
响应报告它将别名解析到的模型，所以对 `jev-latest` 的请求返回带有固定版本。

### 错误 {#errors}

客户端的每个失败都是 `SystemOneException`，在重试后抛出。

| 异常 | 何时 |
| --- | --- |
| `SystemOneApiException` | HTTP 错误响应。它携带 `status()`、原始 `body()`、`requestId()` 和解析的 `errorDetail()`。 |
| `SystemOneBadRequestException`、`SystemOneAuthenticationException`、`SystemOnePermissionDeniedException`、`SystemOneNotFoundException`、`SystemOneUnprocessableEntityException` | 400、401、403、404 或 422 响应。 |
| `SystemOneRateLimitException` | 429 响应。`retryAfter()` 携带服务器要求的等待时间，默认重试策略会遵守。 |
| `SystemOneInternalServerException` | 5xx 响应。`SystemOneOverloadedException` 是托管服务的非标准 529。 |
| `SystemOneApiConnectionException` | 根本没有 HTTP 响应。尝试超时时为 `SystemOneApiTimeoutException`。 |
| `SystemOneApiResponseValidationException` | 成功响应缺少客户端需要的内容，如空体或无答案。 |
| `SystemOneAnswerTypeException`、`SystemOneMissingAnswerException` | 当您读取另一种类型的答案或响应不携带的答案时在客户端引发。 |

## 可观测性 {#observability}

Spring AI 将调用观测为 `decision` 操作，`gen_ai.system` 键为配置的提供商名称。
参见 [Decision Model 可观测性](/spring/spring-ai/observability/#_decision_model)。

## 示例代码 {#example-code}

`SystemOneDecisionModelIT` 测试针对 `SYSTEMONE_BASE_URL`、`SYSTEMONE_API_KEY` 和 `SYSTEMONE_MODEL` 环境变量指向的服务器运行。
它展示了三种问题类型，以及字段和对话输入。
