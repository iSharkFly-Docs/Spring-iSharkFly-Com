# Amazon Bedrock Knowledge Base

本节将引导您设置 Amazon Bedrock Knowledge Base `VectorStore` 以针对预配置的 Knowledge Base 执行相似性搜索。

[Amazon Bedrock Knowledge Bases](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base.html) 是一个完全托管的 RAG（检索增强生成）功能，允许您将基础模型连接到您的数据源。与其他向量存储不同，Bedrock Knowledge Base 在内部处理文档摄取、分块和嵌入。

## 先决条件 {#prerequisites}

1. 启用了 Bedrock 访问权限的 AWS 账户
2. 已配置的 Bedrock Knowledge Base，至少同步了一个数据源
3. 已配置的 AWS 凭证（通过环境变量、AWS 配置文件或 IAM 角色）

::: info 注意
此向量存储是只读的。文档通过 Knowledge Base 的数据源同步过程管理，而不是通过 `add()` 或 `delete()` 方法。
:::

## 自动配置 {#auto-configuration}

Spring AI 为 Bedrock Knowledge Base Vector Store 提供了 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到您项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-vector-store-bedrock-knowledgebase</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-bedrock-knowledgebase'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

::: info 注意
与其他向量存储不同，Bedrock Knowledge Base 不需要 `EmbeddingModel` bean。Knowledge Base 在数据源同步期间内部处理嵌入。
:::

要连接到您的 Knowledge Base，请通过 Spring Boot 的 `application.properties` 提供 Knowledge Base ID：

```properties
spring.ai.vectorstore.bedrock-knowledge-base.knowledge-base-id=YOUR_KNOWLEDGE_BASE_ID
spring.ai.vectorstore.bedrock-knowledge-base.region=us-east-1
```

或通过环境变量：

```bash
export SPRING_AI_VECTORSTORE_BEDROCK_KNOWLEDGE_BASE_KNOWLEDGE_BASE_ID=YOUR_KNOWLEDGE_BASE_ID
```

现在您可以在应用程序中自动装配 Vector Store：

```java
@Autowired VectorStore vectorStore;

// ...

// Retrieve documents similar to a query
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("What is the return policy?")
        .topK(5)
        .build());
```

### 配置属性 {#configuration-properties}

您可以在 Spring Boot 配置中使用以下属性来自定义 Bedrock Knowledge Base Vector Store。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.bedrock-knowledge-base.knowledge-base-id` | 要查询的 Bedrock Knowledge Base 的 ID | \- |
| `spring.ai.vectorstore.bedrock-knowledge-base.region` | Bedrock 服务的 AWS 区域 | SDK 默认值 |
| `spring.ai.vectorstore.bedrock-knowledge-base.top-k` | 返回的结果数量 | 5 |
| `spring.ai.vectorstore.bedrock-knowledge-base.similarity-threshold` | 最小相似度分数（0.0 到 1.0） | 0.0 |
| `spring.ai.vectorstore.bedrock-knowledge-base.search-type` | 搜索类型：SEMANTIC 或 HYBRID | null（KB 默认值） |
| `spring.ai.vectorstore.bedrock-knowledge-base.reranking-model-arn` | Bedrock 重排序模型的 ARN | null（禁用） |

## 搜索类型 {#search-types}

Bedrock Knowledge Base 支持两种搜索类型：

- `SEMANTIC` - 仅向量相似性搜索（默认）
- `HYBRID` - 结合语义搜索和关键词搜索

::: info 注意
HYBRID 搜索仅适用于基于 OpenSearch 的向量存储。S3 Vectors、Aurora PostgreSQL 和其他向量存储类型仅支持 SEMANTIC 搜索。
:::

```properties
spring.ai.vectorstore.bedrock-knowledge-base.search-type=HYBRID
```

## 重排序 {#reranking}

您可以通过启用 Bedrock 重排序模型来提高搜索相关性：

```properties
spring.ai.vectorstore.bedrock-knowledge-base.reranking-model-arn=arn:aws:bedrock:us-west-2::foundation-model/amazon.rerank-v1:0
```

可用的重排序模型：

- Amazon Rerank 1.0 - 在 us-west-2、ap-northeast-1、ca-central-1、eu-central-1 可用
- Cohere Rerank 3.5 - 需要 AWS Marketplace 订阅

## 元数据过滤 {#metadata-filtering}

您可以利用通用、可移植的[元数据过滤器](https://docs.spring.io/spring-ai/reference/api/vectordbs.html#_metadata_filters)与 Bedrock Knowledge Base 存储一起使用。

例如，您可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("travel policy")
        .topK(5)
        .similarityThreshold(0.5)
        .filterExpression("department == 'HR' && year >= 2024")
        .build());
```

