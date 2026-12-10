# Chroma

本节将引导您设置 Chroma VectorStore 来存储文档嵌入向量并执行相似性搜索。

[Chroma](https://docs.trychroma.com/) 是开源的嵌入向量数据库。它为您提供了存储文档嵌入向量、内容和元数据以及搜索这些嵌入向量（包括元数据过滤）的工具。

## 先决条件 {#prerequisites}

1. 访问 ChromaDB。兼容 [Chroma Cloud](https://trychroma.com/signup)，或附录中的[本地设置 ChromaDB](#run-chroma-locally) 展示如何使用 Docker 容器在本地设置数据库。

   - 对于 Chroma Cloud：您需要从 Chroma Cloud 仪表板获取 API 密钥、租户名称和数据库名称。
   - 对于本地 ChromaDB：除了启动容器外，不需要额外配置。

2. 用于计算文档嵌入向量的 `EmbeddingModel` 实例。有多个选项可用：

   - 如果需要，获取 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 的 API 密钥以生成 `ChromaVectorStore` 存储的嵌入向量。

在启动时，如果尚未配置所需的集合，`ChromaVectorStore` 将创建它。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 Chroma Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-chroma</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-chroma'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

::: tip 提示
请参阅[Artifact 仓库](/spring/spring-ai/getting-started#artifact-repositories)部分将 Maven Central 和/或 Snapshot 仓库添加到您的构建文件中。
:::

向量存储实现可以为您初始化所需的模式，但您必须通过在适当的构造函数中指定 `initializeSchema` 布尔值或在 `application.properties` 文件中设置 `...initialize-schema=true` 来选择启用。

::: info 注意
这是一个重大变更！在早期版本的 Spring AI 中，此模式初始化默认发生。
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

要连接到 Chroma，您需要提供实例的访问详情。
可以通过 Spring Boot 的 *application.properties* 提供简单配置，

```properties
# Chroma Vector Store connection properties
spring.ai.vectorstore.chroma.client.host=<your Chroma instance host>  // for Chroma Cloud: api.trychroma.com
spring.ai.vectorstore.chroma.client.port=<your Chroma instance port> // for Chroma Cloud: 443
spring.ai.vectorstore.chroma.client.key-token=<your access token (if configure)> // for Chroma Cloud: use the API key
spring.ai.vectorstore.chroma.client.username=<your username (if configure)>
spring.ai.vectorstore.chroma.client.password=<your password (if configure)>

# Chroma Vector Store tenant and database properties (required for Chroma Cloud)
spring.ai.vectorstore.chroma.tenant-name=<your tenant name> // default: SpringAiTenant
spring.ai.vectorstore.chroma.database-name=<your database name> // default: SpringAiDatabase

# Chroma Vector Store collection properties
spring.ai.vectorstore.chroma.initialize-schema=<true or false>
spring.ai.vectorstore.chroma.collection-name=<your collection name>

# Chroma Vector Store configuration properties

# OpenAI API key if the OpenAI auto-configuration is used.
spring.ai.openai.api.key=<OpenAI Api-key>
```

请查看向量存储的[配置参数](/spring/spring-ai/api/vectordbs/chroma#_configuration_properties)列表，了解默认值和配置选项。

现在您可以在应用程序中自动装配 Chroma Vector Store 并使用它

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

您可以在 Spring Boot 配置中使用以下属性来自定义向量存储。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.chroma.client.host` | 服务器连接主机 | <http://localhost> |
| `spring.ai.vectorstore.chroma.client.port` | 服务器连接端口 | `8000` |
| `spring.ai.vectorstore.chroma.client.key-token` | 访问令牌（如果配置） | \- |
| `spring.ai.vectorstore.chroma.client.username` | 访问用户名（如果配置） | \- |
| `spring.ai.vectorstore.chroma.client.password` | 访问密码（如果配置） | \- |
| `spring.ai.vectorstore.chroma.tenant-name` | 租户（Chroma Cloud 必需） | `SpringAiTenant` |
| `spring.ai.vectorstore.chroma.database-name` | 数据库名称（Chroma Cloud 必需） | `SpringAiDatabase` |
| `spring.ai.vectorstore.chroma.collection-name` | 集合名称 | `SpringAiCollection` |
| `spring.ai.vectorstore.chroma.initialize-schema` | 是否初始化所需的模式（如果不存在则创建租户/数据库/集合） | `false` |

::: info 注意
对于使用[静态 API 令牌认证](https://docs.trychroma.com/usage-guide#static-api-token-authentication)保护的 ChromaDB，使用 `ChromaApi#withKeyToken(<Your Token Credentials>)` 方法设置您的凭证。查看 `ChromaWhereIT` 获取示例。

对于使用[基本认证](https://docs.trychroma.com/usage-guide#basic-authentication)保护的 ChromaDB，使用 `ChromaApi#withBasicAuth(<your user>, <your password>)` 方法设置您的凭证。查看 `BasicAuthChromaWhereIT` 获取示例。
:::

### Chroma Cloud 配置 {#chroma-cloud-configuration}

对于 Chroma Cloud，您需要提供来自 Chroma Cloud 实例的租户和数据库名称。这是一个示例配置：

```properties
# Chroma Cloud connection
spring.ai.vectorstore.chroma.client.host=api.trychroma.com
spring.ai.vectorstore.chroma.client.port=443
spring.ai.vectorstore.chroma.client.key-token=<your-chroma-cloud-api-key>

# Chroma Cloud tenant and database (required)
spring.ai.vectorstore.chroma.tenant-name=<your-tenant-id>
spring.ai.vectorstore.chroma.database-name=<your-database-name>

# Collection configuration
spring.ai.vectorstore.chroma.collection-name=my-collection
spring.ai.vectorstore.chroma.initialize-schema=true
```

::: info 注意
对于 Chroma Cloud：
\- 主机应该是 `api.trychroma.com`
\- 端口应该是 `443`（HTTPS）
\- 您必须通过 `key-token` 提供 API 密钥
\- 租户和数据库名称必须与您的 Chroma Cloud 配置匹配
\- 设置 `initialize-schema=true` 以在集合不存在时自动创建（不会重新创建现有的租户/数据库）
:::

## 元数据过滤 {#metadata-filtering}

您也可以利用通用、可移植的[元数据过滤器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)与 ChromaVector 存储一起使用。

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
                            b.in("john", "jill"),
                            b.eq("article_type", "blog")).build()).build());
```

::: info 注意
这些（可移植的）过滤器表达式会自动转换为专有的 Chroma `where` [过滤器表达式](https://docs.trychroma.com/usage-guide#using-where-filters)。
:::

例如，这个可移植的过滤器表达式：

```sql
author in ['john', 'jill'] && article_type == 'blog'
```

转换为专有的 Chroma 格式

```json
{"$and":[
	{"author": {"$in": ["john", "jill"]}},
	{"article_type":{"$eq":"blog"}}]
}
```

## Upsert 支持 {#upsert-support}

`ChromaVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此您可以将文档与在其他地方计算的嵌入向量一起写入，而不是让存储嵌入它们。
使用相同的 id 再次写入会替换现有文档，因此使用稳定 id 的重新运行不会创建重复项。
Chroma 从它看到的第一个嵌入向量（无论是写入的还是用作搜索查询的）中固定新集合的向量大小。
存储从集合中读取该大小，因此它只能在第一次写入或搜索之后检查向量大小。
确保发送到空集合的第一个向量具有正确的大小，因为 Chroma 会保留它并在之后拒绝其他大小。
请参阅[写入用户提供的嵌入向量](/spring/spring-ai/api/vectordbs#writing-precomputed-embeddings)了解详情。

Chroma 无法在单次写入中替换文档的元数据。
存储首先读取每个 id 已存储的键，然后在写入时删除新元数据遗漏的键。
如果两个写入者同时更新相同的 id，最后一次写入赢得文本和嵌入向量，但另一个写入者添加的元数据键可能会保留。
不同 id 的更新不受影响。

## 手动配置 {#manual-configuration}

如果您更喜欢手动配置 Chroma Vector Store，可以通过在 Spring Boot 应用程序中创建 `ChromaVectorStore` bean 来完成。

将这些依赖项添加到您的项目中：
\* Chroma VectorStore。

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-chroma-store</artifactId>
</dependency>
```

- OpenAI：用于计算嵌入向量所需。您可以使用任何其他嵌入模型实现。

```xml
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

### 示例代码 {#sample-code}

创建一个具有适当 ChromaDB 授权配置的 `RestClient.Builder` 实例，并使用它创建 `ChromaApi` 实例：

```java
@Bean
public RestClient.Builder builder() {
    return RestClient.builder().requestFactory(new SimpleClientHttpRequestFactory());
}

@Bean
public ChromaApi chromaApi(RestClient.Builder restClientBuilder) {
   String chromaUrl = "http://localhost:8000";
   ChromaApi chromaApi = new ChromaApi(chromaUrl, restClientBuilder);
   return chromaApi;
}
```

通过将 Spring Boot OpenAI starter 添加到您的项目来集成 OpenAI 的嵌入。这为您提供了 Embeddings 客户端的实现：

```java
@Bean
public VectorStore chromaVectorStore(EmbeddingModel embeddingModel, ChromaApi chromaApi) {
 return ChromaVectorStore.builder(chromaApi, embeddingModel)
    .tenantName("your-tenant-name") // default: SpringAiTenant
    .databaseName("your-database-name") // default: SpringAiDatabase
    .collectionName("TestCollection")
    .initializeSchema(true)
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

将文档添加到您的向量存储中：

```java
vectorStore.add(documents);
```

最后，检索与查询相似的文档：

```java
List<Document> results = vectorStore.similaritySearch("Spring");
```

如果一切顺利，您应该检索到包含文本"Spring AI rocks!!"的文档。

### 本地运行 Chroma {#run-chroma-locally}

```shell
docker run -it --rm --name chroma -p 8000:8000 ghcr.io/chroma-core/chroma:1.0.0
```

在 <http://localhost:8000/api/v1> 启动 Chroma 存储
