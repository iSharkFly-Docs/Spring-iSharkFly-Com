# Text-To-Speech (TTS) API {#Speech}

Spring AI 通过 `TextToSpeechModel` 和 `StreamingTextToSpeechModel` 接口为 Text-To-Speech (TTS) 提供统一的 API。这允许您编写可在不同 TTS 提供商之间工作的可移植代码。

## 支持的提供商 {#supported-providers}

- [OpenAI's Speech API](/spring/spring-ai/api/audio/speech/openai-speech)
- [Eleven Labs Text-To-Speech API](/spring/spring-ai/api/audio/speech/elevenlabs-speech)
- [Google GenAI Text-To-Speech API](/spring/spring-ai/api/audio/speech/google-genai-speech)
- [Qxotic jinfer Text-To-Speech（本地）](/spring/spring-ai/api/audio/speech/jinfer-speech)

## 通用接口 {#common-interface}

所有 TTS 提供商都实现以下共享接口：

### TextToSpeechModel {#texttospeechmodel}

`TextToSpeechModel` 接口提供将文本转换为语音的方法：

```java
public interface TextToSpeechModel extends Model<TextToSpeechPrompt, TextToSpeechResponse>, StreamingTextToSpeechModel {

    /**
     * 使用默认选项将文本转换为语音。
     */
    default byte[] call(String text) {
        // 默认实现
    }

    /**
     * 使用自定义选项将文本转换为语音。
     */
    TextToSpeechResponse call(TextToSpeechPrompt prompt);

    /**
     * 返回此模型的默认选项。
     */
    default TextToSpeechOptions getOptions() {
        // 默认实现
    }
}
```

### StreamingTextToSpeechModel {#streamingtexttospeechmodel}

`StreamingTextToSpeechModel` 接口提供实时流式传输音频的方法：

```java
@FunctionalInterface
public interface StreamingTextToSpeechModel extends StreamingModel<TextToSpeechPrompt, TextToSpeechResponse> {

    /**
     * 流式传输带有元数据的文本到语音响应。
     */
    Flux<TextToSpeechResponse> stream(TextToSpeechPrompt prompt);

    /**
     * 为给定文本流式传输音频字节。
     */
    default Flux<byte[]> stream(String text) {
        // 默认实现
    }
}
```

### TextToSpeechPrompt {#texttospeechprompt}

`TextToSpeechPrompt` 类封装输入文本和选项：

```java
TextToSpeechPrompt prompt = new TextToSpeechPrompt(
    "Hello, this is a text-to-speech example.",
    options
);
```

### TextToSpeechResponse {#texttospeechresponse}

`TextToSpeechResponse` 类包含生成的音频和元数据：

```java
TextToSpeechResponse response = model.call(prompt);
byte[] audioBytes = response.getResult().getOutput();
TextToSpeechResponseMetadata metadata = response.getMetadata();
```

## 编写与提供商无关的代码 {#writing-provider-agnostic-code}

共享 TTS 接口的主要好处之一是能够编写无需修改即可与任何 TTS 提供商一起工作的代码。实际的提供商（OpenAI、ElevenLabs 等）由您的 Spring Boot 配置决定，允许您在不更改应用程序代码的情况下切换提供商。

### 基本服务示例 {#basic-service-example}

共享接口允许您编写可与任何 TTS 提供商一起工作的代码：

```java
@Service
public class NarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public NarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] narrate(String text) {
        // 适用于任何 TTS 提供商
        return textToSpeechModel.call(text);
    }

    public byte[] narrateWithOptions(String text, TextToSpeechOptions options) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

此服务可以与 OpenAI、ElevenLabs 或任何其他 TTS 提供商无缝协作，实际实现由您的 Spring Boot 配置决定。

### 高级示例：多提供商支持 {#advanced-example-multi-provider-support}

您可以构建同时支持多个 TTS 提供商的应用程序：

```java
@Service
public class MultiProviderNarrationService {

    private final Map<String, TextToSpeechModel> providers;

    public MultiProviderNarrationService(List<TextToSpeechModel> models) {
        // Spring 将注入所有可用的 TextToSpeechModel bean
        this.providers = models.stream()
            .collect(Collectors.toMap(
                model -> model.getClass().getSimpleName(),
                model -> model
            ));
    }

    public byte[] narrateWithProvider(String text, String providerName) {
        TextToSpeechModel model = providers.get(providerName);
        if (model == null) {
            throw new IllegalArgumentException("Unknown provider: " + providerName);
        }
        return model.call(text);
    }

    public Set<String> getAvailableProviders() {
        return providers.keySet();
    }
}
```

### 流式音频示例 {#streaming-audio-example}

共享接口也支持实时音频生成的流式传输：

```java
@Service
public class StreamingNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public StreamingNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public Flux<byte[]> streamNarration(String text) {
        // TextToSpeechModel 扩展了 StreamingTextToSpeechModel
        return textToSpeechModel.stream(text);
    }

    public Flux<TextToSpeechResponse> streamWithMetadata(String text, TextToSpeechOptions options) {
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        return textToSpeechModel.stream(prompt);
    }
}
```

### REST Controller 示例 {#rest-controller-example}

使用与提供商无关的 TTS 构建 REST API：

```java
@RestController
@RequestMapping("/api/tts")
public class TextToSpeechController {

