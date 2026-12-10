# OpenSearch

本节将引导您设置 `OpenSearchVectorStore` 来存储文档嵌入向量并执行相似性搜索。

[OpenSearch](https://opensearch.org) 是一个开源搜索和分析引擎，最初从 Elasticsearch 分叉而来，根据 Apache License 2.0 分发。它通过简化 AI 生成资产的集成和管理来增强 AI 应用程序开发。OpenSearch 支持向量、词法和混合搜索功能，利用高级向量数据库功能来促进低延迟查询和相似性搜索，详见[向量数据库页面](https://opensearch.org/platform/search/vector-database.html)。

[OpenSearch k-NN](https://opensearch.org/docs/latest/search-plugins/knn/index/) 功能允许用户从大型数据集中查询向量嵌入。嵌入向量是数据对象（如文本、图像、音频或文档）的数值表示。嵌入向量可以存储在索引中，并使用各种相似度函数进行查询。

## 先决条件 {#prerequisites}

- 一个正在运行的 OpenSearch 实例。以下选项可用：

  - [自管理 OpenSearch](https://opensearch.org/docs/latest/opensearch/install/index/)
  - [Amazon OpenSearch Service](https://docs.aws.amazon.com/opensearch-service/)

- 如果需要，获取 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 的 API 密钥以生成 `OpenSearchVectorStore` 存储的嵌入向量。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 OpenSearch Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-opensearch</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-opensearch'
}
```

::: tip 提示
对于自托管和 Amazon OpenSearch Service，使用相同的依赖项。
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

请查看向量存储的[配置参数](/spring/spring-ai/api/vectordbs/opensearch#_configuration_properties)列表，了解默认值和配置选项。

此外，您还需要一个配置好的 `EmbeddingModel` bean。请参阅 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 部分了解更多信息。

现在您可以在应用程序中自动装配 `OpenSearchVectorStore` 作为向量存储：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to OpenSearch
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#configuration-properties}

要连接到 OpenSearch 并使用 `OpenSearchVectorStore`，您需要提供实例的访问详情。
可以通过 Spring Boot 的 `application.yml` 提供简单配置：

```yaml
spring:
  ai:
    vectorstore:
      opensearch:
        uris: <opensearch instance URIs>
        username: <opensearch username>
        password: <opensearch password>
        index-name: spring-ai-document-index
        initialize-schema: true
        similarity-function: cosinesimil
        read-timeout: <time to wait for response>
        connect-timeout: <time to wait until connection established>
        path-prefix: <custom path prefix>
        ssl-bundle: <name of SSL bundle>
        aws:  # Only for Amazon OpenSearch Service
          host: <aws opensearch host>
          service-name: <aws service name>
          access-key: <aws access key>
          secret-key: <aws secret key>
          region: <aws region>
```

以 `spring.ai.vectorstore.opensearch.*` 开头的属性用于配置 `OpenSearchVectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.opensearch.uris` | OpenSearch 集群端点的 URI | \- |
| `spring.ai.vectorstore.opensearch.username` | 访问 OpenSearch 集群的用户名 | \- |
| `spring.ai.vectorstore.opensearch.password` | 指定用户名的密码 | \- |
| `spring.ai.vectorstore.opensearch.index-name` | 存储向量的索引名称 | `spring-ai-document-index` |
| `spring.ai.vectorstore.opensearch.initialize-schema` | 是否初始化所需的模式 | `false` |
| `spring.ai.vectorstore.opensearch.similarity-function` | 使用的相似度函数（cosinesimil、l1、l2、linf、innerproduct） | `cosinesimil` |
| `spring.ai.vectorstore.opensearch.use-approximate-knn` | 是否使用近似 k-NN 进行更快搜索。如果为 true，使用基于 HNSW 的近似搜索。如果为 false，使用精确暴力 k-NN。参见 [近似 k-NN](https://opensearch.org/docs/latest/search-plugins/knn/approximate-knn/) 和 [精确 k-NN](https://opensearch.org/docs/latest/search-plugins/knn/knn-score-script/) | `false` |
| `spring.ai.vectorstore.opensearch.dimensions` | 用于验证、内置索引映射和自定义映射中维度占位符的向量大小。未设置时，新的内置近似映射使用 1536；精确映射和自定义映射占位符使用嵌入模型的大小。自定义映射中的硬编码维度保留。对于现有索引，未设置的大小从其映射中读取。 | \- |
| `spring.ai.vectorstore.opensearch.mapping-json` | 索引的自定义 JSON 映射。覆盖默认映射生成。 | \- |
| `spring.ai.vectorstore.opensearch.read-timeout` | 等待对端响应的时间。0 - 无限。 | \- |
| `spring.ai.vectorstore.opensearch.connect-timeout` | 等待连接建立的时间。0 - 无限。 | \- |
| `spring.ai.vectorstore.opensearch.path-prefix` | OpenSearch API 端点的路径前缀。当 OpenSearch 在具有非根路径的反向代理后面时有用。 | \- |
| `spring.ai.vectorstore.opensearch.ssl-bundle` | SSL 连接情况下使用的 SSL Bundle 名称 | \- |
| `spring.ai.vectorstore.opensearch.aws.host` | OpenSearch 实例的主机名 | \- |
| `spring.ai.vectorstore.opensearch.aws.service-name` | AWS 服务名称 | \- |
| `spring.ai.vectorstore.opensearch.aws.access-key` | AWS 访问密钥 | \- |
| `spring.ai.vectorstore.opensearch.aws.secret-key` | AWS 秘密密钥 | \- |
| `spring.ai.vectorstore.opensearch.aws.region` | AWS 区域 | \- |

::: info 注意
您可以使用 `spring.ai.vectorstore.opensearch.aws.enabled` 属性控制是否启用 AWS 特定的 OpenSearch 自动配置。

- 如果此属性设置为 `false`，即使类路径上存在 AWS SDK 类，也会激活非 AWS OpenSearch 配置。这允许您在存在用于其他服务的 AWS SDK 的环境中使用自管理或第三方 OpenSearch 集群。
- 如果不存在 AWS SDK 类，始终使用非 AWS 配置。
- 如果存在 AWS SDK 类且该属性未设置或设置为 `true`，默认使用 AWS 特定配置。

这种回退逻辑确保用户对 OpenSearch 集成类型有明确控制，防止在不需要时意外激活 AWS 特定逻辑。
:::

::: info 注意
`path-prefix` 属性允许您在 OpenSearch 运行在使用非根路径的反向代理后面时指定自定义路径前缀。
例如，如果您的 OpenSearch 实例可在 `https://example.com/opensearch/` 而不是 `https://example.com/` 访问，您需要设置 `path-prefix: /opensearch`。
:::

以下相似度函数可用：

- `cosinesimil` - 默认，适用于大多数用例。测量向量之间的余弦相似度。
- `l1` - 向量之间的曼哈顿距离。
- `l2` - 向量之间的欧几里得距离。
- `linf` - 向量之间的切比雪夫距离。

## Upsert 支持 {#upsert-support}

`OpenSearchVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此您可以将文档与在其他地方计算的嵌入向量一起写入，而不是让存储嵌入它们。
使用相同的 id 再次写入会替换现有文档，因此使用稳定 id 的重新运行不会创建重复项。
Upsert 需要 `manageDocumentIds` 为 `true`（默认值），因为关闭它后 OpenSearch 会生成自己的 id，无法按 id 替换文档。
请参阅[写入用户提供的嵌入向量](/spring/spring-ai/api/vectordbs#writing-precomputed-embeddings)了解详情。

## 手动配置 {#manual-configuration}

您可以手动配置 OpenSearch 向量存储，而不是使用 Spring Boot 自动配置。为此，您需要将 `spring-ai-opensearch-store` 添加到您的项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-opensearch-store</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-opensearch-store'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

创建一个 OpenSearch 客户端 bean：

```java
@Bean
public OpenSearchClient openSearchClient() {
    RestClient restClient = RestClient.builder(
        HttpHost.create("http://localhost:9200"))
        .build();

    return new OpenSearchClient(new RestClientTransport(
        restClient, new JacksonJsonpMapper()));
}
```

然后使用 builder 模式创建 `OpenSearchVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(OpenSearchClient openSearchClient, EmbeddingModel embeddingModel) {
    return OpenSearchVectorStore.builder(openSearchClient, embeddingModel)
        .index("custom-index")                // Optional: defaults to "spring-ai-document-index"
        .similarityFunction("l2")             // Optional: defaults to "cosinesimil"
        .useApproximateKnn(true)              // Optional: defaults to false (exact k-NN)
        .dimensions(1536)                     // Optional: explicit vector size, see the defaults above
        .initializeSchema(true)               // Optional: defaults to false
        .batchingStrategy(new TokenCountBatchingStrategy()) // Optional: defaults to TokenCountBatchingStrategy
        .build();
}

// This can be any EmbeddingModel implementation
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

### 自定义映射 {#custom-mappings}

使用 `mappingJson` 或 `spring.ai.vectorstore.opensearch.mapping-json` 设置的自定义映射仅在存储创建索引时使用；它不会更改现有索引。
映射中的固定大小（如 `"dimension": 4`）创建一个接受四维向量的字段。
如果您还配置了 `dimensions`，请将其设置为相同的值：它控制验证但不会重写映射中的固定大小。
要让存储填充大小，请写 `"dimension": %s`，这将变成配置的 `dimensions`，或者未配置时使用嵌入模型的大小。
要创建索引而不调用嵌入模型，请显式配置 `dimensions`。

## 元数据过滤 {#metadata-filtering}

您也可以利用通用、可移植的[元数据过滤器](/spring/spring-ai/api/vectordbs#metadata-filters)与 OpenSearch 一起使用。

例如，您可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && 'article_type' == 'blog'").build());
```

或使用 `Filter.Expression` DSL 以编程方式：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression(b.and(
        b.in("author", "john", "jill"),
        b.eq("article_type", "blog")).build()).build());
```

::: info 注意
这些（可移植的）过滤器表达式会自动转换为专有的 OpenSearch [Query string query](https://opensearch.org/docs/latest/query-dsl/full-text/query-string/)。
:::

例如，这个可移植的过滤器表达式：

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

转换为专有的 OpenSearch 过滤器格式：

```text
(metadata.author:john OR jill) AND metadata.article_type:blog
```

## 访问原生客户端 {#accessing-the-native-client}

OpenSearch Vector Store 实现通过 `getNativeClient()` 方法提供对底层原生 OpenSearch 客户端（`OpenSearchClient`）的访问：

```java
OpenSearchVectorStore vectorStore = context.getBean(OpenSearchVectorStore.class);
Optional<OpenSearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    OpenSearchClient client = nativeClient.get();
    // Use the native client for OpenSearch-specific operations
}
```

原生客户端使您可以访问可能未通过 `VectorStore` 接口公开的 OpenSearch 特定功能和操作。
