# Prompts {#prompts}

Prompts 是引导 AI 模型生成特定输出的输入。
这些 prompts 的设计和措辞显著影响模型的响应。

在与 Spring AI 中 AI 模型交互的最低级别，处理 prompts 有点类似于在 Spring MVC 中管理"视图"。
这涉及创建带有动态内容占位符的大量文本。
然后根据用户请求或应用程序中的其他代码替换这些占位符。
另一个类比是包含某些表达式占位符的 SQL 语句。

随着 Spring AI 的发展，它将引入与 AI 模型交互的更高级别抽象。
本节中描述的基础类在其角色和功能上可以比作 JDBC。
例如，`ChatModel` 类类似于 JDK 中的核心 JDBC 库。
`ChatClient` 类可以比作 `JdbcClient`，它建立在 `ChatModel` 之上，并通过 `Advisor` 提供更高级的构造，
以考虑与模型的过去交互，用额外的上下文文档增强 prompt，并引入代理行为。

prompts 的结构随着时间的推移在 AI 领域不断演变。
最初，prompts 是简单的字符串。
随着时间的推移，它们增长到包含特定输入的占位符，如"USER:"，AI 模型能够识别这些占位符。
OpenAI 通过在 AI 模型处理之前将多个消息字符串分类为不同的角色，为 prompts 引入了更多结构。

## API 概述 {#api-overview}

### Prompt {#prompt}

通常使用接受 `Prompt` 实例并返回 `ChatResponse` 的 `ChatModel` 的 `call()` 方法。

`Prompt` 类作为有组织的 `Message` 对象系列和请求 `ChatOptions` 的容器。
每个 `Message` 在 prompt 中体现独特的角色，在其内容和意图上有所不同。
这些角色可以包含各种元素，从用户查询到 AI 生成的响应再到相关背景信息。
这种安排能够与 AI 模型进行复杂详细的交互，因为 prompt 由多个消息构成，每个消息都被分配在对话中扮演特定角色。

以下是 Prompt 类的截断版本，为简洁起见省略了构造函数和实用方法：

```java
public class Prompt implements ModelRequest<List<Message>> {

    private final List<Message> messages;

    private ChatOptions chatOptions;
}
```

#### 便捷方法 {#convenience-methods}

`Prompt` 类提供了几个按角色访问消息的便捷方法：

**单个消息访问：**

- `getUserMessage()`：返回 prompt 中最后一个用户消息，如果不存在则返回空的 `UserMessage`
- `getSystemMessage()`：返回 prompt 中第一个系统消息，如果不存在则返回空的 `SystemMessage`
- `getLastUserOrToolResponseMessage()`：返回最后一个用户或工具响应消息，对于对话连续性很有用

**多个消息访问：**

- `getUserMessages()`：返回 prompt 中所有用户消息的列表，保持其顺序
- `getSystemMessages()`：返回 prompt 中所有系统消息的列表，保持其顺序

这些方法在处理多轮对话或需要按角色处理消息时特别有用。

### Message {#message}

`Message` 接口封装了 `Prompt` 的文本内容、元数据属性集合以及称为 `MessageType` 的分类。

接口定义如下：

```java
public interface Content {

	String getContent();

	Map<String, Object> getMetadata();
}

public interface Message extends Content {

	MessageType getMessageType();
}
```

多模态消息类型还实现了 `MediaContent` 接口，提供 `Media` 内容对象列表。

```java
public interface MediaContent extends Content {

	Collection<Media> getMedia();

}
```

`AbstractMessage` 的所有子类将其内容作为有序的 `MessagePart` 条目列表持有，可通过 `getParts()` 获取。
`getText()` 连接 `TextPart` 条目，`getMedia()`（在 `UserMessage` 中）按部分顺序选择 `MediaPart` 条目，因此这两个访问器保持为对 parts 的有效视图。
因此，文本和媒体可以在用户消息中交错：按照应该到达模型的顺序添加 parts。

```java
UserMessage message = UserMessage.builder()
    .part(TextPart.of("What is in this picture?"))
    .part(MediaPart.of(image))
    .part(TextPart.of("Answer in one sentence."))
    .build();
```

