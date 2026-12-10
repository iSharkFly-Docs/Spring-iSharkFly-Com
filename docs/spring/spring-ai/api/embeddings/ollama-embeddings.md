# Ollama Embeddings

使用 [Ollama](https://ollama.ai/)，您可以在本地运行各种 [AI 模型](https://ollama.com/search?c=embedding) 并从中生成嵌入。
嵌入是浮点数的向量（列表）。
两个向量之间的距离衡量它们的相关性。
较小的距离表示高相关性，较大的距离表示低相关性。

`OllamaEmbeddingModel` 实现利用 Ollama [Embeddings API](https://github.com/ollama/ollama/blob/main/docs/api.md#generate-embeddings) 端点。

## 前提条件 {#prerequisites}

您首先需要访问 Ollama 实例。有几个选项，包括以下：

- [下载并安装 Ollama](https://ollama.com/download) 到您的本地机器。
- 通过 [Testcontainers 配置和运行 Ollama](/spring/spring-ai/api/testcontainers)。

您可以从 [Ollama 模型库](https://ollama.com/search?c=embedding) 拉取要在应用程序中使用的模型：

```shellscript
ollama pull <model-name>
```

您还可以拉取数千个免费的 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)：

```shellscript
ollama pull hf.co/<username>/<model-repository>
```

或者，您可以启用自动下载任何需要的模型的选项：[自动拉取模型](/spring/spring-ai/api/embeddings/ollama-embeddings#auto-pulling-models)。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的构件名称有重大变更。
请参阅 [升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) 获取更多信息。
:::

Spring AI 为 Ollama Embedding 模型提供 Spring Boot 自动配置。
要启用它，请将以下依赖添加到 Maven `pom.xml` 或 Gradle `build.gradle` 构建文件：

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
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建文件。
Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅仓库部分将这些仓库添加到您的构建系统。
:::

### 基础属性 {#base-properties}

前缀 `spring.ai.ollama` 是用于配置与 Ollama 连接的属性前缀

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.ollama.base-url | Ollama API 服务器运行的基础 URL。 | `http://localhost:11434` |

以下是用于初始化 Ollama 集成和 [自动拉取模型](/spring/spring-ai/api/embeddings/ollama-embeddings#auto-pulling-models) 的属性。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.ollama.init.pull-model-strategy | 是否在启动时拉取模型以及如何拉取。 | `never` |
| spring.ai.ollama.init.timeout | 等待模型拉取的时间。 | `5m` |
| spring.ai.ollama.init.max-retries | 模型拉取操作的最大重试次数。 | `0` |
| spring.ai.ollama.init.embedding.include | 在初始化任务中包含此类型的模型。 | `true` |
| spring.ai.ollama.init.embedding.additional-models | 除通过默认属性配置的模型外要初始化的其他模型。 | `[]` |

### Embedding 属性 {#embedding-properties}

::: info 注意
embedding 自动配置的启用和禁用现在通过前缀为 `spring.ai.model.embedding` 的顶级属性进行配置。

要启用，spring.ai.model.embedding=ollama（默认启用）

要禁用，spring.ai.model.embedding=none（或任何与 ollama 不匹配的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.ollama.embedding` 是配置 Ollama embedding 模型的属性前缀。
它包括 Ollama 请求（高级）参数，如 `model`、`keep-alive` 和 `truncate`，以及 Ollama 模型属性。

以下是 Ollama embedding 模型的高级请求参数：

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.ollama.embedding.enabled（已移除且不再有效） | 启用 Ollama embedding 模型自动配置。 | true |
| spring.ai.model.embedding | 启用 Ollama embedding 模型自动配置。 | ollama |
| spring.ai.ollama.embedding.model | 使用的 [支持模型](https://github.com/ollama/ollama?tab=readme-ov-file#model-library) 名称。您可以使用专用的 [Embedding 模型](https://ollama.com/search?c=embedding) 类型 | mxbai-embed-large |
| spring.ai.ollama.embedding.keep_alive | 控制模型在请求后保持加载到内存中的时间 | 5m |
| spring.ai.ollama.embedding.truncate | 截断每个输入的末尾以适应上下文长度。如果为 false 且超过上下文长度则返回错误。 | true |

其余的 `options` 属性基于 [Ollama 有效参数和值](https://github.com/ollama/ollama/blob/main/docs/modelfile.md#valid-parameters-and-values) 和 [Ollama 类型](https://github.com/ollama/ollama/blob/main/api/types.go)。默认值基于：[Ollama 类型默认值](https://github.com/ollama/ollama/blob/b538dc3858014f94b099730a592751a5454cab0a/api/types.go#L364)。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.ollama.embedding.numa | 是否使用 NUMA。 | false |
| spring.ai.ollama.embedding.num-ctx | 设置用于生成下一个 Token 的上下文窗口大小。 | 2048 |
| spring.ai.ollama.embedding.num-batch | Prompt 处理最大批量大小。 | 512 |
| spring.ai.ollama.embedding.num-gpu | 发送到 GPU 的层数。在 macOS 上默认为 1 以启用 metal 支持，0 表示禁用。这里的 1 表示 NumGPU 应动态设置 | -1 |
| spring.ai.ollama.embedding.main-gpu | 使用多个 GPU 时，此选项控制哪个 GPU 用于小张量，这些小张量不值得将计算拆分到所有 GPU 上。相关的 GPU 将使用稍多的 VRAM 来存储临时结果的暂存缓冲区。 | 0 |
| spring.ai.ollama.embedding.low-vram | \- | false |
| spring.ai.ollama.embedding.f16-kv | \- | true |
| spring.ai.ollama.embedding.logits-all | 返回所有 Token 的 logits，而不仅仅是最后一个。要启用补全返回 logprobs，这必须为 true。 | \- |
| spring.ai.ollama.embedding.vocab-only | 仅加载词汇表，不加载权重。 | \- |
| spring.ai.ollama.embedding.use-mmap | 默认情况下，模型被映射到内存中，这允许系统根据需要仅加载模型的必要部分。但是，如果模型大于您的总 RAM 或系统可用内存不足，使用 mmap 可能会增加页面交换的风险，对性能产生负面影响。禁用 mmap 会导致加载时间变慢，但如果您不使用 mlock，可能会减少页面交换。请注意，如果模型大于总 RAM，关闭 mmap 将完全阻止模型加载。 | null |
| spring.ai.ollama.embedding.use-mlock | 将模型锁定在内存中，防止在内存映射时被换出。这可以提高性能，但会牺牲内存映射的一些优势，因为需要更多 RAM 来运行，并且可能会减慢加载时间，因为模型加载到 RAM 中。 | false |
| spring.ai.ollama.embedding.num-thread | 设置计算期间使用的线程数。默认情况下，Ollama 会检测最佳性能。建议将此值设置为系统拥有的物理 CPU 核心数（而不是逻辑核心数）。0 = 让运行时决定 | 0 |
| spring.ai.ollama.embedding.num-keep | \- | 4 |
| spring.ai.ollama.embedding.seed | 设置用于生成的随机数种子。将其设置为特定数字将使模型对相同的 prompt 生成相同的文本。 | -1 |
| spring.ai.ollama.embedding.num-predict | 生成文本时预测的最大 Token 数。（-1 = 无限生成，-2 = 填充上下文） | -1 |
| spring.ai.ollama.embedding.top-k | 降低生成无意义内容的概率。较高的值（例如 100）会给出更多样化的答案，而较低的值（例如 10）会更保守。 | 40 |
| spring.ai.ollama.embedding.top-p | 与 top-k 一起工作。较高的值（例如 0.95）会产生更多样化的文本，而较低的值（例如 0.5）会生成更集中和保守的文本。 | 0.9 |
| spring.ai.ollama.embedding.min-p | top_p 的替代方案，旨在确保质量和多样性的平衡。参数 p 表示要考虑的 Token 相对于最可能 Token 概率的最小概率。例如，p=0.05 且最可能 Token 的概率为 0.9，则值小于 0.045 的 logits 将被过滤掉。 | 0.0 |
| spring.ai.ollama.embedding.tfs-z | 尾部自由采样用于减少输出中不太可能的 Token 的影响。较高的值（例如 2.0）会减少更多影响，而值为 1.0 则禁用此设置。 | 1.0 |
| spring.ai.ollama.embedding.typical-p | \- | 1.0 |
| spring.ai.ollama.embedding.repeat-last-n | 设置模型回看多远以防止重复。（默认：64，0 = 禁用，-1 = num_ctx） | 64 |
| spring.ai.ollama.embedding.temperature | 模型的温度。增加温度会使模型回答更有创意。 | 0.8 |
| spring.ai.ollama.embedding.repeat-penalty | 设置对重复的惩罚力度。较高的值（例如 1.5）会更强烈地惩罚重复，而较低的值（例如 0.9）会更宽松。 | 1.1 |
| spring.ai.ollama.embedding.presence-penalty | \- | 0.0 |
| spring.ai.ollama.embedding.frequency-penalty | \- | 0.0 |
| spring.ai.ollama.embedding.mirostat | 启用 Mirostat 采样以控制困惑度。（默认：0，0 = 禁用，1 = Mirostat，2 = Mirostat 2.0） | 0 |
| spring.ai.ollama.embedding.mirostat-tau | 控制输出的连贯性和多样性之间的平衡。较低的值会产生更集中和连贯的文本。 | 5.0 |
| spring.ai.ollama.embedding.mirostat-eta | 影响算法对生成文本反馈的响应速度。较低的学习率会导致较慢的调整，而较高的学习率会使算法更具响应性。 | 0.1 |
| spring.ai.ollama.embedding.penalize-newline | \- | true |
| spring.ai.ollama.embedding.stop | 设置要使用的停止序列。当遇到此模式时，LLM 将停止生成文本并返回。可以通过在 modelfile 中指定多个单独的停止参数来设置多个停止模式。 | \- |
| spring.ai.ollama.embedding.functions | 在单个 prompt 请求中启用函数调用的函数列表，由其名称标识。具有这些名称的函数必须存在于 toolCallbacks 注册表中。 | \- |

::: tip 提示
所有以 `spring.ai.ollama.embedding` 为前缀的属性都可以在运行时通过向 `EmbeddingRequest` 调用添加请求特定的 [embedding-options](#embedding-options) 来覆盖。
:::

## 运行时选项 {#embedding-options}

[OllamaEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-ollama/src/main/java/org/springframework/ai/ollama/api/OllamaEmbeddingOptions.java) 提供 Ollama 配置，如要使用的模型、低级 GPU 和 CPU 调优等。

::: warning 重要
`OllamaOptions` 类已弃用。请改用 `OllamaChatOptions` 用于 chat 模型，`OllamaEmbeddingOptions` 用于 embedding 模型。新类提供类型安全的、特定于模型的配置选项。
:::

默认选项也可以使用 `spring.ai.ollama.embedding` 属性进行配置。

在启动时使用 `OllamaEmbeddingModel(OllamaApi ollamaApi, OllamaEmbeddingOptions options)` 配置用于所有 embedding 请求的默认选项。
在运行时，您可以使用 `OllamaEmbeddingOptions` 实例作为 `EmbeddingRequest` 的一部分来覆盖默认选项。

例如，为特定请求覆盖默认模型名称：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("Different-Embedding-Model-Deployment-Name"))
            .truncates(false)
            .build());
```

## 自动拉取模型 {#auto-pulling-models}

Spring AI Ollama 可以在您的 Ollama 实例中不可用时自动拉取模型。
此功能对于开发和测试以及将应用程序部署到新环境特别有用。

::: tip 提示
您还可以按名称拉取数千个免费的 [GGUF Hugging Face 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)。
:::

有三种拉取模型的策略：

- `always`（在 `PullModelStrategy.ALWAYS` 中定义）：始终拉取模型，即使它已经可用。这对于确保您使用的是最新版本的模型很有用。
- `when_missing`（在 `PullModelStrategy.WHEN_MISSING` 中定义）：仅在模型不可用时才拉取。这可能导致使用较旧版本的模型。
- `never`（在 `PullModelStrategy.NEVER` 中定义）：从不自动拉取模型。

::: danger 警告
由于下载模型时可能存在延迟，不建议在生产环境中自动拉取。相反，请考虑提前评估和预下载必要的模型。
:::

通过配置属性配置的所有模型和默认选项都可以在启动时自动拉取。
您可以使用配置属性配置拉取策略、超时和最大重试次数：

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

您可以在启动时初始化其他模型，这对于在运行时动态使用的模型很有用：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        embedding:
          additional-models:
            - mxbai-embed-large
            - nomic-embed-text
```

如果您只想将拉取策略应用于特定类型的模型，可以从初始化任务中排除 embedding 模型：

```yaml
spring:
  ai:
    ollama:
      init:
        pull-model-strategy: always
        embedding:
          include: false
```

此配置将把拉取策略应用于除 embedding 模型之外的所有模型。

## HuggingFace 模型 {#huggingface-models}

Ollama 可以开箱即用地访问所有 [GGUF Hugging Face](https://huggingface.co/models?library=gguf&amp;sort=trending) Embedding 模型。
您可以按名称拉取这些模型中的任何一个：`ollama pull hf.co/<username>/<model-repository>` 或配置自动拉取策略：[自动拉取模型](/spring/spring-ai/api/embeddings/ollama-embeddings#auto-pulling-models)：

```
spring.ai.ollama.embedding.model=hf.co/mixedbread-ai/mxbai-embed-large-v1
spring.ai.ollama.init.pull-model-strategy=always
```

- `spring.ai.ollama.embedding.model`：指定要使用的 [Hugging Face GGUF 模型](https://huggingface.co/models?library=gguf&amp;sort=trending)。
- `spring.ai.ollama.init.pull-model-strategy=always`：（可选）在启动时启用自动模型拉取。
  对于生产环境，您应该预先下载模型以避免延迟：`ollama pull hf.co/mixedbread-ai/mxbai-embed-large-v1`。

## 示例控制器 {#sample-controller}

这将创建一个 `EmbeddingModel` 实现，您可以将其注入到您的类中。
这是一个使用 `EmbeddingModel` 实现的简单 `@Controller` 类示例。

```java
@RestController
public class EmbeddingController {

    private final EmbeddingModel embeddingModel;

    @Autowired
    public EmbeddingController(EmbeddingModel embeddingModel) {
        this.embeddingModel = embeddingModel;
    }

    @GetMapping("/ai/embedding")
    public Map embed(@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
        EmbeddingResponse embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 手动配置 {#manual-configuration}

如果您不使用 Spring Boot，可以手动配置 `OllamaEmbeddingModel`。
为此，将 spring-ai-ollama 依赖添加到项目的 Maven pom.xml 或 Gradle `build.gradle` 构建文件：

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
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建文件。
:::

::: info 注意
`spring-ai-ollama` 依赖还提供对 `OllamaChatModel` 的访问。
有关 `OllamaChatModel` 的更多信息，请参阅 [Ollama Chat Client](../chat/ollama-chat.html) 部分。
:::

接下来，创建一个 `OllamaEmbeddingModel` 实例并使用专用的 `chroma/all-minilm-l6-v2-f32` embedding 模型计算两个输入文本的嵌入：

```java
var ollamaApi = OllamaApi.builder().build();

var embeddingModel = new OllamaEmbeddingModel(this.ollamaApi,
        OllamaEmbeddingOptions.builder()
			.model(OllamaModel.MISTRAL.id())
            .build());

EmbeddingResponse embeddingResponse = this.embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OllamaEmbeddingOptions.builder()
            .model("chroma/all-minilm-l6-v2-f32"))
            .truncate(false)
            .build());
```

`OllamaEmbeddingOptions` 为所有 embedding 请求提供配置信息。
