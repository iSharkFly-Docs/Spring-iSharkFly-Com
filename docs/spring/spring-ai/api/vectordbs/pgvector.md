# PGvector

本节将引导您设置 PGvector `VectorStore` 来存储文档嵌入向量并执行相似性搜索。

[PGvector](https://github.com/pgvector/pgvector) 是 PostgreSQL 的一个开源扩展，支持存储和搜索机器学习生成的嵌入向量。它提供不同的功能，让用户可以识别精确和近似的最近邻。它设计为与其他 PostgreSQL 功能（包括索引和查询）无缝协作。

## 先决条件 {#prerequisites}

首先，您需要访问启用了 `vector`、`hstore` 和 `uuid-ossp` 扩展的 PostgreSQL 实例。

::: tip 提示
您可以通过 [Docker Compose](/spring/spring-ai/api/docker-compose) 或 [Testcontainers](/spring/spring-ai/api/testcontainers) 将 PGvector 数据库作为 Spring Boot 开发服务运行。或者，[本地设置 Postgres/PGVector](#run-postgres-pgvector-db-locally) 附录展示了如何使用 Docker 容器在本地设置数据库。
:::

在启动时，如果显式启用模式初始化功能，`PgVectorStore` 将尝试安装所需的数据库扩展并创建所需的 `vector_store` 表及索引（如果不存在）。

或者，您可以像这样手动完成：

```
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS hstore;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS vector_store (
	id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
	content text,
	metadata json,
	embedding vector(1536) // 1536 is the default embedding dimension
);

CREATE INDEX ON vector_store USING HNSW (embedding vector_cosine_ops);
```

::: tip 提示
如果您使用不同的维度，请将 `1536` 替换为实际的嵌入向量维度。PGvector 对于 HNSW 索引最多支持 2000 维。
:::

接下来，如果需要，获取 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 的 API 密钥以生成 `PgVectorStore` 存储的嵌入向量。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

然后将 PgVectorStore boot starter 依赖项添加到您的项目中：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-pgvector</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-pgvector'
}
```

向量存储实现可以为您初始化所需的模式，但您必须通过在适当的构造函数中指定 `initializeSchema` 布尔值或在 `application.properties` 文件中设置 `...initialize-schema=true` 来选择启用。

::: info 注意
这是一个重大变更！在早期版本的 Spring AI 中，此模式初始化默认发生。
:::

Vector Store 还需要一个 `EmbeddingModel` 实例来计算文档的嵌入向量。
您可以选择可用的 [EmbeddingModel 实现](/spring/spring-ai/api/embeddings#available-implementations) 之一。

例如，要使用 [OpenAI EmbeddingModel](/spring/spring-ai/api/embeddings/openai-embeddings)，请将以下依赖项添加到您的项目中：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
请参阅[Artifact 仓库](/spring/spring-ai/getting-started#artifact-repositories)部分将 Maven Central 和/或 Snapshot 仓库添加到您的构建文件中。
:::

要连接和配置 `PgVectorStore`，您需要提供实例的访问详情。
可以通过 Spring Boot 的 `application.yml` 提供简单配置。

```
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/postgres
    username: postgres
    password: postgres
  ai:
	vectorstore:
	  pgvector:
		index-type: HNSW
		distance-type: COSINE_DISTANCE
		dimensions: 1536
		max-document-batch-size: 10000 # Optional: Maximum number of documents per batch
```

::: tip 提示
如果您通过 [Docker Compose](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose) 或 [Testcontainers](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.testcontainers) 将 PGvector 作为 Spring Boot 开发服务运行，则不需要配置 URL、用户名和密码，因为它们由 Spring Boot 自动配置。
:::

::: tip 提示
查看[配置参数](/spring/spring-ai/api/vectordbs/pgvector#pgvector-properties)列表了解默认值和配置选项。
:::

现在您可以在应用程序中自动装配 `VectorStore` 并使用它

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to PGVector
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#pgvector-properties}

您可以在 Spring Boot 配置中使用以下属性来自定义 PGVector Vector Store。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.pgvector.index-type` | 最近邻搜索索引类型。选项有 `NONE` - 精确最近邻搜索，`IVFFlat` - 索引将向量划分为列表，然后搜索最接近查询向量的那些列表的子集。与 HNSW 相比，它具有更快的构建时间和更少的内存使用，但查询性能较低（在速度-召回率权衡方面）。`HNSW` - 创建多层图。与 IVFFlat 相比，它具有较慢的构建时间和更多的内存使用，但具有更好的查询性能（在速度-召回率权衡方面）。与 IVFFlat 不同，没有训练步骤，因此可以在表中没有任何数据时创建索引。 | HNSW |
| `spring.ai.vectorstore.pgvector.distance-type` | 搜索距离类型。默认为 `COSINE_DISTANCE`。但如果向量已归一化为长度 1，您可以使用 `EUCLIDEAN_DISTANCE` 或 `NEGATIVE_INNER_PRODUCT` 获得最佳性能。 | COSINE_DISTANCE |
| `spring.ai.vectorstore.pgvector.dimensions` | 嵌入向量维度。如果未明确指定，PgVectorStore 将从提供的 `EmbeddingModel` 检索维度。维度在表创建时设置到嵌入列。如果您更改维度，您也必须重新创建 vector_store 表。 | \- |
| `spring.ai.vectorstore.pgvector.remove-existing-vector-store-table` | 在启动时删除现有的 `vector_store` 表 | false |
| `spring.ai.vectorstore.pgvector.initialize-schema` | 是否初始化所需的模式 | false |
| `spring.ai.vectorstore.pgvector.schema-name` | 向量存储模式名称 | `public` |
| `spring.ai.vectorstore.pgvector.table-name` | 向量存储表名称 | `vector_store` |
| `spring.ai.vectorstore.pgvector.schema-validation` | 启用模式和表名验证以确保它们是有效的现有对象 | false |
| `spring.ai.vectorstore.pgvector.max-document-batch-size` | 单个批次中处理的最大文档数 | 10000 |
| `spring.ai.vectorstore.pgvector.content-field-name` | 存储文档文本的列名 | `content` |
| `spring.ai.vectorstore.pgvector.metadata-field-name` | 存储文档元数据的列名 | `metadata` |
| `spring.ai.vectorstore.pgvector.embedding-field-name` | 存储嵌入向量的列名 | `embedding` |

::: tip 提示
如果您配置自定义模式和/或表名，请考虑通过设置 `spring.ai.vectorstore.pgvector.schema-validation=true` 启用模式验证。
这确保了名称的正确性并降低了 SQL 注入攻击的风险。
:::

::: tip 提示
要使用列名不同的现有表，请设置 `content-field-name`、`metadata-field-name` 和 `embedding-field-name`。
`id` 列名不能更改。
列名不加引号，因此 PostgreSQL 将它们视为小写，使用带引号的混合大小写名称创建的列不受支持。
:::

## 元数据过滤 {#metadata-filtering}

您可以利用通用、可移植的[元数据过滤器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)与 PgVector 存储一起使用。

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
        b.in("author","john", "jill"),
        b.eq("article_type", "blog")).build()).build());
