# Neo4j

本节将引导您设置 `Neo4jVectorStore` 来存储文档嵌入向量并执行相似性搜索。

[Neo4j](https://neo4j.com) 是一个开源的 NoSQL 图数据库。
它是一个完全事务型数据库（ACID），以由关系连接的节点组成的图结构存储数据。
受到现实世界结构的启发，它允许在复杂数据上实现高查询性能，同时对开发者保持直观和简单。

[Neo4j 的向量搜索](https://neo4j.com/docs/cypher-manual/current/indexes-for-vector-search/)允许用户从大型数据集中查询向量嵌入。
嵌入向量是数据对象（如文本、图像、音频或文档）的数值表示。
嵌入向量可以存储在 *Node* 属性上，并可以使用 `db.index.vector.queryNodes()` 函数进行查询。
这些索引由 Lucene 提供支持，使用 Hierarchical Navigable Small World Graph（HNSW）对向量字段执行 k 近似最近邻（k-ANN）查询。

## 先决条件 {#prerequisites}

- 一个正在运行的 Neo4j（5.15+）实例。以下选项可用：

  - [Docker](https://hub.docker.com/_/neo4j) 镜像
  - [Neo4j Desktop](https://neo4j.com/download/)
  - [Neo4j Aura](https://neo4j.com/cloud/aura-free/)
  - [Neo4j Server](https://neo4j.com/deployment-center/) 实例

- 如果需要，获取 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 的 API 密钥以生成 `Neo4jVectorStore` 存储的嵌入向量。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 Neo4j Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-neo4j</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-neo4j'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

请查看向量存储的[配置属性](/spring/spring-ai/api/vectordbs/neo4j#neo4jvector-properties)列表，了解默认值和配置选项。

::: tip 提示
请参阅[Artifact 仓库](/spring/spring-ai/getting-started#artifact-repositories)部分将 Maven Central 和/或 Snapshot 仓库添加到您的构建文件中。
:::

向量存储实现可以为您初始化所需的模式，但您必须通过在适当的构造函数中指定 `initializeSchema` 布尔值或在 `application.properties` 文件中设置 `...initialize-schema=true` 来选择启用。

::: info 注意
这是一个重大变更！在早期版本的 Spring AI 中，此模式初始化默认发生。
:::

此外，您还需要一个配置好的 `EmbeddingModel` bean。请参阅 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 部分了解更多信息。

现在您可以在应用程序中自动装配 `Neo4jVectorStore` 作为向量存储。

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to Neo4j
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#neo4jvector-properties}

要连接到 Neo4j 并使用 `Neo4jVectorStore`，您需要提供实例的访问详情。
可以通过 Spring Boot 的 `application.yml` 提供简单配置：

```yaml
spring:
  neo4j:
    uri: <neo4j instance URI>
    authentication:
      username: <neo4j username>
      password: <neo4j password>
  ai:
    vectorstore:
      neo4j:
        initialize-schema: true
        database-name: neo4j
        index-name: custom-index
        embedding-dimension: 1536
        distance-type: cosine
```

以 `spring.neo4j.*` 开头的 Spring Boot 属性用于配置 Neo4j 客户端：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.neo4j.uri` | 连接到 Neo4j 实例的 URI | `neo4j://localhost:7687` |
| `spring.neo4j.authentication.username` | 用于 Neo4j 认证的用户名 | `neo4j` |
| `spring.neo4j.authentication.password` | 用于 Neo4j 认证的密码 | \- |

以 `spring.ai.vectorstore.neo4j.*` 开头的属性用于配置 `Neo4jVectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.neo4j.initialize-schema` | 是否初始化所需的模式 | `false` |
| `spring.ai.vectorstore.neo4j.database-name` | 要使用的 Neo4j 数据库名称 | `neo4j` |
| `spring.ai.vectorstore.neo4j.index-name` | 存储向量的索引名称 | `spring-ai-document-index` |
| `spring.ai.vectorstore.neo4j.embedding-dimension` | 向量中的维度数。未设置时，从向量索引读取，或对于新索引从嵌入模型读取 | \- |
| `spring.ai.vectorstore.neo4j.distance-type` | 使用的距离函数 | `cosine` |
| `spring.ai.vectorstore.neo4j.label` | 用于文档节点的标签 | `Document` |
| `spring.ai.vectorstore.neo4j.embedding-property` | 用于存储嵌入向量的属性名称 | `embedding` |

以下距离函数可用：

- `cosine` - 默认，适用于大多数用例。测量向量之间的余弦相似度。
- `euclidean` - 向量之间的欧几里得距离。较低的值表示较高的相似度。

## 手动配置 {#manual-configuration}

您可以手动配置 Neo4j 向量存储，而不是使用 Spring Boot 自动配置。为此，您需要将 `spring-ai-neo4j-store` 添加到您的项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-neo4j-store</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-neo4j-store'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

创建一个 Neo4j `Driver` bean。
阅读 [Neo4j 文档](https://neo4j.com/docs/java-manual/current/client-applications/) 了解有关自定义驱动程序配置的更深入信息。

```java
@Bean
public Driver driver() {
    return GraphDatabase.driver("neo4j://<host>:<bolt-port>",
            AuthTokens.basic("<username>", "<password>"));
}
```

然后使用 builder 模式创建 `Neo4jVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(Driver driver, EmbeddingModel embeddingModel) {
    return Neo4jVectorStore.builder(driver, embeddingModel)
        .databaseName("neo4j")                // Optional: defaults to "neo4j"
        .distanceType(Neo4jDistanceType.COSINE) // Optional: defaults to COSINE
        .embeddingDimension(1536)              // Optional: read from the index or the embedding model
        .label("Document")                     // Optional: defaults to "Document"
        .embeddingProperty("embedding")        // Optional: defaults to "embedding"
        .indexName("custom-index")             // Optional: defaults to "spring-ai-document-index"
        .initializeSchema(true)                // Optional: defaults to false
        .batchingStrategy(new TokenCountBatchingStrategy()) // Optional: defaults to TokenCountBatchingStrategy
        .build();
}

// This can be any EmbeddingModel implementation
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## Upsert 支持 {#upsert-support}

`Neo4jVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此您可以将文档与在其他地方计算的嵌入向量一起写入，而不是让存储嵌入它们。
使用相同的 id 再次写入会替换文本、嵌入向量和元数据，您遗漏的元数据键会被删除。
节点的其他属性、标签和关系会保留。
向量大小取自配置的 `embeddingDimension` 或从向量索引的 `vector.dimensions` 选项读取，因此不会调用嵌入模型。
Neo4j 存储错误大小的向量不会报错，并将节点从索引中排除，因此存储在写入任何内容之前检查整个批次，当无法读取索引时拒绝 upsert。
批次在一个事务中写入。
请参阅[写入用户提供的嵌入向量](/spring/spring-ai/api/vectordbs#writing-precomputed-embeddings)了解详情。

## 元数据过滤 {#metadata-filtering}

您也可以利用通用、可移植的[元数据过滤器](/spring/spring-ai/api/vectordbs#metadata-filters)与 Neo4j 存储一起使用。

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
这些（可移植的）过滤器表达式会自动转换为专有的 Neo4j `WHERE` [过滤器表达式](https://neo4j.com/developer/cypher/filtering-query-results/)。
:::

例如，这个可移植的过滤器表达式：

```sql
author in ['john', 'jill'] && 'article_type' == 'blog'
```

转换为专有的 Neo4j 过滤器格式：

```text
node.`metadata.author` IN ["john","jill"] AND node.`metadata.'article_type'` = "blog"
```

## 访问原生客户端 {#accessing-the-native-client}

Neo4j Vector Store 实现通过 `getNativeClient()` 方法提供对底层原生 Neo4j 客户端（`Driver`）的访问：

```java
Neo4jVectorStore vectorStore = context.getBean(Neo4jVectorStore.class);
Optional<Driver> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Driver driver = nativeClient.get();
    // Use the native client for Neo4j-specific operations
}
```

原生客户端使您可以访问可能未通过 `VectorStore` 接口公开的 Neo4j 特定功能和操作。