    private final TextToSpeechModel textToSpeechModel;

    public TextToSpeechController(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    @PostMapping(value = "/synthesize", produces = "audio/mpeg")
    public ResponseEntity<byte[]> synthesize(@RequestBody SynthesisRequest request) {
        byte[] audio = textToSpeechModel.call(request.text());
        return ResponseEntity.ok()
            .contentType(MediaType.parseMediaType("audio/mpeg"))
            .header("Content-Disposition", "attachment; filename=\"speech.mp3\"")
            .body(audio);
    }

    @GetMapping(value = "/stream", produces = MediaType.APPLICATION_OCTET_STREAM_VALUE)
    public Flux<byte[]> streamSynthesis(@RequestParam String text) {
        return textToSpeechModel.stream(text);
    }

    record SynthesisRequest(String text) {}
}
```

### 将流作为阻塞 `InputStream` 使用 {#streaming-consume-inputstream}

某些 API 只接受 `java.io.InputStream` 而不是响应式 `Flux`。
音频播放库或使用阻塞 I/O 增量写入磁盘的代码是典型的例子。
将 `Flux<byte[]>` 桥接到 `InputStream` 很简单，但值得明确这种桥接实际上保证了什么。

一个行为良好的桥接应该每次从 `Flux` 请求一个块，这样它永远不会缓冲超过 `InputStream` 消费者已读取内容之前的一个已接收块。
它还应该在到达流末尾之前关闭 `InputStream` 时取消底层订阅，这样提前停止的消费者（例如中止播放）可以立即释放提供商连接，而不是让它继续运行直到响应本来会完成。
建立在 `Flux#toIterable()` 之上的桥接无法提供第二个属性，因为其迭代器没有暴露取消订阅的方法。
通过 `reactor.core.publisher.BaseSubscriber` 进行桥接可以提供这两个属性：从 `hookOnNext` 每次请求一个元素，并通过 `Subscriber.dispose()` 从 `close()` 取消。

暂停 `InputStream` 消费者确实会向使用 HTTP/2 的提供商客户端（如 OpenAI）传播真正的背压。
底层传输 OkHttp 只会在应用程序代码实际读取缓冲字节后才发送告诉服务器发送更多数据的 `WINDOW_UPDATE` 帧，因此停滞的消费者最终会阻止服务器在该连接上发送更多数据。
这种效果是真实的但粒度较粗：它在积累了整个 HTTP/2 流控制窗口大小的未读数据后才生效，通常是几十千字节，而不是在单个未读块之后。
它也只保证传输停止发送；给定提供商的后端在其发送缓冲区填满后是否实际减慢音频生成速度，而不是继续在服务器端缓冲，这是特定于提供商的，不是客户端桥接可以控制或验证的。

::: tip 提示
`spring-ai-openai` 模块的测试源中的 `OpenAiAudioSpeechModelIT` 提供了一个完整的、经过测试的参考实现 `FluxInputStream`。
:::

### 基于配置的提供商选择 {#configuration-based-provider-selection}

使用 Spring profiles 或属性在提供商之间切换：

```yaml
# application-openai.yml
spring:
  ai:
    model:
      audio:
        speech: openai
    openai:
      api-key: ${OPENAI_API_KEY}
      audio:
        speech:
          options:
            model: gpt-4o-mini-tts
            voice: alloy

# application-elevenlabs.yml
spring:
  ai:
    model:
      audio:
        speech: elevenlabs
    elevenlabs:
      api-key: ${ELEVENLABS_API_KEY}
      tts:
        options:
          model-id: eleven_turbo_v2_5
          voice-id: your_voice_id
```

然后激活所需的提供商：

```bash
# 使用 OpenAI
java -jar app.jar --spring.profiles.active=openai

# 使用 ElevenLabs
java -jar app.jar --spring.profiles.active=elevenlabs
```

### 使用可移植选项 {#using-portable-options}

为了最大的可移植性，只使用通用的 `TextToSpeechOptions` 接口方法：

```java
@Service
public class PortableNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public PortableNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] createPortableNarration(String text) {
        // 使用提供商的默认选项以获得最大可移植性
        TextToSpeechOptions options = textToSpeechModel.getOptions();
        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### 使用特定于提供商的功能 {#working-with-provider-specific-features}

当您需要特定于提供商的功能时，仍然可以在保持可移植代码库的同时使用它们：

```java
@Service
public class FlexibleNarrationService {

