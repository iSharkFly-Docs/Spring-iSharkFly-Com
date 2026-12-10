# Google GenAI Text-to-Speech (TTS)

Spring AI 支持通过 `GoogleGenAiTextToSpeechModel`（实现可移植的 `TextToSpeechModel` 接口）使用 Google [Gemini-TTS](https://ai.google.dev/gemini-api/docs/speech-generation) 模型进行文本到语音转换。

::: info 注意
Gemini-TTS 由 Google GenAI SDK (`com.google.genai`) 支持，这是 Google GenAI chat、embedding 和 image 模型使用的同一客户端。语音通过带有 `AUDIO` 响应模态和 `speechConfig` 的 `generateContent` 生成，而不是通过旧版 `google-cloud-texttospeech` 库。
:::

## 前提条件 {#prerequisites}

选择以下认证方法之一：

### 选项 1：Gemini Developer API（API 密钥） {#option-1-gemini-developer-api-api-key}

- 从 [Google AI Studio](https://aistudio.google.com/app/apikey) 获取 API 密钥
- 将 API 密钥设置为环境变量或在应用程序属性中设置。
  无需 Google Cloud 项目。

### 选项 2：Vertex AI（Google Cloud） {#option-2-vertex-ai-google-cloud}

- 安装适合您操作系统的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 通过运行以下命令进行认证。
  将 `PROJECT_ID` 替换为您的 Google Cloud 项目 ID，将 `ACCOUNT` 替换为您的 Google Cloud 用户名。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

- 或者，将 `spring.ai.google.genai.credentials-uri` 指向服务账号 JSON。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称已有重大变更。
请参阅 [升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) 了解更多信息。
:::

Spring AI 为 Google GenAI Text To Speech Model 提供 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-tts</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-tts'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分，将 Spring AI BOM 添加到您的构建文件中。
:::

## Text To Speech 属性 {#text-to-speech-properties}

### 连接属性 {#connection-properties}

前缀 `spring.ai.google.genai` 用作属性前缀，让您可以连接到 Gemini API。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.google.genai.api-key | Gemini Developer API 的 API 密钥。提供后，客户端使用 Gemini Developer API 而不是 Vertex AI。 | \- |
| spring.ai.google.genai.project-id | Google Cloud 项目 ID（Vertex AI 模式必需）。 | \- |
| spring.ai.google.genai.location | Vertex AI 位置。 | global |
| spring.ai.google.genai.credentials-uri | Google Cloud 凭据 JSON 的资源 URI。未设置时，使用应用程序默认凭据 (ADC)。仅适用于 Vertex AI。 | \- |

### 启用和禁用 Text To Speech 自动配置 {#enabling-and-disabling-text-to-speech-auto-configuration}

Spring AI 使用配置属性 `spring.ai.model.audio.speech` 让您启用或禁用 tts 模型。

要启用，将 `spring.ai.model.audio.speech` 设置为 `google-genai`（默认启用）。

要禁用，将 `spring.ai.model.audio.speech` 设置为 `none`（或任何不匹配 `google-genai` 的值）。

此配置对于允许多个不同的 tts 提供商很有用。

```application.properties
spring.ai.model.audio.speech=google-genai
```

### Text To Speech 生成属性 {#text-to-speech-generation-properties}

前缀 `spring.ai.google.genai.tts` 是让您配置 tts 模型的属性前缀。这些属性映射到使用 `AUDIO` 响应模态请求的 `GenerateContentConfig` 的 `speechConfig` 字段。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.google.genai.tts.model | 要使用的 Gemini-TTS 模型。可选值：`gemini-2.5-flash-tts`、`gemini-2.5-pro-tts`、`gemini-2.5-flash-lite-tts`。 | gemini-2.5-flash-tts |
| spring.ai.google.genai.tts.voice-name | 用于单讲话者合成的预置声音名称（映射到 `speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName`），例如 `Kore`、`Leda`、`Callirrhoe`。与 `speaker-voice-configs` 互斥。 | Kore |
| spring.ai.google.genai.tts.language-code | 语音合成的语言代码（ISO 639-1），例如 `en`。 | \- |
| spring.ai.google.genai.tts.style-prompt | 可选的自然语言风格指令，描述文本应如何朗读，例如 "Say the following in a curious way"。它会添加到 `TextToSpeechPrompt` 携带的文本之前。 | \- |
| spring.ai.google.genai.tts.speaker-voice-configs | 用于多讲话者合成的讲话者到声音映射列表（映射到 `speechConfig.multiSpeakerVoiceConfig.speakerVoiceConfigs`）。必须提供正好两个条目，每个条目将 `speaker`（与文本中使用的讲话者标签匹配）与 `voice-name`（预置声音）配对。与 `voice-name` 互斥。 | \- |
| spring.ai.google.genai.tts.multi-speaker-turns | 要合成的多讲话者轮次列表，呈现为 `Speaker: text` 行，用于替代 `TextToSpeechPrompt` 中传递的纯文本。每个条目将 `speaker`（与 `speaker-voice-configs` 中的讲话者匹配）与该轮次要说的 `text` 配对。 | \- |
| spring.ai.google.genai.tts.audio-encoding | 音频字节流的格式。Gemini-TTS 模型始终生成 24 kHz、16 位、单声道 PCM 音频；`PCM` 返回原始字节，`LINEAR16` 用 WAV 头包装它们。可选值：`LINEAR16`、`PCM`。 | LINEAR16 |

::: info 注意
Google GenAI SDK 还通过 `speechConfig.voiceConfig.replicatedVoiceConfig`（声音样本加上录制的同意书）支持声音克隆。这通过 `GoogleGenAiAudioSpeechOptions.ReplicatedVoice` 以编程方式暴露（参见 [运行时选项](#runtime-options)），不能通过配置属性绑定。
:::

::: tip 提示
Gemini-TTS 模型仅通过自然语言引导：没有 `speed`、`pitch` 或音量参数。通过文本本身或 `style-prompt` 选项控制语调、节奏、口音和情感。
:::

## 模型选择 {#model-selection}

Google 提供具有不同功能的不同 Gemini-TTS 模型代：

- `gemini-2.5-flash-tts` 低延迟且经济高效，支持单讲话者和多讲话者合成。适合实时语音助手和大容量日常应用。
- `gemini-2.5-pro-tts` 为播客生成、有声书和客户支持等结构化工作流提供高度控制。
- `gemini-2.5-flash-lite-tts` 是仅支持单讲话者合成的低延迟、经济高效的预览模型。

所有 Gemini-TTS 模型都是可控的：自然语言风格指令（嵌入文本或通过 `style-prompt` 设置）可以引导语调、节奏、口音和情感表达。

## 运行时选项 {#runtime-options}

`GoogleGenAiAudioSpeechOptions` 类提供发出 tts 时使用的选项。
在启动时，使用 `spring.ai.google.genai.tts` 属性指定的选项，但您可以在运行时覆盖这些选项。

例如，使用选择的声音和风格提示进行单讲话者合成：

```java
GoogleGenAiAudioSpeechOptions ttsOptions = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .voiceName("Kore")
    .languageCode("en")
    .stylePrompt("Say the following in a curious way")
    .build();

TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt(text, ttsOptions);
TextToSpeechResponse response = ttsModel.call(ttsRequest);
```

或者多讲话者合成，其中文本命名每个讲话者，`speakerVoiceConfigs` 将每个讲话者映射到声音：

```java
GoogleGenAiAudioSpeechOptions ttsOptions = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .speakerVoiceConfigs(List.of(
        new SpeakerVoiceConfig("Sam", "Kore"),
        new SpeakerVoiceConfig("Bob", "Charon")))
    .build();

String text = """
        Sam: How's it going today?
        Bob: Not too bad, how about you?
        """;

TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt(text, ttsOptions);
TextToSpeechResponse response = ttsModel.call(ttsRequest);
```

多讲话者输入也可以直接通过 `multiSpeakerTurns` 提供，而不是依赖模型从纯文本解析讲话者标签：

```java
GoogleGenAiAudioSpeechOptions ttsOptions = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .speakerVoiceConfigs(List.of(
        new SpeakerVoiceConfig("Sam", "Kore"),
        new SpeakerVoiceConfig("Bob", "Charon")))
    .multiSpeakerTurns(List.of(
        new MultiSpeakerTurn("Sam", "How's it going today?"),
        new MultiSpeakerTurn("Bob", "Not too bad, how about you?")))
    .build();

TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt("ignored, turns take precedence", ttsOptions);
TextToSpeechResponse response = ttsModel.call(ttsRequest);
```

通过复制声音（24 kHz、16 位、单声道 WAV 声音样本加上录制的同意书，或先前验证的同意书的签名）支持声音克隆：

```java
byte[] voiceSample = Files.readAllBytes(Path.of("voice-sample.wav"));
byte[] consent = Files.readAllBytes(Path.of("consent.wav"));

GoogleGenAiAudioSpeechOptions ttsOptions = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .replicatedVoice(new GoogleGenAiAudioSpeechOptions.ReplicatedVoice(
        voiceSample, consent, "audio/wav", null))
    .build();

TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt(text, ttsOptions);
TextToSpeechResponse response = ttsModel.call(ttsRequest);
```

## 示例 Controller {#sample-controller}

创建一个新的 Spring Boot 项目并将 `spring-ai-starter-model-google-genai-tts` 添加到您的依赖项中。

在 `src/main/resources` 下添加一个 `application.properties` 文件：

### 使用 Gemini Developer API（API 密钥） {#using-gemini-developer-api-api-key}

```application.properties
spring.ai.google.genai.api-key=YOUR_API_KEY
spring.ai.google.genai.tts.model=gemini-2.5-flash-tts
spring.ai.google.genai.tts.voice-name=Kore
```

### 使用 Vertex AI {#using-vertex-ai}

```application.properties
spring.ai.google.genai.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.location=global
spring.ai.google.genai.tts.model=gemini-2.5-flash-tts
spring.ai.google.genai.tts.voice-name=Kore
```

```java
@RestController
public class TextToSpeechController {

    private final GoogleGenAiTextToSpeechModel ttsModel;

    TextToSpeechController(GoogleGenAiTextToSpeechModel ttsModel) {
        this.ttsModel = ttsModel;
    }

    @GetMapping("/ai/tts")
    public List<Speech> synthetize(String text) {
        TextToSpeechPrompt ttsRequest = new TextToSpeechPrompt(text);
        TextToSpeechResponse response = ttsModel.call(ttsRequest);
        return response.getResults();
    }
}
```

## 手动配置 {#manual-configuration}

将 `spring-ai-google-genai-tts` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-tts</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-tts'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建一个 `GoogleGenAiTextToSpeechModel`：

### 使用 API 密钥 {#using-api-key}

```java
var connectionDetails = GoogleGenAiTextToSpeechConnectionDetails.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

var options = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .voiceName("Kore")
    .build();

var ttsModel = new GoogleGenAiTextToSpeechModel(connectionDetails, options);

TextToSpeechResponse response = ttsModel
    .call(new TextToSpeechPrompt("Hello from Spring AI and Gemini text to speech."));
System.out.println(response.getResults());
```

### 使用 Vertex AI {#using-vertex-ai-2}

```java
var connectionDetails = GoogleGenAiTextToSpeechConnectionDetails.builder()
    .projectId("YOUR_PROJECT_ID")
    .location("global")
    .build();

var options = GoogleGenAiAudioSpeechOptions.builder()
    .model("gemini-2.5-flash-tts")
    .voiceName("Kore")
    .build();

var ttsModel = new GoogleGenAiTextToSpeechModel(connectionDetails, options);

TextToSpeechResponse response = ttsModel
    .call(new TextToSpeechPrompt("Hello from Spring AI and Gemini text to speech."));
System.out.println(response.getResults());
```
