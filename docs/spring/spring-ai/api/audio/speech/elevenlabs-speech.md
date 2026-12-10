# ElevenLabs Text-to-Speech (TTS)

## 介绍 {#introduction}

ElevenLabs 使用深度学习提供自然发音的语音合成软件。其 AI 音频模型可以跨 32 种语言生成逼真、多样且上下文感知的语音、声音和音效。ElevenLabs Text-to-Speech API 使用户能够通过超逼真的 AI 朗读将任何书籍、文章、PDF、新闻稿或文本变得栩栩如生。

## 前提条件 {#prerequisites}

1. 创建一个 ElevenLabs 账户并获取 API 密钥。您可以在 [ElevenLabs 注册页面](https://elevenlabs.io/sign-up) 注册。登录后可以在您的个人资料页面找到 API 密钥。
2. 将 `spring-ai-elevenlabs` 依赖项添加到项目的构建文件中。有关更多信息，请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分。

## 自动配置 {#auto-configuration}

Spring AI 为 ElevenLabs Text-to-Speech 客户端提供 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-elevenlabs</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-elevenlabs'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分，将 Spring AI BOM 添加到您的构建文件中。
:::

## Speech 属性 {#speech-properties}

### 连接属性 {#connection-properties}

前缀 `spring.ai.elevenlabs` 用作**所有** ElevenLabs 相关配置（包括连接和 TTS 特定设置）的属性前缀。这在 `ElevenLabsConnectionProperties` 中定义。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.elevenlabs.base-url | ElevenLabs API 的基础 URL。 | <https://api.elevenlabs.io> |
| spring.ai.elevenlabs.api-key | 您的 ElevenLabs API 密钥。 | \- |

### 配置属性 {#configuration-properties}

::: info 注意
音频语音自动配置的启用和禁用现在通过前缀 `spring.ai.model.audio.speech` 的顶级属性进行配置。

要启用，spring.ai.model.audio.speech=elevenlabs（默认启用）

要禁用，spring.ai.model.audio.speech=none（或任何不匹配 elevenlabs 的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.elevenlabs.tts` 用作专门配置 ElevenLabs Text-to-Speech 客户端的属性前缀。这在 `ElevenLabsSpeechProperties` 中定义。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.audio.speech | 启用 Audio Speech Model | elevenlabs |
| spring.ai.elevenlabs.tts.model-id | 要使用的模型 ID。 | eleven_turbo_v2_5 |
| spring.ai.elevenlabs.tts.voice-id | 要使用的声音 ID。这是**声音 ID**，不是声音名称。 | 9BWtsMINqrJLrRacOk9x |
| spring.ai.elevenlabs.tts.output-format | 生成音频的输出格式。请参阅下面的 [输出格式](/spring/spring-ai/api/audio/speech/elevenlabs-speech#output-formats)。 | mp3_22050_32 |

::: info 注意
基础 URL 和 API 密钥也可以**专门**为 TTS 配置，使用 `spring.ai.elevenlabs.tts.base-url` 和 `spring.ai.elevenlabs.tts.api-key`。但是，通常建议使用全局的 `spring.ai.elevenlabs` 前缀以保持简单，除非您有特定原因需要为不同的 ElevenLabs 服务使用不同的凭据。更具体的 `tts` 属性将覆盖全局属性。
:::

::: tip 提示
所有以 `spring.ai.elevenlabs.tts` 为前缀的属性都可以在运行时覆盖。
:::

<a id="output-formats"></a>

**可用输出格式**

|   |   |
| --- | --- |
| 枚举值 | 描述 |
| MP3_22050_32 | MP3, 22.05 kHz, 32 kbps |
| MP3_44100_32 | MP3, 44.1 kHz, 32 kbps |
| MP3_44100_64 | MP3, 44.1 kHz, 64 kbps |
| MP3_44100_96 | MP3, 44.1 kHz, 96 kbps |
| MP3_44100_128 | MP3, 44.1 kHz, 128 kbps |
| MP3_44100_192 | MP3, 44.1 kHz, 192 kbps |
| PCM_8000 | PCM, 8 kHz |
| PCM_16000 | PCM, 16 kHz |
| PCM_22050 | PCM, 22.05 kHz |
| PCM_24000 | PCM, 24 kHz |
| PCM_44100 | PCM, 44.1 kHz |
| PCM_48000 | PCM, 48 kHz |
| ULAW_8000 | µ-law, 8 kHz |
| ALAW_8000 | A-law, 8 kHz |
| OPUS_48000_32 | Opus, 48 kHz, 32 kbps |
| OPUS_48000_64 | Opus, 48 kHz, 64 kbps |
| OPUS_48000_96 | Opus, 48 kHz, 96 kbps |
| OPUS_48000_128 | Opus, 48 kHz, 128 kbps |
| OPUS_48000_192 | Opus, 48 kHz, 192 kbps |

## 运行时选项 {#speech-options}

`ElevenLabsTextToSpeechOptions` 类提供发出文本到语音请求时使用的选项。在启动时，使用 `spring.ai.elevenlabs.tts` 指定的选项，但您可以在运行时覆盖这些选项。以下选项可用：

- `modelId`：要使用的模型 ID。
- `voiceId`：要使用的声音 ID。
- `outputFormat`：生成音频的输出格式。
- `voiceSettings`：包含声音设置的对象，如 `stability`、`similarityBoost`、`style`、`useSpeakerBoost` 和 `speed`。
- `enableLogging`：启用或禁用日志记录的布尔值。
- `languageCode`：输入文本的语言代码（例如，"en" 表示英语）。
- `pronunciationDictionaryLocators`：发音词典定位器列表。
- `seed`：用于随机数生成的种子，以便可重现。
- `previousText`：主文本之前的文本，用于多轮对话中的上下文。
- `nextText`：主文本之后的文本，用于多轮对话中的上下文。
- `previousRequestIds`：对话中前几轮的请求 ID。
- `nextRequestIds`：对话中后续轮次的请求 ID。
- `applyTextNormalization`：应用文本规范化（"auto"、"on" 或 "off"）。
- `applyLanguageTextNormalization`：应用语言文本规范化。

例如：

```java
ElevenLabsTextToSpeechOptions speechOptions = ElevenLabsTextToSpeechOptions.builder()
    .model("eleven_multilingual_v2")
    .voiceId("your_voice_id")
    .outputFormat(ElevenLabsApi.OutputFormat.MP3_44100_128.getValue())
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.", speechOptions);
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);
```

### 使用声音设置 {#using-voice-settings}

您可以通过在选项中提供 `VoiceSettings` 来自定义声音输出。这允许您控制稳定性和相似度等属性。

```java
var voiceSettings = new ElevenLabsApi.SpeechRequest.VoiceSettings(0.75f, 0.75f, 0.0f, true);

