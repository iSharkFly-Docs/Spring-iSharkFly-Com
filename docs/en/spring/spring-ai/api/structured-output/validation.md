# Schema Validation &amp; Self-Correction {#StructuredOutputValidation}

The default [`.entity(...)`](/spring/spring-ai/api/structured-output) call *asks* the model to produce JSON matching the schema but cannot *force* it.
When the model returns an extra field, omits a required one, or wraps the JSON in prose, the parser throws.

The simplest way to handle malformed output is to detect it and retry.
Spring AI does this automatically with a single switch on the `EntityParamSpec` consumer:

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.validateSchema());
```

## How the Self-Correcting Loop Works {#how-the-self-correcting-loop-works}

The `spec -> spec.validateSchema()` consumer turns on a self-correcting retry loop:

1. The model responds.
2. Spring AI validates the response against the JSON schema for the target type.
3. If validation passes, you get your typed record back.
4. If it fails, the validation error (for example, "missing required field ``actor`", "expected `array``, got \`string\`") is appended to the user prompt, and the call is re-issued — up to 3 attempts by default.

The model sees the *specific* error on each retry, so the second attempt is not a blind re-try: the model knows what was wrong and can correct it.

![Structured Output Self-Correction Loop](/spring/spring-ai/images/structured-output-self-correction.png)

This is powered by `StructuredOutputValidationAdvisor`, a [recursive advisor](/spring/spring-ai/api/advisors-recursive) that is auto-registered when you call `validateSchema()`.
You do not have to wire anything; the switch is the entire configuration.

::: info NOTE
Streaming is not supported when `validateSchema()` is active.
The advisor needs the complete response to validate it.
:::

## Customizing the Advisor {#customizing-the-advisor}

`StructuredOutputValidationAdvisor` defaults to **3 retry attempts** and uses Spring AI’s default `JsonMapper`.
To customize — for example, more attempts, a pre-supplied schema, or a different mapper — build your own instance and register it on the `ChatClient`.
An explicitly registered advisor replaces the auto-registered one:

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputType(ActorsFilms.class)
    .maxRepeatAttempts(5)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(validationAdvisor)
    .build();
```

The advisor can be configured via `outputType` (schema derived automatically) or `outputJsonSchema` (a pre-supplied schema string); the two options are mutually exclusive.

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputJsonSchema(myConverter.getJsonSchema())
    .build();
```

Key behaviors:

- Derives a JSON schema from the expected output type, or accepts a pre-supplied schema string.
- Validates the LLM response against the schema using JSON Schema `DRAFT_2020_12`.
- Retries the call when validation fails (default: up to 3 attempts).
- Augments the prompt with the validation error message on retry attempts to help the model self-correct.
- Returns a response that is not the model’s output as it is, without validation or another attempt: a tool call, and the refusal of a guardrail advisor.
  A guardrail marks its refusal with the `GuardrailRefusal.FINISH_REASON` finish reason.
  `entity(...)` then throws a `GuardrailRefusalException` that carries the refusal, instead of failing to convert it.
- Does not retry a response that a safety filter or a refusal of the model stopped, as the validation error is not why it is invalid (see [Finish Reason Categories](/spring/spring-ai/api/chatclient#finish-reason-categories)).
- Accumulates token usage across every validation attempt, so the returned `ChatResponse` reports the cumulative usage of all retries rather than only the final attempt (see [Cumulative Usage Across Multi-Step Flows](/spring/spring-ai/api/usage-handling#_cumulative_usage_across_multi_step_flows)).
- Optionally supports a custom `JsonMapper`.

For details on the recursive-advisor mechanics behind this advisor, see [`StructuredOutputValidationAdvisor`](/spring/spring-ai/api/advisors-recursive#structured-output-validation-advisor).

## Combining with Provider-Native Output {#combining-with-provider-native-output}

`validateSchema()` is a *response-side* safety net — it catches bad output after the fact and retries.
[`useProviderStructuredOutput()`](/spring/spring-ai/api/structured-output/native) is a complementary *request-side* constraint.
The two compose naturally:

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

This is especially useful for provider edge cases where native enforcement is only partial — for example, Ollama reasoning models that may emit a plain-text reasoning trace instead of JSON.
See [Known Limitations](/spring/spring-ai/api/structured-output/native#_known_limitations).
