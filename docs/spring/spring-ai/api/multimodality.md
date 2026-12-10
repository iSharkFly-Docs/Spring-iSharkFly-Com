# Multimodality API {#Multimodality}

> "自然相连的所有事物都应该结合起来教授" - John Amos Comenius，《世界图解》，1658

人类同时处理跨多种数据输入模式的知识。
我们学习的方式、我们的经历都是多模态的。
我们不仅仅有视觉、仅仅有音频和仅仅有文本。

与这些原则相反，机器学习通常专注于为处理单一模态而定制的专门模型。
例如，我们为语音合成或语音识别等任务开发了音频模型，为物体检测和分类等任务开发了计算机视觉模型。

然而，新一波多模态大型语言模型开始出现。
例如 OpenAI 的 GPT、Google 的 Gemini、Anthropic 的 Claude，以及开源的 Llama、LLaVA 和 BakLLaVA，它们能够接受多种输入，包括文本、图像、音频和视频，并通过整合这些输入生成文本响应。

::: info 注意
多模态大型语言模型（LLM）功能使模型能够处理和生成与其他模态（如图像、音频或视频）结合的文本。
:::

## Spring AI 多模态 {#spring-ai-multimodality}

多模态指的是模型同时理解和处理来自各种来源的信息的能力，包括文本、图像、音频和其他数据格式。

Spring AI Message API 提供了支持多模态 LLM 所需的所有抽象。

![Spring AI Message API](/spring/spring-ai/images/spring-ai-message-api.jpg)

UserMessage 的 `content` 字段主要用于文本输入，而可选的 `media` 字段允许添加一个或多个不同模态的附加内容，如图像、音频和视频。
`MimeType` 指定模态类型。
根据使用的 LLM，`Media` 数据字段可以是作为 `Resource` 对象的原始媒体内容，也可以是内容的 `URI`。

::: info 注意
media 字段目前仅适用于用户输入消息（例如 `UserMessage`）。它对系统消息没有意义。`AssistantMessage` 包含 LLM 响应，仅提供文本内容。要生成非文本媒体输出，您应该使用专门的单模态模型之一。
:::

例如，我们可以将以下图片（`multimodal.test.png`）作为输入，并要求 LLM 解释它看到了什么。

![Multimodal Test Image](/spring/spring-ai/images/multimodal.test.png)

对于大多数多模态 LLM，Spring AI 代码看起来像这样：

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = UserMessage.builder()
    .text("Explain what do you see in this picture?") // content
    .media(new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource)) // media
    .build();

ChatResponse response = chatModel.call(new Prompt(this.userMessage));
```

或使用流式 [ChatClient](/spring/spring-ai/api/chatclient) API：

```java
String response = ChatClient.create(chatModel).prompt()
		.user(u -> u.text("Explain what do you see on this picture?")
				    .media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png")))
		.call()
		.content();
```

并产生如下响应：

> 这是一张水果碗的图片，设计简单。碗由金属制成，弯曲的线边形成开放式结构，使水果从各个角度都可见。碗内有两根黄色香蕉放在看起来像红苹果的上面。香蕉略微过熟，从果皮上的棕色斑点可以看出。碗顶部有一个金属环，可能用作提手。碗放置在一个平面上，中性色背景提供了碗内水果的清晰视图。

Spring AI 为以下聊天模型提供多模态支持：

- [Anthropic Claude](/spring/spring-ai/api/chat/anthropic-chat#_multi_modal_support)
- [AWS Bedrock Converse](/spring/spring-ai/api/chat/bedrock-converse#_multimodal)
- [Mistral AI（例如 Mistral Pixtral 模型）](/spring/spring-ai/api/chat/mistralai-chat#_multimodal)
- [Ollama（例如 LLaVA](/spring/spring-ai/api/chat/ollama-chat#_multimodal)
- [OpenAI（例如 GPT 模型）](/spring/spring-ai/api/chat/openai-chat#_multimodal)
- [Google Gemini](/spring/spring-ai/api/chat/google-genai-chat#_multimodal)
- [Qxotic jinfer（例如 Gemma 4](/spring/spring-ai/api/chat/jinfer-chat#_multimodal)
