# OpenAI Text-to-Speech (TTS)

## 介绍 {#introduction}

Audio API 提供基于 OpenAI 的 TTS（文本到语音）模型的 speech 端点，使用户能够：

- 朗读书面博客文章。
- 生成多种语言的语音音频。
- 使用流式传输提供实时音频输出。

::: info 注意
从 `2.0.0-M5` 版本开始，Spring AI 在底层使用官方的 `openai-java` SDK 来支持所有 OpenAI 模型。这个过渡对于现有使用 OpenAI API 属性和构建器的用户应该是无缝的，不会有破坏性变更。如果您发现任何问题，请在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 向我们报告。
:::

## 前提条件 {#prerequisites}

1. 创建一个 OpenAI 账户并获取 API 密钥。您可以在 [OpenAI 注册页面](https://platform.openai.com/signup) 注册，并在 [API Keys 页面](https://platform.openai.com/account/api-keys) 生成 API 密钥。
2. 将 `spring-ai-openai` 依赖项添加到项目的构建文件中。有关更多信息，请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称已有重大变更。
请参阅 [升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) 了解更多信息。
:::

Spring AI 为 OpenAI Text-to-Speech 客户端提供 Spring Boot 自动配置。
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

## Speech 属性 {#speech-properties}

### 连接属性 {#connection-properties}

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

### 配置属性 {#configuration-properties}

::: info 注意
音频语音自动配置的启用和禁用现在通过前缀 `spring.ai.model.audio.speech` 的顶级属性进行配置。

要启用，spring.ai.model.audio.speech=openai（默认启用）

要禁用，spring.ai.model.audio.speech=none（或任何不匹配 openai 的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.openai.audio.speech` 用作属性前缀，让您可以配置 OpenAI Text-to-Speech 客户端。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.audio.speech | 启用 Audio Speech Model | openai |
| spring.ai.openai.audio.speech.base-url | 要连接的 URL | <https://api.openai.com> |
| spring.ai.openai.audio.speech.api-key | API 密钥 | \- |
| spring.ai.openai.audio.speech.organization-id | 可选，您可以指定用于 API 请求的组织。 | \- |
| spring.ai.openai.audio.speech.project-id | 可选，您可以指定用于 API 请求的项目。 | \- |
| spring.ai.openai.audio.speech.model | 用于生成音频的模型 ID。可用模型：`gpt-4o-mini-tts`（默认，针对速度和成本优化）、`gpt-4o-tts`（更高质量）、`tts-1`（旧版，针对速度优化）或 `tts-1-hd`（旧版，针对质量优化）。 | gpt-4o-mini-tts |
| spring.ai.openai.audio.speech.voice | 用于合成的声音。对于 OpenAI 的 TTS API，是所选模型的可用声音之一：alloy、echo、fable、onyx、nova 和 shimmer。 | alloy |
| spring.ai.openai.audio.speech.response-format | 音频输出的格式。支持的格式有 mp3、opus、aac、flac、wav 和 pcm。 | mp3 |
| spring.ai.openai.audio.speech.speed | 语音合成的速度。可接受的范围是 0.25（最慢）到 4.0（最快）。 | 1.0 |
| spring.ai.openai.audio.speech.instructions | 声音传递的控制指令（例如语调、节奏）。仅由 `gpt-4o-mini-tts` 等模型支持；`tts-1` 和 `tts-1-hd` 忽略此项。 | \- |

::: info 注意
您可以覆盖通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 和 `spring.ai.openai.project-id` 属性。
如果设置了 `spring.ai.openai.audio.speech.base-url`、`spring.ai.openai.audio.speech.api-key`、`spring.ai.openai.audio.speech.organization-id` 和 `spring.ai.openai.audio.speech.project-id` 属性，则它们优先于通用属性。
如果您想为不同的模型和不同的模型端点使用不同的 OpenAI 账户，这将很有用。
:::

::: tip 提示
所有以 `spring.ai.openai.audio.speech` 为前缀的属性都可以在运行时覆盖。
:::

## 运行时选项 {#speech-options}

`OpenAiAudioSpeechOptions` 类提供发出文本到语音请求时使用的选项。
在启动时，使用 `spring.ai.openai.audio.speech` 指定的选项，但您可以在运行时覆盖这些选项。

`OpenAiAudioSpeechOptions` 类实现了 `TextToSpeechOptions` 接口，提供可移植和 OpenAI 特定的配置选项。

例如：

```java
OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .model("gpt-4o-mini-tts")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.ALLOY)
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .speed(1.0)
    .instructions("Friendly; warm tone; natural pauses")
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = openAiAudioSpeechModel.call(speechPrompt);
```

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

接下来，创建一个 `OpenAiAudioSpeechModel`：

```java
var openAiAudioApi = new OpenAiAudioApi()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .build();

