# Embeddings Model API {#EmbeddingModel}

Embeddings 是文本、图像或视频的数值表示，用于捕获输入之间的关系。

Embeddings 通过将文本、图像和视频转换为浮点数数组（称为向量）来工作。
这些向量被设计用于捕获文本、图像和视频的含义。
Embedding 数组的长度称为向量的维度。

通过计算两段文本的向量表示之间的数值距离，应用程序可以确定用于生成 embedding 向量的对象之间的相似性。

`EmbeddingModel` 接口旨在与 AI 和机器学习中的 embedding 模型进行简单集成。
其主要功能是将文本转换为数值向量，通常称为 embeddings。
这些 embeddings 对于语义分析和文本分类等各种任务至关重要。

EmbeddingModel 接口的设计围绕两个主要目标：

- **可移植性**：此接口确保跨各种 embedding 模型的轻松适应性。
  它允许开发者以最小的代码更改在不同的 embedding 技术或模型之间切换。
  这种设计符合 Spring 模块化和可互换性的理念。
- **简单性**：EmbeddingModel 简化了将文本转换为 embeddings 的过程。
  通过提供 `embed(String text)` 和 `embed(Document document)` 等简单方法，它消除了处理原始文本数据和 embedding 算法的复杂性。这种设计选择使开发者，特别是 AI 新手，更容易在其应用程序中使用 embeddings，而无需深入了解底层机制。

## API 概述 {#api-overview}

