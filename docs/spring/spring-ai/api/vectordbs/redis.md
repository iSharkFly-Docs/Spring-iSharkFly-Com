# Redis

本节将引导您设置 `RedisVectorStore` 来存储文档嵌入向量并执行相似性搜索。

[Redis](https://redis.io) 是一个开源（BSD 许可）的内存数据结构存储，可用作数据库、缓存、消息代理和流处理引擎。Redis 提供字符串、哈希、列表、集合、带范围查询的有序集合、位图、hyperloglogs、地理空间索引和流等数据结构。

[Redis Search and Query](https://redis.io/docs/interact/search-and-query/) 扩展了 Redis OSS 的核心功能，允许您将 Redis 用作向量数据库：

- 在哈希或 JSON 文档中存储向量和关联的元数据
- 检索向量
- 执行向量相似性搜索（KNN）
- 使用半径阈值执行基于范围的向量搜索
- 在 TEXT 字段上执行全文搜索
- 支持多种距离度量（COSINE、L2、IP）和向量算法（HNSW、FLAT）

## 先决条件 {#prerequisites}

1. 一个 Redis Stack 实例

   - [Redis Cloud](https://app.redislabs.com/#/)（推荐）
   - [Docker](https://hub.docker.com/r/redis/redis-stack) 镜像 *redis/redis-stack:latest*

2. `EmbeddingModel` 实例用于计算文档嵌入向量。有多种选项可用：

   - 如果需要，获取 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 的 API 密钥以生成 `RedisVectorStore` 存储的嵌入向量。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 Redis Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-redis</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

::: tip 提示
请参阅[Artifact 仓库](/spring/spring-ai/getting-started#artifact-repositories)部分将 Maven Central 和/或 Snapshot 仓库添加到您的构建文件中。
:::

向量存储实现可以为您初始化所需的 schema，但您必须通过在相应的构造函数中指定 `initializeSchema` 布尔值或在 `application.properties` 文件中设置 `...initialize-schema=true` 来选择启用。

::: info 注意
这是一个破坏性变更！在早期版本的 Spring AI 中，此 schema 初始化默认会发生。
:::

请查看向量存储的[配置参数](#redisvector-properties)列表，了解默认值和配置选项。

此外，您还需要一个配置好的 `EmbeddingModel` bean。请参阅 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 部分了解更多信息。

现在您可以在应用程序中自动装配 `RedisVectorStore` 作为向量存储。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to Redis
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

要在自动配置的 Redis schema 中包含自定义元数据字段，请定义一个 `List<RedisVectorStore.MetadataField>` bean：

```java
@Bean
List<RedisVectorStore.MetadataField> redisMetadataFields() {
    return List.of(RedisVectorStore.MetadataField.tag("conversationId"));
}
```

### 配置属性 {#redisvector-properties}

要连接到 Redis 并使用 `RedisVectorStore`，您需要提供实例的访问详情。
可以通过 Spring Boot 的 `application.yml` 提供简单配置：

```yaml
spring:
  data:
    redis:
      url: <redis instance url>
  ai:
    vectorstore:
      redis:
        initialize-schema: true
        index-name: custom-index
        prefix: custom-prefix
```

对于 Redis 连接配置，也可以通过 Spring Boot 的 *application.properties* 提供简单配置。

```properties
spring.data.redis.host=localhost
spring.data.redis.port=6379
spring.data.redis.username=default
spring.data.redis.password=
```

以 `spring.ai.vectorstore.redis.*` 开头的属性用于配置 `RedisVectorStore`：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.initialize-schema` | 是否初始化所需的 schema | `false` |
| `spring.ai.vectorstore.redis.index-name` | 存储向量的索引名称 | `spring-ai-index` |
| `spring.ai.vectorstore.redis.prefix` | Redis 键的前缀 | `embedding:` |
| `spring.ai.vectorstore.redis.dimensions` | 索引的向量大小。用于 `initialize-schema` 创建的索引大小，也是 `upsert` 检查向量的大小。如果未设置，将从现有索引读取，或从 `EmbeddingModel` 获取。 | \- |
| `spring.ai.vectorstore.redis.distance-metric` | 向量相似性的距离度量（COSINE、L2、IP） | `COSINE` |
| `spring.ai.vectorstore.redis.vector-algorithm` | 向量索引算法（HNSW、FLAT） | `HNSW` |
| `spring.ai.vectorstore.redis.hnsw-m` | HNSW：最大出站连接数 | `16` |
| `spring.ai.vectorstore.redis.hnsw-ef-construction` | HNSW：索引构建期间的最大连接数 | `200` |
| `spring.ai.vectorstore.redis.hnsw-ef-runtime` | HNSW：搜索期间考虑的连接数 | `10` |
| `spring.ai.vectorstore.redis.default-range-threshold` | 范围搜索的默认半径阈值 | `0.8` |
| `spring.ai.vectorstore.redis.text-scorer` | 文本评分算法（BM25、TFIDF、BM25STD、DISMAX、DOCSCORE） | `BM25` |

## 元数据过滤 {#metadata-filtering}

您也可以利用通用、可移植的[元数据过滤器](/spring/spring-ai/api/vectordbs#metadata-filters)与 Redis 一起使用。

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
这些（可移植的）过滤器表达式会自动转换为 [Redis 搜索查询](https://redis.io/docs/interact/search-and-query/query/)。
:::

例如，这个可移植的过滤器表达式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

转换为专有的 Redis 过滤器格式：

```text
@country:{UK | NL} @year:[2020 inf]
```

## Upsert 支持 {#upsert-support}

`RedisVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此您可以写入文档以及在其他地方计算的嵌入向量，而不是让存储来嵌入它们。
使用相同的 id 再次写入会替换现有行，因此使用稳定 id 重新运行不会创建重复项。
详情请参阅[写入用户提供的嵌入向量](/spring/spring-ai/api/vectordbs#writing-precomputed-embeddings)。

Redis 存储您写入的每个元数据键，但搜索只返回通过 `metadataFields` 声明的字段，因此其他任何内容都会返回为缺失。
声明您需要返回的键，而不仅仅是您过滤的键：

```java
RedisVectorStore.builder(jedisClient, embeddingModel)
    .metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))
    .initializeSchema(true)
    .build();
```

存储在第一次写入包含未声明字段的文档时会记录警告。

::: danger 警告
宽度与索引不匹配的向量会成功写入，但永远不会被索引，因此行存在但没有搜索会返回它。
唯一的痕迹是 `FT.INFO` 中的 `hash_indexing_failures` 计数器。
向已有索引的存储添加字段意味着需要重新创建索引。
:::

## 手动配置 {#manual-configuration}

您可以手动配置 Redis 向量存储，而不是使用 Spring Boot 自动配置。为此，您需要将 `spring-ai-redis-store` 添加到您的项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-redis-store</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-redis-store'
}
```

创建一个 `RedisClient` bean：

```java
@Bean
public RedisClient jedisClient() {
    return RedisClient.builder().hostAndPort("<host>", 6379).build();
}
```

然后使用 builder 模式创建 `RedisVectorStore` bean：

```java
@Bean
public VectorStore vectorStore(RedisClient jedisClient, EmbeddingModel embeddingModel) {
    return RedisVectorStore.builder(jedisClient, embeddingModel)
        .indexName("custom-index")                // Optional: defaults to "spring-ai-index"
        .prefix("custom-prefix")                  // Optional: defaults to "embedding:"
        .contentFieldName("content")              // Optional: field for document content
        .embeddingFieldName("embedding")          // Optional: field for vector embeddings
        .vectorAlgorithm(Algorithm.HNSW)          // Optional: HNSW or FLAT (defaults to HNSW)
        .distanceMetric(DistanceMetric.COSINE)    // Optional: COSINE, L2, or IP (defaults to COSINE)
        .hnswM(16)                                // Optional: HNSW connections (defaults to 16)
        .hnswEfConstruction(200)                  // Optional: HNSW build parameter (defaults to 200)
        .hnswEfRuntime(10)                        // Optional: HNSW search parameter (defaults to 10)
        .defaultRangeThreshold(0.8)               // Optional: default radius for range searches
        .textScorer(TextScorer.BM25)              // Optional: text scoring algorithm (defaults to BM25)
        .metadataFields(                          // Optional: define metadata fields for filtering
            MetadataField.tag("country"),
            MetadataField.numeric("year"),
            MetadataField.text("description"))
        .initializeSchema(true)                   // Optional: defaults to false
        .batchingStrategy(new TokenCountBatchingStrategy()) // Optional: defaults to TokenCountBatchingStrategy
        .build();
}

// This can be any EmbeddingModel implementation
@Bean
public EmbeddingModel embeddingModel() {
    return new OpenAiEmbeddingModel(OpenAiEmbeddingOptions.builder().apiKey(System.getenv("OPENAI_API_KEY")).build());
}
```

::: info 注意
您必须显式列出在过滤器表达式中使用的所有元数据字段名称和类型（`TAG`、`TEXT` 或 `NUMERIC`）。
上面的 `metadataFields` 注册了可过滤的元数据字段：`country` 类型为 `TAG`，`year` 类型为 `NUMERIC`。
:::

## 访问原生客户端 {#accessing-the-native-client}

Redis Vector Store 实现通过 `getNativeClient()` 方法提供对底层原生 Redis 客户端（`RedisClient`）的访问：

```java
RedisVectorStore vectorStore = context.getBean(RedisVectorStore.class);
Optional<RedisClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    RedisClient jedisClient = nativeClient.get();
    // Use the native client for Redis-specific operations
}
```

原生客户端使您可以访问可能未通过 `VectorStore` 接口公开的 Redis 特定功能和操作。

## 距离度量 {#distance-metrics}

Redis Vector Store 支持三种向量相似性的距离度量：

- **COSINE**：余弦相似度（默认）- 测量向量之间的夹角余弦值
- **L2**：欧几里得距离 - 测量向量之间的直线距离
- **IP**：内积 - 测量向量之间的点积

每种度量都会自动归一化为 0-1 的相似性分数，其中 1 表示最相似。

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .distanceMetric(DistanceMetric.COSINE)  // or L2, IP
    .build();
```

## HNSW 算法配置 {#hnsw-algorithm-configuration}

Redis Vector Store 默认使用 HNSW（Hierarchical Navigable Small World，分层可导航小世界）算法进行高效的近似最近邻搜索。您可以针对特定用例调整 HNSW 参数：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.HNSW)
    .hnswM(32)                    // Maximum outgoing connections per node (default: 16)
    .hnswEfConstruction(100)      // Connections during index building (default: 200)
    .hnswEfRuntime(50)            // Connections during search (default: 10)
    .build();
```

参数指南：

- **M**：较高的值可提高召回率，但会增加内存使用和索引时间。典型值：12-48。
- **EF_CONSTRUCTION**：较高的值可提高索引质量，但会增加构建时间。典型值：100-500。
- **EF_RUNTIME**：较高的值可提高搜索准确性，但会增加延迟。典型值：10-100。

对于较小的数据集或需要精确结果时，请改用 FLAT 算法：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .vectorAlgorithm(Algorithm.FLAT)
    .build();
```

## 文本搜索 {#text-search}

Redis Vector Store 使用 Redis Query Engine 的全文搜索功能提供文本搜索能力。这允许您根据 TEXT 字段中的关键字和短语查找文档：

```java
// Search for documents containing specific text
List<Document> textResults = vectorStore.searchByText(
    "machine learning",   // search query
    "content",            // field to search (must be TEXT type)
    10,                   // limit
    "category == 'AI'"    // optional filter expression
);
```

文本搜索支持：

- 单词搜索
- 当 `inOrder` 为 true 时的精确匹配短语搜索
- 当 `inOrder` 为 false 时的基于术语的 OR 语义搜索
- 停用词过滤以忽略常见词
- 多种文本评分算法

在构建时配置文本搜索行为：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .textScorer(TextScorer.TFIDF)                    // Text scoring algorithm
    .inOrder(true)                                   // Match terms in order
    .stopwords(Set.of("is", "a", "the", "and"))      // Ignore common words
    .metadataFields(MetadataField.text("description")) // Define TEXT fields
    .build();
```

### 文本评分算法 {#text-scoring-algorithms}

有多种文本评分算法可用：

- **BM25**：带有术语饱和的现代 TF-IDF 版本（默认）
- **TFIDF**：经典的术语频率-逆文档频率
- **BM25STD**：标准化 BM25
- **DISMAX**：析取最大值
- **DOCSCORE**：文档分数

分数会归一化到 0-1 范围，以与向量相似性分数保持一致。

## 范围搜索 {#range-search}

范围搜索返回指定半径阈值内的所有文档，而不是固定数量的最近邻：

```java
// Search with explicit radius
List<Document> rangeResults = vectorStore.searchByRange(
    "AI and machine learning",  // query
    0.8,                        // radius (similarity threshold)
    "category == 'AI'"          // optional filter expression
);
```

您也可以在构建时设置默认范围阈值：

```java
RedisVectorStore vectorStore = RedisVectorStore.builder(jedisClient, embeddingModel)
    .defaultRangeThreshold(0.8)  // Set default threshold
    .build();

// Use default threshold
List<Document> results = vectorStore.searchByRange("query");
```

当您想要检索超过相似性阈值的所有相关文档，而不是限制为特定数量时，范围搜索非常有用。

## 语义缓存 {#semantic-caching}

语义缓存是一种强大的优化技术，它利用 Redis 向量搜索功能，基于用户查询的**语义相似性**而不是精确字符串匹配来缓存和检索 AI 聊天响应。
这使得即使用户以不同方式表达类似问题，也能智能地重用响应。

### 为什么使用语义缓存？ {#why-semantic-caching}

传统缓存依赖于精确的键匹配，当用户以不同措辞提出语义等效的问题时会失败：

- "What is the capital of France?"
- "Tell me France's capital city"
- "Which city is the capital of France?"

这三个查询有相同的答案，但传统缓存会将它们视为不同的请求，导致冗余的 LLM API 调用。
语义缓存通过使用向量嵌入比较查询的**含义**来解决这个问题。

**优势：**

- **降低 API 成本**：避免对昂贵的 LLM API 进行冗余调用
- **更低延迟**：立即返回缓存响应，而不是等待模型推理
- **提高可扩展性**：处理更高的查询量而不会成比例增加 API 成本
- **一致的响应**：为语义相似的问题返回相同的答案

### 自动配置 {#auto-configuration-2}

Spring AI 为 Redis Semantic Cache 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-redis-semantic-cache</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis-semantic-cache'
}
```

::: tip 提示
自动配置提供了一个针对语义缓存优化的默认嵌入模型（`redis/langcache-embed-v1`）。
您可以通过提供自己的 `EmbeddingModel` bean 来覆盖它。
:::

### 配置属性 {#semantic-cache-properties}

以 `spring.ai.vectorstore.redis.semantic-cache.*` 开头的属性用于配置语义缓存：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.redis.semantic-cache.enabled` | 启用或禁用语义缓存 | `true` |
| `spring.ai.vectorstore.redis.semantic-cache.host` | Redis 服务器主机 | `localhost` |
| `spring.ai.vectorstore.redis.semantic-cache.port` | Redis 服务器端口 | `6379` |
| `spring.ai.vectorstore.redis.semantic-cache.similarity-threshold` | 缓存命中的相似性阈值（0.0-1.0）。较高的值需要更接近的语义匹配。 | `0.95` |
| `spring.ai.vectorstore.redis.semantic-cache.index-name` | 缓存条目的 Redis 搜索索引名称 | `semantic-cache-index` |
| `spring.ai.vectorstore.redis.semantic-cache.prefix` | Redis 中缓存条目的键前缀 | `semantic-cache:` |
| `spring.ai.vectorstore.redis.semantic-cache.ttl` | 自动配置的 `SemanticCacheAdvisor` 缓存响应的生存时间，例如 `1h`。未设置时缓存响应永不过期。 | \- |

`application.yml` 中的示例配置：

```yaml
spring:
  ai:
    vectorstore:
      redis:
        semantic-cache:
          enabled: true
          host: localhost
          port: 6379
          similarity-threshold: 0.85
          index-name: my-app-cache
          prefix: "my-app:semantic-cache:"
```

### 使用 SemanticCacheAdvisor {#using-the-semanticcacheadvisor}

`SemanticCacheAdvisor` 与 Spring AI 的 `ChatClient` advisor 模式无缝集成。
它自动缓存响应并为相似查询返回缓存结果。
advisor 需要一个 `SemanticCacheScopeResolver` 来决定哪些请求可以共享缓存响应，请参阅 [语义缓存作用域](#semantic-cache-scope)：

```java
@Autowired
private SemanticCache semanticCache;

@Autowired
private ChatModel chatModel;

public void example() {
    // Create the cache advisor, sharing cached responses across all users
    SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
        .cache(semanticCache)
        .scopeResolver(request -> "shared")
        .build();

    // First query - calls the LLM and caches the response
    ChatResponse response1 = ChatClient.builder(chatModel)
        .build()
        .prompt("What is the capital of France?")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // Similar query - returns cached response (no LLM call)
    ChatResponse response2 = ChatClient.builder(chatModel)
        .build()
        .prompt("Tell me the capital city of France")
        .advisors(cacheAdvisor)
        .call()
        .chatResponse();

    // response1 and response2 contain the same cached answer
}
```

advisor 自动：

1. 在调用 LLM 之前检查缓存中是否有语义相似的查询
2. 当找到超过相似性阈值的匹配时返回缓存响应
3. 在成功的 LLM 调用后缓存新响应
4. 支持同步和流式聊天操作

::: info 注意
只有当应用程序定义了 `SemanticCacheScopeResolver` bean 时，自动配置才会注册 `SemanticCacheAdvisor` bean。
:::

### 缓存作用域 {#semantic-cache-scope}

语义缓存将为一个请求生成的响应返回给任何其他语义相似的请求。
在多用户应用程序中，另一个用户向不同用户提出类似问题可能会访问到他们的数据。

为了防止这种情况，`SemanticCacheAdvisor` 需要一个 `SemanticCacheScopeResolver`。
resolver 可以访问 `ChatClientRequest` 并返回请求的作用域，例如租户或用户标识符。
缓存响应只在解析到相同作用域的请求之间共享。
当 resolver 返回 `null` 或空字符串时，请求会绕过缓存：既不从缓存读取也不写入缓存。

一种方法是将作用域作为 advisor 参数传递，它最终会进入请求上下文：

```java
@Bean
public SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}

// For each request
ChatResponse response = chatClient.prompt()
    .user("What is my account balance?")
    .advisors(a -> a.param("tenantId", tenantId))
    .call()
    .chatResponse();
```

::: warning 重要
作用域必须来自可信来源，例如经过身份验证的主体，而不是终端用户可以选择的值。
对于流式请求，resolver 可能在与发出请求的线程不同的线程上调用，因此优先使用请求上下文而不是线程绑定的状态，如 SpringSecurity 的 `SecurityContextHolder`。
:::

只有当所有用户都应共享相同的缓存响应时才返回常量。

### 直接缓存使用 {#direct-cache-usage}

您也可以直接与 `SemanticCache` 交互以进行细粒度控制：

```java
@Autowired
private SemanticCache semanticCache;

// Store a response with a query
semanticCache.set("What is the capital of France?", chatResponse);

// Store with TTL (time-to-live) for automatic expiration
semanticCache.set("What's the weather today?", weatherResponse, Duration.ofHours(1));

// Retrieve a semantically similar response
Optional<ChatResponse> cached = semanticCache.get("Tell me France's capital");

if (cached.isPresent()) {
    // Use the cached response
    String answer = cached.get().getResult().getOutput().getText();
}

// Clear all cached entries
semanticCache.clear();
```

### 手动配置 {#manual-configuration-2}

如需更多控制，您可以手动配置语义缓存组件：

```java
@Configuration
public class SemanticCacheConfig {

    @Bean
    public RedisClient jedisClient() {
        return RedisClient.builder().hostAndPort("localhost", 6379).build();
    }

    @Bean
    public SemanticCache semanticCache(RedisClient jedisClient, EmbeddingModel embeddingModel) {
        return DefaultSemanticCache.builder()
            .jedisClient(jedisClient)
            .embeddingModel(embeddingModel)
            .distanceThreshold(0.3)           // Lower = stricter matching
            .indexName("my-semantic-cache")
            .prefix("cache:")
            .build();
    }

    @Bean
    public SemanticCacheAdvisor semanticCacheAdvisor(SemanticCache cache) {
        return SemanticCacheAdvisor.builder()
            .cache(cache)
            .scopeResolver(request -> (String) request.context().get("tenantId"))
            .build();
    }
}
```

### 使用命名空间隔离缓存 {#cache-isolation-with-namespaces}

对于多租户应用程序或需要单独缓存空间时，使用不同的索引名称来隔离缓存条目：

```java
// Create isolated caches for different users or contexts
SemanticCache user1Cache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .indexName("user-1-cache")
    .build();

SemanticCache user2Cache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .indexName("user-2-cache")
    .build();

// Each user gets their own isolated cache space
SemanticCacheAdvisor user1Advisor = SemanticCacheAdvisor.builder()
    .cache(user1Cache)
    .scopeResolver(request -> "user-1")
    .build();
```

### 系统提示隔离 {#system-prompt-isolation}

作用域是 `SemanticCacheAdvisor` 的唯一隔离边界：具有不同系统提示的请求在同一作用域内共享缓存响应。
具有多个 AI 角色或上下文相关行为的应用程序可以通过在作用域中包含系统提示来隔离它们，这样相同的用户查询配合不同的系统提示会返回不同的缓存响应。

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> {
        String tenantId = (String) request.context().get("tenantId");
        // No tenant, no scope: bypass the cache instead of sharing a "null" scope
        return (tenantId != null) ? tenantId + "|" + request.prompt().getSystemMessage().getText() : null;
    })
    .build();

// Query with technical support persona
ChatResponse technicalResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// Same query with customer service persona - cache MISS (different context)
ChatResponse serviceResponse = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a friendly customer service agent. Keep responses brief and helpful.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();

// Same query with technical support persona again - cache HIT
ChatResponse technicalAgain = ChatClient.builder(chatModel)
    .build()
    .prompt()
    .system("You are a technical support specialist. Provide detailed technical answers.")
    .user("How do I reset my password?")
    .advisors(cacheAdvisor)
    .call()
    .chatResponse();
// Returns the cached technical response
```

**工作原理：**

advisor 计算作用域的确定性哈希，并在存储和检索缓存响应时将其用作元数据过滤器：

- 相同作用域 + 语义相似的用户问题 → 缓存命中
- 不同作用域 → 缓存未命中，无论用户问题是什么
- 使用上面的 scope resolver，不同的系统提示会导致不同的作用域，因此会缓存未命中

### 上下文感知缓存 API {#context-aware-cache-api}

对于高级用例，您可以直接使用上下文感知的缓存方法：

```java
// Store with explicit context hash
String contextHash = "technical-support-context";
semanticCache.set("How do I reset my password?", response, contextHash);

// Retrieve with context filtering
Optional<ChatResponse> cached = semanticCache.get("How do I reset my password?", contextHash);

// Different context hash returns empty (no match)
Optional<ChatResponse> otherContext = semanticCache.get("How do I reset my password?", "billing-context");
```

### 调整相似性阈值 {#tuning-the-similarity-threshold}

相似性阈值决定查询必须与缓存条目匹配多紧密才能被视为命中。
阈值表示为 0.0 到 1.0 之间的值：

- **较高阈值（例如 0.95）**：需要非常接近的语义匹配。
  减少误报但可能会错过有效的缓存命中。
- **较低阈值（例如 0.70）**：允许更宽泛的语义匹配。
  增加缓存命中率但可能返回不太相关的缓存响应。

```java
// Strict matching - only very similar queries hit the cache
SemanticCache strictCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.2)  // Strict (distance-based, lower = stricter)
    .build();

// Lenient matching - broader semantic similarity accepted
SemanticCache lenientCache = DefaultSemanticCache.builder()
    .jedisClient(jedisClient)
    .embeddingModel(embeddingModel)
    .distanceThreshold(0.5)  // Lenient
    .build();
```

::: tip 提示
从较高阈值（更严格匹配）开始，然后根据您的应用程序对语义变化的容忍度逐渐降低。
:::

### TTL 和缓存过期 {#ttl-and-cache-expiration}

缓存响应可以配置生存时间（TTL）以自动过期。
这对于时间敏感的数据至关重要：

```java
// Cache weather data for 1 hour
semanticCache.set("What's the weather in New York?", weatherResponse, Duration.ofHours(1));

// Cache general knowledge indefinitely (no TTL)
semanticCache.set("What is photosynthesis?", scienceResponse);

// Redis automatically removes expired entries
```

默认情况下，`SemanticCacheAdvisor` 存储的缓存响应没有 TTL，因此它们永不过期。
在 advisor 上配置 TTL，或使用 `spring.ai.vectorstore.redis.semantic-cache.ttl` 属性配置自动配置的 advisor，以使它们过期。
这也限制了为一个请求生成的响应对同一作用域的其他请求保持可用的时间：

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> (String) request.context().get("tenantId"))
    .ttl(Duration.ofHours(1))
    .build();
```

::: info 注意
TTL 要求 `DefaultSemanticCache` 由 `RedisVectorStore` 支持，否则存储响应会失败并抛出 `UnsupportedOperationException`，而不是存储一个永不过期的条目。
:::

### 工作原理 {#how-it-works}

语义缓存使用以下流程运行：

1. **查询嵌入**：当查询到达时，使用配置的 `EmbeddingModel` 将其转换为向量嵌入
2. **向量搜索**：Redis 执行基于范围的向量搜索（`VECTOR_RANGE`）以查找相似性阈值内的缓存条目
3. **缓存命中**：如果找到语义相似的查询，立即返回缓存的 `ChatResponse`
4. **缓存未命中**：如果没有找到匹配，查询会继续到 LLM，响应会被缓存以供将来使用

该实现利用 Redis 高效的向量索引（HNSW 算法）进行快速相似性搜索，即使缓存规模很大也是如此。
