# Azure AI 服务

本节将引导您设置 `AzureVectorStore` 来存储文档嵌入向量并使用 Azure AI Search 服务执行相似性搜索。

[Azure AI Search](https://azure.microsoft.com/en-us/products/ai-services/ai-search/) 是一个多功能的云托管云信息检索系统，是 Microsoft 更大的 AI 平台的一部分。除其他功能外，它允许用户使用基于向量的存储和检索来查询信息。

## 先决条件 {#prerequisites}

1. Azure 订阅：您需要一个 [Azure 订阅](https://azure.microsoft.com/en-us/free/)才能使用任何 Azure 服务。
2. Azure AI Search 服务：创建一个 [AI Search 服务](https://portal.azure.com/#create/Microsoft.Search)。服务创建后，从 `Settings` 下的 `Keys` 部分获取管理员 apiKey，并从 `Overview` 部分下的 `Url` 字段检索端点。
3. （可选）Azure OpenAI 服务：创建一个 Azure [OpenAI 服务](https://portal.azure.com/#create/Microsoft.AIServicesOpenAI)。**注意：**您可能需要填写单独的表单才能获得 Azure Open AI 服务的访问权限。服务创建后，从 `Resource Management` 下的 `Keys and Endpoint` 部分获取端点和 apiKey。

## 配置 {#configuration}

在启动时，如果您通过在构造函数中设置相关的 `initialize-schema` `boolean` 属性为 `true`，或者如果使用 Spring Boot，在 `application.properties` 文件中设置 `...initialize-schema=true`，`AzureVectorStore` 可以尝试在您的 AI Search 服务实例中创建新索引。

::: info 注意
这是一个重大变更！在早期版本的 Spring AI 中，此模式初始化默认发生。
:::

或者，您可以手动创建索引。

要设置 AzureVectorStore，您需要从上述先决条件中检索的设置以及您的索引名称：

- Azure AI Search 端点
- Azure AI Search 密钥
- （可选）Azure OpenAI API 端点
- （可选）Azure OpenAI API 密钥

您可以将这些值作为操作系统环境变量提供。

```bash
export AZURE_AI_SEARCH_API_KEY=<My AI Search API Key>
export AZURE_AI_SEARCH_ENDPOINT=<My AI Search Index>
export OPENAI_API_KEY=<My Azure AI API Key> (Optional)
```

::: info 注意
您可以用任何支持 Embeddings 接口的有效 OpenAI 实现替换 Azure Open AI 实现。例如，您可以使用 Spring AI 的 Open AI 或 `TransformersEmbedding` 实现来生成嵌入向量，而不是使用 Azure 实现。
:::

## 依赖项 {#dependencies}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称发生了重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

将这些依赖项添加到您的项目中：

### \1. 选择 Embeddings 接口实现。您可以选择： {#1-select-an-embeddings-interface-implementation-you-can-choose-between}

::: code-group
```xml [OpenAI Embedding]
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```xml [Azure AI Embedding]
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-azure-openai</artifactId>
</dependency>
```

```xml [Local Sentence Transformers Embedding]
<dependency>
 <groupId>org.springframework.ai</groupId>
 <artifactId>spring-ai-starter-model-transformers</artifactId>
</dependency>
```
:::

### \2. Azure (AI Search) Vector Store {#2-azure-ai-search-vector-store}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-azure-store</artifactId>
</dependency>
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

## 配置属性 {#configuration-properties}

您可以在 Spring Boot 配置中使用以下属性来自定义 Azure Vector Store。

| 属性 | 默认值 |
| --- | --- |
| `spring.ai.vectorstore.azure.url` |  |
| `spring.ai.vectorstore.azure.api-key` |  |
| `spring.ai.vectorstore.azure.use-keyless-auth` | false |
| `spring.ai.vectorstore.azure.initialize-schema` | false |
| `spring.ai.vectorstore.azure.index-name` | spring_ai_azure_vector_store |
| `spring.ai.vectorstore.azure.default-top-k` | 4 |
| `spring.ai.vectorstore.azure.default-similarity-threshold` | 0.0 |
| `spring.ai.vectorstore.azure.content-field-name` | content |
| `spring.ai.vectorstore.azure.embedding-field-name` | embedding |
| `spring.ai.vectorstore.azure.metadata-field-name` | metadata |

## 示例代码 {#sample-code}

要在您的应用程序中配置 Azure `SearchIndexClient`，可以使用以下代码：

```java
@Bean
public SearchIndexClient searchIndexClient() {
  return new SearchIndexClientBuilder().endpoint(System.getenv("AZURE_AI_SEARCH_ENDPOINT"))
    .credential(new AzureKeyCredential(System.getenv("AZURE_AI_SEARCH_API_KEY")))
    .buildClient();
}
```

要创建向量存储，可以使用以下代码，注入上面示例中创建的 `SearchIndexClient` bean 以及 Spring AI 库提供的实现所需 Embeddings 接口的 `EmbeddingModel`。

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient, EmbeddingModel embeddingModel) {

  return AzureVectorStore.builder(searchIndexClient, embeddingModel)
    .initializeSchema(true)
    // Define the metadata fields to be used
    // in the similarity search filters.
    .filterMetadataFields(List.of(MetadataField.text("country"), MetadataField.int64("year"),
            MetadataField.date("activationDate")))
    .defaultTopK(5)
    .defaultSimilarityThreshold(0.7)
    .indexName("spring-ai-document-index")
    .build();
}
```

::: info 注意
您必须明确列出在过滤器表达式中使用的任何元数据键的所有元数据字段名称和类型。上面的列表注册了可过滤的元数据字段：`TEXT` 类型的 `country`、`INT64` 类型的 `year` 和 `BOOLEAN` 类型的 `active`。

如果可过滤的元数据字段扩展了新条目，您必须（重新）上传/更新带有此元数据的文档。
:::

在您的主代码中，创建一些文档：

```java
List<Document> documents = List.of(
	new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("country", "BG", "year", 2020)),
	new Document("The World is Big and Salvation Lurks Around the Corner"),
	new Document("You walk forward facing the past and you turn back toward the future.", Map.of("country", "NL", "year", 2023)));
```

将文档添加到您的向量存储中：

```java
vectorStore.add(documents);
```

最后，检索与查询相似的文档：

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
      .query("Spring")
      .topK(5).build());
```

如果一切顺利，您应该检索到包含文本"Spring AI rocks!!"的文档。

### 元数据过滤 {#metadata-filtering}

您也可以利用通用、可移植的[元数据过滤器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)与 AzureVectorStore 一起使用。

例如，您可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
   SearchRequest.builder()
      .query("The World")
      .topK(TOP_K)
      .similarityThreshold(SIMILARITY_THRESHOLD)
      .filterExpression("country in ['UK', 'NL'] && year >= 2020").build());
```

或使用表达式 DSL 以编程方式：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(
    SearchRequest.builder()
      .query("The World")
      .topK(TOP_K)
      .similarityThreshold(SIMILARITY_THRESHOLD)
      .filterExpression(b.and(
         b.in("country", "UK", "NL"),
         b.gte("year", 2020)).build()).build());
```

可移植的过滤器表达式会自动转换为专有的 Azure Search [OData 过滤器](https://learn.microsoft.com/en-us/azure/search/search-query-odata-filter)。例如，以下可移植过滤器表达式：

```sql
country in ['UK', 'NL'] && year >= 2020
```

转换为以下 Azure OData [过滤器表达式](https://learn.microsoft.com/en-us/azure/search/search-query-odata-filter)：

```graphql
$filter search.in(meta_country, 'UK,NL', ',') and meta_year ge 2020
```

## 自定义字段名称 {#custom-field-names}

默认情况下，Azure Vector Store 在 Azure AI Search 索引中使用以下字段名称：

- `content` - 用于文档文本
- `embedding` - 用于向量嵌入
- `metadata` - 用于文档元数据

但是，当使用使用不同字段名称的现有 Azure AI Search 索引时，您可以配置自定义字段名称以匹配您的索引模式。这允许您将 Spring AI 与预先存在的索引集成，而无需修改它们。

### 用例 {#use-cases}

自定义字段名称在以下情况下特别有用：

- **与现有索引集成**：您的组织已经有使用既定字段命名约定的 Azure AI Search 索引（例如 `chunk_text`、`vector`、`meta_data`）。
- **遵循命名标准**：您的团队遵循与默认值不同的特定命名约定。
- **从其他系统迁移**：您正在从另一个向量数据库或搜索系统迁移，并希望保持一致的字段名称。

### 通过属性配置 {#configuration-via-properties}

您可以使用 Spring Boot 应用程序属性配置自定义字段名称：

```properties
spring.ai.vectorstore.azure.url=${AZURE_AI_SEARCH_ENDPOINT}
spring.ai.vectorstore.azure.api-key=${AZURE_AI_SEARCH_API_KEY}
spring.ai.vectorstore.azure.index-name=my-existing-index
spring.ai.vectorstore.azure.initialize-schema=false

# Custom field names to match existing index schema
spring.ai.vectorstore.azure.content-field-name=chunk_text
spring.ai.vectorstore.azure.embedding-field-name=vector
spring.ai.vectorstore.azure.metadata-field-name=meta_data
```

::: warning 警告
当使用具有自定义字段名称的现有索引时，设置 `initialize-schema=false` 以防止 Spring AI 尝试使用默认模式创建新索引。
:::

### 通过 Builder API 配置 {#configuration-via-builder-api}

或者，您可以使用 builder API 以编程方式配置自定义字段名称：

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient, EmbeddingModel embeddingModel) {

	return AzureVectorStore.builder(searchIndexClient, embeddingModel)
		.indexName("my-existing-index")
		.initializeSchema(false) // Don't create schema - use existing index
		// Configure custom field names to match existing index
		.contentFieldName("chunk_text")
		.embeddingFieldName("vector")
		.metadataFieldName("meta_data")
		.filterMetadataFields(List.of(
			MetadataField.text("category"),
			MetadataField.text("source")))
		.build();
}
```

### 完整示例：使用现有索引 {#complete-example-working-with-existing-index}

这是一个完整示例，展示如何将 Spring AI 与具有自定义字段名称的现有 Azure AI Search 索引一起使用：

```java
@Configuration
public class VectorStoreConfig {

	@Bean
	public SearchIndexClient searchIndexClient() {
		return new SearchIndexClientBuilder()
			.endpoint(System.getenv("AZURE_AI_SEARCH_ENDPOINT"))
			.credential(new AzureKeyCredential(System.getenv("AZURE_AI_SEARCH_API_KEY")))
			.buildClient();
	}

	@Bean
	public VectorStore vectorStore(SearchIndexClient searchIndexClient,
			EmbeddingModel embeddingModel) {

		return AzureVectorStore.builder(searchIndexClient, embeddingModel)
			.indexName("production-documents-index")
			.initializeSchema(false) // Use existing index
			// Map to existing index field names
			.contentFieldName("document_text")
			.embeddingFieldName("text_vector")
			.metadataFieldName("document_metadata")
			// Define filterable metadata fields from existing schema
			.filterMetadataFields(List.of(
				MetadataField.text("department"),
				MetadataField.int64("year"),
				MetadataField.date("created_date")))
			.defaultTopK(10)
			.defaultSimilarityThreshold(0.75)
			.build();
	}
}
```

然后您可以正常使用向量存储：

```java
// Search using the existing index with custom field names
List<Document> results = vectorStore.similaritySearch(
	SearchRequest.builder()
		.query("artificial intelligence")
		.topK(5)
		.filterExpression("department == 'Engineering' && year >= 2023")
		.build());

// The results contain documents with text from the 'document_text' field
results.forEach(doc -> System.out.println(doc.getText()));
```

### 使用自定义字段名称创建新索引 {#creating-new-index-with-custom-field-names}

您还可以通过设置 `initializeSchema=true` 使用自定义字段名称创建新索引：

```java
@Bean
public VectorStore vectorStore(SearchIndexClient searchIndexClient,
		EmbeddingModel embeddingModel) {

	return AzureVectorStore.builder(searchIndexClient, embeddingModel)
		.indexName("new-custom-index")
		.initializeSchema(true) // Create new index with custom field names
		.contentFieldName("text_content")
		.embeddingFieldName("content_vector")
		.metadataFieldName("doc_metadata")
		.filterMetadataFields(List.of(
			MetadataField.text("category"),
			MetadataField.text("author")))
		.build();
}
```

这将使用您的自定义字段名称创建新的 Azure AI Search 索引，允许您从一开始就建立自己的命名约定。

## 访问原生客户端 {#accessing-the-native-client}

Azure Vector Store 实现通过 `getNativeClient()` 方法提供对底层原生 Azure Search 客户端（`SearchClient`）的访问：

```java
AzureVectorStore vectorStore = context.getBean(AzureVectorStore.class);
Optional<SearchClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    SearchClient client = nativeClient.get();
    // Use the native client for Azure Search-specific operations
}
```

原生客户端使您可以访问可能未通过 `VectorStore` 接口公开的 Azure Search 特定功能和操作。
