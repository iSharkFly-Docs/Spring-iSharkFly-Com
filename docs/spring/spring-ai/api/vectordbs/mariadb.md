# MariaDB Vector Store

本节将引导您设置 `MariaDBVectorStore` 来存储文档嵌入向量并执行相似性搜索。

[MariaDB Vector](https://mariadb.org/projects/mariadb-vector/) 是 MariaDB 11.7 的一部分，支持存储和搜索机器学习生成的嵌入向量。
它使用向量索引提供高效的向量相似性搜索功能，支持余弦相似度和欧几里得距离度量。

## 先决条件 {#prerequisites}

- 一个正在运行的 MariaDB（11.7+）实例。以下选项可用：

  - [Docker](https://hub.docker.com/_/mariadb) 镜像
  - [MariaDB Server](https://mariadb.org/download/)
  - [MariaDB SkySQL](https://mariadb.com/products/skysql/)

- 如果需要，获取 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 的 API 密钥以生成 `MariaDBVectorStore` 存储的嵌入向量。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 MariaDB Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-mariadb</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-mariadb'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

向量存储实现可以为您初始化所需的模式，但您必须通过在适当的构造函数中指定 `initializeSchema` 布尔值或在 `application.properties` 文件中设置 `...initialize-schema=true` 来选择启用。

::: info 注意
这是一个重大变更！在早期版本的 Spring AI 中，此模式初始化默认发生。
:::

此外，您还需要一个配置好的 `EmbeddingModel` bean。
请参阅 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 部分了解更多信息。

例如，要使用 [OpenAI EmbeddingModel](/spring/spring-ai/api/embeddings/openai-embeddings)，请添加以下依赖项：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

::: tip 提示
请参阅[Artifact 仓库](/spring/spring-ai/getting-started#artifact-repositories)部分将 Maven Central 和/或 Snapshot 仓库添加到您的构建文件中。
:::

现在您可以在应用程序中自动装配 `MariaDBVectorStore`：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to MariaDB
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#mariadbvector-properties}

要连接到 MariaDB 并使用 `MariaDBVectorStore`，您需要提供实例的访问详情。
可以通过 Spring Boot 的 `application.yml` 提供简单配置：

```yaml
spring:
  datasource:
    url: jdbc:mariadb://localhost/db
    username: myUser
    password: myPassword
  ai:
    vectorstore:
      mariadb:
        initialize-schema: true
        distance-type: COSINE
        dimensions: 1536
```

::: tip 提示
如果您通过 [Docker Compose](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose) 或 [Testcontainers](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.testcontainers) 将 MariaDB Vector 作为 Spring Boot 开发服务运行，则不需要配置 URL、用户名和密码，因为它们由 Spring Boot 自动配置。
:::

以 `spring.ai.vectorstore.mariadb.*` 开头的属性用于配置 `MariaDBVectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.mariadb.initialize-schema` | 是否初始化所需的模式 | `false` |
| `spring.ai.vectorstore.mariadb.distance-type` | 搜索距离类型。使用 `COSINE`（默认）或 `EUCLIDEAN`。如果向量已归一化为长度 1，可以使用 `EUCLIDEAN` 获得最佳性能。 | `COSINE` |
| `spring.ai.vectorstore.mariadb.dimensions` | 嵌入向量维度。如果未明确指定，将从提供的 `EmbeddingModel` 检索维度。 | `1536` |
| `spring.ai.vectorstore.mariadb.remove-existing-vector-store-table` | 在启动时删除现有的向量存储表 | `false` |
| `spring.ai.vectorstore.mariadb.schema-name` | 向量存储模式名称 | `null` |
| `spring.ai.vectorstore.mariadb.table-name` | 向量存储表名称 | `vector_store` |
| `spring.ai.vectorstore.mariadb.schema-validation` | 启用模式和表名验证以确保它们是有效的现有对象 | `false` |

::: tip 提示
如果您配置自定义模式和/或表名，请考虑通过设置 `spring.ai.vectorstore.mariadb.schema-validation=true` 启用模式验证。
这确保了名称的正确性并降低了 SQL 注入攻击的风险。
:::

## 手动配置 {#manual-configuration}

您可以手动配置 MariaDB 向量存储，而不是使用 Spring Boot 自动配置。
为此，您需要将以下依赖项添加到您的项目中：

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-jdbc</artifactId>
</dependency>

<dependency>
    <groupId>org.mariadb.jdbc</groupId>
    <artifactId>mariadb-java-client</artifactId>
    <scope>runtime</scope>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mariadb-store</artifactId>
</dependency>
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

然后使用 builder 模式创建 `MariaDBVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel) {
    return MariaDBVectorStore.builder(jdbcTemplate, embeddingModel)
        .dimensions(1536)                      // Optional: defaults to 1536
        .distanceType(MariaDBDistanceType.COSINE) // Optional: defaults to COSINE
        .schemaName("mydb")                    // Optional: defaults to null
        .vectorTableName("custom_vectors")     // Optional: defaults to "vector_store"
        .contentFieldName("text")             // Optional: defaults to "content"
        .embeddingFieldName("embedding")      // Optional: defaults to "embedding"
        .idFieldName("doc_id")                // Optional: defaults to "id"
        .metadataFieldName("meta")           // Optional: defaults to "metadata"
        .initializeSchema(true)               // Optional: defaults to false
        .schemaValidation(true)              // Optional: defaults to false
        .removeExistingVectorStoreTable(false) // Optional: defaults to false
        .maxDocumentBatchSize(10000)         // Optional: defaults to 10000
        .build();
}

// This can be any EmbeddingModel implementation
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## Upsert 支持 {#upsert-support}

`MariaDBVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此您可以将文档与在其他地方计算的嵌入向量一起写入，而不是让存储嵌入它们。
使用相同的 id 再次写入会替换现有行的内容、元数据和嵌入向量，因此使用稳定 id 的重新运行不会创建重复项。
id 列是 `UUID`，因此 id 必须是 UUID。
向量大小取自配置的 `dimensions` 或从现有嵌入向量列的 `VECTOR(n)` 类型读取，因此不会调用嵌入模型。
对具有向量索引的表的并发写入可能会因 MariaDB 死锁错误而失败，即使是不同的 id，因此请重试以这种方式失败的写入。
请参阅[写入用户提供的嵌入向量](/spring/spring-ai/api/vectordbs#writing-precomputed-embeddings)了解详情。

## 元数据过滤 {#metadata-filtering}

您可以利用通用、可移植的[元数据过滤器](/spring/spring-ai/api/vectordbs#metadata-filters)与 MariaDB Vector 存储一起使用。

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
这些过滤器表达式会自动转换为等效的 MariaDB JSON 路径表达式。
:::

## 相似度分数 {#similarity-scores}

MariaDB Vector Store 自动计算相似性搜索返回的文档的相似度分数。
这些分数提供了每个文档与您的搜索查询匹配程度的归一化度量。

### 分数计算 {#score-calculation}

相似度分数使用公式 `score = 1.0 - distance` 计算，其中：

- 分数：0.0 到 1.0 之间的值，其中 1.0 表示完全相似，0.0 表示没有相似性
- 距离：使用配置的距离类型（`COSINE` 或 `EUCLIDEAN`）计算的原始距离值

这意味着距离较小（更相似）的文档将具有更高的分数，使结果更直观易懂。

### 访问分数 {#accessing-scores}

您可以通过 `getScore()` 方法访问每个文档的相似度分数：

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("Spring AI")
        .topK(5)
        .build());

for (Document doc : results) {
    double score = doc.getScore();  // Value between 0.0 and 1.0
    System.out.println("Document: " + doc.getText());
    System.out.println("Similarity Score: " + score);
}
```

### 搜索结果排序 {#search-results-ordering}

搜索结果自动按相似度分数降序排列（最高分数优先）。
这确保最相关的文档出现在结果的顶部。

### 距离元数据 {#distance-metadata}

除了相似度分数外，原始距离值仍可在文档元数据中获取：

```java
for (Document doc : results) {
    double score = doc.getScore();
    float distance = (Float) doc.getMetadata().get("distance");

    System.out.println("Score: " + score + ", Distance: " + distance);
}
```

### 相似度阈值 {#similarity-threshold}

在搜索请求中使用相似度阈值时，请将阈值指定为分数值（0.0 到 1.0）而不是距离：

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("Spring AI")
        .topK(10)
        .similarityThreshold(0.8)  // Only return documents with score >= 0.8
        .build());
```

这使阈值值保持一致和直观 - 更高的值意味着更严格的搜索，只返回高度相似的文档。

## 访问原生客户端 {#accessing-the-native-client}

MariaDB Vector Store 实现通过 `getNativeClient()` 方法提供对底层原生 JDBC 客户端（`JdbcTemplate`）的访问：

```java
MariaDBVectorStore vectorStore = context.getBean(MariaDBVectorStore.class);
Optional<JdbcTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    JdbcTemplate jdbc = nativeClient.get();
    // Use the native client for MariaDB-specific operations
}
```

原生客户端使您可以访问可能未通过 `VectorStore` 接口公开的 MariaDB 特定功能和操作。
