# 结构化输出 {#StructuredOutput}

大型语言模型是文本输入、文本输出的系统。
当下游代码需要根据字段路由、持久化值或根据结果分支时，该文本必须变成类型化记录。
**结构化输出**弥合了这个差距：模型被引导生成符合模式的文本，应用程序将其解析回类型化对象，代码库的其余部分可以像对待任何其他领域类型一样对待它。

Spring AI 通过 `.entity(...)` 直接在 [`ChatClient`](/spring/spring-ai/api/chatclient) 流式 API 上公开结构化输出。
您为想要返回的形状定义一个 Java 类型，Spring AI 处理其余的事情：从您的类型生成 JSON 模式，指示模型遵守它，并将响应反序列化为您的类型。

本页涵盖高级的 `ChatClient` 路径。
关于可靠性开关和较低级别的 API，请参阅：

- [模式验证和自我修正](/spring/spring-ai/api/structured-output/validation) — 检测格式错误的输出并使用 `validateSchema()` 自动重试。
- [提供者原生结构化输出](/spring/spring-ai/api/structured-output/native) — 使用 `useProviderStructuredOutput()` 在提供者 API 级别强制执行模式。
- [输出转换器](/spring/spring-ai/api/structured-output/converters) — 较低级别的 `StructuredOutputConverter` API、内置转换器和自定义/非 JSON 转换器。

## 类型化响应 {#typed-response}

为您想要返回的形状定义一个 Java record：

```java
record ActorsFilms(String actor, List<String> movies) {}
```

请求 `ChatClient` 填充它。
不是用 `.content()` 结束调用（它返回原始文本回复），而是用 `.entity(...)` 结束并传递您的目标类型：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class);
```

结果是一个类型化的 `ActorsFilms`，您可以传递给代码的其余部分：

```java
films.actor();     // "Tom Hanks"
films.movies();    // ["Forrest Gump", "Cast Away", ...]
```

在幕后，Spring AI 做了三件事：模式生成器将您的 `ActorsFilms` record 转换为 JSON 模式，该模式被附加到提示的系统上下文中，模型的 JSON 答案被交给类型转换器，将其解析回您的 record。

![Structured Output Basic Flow](/spring/spring-ai/images/structured-output-basic.png)

这适用于 Spring AI 支持的每个模型 — 没有任何特定于提供者的内容。

::: info 注意
`.entity(...)` 仅适用于 `.call()`。
类型化解析需要完整的响应，因此它在流式路径上不可用（`.stream()` 返回文本块，而不是类型化对象）。
这适用于本页的每个变体 — `Class`、`ParameterizedTypeReference`、自定义转换器，无论是否带有可靠性开关。
:::

默认的 `.entity(...)` 调用没有保证。
模型被*请求*生成匹配模式的 JSON，而不是被*强制*这样做。
大多数时候它会遵守；有时它会返回额外的字段、省略必需的字段或将 JSON 包装在散文中，解析器会抛出异常。
下面的两个开关解决了这个问题。

## 泛型类型：Lists、Maps 等 {#generic-types-lists-maps-and-beyond}

`.entity(Class)` 用于具体类。
对于泛型类型 — `List<ActorsFilms>`、`Map<String, ActorsFilms>` — 使用 `ParameterizedTypeReference`：

```java
List<ActorsFilms> films = chatClient.prompt()
    .user("Generate filmographies for three random actors.")
    .call()
    .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

## 可靠性开关 {#reliability-switches-47}

所有 `.entity(...)`（和 `.responseEntity(...)`）重载都接受可选的 `Consumer<EntityParamSpec>`，它启用两种独立的、可组合的行为。

### 不要在格式错误的输出上失败 {#dont-fail-on-malformed-output-48}

`validateSchema()` 开启自我修正重试循环：Spring AI 根据实体的模式验证响应，如果验证失败，特定错误会附加到提示中并重新发出调用 — 默认最多 3 次尝试。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.validateSchema());
```

有关重试循环如何工作以及如何自定义它的信息，请参阅[模式验证和自我修正](/spring/spring-ai/api/structured-output/validation)。

### 更强的上游保证 {#stronger-upstream-guarantees-49}

`useProviderStructuredOutput()` 将模式作为 API 级别的约束发送给提供者，因此提供者的运行时强制执行一致性，而不是依赖提示指令。

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec.useProviderStructuredOutput());
```

这要求底层模型支持原生结构化输出。
有关支持的提供者和限制，请参阅[提供者原生结构化输出](/spring/spring-ai/api/structured-output/native)。

### 组合两者 {#combining-both}

这两个开关解决不同的问题，可以自然组合：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorsFilms.class, spec -> spec
        .useProviderStructuredOutput()
        .validateSchema());
```

`useProviderStructuredOutput()` 通过在 API 级别约束模型来最小化格式错误输出的机会。
`validateSchema()` 捕获残余情况 — 提供者边缘情况、推理模型怪癖 — 并自动修正它们。
当下游代码不能容忍形状偏差时，使用两者。

## 获取完整响应 {#getting-the-full-response}

`.entity(...)` 只返回解析后的对象。
如果您还需要底层的 `ChatResponse` — 用于 token 使用、可观测性元数据或实体之外的任何内容 — 使用 `.responseEntity(...)`：

```java
ResponseEntity<ChatResponse, ActorsFilms> result = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .responseEntity(ActorsFilms.class);

ActorsFilms films = result.entity();
ChatResponse raw = result.response();
long totalTokens = raw.getMetadata().getUsage().getTotalTokens();
```

它具有与 `.entity(...)` 相同的重载集 — `Class`、`ParameterizedTypeReference`、自定义 `StructuredOutputConverter` 和 `EntityParamSpec` consumer 都适用。

## 自定义和非 JSON 输出 {#custom-and-non-json-output}

当内置的 JSON 解析不够用时 — 模型将 JSON 包装在 markdown 围栏中，或者您需要非 JSON 格式如 YAML 或 CSV — 将您自己的 `StructuredOutputConverter<T>` 传递给 `.entity(...)`。
参见[输出转换器](/spring/spring-ai/api/structured-output/converters)。

## 速查表 {#cheat-sheet}

| 您需要 | 使用 |
| --- | --- |
| 默认 — 适用于每个提供者 | `.entity(Type.class)` |
| 泛型类型如 `List<T>`、`Map<K,V>` | `.entity(new ParameterizedTypeReference<...>() {})` |
| 不要在格式错误的输出上失败 | `.entity(Type.class, spec -> spec.validateSchema())` |
| 来自提供者的更强上游保证 | `.entity(Type.class, spec -> spec.useProviderStructuredOutput())` |
| 两者 — 请求约束 + 响应重试 | `.entity(Type.class, spec -> spec.useProviderStructuredOutput().validateSchema())` |
| Token 使用/元数据与实体一起 | `.responseEntity(...)`（相同的重载） |
| 模型将 JSON 包装在 markdown 围栏中，或非 JSON 格式 | 实现 [`StructuredOutputConverter<T>`](/spring/spring-ai/api/structured-output/converters) 并传递给 `.entity(...)` |
| 流式响应 | 不支持 — `.entity(...)` 仅适用于 `.call()`；`.stream()` 返回文本块，而不是类型化对象 |

::: tip 提示
结构化输出是将模型输出转换为结构化类型的尽力而为。
模型不保证返回请求的结构。
当正确性很重要时，使用 `validateSchema()` 和/或 `useProviderStructuredOutput()`。
:::

::: info 注意
`StructuredOutputConverter` 不用于 LLM [工具调用](/spring/spring-ai/api/tools)，因为此功能本身默认提供结构化输出。
:::