var openAiAudioSpeechModel = new OpenAiAudioSpeechModel(openAiAudioApi);

var speechOptions = OpenAiAudioSpeechOptions.builder()
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .speed(1.0)
    .model(OpenAiAudioApi.TtsModel.GPT_4_O_MINI_TTS.value)
    .build();

var speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = openAiAudioSpeechModel.call(speechPrompt);

// 访问元数据（速率限制信息）
OpenAiAudioSpeechResponseMetadata metadata = (OpenAiAudioSpeechResponseMetadata) response.getMetadata();

byte[] responseAsBytes = response.getResult().getOutput();
```

## 流式实时音频 {#streaming-real-time-audio}

Speech API 提供使用块传输编码的实时音频流支持。这意味着音频可以在完整文件生成并可用之前就开始播放。

`OpenAiAudioSpeechModel` 实现了 `StreamingTextToSpeechModel` 接口，提供标准和流式功能。

```java
var openAiAudioApi = new OpenAiAudioApi()
    .apiKey(System.getenv("OPENAI_API_KEY"))
    .build();

var openAiAudioSpeechModel = new OpenAiAudioSpeechModel(openAiAudioApi);

OpenAiAudioSpeechOptions speechOptions = OpenAiAudioSpeechOptions.builder()
    .voice(OpenAiAudioApi.SpeechRequest.Voice.ALLOY)
    .speed(1.0)
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .model(OpenAiAudioApi.TtsModel.GPT_4_O_MINI_TTS.value)
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Today is a wonderful day to build something people love!", speechOptions);

Flux<TextToSpeechResponse> responseStream = openAiAudioSpeechModel.stream(speechPrompt);

// 您也可以直接流式传输原始音频字节
Flux<byte[]> audioByteStream = openAiAudioSpeechModel.stream("Hello, world!");
```

流的每个元素最多携带 8 KB 的音频，这是 `OpenAiAudioSpeechModel` 从底层 HTTP 响应读取字节时使用的内部读取缓冲区大小；块可能比这小，取决于每次读取时从 OpenAI 收到了多少数据。

::: tip 提示
如果您需要将此流传递给只接受阻塞 `java.io.InputStream` 的 API，请参阅 [将流作为阻塞 InputStream 使用](/spring/spring-ai/api/audio/speech#streaming-consume-inputstream) 了解重要的实践和经过测试的参考实现。
:::

每个打开的流在其整个响应持续时间内会占用一个线程，因此 `OpenAiAudioSpeechModel` 在专用的有界弹性调度器上运行流式传输，而不是 Reactor 共享的 `Schedulers.boundedElastic()`，以防止繁重的语音流负载使应用程序中其他不相关的阻塞工作饥饿。
使用 `OpenAiAudioSpeechModel.builder().streamScheduler(customScheduler)` 覆盖它，以在组件之间共享调度器或根据预期的并发流负载调整池大小。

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

## 迁移指南 {#migration-guide}

如果您要从已弃用的 `SpeechModel` 和 `SpeechPrompt` 类升级，本指南提供了迁移到新共享接口的详细说明。

### 破坏性变更摘要 {#breaking-changes-summary}

此迁移包括以下破坏性变更：

1. **已移除的类**：从 `org.springframework.ai.openai.audio.speech` 包中移除了六个已弃用的类
2. **包变更**：核心 TTS 类移至 `org.springframework.ai.audio.tts` 包
3. **类型变更**：所有 OpenAI TTS 组件中的 `speed` 参数从 `Float` 变更为 `Double`
4. **接口层次结构**：`TextToSpeechModel` 现在扩展 `StreamingTextToSpeechModel`

### 类映射参考 {#class-mapping-reference}

| 已弃用（已移除） | 新接口 |
| --- | --- |
| `SpeechModel` | `TextToSpeechModel` |
| `StreamingSpeechModel` | `StreamingTextToSpeechModel` |
| `SpeechPrompt` | `TextToSpeechPrompt` |
| `SpeechResponse` | `TextToSpeechResponse` |
| `SpeechMessage` | `TextToSpeechMessage` |
| `Speech`（在 `org.springframework.ai.openai.audio.speech` 中） | `Speech`（在 `org.springframework.ai.audio.tts` 中） |

### 分步迁移说明 {#step-by-step-migration-instructions}

#### 步骤 1：更新导入 {#step-1-update-imports}

将所有从旧 `org.springframework.ai.openai.audio.speech` 包的导入替换为新的共享接口：

```text
查找:    import org.springframework.ai.openai.audio.speech.SpeechModel;
替换为: import org.springframework.ai.audio.tts.TextToSpeechModel;

