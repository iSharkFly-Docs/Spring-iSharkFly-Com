# S3 Vector Store

本节将引导您设置 `S3VectorStore` 来存储文档嵌入向量并执行相似性搜索。

[AWS S3 Vector Store](https://aws.amazon.com/s3/features/vectors/) 是一个无服务器对象存储，支持大规模存储和查询向量。

[S3 Vector Store API](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors.html) 扩展了 AWS S3 Bucket 的核心功能，允许您将 S3 用作向量数据库：

- 在哈希或 JSON 文档中存储向量和关联的元数据
- 检索向量
- 执行向量搜索

## 先决条件 {#prerequisites}

1. 一个 S3 Vector Store Bucket

   - [如何创建 S3 Vector Bucket](https://docs.aws.amazon.com/AmazonS3/latest/userguide/s3-vectors-buckets-create.html)

2. `EmbeddingModel` 实例用于计算文档嵌入向量。有多种选项可用：

   - 如果需要，获取 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 的 API 密钥以生成 `S3VectorStore` 存储的嵌入向量。

## 自动配置 {#auto-configuration}

Spring AI 为 S3 Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-s3</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-s3'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

::: tip 提示
请参阅[Artifact 仓库](/spring/spring-ai/getting-started#artifact-repositories)部分将 Maven Central 和/或 Snapshot 仓库添加到您的构建文件中。
:::

请查看向量存储的[配置参数](#s3-properties)列表，了解默认值和配置选项。

此外，您还需要一个配置好的 `EmbeddingModel` bean。请参阅 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 部分了解更多信息。

现在您可以在应用程序中自动装配 `S3VectorStore` 作为向量存储。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to S3 Vector Store Bucket
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#s3-properties}

要连接到 AWS S3 Vector Store 并使用 `S3VectorStore`，您需要创建一个 `S3VectorsClient` 的 `Bean`，该 Bean 需要提供正确的凭证和区域。

以 `spring.ai.vectorstore.s3.*` 开头的属性用于配置 `S3VectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.s3.index-name` | 存储向量的索引名称 | `spring-ai-index` |
| `spring.ai.vectorstore.s3.vector-bucket-name` | 向量所在的存储桶名称 | `my-vector-bucket-on-aws` |

## 元数据过滤 {#metadata-filtering}

您也可以利用通用、可移植的[元数据过滤器](/spring/spring-ai/api/vectordbs#metadata-filters)与 S3 Vector Store 一起使用。

例如，您可以使用文本表达式语言：

```java
vectorStore.similaritySearch(SearchRequest.builder()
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
这些（可移植的）过滤器表达式会自动转换为 [AWS SDK Java V2 Filter Document 对象](https://sdk.amazonaws.com/java/api/latest/software/amazon/awssdk/core/document/Document.html)。
:::

例如，这个可移植的过滤器表达式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

转换为 S3 Vector Store 过滤器格式：

```json
{"$and": [{"country": {"$in": ["UK", "NL"]}}, {"year": {"$gte": 2020}}]}
```

### 基于过滤器的删除 {#filter-based-deletion}

您也可以通过过滤器表达式删除文档：

```java
vectorStore.delete("country in ['UK', 'NL'] && year >= 2020");
```

或以编程方式：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.delete(b.and(
        b.in("country", "UK", "NL"),
        b.gte("year", 2020)).build());
```

::: info 注意
S3 Vectors 不提供服务器端的过滤器删除 API。
基于过滤器的删除会列出索引中的所有向量（分页，每页 500 个）并在本地评估过滤器表达式。
对于大型索引，此操作与存储的向量总数成正比。
:::

## 手动配置 {#manual-configuration}

您可以手动配置 S3 Vector Store，而不是使用 Spring Boot 自动配置。为此，您需要将 `spring-ai-s3-vector-store` 添加到您的项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-s3-vector-store</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-s3-vector-store'
}
```

然后使用 builder 模式创建 `S3VectorStore` bean：

```java
@Bean
VectorStore s3VectorStore(S3VectorsClient s3VectorsClient, EmbeddingModel embeddingModel) {
    S3VectorStore.Builder builder = new S3VectorStore.Builder(s3VectorsClient, embeddingModel); // Required a must
    builder.indexName(properties.getIndexName()) // Required indexName must be specified
            .vectorBucketName(properties.getVectorBucketName()) // Required vectorBucketName must be specified
            .filterExpressionConverter(yourConverter);  // Optional if you want to override default filterConverter
    return builder.build();
	}

// This can be any EmbeddingModel implementation
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

## 访问原生客户端 {#accessing-the-native-client}

S3 Vector Store 实现提供对底层原生 S3VectorsClient 客户端的访问：

```java
S3VectorStore vectorStore = context.getBean(S3VectorStore.class);
Optional<S3VectorsClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    S3VectorsClient s3Client = nativeClient.get();
    // Use the native client for S3-Vector-Store-specific operations
}
```

原生客户端使您可以访问可能未通过 `VectorStore` 接口公开的 S3 Vector Store 特定功能和操作。
