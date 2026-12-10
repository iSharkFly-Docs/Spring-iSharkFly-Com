# Couchbase

本节将引导您设置 `CouchbaseSearchVectorStore` 来存储文档嵌入向量并使用 Couchbase 执行相似性搜索。

[Couchbase](https://docs.couchbase.com/server/current/vector-search/vector-search.html) 是一个分布式 JSON 文档数据库，具有关系型数据库管理系统的所有理想功能。除其他功能外，它允许用户使用基于向量的存储和检索来查询信息。

## 先决条件 {#prerequisites}

一个正在运行的 Couchbase 实例。以下选项可用：
Couchbase
\* [Docker](https://hub.docker.com/_/couchbase/)
\* [Capella - Couchbase 即服务](https://cloud.couchbase.com/)
\* [本地安装 Couchbase](https://www.couchbase.com/downloads/?family=couchbase-server)
\* [Couchbase Kubernetes Operator](https://www.couchbase.com/downloads/?family=open-source-kubernetes)

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 Couchbase Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-couchbase</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-couchbase'
}
```

::: info 注意
Couchbase 向量搜索需要 Couchbase Server 7.6 或更高版本以及 Java SDK 3.6.0 或更高版本。
:::

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

::: tip 提示
请参阅[Artifact 仓库](/spring/spring-ai/getting-started#artifact-repositories)部分将 Milestone 和/或 Snapshot 仓库添加到您的构建文件中。
:::

向量存储实现可以为您初始化配置的 bucket、scope、collection 和 search index，使用默认选项，但您必须通过在适当的构造函数中指定 `initializeSchema` 布尔值来选择启用。

::: info 注意
这是一个重大变更！在早期版本的 Spring AI 中，此模式初始化默认发生。
:::

请查看向量存储的[配置参数](#couchbasevector-properties)列表，了解默认值和配置选项。

此外，您还需要一个配置好的 `EmbeddingModel` bean。请参阅 [EmbeddingModel](/spring/spring-ai/api/embeddings#available-implementations) 部分了解更多信息。

现在您可以在应用程序中自动装配 `CouchbaseSearchVectorStore` 作为向量存储。

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to Couchbase
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#couchbasevector-properties}

要连接到 Couchbase 并使用 `CouchbaseSearchVectorStore`，您需要提供实例的访问详情。
可以通过 Spring Boot 的 `application.properties` 提供配置：

```properties
spring.ai.openai.api-key=<key>
spring.couchbase.connection-string=<conn_string>
spring.couchbase.username=<username>
spring.couchbase.password=<password>
```

如果您更喜欢使用环境变量存储敏感信息（如密码或 API 密钥），您有多种选择：

#### 选项 1：使用 Spring 表达式语言（SpEL） {#option-1-using-spring-expression-language-spel}

您可以使用自定义环境变量名称，并在应用程序配置中使用 SpEL 引用它们：

```yaml
# In application.yml
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
  couchbase:
    connection-string: ${COUCHBASE_CONN_STRING}
    username: ${COUCHBASE_USER}
    password: ${COUCHBASE_PASSWORD}
```

```bash
# In your environment or .env file
export OPENAI_API_KEY=<api-key>
export COUCHBASE_CONN_STRING=<couchbase connection string like couchbase://localhost>
export COUCHBASE_USER=<couchbase username>
export COUCHBASE_PASSWORD=<couchbase password>
```

#### 选项 2：在代码中访问环境变量 {#option-2-accessing-environment-variables-programmatically}

或者，您可以在 Java 代码中访问环境变量：

```java
String apiKey = System.getenv("OPENAI_API_KEY");
```

这种方法使您可以灵活地命名环境变量，同时将敏感信息保持在应用程序配置文件之外。

::: info 注意
如果您选择创建 shell 脚本以方便将来的工作，请确保在启动应用程序之前通过"sourcing"文件运行它，即 `source <your_script_name>.sh`。
:::

Spring Boot 的 Couchbase Cluster 自动配置功能将创建一个 bean 实例，`CouchbaseSearchVectorStore` 将使用它。

以 `spring.couchbase.*` 开头的 Spring Boot 属性用于配置 Couchbase cluster 实例：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.couchbase.connection-string` | Couchbase 连接字符串 | `couchbase://localhost` |
| `spring.couchbase.password` | 用于 Couchbase 认证的密码 | \- |
| `spring.couchbase.username` | 用于 Couchbase 认证的用户名 | \- |
| `spring.couchbase.env.io.minEndpoints` | 每个节点的最小 socket 数 | 1 |
| `spring.couchbase.env.io.maxEndpoints` | 每个节点的最大 socket 数 | 12 |
| `spring.couchbase.env.io.idleHttpConnectionTimeout` | HTTP 连接在关闭并从池中移除之前可以保持空闲的时间长度 | 1s |
| `spring.couchbase.env.ssl.enabled` | 是否启用 SSL 支持。如果提供了"bundle"则自动启用，除非另有指定 | \- |
| `spring.couchbase.env.ssl.bundle` | SSL bundle 名称 | \- |
| `spring.couchbase.env.timeouts.connect` | Bucket 连接超时 | 10s |
| `spring.couchbase.env.timeouts.disconnect` | Bucket 断开连接超时 | 10s |
| `spring.couchbase.env.timeouts.key-value` | 特定键值操作的超时 | 2500ms |
| `spring.couchbase.env.timeouts.key-value` | 具有持久性级别的特定键值操作的超时 | 10s |
| `spring.couchbase.env.timeouts.key-value-durable` | 具有持久性级别的特定键值操作的超时 | 10s |
| `spring.couchbase.env.timeouts.query` | SQL++ 查询操作超时 | 75s |
| `spring.couchbase.env.timeouts.view` | 常规和地理空间视图操作超时 | 75s |
| `spring.couchbase.env.timeouts.search` | 搜索服务超时 | 75s |
| `spring.couchbase.env.timeouts.analytics` | 分析服务超时 | 75s |
| `spring.couchbase.env.timeouts.management` | 管理操作超时 | 75s |

以 `spring.ai.vectorstore.couchbase.*` 前缀开头的属性用于配置 `CouchbaseSearchVectorStore`。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.couchbase.index-name` | 存储向量的索引名称 | spring-ai-document-index |
| `spring.ai.vectorstore.couchbase.bucket-name` | Couchbase Bucket 的名称，scope 的父级 | default |
| `spring.ai.vectorstore.couchbase.scope-name` | Couchbase scope 的名称，collection 的父级。搜索查询将在 scope 上下文中执行 | *default* |
| `spring.ai.vectorstore.couchbase.collection-name` | 存储 Documents 的 Couchbase collection 名称 | *default* |
| `spring.ai.vectorstore.couchbase.dimensions` | 向量中的维度数。如果未设置，将从现有搜索索引读取大小，或在存储创建索引时从嵌入模型获取 | \- |
| `spring.ai.vectorstore.couchbase.similarity` | 使用的相似度函数 | `dot_product` |
| `spring.ai.vectorstore.couchbase.optimization` | 使用的相似度函数 | `recall` |
| `spring.ai.vectorstore.couchbase.initialize-schema` | 是否初始化所需的模式 | `false` |

以下相似度函数可用：

- l2_norm
- dot_product

以下索引优化可用：

- recall
- latency

有关向量搜索的更多详情，请参阅 [Couchbase 文档](https://docs.couchbase.com/server/current/search/child-field-options-reference.html)。

## Upsert 支持 {#upsert-support}

`CouchbaseSearchVectorStore` 实现了 `upsert(List<EmbeddedDocument>)`，因此您可以将文档与在其他地方计算的嵌入向量一起写入，而不是让存储嵌入它们。
使用相同的 id 再次写入会替换整个文档，因此您遗漏的元数据键会被删除。
向量大小取自配置的 `dimensions` 或从搜索索引中 `embedding` 字段的 `dims` 读取，因此不会调用嵌入模型。
Couchbase 存储错误大小的向量不会报错，并将文档从搜索索引中排除，因此存储在写入任何内容之前检查整个批次，当大小既未配置也无法从索引读取时拒绝 upsert。
启用 `initializeSchema` 时，如果配置的 `dimensions` 与现有索引的大小不匹配，启动将失败。
文档是逐个写入的，因此中途失败会使之前的文档已被写入。
请参阅[写入用户提供的嵌入向量](/spring/spring-ai/api/vectordbs#writing-precomputed-embeddings)了解详情。

## 元数据过滤 {#metadata-filtering}

您可以利用通用、可移植的[元数据过滤器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)与 Couchbase 存储一起使用。

例如，您可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'")
    .build());
```

或使用 `Filter.Expression` DSL 以编程方式：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .filterExpression(b.and(
        b.in("author","john", "jill"),
        b.eq("article_type", "blog")).build())
    .build());
```

::: info 注意
这些过滤器表达式被转换为等效的 Couchbase SQL++ 过滤器。
:::

## 手动配置 {#manual-configuration}

您可以手动配置 Couchbase 向量存储，而不是使用 Spring Boot 自动配置。为此，您需要将 `spring-ai-couchbase-store` 添加到您的项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-couchbase-store</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-couchbase-store'
}
```

创建一个 Couchbase `Cluster` bean。
阅读 [Couchbase 文档](https://docs.couchbase.com/java-sdk/current/hello-world/start-using-sdk.html) 了解有关自定义 Cluster 实例配置的更深入信息。

```java
@Bean
public Cluster cluster() {
    return Cluster.connect("couchbase://localhost", "username", "password");
}
```

然后使用 builder 模式创建 `CouchbaseSearchVectorStore` bean：

```java
@Bean
public VectorStore couchbaseSearchVectorStore(Cluster cluster,
                                              EmbeddingModel embeddingModel,
                                              Boolean initializeSchema) {
    return CouchbaseSearchVectorStore
            .builder(cluster, embeddingModel)
            .bucketName("test")
            .scopeName("test")
            .collectionName("test")
            .initializeSchema(initializeSchema)
            .build();
}

// This can be any EmbeddingModel implementation.
@Bean
public EmbeddingModel embeddingModel() {
    return OpenAiEmbeddingModel.builder()
            .options(OpenAiEmbeddingOptions.builder().apiKey(this.openaiKey).build())
            .build();
}
```

## 限制 {#limitations}

::: info 注意
必须激活以下 Couchbase 服务：Data、Query、Index、Search。虽然 Data 和 Search 可能就足够了，但 Query 和 Index 对于支持完整的元数据过滤机制是必要的。
:::
