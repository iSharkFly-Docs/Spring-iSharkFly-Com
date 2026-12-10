# Ollama Chat

通过 [Ollama](https://ollama.ai/)，你可以在本地运行各种大语言模型（LLM）并从中生成文本。
Spring AI 通过 `OllamaChatModel` API 支持 Ollama 的聊天补全功能。

::: tip 提示
Ollama 也提供与 OpenAI API 兼容的端点。
[OpenAI API 兼容性](/spring/spring-ai/api/chat/ollama-chat#_openai_api_compatibility) 章节解释了如何使用 [Spring AI OpenAI](/spring/spring-ai/api/chat/openai-chat) 连接到 Ollama 服务器。
:::

## 前提条件 {#prerequisites}

首先你需要访问一个 Ollama 实例。有以下几种选择：

- 在本地机器上[下载并安装 Ollama](https://ollama.com/download)。
- 通过 Testcontainers [配置并运行 Ollama](/spring/spring-ai/api/testcontainers)。

你可以从 [Ollama 模型库](https://ollama.com/library) 拉取想要在应用中使用的模型：

```shellscript
ollama pull <model-name>
```

你也可以拉取数千个免费的 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)：

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

或者，你可以启用自动下载所需模型的选项：[自动拉取模型](/spring/spring-ai/api/chat/ollama-chat#auto-pulling-models)。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置和 starter 模块的 artifact 名称已有重大变更。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 Ollama 聊天集成提供了 Spring Boot 自动配置。
要启用它，请将以下依赖添加到项目的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

::: code-group
```xml [Maven]
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-starter-model-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-ollama'
}
```
:::

::: tip 提示
参考[依赖管理](/spring/spring-ai/getting-started#dependency-management)章节将 Spring AI BOM 添加到你的构建文件中。
:::

### 基础属性 {#base-properties}

`spring.ai.ollama` 是用于配置 Ollama 连接的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.ollama.base-url | Ollama API 服务器运行的基础 URL。 | `http://localhost:11434` |

以下是用于初始化 Ollama 集成和[自动拉取模型](/spring/spring-ai/api/chat/ollama-chat#auto-pulling-models)的属性。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.ollama.init.pull-model-strategy | 是否在启动时拉取模型以及如何拉取。 | `never` |
| spring.ai.ollama.init.timeout | 等待模型拉取的时间。 | `5m` |
| spring.ai.ollama.init.max-retries | 模型拉取操作的最大重试次数。 | `0` |
| spring.ai.ollama.init.chat.include | 在初始化任务中包含此类型的模型。 | `true` |
| spring.ai.ollama.init.chat.additional-models | 除了通过默认属性配置的模型外，要初始化的其他模型。 | `[]` |

### 聊天属性 {#chat-properties}

::: info 注意
聊天自动配置的启用和禁用现在通过前缀为 `spring.ai.model.chat` 的顶级属性进行配置。

要启用，设置 spring.ai.model.chat=ollama（默认启用）

要禁用，设置 spring.ai.model.chat=none（或任何不匹配 ollama 的值）

此更改是为了允许配置多个模型。
:::

`spring.ai.ollama.chat` 是配置 Ollama 聊天模型的属性前缀。
它包括 Ollama 请求的高级参数，如 `model`、`keep-alive` 和 `format`，以及 Ollama 模型的 `options` 属性。

以下是 Ollama 聊天模型的高级请求参数：

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.ollama.chat.enabled（已移除且不再有效） | 启用 Ollama 聊天模型。 | true |
| spring.ai.model.chat | 启用 Ollama 聊天模型。 | ollama |
| spring.ai.ollama.chat.model | 要使用的[支持模型](https://github.com/ollama/ollama?tab=readme-ov-file#model-library)的名称。 | mistral |
| spring.ai.ollama.chat.format | 返回响应的格式。接受 `"json"`（任意 JSON 结构）或 JSON Schema 对象（强制结构）。详情参见[结构化输出](#structured-outputs)。 | \- |
| spring.ai.ollama.chat.keep_alive | 控制模型在请求后在内存中保持加载的时间。 | 5m |
| spring.ai.ollama.chat.think | 控制模型是否在最终答案之前输出推理过程。 | \- |

其余的 `options` 属性基于 [Ollama 有效参数和值](https://github.com/ollama/ollama/blob/main/docs/modelfile.md#valid-parameters-and-values) 和 [Ollama Types](https://github.com/ollama/ollama/blob/main/api/types.go)。默认值基于 [Ollama Types 默认值](https://github.com/ollama/ollama/blob/b538dc3858014f94b099730a592751a5454cab0a/api/types.go#L364)。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.ollama.chat.numa | 是否使用 NUMA。 | false |
| spring.ai.ollama.chat.num-ctx | 设置用于生成下一个 Token 的上下文窗口大小。 | 2048 |
| spring.ai.ollama.chat.num-batch | 提示处理的最大批处理大小。 | 512 |
| spring.ai.ollama.chat.num-gpu | 发送到 GPU 的层数。在 macOS 上默认为 1 以启用 metal 支持，0 表示禁用。这里的 1 表示 NumGPU 应动态设置。 | -1 |
| spring.ai.ollama.chat.main-gpu | 使用多个 GPU 时，此选项控制哪个 GPU 用于小型张量，因为将计算分散到所有 GPU 的开销不值得。相关 GPU 将使用稍多的 VRAM 来存储临时结果的暂存缓冲区。 | 0 |
| spring.ai.ollama.chat.low-vram | \- | false |
| spring.ai.ollama.chat.f16-kv | \- | true |
| spring.ai.ollama.chat.logits-all | 返回所有 Token 的 logits，而不仅仅是最后一个。要启用 completions 返回 logprobs，这必须为 true。 | \- |
| spring.ai.ollama.chat.vocab-only | 仅加载词汇表，不加载权重。 | \- |
| spring.ai.ollama.chat.use-mmap | 默认情况下，模型被映射到内存中，这允许系统根据需要仅加载模型的必要部分。但是，如果模型大于你的总 RAM 或系统可用内存不足，使用 mmap 可能会增加页面换出的风险，从而影响性能。禁用 mmap 会导致加载时间变慢，但如果你不使用 mlock，可能会减少页面换出。请注意，如果模型大于总 RAM，关闭 mmap 将完全阻止模型加载。 | null |
| spring.ai.ollama.chat.use-mlock | 将模型锁定在内存中，防止在内存映射时被换出。这可以提高性能，但需要更多 RAM 来运行，并可能在模型加载到 RAM 时减慢加载时间。 | false |
| spring.ai.ollama.chat.num-thread | 设置计算期间使用的线程数。默认情况下，Ollama 会检测最佳性能。建议将此值设置为系统物理 CPU 核心数（而非逻辑核心数）。0 = 让运行时决定。 | 0 |
| spring.ai.ollama.chat.num-keep | \- | 4 |
| spring.ai.ollama.chat.seed | 设置用于生成的随机数种子。将其设置为特定数字将使模型对相同提示生成相同的文本。 | -1 |
| spring.ai.ollama.chat.num-predict | 生成文本时预测的最大 Token 数。（-1 = 无限生成，-2 = 填充上下文） | -1 |
| spring.ai.ollama.chat.top-k | 减少生成无意义内容的概率。较高的值（如 100）会给出更多样化的答案，而较低的值（如 10）会更保守。 | 40 |
| spring.ai.ollama.chat.top-p | 与 top-k 一起工作。较高的值（如 0.95）会产生更多样化的文本，而较低的值（如 0.5）会生成更集中和保守的文本。 | 0.9 |
| spring.ai.ollama.chat.min-p | top_p 的替代方案，旨在确保质量和多样性之间的平衡。参数 p 表示相对于最可能 Token 的概率，要考虑的 Token 的最小概率。例如，当 p=0.05 且最可能 Token 的概率为 0.9 时，值小于 0.045 的 logits 将被过滤掉。 | 0.0 |
| spring.ai.ollama.chat.tfs-z | 无尾采样用于减少较不可能的 Token 对输出的影响。较高的值（如 2.0）会减少更多影响，而值为 1.0 时禁用此设置。 | 1.0 |
| spring.ai.ollama.chat.typical-p | \- | 1.0 |
| spring.ai.ollama.chat.repeat-last-n | 设置模型回看多远以防止重复。（默认：64，0 = 禁用，-1 = num_ctx） | 64 |
| spring.ai.ollama.chat.temperature | 模型的温度。增加温度会使模型回答更有创意。 | 0.8 |
| spring.ai.ollama.chat.repeat-penalty | 设置惩罚重复的强度。较高的值（如 1.5）会更强地惩罚重复，而较低的值（如 0.9）会更宽松。 | 1.1 |
| spring.ai.ollama.chat.presence-penalty | \- | 0.0 |
| spring.ai.ollama.chat.frequency-penalty | \- | 0.0 |
| spring.ai.ollama.chat.mirostat | 启用 Mirostat 采样以控制困惑度。（默认：0，0 = 禁用，1 = Mirostat，2 = Mirostat 2.0） | 0 |
| spring.ai.ollama.chat.mirostat-tau | 控制输出的连贯性和多样性之间的平衡。较低的值会产生更集中和连贯的文本。 | 5.0 |
| spring.ai.ollama.chat.mirostat-eta | 影响算法对生成文本反馈的响应速度。较低的学习率会导致较慢的调整，而较高的学习率会使算法更敏感。 | 0.1 |
| spring.ai.ollama.chat.penalize-newline | \- | true |
| spring.ai.ollama.chat.stop | 设置要使用的停止序列。当遇到此模式时，LLM 将停止生成文本并返回。可以通过在 modelfile 中指定多个单独的 stop 参数来设置多个停止模式。 | \- |
| spring.ai.ollama.chat.tool-callbacks | 要向 ChatModel 注册的 Tool Callbacks。 | \- |

::: tip 提示
所有以 `spring.ai.ollama.chat` 为前缀的属性都可以在运行时通过向 `Prompt` 调用添加请求特定的[聊天选项](#chat-options)来覆盖。
:::

## 运行时选项 {#chat-options}

[OllamaChatOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaChatOptions.java) 类提供模型配置，如要使用的模型、温度、思考模式等。

::: warning 警告
`OllamaOptions` 类已被弃用。请使用 `OllamaChatOptions` 用于聊天模型，`OllamaEmbeddingOptions` 用于嵌入模型。新类提供类型安全的、特定于模型的配置选项。
:::

在启动时，可以通过 `OllamaChatModel(api, options)` 构造函数或 `spring.ai.ollama.chat.*` 属性配置默认选项。

在运行时，你可以通过向 `Prompt` 调用添加新的、请求特定的选项来覆盖默认选项。
例如，要为特定请求覆盖默认模型和温度：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the names of 5 famous pirates.",
        OllamaChatOptions.builder()
            .model(OllamaModel.LLAMA3_1)
            .temperature(0.4)
            .build()
    ));
```

::: tip 提示
除了特定于模型的 [OllamaChatOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaChatOptions.java) 外，你还可以使用可移植的 [ChatOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/ChatOptions.java) 实例，通过 [ChatOptions#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/prompt/DefaultChatOptionsBuilder.java) 创建。
:::

## 自动拉取模型 {#auto-pulling-models}

Spring AI Ollama 可以在你的 Ollama 实例中不可用时自动拉取模型。
此功能对于开发和测试以及将应用部署到新环境特别有用。

::: tip 提示
你也可以按名称拉取数千个免费的 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)。
:::

有三种拉取模型的策略：

- `always`（在 `PullModelStrategy.ALWAYS` 中定义）：始终拉取模型，即使它已经可用。有助于确保你使用的是模型的最新版本。
- `when_missing`（在 `PullModelStrategy.WHEN_MISSING` 中定义）：仅在模型不可用时拉取。这可能导致使用较旧版本的模型。
- `never`（在 `PullModelStrategy.NEVER` 中定义）：永不自动拉取模型。

::: danger 警告
由于下载模型时可能存在延迟，不建议在生产环境中使用自动拉取。相反，请考虑提前评估和预下载必要的模型。
:::

通过配置属性和默认选项定义的所有模型都可以在启动时自动拉取。
你可以使用配置属性配置拉取策略、超时和最大重试次数：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        timeout: 60s
        max-retries: 1
```

::: danger 警告
应用程序在所有指定模型在 Ollama 中可用之前不会完成初始化。根据模型大小和互联网连接速度，这可能会显著减慢应用程序的启动时间。
:::

你可以在启动时初始化其他模型，这对于在运行时动态使用的模型很有用：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        chat:
          additional-models:
            - llama3.2
            - qwen2.5
```

如果你只想将拉取策略应用于特定类型的模型，可以从初始化任务中排除聊天模型：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        chat:
          include: false
```

此配置将把拉取策略应用于除聊天模型之外的所有模型。

## 工具调用 {#tool-calling}

`OllamaChatModel` 支持工具调用。模型可以请求执行工具，但不会自己运行工具 — Spring AI 处理执行。

::: tip 提示
你需要 Ollama 0.2.8 或更新版本来使用工具调用，以及 Ollama 0.4.6 或更新版本在流式模式中使用它。
:::

对于大多数应用程序，使用带有自动注册的 `ToolCallingAdvisor` 的 `ChatClient` — 参见[工具调用](/spring/spring-ai/api/tools)。对于你自己驱动循环的低级控制，参见 [ChatModel 工具调用](/spring/spring-ai/api/tools/chatmodel-tool-calling)。

## 思考模式（推理） {#thinking-mode-reasoning}

Ollama 支持推理模型的思考模式，这些模型可以在提供最终答案之前输出其内部推理过程。此功能适用于 Qwen3、DeepSeek-v3.1、DeepSeek R1 和 GPT-OSS 等模型。

::: tip 提示
思考模式帮助你理解模型的推理过程，并可以提高复杂问题的响应质量。
:::

::: warning 警告
**默认行为（Ollama 0.12+）**：具有思考能力的模型（如 `qwen3:*-thinking`、`deepseek-r1`、`deepseek-v3.1`）在 think 选项未显式设置时**默认自动启用思考**。标准模型（如 `qwen2.5:*`、`llama3.2`）默认不启用思考。要显式控制此行为，请使用 `.enableThinking()` 或 `.disableThinking()`。
:::

### 启用思考模式 {#enabling-thinking-mode}

大多数模型（Qwen3、DeepSeek-v3.1、DeepSeek R1）支持简单的布尔值启用/禁用：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "How many letter 'r' are in the word 'strawberry'?",
        OllamaChatOptions.builder()
            .model("qwen3")
            .enableThinking()
            .build()
    ));

// Access the thinking process
String thinking = response.getResult().getMetadata().get("thinking");
String answer = response.getResult().getOutput().getText();
```

你也可以显式禁用思考：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "What is 2+2?",
        OllamaChatOptions.builder()
            .model("deepseek-r1")
            .disableThinking()
            .build()
    ));
```

### 思考级别（仅限 GPT-OSS） {#thinking-levels-gpt-oss-only}

GPT-OSS 模型需要显式的思考级别而不是布尔值：

```java
// Low thinking level
ChatResponse response = chatModel.call(
    new Prompt(
        "Generate a short headline",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkLow()
            .build()
    ));

// Medium thinking level
ChatResponse response = chatModel.call(
    new Prompt(
        "Analyze this dataset",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkMedium()
            .build()
    ));

// High thinking level
ChatResponse response = chatModel.call(
    new Prompt(
        "Solve this complex problem",
        OllamaChatOptions.builder()
            .model("gpt-oss")
            .thinkHigh()
            .build()
    ));
```

### 访问思考内容 {#accessing-thinking-content}

思考内容可在响应元数据中获取：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Calculate 17 × 23",
        OllamaChatOptions.builder()
            .model("deepseek-r1")
            .enableThinking()
            .build()
    ));

// Get the reasoning process
String thinking = response.getResult().getMetadata().get("thinking");
System.out.println("Reasoning: " + thinking);
// Output: "17 × 20 = 340, 17 × 3 = 51, 340 + 51 = 391"

// Get the final answer
String answer = response.getResult().getOutput().getText();
System.out.println("Answer: " + answer);
// Output: "The answer is 391"
```

### 带思考的流式处理 {#streaming-with-thinking}

思考模式也适用于流式响应：

```java
Flux<ChatResponse> stream = chatModel.stream(
    new Prompt(
        "Explain quantum entanglement",
        OllamaChatOptions.builder()
            .model("qwen3")
            .enableThinking()
            .build()
    ));

stream.subscribe(response -> {
    String thinking = response.getResult().getMetadata().get("thinking");
    String content = response.getResult().getOutput().getText();

    if (thinking != null && !thinking.isEmpty()) {
        System.out.println("[Thinking] " + thinking);
    }
    if (content != null && !content.isEmpty()) {
        System.out.println("[Response] " + content);
    }
});
```

::: info 注意
当思考被禁用或未设置时，`thinking` 元数据字段将为 null 或空。
:::

## 多模态 {#multimodal}

多模态是指模型同时理解和处理来自各种来源的信息的能力，包括文本、图像、音频和其他数据格式。

Ollama 中一些支持多模态的可用模型包括 [LLaVA](https://ollama.com/library/llava) 和 [BakLLaVA](https://ollama.com/library/bakllava)（查看[完整列表](https://ollama.com/search?c=vision)）。
更多详情请参阅 [LLaVA: Large Language and Vision Assistant](https://llava-vl.github.io/)。

Ollama [Message API](https://github.com/ollama/ollama/blob/main/docs/api.md#parameters-1) 提供了一个 "images" 参数，用于在消息中包含 base64 编码的图像列表。

Spring AI 的 [Message](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/chat/messages/Message.java) 接口通过引入 [Media](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-commons/src/main/java/org/springframework/ai/content/Media.java) 类型来支持多模态 AI 模型。
此类型包含消息中媒体附件的数据和详细信息，使用 Spring 的 `org.springframework.util.MimeType` 和 `org.springframework.core.io.Resource` 来存储原始媒体数据。

下面是一个简单的代码示例，摘自 [OllamaChatModelMultimodalIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/test/java/org/springframework/ai/ollama/OllamaChatModelMultimodalIT.java)，展示了用户文本与图像的融合。

```java
var imageResource = new ClassPathResource("/multimodal.test.png");

var userMessage = new UserMessage("Explain what do you see on this picture?",
        new Media(MimeTypeUtils.IMAGE_PNG, this.imageResource));

ChatResponse response = chatModel.call(new Prompt(this.userMessage,
        OllamaChatOptions.builder().model(OllamaModel.LLAVA)).build());
```

该示例展示了一个模型以 `multimodal.test.png` 图像作为输入：

![Multimodal Test Image](/spring/spring-ai/images/multimodal.test.png)

以及文本消息 "Explain what do you see on this picture?"，并生成如下响应：

```
The image shows a small metal basket filled with ripe bananas and red apples. The basket is placed on a surface,
which appears to be a table or countertop, as there's a hint of what seems like a kitchen cabinet or drawer in
the background. There's also a gold-colored ring visible behind the basket, which could indicate that this
photo was taken in an area with metallic decorations or fixtures. The overall setting suggests a home environment
where fruits are being displayed, possibly for convenience or aesthetic purposes.
```

## 结构化输出 {#structured-outputs}

Ollama 提供自定义的[结构化输出](https://ollama.com/blog/structured-outputs) API，确保你的模型生成严格符合你提供的 `JSON Schema` 的响应。
除了现有的 Spring AI 模型无关的[结构化输出](/spring/spring-ai/api/structured-output)外，这些 API 提供了增强的控制和精确性。

### 结构化输出的两种模式 {#two-modes-for-structured-output}

Ollama 通过 `format` 参数支持两种不同的结构化输出模式：

1. **简单 "json" 格式**：指示 Ollama 返回任何有效的 JSON 结构（不可预测的 schema）
2. **JSON Schema 格式**：指示 Ollama 返回符合特定 schema 的 JSON（可预测的结构）

#### 简单 "json" 格式 {#simple-json-format}

当你想要 JSON 输出但不需要特定结构时使用：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "List 3 countries in Europe",
        OllamaChatOptions.builder()
            .model("llama3.2")
            .format("json")  // Any valid JSON
            .build()
    ));
```

模型可以返回它选择的任何 JSON 结构：

```json
["France", "Germany", "Italy"]
// or
{"countries": ["France", "Germany", "Italy"]}
// or
{"data": {"european_countries": ["France", "Germany", "Italy"]}}
```

#### JSON Schema 格式（生产环境推荐） {#json-schema-format-recommended-for-production}

当你需要保证的、可预测的结构时使用：

```java
String jsonSchema = """
{
    "type": "object",
    "properties": {
        "countries": {
            "type": "array",
            "items": { "type": "string" }
        }
    },
    "required": ["countries"]
}
""";

ChatResponse response = chatModel.call(
    new Prompt(
        "List 3 countries in Europe",
        OllamaChatOptions.builder()
            .model("llama3.2")
            .outputSchema(jsonSchema)  // Enforced schema
            .build()
    ));
```

模型**必须**返回这个确切的结构：

```json
{"countries": ["France", "Germany", "Italy"]}
```

### 配置 {#configuration}

Spring AI 允许你使用 `OllamaChatOptions` 构建器以编程方式配置响应格式。

#### 使用带 JSON Schema 的聊天选项构建器 {#using-the-chat-options-builder-with-json-schema}

你可以使用 `OllamaChatOptions` 构建器以编程方式设置响应格式：

```java
String jsonSchema = """
        {
            "type": "object",
            "properties": {
                "steps": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "explanation": { "type": "string" },
                            "output": { "type": "string" }
                        },
                        "required": ["explanation", "output"],
                        "additionalProperties": false
                    }
                },
                "final_answer": { "type": "string" }
            },
            "required": ["steps", "final_answer"],
            "additionalProperties": false
        }
        """;

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OllamaChatOptions.builder()
            .model(OllamaModel.LLAMA3_2.getName())
            .outputSchema(jsonSchema)  // Pass JSON Schema as string
            .build());

ChatResponse response = this.ollamaChatModel.call(this.prompt);
```

#### 与 BeanOutputConverter 工具集成 {#integrating-with-beanoutputconverter-utilities}

你可以利用现有的 [BeanOutputConverter](/spring/spring-ai/api/structured-output/converters#_bean_output_converter) 工具从你的领域对象自动生成 JSON Schema，然后将结构化响应转换为特定领域的实例：

```java
record MathReasoning(
    @JsonProperty(required = true, value = "steps") Steps steps,
    @JsonProperty(required = true, value = "final_answer") String finalAnswer) {

    record Steps(
        @JsonProperty(required = true, value = "items") Items[] items) {

        record Items(
            @JsonProperty(required = true, value = "explanation") String explanation,
            @JsonProperty(required = true, value = "output") String output) {
        }
    }
}

var outputConverter = new BeanOutputConverter<>(MathReasoning.class);

Prompt prompt = new Prompt("how can I solve 8x + 7 = -23",
        OllamaChatOptions.builder()
            .model(OllamaModel.LLAMA3_2.getName())
            .outputSchema(outputConverter.getJsonSchema())  // Get JSON Schema as string
            .build());

ChatResponse response = this.ollamaChatModel.call(this.prompt);
String content = this.response.getResult().getOutput().getText();

MathReasoning mathReasoning = this.outputConverter.convert(this.content);
```

::: info 注意
确保使用 `@JsonProperty(required = true,...)` 注解来生成准确标记字段为 `required` 的 schema。
虽然这对于 JSON Schema 是可选的，但建议使用以确保结构化响应正常工作。
:::

### API 方法：](https://ollama.ai/) vs [ {#api-methods-2-vs-3}

Spring AI 提供两种配置结构化输出的方法：

| 方法 | 用例 | 示例 |
| --- | --- | --- |
| `.format("json")` | 简单 JSON 模式 - 任意结构 | `.format("json")` |
| `.outputSchema(jsonSchemaString)` | JSON Schema 模式 - 强制结构 | `.outputSchema("{\"type\":\"object\",...}")` |
| `.format(mapObject)` | JSON Schema 模式 - 替代 API | `.format(new JsonMapper().readValue(schema, Map.class))` |

::: tip 提示
对于大多数用例，使用 `.outputSchema(jsonSchemaString)` 进行 JSON Schema 验证，或使用 `.format("json")` 进行简单 JSON 输出。
`.format(Map)` 方法也受支持，但需要手动 JSON 解析。
:::

## OpenAI API 兼容性 {#openai-api-compatibility}

Ollama 与 OpenAI API 兼容，你可以使用 [Spring AI OpenAI](/spring/spring-ai/api/chat/openai-chat) 客户端与 Ollama 通信并使用工具。
为此，你需要将 OpenAI 基础 URL 配置为你的 Ollama 实例：`spring.ai.openai.chat.base-url=http://localhost:11434/v1` 并选择一个提供的 Ollama 模型：`spring.ai.openai.chat.model=mistral`。

::: tip 提示
使用 OpenAI 客户端与 Ollama 时，你可以使用 [`extraBody` 选项](/spring/spring-ai/api/chat/openai-chat#openai-compatible-servers) 传递 Ollama 特定参数（如 `top_k`、`repeat_penalty`、`num_predict`）。
这允许你在使用 OpenAI 客户端的同时充分利用 Ollama 的全部功能。
:::

![Ollama OpenAI API compatibility](/spring/spring-ai/images/spring-ai-ollama-over-openai.jpg)

### 通过 OpenAI 兼容性获取推理内容 {#reasoning-content-via-openai-compatibility}

Ollama 的 OpenAI 兼容端点支持具有思考能力的模型（如 `qwen3:*-thinking`、`deepseek-r1`、`deepseek-v3.1`）的 `reasoning_content` 字段。
使用 Spring AI OpenAI 客户端与 Ollama 时，模型的推理过程会自动捕获并通过响应元数据提供。

::: info 注意
这是使用 Ollama 原生思考模式 API（在上面的 [thinking-mode-reasoning](#thinking-mode-reasoning) 中记录）的替代方案。
两种方法都适用于 Ollama 的思考模型，但 OpenAI 兼容端点使用 `reasoning_content` 字段名而不是 `thinking`。
:::

以下是通过 OpenAI 客户端从 Ollama 访问推理内容的示例：

```java
// Configure Spring AI OpenAI client to point to Ollama
@Configuration
class OllamaConfig {
    @Bean
    OpenAiChatModel ollamaChatModel() {
        return OpenAiChatModel.builder()
            .options(OpenAiChatOptions.builder()
                .baseUrl("http://localhost:11434/v1")
                .apiKey("ollama")
                .model("deepseek-r1")  // or qwen3, deepseek-v3.1, etc.
                .build())
            .build();
    }
}

// Use the model with thinking-capable models
ChatResponse response = chatModel.call(
    new Prompt("How many letter 'r' are in the word 'strawberry'?"));

// Access the reasoning process from metadata
String reasoning = response.getResult().getMetadata().get("reasoningContent");
if (reasoning != null && !reasoning.isEmpty()) {
    System.out.println("Model's reasoning process:");
    System.out.println(reasoning);
}

// Get the final answer
String answer = response.getResult().getOutput().getText();
System.out.println("Answer: " + answer);
```

::: tip 提示
Ollama（0.12+）中具有思考能力的模型在通过 OpenAI 兼容端点访问时会自动启用思考模式。
推理内容会自动捕获，无需额外配置。
:::

查看 [OllamaWithOpenAiChatModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/chat/proxy/OllamaWithOpenAiChatModelIT.java) 测试以了解通过 Spring AI OpenAI 使用 Ollama 的示例。

## HuggingFace 模型 {#huggingface-models}

Ollama 可以开箱即用地访问所有 [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) 聊天模型。
你可以按名称拉取这些模型中的任何一个：`ollama pull hf.co/<username>/<model-repository>` 或配置自动拉取策略：[自动拉取模型](/spring/spring-ai/api/chat/ollama-chat#auto-pulling-models)：

```
spring.ai.ollama.chat.model=hf.co/bartowski/gemma-2-2b-it-GGUF
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.chat.model`：指定要使用的 [Hugging Face GGUF 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)。
- `spring.ai.ollama.init.pull-model-strategy=always`：（可选）启用启动时自动模型拉取。
  对于生产环境，你应该预先下载模型以避免延迟：`ollama pull hf.co/bartowski/gemma-2-2b-it-GGUF`。

## 示例控制器 {#sample-controller}

[创建](https://start.spring.io/)一个新的 Spring Boot 项目并将 `spring-ai-starter-model-ollama` 添加到你的 pom（或 gradle）依赖中。

在 `src/main/resources` 目录下添加一个 `application.yaml` 文件，以启用和配置 Ollama 聊天模型：

```yaml
spring:
  ai:
    ollama:
      base-url: http://localhost:11434
      chat:
        options:
          model: mistral
          temperature: 0.7
```

::: tip 提示
将 `base-url` 替换为你的 Ollama 服务器 URL。
:::

这将创建一个 `OllamaChatModel` 实现，你可以将其注入到你的类中。
这是一个简单的 `@RestController` 类示例，使用聊天模型进行文本生成。

```java
@RestController
public class ChatController {

    private final OllamaChatModel chatModel;

    @Autowired
    public ChatController(OllamaChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @GetMapping("/ai/generate")
    public Map<String,String> generate(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        return Map.of("generation", this.chatModel.call(message));
    }

    @GetMapping("/ai/generateStream")
	public Flux<ChatResponse> generateStream(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        Prompt prompt = new Prompt(new UserMessage(message));
        return this.chatModel.stream(prompt);
    }

}
```

## 手动配置 {#manual-configuration}

如果你不想使用 Spring Boot 自动配置，可以在应用程序中手动配置 `OllamaChatModel`。
[OllamaChatModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/OllamaChatModel.java) 实现了 `ChatModel` 和 `StreamingChatModel`，并使用[低级 API](#low-level-api) 连接到 Ollama 服务。

要使用它，请将 `spring-ai-ollama` 依赖添加到项目的 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件中：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-ollama'
}
```
:::

::: tip 提示
参考[依赖管理](/spring/spring-ai/getting-started#dependency-management)章节将 Spring AI BOM 添加到你的构建文件中。
:::

::: tip 提示
`spring-ai-ollama` 依赖也提供对 `OllamaEmbeddingModel` 的访问。
有关 `OllamaEmbeddingModel` 的更多信息，请参阅 [Ollama Embedding Model](../embeddings/ollama-embeddings.html) 章节。
:::

接下来，创建一个 `OllamaChatModel` 实例并使用它发送文本生成请求：

```java
var ollamaApi = OllamaApi.builder().build();

var chatModel = OllamaChatModel.builder()
                    .ollamaApi(ollamaApi)
                    .options(
                        OllamaChatOptions.builder()
                            .model(OllamaModel.MISTRAL)
                            .temperature(0.9)
                            .build())
                    .build();

ChatResponse response = this.chatModel.call(
    new Prompt("Generate the names of 5 famous pirates."));

// Or with streaming responses
Flux<ChatResponse> response = this.chatModel.stream(
    new Prompt("Generate the names of 5 famous pirates."));
```

`OllamaChatOptions` 为所有聊天请求提供配置信息。

## 低级 OllamaApi 客户端 {#low-level-api}

[OllamaApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaApi.java) 为 Ollama Chat Completion API [Ollama Chat Completion API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-a-chat-completion) 提供了轻量级的 Java 客户端。

以下类图展示了 `OllamaApi` 聊天接口和构建块：

![OllamaApi Chat Completion API Diagram](/spring/spring-ai/images/ollama-chat-completion-api.jpg)

::: info 注意
`OllamaApi` 是低级 API，不建议直接使用。请改用 `OllamaChatModel`。
:::

这是一个展示如何以编程方式使用 API 的简单代码片段：

```java
OllamaApi ollamaApi = new OllamaApi("YOUR_HOST:YOUR_PORT");

// Sync request
var request = ChatRequest.builder("orca-mini")
    .stream(false) // not streaming
    .messages(List.of(
            Message.builder(Role.SYSTEM)
                .content("You are a geography teacher. You are talking to a student.")
                .build(),
            Message.builder(Role.USER)
                .content("What is the capital of Bulgaria and what is the size? "
                        + "What is the national anthem?")
                .build()))
    .options(OllamaChatOptions.builder().temperature(0.9).build())
    .build();

ChatResponse response = this.ollamaApi.chat(this.request);

// Streaming request
var request2 = ChatRequest.builder("orca-mini")
    .ttream(true) // streaming
    .messages(List.of(Message.builder(Role.USER)
        .content("What is the capital of Bulgaria and what is the size? " + "What is the national anthem?")
        .build()))
    .options(OllamaChatOptions.builder().temperature(0.9).build().toMap())
    .build();

Flux<ChatResponse> streamingResponse = this.ollamaApi.streamingChat(this.request2);
```
