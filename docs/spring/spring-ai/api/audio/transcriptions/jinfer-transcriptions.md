# Qxotic jinfer Transcriptions

[jinfer](https://qxotic.ai/jinfer) 是 [Qxotic AI](https://qxotic.ai) 项目的纯 JVM 推理引擎。
`JinferTranscriptionModel` 实现了 Spring AI 的 `TranscriptionModel`。
它在应用程序的 JVM 内部从 GGUF 模型本地转录语音，无需 API 密钥或外部服务。
在 CPU 上，它的转录速度比实时更快。

::: info 注意
jinfer Spring AI 集成是由 Qxotic AI 项目维护的外部模块，不是 Spring AI 仓库的一部分。
其构件发布到 `com.qxotic` 组下的 Maven Central。
:::

## 前提条件 {#prerequisites}

- 与 [jinfer chat model](/spring/spring-ai/api/chat/jinfer-chat#_prerequisites) 相同的 Java 25、JVM 标志和 Spring Boot 要求。
- 类路径上的 transcription 模型系列。[NVIDIA Parakeet](https://huggingface.co/nvidia/parakeet-tdt-0.6b-v3) 模型由 `jinfer-parakeet` 提供。

## 自动配置 {#auto-configuration}

添加 jinfer Spring Boot starter 和 Parakeet 模型系列。
按照 [jinfer chat model](/spring/spring-ai/api/chat/jinfer-chat#_auto_configuration) 文档中所示导入两个 BOM。

```xml
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-parakeet</artifactId>
</dependency>
```

或者，对于 Gradle：

```groovy
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-parakeet'
}
```

### Transcription 属性 {#transcription-properties}

当设置 `spring.ai.jinfer.transcription.model` 时，将创建 `JinferTranscriptionModel` bean。
它不使用 `spring.ai.model.audio.transcription` 选择属性。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.jinfer.transcription.model | transcription 模型的本地 GGUF 路径或[模型引用](/spring/spring-ai/api/chat/jinfer-chat#_model_references)。设置它会创建 bean。 | \- |

```yaml
spring:
  ai:
    jinfer:
      transcription:
        model: mudler/parakeet-cpp-gguf/tdt-0.6b-v3-q8_0.gguf
```

## 运行时选项 {#transcription-options}

`JinferTranscriptionModel` 没有可调选项。
每请求的 `model` 选项会被 `UnsupportedOperationException` 拒绝，因为每个实例绑定到它加载的 GGUF 文件。

## 音频输入 {#audio-input}

传递给模型的 `Resource` 在本地解码为 16 kHz 单声道音频。
在 JVM 上，解码使用 `javax.sound`，它可以处理 WAV、AIFF 和 AU。
其他格式，如 MP3、M4A 或 OGG，会自动回退到 `ffmpeg`，它必须在 `PATH` 上。
要始终使用一个解码器，请设置 `-Djinfer.audioDecoder=ffmpeg` 或 `-Djinfer.audioDecoder=javasound`。
音频默认限制为 60 分钟。使用 `-Djinfer.codecs.maxAudioMinutes` 提高限制。

```java
String text = transcriptionModel.transcribe(new FileSystemResource("speech.wav"));
```

## 单词时间和置信度 {#word-timings-and-confidences}

可移植的 `call` 方法仅返回文本。
`JinferTranscriptionModel` 还提供类型化的 `transcribe(Path)` 和 `transcribe(byte[])` 方法，以及 `transcribe(Media.Audio)` 用于已解码为 jinfer 自己的 `com.qxotic.jinfer.media.Media.Audio` 类型（16 kHz 单声道）的音频。
它们返回 jinfer 的完整 `Transcription`，其中包括每令牌的时间跨度和置信度，并可以使用 `words()` 将令牌分组为单词。

```java
Transcription transcription = jinferTranscriptionModel.transcribe(Path.of("speech.wav"));
System.out.println(transcription.text());
```

`JinferTranscriptionModel` 是线程安全的。并发请求使用独立的状态，可以并行运行。

## 手动配置 {#manual-configuration}

依赖 `com.qxotic:jinfer-spring-ai` 和 `com.qxotic:jinfer-parakeet`，然后构建模型：

```java
try (var transcriber = JinferTranscriptionModel.builder()
        .model("mudler/parakeet-cpp-gguf/tdt-0.6b-v3-q8_0.gguf")   // 或 .modelPath(Path.of("parakeet.gguf"))
        .build()) {

    System.out.println(transcriber.transcribe(new FileSystemResource("speech.wav")));
}
```

`close()` 阻塞直到进行中的转录完成，然后释放模型权重。