ElevenLabsTextToSpeechOptions speechOptions = ElevenLabsTextToSpeechOptions.builder()
    .model("eleven_multilingual_v2")
    .voiceId("your_voice_id")
    .voiceSettings(voiceSettings)
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("This is a test with custom voice settings!", speechOptions);
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);
```

## 手动配置 {#manual-configuration}

将 `spring-ai-elevenlabs` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-elevenlabs</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-elevenlabs'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建一个 `ElevenLabsTextToSpeechModel`：

```java
ElevenLabsApi elevenLabsApi = ElevenLabsApi.builder()
		.apiKey(System.getenv("ELEVEN_LABS_API_KEY"))
		.build();

ElevenLabsTextToSpeechModel elevenLabsTextToSpeechModel = ElevenLabsTextToSpeechModel.builder()
	.elevenLabsApi(elevenLabsApi)
	.options(ElevenLabsTextToSpeechOptions.builder()
		.model("eleven_turbo_v2_5")
		.voiceId("your_voice_id") // 例如 "9BWtsMINqrJLrRacOk9x"
		.outputFormat("mp3_44100_128")
		.build())
	.build();

// 调用将使用上面配置的默认选项。
TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Hello, this is a text-to-speech example.");
TextToSpeechResponse response = elevenLabsTextToSpeechModel.call(speechPrompt);

