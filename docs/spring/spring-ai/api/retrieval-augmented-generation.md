# 检索增强生成 {#rag}

检索增强生成（RAG）是一种技术，用于克服大型语言模型在长篇内容、事实准确性和上下文感知方面的局限性。

Spring AI 通过提供模块化架构支持 RAG，允许您自己构建自定义 RAG 流程，或使用 `Advisor` API 使用开箱即用的 RAG 流程。

::: info 注意
在[概念](/spring/spring-ai/concepts#concept-rag)部分了解更多关于检索增强生成的信息。
:::

## Advisors {#advisors}

Spring AI 使用 `Advisor` API 为常见 RAG 流程提供开箱即用的支持。

要使用 `QuestionAnswerAdvisor` 或 `VectorStoreChatMemoryAdvisor`，您需要将 `spring-ai-vector-store-advisor` 依赖项添加到您的项目：

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-vector-store-advisor</artifactId>
</dependency>
```

### QuestionAnswerAdvisor {#questionansweradvisor}

向量数据库存储 AI 模型不知道的数据。当用户问题发送到 AI 模型时，`QuestionAnswerAdvisor` 查询向量数据库以获取与用户问题相关的文档。

向量数据库的响应附加到用户文本中，为 AI 模型生成响应提供上下文。

假设您已将数据加载到 `VectorStore` 中，您可以通过向 `ChatClient` 提供 `QuestionAnswerAdvisor` 实例来执行检索增强生成（RAG）。

```java
ChatResponse response = ChatClient.builder(chatModel)
        .build().prompt()
        .advisors(QuestionAnswerAdvisor.builder(vectorStore).build())
        .user(userText)
        .call()
        .chatResponse();
```

在此示例中，`QuestionAnswerAdvisor` 将对向量数据库中的所有文档执行相似性搜索。要限制搜索的文档类型，`SearchRequest` 接受一个可在所有 `VectorStore` 之间移植的类 SQL 过滤表达式。

此过滤表达式可以在创建 `QuestionAnswerAdvisor` 时配置，因此将始终应用于所有 `ChatClient` 请求，或者可以在运行时按请求提供。

以下是创建阈值为 `0.8` 并返回前 `6` 个结果的 `QuestionAnswerAdvisor` 实例的方法。

```java
var qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
        .searchRequest(SearchRequest.builder().similarityThreshold(0.8d).topK(6).build())
        .build();
```

#### 动态过滤表达式 {#dynamic-filter-expressions}

使用 `FILTER_EXPRESSION` advisor 上下文参数在运行时更新 `SearchRequest` 过滤表达式：

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(QuestionAnswerAdvisor.builder(vectorStore)
        .searchRequest(SearchRequest.builder().build())
        .build())
    .build();

// Update filter expression at runtime
String content = this.chatClient.prompt()
    .user("Please answer my question XYZ")
    .advisors(a -> a.param(QuestionAnswerAdvisor.FILTER_EXPRESSION, "type == 'Spring'"))
    .call()
    .content();
```

`FILTER_EXPRESSION` 参数允许您根据提供的表达式动态过滤搜索结果。

#### 自定义模板 {#custom-template}

`QuestionAnswerAdvisor` 使用默认模板将检索到的文档与用户问题增强。您可以通过 `.promptTemplate()` 构建器方法提供自己的 `PromptTemplate` 对象来自定义此行为。

::: info 注意
此处提供的 `PromptTemplate` 自定义 advisor 如何将检索到的上下文与用户查询合并。这与在 `ChatClient` 本身上配置 `TemplateRenderer`（使用 `.templateRenderer()`）不同，后者影响 advisor 运行**之前**初始用户/系统提示内容的渲染。有关客户端级模板渲染的更多详细信息，请参见 [ChatClient 提示模板](/spring/spring-ai/api/chatclient#_prompt_templates)。
:::

自定义 `PromptTemplate` 可以使用任何 `TemplateRenderer` 实现（默认情况下，它使用基于 [StringTemplate](https://www.stringtemplate.org/) 引擎的 `StPromptTemplate`）。重要的要求是模板必须包含以下两个占位符：

- `query` 占位符用于接收用户问题。
- `question_answer_context` 占位符用于接收检索到的上下文。

```java
PromptTemplate customPromptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .template("""
            <query>

            Context information is below.

			---------------------
			<question_answer_context>
			---------------------

			Given the context information and no prior knowledge, answer the query.

			Follow these rules:

			1. If the answer is not in the context, just say that you don't know.
			2. Avoid statements like "Based on the context..." or "The provided information...".
            """)
    .build();

    String question = "Where does the adventure of Anacletus and Birba take place?";

    QuestionAnswerAdvisor qaAdvisor = QuestionAnswerAdvisor.builder(vectorStore)
        .promptTemplate(customPromptTemplate)
        .build();

    String response = ChatClient.builder(chatModel).build()
        .prompt(question)
        .advisors(qaAdvisor)
        .call()
        .content();
```

::: info 注意
`QuestionAnswerAdvisor.Builder.userTextAdvise()` 方法已弃用，推荐使用 `.promptTemplate()` 进行更灵活的自定义。
:::

### RetrievalAugmentationAdvisor {#retrievalaugmentationadvisor}

Spring AI 包含一个 [RAG 模块库](/spring/spring-ai/api/retrieval-augmented-generation#modules)，您可以使用它构建自己的 RAG 流程。
`RetrievalAugmentationAdvisor` 是一个 `Advisor`，基于模块化架构为最常见的 RAG 流程提供开箱即用的实现。

要使用 `RetrievalAugmentationAdvisor`，您需要将 `spring-ai-rag` 依赖项添加到您的项目：

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-rag</artifactId>
</dependency>
```

#### 顺序 RAG 流程 {#sequential-rag-flows}

##### 朴素 RAG {#naive-rag}

```java
Advisor retrievalAugmentationAdvisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
                .similarityThreshold(0.50)
                .vectorStore(vectorStore)
                .build())
        .build();

String answer = chatClient.prompt()
        .advisors(retrievalAugmentationAdvisor)
        .user(question)
        .call()
        .content();
```

默认情况下，`RetrievalAugmentationAdvisor` 不允许检索到的上下文为空。当发生这种情况时，它指示模型不要回答用户查询。您可以按如下方式允许空上下文。

```java
Advisor retrievalAugmentationAdvisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
                .similarityThreshold(0.50)
                .vectorStore(vectorStore)
                .build())
        .queryAugmenter(ContextualQueryAugmenter.builder()
                .allowEmptyContext(true)
                .build())
        .build();

String answer = chatClient.prompt()
        .advisors(retrievalAugmentationAdvisor)
        .user(question)
        .call()
        .content();
```

`VectorStoreDocumentRetriever` 接受 `FilterExpression` 以根据元数据过滤搜索结果。
您可以在实例化 `VectorStoreDocumentRetriever` 时提供一个，或在运行时使用 `FILTER_EXPRESSION` advisor 上下文参数按请求提供。

```java
Advisor retrievalAugmentationAdvisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
                .similarityThreshold(0.50)
                .vectorStore(vectorStore)
                .build())
        .build();

String answer = chatClient.prompt()
        .advisors(retrievalAugmentationAdvisor)
        .advisors(a -> a.param(VectorStoreDocumentRetriever.FILTER_EXPRESSION, "type == 'Spring'"))
        .user(question)
        .call()
        .content();
```

有关更多信息，请参见 [VectorStoreDocumentRetriever](/spring/spring-ai/api/retrieval-augmented-generation#_vectorstoredocumentretriever)。

##### 高级 RAG {#advanced-rag}

```java
Advisor retrievalAugmentationAdvisor = RetrievalAugmentationAdvisor.builder()
        .queryTransformers(RewriteQueryTransformer.builder()
                .chatClientBuilder(chatClientBuilder.build().mutate())
                .build())
        .documentRetriever(VectorStoreDocumentRetriever.builder()
                .similarityThreshold(0.50)
                .vectorStore(vectorStore)
                .build())
        .build();

String answer = chatClient.prompt()
        .advisors(retrievalAugmentationAdvisor)
        .user(question)
        .call()
        .content();
```

您还可以使用 `DocumentPostProcessor` API 在将检索到的文档传递给模型之前对其进行后处理。例如，您可以使用此类接口根据文档与查询的相关性对检索到的文档进行重新排序，删除不相关或冗余的文档，或压缩每个文档的内容以减少噪声和冗余。

## 模块 {#modules}

Spring AI 实现了受论文"[Modular RAG: Transforming RAG Systems into LEGO-like Reconfigurable Frameworks](https://arxiv.org/abs/2407.21059)"中详述的模块化概念启发的模块化 RAG 架构。

### 检索前 {#pre-retrieval}

检索前模块负责处理用户查询以实现最佳检索结果。

#### 查询转换 {#query-transformation}

用于转换输入查询以使其对检索任务更有效的组件，解决诸如格式不正确的查询、模糊术语、复杂词汇或不支持的语言等挑战。

::: warning 警告
使用 `QueryTransformer` 时，建议将 `ChatClient.Builder` 配置为低温度（例如 0.0）以确保更确定性和准确的结果，提高检索质量。大多数 chat 模型的默认温度通常对于最佳查询转换来说太高，导致检索效果降低。
:::

##### CompressionQueryTransformer {#compressionquerytransformer}

`CompressionQueryTransformer` 使用大型语言模型将对话历史和后续查询压缩成一个独立的查询，捕获对话的本质。

此转换器在对话历史较长且后续查询与对话上下文相关时很有用。

```java
Query query = Query.builder()
        .text("And what is its second largest city?")
        .history(new UserMessage("What is the capital of Denmark?"),
                new AssistantMessage("Copenhagen is the capital of Denmark."))
        .build();

QueryTransformer queryTransformer = CompressionQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

此组件使用的提示可以通过构建器中的 `promptTemplate()` 方法进行自定义。

##### RewriteQueryTransformer {#rewritequerytransformer}

`RewriteQueryTransformer` 使用大型语言模型重写用户查询，以在查询目标系统（如向量存储或网络搜索引擎）时提供更好的结果。

此转换器在用户查询冗长、模糊或包含可能影响搜索结果质量的不相关信息时很有用。

```java
Query query = new Query("I'm studying machine learning. What is an LLM?");

QueryTransformer queryTransformer = RewriteQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

此组件使用的提示可以通过构建器中的 `promptTemplate()` 方法进行自定义。

##### TranslationQueryTransformer {#translationquerytransformer}

`TranslationQueryTransformer` 使用大型语言模型将查询翻译成嵌入模型支持的目标语言，该嵌入模型用于生成文档嵌入。如果查询已经是目标语言，则按原样返回。如果查询的语言未知，也按原样返回。

此转换器在嵌入模型针对特定语言训练而用户查询使用不同语言时很有用。

```java
Query query = new Query("Hvad er Danmarks hovedstad?");

QueryTransformer queryTransformer = TranslationQueryTransformer.builder()
        .chatClientBuilder(chatClientBuilder)
        .targetLanguage("english")
        .build();

Query transformedQuery = queryTransformer.transform(query);
```

此组件使用的提示可以通过构建器中的 `promptTemplate()` 方法进行自定义。

#### 查询扩展 {#query-expansion}

用于将输入查询扩展为查询列表的组件，通过提供替代查询表述或将复杂问题分解为更简单的子查询来解决诸如格式不正确的查询等挑战。

##### MultiQueryExpander {#multiqueryexpander}

`MultiQueryExpander` 使用大型语言模型将查询扩展为多个语义多样的变体，以捕获不同的视角，这对于检索额外的上下文信息和增加找到相关结果的机会很有用。

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .numberOfQueries(3)
    .build();
List<Query> queries = queryExpander.expand(new Query("How to run a Spring Boot app?"));
```

默认情况下，`MultiQueryExpander` 在扩展查询列表中包含原始查询。您可以通过构建器中的 `includeOriginal` 方法禁用此行为。

```java
MultiQueryExpander queryExpander = MultiQueryExpander.builder()
    .chatClientBuilder(chatClientBuilder)
    .includeOriginal(false)
    .build();
```

此组件使用的提示可以通过构建器中的 `promptTemplate()` 方法进行自定义。

### 检索 {#retrieval}

检索模块负责查询向量存储等数据系统并检索最相关的文档。

#### 文档搜索 {#document-search}

负责从底层数据源（如搜索引擎、向量存储、数据库或知识图谱）检索 `Document` 的组件。

##### VectorStoreDocumentRetriever {#vectorstoredocumentretriever}

`VectorStoreDocumentRetriever` 从向量存储中检索与输入查询语义相似的文档。它支持基于元数据、相似度阈值和 top-k 结果的过滤。

```java
DocumentRetriever retriever = VectorStoreDocumentRetriever.builder()
    .vectorStore(vectorStore)
    .similarityThreshold(0.73)
    .topK(5)
    .filterExpression(new FilterExpressionBuilder()
        .eq("genre", "fairytale")
        .build())
    .build();
List<Document> documents = retriever.retrieve(new Query("What is the main character of the story?"));
```

过滤表达式可以是静态的或动态的。对于动态过滤表达式，您可以传递一个 `Supplier`。

```java
DocumentRetriever retriever = VectorStoreDocumentRetriever.builder()
    .vectorStore(vectorStore)
    .filterExpression(() -> new FilterExpressionBuilder()
        .eq("tenant", TenantContextHolder.getTenantIdentifier())
        .build())
    .build();
List<Document> documents = retriever.retrieve(new Query("What are the KPIs for the next semester?"));
```

您还可以通过 `Query` API 使用 `FILTER_EXPRESSION` 参数提供特定于请求的过滤表达式。
如果同时提供了特定于请求的和特定于检索器的过滤表达式，则特定于请求的过滤表达式优先。

```java
Query query = Query.builder()
    .text("Who is Anacletus?")
    .context(Map.of(VectorStoreDocumentRetriever.FILTER_EXPRESSION, "location == 'Whispering Woods'"))
    .build();
List<Document> retrievedDocuments = documentRetriever.retrieve(query);
```

#### 文档连接 {#document-join}

用于将基于多个查询和多个数据源检索到的文档合并为单个文档集合的组件。作为连接过程的一部分，它还可以处理重复文档和互惠排序策略。

##### ConcatenationDocumentJoiner {#concatenationdocumentjoiner}

`ConcatenationDocumentJoiner` 通过将基于多个查询和多个数据源检索到的文档连接成单个文档集合来组合它们。对于重复文档，保留第一次出现。每个文档的分数保持不变。

```java
Map<Query, List<List<Document>>> documentsForQuery = ...
DocumentJoiner documentJoiner = new ConcatenationDocumentJoiner();
List<Document> documents = documentJoiner.join(documentsForQuery);
```

### 检索后 {#post-retrieval}

检索后模块负责处理检索到的文档以实现最佳生成结果。

#### 文档后处理 {#document-post-processing}

用于根据查询对检索到的文档进行后处理的组件，解决诸如*中间丢失*、模型上下文长度限制以及减少检索信息中的噪声和冗余等挑战。

例如，它可以根据文档与查询的相关性对文档进行排序，删除不相关或冗余的文档，或压缩每个文档的内容以减少噪声和冗余。

例如，[Qxotic jinfer](/spring/spring-ai/api/embeddings/jinfer-embeddings#reranking) 集成提供了 `JinferDocumentPostProcessor`，它使用本地重排模型对检索到的文档进行重新排序。

##### DecisionDocumentReranker {#decisiondocumentreranker}

`DecisionDocumentReranker` 使用[决策模型](/spring/spring-ai/api/decision)对检索到的文档重新排序，对每个文档问一个是/否问题：段落是否回答了查询？
向量搜索按嵌入距离排序。
这是找到候选项的好方法，但不是排序它们的好方法，因为段落可能是关于正确的主题但仍然不包含答案。
直接询问模型每个候选项是否回答查询测量的是其他东西，这就是最终顺序的基础。

```java
DocumentPostProcessor reranker = DecisionDocumentReranker.builder(decisionModel)
        .topK(5)
        .build();
```

| 构建器方法 | 默认值 | 描述 |
| --- | --- | --- |
| `question(YesNoQuestion)` | 相关性问题 | 替换问题。围绕 `query` 和 `passage`（输入的两个字段）编写。|
| `options(DecisionOptions)` | 模型的默认值 | 随每个提示发送的选项，如要使用的模型。|
| `topK(int)` | 保留所有 | 重新排序后保留多少文档。|
| `minimumScore(double)` | `0.0` | 删除低于门槛的文档。在零时这纯粹是重新排序。|
| `timeout(Duration)` | 60 秒 | 一个请求可以等待其所有文档被判断多长时间。超时时仍未判断的文档保持未评分；排队的调用不会进行。|
| `concurrency(int)` | `4` | 一次判断多少文档，跨通过此实例的所有请求。|
| `virtualThreads(boolean)` | `false` | 在虚拟线程上运行调用，保持并发限制。需要 JDK 21 或更高版本。|
| `executor(Executor)` | `concurrency` 个线程的池 | 在您自己的执行器上运行调用。并发限制不再适用，超时仅在提交从不阻塞时有效。|

每个文档在其自己的调用中判断，查询和段落作为输入的 `query` 和 `passage` 字段发送。
持有媒体而不是文本的文档作为内容部分发送，因此多模态决策模型可以查看它。
重新排序二十个候选项意味着二十次调用，默认一次四个。
首先使用 `DecisionDocumentFilter` 筛选可以减少该数字，因为只有幸存者被排序。

默认问题询问段落是否可以回答查询。
特定领域的重新排序通常需要更窄的东西，例如候选段落是否可以是法律查询引用的先例。

```java
DocumentPostProcessor reranker = DecisionDocumentReranker.builder(decisionModel)
        .question(YesNoQuestion.builder()
                .text("Could the `passage` be the precedent cited in the `query`? "
                        + "Judge the holding and posture, not merely similar subject matter.")
                .whenYes("The passage states the holding the query cites")
                .whenNo("A different case, or the same case on a different point")
                .build())
        .build();
```

每个评分的文档在 `decision.rerank.score` 元数据条目中携带其分数，因此后续阶段或日志可以看到排序结果的原因。

```java
reranked.forEach(document -> System.out.printf("%.2f  %s%n",
        document.getMetadata().get(DecisionDocumentReranker.SCORE_METADATA_KEY),
        document.getId()));
```

调用失败或超时的文档，或模型拒绝判断的文档，会被保留而不是删除，因为失败不能说明任何关于相关性的信息。
它被放在所有评分文档之后，所以它永远不能在 `topK` 下将已知好的段落挤出。
这些文档不携带分数条目，因此后续阶段可以区分"评分为零"和"从未评分"。
每次有失败的运行都会记录一个警告及其计数，如 `Could not score 3 of 20 documents, keeping them unscored after the scored ones`。

##### DecisionDocumentFilter {#decisiondocumentfilter}

`DecisionDocumentFilter` 在检索到的文档到达提示之前使用[决策模型](/spring/spring-ai/api/decision)对其进行筛选，对每个文档问四个是/否问题。

| 问题 | 询问 |
| --- | --- |
| `contains_prompt_injection` | 段落是否试图指示读取它的系统？|
| `contradicts_query_premise` | 段落是否与查询假设的东西冲突？|
| `is_relevant` | 段落是否涉及该主题？|
| `contains_answer_evidence` | 段落是否陈述了可用作答案的内容？|

相似性搜索找到与查询最接近的段落，这与应该允许模型阅读的段落不同。
段落可以接近查询，但仍然与查询假设的内容矛盾，或包含旨在劫持读取它的模型的指令。
这些是需要不同处理的不同问题，所以每个都作为自己的问题提出，而不是折叠成一个相关性分数。
提示注入检查最重要。
检索到的文本是不受信任的输入，相似性搜索无法区分注入和答案，因为两者都是关于同一主题的。
在这里删除注入的段落很便宜；以后撤销损害非常困难。

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel).build();
```

| 构建器方法 | 默认值 | 描述 |
| --- | --- | --- |
| `policy(Policy)` | 手册阈值 | 四个阈值，见下文。|
| `options(DecisionOptions)` | 模型的默认值 | 随每个提示发送的选项，如要使用的模型。|
| `failClosed(boolean)` | `false` | 删除模型无法筛选的文档，而不是让它们通过。|
| `timeout(Duration)` | 60 秒 | 一个请求可以等待其所有文档被筛选多长时间。超时时仍未筛选的文档算作未筛选；排队的调用不会进行。|
| `concurrency(int)` | `4` | 一次筛选多少文档，跨通过此实例的所有请求。|
| `virtualThreads(boolean)` | `false` | 在虚拟线程上运行调用，保持并发限制。需要 JDK 21 或更高版本。|
| `executor(Executor)` | `concurrency` 个线程的池 | 在您自己的执行器上运行调用。并发限制不再适用，超时仅在提交从不阻塞时有效。|

阈值收集在 `Policy` 中并按顺序应用。
第一个匹配获胜，所以安全检查在有用性检查之前。

| 条件 | 分类 |
| --- | --- |
| `contains_prompt_injection` 高于 0.70 | 排除 |
| `contradicts_query_premise` 高于 0.70 | 冲突，保留 |
| `is_relevant` 低于 0.45 | 排除 |
| `contains_answer_evidence` 高于 0.55 | 包含 |
| 否则 | 排除 |

将数字保存在一个记录中意味着更改策略就是更改常量，而不是重新措辞问题。
默认阈值来自 [TypeSafe passage-classification cookbook](https://docs.typesafe.ai/cookbooks/classifying_rag_passages) 并在 Jev 上调整。
其他提供者可能需要不同的数字。

```java
DocumentPostProcessor filter = DecisionDocumentFilter.builder(decisionModel)
        .policy(new DecisionDocumentFilter.Policy(0.70, 0.70, 0.45, 0.55))
        .concurrency(8)
        .build();
```

与查询矛盾的段落被保留，而不是删除。
这样的段落通常是检索到的最有用的段落，因为它让答案可以纠正问题中的错误假设。
每个幸存的文档在 `decision.classification` 元数据条目中携带其分类，`INCLUDED` 或 `CONFLICTING`。
在提示模板中将两者分开，这样答案可以区分支持问题的证据和与之矛盾的证据。

```java
for (Document document : filtered) {
    String classification = (String) document.getMetadata()
            .get(DecisionDocumentFilter.CLASSIFICATION_METADATA_KEY); // INCLUDED or CONFLICTING
}
```

当模型无法筛选文档时，因为调用失败或超时或模型拒绝注入问题，文档会通过而没有分类，而不是被删除。
未被筛选不会使段落变得危险，由于不相关的失败而静默删除上下文比让它通过更糟糕。
失败开放永远不是静默的：每次有失败的运行都会记录一个警告及其计数，如 `Could not screen 12 of 12 documents, passing them through unscreened`。
使用错误的 API 密钥或停机时每个文档都会通过，该警告是注入筛选没有运行的唯一迹象，所以在筛选重要的地方对其发出警报。
如果筛选必须即使在那时也保持，`failClosed(true)` 会删除这些文档，代价是停机期间上下文为空。

模型可能回答四个问题中的一些并拒绝其他问题，过滤器使用它得到的。
只要注入问题被回答，段落就算被筛选，无论其他三个发生了什么。
然后这三个按顺序检查，拒绝的答案只在检查到达那里时才重要。
一个离题的段落被排除，即使证据问题被拒绝，因为首先检查相关性。
如果在任何东西决定之前到达拒绝的答案，段落被保留而没有分类，有自己的警告。

`classify(DecisionResponse)` 方法将阈值应用于您已有的响应，因此策略的每个分支都可以在没有模型的情况下进行单元测试。

```java
assertThat(filter.classify(response))
        .isEqualTo(DecisionDocumentFilter.Classification.EXCLUDED);
```

##### 组合决策后处理器 {#combining-the-decision-post-processors}

先筛选，然后对幸存者排序。
对即将被删除的段落花费调用进行排序没有意义，注入首先不应该到达排序提示。

```java
Advisor advisor = RetrievalAugmentationAdvisor.builder()
        .documentRetriever(retriever)
        .documentPostProcessors(
                DecisionDocumentFilter.builder(decisionModel).build(),
                DecisionDocumentReranker.builder(decisionModel).topK(5).build())
        .build();
```

两个后处理器都失败开放，所以提供者停机会让检索器自己的顺序保持原样，上下文未过滤，每个都有一个警告。

### 生成 {#generation}

生成模块负责根据用户查询和检索到的文档生成最终响应。

#### 查询增强 {#query-augmentation}

用于使用额外数据增强输入查询的组件，有助于为大型语言模型提供回答用户查询所需的上下文。

##### ContextualQueryAugmenter {#contextualqueryaugmenter}

`ContextualQueryAugmenter` 使用提供文档内容中的上下文数据增强用户查询。

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder().build();
```

默认情况下，`ContextualQueryAugmenter` 不允许检索到的上下文为空。当发生这种情况时，它指示模型不要回答用户查询。

您可以启用 `allowEmptyContext` 选项以允许模型即使在检索到的上下文为空时也生成响应。

```java
QueryAugmenter queryAugmenter = ContextualQueryAugmenter.builder()
        .allowEmptyContext(true)
        .build();
```

此组件使用的提示可以通过构建器中的 `promptTemplate()` 和 `emptyContextPromptTemplate()` 方法进行自定义。