`text(...)` 和 `media(...)` 构建器方法继续工作并替换相应的 parts，因此通过 `mutate().text(...)` 重写问题的 advisor 保留媒体。
没有显式 parts 的构建器产生传统顺序，先文本后媒体。
`AssistantMessage` 构建器遵循相同的规则：`content(...)`、`toolCalls(...)` 和 `media(...)` 原地替换文本、工具调用和媒体 parts，因此 `mutate().content(...)` 重写文本而不移动推理或工具调用，`mutate().toolCalls(List.of())` 删除工具调用。
同样，`ToolResponseMessage` 构建器上的 `responses(...)` 替换其工具结果 parts。
这些设置器在消息构建时生效，因此它们也会替换在设置器被调用后添加到构建器的相同类型的 parts。
当构建器不持有设置器类型的 part 时，新 parts 按照传统顺序放置：文本在工具调用和媒体 parts 之前，工具调用在媒体 parts 之前，媒体在最后。
`getMedia()` 列表是不可修改的视图；通过构建器添加媒体。

`Message` 接口的各种实现对应于 AI 模型可以处理的不同消息类别。
模型根据对话角色区分消息类别。

![Spring AI Message API](/spring/spring-ai/images/spring-ai-message-api.jpg)

这些角色由 `MessageType` 有效映射，如下所述。

#### 角色 {#roles}

每个消息都被分配一个特定的角色。
这些角色对消息进行分类，为 AI 模型阐明 prompt 每个部分的上下文和目的。
这种结构化方法增强了与 AI 通信的细微差别和有效性，因为 prompt 的每个部分在交互中都扮演着独特且定义明确的角色。

主要角色包括：

- System 角色：指导 AI 的行为和响应风格，设置 AI 解释和回复输入的参数或规则。就像在开始对话之前向 AI 提供指令一样。
- User 角色：代表用户的输入——他们向 AI 提出的问题、命令或陈述。这个角色是基础性的，因为它构成了 AI 响应的基础。
- Assistant 角色：AI 对用户输入的响应。
  不仅仅是答案或反应，它对于维护对话流程至关重要。
  通过跟踪 AI 以前的响应（它的"Assistant 角色"消息），系统确保连贯且上下文相关的交互。
  Assistant 消息也可能包含函数工具调用请求信息。
  它就像 AI 中的一个特殊功能，在需要时用于执行特定功能，如计算、获取数据或其他超出简单对话的任务。
- Tool/Function 角色：Tool/Function 角色专注于响应工具调用 Assistant 消息返回附加信息。

角色在 Spring AI 中表示为枚举，如下所示

```java
public enum MessageType {

	USER("user"),

	ASSISTANT("assistant"),

	SYSTEM("system"),

	TOOL("tool");

    ...
}
```

### PromptTemplate {#prompttemplate}

Spring AI 中 prompt 模板的关键组件是 `PromptTemplate` 类，旨在促进创建结构化 prompts，然后发送到 AI 模型进行处理

```java
public class PromptTemplate implements PromptTemplateActions, PromptTemplateMessageActions {

    // 其他方法稍后讨论
}
```

