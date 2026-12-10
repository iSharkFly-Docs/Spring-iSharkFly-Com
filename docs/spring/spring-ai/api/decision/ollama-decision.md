# Ollama Decision 模型

使用 [Ollama](https://ollama.com/)，您可以在自己的机器上运行 decision 模型，并通过 [Decision 模型](/spring/spring-ai/api/decision) API 使用它们。
Decision 模型从一组已知的可能结果中选择一个结果，例如是或否、几个类别之一或量表上的一个级别，并告诉您每个结果的可能性。

`OllamaDecisionModel` 通过 [`spring-ai-systemone`](/spring/spring-ai/api/decision/systemone-decision) 模块的 `SystemOneClient` 使用 Ollama [decision](https://docs.ollama.com/capabilities/decision) 端点 `/v1/systemone`。
此端点与 chat 分开，只有具有 `decision` 能力的模型才能使用它。

## 先决条件 {#prerequisites}

您需要访问 Ollama 实例，例如：

- 在您的机器上[下载并安装 Ollama](https://ollama.com/download)。
- [使用 Testcontainers 运行 Ollama](/spring/spring-ai/api/testcontainers)。

decision 端点需要较新版本的 Ollama。
我们建议使用 Ollama 0.40.4 或更高版本。

从 Ollama 模型库中拉取您想要使用的 decision 模型：

```shellscript
ollama pull d1-omni:600m
```

要检查模型是否支持 decision，运行 `ollama show <model-name>`：其能力包括 `decision`。

Spring AI 也可以在启动时为您拉取模型，如[自动拉取模型](#auto-pulling-models)中所述。

## 自动配置 {#auto-configuration}

Spring AI 为 Ollama decision 模型提供 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-ollama'
}
```
:::

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件。
:::

starter 包含 decision 模型需要的 `spring-ai-systemone` 模块。
如果您的应用程序不使用 decision 模型，请使用 `spring.ai.model.decision=none` 关闭其自动配置，如 [decision-properties](#decision-properties) 中所述。

### 连接属性 {#connection-properties}

前缀 `spring.ai.ollama` 是用于配置与 Ollama 连接的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.ollama.base-url | Ollama 服务器的基础 URL。 | `http://localhost:11434` |

decision 模型将其请求发送到与 chat 和 embedding 模型相同的 Ollama 服务器。
Ollama 不需要 API 密钥，因此自动配置为 `SystemOneClient` 提供一个占位符密钥。

以下属性配置 Ollama 初始化和[模型自动拉取](#auto-pulling-models)。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.ollama.init.pull-model-strategy | 是否在启动时拉取模型，以及如何拉取。 | `never` |
| spring.ai.ollama.init.timeout | 等待模型拉取的时间。 | `5m` |
| spring.ai.ollama.init.max-retries | 拉取模型的最大重试次数。 | `0` |
| spring.ai.ollama.init.decision.include | 是否在初始化中包含 decision 模型。 | `true` |
| spring.ai.ollama.init.decision.additional-models | 除了使用 `spring.ai.ollama.decision.model` 设置的模型外，还要拉取的更多 decision 模型。 | `[]` |

### Decision 属性 {#decision-properties}

::: info 注意
`spring.ai.model.decision` 属性启用和禁用 decision 自动配置。

要启用它，请设置 `spring.ai.model.decision=ollama`（这是默认值）。

要禁用它，请设置 `spring.ai.model.decision=none`，或任何与 `ollama` 不匹配的值。
:::

前缀 `spring.ai.ollama.decision` 是用于配置 Ollama decision 模型的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.model.decision | 启用 Ollama decision 模型。 | `ollama` |
| spring.ai.ollama.decision.model | 要使用的 decision 模型名称。 | `d1-omni:600m` |

::: tip 提示
您可以使用 `DecisionPrompt` 的 [decision-options](#decision-options) 在一次调用中更改 `spring.ai.ollama.decision.model` 属性。
:::

## 运行时选项 {#decision-options}

`OllamaDecisionOptions` 类保存 decision 调用的设置。
启动时，模型使用 `spring.ai.ollama.decision` 属性的设置。
您可以通过在提示上设置选项来为一次调用更改它们：

```java
DecisionResponse response = ollamaDecisionModel.call(DecisionPrompt.builder()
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

    .options(OllamaDecisionOptions.builder()
        .model("d1-omni:2b")
        .build())
    .build());

boolean defect = response.getYesNo("defect").isYes();
String topic = response.getChoice("topic").getValue();
int satisfaction = response.getScore("satisfaction").getNearestLevel();
```

模型名称是唯一的设置，所以可移植的 `DecisionOptions` 也可以工作。

::: tip 提示
小型 decision 模型，如 `d1-omni:600m`，很大程度上依赖于选项的描述。
用选项涵盖的情况来描述每个选项，就像 `topic` 选项那样。
:::

## 自动拉取模型 {#auto-pulling-models}

当模型在您的 Ollama 实例中不可用时，Spring AI 可以自动拉取模型。
策略、超时和最大重试次数与 [chat 模型](/spring/spring-ai/api/chat/ollama-chat#auto-pulling-models)相同。

您可以在启动时拉取更多 decision 模型，例如您在运行时选择的模型：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: when_missing
        decision:
          additional-models:
            - d1-omni:2b
```

要仅将拉取策略应用于其他类型的模型，请从初始化中排除 decision 模型：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        decision:
          include: false
```

::: danger 警告
下载模型可能需要很长时间，因此我们不建议在生产环境中自动拉取。
相反，请提前下载您需要的模型。
:::

## 支持的功能 {#supported-features}

| 功能 | 支持 | 说明 |
| --- | --- | --- |
| 文本输入 | 是 |  |
| 带图像的文本 | 否 | Ollama 仅对文本进行决策，因此输入中的图像会导致调用失败。 |
| 字段输入 | 是 | 当字段顺序改变时，模型可能会给出不同的答案，因此使用 `LinkedHashMap`。 |
| 对话输入 | 是 | 工具调用和工具结果被发送，推理不发送。 |
| 概率 | 是 | 适用于所有三种问题类型。 |
| 置信度 | 是 | 适用于选择和评分答案。置信度为 `0` 可能意味着服务器没有报告。 |
| 拒绝 | 否 |  |
| 响应 ID | 否 | `response.getMetadata().getId()` 为 `null`。 |

## 请求和响应映射 {#request-and-response-mapping}

Ollama 服务于 System One 协议，`OllamaDecisionModel` 以与 System One 集成相同的方式映射请求和响应。
参见 System One 页面上的[请求映射](/spring/spring-ai/api/decision/systemone-decision#request-mapping)和[响应映射](/spring/spring-ai/api/decision/systemone-decision#response-mapping)。

## 可观测性 {#observability}

Spring AI 将调用观测为 `decision` 操作，`gen_ai.system` 键为 `ollama`。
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

如果您不使用 Spring Boot，您可以自己配置 `OllamaDecisionModel`。
将 `spring-ai-ollama` 依赖项添加到您的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-ollama'
}
```
:::

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件。
:::

模型需要两个客户端用于同一个 Ollama 服务器：

- 一个 `OllamaApi`，用于拉取模型；
- 一个 `SystemOneClient`，用于发送决策。

Ollama 不需要 API 密钥，但 `SystemOneClient` 需要一个，所以给它任何不为空的值。

```java
OllamaApi ollamaApi = OllamaApi.builder().build();

SystemOneClient systemOneClient = SystemOneClient.builder()
    .baseUrl("http://localhost:11434")
    .apiKey("ollama")
    .build();

OllamaDecisionModel decisionModel = OllamaDecisionModel.builder()
    .ollamaApi(ollamaApi)
    .systemOneClient(systemOneClient)
    .decisionOptions(OllamaDecisionOptions.builder()
        .model("d1-omni:600m")
        .build())
    .build();

DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

当选项未设置模型时，模型使用 `d1-omni:600m`。

## 示例代码 {#example-code}

`OllamaDecisionModelIT` 测试有更多关于如何使用 Ollama decision 模型的示例。
