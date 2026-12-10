# Oracle Database 23ai - AI Vector Search

Oracle Database 23ai（23.4+）的 [AI Vector Search](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/overview-ai-vector-search.html) 功能作为 Spring AI `VectorStore` 提供，帮助您存储文档嵌入向量并执行相似性搜索。当然，所有其他功能也可用。

::: tip 提示
[本地运行 Oracle Database 23ai](#run-oracle-database-23ai-locally) 附录展示了如何使用轻量级 Docker 容器在本地启动数据库。
:::

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

首先将 Oracle Vector Store boot starter 依赖项添加到您的项目中：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-oracle</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-oracle'
}
```

如果您需要此向量存储为您初始化模式，则需要在适当的构造函数中传递 true 作为 `initializeSchema` 布尔参数，或在 `application.properties` 文件中设置 `...initialize-schema=true`。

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

要连接和配置 `OracleVectorStore`，您需要提供数据库的访问详情。
可以通过 Spring Boot 的 `application.yml` 提供简单配置

```
spring:
  datasource:
    url: jdbc:oracle:thin:@//localhost:1521/freepdb1
    username: mlops
    password: mlops
  ai:
	vectorstore:
	  oracle:
		index-type: IVF
		distance-type: COSINE
		dimensions: 1536
```

::: tip 提示
查看[配置参数](/spring/spring-ai/api/vectordbs/oracle#oracle-properties)列表了解默认值和配置选项。
:::

现在您可以在应用程序中自动装配 `OracleVectorStore` 并使用它：

```java
@Autowired VectorStore vectorStore;

// ...

List<Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to Oracle Vector Store
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 配置属性 {#oracle-properties}

您可以在 Spring Boot 配置中使用以下属性来自定义 `OracleVectorStore`。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.oracle.index-type` | 最近邻搜索索引类型。选项有 `NONE` - 精确最近邻搜索，`IVF` - 倒排平面文件索引。与 HNSW 相比，它具有更快的构建时间和更少的内存使用，但查询性能较低（在速度-召回率权衡方面）。`HNSW` - 创建多层图。与 IVF 相比，它具有较慢的构建时间和更多的内存使用，但具有更好的查询性能（在速度-召回率权衡方面）。 | NONE |
| `spring.ai.vectorstore.oracle.distance-type` | 搜索距离类型，包括 `COSINE`（默认）、`DOT`、`EUCLIDEAN`、`EUCLIDEAN_SQUARED` 和 `MANHATTAN`。<br><br>注意：如果向量已归一化，您可以使用 `DOT` 或 `COSINE` 获得最佳性能。 | COSINE |
| `spring.ai.vectorstore.oracle.forced-normalization` | 允许在插入和相似性搜索之前启用向量归一化（如果为 true）。<br><br>警告：将此设置为 true 是允许[搜索请求相似度阈值](/spring/spring-ai/api/vectordbs#api-overview)的要求。<br><br>注意：如果向量已归一化，您可以使用 `DOT` 或 `COSINE` 获得最佳性能。 | false |
| `spring.ai.vectorstore.oracle.dimensions` | 嵌入向量维度。如果未明确指定，OracleVectorStore 将允许最大值：65535。维度在表创建时设置到嵌入列。如果您更改维度，您也必须重新创建表。 | 65535 |
| `spring.ai.vectorstore.oracle.remove-existing-vector-store-table` | 在启动时删除现有表 | false |
| `spring.ai.vectorstore.oracle.initialize-schema` | 是否初始化所需的模式 | false |
| `spring.ai.vectorstore.oracle.search-accuracy` | 表示在存在索引时请求的准确度目标。默认禁用。您需要提供 [1,100] 范围内的整数来覆盖默认索引准确度（95）。使用较低的准确度提供近似相似性搜索，以速度换取准确度。 | -1 (`DEFAULT_SEARCH_ACCURACY`) |

## 元数据过滤 {#metadata-filtering}

您可以利用通用、可移植的[元数据过滤器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)与 `OracleVectorStore` 一起使用。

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
这些过滤器表达式被转换为等效的 `OracleVectorStore` 过滤器。
:::

## 手动配置 {#manual-configuration}

您可以手动配置 `OracleVectorStore`，而不是使用 Spring Boot 自动配置。
为此，您需要将 Oracle JDBC 驱动程序和 `JdbcTemplate` 自动配置依赖项添加到您的项目中：

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-jdbc</artifactId>
</dependency>

<dependency>
	<groupId>com.oracle.database.jdbc</groupId>
	<artifactId>ojdbc11</artifactId>
	<scope>runtime</scope>
</dependency>

<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-oracle-store</artifactId>
</dependency>
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

要在应用程序中配置 `OracleVectorStore`，您可以使用以下设置：

```java
@Bean
public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel) {
    return OracleVectorStore.builder(jdbcTemplate, embeddingModel)
        .tableName("my_vectors")
        .indexType(OracleVectorStoreIndexType.IVF)
        .distanceType(OracleVectorStoreDistanceType.COSINE)
        .dimensions(1536)
        .searchAccuracy(95)
        .initializeSchema(true)
        .build();
}
```

## 本地运行 Oracle Database 23ai {#run-oracle-database-23ai-locally}

```
docker run --rm --name oracle23ai -p 1521:1521 -e APP_USER=mlops -e APP_USER_PASSWORD=mlops -e ORACLE_PASSWORD=mlops gvenzl/oracle-free:23-slim
```

然后您可以使用以下方式连接到数据库：

```
sql mlops/mlops@localhost/freepdb1
```

## 访问原生客户端 {#accessing-the-native-client}

Oracle Vector Store 实现通过 `getNativeClient()` 方法提供对底层原生 Oracle 客户端（`OracleConnection`）的访问：

```java
OracleVectorStore vectorStore = context.getBean(OracleVectorStore.class);
Optional<OracleConnection> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    OracleConnection connection = nativeClient.get();
    // Use the native client for Oracle-specific operations
}
```

原生客户端使您可以访问可能未通过 `VectorStore` 接口公开的 Oracle 特定功能和操作。