查找:    import org.springframework.ai.openai.audio.speech.StreamingSpeechModel;
替换为: import org.springframework.ai.audio.tts.StreamingTextToSpeechModel;

查找:    import org.springframework.ai.openai.audio.speech.SpeechPrompt;
替换为: import org.springframework.ai.audio.tts.TextToSpeechPrompt;

查找:    import org.springframework.ai.openai.audio.speech.SpeechResponse;
替换为: import org.springframework.ai.audio.tts.TextToSpeechResponse;

查找:    import org.springframework.ai.openai.audio.speech.SpeechMessage;
替换为: import org.springframework.ai.audio.tts.TextToSpeechMessage;

查找:    import org.springframework.ai.openai.audio.speech.Speech;
替换为: import org.springframework.ai.audio.tts.Speech;
```

#### 步骤 2：更新类型引用 {#step-2-update-type-references}

替换代码中的所有类型引用：

```text
查找:    SpeechModel
替换为: TextToSpeechModel

查找:    StreamingSpeechModel
替换为: StreamingTextToSpeechModel

查找:    SpeechPrompt
替换为: TextToSpeechPrompt

查找:    SpeechResponse
替换为: TextToSpeechResponse

查找:    SpeechMessage
替换为: TextToSpeechMessage
```

#### 步骤 3：更新 Speed 参数（Float → Double） {#step-3-update-speed-parameter-float-double}

`speed` 参数已从 `Float` 变更为 `Double`。更新所有出现的地方：

```text
查找:    .speed(1.0f)
替换为: .speed(1.0)

查找:    .speed(0.5f)
替换为: .speed(0.5)

查找:    Float speed
替换为: Double speed
```

如果您有带有 Float 值的序列化数据或配置文件，您也需要更新它们：

```json
// 之前
{
  "speed": 1.0
}

// 之后（JSON 无需代码更改，但要注意 Java 中的类型变更）
{
  "speed": 1.0
}
```

#### 步骤 4：更新 Bean 声明 {#step-4-update-bean-declarations}

如果您有 Spring Boot 自动配置或手动 bean 定义：

```java
// 之前
@Bean
public SpeechModel speechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}

// 之后
@Bean
public TextToSpeechModel textToSpeechModel(OpenAiAudioApi audioApi) {
    return new OpenAiAudioSpeechModel(audioApi);
}
```

### 代码迁移示例 {#code-migration-examples}

#### 示例 1：基本文本到语音转换 {#example-1-basic-text-to-speech-conversion}

**之前（已弃用）：**

```java
import org.springframework.ai.openai.audio.speech.*;

@Service
public class OldNarrationService {

    private final SpeechModel speechModel;

    public OldNarrationService(SpeechModel speechModel) {
        this.speechModel = speechModel;
    }

    public byte[] createNarration(String text) {
        SpeechPrompt prompt = new SpeechPrompt(text);
        SpeechResponse response = speechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

**之后（使用共享接口）：**

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;

@Service
public class NarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public NarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] createNarration(String text) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

#### 示例 2：带自定义选项的文本到语音 {#example-2-text-to-speech-with-custom-options}

**之前（已弃用）：**

```java
import org.springframework.ai.openai.audio.speech.*;
import org.springframework.ai.openai.api.OpenAiAudioApi;

SpeechModel model = new OpenAiAudioSpeechModel(audioApi);

OpenAiAudioSpeechOptions options = OpenAiAudioSpeechOptions.builder()
    .model("tts-1")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.NOVA)
    .speed(1.0f)  // Float 值
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .build();

SpeechPrompt prompt = new SpeechPrompt("Hello, world!", options);
SpeechResponse response = model.call(prompt);
byte[] audio = response.getResult().getOutput();
```

**之后（使用共享接口）：**

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;
import org.springframework.ai.openai.OpenAiAudioSpeechOptions;
import org.springframework.ai.openai.api.OpenAiAudioApi;

TextToSpeechModel model = new OpenAiAudioSpeechModel(audioApi);

OpenAiAudioSpeechOptions options = OpenAiAudioSpeechOptions.builder()
    .model("tts-1")
    .voice(OpenAiAudioApi.SpeechRequest.Voice.NOVA)
    .speed(1.0)  // Double 值
    .responseFormat(OpenAiAudioApi.SpeechRequest.AudioResponseFormat.MP3)
    .build();

TextToSpeechPrompt prompt = new TextToSpeechPrompt("Hello, world!", options);
TextToSpeechResponse response = model.call(prompt);
byte[] audio = response.getResult().getOutput();
```

#### 示例 3：流式文本到语音 {#example-3-streaming-text-to-speech}

**之前（已弃用）：**

```java
import org.springframework.ai.openai.audio.speech.*;
import reactor.core.publisher.Flux;

StreamingSpeechModel model = new OpenAiAudioSpeechModel(audioApi);
SpeechPrompt prompt = new SpeechPrompt("Stream this text");

Flux<SpeechResponse> stream = model.stream(prompt);
stream.subscribe(response -> {
    byte[] audioChunk = response.getResult().getOutput();
    // 处理音频块
});
```

**之后（使用共享接口）：**

```java
import org.springframework.ai.audio.tts.*;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;
import reactor.core.publisher.Flux;

TextToSpeechModel model = new OpenAiAudioSpeechModel(audioApi);
TextToSpeechPrompt prompt = new TextToSpeechPrompt("Stream this text");

Flux<TextToSpeechResponse> stream = model.stream(prompt);
stream.subscribe(response -> {
    byte[] audioChunk = response.getResult().getOutput();
    // 处理音频块
});
```

#### 示例 4：使用 Spring Boot 的依赖注入 {#example-4-dependency-injection-with-spring-boot}

**之前（已弃用）：**

```java
@RestController
public class OldSpeechController {

