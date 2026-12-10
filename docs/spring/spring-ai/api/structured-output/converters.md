# Output Converter 输出转换器 {#StructuredOutputConverter}

[高级 `.entity(...)` API](/spring/spring-ai/api/structured-output) 是在 `StructuredOutputConverter` 抽象之上构建的。
大多数应用程序从不直接使用它。
当您需要以下功能时，请使用这个低级 API：

- 解析内置转换器拒绝的输出（例如，包裹在 markdown 代码块中的 JSON）；
- 生成非 JSON 格式，如 YAML 或 CSV；
- 直接对低级 [`ChatModel`](/spring/spring-ai/api/chatmodel) API 使用转换器。

Spring AI `Structured Output Converter` 将 LLM 输出转换为结构化格式。
如下图所示，这种方法围绕 LLM 文本补全端点运行：

![结构化输出转换器架构](/spring/spring-ai/images/structured-output-architecture.jpg)

结构化输出转换器在 LLM 调用前后都起作用。
在调用之前，转换器将格式指令附加到提示词中，引导模型生成所需的输出结构。
在调用之后，转换器解析模型的文本输出并将其映射到结构化类型的实例。

::: tip 提示
`StructuredOutputConverter` 是将模型输出转换为结构化输出的尽力而为的方法。
AI 模型不能保证按请求返回结构化输出。
考虑将其与[模式验证](/spring/spring-ai/api/structured-output/validation)结合使用，以确保模型输出符合预期。
:::

::: tip 提示
`StructuredOutputConverter` 不用于 LLM [Tool Calling 工具调用](/spring/spring-ai/api/tools)，因为此功能本身默认提供结构化输出。
:::

## Structured Output API {#structured-output-api}

`StructuredOutputConverter` 接口允许您获取结构化输出，例如将输出映射到 Java 类或从基于文本的 AI 模型输出中获取值数组。
接口定义为：

```java
public interface StructuredOutputConverter<T> extends Converter<String, T>, FormatProvider {

    /**
     * Returns the JSON schema for the structured output of an LLM call,
     * or NO_JSON_SCHEMA ("") if not available.
     */
    default String getJsonSchema() {
        return NO_JSON_SCHEMA;
    }

}
```

它结合了 Spring [Converter&lt;String, T&gt;](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/converter/Converter.html) 接口和 `FormatProvider` 接口：

```java
public interface FormatProvider {
    String getFormat();
}
```

下图显示了使用结构化输出 API 时的数据流。

![结构化输出 API](/spring/spring-ai/images/structured-output-api.jpg)

`FormatProvider` 向 AI 模型提供特定的格式化指南，使其能够生成可以使用 `Converter` 转换为指定目标类型 `T` 的文本输出。
以下是此类格式化指令的示例：

```
  Your response should be in JSON format.
  The data structure for the JSON should match this Java class: java.util.HashMap
  Do not include any explanations, only provide a RFC8259 compliant JSON response following this format without deviation.
```