byte[] responseAsBytes = response.getResult().getOutput();
```

## 流式实时音频 {#streaming-real-time-audio}

ElevenLabs Speech API 支持使用块传输编码的实时音频流。这允许在整个音频文件生成之前开始播放音频。

```java
ElevenLabsApi elevenLabsApi = ElevenLabsApi.builder()
		.apiKey(System.getenv("ELEVEN_LABS_API_KEY"))
		.build();

ElevenLabsTextToSpeechModel elevenLabsTextToSpeechModel = ElevenLabsTextToSpeechModel.builder()
	.elevenLabsApi(elevenLabsApi)
	.build();

ElevenLabsTextToSpeechOptions streamingOptions = ElevenLabsTextToSpeechOptions.builder()
    .model("eleven_turbo_v2_5")
    .voiceId("your_voice_id")
    .outputFormat("mp3_44100_128")
    .build();

TextToSpeechPrompt speechPrompt = new TextToSpeechPrompt("Today is a wonderful day to build something people love!", streamingOptions);

Flux<TextToSpeechResponse> responseStream = elevenLabsTextToSpeechModel.stream(speechPrompt);

// 处理流，例如播放音频块
responseStream.subscribe(speechResponse -> {
    byte[] audioChunk = speechResponse.getResult().getOutput();
    // 播放 audioChunk
});
```

## Voices API {#voices-api}

ElevenLabs Voices API 允许您检索有关可用声音、其设置和默认声音设置的信息。您可以使用此 API 发现要在语音请求中使用的 `voiceId`。

要使用 Voices API，您需要创建一个 `ElevenLabsVoicesApi` 实例：

```java
ElevenLabsVoicesApi voicesApi = ElevenLabsVoicesApi.builder()
        .apiKey(System.getenv("ELEVEN_LABS_API_KEY"))
        .build();
```

然后您可以使用以下方法：

- `getVoices()`：检索所有可用声音的列表。
- `getDefaultVoiceSettings()`：获取声音的默认设置。
- `getVoiceSettings(String voiceId)`：返回特定声音的设置。
- `getVoice(String voiceId)`：返回特定声音的元数据。

示例：

```java
// 获取所有声音
ResponseEntity<ElevenLabsVoicesApi.Voices> voicesResponse = voicesApi.getVoices();
List<ElevenLabsVoicesApi.Voice> voices = voicesResponse.getBody().voices();

// 获取默认声音设置
ResponseEntity<ElevenLabsVoicesApi.VoiceSettings> defaultSettingsResponse = voicesApi.getDefaultVoiceSettings();
ElevenLabsVoicesApi.VoiceSettings defaultSettings = defaultSettingsResponse.getBody();

// 获取特定声音的设置
ResponseEntity<ElevenLabsVoicesApi.VoiceSettings> voiceSettingsResponse = voicesApi.getVoiceSettings(voiceId);
ElevenLabsVoicesApi.VoiceSettings voiceSettings = voiceSettingsResponse.getBody();

// 获取特定声音的详细信息
ResponseEntity<ElevenLabsVoicesApi.Voice> voiceDetailsResponse = voicesApi.getVoice(voiceId);
ElevenLabsVoicesApi.Voice voiceDetails = voiceDetailsResponse.getBody();
```

## 示例代码 {#example-code}

- [ElevenLabsTextToSpeechModelIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-elevenlabs/src/test/java/org/springframework/ai/elevenlabs/ElevenLabsTextToSpeechModelIT.java) 测试提供了一些关于如何使用该库的一般示例。
- [ElevenLabsApiIT.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-elevenlabs/src/test/java/org/springframework/ai/elevenlabs/api/ElevenLabsApiIT.java) 测试提供了使用底层 `ElevenLabsApi` 的示例。
