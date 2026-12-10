# Qdrant

本节将引导您设置 Qdrant `VectorStore` 来存储文档嵌入向量并执行相似性搜索。

[Qdrant](https://www.qdrant.tech/) 是一个开源的高性能向量搜索引擎/数据库。它使用 HNSW（Hierarchical Navigable Small World）算法进行高效的 k-NN 搜索操作，并提供基于元数据查询的高级过滤功能。

## 先决条件 {#prerequisites}

- Qdrant 实例：按照 Qdrant 文档中的[安装说明](https://qdrant.tech/documentation/guides/installation/)设置 Qdrant 实例。
- 如果需要，获取 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 的 API 密钥以生成 `QdrantVectorStore` 存储的嵌入向量。

::: info 注意
建议预先[创建](https://qdrant.tech/documentation/concepts/collections/#create-a-collection) Qdrant 集合，使用适当的维度和配置。
如果未创建集合，`QdrantVectorStore` 将尝试使用 `Cosine` 相似度和配置的 `dimensions` 创建一个，或者如果未设置则使用配置的 `EmbeddingModel` 的维度。
:::

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 Qdrant Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-qdrant</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-qdrant'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

请查看向量存储的[配置参数](/spring/spring-ai/api/vectordbs/qdrant#qdrant-vectorstore-properties)列表，了解默认值和配置选项。

::: tip 提示
请参阅[Artifact 仓库](/spring/spring-ai/getting-started#artifact-repositories)部分将 Maven Central 和/或 Snapshot 仓库添加到您的构建文件中。
:::

向量存储实现可以为您初始化所需的模式，但您必须通过在构建器中指定 `initializeSchema` 布尔值或在 `application.properties` 文件中设置 `...initialize-schema=true` 来选择启用。

::: info 注意
这是一个重大变更！在早期版本的 Spring AI 中，此模式初始化默认发生。
:::

此外，您还需要一个配置好的 `EmbeddingModel` bean。请参阅 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 部分了解更多信息。

现在您可以在应用程序中自动装配 `QdrantVectorStore` 作为向量存储。

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to Qdrant
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#qdrant-vectorstore-properties}

要连接到 Qdrant 并使用 `QdrantVectorStore`，您需要提供实例的访问详情。
可以通过 Spring Boot 的 `application.yml` 提供简单配置：

```yaml
spring:
  ai:
    vectorstore:
      qdrant:
        host: <qdrant host>
        port: <qdrant grpc port>
        api-key: <qdrant api key>
        collection-name: <collection name>
        content-field-name: <content field name>
        use-tls: false
        initialize-schema: true
```

以 `spring.ai.vectorstore.qdrant.*` 开头的属性用于配置 `QdrantVectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.qdrant.host` | Qdrant 服务器的主机 | `localhost` |
| `spring.ai.vectorstore.qdrant.port` | Qdrant 服务器的 gRPC 端口 | `6334` |
| `spring.ai.vectorstore.qdrant.api-key` | 用于认证的 API 密钥 | \- |
| `spring.ai.vectorstore.qdrant.collection-name` | 要使用的集合名称 | `vector_store` |
| `spring.ai.vectorstore.qdrant.content-field-name` | 在 Qdrant payload 中存储文档内容的字段名称。在与使用不同字段名称的现有集合集成时很有用（例如 "page_content"、"text"、"content"） | `doc_content` |
| `spring.ai.vectorstore.qdrant.use-tls` | 是否使用 TLS（HTTPS） | `false` |
| `spring.ai.vectorstore.qdrant.initialize-schema` | 是否初始化模式 | `false` |
| `spring.ai.vectorstore.qdrant.dimensions` | 集合的向量大小。确定由 `initialize-schema` 创建的集合大小，也是 `upsert` 检查向量的大小。如果未设置，从现有集合读取，或从 `EmbeddingModel` 获取 | \- |

## Upsert 支持 {#upsert-support}

`QdrantVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此您可以将文档与在其他地方计算的嵌入向量一起写入，而不是让存储嵌入它们。
使用相同的 id 再次写入会替换现有行，因此使用稳定 id 的重新运行不会创建重复项。
请参阅[写入用户提供的嵌入向量](/spring/spring-ai/api/vectordbs#writing-precomputed-embeddings)了解详情。

## 手动配置 {#manual-configuration}

您可以手动配置 Qdrant 向量存储，而不是使用 Spring Boot 自动配置。为此，您需要将 `spring-ai-qdrant-store` 添加到您的项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-qdrant-store</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-qdrant-store'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

创建一个 Qdrant 客户端 bean：

```java
@Bean
public QdrantClient qdrantClient() {
    QdrantGrpcClient.Builder grpcClientBuilder =
        QdrantGrpcClient.newBuilder(
            "<QDRANT_HOSTNAME>",
            <QDRANT_GRPC_PORT>,
            <IS_TLS>);
    grpcClientBuilder.withApiKey("<QDRANT_API_KEY>");

    return new QdrantClient(grpcClientBuilder.build());
}
```

然后使用 builder 模式创建 `QdrantVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(QdrantClient qdrantClient, EmbeddingModel embeddingModel) {
    return QdrantVectorStore.builder(qdrantClient, embeddingModel)
        .collectionName("custom-collection")     // Optional: defaults to "vector_store"
        .contentFieldName("page_content")        // Optional: defaults to "doc_content"
        .initializeSchema(true)                  // Optional: defaults to false
        .batchingStrategy(new TokenCountBatchingStrategy()) // Optional: defaults to TokenCountBatchingStrategy
        .build();
}

// This can be any EmbeddingModel implementation
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## 使用现有集合 {#working-with-existing-collections}

当将 Spring AI 与预先存在的 Qdrant 集合集成时，您可能需要配置内容字段名称以匹配已使用的模式。

默认情况下，`QdrantVectorStore` 将文档内容存储在名为 `doc_content` 的字段中。但是，现有集合可能使用不同的命名约定，如 `page_content`、`text`、`content` 或其他自定义名称。

### 使用自定义内容字段名称 {#using-custom-content-field-names}

您可以配置内容字段名称以匹配现有的集合模式：

**通过属性：**

```yaml
spring:
  ai:
    vectorstore:
      qdrant:
        collection-name: my_existing_collection
        content-field-name: page_content  # Match existing schema
```

**以编程方式：**

```java
@Bean
public VectorStore vectorStore(QdrantClient qdrantClient, EmbeddingModel embeddingModel) {
    return QdrantVectorStore.builder(qdrantClient, embeddingModel)
        .collectionName("my_existing_collection")
        .contentFieldName("text")  // Use existing field name
        .initializeSchema(false)   // Don't recreate existing schema
        .build();
}
```

## 元数据过滤 {#metadata-filtering}

您也可以利用通用、可移植的[元数据过滤器](/spring/spring-ai/api/vectordbs#metadata-filters)与 Qdrant 存储一起使用。

例如，您可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("The World")
        .topK(TOP_K)
        .similarityThreshold(SIMILARITY_THRESHOLD)
        .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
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
这些（可移植的）过滤器表达式会自动转换为专有的 Qdrant [过滤器表达式](https://qdrant.tech/documentation/concepts/filtering/)。
:::

## 访问原生客户端 {#accessing-the-native-client}

Qdrant Vector Store 实现通过 `getNativeClient()` 方法提供对底层原生 Qdrant 客户端（`QdrantClient`）的访问：

```java
QdrantVectorStore vectorStore = context.getBean(QdrantVectorStore.class);
Optional<QdrantClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    QdrantClient client = nativeClient.get();
    // Use the native client for Qdrant-specific operations
}
```

原生客户端使您可以访问可能未通过 `VectorStore` 接口公开的 Qdrant 特定功能和操作。