    private final TextToSpeechModel textToSpeechModel;

    public FlexibleNarrationService(TextToSpeechModel textToSpeechModel) {
        this.textToSpeechModel = textToSpeechModel;
    }

    public byte[] narrate(String text, TextToSpeechOptions baseOptions) {
        TextToSpeechOptions options = baseOptions;

        // 如果可用，应用特定于提供商的优化
        if (textToSpeechModel instanceof OpenAiAudioSpeechModel) {
            options = OpenAiAudioSpeechOptions.builder()
                .from(baseOptions)
                .model("gpt-4o-tts")  // OpenAI 特定：使用高质量模型
                .speed(1.0)
                .build();
        } else if (textToSpeechModel instanceof ElevenLabsTextToSpeechModel) {
            // ElevenLabs 特定选项可以放在这里
        }

        TextToSpeechPrompt prompt = new TextToSpeechPrompt(text, options);
        TextToSpeechResponse response = textToSpeechModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

### 可移植代码的最佳实践 {#best-practices-for-portable-code}

1. **依赖接口**：始终注入 `TextToSpeechModel` 而不是具体实现
2. **使用通用选项**：坚持使用 `TextToSpeechOptions` 接口方法以获得最大可移植性
3. **优雅地处理元数据**：不同的提供商返回不同的元数据；通用地处理它
4. **使用多个提供商测试**：确保您的代码至少可以与两个 TTS 提供商一起工作
5. **记录提供商假设**：如果您依赖特定的提供商行为，请清楚地记录它

## 特定于提供商的功能 {#provider-specific-features}

虽然共享接口提供了可移植性，但每个提供商还通过特定于提供商的选项类（例如 `OpenAiAudioSpeechOptions`、`ElevenLabsSpeechOptions`）提供特定功能。这些类实现了 `TextToSpeechOptions` 接口，同时添加了特定于提供商的功能。
