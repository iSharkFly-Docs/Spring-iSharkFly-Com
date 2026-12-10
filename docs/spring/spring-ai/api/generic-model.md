# Generic Model API {#generic-model-api}

为了为所有 AI 模型提供基础，创建了 Generic Model API。
这使得通过遵循通用模式可以轻松地为 Spring AI 贡献新的 AI 模型支持。
以下章节将介绍此 API。

## 类图 {#class-diagram}

![spring ai generic model api](/spring/spring-ai/images/spring-ai-generic-model-api.jpg)

## Model {#model}

`Model` 接口提供了一个用于调用 AI 模型的通用 API。它被设计为通过抽象发送请求和接收响应的过程来处理与各种类型 AI 模型的交互。该接口使用 Java 泛型来适应不同类型的请求和响应，增强了跨不同 AI 模型实现的灵活性和适应性。

接口定义如下：

```java
public interface Model<TReq extends ModelRequest<?>, TRes extends ModelResponse<?>> {

	/**
	 * 执行对 AI 模型的方法调用。
	 * @param request 要发送到 AI 模型的请求对象
	 * @return 来自 AI 模型的响应
	 */
	TRes call(TReq request);

}
```

## StreamingModel {#streamingmodel}

`StreamingModel` 接口提供了一个用于调用具有流式响应的 AI 模型的通用 API。它抽象了发送请求和接收流式响应的过程。该接口使用 Java 泛型来适应不同类型的请求和响应，增强了跨不同 AI 模型实现的灵活性和适应性。

```java
public interface StreamingModel<TReq extends ModelRequest<?>, TResChunk extends ModelResponse<?>> {

	/**
	 * 执行对 AI 模型的方法调用。
	 * @param request 要发送到 AI 模型的请求对象
	 * @return 来自 AI 模型的流式响应
	 */
	Flux<TResChunk> stream(TReq request);

}
```

## ModelRequest {#modelrequest}

`ModelRequest` 接口表示对 AI 模型的请求。它封装了与 AI 模型交互所需的必要信息，包括指令或输入（泛型类型 `T`）和额外的模型选项。它提供了一种标准化的方式向 AI 模型发送请求，确保所有必要的细节都被包含并且可以轻松管理。

```java
public interface ModelRequest<T> {

	/**
	 * 检索 AI 模型所需的指令或输入。
	 * @return AI 模型所需的指令或输入
	 */
	T getInstructions(); // 必需输入

	/**
	 * 检索 AI 模型交互的可定制选项。
	 * @return AI 模型交互的可定制选项
	 */
	ModelOptions getOptions();

}
```

## ModelOptions {#modeloptions}

`ModelOptions` 接口表示 AI 模型交互的可定制选项。这个标记接口允许指定各种设置和参数，可以影响 AI 模型的行为和输出。它被设计为在不同的 AI 场景中提供灵活性和适应性，确保 AI 模型可以根据特定要求进行微调。

```java
public interface ModelOptions {

}
```

## ModelResponse {#modelresponse}

`ModelResponse` 接口表示从 AI 模型接收的响应。此接口提供访问 AI 模型生成的主要结果或结果列表的方法，以及响应元数据。它作为封装和管理 AI 模型输出的标准化方式，确保生成的信息可以轻松检索和处理。

```java
public interface ModelResponse<T extends ModelResult<?>> {

	/**
	 * 检索 AI 模型的结果。
	 * @return AI 模型生成的结果
	 */
	T getResult();

	/**
	 * 检索 AI 模型生成的输出列表。
	 * @return 生成的输出列表
	 */
	List<T> getResults();

	/**
	 * 检索与 AI 模型响应相关的响应元数据。
	 * @return 响应元数据
	 */
	ResponseMetadata getMetadata();

}
```

## ModelResult {#modelresult}

`ModelResult` 接口提供访问 AI 模型主要输出和与此结果相关的元数据的方法。它被设计为提供一种标准化和全面的方式来处理和解释 AI 模型生成的输出。

```java
public interface ModelResult<T> {

	/**
	 * 检索 AI 模型生成的输出。
	 * @return AI 模型生成的输出
	 */
	T getOutput();

	/**
	 * 检索与 AI 模型结果相关的元数据。
	 * @return 与结果相关的元数据
	 */
	ResultMetadata getMetadata();

}
```
