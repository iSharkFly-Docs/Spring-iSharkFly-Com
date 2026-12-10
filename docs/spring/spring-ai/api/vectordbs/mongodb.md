# MongoDB Atlas

本节将引导您设置 MongoDB Atlas 作为向量存储与 Spring AI 一起使用。

## 什么是 MongoDB Atlas？ {#what-is-mongodb-atlas}

[MongoDB Atlas](https://www.mongodb.com/products/platform/atlas-database) 是 MongoDB 的完全托管云数据库，可在 AWS、Azure 和 GCP 上使用。
Atlas 支持对您的 MongoDB 文档数据进行原生向量搜索和全文搜索。

[MongoDB Atlas Vector Search](https://www.mongodb.com/products/platform/atlas-vector-search) 允许您在 MongoDB 文档中存储嵌入向量、创建向量搜索索引，并使用近似最近邻算法（Hierarchical Navigable Small Worlds）执行 KNN 搜索。
您可以在 MongoDB 聚合阶段使用 `$vectorSearch` 聚合运算符对向量嵌入执行搜索。

## 先决条件 {#prerequisites}

- 运行 MongoDB 6.0.11、7.0.2 或更高版本的 Atlas 集群。要开始使用 MongoDB Atlas，您可以按照[这里](https://www.mongodb.com/docs/atlas/getting-started/)的说明操作。确保您的 IP 地址包含在 Atlas 项目的[访问列表](https://www.mongodb.com/docs/atlas/security/ip-access-list/#std-label-access-list)中。
- 一个启用了 Vector Search 的正在运行的 MongoDB Atlas 实例
- 配置了向量搜索索引的集合
- 包含 id（字符串）、content（字符串）、metadata（文档）和 embedding（向量）字段的集合模式
- 索引和集合操作的适当访问权限

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 MongoDB Atlas Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-mongodb-atlas</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-mongodb-atlas'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

::: tip 提示
请参阅[Artifact 仓库](/spring/spring-ai/getting-started#artifact-repositories)部分将 Maven Central 和/或 Snapshot 仓库添加到您的构建文件中。
:::

向量存储实现可以为您初始化所需的模式，但您必须通过在 `application.properties` 文件中设置 `spring.ai.vectorstore.mongodb.initialize-schema=true` 来选择启用。
或者，您可以选择不进行初始化并使用 MongoDB Atlas UI、Atlas Administration API 或 Atlas CLI 手动创建索引，如果索引需要高级映射或其他配置，这可能很有用。

::: info 注意
这是一个重大变更！在早期版本的 Spring AI 中，此模式初始化默认发生。
:::

请查看向量存储的[配置参数](#mongodbvector-properties)列表，了解默认值和配置选项。

此外，您还需要一个配置好的 `EmbeddingModel` bean。请参阅 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 部分了解更多信息。

现在您可以在应用程序中自动装配 `MongoDBAtlasVectorStore` 作为向量存储：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to MongoDB Atlas
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#mongodbvector-properties}

要连接到 MongoDB Atlas 并使用 `MongoDBAtlasVectorStore`，您需要提供实例的访问详情。
可以通过 Spring Boot 的 `application.yml` 提供简单配置：

```yaml
spring:
  data:
    mongodb:
      uri: <mongodb atlas connection string>
      database: <database name>
  ai:
    vectorstore:
      mongodb:
        initialize-schema: true
        collection-name: custom_vector_store
        index-name: custom_vector_index
        path-name: custom_embedding
        metadata-fields-to-filter: author,year
```

以 `spring.ai.vectorstore.mongodb.*` 开头的属性用于配置 `MongoDBAtlasVectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.mongodb.initialize-schema` | 是否初始化所需的模式 | `false` |
| `spring.ai.vectorstore.mongodb.collection-name` | 存储向量的集合名称 | `vector_store` |
| `spring.ai.vectorstore.mongodb.index-name` | 向量搜索索引的名称 | `vector_index` |
| `spring.ai.vectorstore.mongodb.path-name` | 存储向量的路径 | `embedding` |
| `spring.ai.vectorstore.mongodb.metadata-fields-to-filter` | 可用于过滤的元数据字段的逗号分隔列表 | 空列表 |

## 手动配置 {#manual-configuration}

您可以手动配置 MongoDB Atlas 向量存储，而不是使用 Spring Boot 自动配置。为此，您需要将 `spring-ai-mongodb-atlas-store` 添加到您的项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mongodb-atlas-store</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mongodb-atlas-store'
}
```

创建一个 `MongoTemplate` bean：

```java
@Bean
public MongoTemplate mongoTemplate() {
    return new MongoTemplate(MongoClients.create("<mongodb atlas connection string>"), "<database name>");
}
```

然后使用 builder 模式创建 `MongoDBAtlasVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(MongoTemplate mongoTemplate, EmbeddingModel embeddingModel) {
    return MongoDBAtlasVectorStore.builder(mongoTemplate, embeddingModel)
        .collectionName("custom_vector_store")           // Optional: defaults to "vector_store"
        .vectorIndexName("custom_vector_index")          // Optional: defaults to "vector_index"
        .pathName("custom_embedding")                    // Optional: defaults to "embedding"
        .numCandidates(500)                             // Optional: defaults to 200
        .metadataFieldsToFilter(List.of("author", "year")) // Optional: defaults to empty list
        .initializeSchema(true)                         // Optional: defaults to false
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

`MongoDBAtlasVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此您可以将文档与在其他地方计算的嵌入向量一起写入，而不是让存储嵌入它们。
使用相同的 id 再次写入会替换整个文档，因此内容、元数据和嵌入向量都会被替换，您遗漏的元数据键会被删除。
向量大小从搜索索引的向量字段读取，因此不会调用嵌入模型。
Atlas 存储错误大小的向量不会报错，但搜索索引会跳过它，因此文档将无法被找到。
因此，存储在写入前检查每个嵌入向量的大小，当无法读取索引导致不知道大小时拒绝写入。
一旦知道大小，就会保留，因此后来无法读取索引不会阻止写入。
Atlas 在写入后不久更新搜索索引，因此文档可能需要一段时间才能出现在搜索中。
请参阅[写入用户提供的嵌入向量](/spring/spring-ai/api/vectordbs#writing-precomputed-embeddings)了解详情。

默认情况下，每个文档单独保存。
要减少较大批次的数据库请求数，请在构建器上设置 `bulkUpsertBatchSize`，这会写入最多该数量文档的有序批量替换。
文档仍按给定顺序写入，因此当 id 重复时最后一个条目获胜，失败的写入会使之前的文档保留并跳过之后的文档。
然后，单个写入错误（如重复键）会作为 `BulkOperationException` 而不是 `DuplicateKeyException` 报告。
批量写入使用 `MongoTemplate` 的写入关注，但不经过自定义 `WriteConcernResolver`，因此如果您依赖于此，请保持此选项未设置。

## 元数据过滤 {#metadata-filtering}

您也可以利用通用、可移植的[元数据过滤器](/spring/spring-ai/api/vectordbs#metadata-filters)与 MongoDB Atlas 一起使用。

例如，您可以使用文本表达式语言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或使用 `Filter.Expression` DSL 以编程方式：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
        .query("The World")
        .topK(5)
        .similarityThreshold(0.7)
        .filterExpression(b.and(
                b.in("author", "john", "jill"),
                b.eq("article_type", "blog")).build()).build());
```

::: info 注意
这些（可移植的）过滤器表达式会自动转换为专有的 MongoDB Atlas 过滤器表达式。
:::

例如，这个可移植的过滤器表达式：

```sql
author in ['john', 'jill'] && article_type == 'blog'
```

转换为专有的 MongoDB Atlas 过滤器格式：

```json
{
  "$and": [
    {
      "$or": [
        { "metadata.author": "john" },
        { "metadata.author": "jill" }
      ]
    },
    {
      "metadata.article_type": "blog"
    }
  ]
}
```

## 教程和代码示例 {#tutorials-and-code-examples}

要开始使用 Spring AI 和 MongoDB：

- 请参阅 [Spring AI 集成入门指南](https://www.mongodb.com/docs/atlas/atlas-vector-search/ai-integrations/spring-ai/#std-label-spring-ai)。
- 有关演示使用 Spring AI 和 MongoDB 进行检索增强生成（RAG）的完整代码示例，请参阅这个[详细教程](https://www.mongodb.com/developer/languages/java/retrieval-augmented-generation-spring-ai/)。

## 访问原生客户端 {#accessing-the-native-client}

MongoDB Atlas Vector Store 实现通过 `getNativeClient()` 方法提供对底层原生 MongoDB 客户端（`MongoClient`）的访问：

```java
MongoDBAtlasVectorStore vectorStore = context.getBean(MongoDBAtlasVectorStore.class);
Optional<MongoClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    MongoClient client = nativeClient.get();
    // Use the native client for MongoDB-specific operations
}
```

原生客户端使您可以访问可能未通过 `VectorStore` 接口公开的 MongoDB 特定功能和操作。