Embedding Model API 建立在通用的 [Spring AI Model API](https://github.com/spring-projects/spring-ai/tree/main/spring-ai-model/src/main/java/org/springframework/ai/model) 之上，它是 Spring AI 库的一部分。
因此，EmbeddingModel 接口扩展了 `Model` 接口，该接口提供了与 AI 模型交互的标准方法集。`EmbeddingRequest` 和 `EmbeddingResponse` 类从 `ModelRequest` 和 `ModelResponse` 扩展，分别用于封装 embedding 模型的输入和输出。

Embedding API 进而被更高级别的组件用于为特定的 embedding 模型实现 Embedding Models，如 OpenAI、Titan、Ollie 等。

以下图表说明了 Embedding API 及其与 Spring AI Model API 和 Embedding Models 的关系：

![embeddings api](/spring/spring-ai/images/embeddings-api.jpg)

### EmbeddingModel {#embeddingmodel}

本节提供 `EmbeddingModel` 接口和相关类的指南。

```java
public interface EmbeddingModel extends Model<EmbeddingRequest, EmbeddingResponse> {

	@Override
	EmbeddingResponse call(EmbeddingRequest request);

	/**
	 * 将给定文档的内容嵌入到向量中。
	 * @param document 要嵌入的文档。
	 * @return 嵌入向量。
	 */
	float[] embed(Document document);

	/**
	 * 从 Document 中提取要用于嵌入的文本内容。
	 * 默认情况下，返回 Document.getText()。支持
	 * MetadataMode 的实现应覆盖此方法以返回
	 * Document.getFormattedContent(MetadataMode)，以便在配置时
	 * 将元数据包含在发送到 embedding API 的文本中。
	 */
	default String getEmbeddingContent(Document document) {
		return document.getText();
	}

	/**
	 * 将给定文本嵌入到向量中。
	 * @param text 要嵌入的文本。
	 * @return 嵌入向量。
	 */
	default float[] embed(String text) {
		Assert.notNull(text, "Text must not be null");
		return this.embed(List.of(text)).iterator().next();
	}

	/**
	 * 将一批文本嵌入到向量中。
	 * @param texts 要嵌入的文本列表。
	 * @return 嵌入向量列表的列表。
	 */
	default List<float[]> embed(List<String> texts) {
		Assert.notNull(texts, "Texts must not be null");
		return this.call(new EmbeddingRequest(texts, EmbeddingOptions.EMPTY))
			.getResults()
			.stream()
			.map(Embedding::getOutput)
			.toList();
	}

	/**
	 * 将一批文本嵌入到向量中并返回 {@link EmbeddingResponse}。
	 * @param texts 要嵌入的文本列表。
	 * @return embedding 响应。
	 */
	default EmbeddingResponse embedForResponse(List<String> texts) {
		Assert.notNull(texts, "Texts must not be null");
		return this.call(new EmbeddingRequest(texts, EmbeddingOptions.EMPTY));
	}

	/**
	 * @return 嵌入向量的维度数。它是特定于生成的。
	 */
	default int dimensions() {
		return embed("Test String").size();
	}

}
```

embed 方法提供了将文本转换为 embeddings 的各种选项，可容纳单个字符串、结构化的 `Document` 对象或批量文本。

提供了多个用于嵌入文本的快捷方法，包括 `embed(String text)` 方法，它接受单个字符串并返回相应的 embedding 向量。
所有快捷方法都是围绕 `call` 方法实现的，该方法是调用 embedding 模型的主要方法。

`getEmbeddingContent(Document)` 方法控制在嵌入之前如何从 `Document` 中提取文本。
默认情况下它返回 `Document.getText()`，但支持 `MetadataMode` 的 embedding 模型实现（如 OpenAI 或 Mistral AI）会覆盖此方法以返回 `Document.getFormattedContent(MetadataMode)`，确保在配置时将文档元数据包含在发送到 embedding API 的文本中。
此方法由 vector stores 依赖的批量嵌入路径使用。

通常，embedding 返回浮点数列表，表示数值向量格式的 embeddings。

`embedForResponse` 方法提供更全面的输出，可能包含关于 embeddings 的附加信息。

dimensions 方法是开发者快速确定 embedding 向量大小的便捷工具，这对于理解 embedding 空间和后续处理步骤很重要。

#### EmbeddingRequest {#embeddingrequest}

`EmbeddingRequest` 是一个 `ModelRequest`，接受文本对象列表和可选的 embedding 请求选项。
以下列表显示了 EmbeddingRequest 类的截断版本，省略了构造函数和其他实用方法：

```java
public class EmbeddingRequest implements ModelRequest<List<String>> {
	private final List<String> inputs;
	private final EmbeddingOptions options;
	// 省略其他方法
}
```

#### EmbeddingResponse {#embeddingresponse}

`EmbeddingResponse` 类的结构如下：

```java
public class EmbeddingResponse implements ModelResponse<Embedding> {

	private List<Embedding> embeddings;
	private EmbeddingResponseMetadata metadata = new EmbeddingResponseMetadata();
	// 省略其他方法
}
```

`EmbeddingResponse` 类保存 AI 模型的输出，每个 `Embedding` 实例包含来自单个文本输入的结果向量数据。

`EmbeddingResponse` 类还携带关于 AI 模型响应的 `EmbeddingResponseMetadata` 元数据。

#### Embedding {#embedding}

`Embedding` 表示单个 embedding 向量。

```java
public class Embedding implements ModelResult<float[]> {
	private float[] embedding;
	private Integer index;
	private EmbeddingResultMetadata metadata;
	// 省略其他方法
}
```

## 可用实现 {#available-implementations}

在内部，各种 `EmbeddingModel` 实现使用不同的低级库和 API 来执行嵌入任务。以下是一些可用的 `EmbeddingModel` 实现：

- [Spring AI OpenAI Embeddings](/spring/spring-ai/api/embeddings/openai-embeddings)
- [Spring AI Ollama Embeddings](/spring/spring-ai/api/embeddings/ollama-embeddings)
- [Spring AI Transformers (ONNX) Embeddings](/spring/spring-ai/api/embeddings/onnx)
- [Qxotic jinfer Embeddings](/spring/spring-ai/api/embeddings/jinfer-embeddings)（JVM 内本地推理）
- [Spring AI PostgresML Embeddings](/spring/spring-ai/api/embeddings/postgresml-embeddings)
- [Spring AI Bedrock Cohere Embeddings](/spring/spring-ai/api/embeddings/bedrock-cohere-embedding)
- [Spring AI Bedrock Titan Embeddings](/spring/spring-ai/api/embeddings/bedrock-titan-embedding)
- [Spring AI VertexAI Embeddings](/spring/spring-ai/api/embeddings/vertexai-embeddings-text)
- [Spring AI Mistral AI Embeddings](/spring/spring-ai/api/embeddings/mistralai-embeddings)
