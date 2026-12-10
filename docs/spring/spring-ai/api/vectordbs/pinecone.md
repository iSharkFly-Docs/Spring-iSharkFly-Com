# Pinecone

本节将引导您设置 Pinecone `VectorStore` 来存储文档嵌入向量并执行相似性搜索。

[Pinecone](https://www.pinecone.io/) 是一个流行的云端向量数据库，允许您高效地存储和搜索向量。

## 先决条件 {#prerequisites}

1. Pinecone 账户：在开始之前，请注册一个 [Pinecone 账户](https://app.pinecone.io/)。

2. Pinecone 项目：注册后，生成一个 API 密钥并创建一个索引。您需要这些详细信息进行配置。

3. 用于计算文档嵌入向量的 `EmbeddingModel` 实例。有多个选项可用：

   - 如果需要，获取 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 的 API 密钥以生成 `PineconeVectorStore` 存储的嵌入向量。

要设置 `PineconeVectorStore`，请从您的 Pinecone 账户收集以下详细信息：

- Pinecone API 密钥
- Pinecone 索引名称
- Pinecone 命名空间

::: info 注意
此信息在 Pinecone UI 门户中可用。
所有当前 Pinecone 计划都支持命名空间，包括免费的 Starter 计划；每个无服务器索引的最大命名空间数取决于您的计划。
:::

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 Pinecone Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-pinecone</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-pinecone'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

::: tip 提示
请参阅[Artifact 仓库](/spring/spring-ai/getting-started#artifact-repositories)部分将 Maven Central 和/或 Snapshot 仓库添加到您的构建文件中。
:::

此外，您还需要一个配置好的 `EmbeddingModel` bean。请参阅 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 部分了解更多信息。

这是所需 bean 的示例：

```java
@Bean
public EmbeddingModel embeddingModel() {
    // Can be any other EmbeddingModel implementation.
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

要连接到 Pinecone，您需要提供实例的访问详情。
可以通过 Spring Boot 的 *application.properties* 提供简单配置，

```properties
spring.ai.vectorstore.pinecone.api-key=<your api key>
spring.ai.vectorstore.pinecone.index-name=<your index name>

# API key if needed, e.g. OpenAI
spring.ai.openai.api.key=<api-key>
```

请查看向量存储的[配置参数](/spring/spring-ai/api/vectordbs/pinecone#_configuration_properties)列表，了解默认值和配置选项。

现在您可以在应用程序中自动装配 Pinecone Vector Store 并使用它

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#configuration-properties}

您可以在 Spring Boot 配置中使用以下属性来自定义 Pinecone Vector Store。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.pinecone.api-key` | Pinecone API 密钥 | \- |
| `spring.ai.vectorstore.pinecone.index-name` | Pinecone 索引名称 | \- |
| `spring.ai.vectorstore.pinecone.namespace` | Pinecone 命名空间 | \- |
| `spring.ai.vectorstore.pinecone.content-field-name` | 用于存储原始文本内容的 Pinecone 元数据字段名称 | `document_content` |
| `spring.ai.vectorstore.pinecone.distance-metadata-field-name` | 用于存储计算距离的 Pinecone 元数据字段名称 | `distance` |
| `spring.ai.vectorstore.pinecone.server-side-timeout` |  | 20 秒 |

## 元数据过滤 {#metadata-filtering}

您可以利用通用、可移植的[元数据过滤器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)与 Pinecone 存储一起使用。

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
这些过滤器表达式被转换为等效的 Pinecone 过滤器。
:::

## 手动配置 {#manual-configuration}

如果您更喜欢手动配置 `PineconeVectorStore`，可以使用 `PineconeVectorStore#Builder` 来完成。

将这些依赖项添加到您的项目中：

- OpenAI：用于计算嵌入向量所需。

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

- Pinecone

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-pinecone-store</artifactId>
</dependency>
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

### 示例代码 {#sample-code}

要在应用程序中配置 Pinecone，您可以使用以下设置：

```java
@Bean
public VectorStore pineconeVectorStore(EmbeddingModel embeddingModel) {
    return PineconeVectorStore.builder(embeddingModel)
            .apiKey(PINECONE_API_KEY)
            .indexName(PINECONE_INDEX_NAME)
            .namespace(PINECONE_NAMESPACE)
            .contentFieldName(CUSTOM_CONTENT_FIELD_NAME) // optional field to store the original content. Defaults to `document_content`
            .build();
}
```

在您的主代码中，创建一些文档：

```java
List<Document> documents = List.of(
	new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
	new Document("The World is Big and Salvation Lurks Around the Corner"),
	new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));
```

将文档添加到 Pinecone：

```java
vectorStore.add(documents);
```

最后，检索与查询相似的文档：

```java
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

如果一切顺利，您应该检索到包含文本"Spring AI rocks!!"的文档。

## 访问原生客户端 {#accessing-the-native-client}

Pinecone Vector Store 实现通过 `getNativeClient()` 方法提供对底层原生 Pinecone 客户端（`Pinecone`）的访问：

```java
PineconeVectorStore vectorStore = context.getBean(PineconeVectorStore.class);
Optional<Pinecone> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Pinecone client = nativeClient.get();
    // Use the native client for Pinecone-specific operations
}
```

原生客户端使您可以访问可能未通过 `VectorStore` 接口公开的 Pinecone 特定功能和操作。
