# Vector Databases {#vector-databases}

Vector 数据库是一种专门类型的数据库，在 AI 应用中发挥着重要作用。

在 vector 数据库中，查询与传统关系数据库不同。
它们不是执行精确匹配，而是执行相似性搜索。
当给定一个向量作为查询时，vector 数据库返回与查询向量"相似"的向量。
关于如何在高层次上计算这种相似性的更多详细信息，请参阅[向量相似性](/spring/spring-ai/api/vectordbs/understand-vectordbs#vectordbs-similarity)。

Vector 数据库用于将您的数据与 AI 模型集成。
使用它们的第一步是将数据加载到 vector 数据库中。
然后，当用户查询要发送到 AI 模型时，首先检索一组相似的文档。
这些文档然后作为用户问题的上下文，与用户的查询一起发送到 AI 模型。
这种技术称为[检索增强生成 (RAG)](/spring/spring-ai/concepts#concept-rag)。

以下部分描述了用于使用多个 vector 数据库实现的 Spring AI 接口和一些高级示例用法。

最后一部分旨在揭开 vector 数据库中相似性搜索底层方法的神秘面纱。

## API 概述 {#api-overview}

本节作为 Spring AI 框架内 `VectorStore` 接口及其相关类的指南。

Spring AI 通过 `VectorStore` 接口及其只读对应接口 `VectorStoreRetriever` 提供了与 vector 数据库交互的抽象 API。

### VectorStoreRetriever 接口 {#vectorstoreretriever-interface}

Spring AI 提供了一个名为 `VectorStoreRetriever` 的只读接口，仅暴露文档检索功能：

```java
@FunctionalInterface
public interface VectorStoreRetriever {

    List<Document> similaritySearch(SearchRequest request);

    default List<Document> similaritySearch(String query) {
        return this.similaritySearch(SearchRequest.builder().query(query).build());
    }

    default List<Document> similaritySearch(float[] queryEmbedding, SearchRequest request) { ... }
}
```

此函数式接口专为只需要从 vector store 检索文档而无需执行任何变更操作的用例设计。它通过仅暴露文档检索所需的功能来遵循最小权限原则。

### VectorStore 接口 {#vectorstore-interface}

`VectorStore` 接口扩展了 `VectorStoreRetriever` 并添加了变更功能：

```java
public interface VectorStore extends DocumentWriter, VectorStoreRetriever {

    default String getName() {
		return this.getClass().getSimpleName();
	}

    void add(List<Document> documents);

    default void upsert(List<EmbeddedDocument> entries) { ... }

    void delete(List<String> idList);

    void delete(Filter.Expression filterExpression);

    default void delete(String filterExpression) { ... }

    default <T> Optional<T> getNativeClient() {
		return Optional.empty();
	}
}
```

`VectorStore` 接口结合了读写操作，允许您在 vector 数据库中添加、删除和搜索文档。
虽然 `add` 为您计算 embeddings，但 `upsert` 写入您自己提供的 embeddings；参见[写入用户提供的 Embeddings](#writing-precomputed-embeddings)。

### SearchRequest Builder {#searchrequest-builder}

```java
public class SearchRequest {

	public static final double SIMILARITY_THRESHOLD_ACCEPT_ALL = 0.0;

	public static final int DEFAULT_TOP_K = 4;

	private String query = "";

	private int topK = DEFAULT_TOP_K;

	private double similarityThreshold = SIMILARITY_THRESHOLD_ACCEPT_ALL;

	@Nullable
	private Filter.Expression filterExpression;

    public static Builder from(SearchRequest originalSearchRequest) {
		return builder().query(originalSearchRequest.getQuery())
			.topK(originalSearchRequest.getTopK())
			.similarityThreshold(originalSearchRequest.getSimilarityThreshold())
			.filterExpression(originalSearchRequest.getFilterExpression());
	}

	public static class Builder {

		private final SearchRequest searchRequest = new SearchRequest();

		public Builder query(String query) {
			Assert.notNull(query, "Query can not be null.");
			this.searchRequest.query = query;
			return this;
		}

		public Builder topK(int topK) {
			Assert.isTrue(topK >= 0, "TopK should be positive.");
			this.searchRequest.topK = topK;
			return this;
		}

		public Builder similarityThreshold(double threshold) {
			Assert.isTrue(threshold >= 0 && threshold <= 1, "Similarity threshold must be in [0,1] range.");
			this.searchRequest.similarityThreshold = threshold;
			return this;
		}

		public Builder similarityThresholdAll() {
			this.searchRequest.similarityThreshold = 0.0;
			return this;
		}

		public Builder filterExpression(@Nullable Filter.Expression expression) {
			this.searchRequest.filterExpression = expression;
			return this;
		}

		public Builder filterExpression(@Nullable String textExpression) {
			this.searchRequest.filterExpression = (textExpression != null)
					? new FilterExpressionTextParser().parse(textExpression) : null;
			return this;
		}

		public SearchRequest build() {
			return this.searchRequest;
		}

	}

	public String getQuery() {...}
	public int getTopK() {...}
	public double getSimilarityThreshold() {...}
	public Filter.Expression getFilterExpression() {...}
}
```

要将数据插入 vector 数据库，请将其封装在 `Document` 对象中。
`Document` 类封装来自数据源（如 PDF 或 Word 文档）的内容，包括表示为字符串的文本。
它还包含键值对形式的元数据，包括文件名等详细信息。

插入 vector 数据库时，使用 embedding 模型将文本内容转换为数值数组或 `float[]`，称为向量 embeddings。Embedding 模型，如 [Word2Vec](https://en.wikipedia.org/wiki/Word2vec)、[GLoVE](<https://en.wikipedia.org/wiki/GloVe_(machine_learning)>) 和 [BERT](<https://en.wikipedia.org/wiki/BERT_(language_model)>)，或 OpenAI 的 `text-embedding-ada-002`，用于将单词、句子或段落转换为这些向量 embeddings。

Vector 数据库的作用是存储和促进这些 embeddings 的相似性搜索。它本身不生成 embeddings。要创建向量 embeddings，应使用 `EmbeddingModel`。

接口中的 `similaritySearch` 方法允许检索与给定查询字符串相似的文档。可以使用以下参数微调这些方法：

- `k`：指定要返回的相似文档最大数量的整数。这通常称为"top K"搜索，或"K 最近邻"(KNN)。
- `threshold`：范围从 0 到 1 的双精度值，值越接近 1 表示相似度越高。默认情况下，如果您设置 0.75 的阈值，例如，只返回相似度高于此值的文档。
- `Filter.Expression`：用于传递流畅 DSL（领域特定语言）表达式的类，其功能类似于 SQL 中的"where"子句，但它仅适用于 `Document` 的元数据键值对。
- `filterExpression`：基于 ANTLR4 的外部 DSL，接受过滤表达式作为字符串。例如，对于 country、year 和 `isActive` 等元数据键，您可以使用如下表达式：`country == 'UK' && year >= 2020 && isActive == true。`

在[元数据过滤器](#metadata-filters)部分找到有关 `Filter.Expression` 的更多信息。

## Schema 初始化 {#schema-initialization}

某些 vector stores 需要在使用前初始化其后端 schema。
默认情况下不会为您初始化。
您必须选择加入，方法是为适当的构造函数参数传递 `boolean`，或者如果使用 Spring Boot，在 `application.properties` 或 `application.yml` 中将适当的 `initialize-schema` 属性设置为 `true`。
查看您正在使用的 vector store 的文档以获取特定的属性名称。

## 批处理策略 {#batching-strategy}

使用 vector stores 时，通常需要嵌入大量文档。
虽然一次调用嵌入所有文档看起来很简单，但这种方法可能会导致问题。
Embedding 模型将文本作为 tokens 处理，并有最大 token 限制，通常称为上下文窗口大小。
此限制限制了单个 embedding 请求中可以处理的文本量。
尝试在一次调用中嵌入太多 tokens 可能会导致错误或截断的 embeddings。

为了解决这个 token 限制，Spring AI 实现了批处理策略。
这种方法将大量文档分解为较小的批次，以适应 embedding 模型的最大上下文窗口。
批处理不仅解决了 token 限制问题，还可以提高性能并更有效地使用 API 速率限制。

Spring AI 通过 `BatchingStrategy` 接口提供此功能，该接口允许根据文档的 token 计数在子批次中处理文档。

核心 `BatchingStrategy` 接口定义如下：

```java
public interface BatchingStrategy {
    List<List<Document>> batch(List<Document> documents);
}
```

此接口定义了一个方法 `batch`，它接受文档列表并返回文档批次列表。

### 默认实现 {#default-implementation}

Spring AI 提供了一个名为 `TokenCountBatchingStrategy` 的默认实现。
此策略根据文档的 token 计数对文档进行批处理，确保每个批次不超过计算的最大输入 token 数。

`TokenCountBatchingStrategy` 的关键特性：

1. 使用 [OpenAI 的最大输入 token 数](https://platform.openai.com/docs/guides/embeddings/embedding-models) (8191) 作为默认上限。
2. 包含保留百分比（默认 10%）以提供潜在开销的缓冲。
3. 计算实际最大输入 token 数为：`actualMaxInputTokenCount = originalMaxInputTokenCount * (1 - RESERVE_PERCENTAGE)`

该策略估计每个文档的 token 数，将它们分组为不超过最大输入 token 数的批次，如果单个文档超过此限制则抛出异常。

您还可以自定义 `TokenCountBatchingStrategy` 以更好地满足您的特定要求。这可以通过在 Spring Boot `@Configuration` 类中创建具有自定义参数的新实例来完成。

以下是如何创建自定义 `TokenCountBatchingStrategy` bean 的示例：

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customTokenCountBatchingStrategy() {
        return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,  // 指定编码类型
            8000,                      // 设置最大输入 token 数
            0.1                        // 设置保留百分比
        );
    }
}
```

在此配置中：

1. `EncodingType.CL100K_BASE`：指定用于分词的编码类型。此编码类型由 `JTokkitTokenCountEstimator` 使用，以准确估计 token 数。
2. `8000`：设置最大输入 token 数。此值应小于或等于您的 embedding 模型的最大上下文窗口大小。
3. `0.1`：设置保留百分比。从最大输入 token 数中保留的 token 百分比。这为处理期间潜在的 token 数增加创建缓冲。

默认情况下，此构造函数使用 `Document.DEFAULT_CONTENT_FORMATTER` 进行内容格式化，使用 `MetadataMode.NONE` 进行元数据处理。如果需要自定义这些参数，可以使用带有附加参数的完整构造函数。

一旦定义，此自定义 `TokenCountBatchingStrategy` bean 将自动被应用程序中的 `EmbeddingModel` 实现使用，替换默认策略。

`TokenCountBatchingStrategy` 在内部使用 `TokenCountEstimator`（具体是 `JTokkitTokenCountEstimator`）来计算 token 数以进行高效批处理。这确保了基于指定编码类型的准确 token 估计。

此外，`TokenCountBatchingStrategy` 通过允许您传入自己的 `TokenCountEstimator` 接口实现提供了灵活性。此功能使您能够使用针对特定需求定制的自定义 token 计数策略。例如：

```java
TokenCountEstimator customEstimator = new YourCustomTokenCountEstimator();
TokenCountBatchingStrategy strategy = new TokenCountBatchingStrategy(
		this.customEstimator,
    8000,  // maxInputTokenCount
    0.1,   // reservePercentage
    Document.DEFAULT_CONTENT_FORMATTER,
    MetadataMode.NONE
);
```

### 使用自动截断 {#working-with-auto-truncation}

某些 embedding 模型，如 Vertex AI text embedding，支持 `auto_truncate` 功能。启用时，模型会静默截断超过最大大小的文本输入并继续处理；禁用时，对于太大的输入会抛出显式错误。

当将自动截断与批处理策略一起使用时，您必须将批处理策略配置为比模型实际最大值高得多的输入 token 数。这可以防止批处理策略为大型文档引发异常，允许 embedding 模型在内部处理截断。

#### 自动截断的配置 {#configuration-for-auto-truncation}

启用自动截断时，将批处理策略的最大输入 token 数设置为远高于模型的实际限制。这可以防止批处理策略为大型文档引发异常，允许 embedding 模型在内部处理截断。

以下是使用带有自动截断和自定义 `BatchingStrategy` 的 Vertex AI 然后在 PgVectorStore 中使用它们的示例配置：

```java
@Configuration
public class AutoTruncationEmbeddingConfig {

    @Bean
    public VertexAiTextEmbeddingModel vertexAiEmbeddingModel(
            VertexAiEmbeddingConnectionDetails connectionDetails) {

        VertexAiTextEmbeddingOptions options = VertexAiTextEmbeddingOptions.builder()
                .model(VertexAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
                .autoTruncate(true)  // 启用自动截断
                .build();

        return new VertexAiTextEmbeddingModel(connectionDetails, options);
    }

    @Bean
    public BatchingStrategy batchingStrategy() {
        // 仅当在 embedding 模型中启用了自动截断时才使用高 token 限制。
        // 设置比模型实际支持的高得多的 token 数
        // （例如，当 Vertex AI 仅支持最多 20,000 时设置 132,900）
        return new TokenCountBatchingStrategy(
                EncodingType.CL100K_BASE,
                132900,  // 人为提高的限制
                0.1      // 10% 保留
        );
    }

    @Bean
    public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel, BatchingStrategy batchingStrategy) {
        return PgVectorStore.builder(jdbcTemplate, embeddingModel)
            // 此处省略其他属性
            .build();
    }
}
```

在此配置中：

1. embedding 模型启用了自动截断，允许它优雅地处理超大输入。
2. 批处理策略使用人为提高的 token 限制（132,900），远大于实际模型限制（20,000）。
3. vector store 使用配置的 embedding 模型和自定义 `BatchingStrategy` bean。

#### 为什么这样有效 {#why-this-works}

这种方法之所以有效是因为：

1. `TokenCountBatchingStrategy` 检查是否有任何单个文档超过配置的最大值，如果超过则抛出 `IllegalArgumentException`。
2. 通过在批处理策略中设置非常高的限制，我们确保此检查永远不会失败。
3. 超过模型限制的文档或批次会被 embedding 模型的自动截断功能静默截断和处理。

#### 最佳实践 {#best-practices}

使用自动截断时：

- 将批处理策略的最大输入 token 数设置为至少比模型实际限制大 5-10 倍，以避免批处理策略过早抛出异常。
- 监控日志中来自 embedding 模型的截断警告（注意：并非所有模型都会记录截断事件）。
- 考虑静默截断对 embedding 质量的影响。
- 使用样本文档进行测试，以确保截断后的 embeddings 仍然满足您的要求。
- 为未来的维护者记录此配置，因为它是非标准的。

::: danger 警告
虽然自动截断可以防止错误，但它可能导致不完整的 embeddings。长文档末尾的重要信息可能会丢失。如果您的应用程序需要嵌入所有内容，请在嵌入之前将文档分割成较小的块。
:::

#### Spring Boot 自动配置 {#spring-boot-auto-configuration}

如果您使用 Spring Boot 自动配置，则必须提供自定义 `BatchingStrategy` bean 来覆盖 Spring AI 附带的默认 bean：

```java
@Bean
public BatchingStrategy customBatchingStrategy() {
    // 此 bean 将覆盖默认的 BatchingStrategy
    return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,
            132900,  // 远高于模型实际限制
            0.1
    );
}
```

应用程序上下文中存在此 bean 将自动替换所有 vector stores 使用的默认批处理策略。

### 自定义实现 {#custom-implementation}

虽然 `TokenCountBatchingStrategy` 提供了健壮的默认实现，但您可以自定义批处理策略以满足您的特定需求。
这可以通过 Spring Boot 的自动配置完成。

要自定义批处理策略，请在 Spring Boot 应用程序中定义一个 `BatchingStrategy` bean：

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customBatchingStrategy() {
        return new CustomBatchingStrategy();
    }
}
```

此自定义 `BatchingStrategy` 将自动被应用程序中的 `EmbeddingModel` 实现使用。

::: info 注意
Spring AI 支持的 Vector stores 配置为使用默认的 `TokenCountBatchingStrategy`。
:::

## VectorStore 实现 {#vectorstore-implementations}

以下是 `VectorStore` 接口的可用实现：

- [Azure Vector Search](/spring/spring-ai/api/vectordbs/azure) - [Azure](https://learn.microsoft.com/en-us/azure/search/vector-search-overview) vector store。
- [Apache Cassandra](/spring/spring-ai/api/vectordbs/apache-cassandra) - [Apache Cassandra](https://cassandra.apache.org/doc/latest/cassandra/vector-search/overview.html) vector store。
- [Chroma Vector Store](/spring/spring-ai/api/vectordbs/chroma) - [Chroma](https://www.trychroma.com/) vector store。
- [Elasticsearch Vector Store](/spring/spring-ai/api/vectordbs/elasticsearch) - [Elasticsearch](https://www.elastic.co/) vector store。
- [GemFire Vector Store](/spring/spring-ai/api/vectordbs/gemfire) - [GemFire](https://tanzu.vmware.com/content/blog/vmware-gemfire-vector-database-extension) vector store。
- [MariaDB Vector Store](/spring/spring-ai/api/vectordbs/mariadb) - [MariaDB](https://mariadb.com/) vector store。
- [Milvus Vector Store](/spring/spring-ai/api/vectordbs/milvus) - [Milvus](https://milvus.io/) vector store。
- [MongoDB Atlas Vector Store](/spring/spring-ai/api/vectordbs/mongodb) - [MongoDB Atlas](https://www.mongodb.com/atlas/database) vector store。
- [Neo4j Vector Store](/spring/spring-ai/api/vectordbs/neo4j) - [Neo4j](https://neo4j.com/) vector store。
- [OpenSearch Vector Store](/spring/spring-ai/api/vectordbs/opensearch) - [OpenSearch](https://opensearch.org/platform/search/vector-database.html) vector store。
- [Oracle Vector Store](/spring/spring-ai/api/vectordbs/oracle) - [Oracle Database](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/overview-ai-vector-search.html) vector store。
- [PgVector Store](/spring/spring-ai/api/vectordbs/pgvector) - [PostgreSQL/PGVector](https://github.com/pgvector/pgvector) vector store。
- [Pinecone Vector Store](/spring/spring-ai/api/vectordbs/pinecone) - [Pinecone](https://www.pinecone.io/) vector store。
- [Qdrant Vector Store](/spring/spring-ai/api/vectordbs/qdrant) - [Qdrant](https://www.qdrant.tech/) vector store。
- [Redis Vector Store](/spring/spring-ai/api/vectordbs/redis) - [Redis](https://redis.io/) vector store。
- [Typesense Vector Store](/spring/spring-ai/api/vectordbs/typesense) - [Typesense](https://typesense.org/docs/0.24.0/api/vector-search.html) vector store。
- [Weaviate Vector Store](/spring/spring-ai/api/vectordbs/weaviate) - [Weaviate](https://weaviate.io/) vector store。
- [S3 Vector Store](/spring/spring-ai/api/vectordbs/s3-vector-store) - [AWS S3](https://aws.amazon.com/s3/features/vectors/) vector store。
- [SimpleVectorStore](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-vector-store/src/main/java/org/springframework/ai/vectorstore/SimpleVectorStore.java) - vector 存储的简单实现，仅适用于测试目的。

::: info 注意
Azure Cosmos DB vector store 支持作为由 Azure Cosmos DB 团队维护的外部模块提供。
参见 <https://azurecosmosdb.github.io/spring-ai/docs/index.html> 了解更多信息。
:::

::: warning 警告
`SimpleVectorStore` 实现不适用于生产环境，仅应用于测试或演示目的。
:::

未来版本可能会支持更多实现。

如果您有需要 Spring AI 支持的 vector 数据库，请在 GitHub 上提交 issue，或者更好的是，提交带有实现的 pull request。

有关每个 `VectorStore` 实现的信息可以在本章的子节中找到。

## 示例用法 {#example-usage}

要计算 vector 数据库的 embeddings，您需要选择与正在使用的更高级别 AI 模型匹配的 embedding 模型。

例如，使用 OpenAI 的 ChatGPT，我们使用 `OpenAiEmbeddingModel` 和名为 `text-embedding-ada-002` 的模型。

Spring Boot starter 对 OpenAI 的自动配置使 `EmbeddingModel` 的实现在 Spring 应用程序上下文中可用于依赖注入。

### 写入 Vector Store {#writing-to-a-vector-store}

将数据加载到 vector store 的一般用法是您在批处理作业中执行的操作，首先将数据加载到 Spring AI 的 `Document` 类中，然后在 `VectorStore` 接口上调用 `add` 方法。

给定一个表示要加载到 vector 数据库的 JSON 文件数据的源文件的 `String` 引用，我们使用 Spring AI 的 `JsonReader` 加载 JSON 中的特定字段，将它们分割成小块，然后将这些小块传递给 vector store 实现。
`VectorStore` 实现计算 embeddings 并将 JSON 和 embedding 存储在 vector 数据库中：

```java
@Autowired
VectorStore vectorStore;

void load(String sourceFile) {
    JsonReader jsonReader = new JsonReader(new FileSystemResource(sourceFile),
            "price", "name", "shortDescription", "description", "tags");
    List<Document> documents = jsonReader.get();
    this.vectorStore.add(documents);
}
```

`add` 为您计算 embeddings。
如果您已经有向量，请使用 `upsert` 原样写入它们；参见[写入用户提供的 Embeddings](#writing-precomputed-embeddings)。

### 写入用户提供的 Embeddings {#writing-precomputed-embeddings}

`add` 使用 store 的 embedding 模型为每个文档在 store 内部计算 embedding。
有时您已经有向量并希望写入它们而无需再次嵌入：提供者的批处理 API 以半价在夜间计算了它们，另一个团队拥有 embedding 管道，或者您正在从一个同时导出文本和向量的系统迁移。
对于这些情况，`VectorStore` 接口提供了 `upsert`，它接受在 `EmbeddedDocument` 中配对的文档及其向量，并且永远不会自己嵌入任何内容：

```java
public record EmbeddedDocument(Document document, float[] embedding) {
}
```

正如名称所说，`upsert` 按 id 替换：再次写入相同的 id 会覆盖现有行而不是添加重复项。
这使得使用稳定 id 的重新运行是安全的，这对于可能在失败后重试的摄取作业很有用。

```java
@Autowired
VectorStore vectorStore;

// 您在其他地方计算的向量
float[] embedding = ...;
Document document = new Document("8f14e45f-ceea-467a-9a3e-5b1c2d6f7a90", "some text",
        Map.of("source", "manual"));

this.vectorStore.upsert(List.of(new EmbeddedDocument(document, embedding)));
```

::: info 注意
某些 stores 对文档 id 有约束。
Qdrant 需要 UUID，而 `PgVectorStore` 将 id 存储在 UUID 列中，除非您配置 `idType`，因此任意字符串在这些上会失败。
从您自己的键派生 UUID，例如 `UUID.nameUUIDFromBytes(key.getBytes(UTF_8))`，使 id 在运行之间保持稳定，这就是使重新运行替换行而不是添加第二行的原因。
:::

要通过 `upsert` 写入纯文本，首先嵌入它并传递结果：

```java
@Autowired
EmbeddingModel embeddingModel;

float[] vector = this.embeddingModel.embed(document);
this.vectorStore.upsert(List.of(new EmbeddedDocument(document, vector)));
```

`upsert` 是每个 store 的可选功能：默认实现抛出 `UnsupportedOperationException`，因此 store 仅在实现后才支持它。
它在 pgvector、Redis、Elasticsearch、Qdrant、OpenSearch、Chroma、MariaDB、MongoDB Atlas、Typesense、Neo4j 和 Couchbase 上可用，更多 stores 将陆续支持。
扩展 `AbstractObservationVectorStore` 的自定义 store 通过实现 `doUpsert` 并覆盖 `supportsUpsert()` 以返回 `true` 来选择加入；对于使用查询 embedding 的搜索，配对的是 `doSimilaritySearch(float[], SearchRequest)` 和 `supportsQueryEmbeddingSearch()`。
`EmbeddedDocument` 拒绝空的或包含 `NaN` 或无穷大的向量，当向量来自您无法控制的管道时值得注意：否则 `NaN` 会破坏距离计算而不是失败。
某些 stores 为余弦相似性规范化向量，Redis 和 Qdrant 在其中，因此 store 保存的可能与您写入的长度不同，但指向相同的方向。
搜索不受影响，但不要依赖从 store 的原生客户端读回确切的原始向量。
当 store 知道其索引维度时，它在写入任何内容之前针对它检查批次中的每个向量，因此错误大小的向量会快速失败，无法部分写入。
Store 从您配置的 `dimensions` 值计算出该维度，或者从现有的索引、表或集合中读取它。
它仅在必须自己创建索引时才向 embedding 模型询问宽度，永远不会检查向量与已存在索引的匹配，因为模型的宽度与现有索引的宽度无关。
因此，仅 upsert 到现有索引或配置 `dimensions` 的应用程序永远不会联系 embedding 模型，也不需要能够访问它。
当无法确定维度时，例如因为现在无法读取索引，检查留给数据库，它会用自己的错误拒绝向量。
Store 在下一次调用时再次尝试读取维度。
声明为普通 `vector` 而没有大小的 pgvector 列接受任何宽度，因此那里也不检查任何内容。
Redis 无法将检查留给数据库：它存储错误大小的向量而不报错，永远找不到它，因此 `RedisVectorStore` 拒绝写入。
一旦知道维度，store 就会记住它，因此在使用不同宽度重新创建索引后创建新的 store 实例。

因为向量来自 store 外部，所以将它们与索引对齐是您要正确处理的。
三件事必须一致，只有第一件为您检查：

- **宽度**：您的 embedding 模型决定宽度，索引必须使用相同的宽度创建，例如在 store 构建器上的 `dimensions(1024)` 或其映射表示 1024 的预创建索引。
  不匹配在第一次写入时失败。
- **向量空间**：没有任何东西记录哪个模型产生了一行，因此由一个模型写入并使用来自不同 embedding 空间的模型搜索的向量返回看似合理但毫无意义的结果，任何地方都没有错误。
  将模型名称和版本写入元数据不花费任何成本，并告诉后来的读者一行实际包含什么。
- **查询端**：带有查询文本的 `similaritySearch` 使用 store 自己的 `EmbeddingModel` 嵌入查询，因此该模型必须产生与您 upsert 的向量相同空间和相同宽度的向量。
  要将 store 的模型排除在外，请使用相同的模型自己嵌入查询并使用向量搜索；参见[使用用户提供的查询 Embedding 搜索](#searching-with-precomputed-embeddings)。

### 索引非文本或超大内容 {#indexing-non-text-or-oversized-content}

对于文本，store 将文档及其向量一起保存在一行中：搜索在向量上匹配并返回文本。
多模态模型打破了这一假设。它为图像、视频片段或音频剪辑提供可搜索的向量，但内容本身存在于 S3、CDN 或数据库中，并且没有文本可以放入行中。
这同样适用于对于行来说太大的文本，例如其块已被索引的完整文章。

然后该行保留除内容之外的所有内容：id、元数据、向量以及指向内容所在位置的指针。
指针放在 `DocumentMetadata.CONTENT_REF` 下的元数据中，store 永远不会解释它：它是只有您的应用程序解析的 S3 URI、CDN URL 或数据库键。
此类行使用 `upsert` 写入，因为您自己从多模态模型提供向量：

```java
byte[] frame = ...;                                 // 图像/视频/音频字节
float[] embedding = multimodalModel.embed(frame);   // 您的多模态模型

String key = "video-42/frame-4711";

Document reference = Document.builder()
    // 稳定且 UUID 形状，因此重新运行会替换此行
    .id(UUID.nameUUIDFromBytes(key.getBytes(UTF_8)).toString())
    .text("")                                       // 空：内容存在于其他地方
    .metadata(DocumentMetadata.CONTENT_REF.value(), "s3://media/video-42.mp4#t=4711")
    .metadata("camera", "north-gate")               // 仍然像任何行一样可过滤
    .build();

this.vectorStore.upsert(List.of(new EmbeddedDocument(reference, embedding)));
```

::: info 注意
空文本是使文档有效的；它不是内容。携带 `CONTENT_REF` 的文档是引用行，即使 `isText()` 报告 true。`upsert` 因此需要文本：没有 store 可以持久化不携带任何内容的行，因此媒体文档被拒绝而不是半写入。
:::

指针是普通的元数据条目。
框架中没有任何东西读取或验证它，因此保持它非空取决于您。
仍然有自己真实文本的行可以用 `add` 写入，这就是摘要或块如何保留指向完整文章的指针：

```java
Document chunk = Document.builder()
    .text(chunkText)                                                  // 真实文本，所以 add 可以嵌入它
    .metadata(DocumentMetadata.CONTENT_REF.value(), "articles/1042")  // 完整文章所在的位置
    .build();

this.vectorStore.add(List.of(chunk));
```

只有文本为空的行必须通过 `upsert`，因为 `add` 嵌入文本，而那里没有任何内容可嵌入。

搜索不变。`similaritySearch` 在向量上匹配并像往常一样返回 `Document`，对于这些行，调用者跟随指针：

```java
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder()
    .query("a truck at the north gate after dark")   // 由相同的多模态模型嵌入
    .filterExpression("camera == 'north-gate'")
    .build());

for (Document doc : results) {
    String ref = (String) doc.getMetadata().get(DocumentMetadata.CONTENT_REF.value());
    byte[] frame = mediaStorage.fetch(ref);           // S3、CDN，无论指针指向哪里
}
```

::: warning 警告
这里有两个模型在起作用，它们必须产生相同空间和相同宽度的向量：您嵌入内容的模型，以及 store 自己的 `EmbeddingModel`，它在 `similaritySearch` 内部嵌入查询。
Spring AI 的 `VertexAiMultimodalEmbeddingModel` 将文本和图像放在一个 1408 维空间中，但它实现 `DocumentEmbeddingModel` 而不是 `EmbeddingModel`，因此在两边使用它意味着为 store 包装它。
改为连接普通文本模型，您的查询完全落在其他地方：如果宽度不同则出错，如果它们碰巧匹配则静默地产生无意义的结果。
:::

::: info 注意
Redis 仅返回构建 store 时声明的元数据字段，因此必须声明 `content_ref` 以使指针在读取后存活：`.metadataFields(MetadataField.tag(DocumentMetadata.CONTENT_REF.value()))`。
对于您过滤的任何字段也是如此，如上面的 `camera`。
向已有索引的 store 添加字段意味着重新创建索引。
:::

### 从 Vector Store 读取 {#reading-from-a-vector-store}

稍后，当用户问题传递给 AI 模型时，会进行相似性搜索以检索相似的文档，然后将这些文档作为用户问题的上下文"填充"到 prompt 中。

对于只读操作，您可以使用 `VectorStore` 接口或更专注的 `VectorStoreRetriever` 接口：

```java
@Autowired
VectorStoreRetriever retriever; // 也可以在这里使用 VectorStore

String question = "<question from user>";
List<Document> similarDocuments = retriever.similaritySearch(question);

// 或使用更具体的搜索参数
SearchRequest request = SearchRequest.builder()
    .query(question)
    .topK(5)                       // 返回前 5 个结果
    .similarityThreshold(0.7)      // 仅返回相似度分数 >= 0.7 的结果
    .build();

List<Document> filteredDocuments = retriever.similaritySearch(request);
```

可以将其他选项传递给 `similaritySearch` 方法，以定义要检索的文档数量和相似性搜索的阈值。

### 使用用户提供的查询 Embedding 搜索 {#searching-with-precomputed-embeddings}

使用文本搜索会使用 store 自己的 `EmbeddingModel` 嵌入查询。
如果您的应用程序自己计算其 embeddings，例如因为向量是用 `upsert` 写入的，它可以以相同的方式嵌入查询并使用向量搜索：

```java
float[] queryEmbedding = myEmbeddingPipeline.embed(question);

SearchRequest request = SearchRequest.builder()
    .topK(5)
    .similarityThreshold(0.7)
    .filterExpression("tenant == 'acme'")
    .build();

List<Document> documents = retriever.similaritySearch(queryEmbedding, request);
```

请求提供除查询之外的所有内容：`topK`、相似度阈值和过滤表达式。
其查询文本（如果设置）将被忽略。
Store 的 `EmbeddingModel` 永远不会被使用，因此使用 `upsert` 写入并以这种方式搜索的应用程序不需要能够访问它。

查询 embedding 必须来自与其比较的向量处于相同 embedding 空间的兼容编码器。
这通常是相同的模型，但某些提供者期望文档和查询使用不同的设置，例如每个都有单独的输入类型，因此请使用用于查询的设置。
来自不同 embedding 空间的查询向量在其宽度碰巧匹配时不会被拒绝；搜索只是返回看起来合理但毫无意义的结果。
为您检查的是：向量不能为空或包含 `NaN` 或无穷大，当 store 知道时其宽度必须与 store 的维度匹配。

使用查询 embedding 搜索是每个 store 的可选功能，就像 `upsert` 一样：默认实现抛出 `UnsupportedOperationException`。
它在 pgvector、Redis、Elasticsearch、Qdrant、OpenSearch、Chroma、MariaDB、MongoDB Atlas、Typesense、Neo4j 和 Couchbase 上可用。

### 读写操作分离 {#separation-of-read-and-write-operations}

使用单独的接口允许您清楚地定义哪些组件需要写入访问权限，哪些只需要读取访问权限：

```java
// 需要完全访问权限的服务中的写入操作
@Service
class DocumentIndexer {
    private final VectorStore vectorStore;

    DocumentIndexer(VectorStore vectorStore) {
        this.vectorStore = vectorStore;
    }

    public void indexDocuments(List<Document> documents) {
        vectorStore.add(documents);
    }
}

// 只需要检索的服务中的只读操作
@Service
class DocumentRetriever {
    private final VectorStoreRetriever retriever;

    DocumentRetriever(VectorStoreRetriever retriever) {
        this.retriever = retriever;
    }

    public List<Document> findSimilar(String query) {
        return retriever.similaritySearch(query);
    }
}
```

这种关注点分离有助于创建更可维护和安全的应用程序，通过仅将变更操作的访问权限限制给真正需要它们的组件。

## 使用 VectorStoreRetriever 的检索操作 {#retrieval-operations-with-vectorstoreretriever}

`VectorStoreRetriever` 接口提供 vector store 的只读视图，仅暴露相似性搜索功能。这遵循最小权限原则，在 RAG（检索增强生成）应用中特别有用，您只需要检索文档而无需修改底层数据。

### 使用 VectorStoreRetriever 的好处 {#benefits-of-using-vectorstoreretriever}

1. **关注点分离**：清楚地将读取操作与写入操作分开。
2. **接口隔离**：只需要检索功能的客户端不会暴露于变更方法。
3. **函数式接口**：可以使用 lambda 表达式或方法引用实现简单用例。
4. **减少依赖**：只需要执行搜索的组件不需要依赖完整的 `VectorStore` 接口。

### 示例用法 {#example-usage-2}

当您只需要执行相似性搜索时，可以直接使用 `VectorStoreRetriever`：

```java
@Service
public class DocumentRetrievalService {

    private final VectorStoreRetriever retriever;

    public DocumentRetrievalService(VectorStoreRetriever retriever) {
        this.retriever = retriever;
    }

    public List<Document> findSimilarDocuments(String query) {
        return retriever.similaritySearch(query);
    }

    public List<Document> findSimilarDocumentsWithFilters(String query, String country) {
        SearchRequest request = SearchRequest.builder()
            .query(query)
            .topK(5)
            .filterExpression("country == '" + country + "'")
            .build();

        return retriever.similaritySearch(request);
    }
}
```

在此示例中，服务仅依赖于 `VectorStoreRetriever` 接口，明确表明它只执行检索操作，不修改 vector store。

### 与 RAG 应用集成 {#integration-with-rag-applications}

`VectorStoreRetriever` 接口在 RAG 应用中特别有用，您需要检索相关文档以为 AI 模型提供上下文：

```java
@Service
public class RagService {

    private final VectorStoreRetriever retriever;
    private final ChatModel chatModel;

    public RagService(VectorStoreRetriever retriever, ChatModel chatModel) {
        this.retriever = retriever;
        this.chatModel = chatModel;
    }

    public String generateResponse(String userQuery) {
        // 检索相关文档
        List<Document> relevantDocs = retriever.similaritySearch(userQuery);

        // 从文档中提取内容用作上下文
        String context = relevantDocs.stream()
            .map(Document::getContent)
            .collect(Collectors.joining("\n\n"));

        // 使用检索的上下文生成响应
        String prompt = "Context information:\n" + context + "\n\nUser query: " + userQuery;
        return chatModel.generate(prompt);
    }
}
```

这种模式允许在 RAG 应用中清晰地分离检索组件和生成组件。

## 元数据过滤器 {#metadata-filters}

本节描述可以用于查询结果的各种过滤器。

### Filter String {#filter-string}

您可以将类似 SQL 的过滤表达式作为 `String` 传递给 `similaritySearch` 重载之一。

考虑以下示例：

- `"country == 'BG'"`
- `"genre == 'drama' && year >= 2020"`
- `"genre in ['comedy', 'documentary', 'drama']"`

### Filter.Expression {#filter-expression}

您可以使用暴露流畅 API 的 `FilterExpressionBuilder` 创建 `Filter.Expression` 实例。
一个简单的示例如下：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();
Expression expression = this.b.eq("country", "BG").build();
```

您可以使用以下运算符构建复杂的表达式：

```text
EQUALS: '=='
MINUS : '-'
PLUS: '+'
GT: '>'
GE: '>='
LT: '<'
LE: '<='
NE: '!='
```

您可以使用以下运算符组合表达式：

```text
AND: 'AND' | 'and' | '&&';
OR: 'OR' | 'or' | '||';
```

考虑以下示例：

```java
Expression exp = b.and(b.eq("genre", "drama"), b.gte("year", 2020)).build();
```

您还可以使用以下运算符：

```text
IN: 'IN' | 'in';
NIN: 'NIN' | 'nin';
NOT: 'NOT' | 'not';
```

考虑以下示例：

```java
Expression exp = b.and(b.in("genre", "drama", "documentary"), b.not(b.lt("year", 2020))).build();
```

您还可以使用以下运算符：

```text
IS: 'IS' | 'is';
NULL: 'NULL' | 'null';
NOT NULL: 'NOT NULL' | 'not null';
```

考虑以下示例：

```java
Expression exp = b.and(b.isNull("year")).build();
Expression exp = b.and(b.isNotNull("year")).build();
```

::: info 注意
`IS NULL` 和 `IS NOT NULL` 尚未在所有 vector stores 中实现。
:::

### 分区共享索引 {#partitioning-a-shared-index}

单个 vector store 通常由许多逻辑文档组共享——例如，一个索引为多个客户、项目或知识库保存内容。
`VectorStore` 在整个索引上操作，根据相似性和您提供的过滤器返回或删除文档，因此过滤表达式是选择您要使用的组的方式。

方法是在写入时用标识其组的元数据标记每个文档，然后在搜索和删除时应用匹配的过滤器：

```java
// 写入时，记录文档所属的组。
Document document = new Document(content, Map.of("group", groupId));
vectorStore.add(List.of(document));

// 搜索时，从该组选择文档。
List<Document> results = vectorStore.similaritySearch(SearchRequest.builder()
    .query(query)
    .filterExpression("group == '" + groupId + "'")
    .build());

// 通过过滤器删除时，针对同一组。
Filter.Expression scoped = new FilterExpressionBuilder().eq("group", groupId).build();
vectorStore.delete(scoped);
```

一些做法可以保持组清晰分离：

- 在写入时向每个文档添加标识元数据，以便以后始终可以过滤。
- 在搜索和删除时一致地应用相应的过滤器，以便操作只影响预期的组。

## 从 Vector Store 删除文档 {#deleting-documents-from-vector-store}

Vector Store 接口提供多种删除文档的方法，允许您通过特定文档 ID 或使用过滤表达式删除数据。

### 按文档 ID 删除 {#delete-by-document-ids}

删除文档的最简单方法是提供文档 ID 列表：

```java
void delete(List<String> idList);
```

此方法删除 ID 与提供列表中匹配的所有文档。
如果列表中的任何 ID 在 store 中不存在，它将被忽略。

**示例用法**

```java
// 创建并添加文档
Document document = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(document));

// 按 ID 删除文档
vectorStore.delete(List.of(document.getId()));
```

### 按过滤表达式删除 {#delete-by-filter-expression}

对于更复杂的删除条件，您可以使用过滤表达式：

```java
void delete(Filter.Expression filterExpression);
```

此方法接受定义应删除哪些文档的条件的 `Filter.Expression` 对象。
当您需要根据文档的元数据属性删除文档时，它特别有用。

**示例用法**

```java
// 创建具有不同元数据的测试文档
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));

// 将文档添加到 store
vectorStore.add(List.of(bgDocument, nlDocument));

// 使用过滤表达式删除来自保加利亚的文档
Filter.Expression filterExpression = new Filter.Expression(
    Filter.ExpressionType.EQ,
    new Filter.Key("country"),
    new Filter.Value("Bulgaria")
);
vectorStore.delete(filterExpression);

// 通过搜索验证删除
SearchRequest request = SearchRequest.builder()
    .query("World")
    .filterExpression("country == 'Bulgaria'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// results 将为空，因为保加利亚文档已被删除
```

### 按字符串过滤表达式删除 {#delete-by-string-filter-expression}

为方便起见，您还可以使用基于字符串的过滤表达式删除文档：

```java
void delete(String filterExpression);
```

此方法在内部将提供的字符串过滤器转换为 `Filter.Expression` 对象。
当您的过滤条件是字符串格式时很有用。

**示例用法**

```java
// 创建并添加文档
Document bgDocument = new Document("The World is Big",
    Map.of("country", "Bulgaria"));
Document nlDocument = new Document("The World is Big",
    Map.of("country", "Netherlands"));
vectorStore.add(List.of(bgDocument, nlDocument));

// 使用字符串过滤器删除保加利亚文档
vectorStore.delete("country == 'Bulgaria'");

// 验证剩余文档
SearchRequest request = SearchRequest.builder()
    .query("World")
    .topK(5)
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// results 将只包含荷兰文档
```

### 调用删除 API 时的错误处理 {#error-handling-when-calling-the-delete-api}

所有删除方法在出错时可能会抛出异常：

最佳实践是将删除操作包装在 try-catch 块中：

**示例用法**

```java
try {
    vectorStore.delete("country == 'Bulgaria'");
}
catch (Exception  e) {
    logger.error("Invalid filter expression", e);
}
```

### 文档版本控制用例 {#document-versioning-use-case}

一个常见的场景是管理文档版本，您需要上传文档的新版本同时删除旧版本。以下是如何使用过滤表达式处理此问题：

**示例用法**

```java
// 创建带有版本元数据的初始文档 (v1)
Document documentV1 = new Document(
    "AI and Machine Learning Best Practices",
    Map.of(
        "docId", "AIML-001",
        "version", "1.0",
        "lastUpdated", "2024-01-01"
    )
);

// 将 v1 添加到 vector store
vectorStore.add(List.of(documentV1));

// 创建同一文档的更新版本 (v2)
Document documentV2 = new Document(
    "AI and Machine Learning Best Practices - Updated",
    Map.of(
        "docId", "AIML-001",
        "version", "2.0",
        "lastUpdated", "2024-02-01"
    )
);

// 首先，使用过滤表达式删除旧版本
Filter.Expression deleteOldVersion = new Filter.Expression(
    Filter.ExpressionType.AND,
    new Filter.Expression(
        Filter.ExpressionType.EQ,
        new Filter.Key("docId"),
        new Filter.Value("AIML-001")
    ),
    new Filter.Expression(
        Filter.ExpressionType.EQ,
        new Filter.Key("version"),
        new Filter.Value("1.0")
    )
);
vectorStore.delete(deleteOldVersion);

// 添加新版本
vectorStore.add(List.of(documentV2));

// 验证只有 v2 存在
SearchRequest request = SearchRequest.builder()
    .query("AI and Machine Learning")
    .filterExpression("docId == 'AIML-001'")
    .build();
List<Document> results = vectorStore.similaritySearch(request);
// results 将只包含文档的 v2
```

您还可以使用字符串过滤表达式完成相同的操作：

**示例用法**

```java
// 使用字符串过滤器删除旧版本
vectorStore.delete("docId == 'AIML-001' AND version == '1.0'");

// 添加新版本
vectorStore.add(List.of(documentV2));
```

### 删除文档时的性能考虑 {#performance-considerations-while-deleting-documents}

- 当您确切知道要删除哪些文档时，按 ID 列表删除通常更快。
- 基于过滤器的删除可能需要扫描索引以查找匹配的文档；但是，这是特定于 vector store 实现的。
- 大型删除操作应分批处理以避免系统过载。
- 当基于文档属性删除而不是先收集 ID 时，考虑使用过滤表达式。

## 理解向量 {#understanding-vectors}

[理解向量](/spring/spring-ai/api/vectordbs/understand-vectordbs)
