# 模式验证与自我纠正 {#StructuredOutputValidation}

默认的 [`.entity(...)`](/spring/spring-ai/api/structured-output) 调用*请求*模型生成与模式匹配的 JSON，但不能*强制*它。
当模型返回额外字段、省略必需字段或将 JSON 包装在散文中时，解析器会抛出异常。

处理格式错误输出的最简单方法是检测并重试。
Spring AI 通过 `EntityParamSpec` consumer 上的单个开关自动完成此操作：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.validateSchema());
```

## 自我纠正循环的工作原理 {#how-the-self-correcting-loop-works}

`spec -> spec.validateSchema()` consumer 开启自我纠正重试循环：

1. 模型响应。
2. Spring AI 根据目标类型的 JSON schema 验证响应。
3. 如果验证通过，您将获得类型化记录。
4. 如果验证失败，验证错误（例如，"缺少必需字段 `actor`"、"预期 `array`，得到 `string`"）会附加到用户提示词，并重新发出调用——默认最多 3 次尝试。

模型在每次重试时都会看到*具体*错误，因此第二次尝试不是盲目重试：模型知道什么地方出了问题并可以纠正它。

![结构化输出自我纠正循环](/spring/spring-ai/images/structured-output-self-correction.png)

这由 `StructuredOutputValidationAdvisor` 提供支持，这是一个[递归 advisor](/spring/spring-ai/api/advisors-recursive)，当您调用 `validateSchema()` 时会自动注册。
您不必进行任何配置；该开关就是全部配置。

::: info 注意
当 `validateSchema()` 激活时不支持流式传输。
Advisor 需要完整的响应来验证它。
:::

## 自定义 Advisor {#customizing-the-advisor}

`StructuredOutputValidationAdvisor` 默认为 **3 次重试尝试**，并使用 Spring AI 的默认 `JsonMapper`。
要自定义——例如，更多尝试、预先提供的模式或不同的 mapper——构建您自己的实例并在 `ChatClient` 上注册它。
显式注册的 advisor 会替换自动注册的：

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputType(ActorsFilms.class)
    .maxRepeatAttempts(5)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(validationAdvisor)
    .build();
```

Advisor 可以通过 `outputType`（自动派生模式）或 `outputJsonSchema`（预先提供的模式字符串）配置；这两个选项互斥。

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputJsonSchema(myConverter.getJsonSchema())
    .build();
```

关键行为：

- 从预期的输出类型派生 JSON schema，或接受预先提供的模式字符串。
- 使用 JSON Schema `DRAFT_2020_12` 根据模式验证 LLM 响应。
- 验证失败时重试调用（默认：最多 3 次尝试）。
- 在重试尝试时使用验证错误消息增强提示词，以帮助模型自我纠正。
- 返回非模型原样输出的响应，不进行验证或再次尝试：工具调用和 guardrail advisor 的拒绝。
  Guardrail 使用 `GuardrailRefusal.FINISH_REASON` 完成原因标记其拒绝。
  然后 `entity(...)` 抛出携带拒绝的 `GuardrailRefusalException`，而不是无法转换它。
- 不会重试被安全过滤器或模型拒绝停止的响应，因为验证错误不是它无效的原因（请参阅[完成原因类别](/spring/spring-ai/api/chatclient#finish-reason-categories)）。
- 累积每次验证尝试的 token 使用量，因此返回的 `ChatResponse` 报告所有重试的累积使用量，而不仅仅是最后一次尝试（请参阅[多步骤流程中的累积使用量](/spring/spring-ai/api/usage-handling#_cumulative_usage_across_multi_step_flows)）。
- 可选支持自定义 `JsonMapper`。

有关此 advisor 背后的递归 advisor 机制的详细信息，请参阅 [`StructuredOutputValidationAdvisor`](/spring/spring-ai/api/advisors-recursive#structured-output-validation-advisor)。

## 与 Provider 原生输出结合 {#combining-with-provider-native-output}

`validateSchema()` 是一个*响应侧*安全网——它在事后捕获错误输出并重试。
[`useProviderStructuredOutput()`](/spring/spring-ai/api/structured-output/native) 是一个补充的*请求侧*约束。
两者自然组合：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

这对于原生强制只是部分的提供商边缘情况特别有用——例如，Ollama 推理模型可能发出纯文本推理痕迹而不是 JSON。
请参阅[已知限制](/spring/spring-ai/api/structured-output/native#_known_limitations)。