或使用 `Filter.Expression` DSL 以编程方式：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("travel policy")
        .topK(5)
        .filterExpression(b.and(
            b.eq("department", "HR"),
            b.gte("year", 2024)).build())
        .build());
```

### 支持的过滤器运算符 {#supported-filter-operators}

| Spring AI | Bedrock | 描述 |
| --- | --- | --- |
| EQ | equals | 等于 |
| NE | notEquals | 不等于 |
| GT | greaterThan | 大于 |
| GTE | greaterThanOrEquals | 大于或等于 |
| LT | lessThan | 小于 |
| LTE | lessThanOrEquals | 小于或等于 |
| IN | in | 值在列表中 |
| NIN | notIn | 值不在列表中 |
| AND | andAll | 逻辑与 |
| OR | orAll | 逻辑或 |
| NOT | (negation) | 逻辑非 |

::: info 注意
元数据过滤要求 Knowledge Base 中的文档具有元数据属性。对于 S3 数据源，请在文档旁边创建 `.metadata.json` 文件。
:::

## 手动配置 {#manual-configuration}

如果您更喜欢手动配置向量存储，可以通过直接创建 bean 来完成。

将此依赖项添加到您的项目中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-bedrock-knowledgebase-store</artifactId>
</dependency>
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件中。
:::

### 示例代码 {#sample-code}

```java
@Bean
public BedrockAgentRuntimeClient bedrockAgentRuntimeClient() {
    return BedrockAgentRuntimeClient.builder()
        .region(Region.US_EAST_1)
        .build();
}

@Bean
public VectorStore vectorStore(BedrockAgentRuntimeClient client) {
    return BedrockKnowledgeBaseVectorStore.builder(client, "YOUR_KNOWLEDGE_BASE_ID")
        .topK(10)
        .similarityThreshold(0.5)
        .searchType(SearchType.SEMANTIC)
        .build();
}
```

然后使用向量存储：

```java
List<Document> results = vectorStore.similaritySearch(
    SearchRequest.builder()
        .query("What are the company holidays?")
        .topK(3)
        .build());

for (Document doc : results) {
    System.out.println("Content: " + doc.getText());
    System.out.println("Score: " + doc.getScore());
    System.out.println("Source: " + doc.getMetadata().get("source"));
}
```

## 访问原生客户端 {#accessing-the-native-client}

Bedrock Knowledge Base Vector Store 通过 `getNativeClient()` 方法提供对底层原生客户端的访问：

```java
BedrockKnowledgeBaseVectorStore vectorStore = context.getBean(BedrockKnowledgeBaseVectorStore.class);
Optional<BedrockAgentRuntimeClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    BedrockAgentRuntimeClient client = nativeClient.get();
    // Use the native client for Bedrock-specific operations
}
```

## 限制 {#limitations}

- **只读**：`add()` 和 `delete()` 方法抛出 `UnsupportedOperationException`。文档通过 Knowledge Base 的数据源同步过程管理。
- **HYBRID 搜索**：仅适用于基于 OpenSearch 的向量存储。
- **重排序可用性**：模型可用性因 AWS 区域而异。

## 支持的数据源 {#supported-data-sources}

Bedrock Knowledge Base 支持多种数据源类型。源位置包含在文档元数据中：

| 数据源 | 元数据字段 | 示例 |
| --- | --- | --- |
| S3 | `source` | `s3://bucket/path/document.pdf` |
| Confluence | `source` | `https://confluence.example.com/page/123` |
| SharePoint | `source` | `https://sharepoint.example.com/doc/456` |
| Salesforce | `source` | `https://salesforce.example.com/record/789` |
| Web Crawler | `source` | `https://example.com/page` |
| Custom | `source` | 自定义文档 ID |