此类使用 `TemplateRenderer` API 来渲染模板。默认情况下，Spring AI 使用 `StTemplateRenderer` 实现，它基于 Terence Parr 开发的开源 [StringTemplate](https://www.stringtemplate.org/) 引擎。模板变量通过 `{}` 语法标识，但您也可以配置分隔符以使用其他语法。

```java
public interface TemplateRenderer extends BiFunction<String, Map<String, Object>, String> {

	@Override
	String apply(String template, Map<String, Object> variables);

}
```

Spring AI 使用 `TemplateRenderer` 接口来处理将变量实际替换到模板字符串中。
默认实现使用 [StringTemplate](#StringTemplate)。
如果需要自定义逻辑，您可以提供自己的 `TemplateRenderer` 实现。
对于不需要模板渲染的场景（例如，模板字符串已经完整），您可以使用提供的 `NoOpTemplateRenderer`。

**使用带有 '&lt;' 和 '&gt;' 分隔符的自定义 StringTemplate 渲染器示例**

```java
PromptTemplate promptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .template("""
            Tell me the names of 5 movies whose soundtrack was composed by <composer>.
            """)
    .build();

String prompt = promptTemplate.render(Map.of("composer", "John Williams"));
```

此类实现的接口支持 prompt 创建的不同方面：

`PromptTemplateStringActions` 专注于创建和渲染 prompt 字符串，代表最基本的 prompt 生成形式。

`PromptTemplateMessageActions` 专门用于通过生成和操作 `Message` 对象来创建 prompt。

`PromptTemplateActions` 旨在返回 `Prompt` 对象，该对象可以传递给 `ChatModel` 以生成响应。

虽然这些接口在许多项目中可能不会被广泛使用，但它们展示了 prompt 创建的不同方法。

实现的接口如下

```java
public interface PromptTemplateStringActions {

	String render();

	String render(Map<String, Object> model);

}
```

方法 `String render()`：将 prompt 模板渲染成最终字符串格式，无需外部输入，适用于没有占位符或动态内容的模板。

方法 `String render(Map<String, Object> model)`：增强渲染功能以包含动态内容。它使用 `Map<String, Object>`，其中 map 键是 prompt 模板中的占位符名称，值是要插入的动态内容。

```java
public interface PromptTemplateMessageActions {

	Message createMessage();

    Message createMessage(List<Media> mediaList);

	Message createMessage(Map<String, Object> model);

}
```

方法 `Message createMessage()`：创建没有附加数据的 `Message` 对象，用于静态或预定义的消息内容。

方法 `Message createMessage(List<Media> mediaList)`：创建带有静态文本和媒体内容的 `Message` 对象。

方法 `Message createMessage(Map<String, Object> model)`：扩展消息创建以集成动态内容，接受 `Map<String, Object>`，其中每个条目代表消息模板中的占位符及其对应的动态值。

```java
public interface PromptTemplateActions extends PromptTemplateStringActions {

	Prompt create();

	Prompt create(ChatOptions modelOptions);

	Prompt create(Map<String, Object> model);

	Prompt create(Map<String, Object> model, ChatOptions modelOptions);

}
```

方法 `Prompt create()`：生成没有外部数据输入的 `Prompt` 对象，适用于静态或预定义的 prompts。

方法 `Prompt create(ChatOptions modelOptions)`：生成没有外部数据输入但带有聊天请求特定选项的 `Prompt` 对象。

方法 `Prompt create(Map<String, Object> model)`：扩展 prompt 创建能力以包含动态内容，接受 `Map<String, Object>`，其中每个 map 条目是 prompt 模板中的占位符及其关联的动态值。

方法 `Prompt create(Map<String, Object> model, ChatOptions modelOptions)`：扩展 prompt 创建能力以包含动态内容，接受 `Map<String, Object>`，其中每个 map 条目是 prompt 模板中的占位符及其关联的动态值，以及聊天请求的特定选项。

## 示例用法 {#example-usage}

以下是取自 [AI Workshop on PromptTemplates](https://github.com/Azure-Samples/spring-ai-azure-workshop/blob/main/2-README-prompt-templating.md) 的简单示例。

```java
PromptTemplate promptTemplate = new PromptTemplate("Tell me a {adjective} joke about {topic}");

Prompt prompt = promptTemplate.create(Map.of("adjective", adjective, "topic", topic));

return chatModel.call(prompt).getResult();
```

另一个取自 [AI Workshop on Roles](https://github.com/Azure-Samples/spring-ai-azure-workshop/blob/main/3-README-prompt-roles.md) 的示例如下。

```java
String userText = """
    Tell me about three famous pirates from the Golden Age of Piracy and why they did.
    Write at least a sentence for each pirate.
    """;

Message userMessage = new UserMessage(userText);

String systemText = """
  You are a helpful AI assistant that helps people find information.
  Your name is {name}
  You should reply to the user's request with your name and also in the style of a {voice}.
  """;

SystemPromptTemplate systemPromptTemplate = new SystemPromptTemplate(systemText);
Message systemMessage = systemPromptTemplate.createMessage(Map.of("name", name, "voice", voice));

Prompt prompt = new Prompt(List.of(userMessage, systemMessage));

List<Generation> response = chatModel.call(prompt).getResults();
```

这展示了如何通过使用 `SystemPromptTemplate` 创建具有 system 角色的 `Message` 并传入占位符值来构建 `Prompt` 实例。
然后，具有 `user` 角色的消息与具有 `system` 角色的消息组合形成 prompt。
然后 prompt 传递给 ChatModel 以获取生成式响应。

### 使用自定义模板渲染器 {#using-a-custom-template-renderer}

您可以通过实现 `TemplateRenderer` 接口并将其传递给 `PromptTemplate` 构造函数来使用自定义模板渲染器。您也可以继续使用默认的 `StTemplateRenderer`，但使用自定义配置。

默认情况下，模板变量通过 `{}` 语法标识。如果您计划在 prompt 中包含 JSON，您可能需要使用不同的语法以避免与 JSON 语法冲突。例如，您可以使用 `<` 和 `>` 分隔符。

```java
PromptTemplate promptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .template("""
            Tell me the names of 5 movies whose soundtrack was composed by <composer>.
            """)
    .build();

String prompt = promptTemplate.render(Map.of("composer", "John Williams"));
```

### 使用资源而不是原始字符串 {#using-resources-instead-of-raw-strings}

Spring AI 支持 `org.springframework.core.io.Resource` 抽象，因此您可以将 prompt 数据放在文件中，直接在 `PromptTemplate` 中使用。
例如，您可以在 Spring 管理的组件中定义一个字段来检索 `Resource`。

```java
@Value("classpath:/prompts/system-message.st")
private Resource systemResource;
```

然后直接将该资源传递给 `SystemPromptTemplate`。

```java
SystemPromptTemplate systemPromptTemplate = new SystemPromptTemplate(systemResource);
```

## Prompt 工程 {#prompt-engineering}

在生成式 AI 中，创建 prompts 对开发者来说是一项至关重要的任务。
这些 prompts 的质量和结构显著影响 AI 输出的有效性。
投入时间和精力设计深思熟虑的 prompts 可以大大改善 AI 的结果。

在 AI 社区中，分享和讨论 prompts 是一种常见的做法。
这种协作方法不仅创造了共享的学习环境，还导致了高度有效 prompts 的识别和使用。

该领域的研究通常涉及分析和比较不同的 prompts，以评估它们在各种情况下的有效性。
例如，一项重要研究表明，以"深呼吸，逐步解决这个问题"开始 prompt 显著提高了问题解决效率。
这突出了精心选择的语言对生成式 AI 系统性能的影响。

掌握 prompts 的最有效使用，特别是随着 AI 技术的快速发展，是一个持续的挑战。
您应该认识到 prompt 工程的重要性，并考虑使用来自社区和研究的见解来改进 prompt 创建策略。

### 创建有效的 prompts {#creating-effective-prompts}

在开发 prompts 时，重要的是整合几个关键组件以确保清晰度和有效性：

- **指令**：向 AI 提供清晰直接的指令，类似于您与人交流的方式。这种清晰度对于帮助 AI "理解"期望的内容至关重要。
- **外部上下文**：在必要时包含 AI 响应的相关背景信息或具体指导。这个"外部上下文"为 prompt 提供框架，帮助 AI 把握整体场景。
- **用户输入**：这是简单的部分——用户的直接请求或问题，构成 prompt 的核心。
- **输出指示器**：这方面可能比较棘手。它涉及为 AI 的响应指定所需的格式，如 JSON。但是，请注意 AI 可能并不总是严格遵守此格式。例如，它可能在实际 JSON 数据之前加上"here is your JSON"这样的短语，或者有时生成一个不准确的类 JSON 结构。

在制作 prompts 时，向 AI 提供预期问答格式的示例可能非常有益。
这种做法帮助 AI "理解"您查询的结构和意图，从而产生更精确和相关的响应。
虽然本文档没有深入探讨这些技术，但它们为进一步探索 AI prompt 工程提供了起点。

以下是进一步调查的资源列表。

#### 简单技术 {#simple-techniques}

- **https://www.promptingguide.ai/introduction/examples.en#text-summarization[文本摘要]**：<br>
  将大量文本缩减为简洁的摘要，捕捉关键点和主要思想，同时省略不太重要的细节。
- **https://www.promptingguide.ai/introduction/examples.en#question-answering[问答]**：<br>
  专注于根据用户提出的问题从提供的文本中得出具体答案。它是关于定位和提取响应查询的相关信息。
- **https://www.promptingguide.ai/introduction/examples.en#text-classification[文本分类]**：<br>
  系统地将文本分类到预定义的类别或组中，分析文本并根据其内容将其分配到最合适的类别。
- **https://www.promptingguide.ai/introduction/examples.en#conversation[对话]**：<br>
  创建交互式对话，AI 可以与用户进行来回通信，模拟自然的对话流程。
- **https://www.promptingguide.ai/introduction/examples.en#code-generation[代码生成]**：<br>
  根据特定的用户需求或描述生成功能性代码片段，将自然语言指令转换为可执行代码。

#### 高级技术 {#advanced-techniques}

- **https://www.promptingguide.ai/techniques/zeroshot[零样本], [少样本学习](https://www.promptingguide.ai/techniques/fewshot)**：<br>
  使模型能够在几乎没有特定问题类型的先验示例的情况下做出准确的预测或响应，使用学习到的泛化理解和处理新任务。
- **https://www.promptingguide.ai/techniques/cot[思维链]**：<br>
  链接多个 AI 响应以创建连贯且上下文感知的对话。它帮助 AI 维护讨论的线索，确保相关性和连续性。
- **https://www.promptingguide.ai/techniques/react[ReAct (推理 + 行动)]**：<br>
  在此方法中，AI 首先分析（推理）输入，然后确定最合适的行动方案或响应。它将理解与决策相结合。

#### Microsoft Guidance {#microsoft-guidance}

- **https://github.com/microsoft/guidance[Prompt 创建和优化框架]**：<br>
  Microsoft 提供了一种结构化的方法来开发和完善 prompts。该框架指导用户创建有效的 prompts，从 AI 模型中引出所需的响应，优化交互以获得清晰度和效率。

## Tokens {#tokens}

Tokens 对于 AI 模型处理文本的方式至关重要，充当将单词（如我们理解的）转换为 AI 模型可以处理的格式的桥梁。
这种转换发生在两个阶段：输入时单词被转换为 tokens，然后这些 tokens 在输出中被转换回单词。

分词（将文本分解为 tokens 的过程）是 AI 模型理解和处理语言的基础。
AI 模型使用这种分词格式来理解和响应 prompts。

为了更好地理解 tokens，可以将它们视为单词的部分。通常，一个 token 代表大约四分之三个单词。例如，莎士比亚的全部作品，大约 900,000 个单词，将转换为大约 120 万个 tokens。

使用 [OpenAI Tokenizer UI](https://platform.openai.com/tokenizer) 进行实验，看看单词是如何转换为 tokens 的。

Tokens 在 AI 处理中的技术角色之外还有实际影响，特别是在计费和模型能力方面：

- 计费：AI 模型服务通常根据 token 使用量计费。输入（prompt）和输出（响应）都计入总 token 数，使较短的 prompts 更具成本效益。
- 模型限制：不同的 AI 模型有不同的 token 限制，定义了它们的"上下文窗口"——它们一次可以处理的最大信息量。例如，GPT-3 的限制是 4K tokens，而其他模型如 Claude 2 和 Meta Llama 2 的限制为 100K tokens，一些研究模型可以处理多达 100 万个 tokens。
- 上下文窗口：模型的 token 限制决定了它的上下文窗口。超过此限制的输入不会被模型处理。发送处理所需的最小有效信息集至关重要。例如，当询问"哈姆雷特"时，不需要包含莎士比亚所有其他作品的 tokens。
- 响应元数据：AI 模型响应的元数据包括使用的 token 数量，这是管理使用和成本的重要信息。