```

::: info 注意
这些过滤器表达式被转换为 PostgreSQL JSON 路径表达式以进行高效的元数据过滤。
:::

## Upsert 支持 {#upsert-support}

`PgVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此您可以将文档与在其他地方计算的嵌入向量一起写入，而不是让存储嵌入它们。
使用相同的 id 再次写入会替换现有行，因此使用稳定 id 的重新运行不会创建重复项。
请参阅[写入用户提供的嵌入向量](/spring/spring-ai/api/vectordbs#writing-precomputed-embeddings)了解详情。

## 手动配置 {#manual-configuration}

您可以手动配置 `PgVectorStore`，而不是使用 Spring Boot 自动配置。
为此，您需要将 PostgreSQL 连接和 `JdbcTemplate` 自动配置依赖项添加到您的项目中：

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-jdbc</artifactId>
</dependency>

<dependency>
	<groupId>org.postgresql</groupId>
	<artifactId>postgresql</artifactId>
	<scope>runtime</scope>
</dependency>

<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-pgvector-store</artifactId>
</dependency>
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

要在应用程序中配置 PgVector，您可以使用以下设置：

```java
@Bean
public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel) {
    return PgVectorStore.builder(jdbcTemplate, embeddingModel)
        .dimensions(1536)                    // Optional: defaults to model dimensions or 1536
        .distanceType(COSINE_DISTANCE)       // Optional: defaults to COSINE_DISTANCE
        .indexType(HNSW)                     // Optional: defaults to HNSW
        .initializeSchema(true)              // Optional: defaults to false
        .schemaName("public")                // Optional: defaults to "public"
        .vectorTableName("vector_store")     // Optional: defaults to "vector_store"
        .maxDocumentBatchSize(10000)         // Optional: defaults to 10000
        .contentFieldName("content")       // Optional: defaults to "content"
        .metadataFieldName("metadata")     // Optional: defaults to "metadata"
        .embeddingFieldName("embedding")   // Optional: defaults to "embedding"
        .build();
}
```

## 本地运行 Postgres 和 PGVector 数据库 {#run-postgres-pgvector-db-locally}

```
docker run -it --rm --name postgres -p 5432:5432 -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres pgvector/pgvector
```

您可以像这样连接到此服务器：

```
psql -U postgres -h localhost -p 5432
```

## 访问原生客户端 {#accessing-the-native-client}

PGVector Store 实现通过 `getNativeClient()` 方法提供对底层原生 JDBC 客户端（`JdbcTemplate`）的访问：

```java
PgVectorStore vectorStore = context.getBean(PgVectorStore.class);
Optional<JdbcTemplate> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    JdbcTemplate jdbc = nativeClient.get();
    // Use the native client for PostgreSQL-specific operations
}
```

原生客户端使您可以访问可能未通过 `VectorStore` 接口公开的 PostgreSQL 特定功能和操作。
