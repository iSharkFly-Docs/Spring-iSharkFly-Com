# Image Model API {#ImageModel}

`Spring Image Model API` 被设计为一个简单且可移植的接口，用于与各种专门用于图像生成的 [AI 模型](/spring/spring-ai/concepts#_models) 交互，使开发者能够以最少的代码更改在不同的图像相关模型之间切换。
这种设计符合 Spring 的模块化和可互换性理念，确保开发者能够快速适应其应用程序以使用与图像处理相关的不同 AI 功能。

此外，借助 `ImagePrompt` 用于输入封装和 `ImageResponse` 用于输出处理等配套类，Image Model API 统一了与专门用于图像生成的 AI 模型的通信。
它管理请求准备和响应解析的复杂性，为图像生成功能提供直接且简化的 API 交互。

Spring Image Model API 建立在 Spring AI `Generic Model API` 之上，提供特定于图像的抽象和实现。

## API 概述 {#api-overview}

本节提供 Spring Image Model API 接口和相关类的指南。

## Image Model {#image-model}

这是 [ImageModel](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageModel.java) 接口定义：

```java
@FunctionalInterface
public interface ImageModel extends Model<ImagePrompt, ImageResponse> {

	ImageResponse call(ImagePrompt request);

}
```

### ImagePrompt {#imageprompt}

[ImagePrompt](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImagePrompt.java) 是一个 `ModelRequest`，封装了 [ImageMessage](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageMessage.java) 对象列表和可选的模型请求选项。
以下列表显示了 `ImagePrompt` 类的截断版本，省略了构造函数和其他实用方法：

```java
public class ImagePrompt implements ModelRequest<List<ImageMessage>> {

    private final List<ImageMessage> messages;

	private ImageOptions imageModelOptions;

    @Override
	public List<ImageMessage> getInstructions() {...}

	@Override
	public ImageOptions getOptions() {...}

    // 省略构造函数和实用方法
}
```

#### ImageMessage {#imagemessage}

`ImageMessage` 类封装了要使用的文本以及该文本在影响生成图像时应具有的权重。对于支持权重的模型，权重可以是正数或负数。

```java
public class ImageMessage {

	private String text;

	private Float weight;

    public String getText() {...}

	public Float getWeight() {...}

   // 省略构造函数和实用方法
}
```

#### ImageOptions {#imageoptions}

表示可以传递给图像生成模型的选项。`ImageOptions` 接口扩展了 `ModelOptions` 接口，用于定义一些可以传递给 AI 模型的可移植选项。

`ImageOptions` 接口定义如下：

```java
public interface ImageOptions extends ModelOptions {

	Integer getN();

	String getModel();

	Integer getWidth();

	Integer getHeight();

	String getResponseFormat(); // openai - url or base64 : stability ai byte[] or base64

}
```

此外，每个特定模型的 ImageModel 实现都可以有自己的选项传递给 AI 模型。例如，OpenAI 图像生成模型有自己的选项，如 `quality`、`style` 等。

这是一个强大的功能，允许开发者在启动应用程序时使用特定模型的选项，然后在运行时使用 `ImagePrompt` 覆盖它们。

### ImageResponse {#imageresponse}

`ImageResponse` 类的结构如下：

```java
public class ImageResponse implements ModelResponse<ImageGeneration> {

	private final ImageResponseMetadata imageResponseMetadata;

	private final List<ImageGeneration> imageGenerations;

	@Override
	public ImageGeneration getResult() {
		// 获取第一个结果
	}

	@Override
	public List<ImageGeneration> getResults() {...}

	@Override
	public ImageResponseMetadata getMetadata() {...}

    // 省略其他方法

}
```

[ImageResponse](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageResponse.java) 类保存 AI 模型的输出，每个 `ImageGeneration` 实例包含单个提示可能产生的多个输出之一。

`ImageResponse` 类还携带一个 `ImageResponseMetadata` 对象，保存有关 AI 模型响应的元数据。

### ImageGeneration {#imagegeneration}

最后，[ImageGeneration](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageGeneration.java) 类从 `ModelResult` 扩展，表示输出响应和与此结果相关的元数据：

```java
public class ImageGeneration implements ModelResult<Image> {

	private ImageGenerationMetadata imageGenerationMetadata;

	private Image image;

    @Override
	public Image getOutput() {...}

	@Override
	public ImageGenerationMetadata getMetadata() {...}

    // 省略其他方法

}
```

## 可用实现 {#available-implementations}

以下模型提供商提供了 `ImageModel` 实现：

- [OpenAI Image Generation](/spring/spring-ai/api/image/openai-image)
- [StabilityAI Image Generation](/spring/spring-ai/api/image/stabilityai-image)
- [Google GenAI Image Generation](/spring/spring-ai/api/image/google-genai-image)
