# Qxotic jinfer Embeddings

[jinfer](https://qxotic.ai/jinfer) 是来自 [Qxotic AI](https://qxotic.ai) 项目的纯 JVM 推理引擎。
它在您应用程序的 JVM 中运行 GGUF embedding 和重排序模型，无需单独的推理服务器或外部服务。

Spring AI 应用程序通过两个类使用 jinfer：

- `JinferEmbeddingModel` 实现 Spring AI 的 `EmbeddingModel`。
- `JinferDocumentPostProcessor` 实现 RAG `DocumentPostProcessor` 并使用本地重排序模型对检索到的文档进行重排序。请参阅 [重排序](#reranking)。

::: info 注意
jinfer Spring AI 集成是由 Qxotic AI 项目维护的外部模块，不是 Spring AI 仓库的一部分。
其构件发布到 Maven Central，位于 `com.qxotic` 组下。
:::

## 前提条件 {#prerequisites}

jinfer embedding 模型与 [jinfer chat 模型](/spring/spring-ai/api/chat/jinfer-chat#_prerequisites) 有相同的要求：

- Java 25 或更高版本。
- JVM 标志 `--add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED`。
- Spring Boot 4.1 和 Spring AI 2.0。

模型配置为本地 `.gguf` 路径或[模型引用](/spring/spring-ai/api/chat/jinfer-chat#_model_references)，如 `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0`。
模型引用在首次使用时下载并缓存。

### 支持的模型 {#supported-models}

|   |   |   |
| --- | --- | --- |
| 模型 | 构件 | 说明 |
| [Qwen3-Embedding](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B-GGUF)（0.6B、4B、8B） | `jinfer-qwen3` | Matryoshka 训练：输出维度可以按请求减少。 |
| [LFM2.5-Embedding-350M](https://huggingface.co/LiquidAI/LFM2.5-Embedding-350M-GGUF) | `jinfer-lfm2` | 固定输出维度。 |
| [Qwen3-Reranker](https://huggingface.co/mradermacher/Qwen3-Reranker-0.6B-GGUF) | `jinfer-qwen3` | 重排序器。分数是 `[0, 1]` 范围内的概率。 |
| [LFM2.5-ColBERT-350M](https://huggingface.co/LiquidAI/LFM2.5-ColBERT-350M-GGUF) | `jinfer-lfm2` | 重排序器。分数是无界的 MaxSim 总和。 |

`jinfer-models-all` 包含所有模型系列。

## 自动配置 {#auto-configuration}

添加 jinfer Spring Boot starter 和您需要的模型系列。
按照 [jinfer chat 模型](/spring/spring-ai/api/chat/jinfer-chat#_auto_configuration) 文档中所示导入两个 BOM。

::: code-group
```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-qwen3</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation platform('org.springframework.ai:spring-ai-bom:2.0.1')
    implementation platform('com.qxotic:jinfer-bom:0.3.1')
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-qwen3'
}
```
:::

可选的 `jam-native` 和 `jam-vector` 运行时依赖可以加速推理。
请参阅 [可选矩阵乘法后端](/spring/spring-ai/api/chat/jinfer-chat#_optional_matrix_multiplication_backends)。

### Embedding 属性 {#embedding-properties}

::: info 注意
与 chat 模型不同，jinfer embedding 模型必须使用 `spring.ai.model.embedding=jinfer` 显式选择。
仅配置 `spring.ai.jinfer.embedding.model` 不会启用它。
:::

前缀 `spring.ai.jinfer.embedding` 是 jinfer embedding 模型的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.model.embedding | 选择 embedding 提供者。设置为 `jinfer`。 | \- |
| spring.ai.jinfer.embedding.model | **必需。** 本地 GGUF 路径或模型引用，例如 `Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0`。 | \- |
| spring.ai.jinfer.embedding.context-capacity | 批处理窗口，以及每个嵌入文本的最大长度（以 Token 为单位）。较大的值可以在一次前向传递中容纳更多文本并接受更长的文本，但会使用更多内存。`0` 使用模型的最大上下文长度。 | `2048` |

```yaml
spring:
  ai:
    model:
      embedding: jinfer
    jinfer:
      embedding:
        model: Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0
        context-capacity: 2048
```

chat 和 embedding 模型可以并排配置。
例如，RAG 应用程序可以在单个 JVM 中运行其 chat 模型、embedding 模型和内存中的 `SimpleVectorStore`。

## 运行时选项 {#embedding-options}

`JinferEmbeddingModel` 接受标准的 Spring AI `EmbeddingOptions`：

- `dimensions` 将向量截断为较小的大小并再次进行 L2 归一化。这仅适用于 Matryoshka 训练的模型：Qwen3-Embedding 接受从 32 到其原始维度的任何大小。具有固定输出维度的模型会拒绝此选项，而不是返回截断的前缀。
- `model` 必须是已加载的模型，或未设置。每个实例绑定到一个 GGUF 文件。

```java
EmbeddingResponse response = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        EmbeddingOptions.builder().dimensions(256).build()));
```

`JinferEmbeddingModel` 批量处理输入：一次前向传递可以同时嵌入多个文本。
因此，摄取数百个 RAG 块只需要几次传递，而不是每个块一次传递。
返回的使用情况中的 Token 计数来自模型的真实分词器，而不是估计值。

`JinferEmbeddingModel` 记录 Spring AI 的标准 embedding 模型观察，使用 `jinfer` 提供者名称。

## 重排序 {#reranking}

重排序器根据每个检索到的文档是否真正回答了查询来对其进行评分，而不是根据嵌入相似性。
`JinferDocumentPostProcessor` 实现 RAG `DocumentPostProcessor` 接口并运行本地重排序模型。

### 重排序属性 {#reranking-properties}

当设置 `spring.ai.jinfer.rerank.model` 时，会创建重排序器 bean。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.jinfer.rerank.model | 重排序器的本地 GGUF 路径或模型引用，例如 `mradermacher/Qwen3-Reranker-0.6B-GGUF:Q8_0`。设置它会创建 bean。 | \- |
| spring.ai.jinfer.rerank.context-capacity | 查询和文档一起的最大长度（以 Token 为单位）。`0` 使用模型的最大上下文长度。 | `2048` |
| spring.ai.jinfer.rerank.instruction | 给重排序器的任务指令。未设置时，使用模型卡片中的措辞。 | \- |
| spring.ai.jinfer.rerank.top-k | 仅保留最好的 `top-k` 个文档。`0` 保留所有文档。 | `0` |
| spring.ai.jinfer.rerank.min-score | 丢弃得分低于此值的文档。Qwen3-Reranker 分数是概率，其中 `0.5` 意味着模型会回答"是"。LFM2.5-ColBERT 分数是无界的，因此仅将它们用于排名或相对阈值。 | \- |

### 在 RAG 管道中使用重排序器 {#using-the-reranker-in-a-rag-pipeline}

将自动配置的 `DocumentPostProcessor` 添加到 `RetrievalAugmentationAdvisor`：

```java
@Bean
RetrievalAugmentationAdvisor ragAdvisor(VectorStore vectorStore, DocumentPostProcessor reranker) {
    return RetrievalAugmentationAdvisor.builder()
        .documentRetriever(VectorStoreDocumentRetriever.builder()
            .vectorStore(vectorStore)
            .topK(20)                       // 大量检索...
            .build())
        .documentPostProcessors(reranker)   // ... 然后让重排序器保留最好的
        .build();
}
```

返回的文档按最佳排序。
每个文档的 `getScore()` 包含重排序器的相关性分数，它替换了向量存储的相似性分数。
分数相等的文档保持其原始顺序。
一次调用中的所有文档共享处理后的查询前缀，因此查询只处理一次，而不是每个文档处理一次。

## 手动配置 {#manual-configuration}

要在没有 Spring Boot 自动配置的情况下使用 jinfer，请依赖 `com.qxotic:jinfer-spring-ai` 和您需要的模型系列。
对于重排序，还需添加 `org.springframework.ai:spring-ai-rag`。

```java
try (var embeddingModel = JinferEmbeddingModel.builder()
            .model("Qwen/Qwen3-Embedding-0.6B-GGUF:Q8_0")   // 或 .modelPath(Path.of("embed.gguf"))
            .contextCapacity(2048)
            .build();
     var reranker = JinferDocumentPostProcessor.builder()
            .model("mradermacher/Qwen3-Reranker-0.6B-GGUF:Q8_0")
            .topK(1)
            .build()) {

    float[] vector = embeddingModel.embed("How do I reset my password?");
    System.out.println("Dimensions: " + vector.length);

    List<Document> ranked = reranker.process(new Query("How do I reset my password?"), List.of(
            new Document("Use the password reset link on the sign-in page."),
            new Document("Standard shipping takes three business days.")));
}
```

当您自己构建模型时，您的应用程序拥有它们：使用 try-with-resources 或在关闭时关闭它们。

每个实例一次处理一个请求。
对于并行处理，构建多个实例：操作系统的页面缓存在它们之间共享内存映射的权重。
或者，将权重加载到您的代码管理的 arena 中，使用 `model(loaded)` 构建，并使用 `fork()` 创建额外的管道。

## 相关页面 {#related-pages}

- [Qxotic jinfer Chat](/spring/spring-ai/api/chat/jinfer-chat)
- [检索增强生成](/spring/spring-ai/api/retrieval-augmented-generation)
- [示例：单个 JVM 中的本地 RAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)
