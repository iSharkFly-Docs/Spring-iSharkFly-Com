# Weaviate

本节将引导您设置 Weaviate VectorStore 来存储文档嵌入向量并执行相似性搜索。

[Weaviate](https://weaviate.io/) 是一个开源向量数据库，允许您存储数据对象和来自您喜爱的 ML 模型的向量嵌入，并无缝扩展到数十亿个数据对象。
它提供了存储文档嵌入向量、内容和元数据以及搜索这些嵌入向量（包括元数据过滤）的工具。

## 先决条件 {#prerequisites}

- 一个正在运行的 Weaviate 实例。以下选项可用：

  - [Weaviate Cloud Service](https://console.weaviate.cloud/)（需要创建账户和 API 密钥）
  - [Docker 容器](https://weaviate.io/developers/weaviate/installation/docker)

- 如果需要，获取 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 的 API 密钥以生成 `WeaviateVectorStore` 存储的嵌入向量。

## 依赖项 {#dependencies}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

将 Weaviate Vector Store 依赖项添加到您的项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-weaviate-store</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-weaviate-store'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

## 配置 {#configuration}

要连接到 Weaviate 并使用 `WeaviateVectorStore`，您需要提供实例的访问详情。
可以通过 Spring Boot 的 *application.properties* 提供配置：

```properties
spring.ai.vectorstore.weaviate.host=<host_of_your_weaviate_instance>
spring.ai.vectorstore.weaviate.scheme=<http_or_https>
spring.ai.vectorstore.weaviate.api-key=<your_api_key>
# API key if needed, e.g. OpenAI
spring.ai.openai.api-key=<api-key>
```

如果您更喜欢使用环境变量存储敏感信息（如 API 密钥），您有多种选择：

### 选项 1：使用 Spring 表达式语言（SpEL） {#option-1-using-spring-expression-language-spel}

您可以使用自定义环境变量名称，并在应用程序配置中引用它们：

```yaml
# In application.yml
spring:
  ai:
    vectorstore:
      weaviate:
        host: ${WEAVIATE_HOST}
        scheme: ${WEAVIATE_SCHEME}
        api-key: ${WEAVIATE_API_KEY}
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# In your environment or .env file
export WEAVIATE_HOST=<host_of_your_weaviate_instance>
export WEAVIATE_SCHEME=<http_or_https>
export WEAVIATE_API_KEY=<your_api_key>
export OPENAI_API_KEY=<api-key>
```

### 选项 2：在代码中访问环境变量 {#option-2-accessing-environment-variables-programmatically}

或者，您可以在 Java 代码中访问环境变量：

```java
String weaviateApiKey = System.getenv("WEAVIATE_API_KEY");
String openAiApiKey = System.getenv("OPENAI_API_KEY");
```

::: info 注意
如果您选择创建 shell 脚本来管理环境变量，请确保在启动应用程序之前通过"sourcing"文件运行它，即 `source <your_script_name>.sh`。
:::

## 自动配置 {#auto-configuration}

Spring AI 为 Weaviate Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-weaviate</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-weaviate'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

请查看向量存储的[配置参数](/spring/spring-ai/api/vectordbs/weaviate#_weaviatevectorstore_properties)列表，了解默认值和配置选项。

::: tip 提示
请参阅[Artifact 仓库](/spring/spring-ai/getting-started#artifact-repositories)部分将 Maven Central 和/或 Snapshot 仓库添加到您的构建文件中。
:::

此外，您还需要一个配置好的 `EmbeddingModel` bean。
请参阅 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 部分了解更多信息。

这是所需 bean 的示例：

```java
@Bean
public EmbeddingModel embeddingModel() {
    // Retrieve API key from a secure source or environment variable
    String apiKey = System.getenv("OPENAI_API_KEY");

    // Can be any other EmbeddingModel implementation
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(apiKey).build());
}
```

现在您可以在应用程序中自动装配 `WeaviateVectorStore` 作为向量存储。

## 手动配置 {#manual-configuration}

您可以使用 builder 模式手动配置 `WeaviateVectorStore`，而不是使用 Spring Boot 自动配置：

```java
@Bean
public WeaviateClient weaviateClient() {
    return new WeaviateClient(new Config("http", "localhost:8080"));
}

@Bean
public VectorStore vectorStore(WeaviateClient weaviateClient, EmbeddingModel embeddingModel) {
    return WeaviateVectorStore.builder(weaviateClient, embeddingModel)
        .options(options)                              // Optional: use custom options
        .consistencyLevel(ConsistentLevel.QUORUM)      // Optional: defaults to ConsistentLevel.ONE
        .filterMetadataFields(List.of(                 // Optional: fields that can be used in filters
            MetadataField.text("country"),
            MetadataField.number("year")))
        .build();
}
```

## 元数据过滤 {#metadata-filtering}

您也可以利用通用、可移植的[元数据过滤器](/spring/spring-ai/api/vectordbs#metadata-filters)与 Weaviate 存储一起使用。

例如，您可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或使用 `Filter.Expression` DSL 以编程方式：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression(b.and(
        b.in("country", "UK", "NL"),
        b.gte("year", 2020)).build()).build());
```

::: info 注意
这些（可移植的）过滤器表达式会自动转换为专有的 Weaviate [where 过滤器](https://weaviate.io/developers/weaviate/api/graphql/filters)。
:::

例如，这个可移植的过滤器表达式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

转换为专有的 Weaviate GraphQL 过滤器格式：

```graphql
operator: And
operands:
    [{
        operator: Or
        operands:
            [{
                path: ["meta_country"]
                operator: Equal
                valueText: "UK"
            },
            {
                path: ["meta_country"]
                operator: Equal
                valueText: "NL"
            }]
    },
    {
        path: ["meta_year"]
        operator: GreaterThanEqual
        valueNumber: 2020
    }]
```

## 在 Docker 中运行 Weaviate {#run-weaviate-in-docker}

要快速开始使用本地 Weaviate 实例，您可以在 Docker 中运行它：

```bash
docker run -it --rm --name weaviate \
    -e AUTHENTICATION_ANONYMOUS_ACCESS_ENABLED=true \
    -e PERSISTENCE_DATA_PATH=/var/lib/weaviate \
    -e QUERY_DEFAULTS_LIMIT=25 \
    -e DEFAULT_VECTORIZER_MODULE=none \
    -e CLUSTER_HOSTNAME=node1 \
    -p 8080:8080 \
    semitechnologies/weaviate:1.31.22
```

这将启动一个可在 <http://localhost:8080> 访问的 Weaviate 实例。

## WeaviateVectorStore 属性 {#weaviatevectorstore-properties}

您可以在 Spring Boot 配置中使用以下属性来自定义 Weaviate Vector Store。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.weaviate.host` | Weaviate 服务器的主机 | localhost:8080 |
| `spring.ai.vectorstore.weaviate.scheme` | 连接模式 | http |
| `spring.ai.vectorstore.weaviate.api-key` | 用于认证的 API 密钥 |  |
| `spring.ai.vectorstore.weaviate.object-class` | 存储文档的类名 | SpringAiWeaviate |
| `spring.ai.vectorstore.weaviate.content-field-name` | 内容字段名称 | content |
| `spring.ai.vectorstore.weaviate.meta-field-prefix` | 元数据字段前缀 | meta\_ |
| `spring.ai.vectorstore.weaviate.consistency-level` | 一致性和速度之间的理想权衡 | ConsistentLevel.ONE |
| `spring.ai.vectorstore.weaviate.filter-field` | 配置可用于过滤器的元数据字段。格式：spring.ai.vectorstore.weaviate.filter-field.&lt;field-name&gt;=&lt;field-type&gt; |  |

::: tip 提示
对象类名应以大写字母开头，字段名应以小写字母开头。
参见 [data-object-concepts](https://weaviate.io/developers/weaviate/concepts/data#data-object-concepts)
:::

## 访问原生客户端 {#accessing-the-native-client}

Weaviate Vector Store 实现通过 `getNativeClient()` 方法提供对底层原生 Weaviate 客户端（`WeaviateClient`）的访问：

```java
WeaviateVectorStore vectorStore = context.getBean(WeaviateVectorStore.class);
Optional<WeaviateClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    WeaviateClient client = nativeClient.get();
    // Use the native client for Weaviate-specific operations
}
```

原生客户端使您可以访问可能未通过 `VectorStore` 接口公开的 Weaviate 特定功能和操作。
