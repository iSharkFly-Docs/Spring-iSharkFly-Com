# Transcription API {#Transcription}

Spring AI 通过 `TranscriptionModel` 接口为语音到文本转录提供统一的 API。这允许您编写可在不同转录提供商之间工作的可移植代码。

## 支持的提供商 {#supported-providers}

- [OpenAI's Whisper API](/spring/spring-ai/api/audio/transcriptions/openai-transcriptions)
- [Google GenAI Transcription API](/spring/spring-ai/api/audio/transcriptions/google-genai-transcriptions)
- [Qxotic jinfer Transcriptions（本地）](/spring/spring-ai/api/audio/transcriptions/jinfer-transcriptions)

## 通用接口 {#common-interface}

所有转录提供商都实现以下共享接口：

### TranscriptionModel {#transcriptionmodel}

`TranscriptionModel` 接口提供将音频转换为文本的方法：

```java
public interface TranscriptionModel extends Model<AudioTranscriptionPrompt, AudioTranscriptionResponse> {

    /**
     * 转录给定提示中的音频。
     */
    AudioTranscriptionResponse call(AudioTranscriptionPrompt transcriptionPrompt);

    /**
     * 转录音频资源的便捷方法。
     */
    default String transcribe(Resource resource) {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(resource);
        return this.call(prompt).getResult().getOutput();
    }

    /**
     * 使用选项转录音频资源的便捷方法。
     */
    default String transcribe(Resource resource, AudioTranscriptionOptions options) {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(resource, options);
        return this.call(prompt).getResult().getOutput();
    }
}
```

### AudioTranscriptionPrompt {#audiotranscriptionprompt}

`AudioTranscriptionPrompt` 类封装输入音频和选项：

```java
Resource audioFile = new FileSystemResource("/path/to/audio.mp3");
AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(
    audioFile,
    options
);
```

### AudioTranscriptionResponse {#audiotranscriptionresponse}

`AudioTranscriptionResponse` 类包含转录的文本和元数据：

```java
AudioTranscriptionResponse response = model.call(prompt);
String transcribedText = response.getResult().getOutput();
AudioTranscriptionResponseMetadata metadata = response.getMetadata();
```

## 编写与提供商无关的代码 {#writing-provider-agnostic-code}

共享转录接口的主要好处之一是能够编写无需修改即可与任何转录提供商一起工作的代码。实际的提供商（例如 OpenAI）由您的 Spring Boot 配置决定，允许您在不更改应用程序代码的情况下切换提供商。

### 基本服务示例 {#basic-service-example}

共享接口允许您编写可与任何转录提供商一起工作的代码：

```java
@Service
public class TranscriptionService {

    private final TranscriptionModel transcriptionModel;

    public TranscriptionService(TranscriptionModel transcriptionModel) {
        this.transcriptionModel = transcriptionModel;
    }

    public String transcribeAudio(Resource audioFile) {
        return transcriptionModel.transcribe(audioFile);
    }

    public String transcribeWithOptions(Resource audioFile, AudioTranscriptionOptions options) {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(audioFile, options);
        AudioTranscriptionResponse response = transcriptionModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

此服务可以与 OpenAI 或任何其他转录提供商无缝协作，实际实现由您的 Spring Boot 配置决定。

## 特定于提供商的功能 {#provider-specific-features}

虽然共享接口提供了可移植性，但每个提供商还通过特定于提供商的选项类（例如 `OpenAiAudioTranscriptionOptions`）提供特定功能。这些类实现了 `AudioTranscriptionOptions` 接口，同时添加了特定于提供商的功能。

有关特定于提供商功能的详细信息，请参阅各个提供商的文档页面。