    private final SpeechModel speechModel;

    @Autowired
    public OldSpeechController(SpeechModel speechModel) {
        this.speechModel = speechModel;
    }

    @PostMapping("/narrate")
    public ResponseEntity<byte[]> narrate(@RequestBody String text) {
        SpeechPrompt prompt = new SpeechPrompt(text);
        SpeechResponse response = speechModel.call(prompt);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("audio/mpeg"))
            .body(response.getResult().getOutput());
    }
}
```

**之后（使用共享接口）：**

```java
@RestController
public class SpeechController {

    private final TextToSpeechModel textToSpeechModel;

    @Autowired
    public SpeechController(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    @PostMapping("/narrate")
    public ResponseEntity<byte[]> narrate(@RequestBody String text) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("audio/mpeg"))
            .body(response.getResult().getOutput());
    }
}
```

### Spring Boot 配置变更 {#spring-boot-configuration-changes}

Spring Boot 自动配置属性保持不变。您不需要更改 `application.properties` 或 `application.yml` 文件。

但是，如果您有显式的 bean 引用或限定符，请更新它们：

```java
// 之前
@Qualifier("speechModel")

// 之后
@Qualifier("textToSpeechModel")
```

### 迁移的好处 {#benefits-of-the-migration}

- **可移植性**：编写一次代码，轻松在 OpenAI、ElevenLabs 或其他 TTS 提供商之间切换
- **一致性**：与 ChatModel 和其他 Spring AI 抽象相同的模式
- **类型安全**：改进的类型层次结构，具有适当的接口实现
- **面向未来**：新的 TTS 提供商将自动与您现有的代码一起工作
- **标准化**：所有 TTS 提供商的 speed 参数使用一致的 `Double` 类型

### 常见迁移问题和解决方案 {#common-migration-issues-and-solutions}

#### 问题 1：编译错误 - 找不到符号 SpeechModel {#issue-1-compilation-error-cannot-find-symbol-speechmodel}

**错误：**

```
error: cannot find symbol SpeechModel
```

**解决方案：** 按照步骤 1 中的描述更新您的导入，将 `SpeechModel` 更改为 `TextToSpeechModel`。

#### 问题 2：类型不匹配 - Float 无法转换为 Double {#issue-2-type-mismatch-float-cannot-be-converted-to-double}

**错误：**

```
error: incompatible types: float cannot be converted to Double
```

**解决方案：** 从浮点字面量中删除 `f` 后缀（例如，将 `1.0f` 更改为 `1.0`）。

#### 问题 3：运行时 Bean 创建错误 {#issue-3-bean-creation-error-at-runtime}

**错误：**

```
NoSuchBeanDefinitionException: No qualifying bean of type 'SpeechModel'
```

**解决方案：** 将您的依赖注入更新为使用 `TextToSpeechModel` 而不是 `SpeechModel`。

## 示例代码 {#example-code}

- [OpenAiAudioSpeechModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/test/java/org/springframework/ai/openai/audio/OpenAiAudioSpeechModelIT.java) 测试提供了一些关于如何使用该库的一般示例。