格式指令通常使用 [PromptTemplate](/spring/spring-ai/api/prompt#_prompttemplate) 附加到用户输入的末尾，如下所示：

```java
    StructuredOutputConverter outputConverter = ...
    String userInputTemplate = """
        ... user text input ....
        {format}
        """; // 带有 "format" 占位符的用户输入。
    Prompt prompt = new Prompt(
            PromptTemplate.builder()
                    .template(this.userInputTemplate)
                    .variables(Map.of(..., "format", this.outputConverter.getFormat())) // 用转换器的格式替换 "format" 占位符。
                    .build().createMessage()
    );
```

`Converter<String, T>` 负责将模型的输出文本转换为指定类型 `T` 的实例。

### `getJsonSchema()` 的作用 {#_getjsonschema}

`getJsonSchema()` 在 2.0 中作为 `StructuredOutputConverter` 上的默认方法添加，是让转换器参与 [`useProviderStructuredOutput()`](/spring/spring-ai/api/structured-output/native) 和 [`validateSchema()`](/spring/spring-ai/api/structured-output/validation) 的桥梁。
实现它以返回您的模式（通常通过委托给 `BeanOutputConverter`），两个开关都可以工作；保持默认值，两个开关对该转换器都变成空操作。

### 可用的转换器 {#available-converters}

Spring AI 提供 `AbstractConversionServiceOutputConverter`、`AbstractMessageOutputConverter`、`BeanOutputConverter`、`MapOutputConverter` 和 `ListOutputConverter` 实现：

![结构化输出类层次结构](/spring/spring-ai/images/structured-output-hierarchy4.jpg)

- `AbstractConversionServiceOutputConverter<T>` - 提供预配置的 [GenericConversionService](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/convert/support/GenericConversionService.html) 用于将 LLM 输出转换为所需格式。不提供默认的 `FormatProvider` 实现。
- `AbstractMessageOutputConverter<T>` - 提供预配置的 [MessageConverter](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/jms/support/converter/MessageConverter.html) 用于将 LLM 输出转换为所需格式。不提供默认的 `FormatProvider` 实现。
- `BeanOutputConverter<T>` - 配置指定的 Java 类（例如 Bean）或 [ParameterizedTypeReference](https://docs.spring.io/spring-framework/docs/current/javadoc-api/org/springframework/core/ParameterizedTypeReference.html)，此转换器采用 `FormatProvider` 实现，指导 AI 模型生成符合从指定 Java 类派生的 `DRAFT_2020_12` JSON Schema 的 JSON 响应。随后，它使用 `JsonMapper` 将 JSON 输出反序列化为目标类的 Java 对象实例。
- `MapOutputConverter` - 扩展 `AbstractMessageOutputConverter` 的功能，带有引导 AI 模型生成 RFC8259 兼容 JSON 响应的 `FormatProvider` 实现。此外，它包含一个转换器实现，使用提供的 `MessageConverter` 将 JSON 有效负载转换为 `java.util.Map<String, Object>` 实例。
- `ListOutputConverter` - 扩展 `AbstractConversionServiceOutputConverter` 并包含一个针对逗号分隔列表输出定制的 `FormatProvider` 实现。转换器实现使用提供的 `ConversionService` 将模型文本输出转换为 `java.util.List`。

## 使用转换器 {#using-converters}

以下部分展示如何使用可用的转换器生成结构化输出。
每个都显示了高级 `ChatClient` API 和低级 `ChatModel` API 两种方式。

### Bean Output Converter {#bean-output-converter}

以下示例展示如何使用 `BeanOutputConverter` 生成演员的电影作品列表。

表示演员电影作品的目标记录：

```java
record ActorsFilms(String actor, List<String> movies) {
}
```

以下是如何使用高级、流畅的 `ChatClient` API 应用 `BeanOutputConverter`：

```java
ActorsFilms actorsFilms = ChatClient.create(chatModel).prompt()
        .user(u -> u.text("Generate the filmography of 5 movies for {actor}.")
                    .param("actor", "Tom Hanks"))
        .call()
        .entity(ActorsFilms.class);
```

或直接使用低级 `ChatModel` API：

```java
BeanOutputConverter<ActorsFilms> beanOutputConverter =
    new BeanOutputConverter<>(ActorsFilms.class);

String format = this.beanOutputConverter.getFormat();

String actor = "Tom Hanks";

String template = """
        Generate the filmography of 5 movies for {actor}.
        {format}
        """;

Generation generation = chatModel.call(
    PromptTemplate.builder().template(this.template).variables(Map.of("actor", this.actor, "format", this.format)).build().create()).getResult();

ActorsFilms actorsFilms = this.beanOutputConverter.convert(this.generation.getOutput().getText());
```

#### 生成模式中的属性排序 {#property-ordering-in-generated-schema}

`BeanOutputConverter` 通过 `@JsonPropertyOrder` 注解支持生成的 JSON 模式中的自定义属性排序。
此注解允许您指定属性在模式中出现的确切顺序，无论它们在类或记录中的声明顺序如何。

例如，确保 `ActorsFilms` 记录中属性的特定排序：

```java
@JsonPropertyOrder({"actor", "movies"})
record ActorsFilms(String actor, List<String> movies) {}
```

此注解适用于记录和常规 Java 类。

#### 泛型 Bean 类型 {#generic-bean-types}

使用 `ParameterizedTypeReference` 构造函数指定更复杂的目标类结构。
例如，表示演员及其电影作品的列表：

```java
List<ActorsFilms> actorsFilms = ChatClient.create(chatModel).prompt()
        .user("Generate the filmography of 5 movies for Tom Hanks and Bill Murray.")
        .call()
        .entity(new ParameterizedTypeReference<List<ActorsFilms>>() {});
```

或直接使用低级 `ChatModel` API：

```java
BeanOutputConverter<List<ActorsFilms>> outputConverter = new BeanOutputConverter<>(
        new ParameterizedTypeReference<List<ActorsFilms>>() { });

String format = this.outputConverter.getFormat();
String template = """
        Generate the filmography of 5 movies for Tom Hanks and Bill Murray.
        {format}
        """;

Prompt prompt = PromptTemplate.builder().template(this.template).variables(Map.of("format", this.format)).build().create();

Generation generation = chatModel.call(this.prompt).getResult();

List<ActorsFilms> actorsFilms = this.outputConverter.convert(this.generation.getOutput().getText());
```

### Map Output Converter {#map-output-converter}

以下代码片段展示如何使用 `MapOutputConverter` 将模型输出转换为 map 中的数字列表。

```java
Map<String, Object> result = ChatClient.create(chatModel).prompt()
        .user(u -> u.text("Provide me a List of {subject}")
                    .param("subject", "an array of numbers from 1 to 9 under they key name 'numbers'"))
        .call()
        .entity(new ParameterizedTypeReference<Map<String, Object>>() {});
```

或直接使用低级 `ChatModel` API：

```java
MapOutputConverter mapOutputConverter = new MapOutputConverter();

String format = this.mapOutputConverter.getFormat();
String template = """
        Provide me a List of {subject}
        {format}
        """;

Prompt prompt = PromptTemplate.builder().template(this.template)
.variables(Map.of("subject", "an array of numbers from 1 to 9 under they key name 'numbers'", "format", this.format)).build().create();

Generation generation = chatModel.call(this.prompt).getResult();

Map<String, Object> result = this.mapOutputConverter.convert(this.generation.getOutput().getText());
```

### List Output Converter {#list-output-converter}

以下代码片段展示如何使用 `ListOutputConverter` 将模型输出转换为冰淇淋口味列表。

```java
List<String> flavors = ChatClient.create(chatModel).prompt()
                .user(u -> u.text("List five {subject}")
                            .param("subject", "ice cream flavors"))
                .call()
                .entity(new ListOutputConverter(new DefaultConversionService()));
```

或直接使用低级 `ChatModel` API：

```java
ListOutputConverter listOutputConverter = new ListOutputConverter(new DefaultConversionService());

String format = this.listOutputConverter.getFormat();
String template = """
        List five {subject}
        {format}
        """;

Prompt prompt = PromptTemplate.builder().template(this.template).variables(Map.of("subject", "ice cream flavors", "format", this.format)).build().create();

Generation generation = this.chatModel.call(this.prompt).getResult();

List<String> list = this.listOutputConverter.convert(this.generation.getOutput().getText());
```

## 自定义转换器 {#custom-converters}

内置的 `BeanOutputConverter` 是严格的：它期望模型的响应是可解析的 JSON，仅此而已。
但模型经常将其 JSON 包裹在 markdown 代码块中：

````text
Here's the filmography:
```json
{ "actor": "Tom Hanks", "movies": ["Forrest Gump", "Cast Away"] }
```
````

`BeanOutputConverter` 将在 "Here's" 的第一个 `H` 处抛出异常。
常见的修复方法是自定义转换器，在委托给默认解析器之前剥离代码块并提取 JSON：

```java
public class LenientJsonOutputConverter<T> implements StructuredOutputConverter<T> {

    private static final Pattern FENCE = Pattern.compile("```(?:json)?\\s*([\\s\\S]*?)```");

    private final BeanOutputConverter<T> delegate;

    public LenientJsonOutputConverter(Class<T> targetType) {
        this.delegate = new BeanOutputConverter<>(targetType);
    }

    @Override public String getFormat()     { return delegate.getFormat(); }
    @Override public String getJsonSchema() { return delegate.getJsonSchema(); }

    @Override
    public T convert(String source) {
        var matcher = FENCE.matcher(source);
        String json = matcher.find() ? matcher.group(1).trim() : source.trim();
        return delegate.convert(json);
    }
}
```

将其传递给 `.entity(...)` 而不是 `Class`：

```java
ActorsFilms films = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(new LenientJsonOutputConverter<>(ActorsFilms.class));
```

因为此转换器将 `getJsonSchema()` 委托给底层的 `BeanOutputConverter`，所以两个可靠性开关仍然有效——[`validateSchema()`](/spring/spring-ai/api/structured-output/validation) 和 [`useProviderStructuredOutput()`](/spring/spring-ai/api/structured-output/native) 对默认转换器将使用的相同模式进行操作。
参见 [`getJsonSchema()` 的作用](#_getjsonschema)。

### 非 JSON 格式 {#non-json-formats}

对于 JSON 范围之外的格式——用于配置生成器的 YAML、用于数据提取的 CSV——从头实现 `StructuredOutputConverter`：编写自己的 `getFormat()` 提示词和自己的 `convert(...)` 解析器。
将 `getJsonSchema()` 保持为默认值，两个可靠性开关都不参与——基于提示词的路径像内置转换器一样运行。
