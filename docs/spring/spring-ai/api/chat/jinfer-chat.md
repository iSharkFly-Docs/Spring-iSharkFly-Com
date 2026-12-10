# Qxotic jinfer Chat

[jinfer](https://qxotic.ai/jinfer)（"JVM inference"）是来自 [Qxotic AI](https://qxotic.ai) 项目的纯 JVM 推理引擎。
它在应用程序的 JVM 内部运行 GGUF 模型。
它不使用单独的推理服务器、Docker 容器、Python 运行时、ONNX 运行时或 HTTP 调用。
模型在首次使用时从 Hugging Face 下载并缓存到本地。
之后，推理完全在您的机器上运行。

Spring AI 应用程序通过 `JinferChatModel` 使用 jinfer，该类实现了 Spring AI 的 `ChatModel` 和 `StreamingChatModel` 接口。

::: info 注意
jinfer Spring AI 集成是由 Qxotic AI 项目维护的外部模块，不是 Spring AI 仓库的一部分。
其构件发布在 Maven Central 的 `com.qxotic` 组下。
请参阅 [jinfer Spring AI README](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai) 获取最新详情。
:::

## 前提条件 {#prerequisites}

- **Java 25 或更高版本。** jinfer 使用 Foreign Function & Memory API 和孵化中的 Vector API。

- **JVM 标志。** 每个运行 jinfer 的 JVM 都需要以下选项：

  ```text
  --add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED
  ```

- **Spring Boot 4.1 和 Spring AI 2.0。** jinfer `0.3.1` 是针对 Spring Boot `4.1.1` 和 Spring AI `2.0.1` 构建和测试的。

不需要 API 密钥或外部服务。

### 支持的模型系列 {#supported-model-families}

jinfer 加载 GGUF 检查点。每个模型架构都是一个单独的构件，`jinfer-models-all` 捆绑了所有架构。
这些构件仅包含架构代码，不包含模型权重。

|   |   |   |
| --- | --- | --- |
| 系列 | 能力 | 构件 |
| Google Gemma 4 | chat、vision（图像和视频）、audio、speculative decoding（MTP） | `jinfer-gemma4` |
| Liquid AI LFM 2.5 | chat、vision、embeddings、reranking | `jinfer-lfm2` |
| Alibaba Qwen 3.5+ | chat、vision、speculative decoding（MTP） | `jinfer-qwen35` |
| Alibaba Qwen 3 | embeddings、reranking | `jinfer-qwen3` |
| OpenAI gpt-oss | chat | `jinfer-gptoss` |
| Meta Llama 3+、IBM Granite 4.1+、Mistral Ministral 3、Hugging Face SmolLM3、OpenBMB MiniCPM5 | chat | `jinfer-llama` |
| NVIDIA Nemotron-H | chat | `jinfer-nemotronh` |
| Poolside Laguna XS 2.1 | chat | `jinfer-laguna` |
| JetBrains Mellum 2 | chat | `jinfer-mellum` |
| inclusionAI Ling 3 | chat | `jinfer-bailingmoe3` |

支持的量化格式包括 `Q4_0`、`Q4_1`、`Q5_0`、`Q5_1`、`Q4_K`、`Q5_K`、`Q6_K`、`Q8_0`、`MXFP4`、`NVFP4`、`Q1_0`、`TQ1_0` 和 `TQ2_0`，以及密集格式 `F32`、`F16` 和 `BF16`。
jinfer 推荐使用 `Q8_0` 作为质量和速度之间的平衡。

### 模型引用 {#model-references}

模型可以配置为本地 `.gguf` 路径或模型引用：

```text
[provider.com/]owner/repository[@revision][/path][:quant]
```

例如：

- `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0` 从 Hugging Face 仓库选择 `Q8_0` 文件。
- `unsloth/gemma-4-E2B-it-GGUF/mmproj-F32.gguf` 选择仓库中的一个特定文件。
- `modelscope.cn/Qwen/Qwen3-0.6B-GGUF:Q8_0` 从另一个提供者选择文件。

远程引用在应用程序上下文启动时解析，如果尚未缓存则下载。
因此，模型名称中的拼写错误会在启动时失败，而不是在第一个请求时。
下载的模型缓存在 `~/Library/Caches/jinfer`（macOS）、`~/.cache/jinfer`（Linux）或 `%LOCALAPPDATA%\jinfer`（Windows）。

|   |   |
| --- | --- |
| 环境变量 | 描述 |
| `JINFER_MODELS` | 覆盖模型缓存目录。 |
| `JINFER_OFFLINE=1` | 仅使用已缓存的模型，从不下载。 |

## 自动配置 {#auto-configuration}

jinfer Spring Boot starter 为 chat、embedding、reranking、text-to-speech 和 transcription 模型提供自动配置。
导入 Spring AI 和 jinfer BOM，然后添加 starter 和至少一个模型系列：

::: code-group
```xml [Maven]
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-bom</artifactId>
            <version>2.0.1</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
        <dependency>
            <groupId>com.qxotic</groupId>
            <artifactId>jinfer-bom</artifactId>
            <version>0.3.1</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>

<dependencies>
    <dependency>
        <groupId>com.qxotic</groupId>
        <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
    </dependency>
    <!-- or a single family, e.g. jinfer-lfm2, jinfer-qwen35, jinfer-gemma4 -->
    <dependency>
        <groupId>com.qxotic</groupId>
        <artifactId>jinfer-models-all</artifactId>
    </dependency>
</dependencies>
```

```groovy [Gradle]
dependencies {
    implementation platform('org.springframework.ai:spring-ai-bom:2.0.1')
    implementation platform('com.qxotic:jinfer-bom:0.3.1')
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-models-all'
}
```
:::

该 starter 还引入了 `spring-ai-client-chat`、`spring-ai-rag`，以及 `ChatClient.Builder`、工具调用和 `ChatMemory` 的自动配置。

::: tip 提示
对于从 [start.spring.io](https://start.spring.io) 生成的 Spring Boot 项目，选择 Java 25 且不要添加 Spring AI 模型 starter。jinfer 不在那里列出，因此您需要手动添加上述依赖项。
:::

### 可选的矩阵乘法后端 {#optional-matrix-multiplication-backends}

两个可选的运行时构件可以加速推理：

- `jam-native` 提供手工调优的原生 SIMD 内核。
- `jam-vector` 提供基于 Vector API 的纯 Java 实现。

```xml
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jam-native</artifactId>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jam-vector</artifactId>
    <scope>runtime</scope>
</dependency>
```

当两者都存在时，jinfer 使用原生后端并回退到 Vector API 后端。
如果两者都没有，它使用内置内核。

### JVM 选项 {#jvm-options}

将 jinfer JVM 标志传递给 `spring-boot:run`。
同时禁用优化启动，该选项会限制 JIT 编译器并显著降低推理速度：

```xml
<plugin>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-maven-plugin</artifactId>
    <configuration>
        <optimizedLaunch>false</optimizedLaunch>
        <jvmArguments>--add-modules jdk.incubator.vector --enable-native-access=ALL-UNNAMED</jvmArguments>
    </configuration>
</plugin>
```

将相同的标志传递给 `java -jar`、用于测试的 `maven-surefire-plugin` `<argLine>` 以及您的 IDE 运行配置。

### Chat 属性 {#chat-properties}

::: info 注意
chat 自动配置在以下两种情况之一启用：

- 设置了 `spring.ai.model.chat=jinfer`。此时缺少 `spring.ai.jinfer.chat.model` 会报告为启动错误。
- `spring.ai.model.chat` 根本未设置，且设置了 `spring.ai.jinfer.chat.model`。

要禁用它，请将 `spring.ai.model.chat` 设置为任何其他值，例如 `none`。
:::

前缀 `spring.ai.jinfer.chat` 是 jinfer chat 模型的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.model.chat | 选择 chat 提供者。将其设置为 `jinfer`。 | \- |
| spring.ai.jinfer.chat.model | **必需。** 本地 GGUF 路径或模型引用，例如 `LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0`。URL 会被拒绝：请先下载文件并配置其本地路径。 | \- |
| spring.ai.jinfer.chat.companions.&lt;capability&gt; | 某个能力的辅助文件，以路径或模型引用形式给出。对于多模态投影器（`mmproj`）使用 `media`，对于草稿头使用 `speculation`。 | \- |
| spring.ai.jinfer.chat.context-capacity | 对话上下文的上限，以 token 为单位。`0` 使用模型的最大上下文长度。超过模型最大值的值会在启动时失败。 | `4096`（或模型最大值，如果更小） |
| spring.ai.jinfer.chat.retained-sessions | 保留在内存中的已完成对话状态数量。扩展其中一个的后续请求会重用其状态，而不是重新处理整个历史记录。`0` 表示不保留。 | `1` |
| spring.ai.jinfer.chat.prompt-cache | 在启动时以只读方式加载的缓存提示文件（`.jkv`）的路径。请参阅 [prompt-caching](#prompt-caching)。 | \- |
| spring.ai.jinfer.chat.temperature | 采样温度。`0` 给出贪婪解码。 | 模型的推荐值 |
| spring.ai.jinfer.chat.top-p | 核采样概率质量，范围 `(0, 1]`。 | 模型的推荐值 |
| spring.ai.jinfer.chat.top-k | top-k 截断值。`0` 禁用它。 | 模型的推荐值 |
| spring.ai.jinfer.chat.min-p | 最小 token 概率，相对于最可能的 token，范围 `[0, 1]`。 | 模型的推荐值，否则为 `0.05` |
| spring.ai.jinfer.chat.max-tokens | 完成 token 的最大数量。未设置时，只有上下文限制回复。 | \- |
| spring.ai.jinfer.chat.seed | 采样种子。设置它可使采样可重现。 | 每个请求一个新的随机种子 |
| spring.ai.jinfer.chat.thinking | 打开或关闭模型的推理功能。没有推理功能的模板会忽略它。始终进行推理的模型会拒绝 `false`。 | `true` |
| spring.ai.jinfer.chat.max-reasoning-tokens | 用于推理的最大 token 数量。`-1` 移除限制。 | 模型系列的策略 |
| spring.ai.jinfer.chat.reasoning-cutoff-message | 达到推理限制时插入的文本，措辞为模型自己的话。 | 一个段落分隔符 |
| spring.ai.jinfer.chat.timeout | 一次生成的挂钟时间限制，例如 `30s`。 | \- |
| spring.ai.jinfer.chat.speculation-depth | 推测解码每个验证步骤的草稿 token 数量。`0` 禁用它。只有在配置了 `speculation` companion 时才有效。 | 引擎默认值 |

::: tip 提示
所有以 `spring.ai.jinfer.chat` 为前缀的采样属性都可以在运行时通过向 `Prompt` 调用添加请求特定的 [chat-options](#chat-options) 来覆盖。
:::

最小配置如下所示：

```yaml
spring:
  ai:
    model:
      chat: jinfer
    jinfer:
      chat:
        model: LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0
        context-capacity: 8192
        max-tokens: 512
```

Spring 创建 `JinferChatModel` bean 并在应用程序关闭时关闭它，这会释放模型权重。

## 运行时选项 {#chat-options}

`JinferChatOptions` 类保存请求的生成选项。
在启动时，从 `spring.ai.jinfer.chat` 属性构建的选项成为默认值。
与请求一起传递的选项会覆盖它们。

|   |   |
| --- | --- |
| 选项 | 描述 |
| `temperature`、`topP`、`topK`、`maxTokens`、`stopSequences` | 标准 Spring AI `ChatOptions`。 |
| `toolCallbacks`、`toolContext` | 标准 Spring AI 工具调用选项。 |
| `seed` | 采样种子。 |
| `minP` | min-p 截断值。 |
| `thinking` | 打开或关闭推理。 |
| `maxReasoningTokens` | 推理 token 的最大数量。`-1` 移除限制。 |
| `reasoningCutoffMessage` | 达到推理限制时插入的文本。 |
| `timeout` | 生成时间限制。 |
| `outputSchema` | 回复必须符合的 JSON schema。jinfer 在采样 token 时强制执行它。请参阅 [structured-output](#structured-output)。 |
| `grammar` | 回复必须符合的原始 [GBNF 语法](https://github.com/ggml-org/llama.cpp/blob/master/grammars/README.md)。它不能与 `outputSchema` 组合使用。 |

```java
ChatResponse response = chatModel.call(
    new Prompt("Generate the names of 5 famous pirates.",
        JinferChatOptions.builder()
            .temperature(0.4)
            .maxTokens(256)
            .seed(42L)
            .build()));
```

某些选项会被拒绝而不是被静默忽略：

- 不支持 `frequencyPenalty` 和 `presencePenalty`。
- 与已加载模型不同的每请求 `model` 会失败。每个 `JinferChatModel` 实例绑定到一个 GGUF 文件。
- 超出范围的采样值会失败，并显示命名该选项的消息。

## 工具调用 {#tool-calling}

`JinferChatModel` 支持工具调用，包括阻塞和流式。
模型请求工具调用，Spring AI 的 `ToolCallingAdvisor` 运行它们并将结果发送回去。
jinfer 已通过 Spring AI 可重用工具调用 advisor 测试套件的验证。

```java
class WeatherTools {

    @Tool(description = "Get the current weather for a city")
    String weather(@ToolParam(description = "City name, for example Paris") String city) {
        return "18C, sunny in " + city;
    }
}

String answer = ChatClient.create(chatModel)
    .prompt("What's the weather in Paris?")
    .tools(new WeatherTools())
    .call()
    .content();
```

jinfer 还可以与 [Tool Search Tool](/spring/spring-ai/api/tools/tool-search-tool) advisor 一起使用。
为此，在基于 `VectorStore` 的工具索引后面配置 jinfer embedding 模型。

::: tip 提示
小模型在调用工具的可靠性方面差异很大。
在多步骤工具循环中，`LiquidAI/LFM2.5-8B-A1B-GGUF:Q8_0`（一个约有 1B 活跃参数的混合专家模型）表现良好。
温度为 `0.0` 使循环更可重复。
:::

对于大多数应用程序，请使用带有自动注册 `ToolCallingAdvisor` 的 `ChatClient`，如 [工具调用](/spring/spring-ai/api/tools) 中所述。
要自己驱动循环，请参阅 [ChatModel 工具调用](/spring/spring-ai/api/tools/chatmodel-tool-calling)。

## 结构化输出 {#structured-output}

`JinferChatOptions` 实现了 `StructuredOutputChatOptions`，因此 jinfer 支持[原生结构化输出](/spring/spring-ai/api/structured-output/native)。
jinfer 将 JSON schema 编译为语法，并在采样期间屏蔽每个会破坏它的 token。
因此，输出总是可解析的并且总是匹配 schema，除非 token 限制或取消截断了回复。

```java
record Incident(String severity, String summary, boolean pageOnCall) {}

Incident incident = ChatClient.create(chatModel)
    .prompt("""
        Extract this incident as a JSON object with severity (low, medium or high),
        summary (one short sentence) and pageOnCall (a boolean).
        Checkout has returned HTTP 503 for ten minutes. Page the on-call engineer.
        """)
    .call()
    .entity(Incident.class, ChatClient.EntityParamSpec::useProviderStructuredOutput);
```

::: info 注意
jinfer 不会在提示中重复 schema。
使用 `useProviderStructuredOutput` 时，请自己描述任务和预期字段。
不使用 `useProviderStructuredOutput` 时，Spring AI 的默认 `BeanOutputConverter` 会将格式说明添加到提示中，输出不受语法约束。
:::

要将回复约束为任意形状而不是 JSON schema，请传递 GBNF 语法：

```java
String grammar = """
    root ::= "yes" | "no"
    """;

String answer = ChatClient.create(chatModel)
    .prompt("Is Paris the capital of France? Answer yes or no.")
    .options(JinferChatOptions.builder().grammar(grammar))
    .call()
    .content();
```

## 推理（思考） {#reasoning-thinking}

对于在回答之前进行推理的模型，如 Qwen 3.5、gpt-oss 和 Nemotron-H，jinfer 将推理与答案分开：

- 在阻塞调用中，推理文本存储在 `AssistantMessage` 元数据的 `thinking` 键下。当消息作为对话历史发送回时，推理会再次包含在内。
- 在流中，推理块用 `isThought` 元数据标志标记，因此您可以单独显示它们或丢弃它们。
- 原生使用情况报告有多少完成 token 用于推理。请参阅 [usage-metadata](#usage-metadata)。

```java
ChatResponse response = chatModel.call(new Prompt("How many r's are in strawberry?",
    JinferChatOptions.builder().maxReasoningTokens(512).build()));

AssistantMessage message = response.getResult().getOutput();
String reasoning = (String) message.getMetadata().get("thinking");
String answer = message.getText();
```

使用 `thinking(false)` 为支持它的模板关闭推理，使用 `maxReasoningTokens` 为始终进行推理的模型限制它。

::: warning 警告
`ChatClient.stream().content()` 返回每个块的文本，包括推理块。
对于推理模型，请改为流式传输 `chatResponse()` 并跳过标记为 `isThought` 的块，或关闭推理。
:::

```java
Flux<String> answerOnly = chatClient.prompt("How many r's are in strawberry?")
    .stream()
    .chatResponse()
    .filter(r -> r.getResult() != null
            && !Boolean.TRUE.equals(r.getResult().getOutput().getMetadata().get("isThought")))
    .map(r -> r.getResult().getOutput().getText())
    .filter(StringUtils::hasLength);
```

## 多模态 {#multimodal}

当加载的模型支持该输入类型时，jinfer 通过 Spring AI 的 `Media` 类型接受图像、音频和视频。
遵循 llama.cpp `mmproj` 约定，多模态模型需要将其投影器配置为 `media` companion：

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: LiquidAI/LFM2.5-VL-3B-GGUF:Q8_0
        companions:
          media: LiquidAI/LFM2.5-VL-3B-GGUF/mmproj-LFM2.5-VL-3B-Q8_0.gguf
```

```java
String description = ChatClient.create(chatModel)
    .prompt()
    .user(u -> u.text("Describe this image in one sentence.")
                .media(MimeTypeUtils.IMAGE_PNG, new ClassPathResource("/multimodal.test.png")))
    .call()
    .content();
```

媒体在本地解码并转换为模型嵌入。
jinfer 在推理期间从不从网络获取媒体。
图像使用平台图像 API 解码。
音频使用 `javax.sound` 解码为 16 kHz 单声道 PCM，对于它无法读取的格式（如 MP3），会回退到 `ffmpeg`（在 `PATH` 上）。
视频帧通过 `ffmpeg` 采样。要更改帧的选择方式，请声明一个 `VideoSampler` bean；默认情况下均匀采样帧。

Gemma 4 支持图像、音频和视频输入。LFM 2.5-VL 和 Qwen 3.5 支持图像输入。

## 提示缓存 {#prompt-caching}

jinfer 通过三种方式重用先前计算的模型状态（KV 缓存）：

- **共享前缀。** `withCachedPrompt(messages, tools)` 返回具有固定前缀（如长系统提示、工具定义或少样本示例）的模型视图。前缀只处理一次，通过该视图的每个请求都从该保存的状态开始。
- **对话重用。** `spring.ai.jinfer.chat.retained-sessions` 将已完成的对话保留在内存中，因此后续轮次只处理新消息。
- **持久缓存。** `saveCachedPrompts(path)` 将定义的前缀写入 `.jkv` 文件。另一个进程可以使用 `spring.ai.jinfer.chat.prompt-cache`（或构建器上的 `promptCache(path)`）加载该文件，完全跳过处理前缀。

```java
List<Message> instructions = List.of(new SystemMessage(
    "You are a support assistant for AcmeCloud. Answer in one sentence."));

JinferChatModel support = jinferChatModel.withCachedPrompt(instructions, List.of());
support.call("How do I reset my password?"); // the instructions are already in the cache

jinferChatModel.saveCachedPrompts(Path.of("personas.jkv"));
```

缓存永远不会改变输出：缓存的请求产生与未缓存的请求完全相同的 token。
视图与其基础模型共享生命周期，因此关闭基础模型，而不是视图。
当使用缓存时，重用的 token 数量在 `Usage.getCacheReadInputTokens()` 中报告。

## 推测解码 {#speculative-decoding}

带有草稿头的模型（如 Gemma 4 和 Qwen 3.5）可以将其用于推测解码。
将草稿头配置为 `speculation` companion：

```yaml
spring:
  ai:
    jinfer:
      chat:
        model: unsloth/gemma-4-E2B-it-GGUF:Q8_0
        companions:
          speculation: unsloth/gemma-4-E2B-it-GGUF/MTP/mtp-gemma-4-E2B-it-Q8_0.gguf
```

加速取决于草稿头预测文本的能力，而不是模型。
jinfer 在 16 核 CPU 上测量 Gemma 4 E2B，列表约为 2.0 倍，代码约为 1.7 倍，散文约为 0.9 倍。
请在您自己的工作负载上检查增益。原生使用情况报告草稿和接受的 token 计数。

## 使用情况和响应元数据 {#usage-metadata}

`ChatResponse` 元数据包含：

- `Usage.getPromptTokens()` 和 `getCompletionTokens()`，由模型的真实分词器计数，而非估计值。
- `Usage.getCacheReadInputTokens()`，从缓存恢复的提示 token 数量。对于未使用缓存的请求，它为 `null`。
- `Usage.getNativeUsage()`，一个 `JinferChatModel.JinferUsage` 记录，包含提示和解码时间、推理 token 计数、服务提示的缓存层以及推测解码计数器。
- `prompt-eval-duration` 和 `eval-duration` 元数据条目。
- 完成原因为 `stop`、`length`、`tool_calls` 或 `other`。

## 可观测性 {#observability}

`JinferChatModel` 记录 Spring AI 的标准 chat 模型观察，使用 `jinfer` 提供者名称。
自动配置使用应用程序的 `ObservationRegistry` 和可选的 `ChatModelObservationConvention` bean。
请参阅[可观测性](/spring/spring-ai/observability/)。

## 并发和资源 {#concurrency-and-resources}

`JinferChatModel` 实例一次处理一个请求：并发请求在公平队列中等待。
对于并行处理，请自己将权重加载到您的代码管理的 arena 中（`Models.load(path, arena)`），并使用 `model(loaded)` 构建模型。
然后使用 `fork()` 创建额外的管道。
每个 fork 只需要一个额外的上下文，而不是权重的另一个副本。
加载自己权重的模型（包括自动配置的 bean）无法被 fork。

模型在内存中保存其权重，最多 `retained-sessions` 个对话状态，以及最多 2 GiB 的 KV 块缓存。
相应地调整 JVM 主机大小。
`close()` 会阻塞直到正在进行的请求完成，然后释放原生内存。

## 示例控制器 {#sample-controller}

[创建](https://start.spring.io/) 一个使用 Java 25 的新 Spring Boot 项目，添加 [auto-configuration](#auto-configuration) 中描述的依赖项，并按照 [chat-properties](#chat-properties) 中所示在 `application.yaml` 中配置模型。

```java
@RestController
class ChatController {

    private final ChatClient chatClient;

    ChatController(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    @GetMapping("/ai/generate")
    String generate(@RequestParam(defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).call().content();
    }

    @GetMapping(value = "/ai/generateStream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    Flux<String> generateStream(@RequestParam(defaultValue = "Tell me a joke") String message) {
        return this.chatClient.prompt(message).stream().content();
    }
}
```

## 手动配置 {#manual-configuration}

要在没有 Spring Boot 自动配置的情况下使用 jinfer，请将 starter 替换为核心集成和 `ChatClient` API：

::: code-group
```xml [Maven]
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai</artifactId>
</dependency>
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-client-chat</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai'
    implementation 'org.springframework.ai:spring-ai-client-chat'
}
```
:::

保留 [auto-configuration](#auto-configuration) 中描述的 BOM 和模型系列依赖项。

```java
try (var chatModel = JinferChatModel.builder()
        .model("LiquidAI/LFM2.5-1.2B-Instruct-GGUF:Q8_0")   // or .modelPath(Path.of("model.gguf"))
        .contextCapacity(8192)
        .options(JinferChatOptions.builder().maxTokens(512).build())
        .build()) {

    ChatResponse response = chatModel.call(new Prompt("What is the capital of France?"));

    // Or with streaming responses
    Flux<ChatResponse> stream = chatModel.stream(new Prompt("Write a haiku about rivers."));
}
```

当您自己构建模型时，您的应用程序拥有它：使用 try-with-resources 或在关闭时关闭它。
使用 `companion(capability, ref)` 或 `companionPath(capability, path)` 配置 companion。

## 相关页面 {#related-pages}

- [Qxotic jinfer Embeddings 和 Reranking](/spring/spring-ai/api/embeddings/jinfer-embeddings)
- [Qxotic jinfer Text-to-Speech](/spring/spring-ai/api/audio/speech/jinfer-speech)
- [Qxotic jinfer Transcription](/spring/spring-ai/api/audio/transcriptions/jinfer-transcriptions)
- [示例：单个 JVM 中的本地 RAG](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-local-rag)
- [示例：自我改进 advisor 中的本地语法约束判断器](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-example-judge-advisor)
