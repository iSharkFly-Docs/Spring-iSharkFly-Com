# PostgresML Embeddings

Spring AI 支持 PostgresML 文本 embeddings 模型。

嵌入是文本的数字表示。
它们用于将单词和句子表示为向量，即数字数组。
嵌入可以通过使用距离度量比较数字向量的相似性来查找相似的文本片段，或者可以用作其他机器学习模型的输入特征，因为大多数算法不能直接使用文本。

许多预训练的 LLM 可以用于在 PostgresML 中从文本生成嵌入。
您可以在 Hugging Face 上浏览所有 [可用模型](https://huggingface.co/models?library=sentence-transformers) 以找到最佳解决方案。

## 添加仓库和 BOM {#add-repositories-and-bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅 [构件仓库](/spring/spring-ai/getting-started#artifact-repositories) 部分将这些仓库添加到您的构建系统。

为了帮助进行依赖管理，Spring AI 提供了 BOM（物料清单）以确保在整个项目中使用一致的 Spring AI 版本。请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建系统。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的构件名称有重大变更。
请参阅 [升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) 获取更多信息。
:::

Spring AI 为 PostgresML Embedding 模型提供 Spring Boot 自动配置。
要启用它，请将以下依赖添加到项目的 Maven `pom.xml` 文件：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-postgresml-embedding</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-postgresml-embedding'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建文件。
:::

使用 `spring.ai.postgresml.embedding.*` 属性配置您的 `PostgresMlEmbeddingModel`。

### Embedding 属性 {#embedding-properties}

::: info 注意
embedding 自动配置的启用和禁用现在通过前缀为 `spring.ai.model.embedding` 的顶级属性进行配置。

要启用，spring.ai.model.embedding=postgresml（默认启用）

要禁用，spring.ai.model.embedding=none（或任何与 postgresml 不匹配的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.postgresml.embedding` 是配置 PostgresML embeddings `EmbeddingModel` 实现的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.postgresml.embedding.enabled（已移除且不再有效） | 启用 PostgresML embedding 模型。 | true |
| spring.ai.model.embedding | 启用 PostgresML embedding 模型。 | postgresml |
| spring.ai.postgresml.embedding.create-extension | 执行 SQL 'CREATE EXTENSION IF NOT EXISTS pgml' 以启用扩展 | false |
| spring.ai.postgresml.embedding.transformer | 用于 embedding 的 Hugging Face transformer 模型。 | distilbert-base-uncased |
| spring.ai.postgresml.embedding.kwargs | 附加的 transformer 特定选项。 | 空 map |
| spring.ai.postgresml.embedding.vector-type | 用于 embedding 的 PostgresML 向量类型。支持两个选项：`PG_ARRAY` 和 `PG_VECTOR`。 | PG_ARRAY |
| spring.ai.postgresml.embedding.metadata-mode | 文档元数据聚合模式 | EMBED |

::: tip 提示
所有以 `spring.ai.postgresml.embedding` 为前缀的属性都可以在运行时通过向 `EmbeddingRequest` 调用添加请求特定的 [embedding-options](#embedding-options) 来覆盖。
:::

## 运行时选项 {#embedding-options}

使用 [PostgresMlEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/postgresml/PostgresMlEmbeddingOptions.java) 配置 `PostgresMlEmbeddingModel` 的选项，如要使用的模型等。

在启动时，您可以将 `PostgresMlEmbeddingOptions` 传递给 `PostgresMlEmbeddingModel` 构造函数以配置用于所有 embedding 请求的默认选项。

在运行时，您可以在 `EmbeddingRequest` 中使用 `PostgresMlEmbeddingOptions` 覆盖默认选项。

例如，为特定请求覆盖默认模型名称：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
            PostgresMlEmbeddingOptions.builder()
                .transformer("intfloat/e5-small")
                .vectorType(VectorType.PG_ARRAY)
                .kwargs(Map.of("device", "gpu"))
                .build()));
```

## 示例控制器 {#sample-controller}

这将创建一个 `EmbeddingModel` 实现，您可以将其注入到您的类中。
这是一个使用 `EmbeddingModel` 实现的简单 `@Controller` 类示例。

```application.properties
spring.ai.postgresml.embedding.transformer=distilbert-base-uncased
spring.ai.postgresml.embedding.vector-type=PG_ARRAY
spring.ai.postgresml.embedding.metadata-mode=EMBED
spring.ai.postgresml.embedding.kwargs.device=cpu
```

```java
@RestController
public class EmbeddingController {

    private final EmbeddingModel embeddingModel;

    @Autowired
    public EmbeddingController(EmbeddingModel embeddingModel) {
        this.embeddingModel = embeddingModel;
    }

    @GetMapping("/ai/embedding")
    public Map embed(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        EmbeddingResponse embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 手动配置 {#manual-configuration}

您可以手动创建 `PostgresMlEmbeddingModel`，而不是使用 Spring Boot 自动配置。
为此，将 `spring-ai-postgresml` 依赖添加到项目的 Maven `pom.xml` 文件：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-postgresml</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-postgresml'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建文件。
:::

接下来，创建一个 `PostgresMlEmbeddingModel` 实例并使用它计算两个输入文本之间的相似性：

```java
var jdbcTemplate = new JdbcTemplate(dataSource); // 您的 posgresml 数据源

PostgresMlEmbeddingModel embeddingModel = new PostgresMlEmbeddingModel(this.jdbcTemplate,
        PostgresMlEmbeddingOptions.builder()
            .transformer("distilbert-base-uncased") // huggingface transformer 模型名称。
            .vectorType(VectorType.PG_VECTOR) // PostgreSQL 中的向量类型。
            .kwargs(Map.of("device", "cpu")) // 可选参数。
            .metadataMode(MetadataMode.EMBED) // 文档元数据模式。
            .build());

embeddingModel.afterPropertiesSet(); // 初始化 jdbc template 和数据库。

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

::: info 注意
手动创建时，必须在设置属性后、使用客户端之前调用 `afterPropertiesSet()`。
将 PostgresMlEmbeddingModel 创建为 `@Bean` 更方便（也更推荐）。
这样您就不必手动调用 `afterPropertiesSet()`：
:::

```java
@Bean
public EmbeddingModel embeddingModel(JdbcTemplate jdbcTemplate) {
    return new PostgresMlEmbeddingModel(jdbcTemplate,
        PostgresMlEmbeddingOptions.builder()
             ....
            .build());
}
```
