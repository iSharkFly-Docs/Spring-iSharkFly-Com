# Provider 原生结构化输出 {#ProviderNativeStructuredOutput}

默认情况下，[`.entity(...)`](/spring/spring-ai/api/structured-output) 将 JSON schema 作为文本指令附加到提示词中。
这是一种*响应侧*方法：要求模型遵守，然后解析响应。

补充方法是*请求侧*约束：在 API 级别告诉模型提供商，响应必须符合模式。
大多数现代提供商支持此功能（OpenAI 的 Structured Outputs、Anthropic 的结构化输出扩展、Gemini 的 `responseSchema`、Mistral 的 `response_format`）。

Spring AI 通过 `EntityParamSpec` consumer 上的开关以可移植方式公开此功能：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.useProviderStructuredOutput());
```

在网络级别发生的变化：

- 系统提示词不再携带 JSON 格式指令（更干净，更少 token）。
- 模式作为 API 级别字段发送给提供商。
- 提供商的运行时强制执行一致性——根本无法发出无效响应。

这提供了：

- **更高的可靠性**：模型保证输出符合模式。
- **更干净的提示词**：无需附加格式指令。
- **更好的性能**：模型可以在内部针对结构化输出进行优化。

## Spring AI 如何检测支持 {#how-spring-ai-detects-support}

Spring AI 通过检查模型的聊天选项是否实现了 `StructuredOutputChatOptions` 接口来检测原生支持。
如果未实现，该标志将被静默忽略，调用回退到基于提示词的默认方式。

## 支持的模型 {#supported-models}

截至 Spring AI 2.0，以下提供商支持原生结构化输出。
无论连接哪个提供商，相同的 `.useProviderStructuredOutput()` 调用都有效：

- **OpenAI**：GPT-4o 及更高版本具有 JSON Schema 支持的模型。
- **Anthropic**：Claude 3.5 Sonnet 及更高版本的模型。
- **Google GenAI**：Gemini 1.5 Pro 及更高版本的模型。
- **Mistral AI**：Mistral Small 及更高版本具有 JSON Schema 支持的模型。
- **Ollama**：具有 JSON Schema 支持的模型（特定于模型；请参阅[已知限制](#_known_limitations)）。
- **Qxotic jinfer**：所有聊天模型。模式被编译为语法并在 token 采样期间强制执行（请参阅 [jinfer 结构化输出](/spring/spring-ai/api/chat/jinfer-chat#structured-output)）。

## 为什么默认关闭 {#why-its-off-by-default}

兼容性。
旧的或不支持的模型会拒绝请求，而基于提示词的默认方式在任何地方都有效。

::: warning 警告
原生结构化输出**默认未启用**，因为不同模型和提供商的支持差异很大。
仅当您需要它提供的更强 API 级别模式强制时才启用它，并始终使用您的特定模型版本进行测试。
:::

## 已知限制 {#_known_limitations}

即使在宣传该功能的提供商上，原生结构化输出支持通常也是*部分的*——接受的 JSON Schema 范围各不相同。
`$ref`、深度嵌套数组、`allOf`/`anyOf`/`oneOf`、正则表达式模式和递归类型是常见的限制。
这可能导致的形状偏移正是 [`validateSchema()`](/spring/spring-ai/api/structured-output/validation) 擅长捕获的。

### Ollama：模型特定的不稳定性 {#_ollama_model_specific_instability}

并非所有 Ollama 模型都能可靠地遵守结构化输出模式约束。
特别是，具有内置推理或"思考"模式的模型（例如 `qwen3:8b`、`qwen3.5:9b` 和其他较新的 Qwen 变体）可能会将其内部推理痕迹作为纯文本而不是结构化 JSON 返回，导致 `BeanOutputConverter` 中的反序列化错误，例如：

```
StreamReadException: Unrecognized token 'The': was expecting (JSON String, Number, Array, Object or token 'null', 'true' or 'false')
```

如果您在 Ollama 中遇到这种情况，请尝试不同的模型（例如 `llama3.1:latest`）或回退到默认的基于提示词的方法。
您还可以将 `useProviderStructuredOutput()` 与 `validateSchema()` 结合使用，以便自动重试格式错误的响应：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

### OpenAI：不支持顶级数组 {#_openai_no_top_level_array_support}

OpenAI Structured Outputs API 不接受顶级 JSON 数组作为响应模式（请参阅 [OpenAI 社区讨论](https://community.openai.com/t/support-top-level-array-in-json-schema/896048)）。
在启用原生结构化输出的情况下请求 `List<T>` 将导致 API 错误。

```java
// 在 OpenAI 原生结构化输出中不起作用：
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {},
            spec -> spec.useProviderStructuredOutput()); // 在 OpenAI 中失败
```

请改用以下替代方案之一：

```java
// 方案 1：将列表包装在容器记录中
record FilmographyList(List<ActorsFilms> films) {}

FilmographyList result = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(FilmographyList.class, spec -> spec.useProviderStructuredOutput());
List<ActorsFilms> films = result.films();

// 方案 2：使用默认的基于提示词的方法（不需要原生输出）
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for Tom Hanks and Bill Murray.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

默认的基于提示词的流程没有这种限制——没有 `useProviderStructuredOutput()` 时顶级数组可以正常工作。

## 全局启用 {#enabling-globally}

`useProviderStructuredOutput()` 是每次调用的开关。
要为 `ChatClient` 上的每次调用启用原生结构化输出，请设置 `AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT` advisor 参数——作为构建器上的默认值，或按请求设置：

```java
// 按请求
ActorsFilms films = chatClient.prompt()
    .advisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);

// 在构建器上全局设置
@Bean
ChatClient chatClient(ChatClient.Builder builder) {
    return builder
        .defaultAdvisors(AdvisorParams.ENABLE_NATIVE_STRUCTURED_OUTPUT)
        .build();
}
```

## 提供商内置 JSON 模式 {#provider-built-in-json-mode}

独立于 `useProviderStructuredOutput()`，一些 AI 模型公开专用配置选项以直接生成结构化（通常是 JSON）输出：

- [OpenAI Structured Outputs](/spring/spring-ai/api/chat/openai-chat#_structured_outputs) 可以确保模型生成严格符合您提供的 JSON Schema 的响应。在 `JSON_OBJECT`（有效 JSON）或带有提供的模式的 `JSON_SCHEMA`（`spring.ai.openai.chat.response-format` 选项）之间选择。
- [Ollama](/spring/spring-ai/api/chat/ollama-chat) 提供 `spring.ai.ollama.chat.format` 选项来指定响应格式。目前，唯一接受的值是 `json`。
- [Qxotic jinfer](/spring/spring-ai/api/chat/jinfer-chat#structured-output) 提供 `JinferChatOptions.grammar(...)` 选项，将回复约束为任意 [GBNF 语法](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md)。
- [Mistral AI](/spring/spring-ai/api/chat/mistralai-chat) 提供 `spring.ai.mistralai.chat.response-format` 选项。将其设置为 `{ "type": "json_object" }` 启用 JSON 模式；将其设置为 `{ "type": "json_schema" }` 并提供模式启用与您的模式匹配的原生结构化输出。
