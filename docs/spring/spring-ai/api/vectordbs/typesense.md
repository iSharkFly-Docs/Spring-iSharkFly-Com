# Typesense

本节将引导您设置 `TypesenseVectorStore` 来存储文档嵌入向量并执行相似性搜索。

[Typesense](https://typesense.org) 是一个开源的容错搜索引擎，针对即时 50 毫秒以下的搜索进行了优化，同时提供直观的开发者体验。它提供向量搜索功能，允许您在常规搜索数据旁边存储和查询高维向量。

## 先决条件 {#prerequisites}

- 一个正在运行的 Typesense 实例。以下选项可用：

  - [Typesense Cloud](https://typesense.org/docs/guide/install-typesense.html)（推荐）
  - [Docker](https://hub.docker.com/r/typesense/typesense/) 镜像 *typesense/typesense:latest*

- 如果需要，获取 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 的 API 密钥以生成 `TypesenseVectorStore` 存储的嵌入向量。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 Typesense Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-typesense</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-typesense'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

请查看向量存储的[配置参数](/spring/spring-ai/api/vectordbs/typesense#_configuration_properties)列表，了解默认值和配置选项。

::: tip 提示
请参阅[Artifact 仓库](/spring/spring-ai/getting-started#artifact-repositories)部分将 Maven Central 和/或 Snapshot 仓库添加到您的构建文件中。
:::

向量存储实现可以为您初始化所需的模式，但您必须通过在 `application.properties` 文件中设置 `...initialize-schema=true` 来选择启用。

此外，您还需要一个配置好的 `EmbeddingModel` bean。请参阅 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 部分了解更多信息。

现在您可以在应用程序中自动装配 `TypesenseVectorStore` 作为向量存储：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to Typesense
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#configuration-properties}

要连接到 Typesense 并使用 `TypesenseVectorStore`，您需要提供实例的访问详情。
可以通过 Spring Boot 的 `application.yml` 提供简单配置：

```yaml
spring:
  ai:
    vectorstore:
      typesense:
        initialize-schema: true
        collection-name: vector_store
        embedding-dimension: 1536
        client:
          protocol: http
          host: localhost
          port: 8108
          api-key: xyz
```

以 `spring.ai.vectorstore.typesense.*` 开头的属性用于配置 `TypesenseVectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.typesense.initialize-schema` | 是否初始化所需的模式 | `false` |
| `spring.ai.vectorstore.typesense.collection-name` | 存储向量的集合名称 | `vector_store` |
| `spring.ai.vectorstore.typesense.embedding-dimension` | 向量中的维度数。未设置时，从集合模式读取，或对于新集合从嵌入模型读取。如果嵌入模型无法报告其大小，新集合使用大小 `1536` | \- |
| `spring.ai.vectorstore.typesense.client.protocol` | HTTP 协议 | `http` |
| `spring.ai.vectorstore.typesense.client.host` | 主机名 | `localhost` |
| `spring.ai.vectorstore.typesense.client.port` | 端口 | `8108` |
| `spring.ai.vectorstore.typesense.client.api-key` | API 密钥 | `xyz` |

## 手动配置 {#manual-configuration}

您可以手动配置 Typesense 向量存储，而不是使用 Spring Boot 自动配置。为此，您需要将 `spring-ai-typesense-store` 添加到您的项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-typesense-store</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-typesense-store'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

创建一个 Typesense `Client` bean：

```java
@Bean
public Client typesenseClient() {
    List<Node> nodes = new ArrayList<>();
    nodes.add(new Node("http", "localhost", "8108"));
    Configuration configuration = new Configuration(nodes, Duration.ofSeconds(5), "xyz");
    return new Client(configuration);
}
```

然后使用 builder 模式创建 `TypesenseVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(Client client, EmbeddingModel embeddingModel) {
    return TypesenseVectorStore.builder(client, embeddingModel)
        .collectionName("custom_vectors")     // Optional: defaults to "vector_store"
        .embeddingDimension(1536)            // Optional: defaults to the schema or model size
        .initializeSchema(true)              // Optional: defaults to false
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

`TypesenseVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此您可以将文档与在其他地方计算的嵌入向量一起写入，而不是让存储嵌入它们。
使用相同的 id 再次写入会替换整个文档，因此内容、元数据和嵌入向量都会被替换，您遗漏的元数据键会被删除。
向量大小取自配置的 `embeddingDimension` 或从集合模式中嵌入字段的 `num_dim` 读取，因此不会调用嵌入模型。
Typesense 一次写入一个文档，因此它拒绝的文档不会阻止其他文档被写入。
当存储知道向量大小时，它会在写入任何内容之前检查整个批次；否则，被拒绝的文档会在其他文档写入后导致 upsert 失败。
Typesense 客户端会排除它无法序列化为 JSON 的文档，例如具有 `java.time.Instant` 元数据值的文档，然后 upsert 在其他文档写入后失败。
请参阅[写入用户提供的嵌入向量](/spring/spring-ai/api/vectordbs#writing-precomputed-embeddings)了解详情。

## 元数据过滤 {#metadata-filtering}

您也可以利用通用可移植的[元数据过滤器](/spring/spring-ai/api/vectordbs#metadata-filters)与 Typesense 存储一起使用。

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
这些（可移植的）过滤器表达式会自动转换为 [Typesense 搜索过滤器](https://typesense.org/docs/0.24.0/api/search.html#filter-parameters)。
:::

例如，这个可移植的过滤器表达式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

转换为专有的 Typesense 过滤器格式：

```text
country: ['UK', 'NL'] && year: >=2020
```

::: info 注意
如果您没有按预期顺序检索到文档或搜索结果不符合预期，请检查您使用的嵌入模型。

嵌入模型可能对搜索结果有重大影响（即，如果您的数据是西班牙语，请确保使用西班牙语或多语言嵌入模型）。
:::

## 访问原生客户端 {#accessing-the-native-client}

Typesense Vector Store 实现通过 `getNativeClient()` 方法提供对底层原生 Typesense 客户端（`Client`）的访问：

```java
TypesenseVectorStore vectorStore = context.getBean(TypesenseVectorStore.class);
Optional<Client> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Client client = nativeClient.get();
    // Use the native client for Typesense-specific operations
}
```

原生客户端使您可以访问可能未通过 `VectorStore` 接口公开的 Typesense 特定功能和操作。
