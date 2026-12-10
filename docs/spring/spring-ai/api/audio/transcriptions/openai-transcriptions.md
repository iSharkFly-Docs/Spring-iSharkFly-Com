# OpenAI Transcriptions

Spring AI 支持 [OpenAI 的 Transcription 模型](https://platform.openai.com/docs/api-reference/audio/createTranscription)。

::: info 注意
从 `2.0.0-M5` 版本开始，Spring AI 在底层使用官方的 `openai-java` SDK 来支持所有 OpenAI 模型。这个过渡对于现有使用 OpenAI API 属性和构建器的用户应该是无缝的，不会有破坏性变更。如果您发现任何问题，请在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 向我们报告。
:::

## 前提条件 {#prerequisites}

您需要在 OpenAI 创建一个 API 密钥来访问 ChatGPT 模型。
在 [OpenAI 注册页面](https://platform.openai.com/signup) 创建账户，并在 [API Keys 页面](https://platform.openai.com/account/api-keys) 生成令牌。
Spring AI 项目定义了一个名为 `spring.ai.openai.api-key` 的配置属性，您应该将其设置为从 openai.com 获取的 `API Key` 值。
导出环境变量是设置该配置属性的一种方式：

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称已有重大变更。
请参阅 [升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) 了解更多信息。
:::

Spring AI 为 OpenAI Transcription 客户端提供 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分，将 Spring AI BOM 添加到您的构建文件中。
:::

### Transcription 属性 {#transcription-properties}

#### 连接属性 {#connection-properties}

前缀 `spring.ai.openai` 用作属性前缀，让您可以连接到 OpenAI。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.openai.base-url | 要连接的 URL | <https://api.openai.com> |
| spring.ai.openai.api-key | API 密钥 | \- |
| spring.ai.openai.organization-id | 可选，您可以指定用于 API 请求的组织。 | \- |
| spring.ai.openai.project-id | 可选，您可以指定用于 API 请求的项目。 | \- |
| spring.ai.openai.timeout | OpenAI 客户端的请求超时时间。 | 60 秒 |
| spring.ai.openai.max-retries | OpenAI 客户端的最大重试次数。 | 3 |
| spring.ai.openai.proxy | OpenAI 客户端的代理设置。 | \- |
| spring.ai.openai.custom-headers | 添加到 OpenAI 客户端请求的自定义 HTTP 头。 | 空 |
| spring.ai.openai.connection-pool-metrics-enabled | 是否为底层 OkHttp 客户端启用连接池指标。 | false |

::: tip 提示
对于属于多个组织的用户（或通过旧版用户 API 密钥访问项目的用户），可以选择指定用于 API 请求的组织和项目。
这些 API 请求的使用量将计入指定组织和项目的用量。
:::

#### 配置属性 {#configuration-properties}

::: info 注意
音频转录自动配置的启用和禁用现在通过前缀 `spring.ai.model.audio.transcription` 的顶级属性进行配置。

要启用，spring.ai.model.audio.transcription=openai（默认启用）

要禁用，spring.ai.model.audio.transcription=none（或任何不匹配 openai 的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.openai.audio.transcription` 用作属性前缀，让您可以配置 OpenAI transcription 模型的重试机制。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.audio.transcription | 启用 OpenAI Audio Transcription Model | openai |
| spring.ai.openai.audio.transcription.base-url | 要连接的 URL | <https://api.openai.com> |
| spring.ai.openai.audio.transcription.api-key | API 密钥 | \- |
| spring.ai.openai.audio.transcription.organization-id | 可选，您可以指定用于 API 请求的组织。 | \- |
| spring.ai.openai.audio.transcription.project-id | 可选，您可以指定用于 API 请求的项目。 | \- |
| spring.ai.openai.audio.transcription.model | 用于转录的模型 ID。可用模型：`gpt-4o-transcribe`（由 GPT-4o 支持的语音转文本）、`gpt-4o-mini-transcribe`（由 GPT-4o mini 支持的语音转文本）、`gpt-4o-transcribe-diarize`（说话人分离）或 `whisper-1`（通用语音识别模型，默认）。 | whisper-1 |
| spring.ai.openai.audio.transcription.response-format | 转录输出的格式：`json`、`text`、`srt`、`verbose_json`、`vtt` 或 `diarized_json`（带说话人标签的片段，需要 `gpt-4o-transcribe-diarize`）。 | text |
| spring.ai.openai.audio.transcription.prompt | 可选文本，用于指导模型的风格或继续之前的音频片段。提示应与音频语言匹配。 |  |
| spring.ai.openai.audio.transcription.language | 输入音频的语言。以 ISO-639-1 格式提供输入语言将提高准确性和延迟。 |  |
| spring.ai.openai.audio.transcription.temperature | 采样温度，介于 0 和 1 之间。较高的值（如 0.8）会使输出更随机，而较低的值（如 0.2）会使其更集中和确定性。如果设置为 0，模型将使用对数概率自动增加温度，直到达到某些阈值。 | 0 |
| spring.ai.openai.audio.transcription.timestamp-granularities | 此转录要填充的时间戳粒度。response_format 必须设置为 `verbose_json` 才能使用时间戳粒度。支持以下选项之一或两者：`word` 或 `segment`。注意：片段时间戳没有额外延迟，但生成单词时间戳会产生额外延迟。 | segment |
| spring.ai.openai.audio.transcription.known-speaker-names | 说话人名称（最多 4 个），与 `known-speaker-references` 按位置匹配。仅用于 `gpt-4o-transcribe-diarize`。 |  |
| spring.ai.openai.audio.transcription.known-speaker-references | 已知说话人的音频样本（作为数据 URL，例如 `data:audio/wav;base64,...`），与 `known-speaker-names` 按位置匹配。仅用于 `gpt-4o-transcribe-diarize`。 |  |
| spring.ai.openai.audio.transcription.chunking-strategy | 控制音频如何分块。通过此属性仅支持 `auto`；使用 `OpenAiAudioTranscriptionOptions.Builder` 以编程方式进行语音活动检测调优。`whisper-1` 不支持。 |  |
| spring.ai.openai.audio.transcription.diarized-json-workaround-enabled | 是否绕过已知的 OpenAI Java SDK 错误（[openai-java#802](https://github.com/openai/openai-java/issues/802)），该错误错误分类 `diarized_json` 响应。请参阅 [diarized-json-workaround](#diarized-json-workaround)。 | true |

::: info 注意
您可以覆盖通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 和 `spring.ai.openai.project-id` 属性。
如果设置了 `spring.ai.openai.audio.transcription.base-url`、`spring.ai.openai.audio.transcription.api-key`、`spring.ai.openai.audio.transcription.organization-id` 和 `spring.ai.openai.audio.transcription.project-id` 属性，则它们优先于通用属性。
如果您想为不同的模型和不同的模型端点使用不同的 OpenAI 账户，这将很有用。
:::

::: tip 提示
所有以 `spring.ai.openai.audio.transcription` 为前缀的属性都可以在运行时覆盖。
:::

## 运行时选项 {#transcription-options}

`OpenAiAudioTranscriptionOptions` 类提供发出转录请求时使用的选项。
在启动时，使用 `spring.ai.openai.audio.transcription` 指定的选项，但您可以在运行时覆盖这些选项。

例如：

```java
OpenAiAudioTranscriptionOptions transcriptionOptions = OpenAiAudioTranscriptionOptions.builder()
    .language("en")
    .prompt("Ask not this, but ask that")
    .temperature(0f)
    .responseFormat(AudioResponseFormat.VTT)
    .build();
AudioTranscriptionPrompt transcriptionRequest = new AudioTranscriptionPrompt(audioFile, transcriptionOptions);
AudioTranscriptionResponse response = openAiTranscriptionModel.call(transcriptionRequest);
```

### 响应元数据 {#response-metadata}

对于 `verbose_json` 和 `diarized_json`，`response.getMetadata()` 是一个 `OpenAiAudioTranscriptionResponseMetadata`，除了转录文本外，还暴露 `getDuration()`、`getLanguage()`、`getUsage()`、`getSegments()` 和 `getWords()`。对于其他响应格式，这些是 `null`/空。

### `diarized_json` SDK 变通方案 {#diarized-json-workaround}

OpenAI Java SDK（截至 `4.42.0`）错误分类 `diarized_json` 响应，否则会将原始 JSON 负载作为转录文本显示（[openai-java#802](https://github.com/openai/openai-java/issues/802)）。Spring AI 检测到这一点并自动恢复干净的文本、说话人片段和使用情况。`duration` 对于此格式不可用，因为 API 不返回它。使用 `OpenAiAudioTranscriptionOptions.Builder#diarizedJsonWorkaroundEnabled(false)` 或 `spring.ai.openai.audio.transcription.diarized-json-workaround-enabled=false` 禁用变通方案。

## 手动配置 {#manual-configuration}

将 `spring-ai-openai` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建一个 `OpenAiAudioTranscriptionModel`：

```java
var transcriptionOptions = OpenAiAudioTranscriptionOptions.builder()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .responseFormat(AudioResponseFormat.TEXT)
    .temperature(0f)
    .build();

var openAiAudioTranscriptionModel = OpenAiAudioTranscriptionModel.builder()
    .options(transcriptionOptions)
    .build();

var audioFile = new FileSystemResource("/path/to/your/resource/speech/jfk.flac");

AudioTranscriptionPrompt transcriptionRequest = new AudioTranscriptionPrompt(audioFile, transcriptionOptions);
AudioTranscriptionResponse response = openAiAudioTranscriptionModel.call(transcriptionRequest);
```

## 自定义 HTTP 客户端 {#customizing-the-http-client}

Spring AI 在底层使用官方的 `openai-java` SDK，并使用由 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端配置其 HTTP 传输。
您可以通过暴露一个或多个 `OpenAiHttpClientBuilderCustomizer` bean 来在创建底层 `OkHttpClient` 之前拦截该构建器。
每个自定义器接收由每个 OpenAI 模型（chat、embedding、image、audio、moderation）使用的相同构建器，因此自定义将统一应用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（认证、传播头、自定义日志）；
- 替换调度器 `ExecutorService`（例如，通过虚拟线程路由异步 I/O）；
- 配置代理、SSL、主机名验证或构建器暴露的连接池大小。

当存在多个自定义器时，它们按 `@Order` / `Ordered` 顺序应用，在 Spring AI 自己的默认值之后，因此用户代码优先。

通过 `OpenAi*Model.Builder` 手动连接模型时，也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 示例代码 {#example-code}

- [OpenAiAudioTranscriptionModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/transcription/OpenAiAudioTranscriptionModelIT.java) 测试提供了一些关于如何使用该库的一般示例。
