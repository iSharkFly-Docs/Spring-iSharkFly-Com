# Qxotic jinfer Text-to-Speech (TTS)

## 介绍 {#introduction}

[jinfer](https://qxotic.ai/jinfer) 是 [Qxotic AI](https://qxotic.ai) 项目的纯 JVM 推理引擎。
`JinferSpeechModel` 实现了 Spring AI 的 `TextToSpeechModel` 和 `StreamingTextToSpeechModel` 接口。
它在应用程序的 JVM 内部从 GGUF 模型本地合成语音，无需 API 密钥或外部服务。

::: info 注意
jinfer Spring AI 集成是由 Qxotic AI 项目维护的外部模块，不是 Spring AI 仓库的一部分。
其构件发布到 `com.qxotic` 组下的 Maven Central。
:::

## 前提条件 {#prerequisites}

- 与 [jinfer chat model](/spring/spring-ai/api/chat/jinfer-chat#_prerequisites) 相同的 Java 25、JVM 标志和 Spring Boot 要求。

- 类路径上的语音模型系列：

  |   |   |   |
  | --- | --- | --- |
  | 模型 | 构件 | 伴随文件 |
  | [Inflect](https://huggingface.co/remixerdec/Inflect-Nano-v2-GGUF) (Nano, Micro) | `jinfer-inflect2` | `lexicon`，发音词典 |
  | [Kokoro](https://huggingface.co/simonfxr/kokoro.cpp-GGUF) | `jinfer-kokoro` | `voice`，声音文件。还需要 `PATH` 上有 `espeak-ng`。 |

## 自动配置 {#auto-configuration}

添加 jinfer Spring Boot starter 和语音模型系列。
按照 [jinfer chat model](/spring/spring-ai/api/chat/jinfer-chat#_auto_configuration) 文档中所示导入两个 BOM。

```xml
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-spring-ai-spring-boot-starter</artifactId>
</dependency>
<dependency>
    <groupId>com.qxotic</groupId>
    <artifactId>jinfer-inflect2</artifactId>
</dependency>
```

或者，对于 Gradle：

```groovy
dependencies {
    implementation 'com.qxotic:jinfer-spring-ai-spring-boot-starter'
    implementation 'com.qxotic:jinfer-inflect2'
}
```

## Speech 属性 {#speech-properties}

当设置 `spring.ai.jinfer.speech.model` 时，将创建 `JinferSpeechModel` bean。
它不使用 `spring.ai.model.audio.speech` 选择属性。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.jinfer.speech.model | 语音模型的本地 GGUF 路径或[模型引用](/spring/spring-ai/api/chat/jinfer-chat#_model_references)。设置它会创建 bean。 | \- |
| spring.ai.jinfer.speech.companions.&lt;capability&gt; | 模型的辅助文件，以路径或模型引用形式给出：Inflect 用 `lexicon`，Kokoro 用 `voice`。 | \- |
| spring.ai.jinfer.speech.speed | 播放速度乘数。未设置时，使用模型自己的节奏。 | \- |
| spring.ai.jinfer.speech.max-input-chars | 在合成开始前拒绝超过此字符数的输入文本。合成成本随输入长度增长，因此无界限制会让一个请求占用 CPU。`0` 应用 OpenAI 的 4096 字符限制。 | `0` |

```yaml
spring:
  ai:
    jinfer:
      speech:
        model: remixerdec/Inflect-Nano-v2-GGUF:Q8_0
        companions:
          lexicon: remixerdec/Inflect-Nano-v2-GGUF/lexicon.bin
```

## 运行时选项 {#speech-options}

请求使用可移植的 `TextToSpeechOptions`。
在这些选项中，`JinferSpeechModel` 仅支持 `speed`。

`voice`、`model` 和 `format` 选项会被 `UnsupportedOperationException` 拒绝，而不是被静默忽略：

- 声音由加载的模型固定。要使用另一个声音，请加载不同的模型或声音伴随文件。
- 每个实例绑定到它加载的 GGUF 文件。
- 输出格式是固定的：`call` 返回 WAV，`stream` 返回原始 PCM16。

```java
TextToSpeechResponse response = textToSpeechModel.call(new TextToSpeechPrompt(
    "Hello from local Java inference.",
    TextToSpeechOptions.builder().speed(1.1).build()));
```

## 输出格式 {#output-format}

- `call` 返回完整的 WAV 文件。
- `stream` 发出连续的无头、小端 PCM16 音频块。块按顺序发出，可能包含静音，不一定与句子对齐。取消订阅会停止合成。

每个响应都将播放参数作为整数元数据携带在 `JinferSpeechModel.SAMPLE_RATE`（Hz）和 `JinferSpeechModel.CHANNELS` 键下。

```java
byte[] wav = textToSpeechModel.call("Hello from local Java inference.");
Files.write(Path.of("hello.wav"), wav);

textToSpeechModel.stream(new TextToSpeechPrompt("Hello again."))
    .doOnNext(response -> System.out.printf("%d PCM bytes at %s Hz%n",
        response.getResult().getOutput().length,
        response.getMetadata().get(JinferSpeechModel.SAMPLE_RATE)))
    .blockLast();
```

在 WebFlux 应用程序中，从处理程序返回 `Flux`。
只在命令式边界（如上面的独立示例）阻塞，永远不要在事件循环线程上阻塞。

`JinferSpeechModel` 是线程安全的。并发请求使用独立的合成状态，可以并行运行。

## 手动配置 {#manual-configuration}

依赖 `com.qxotic:jinfer-spring-ai` 和语音模型系列，然后构建模型：

```java
try (var speech = JinferSpeechModel.builder()
        .model("remixerdec/Inflect-Nano-v2-GGUF:Q8_0")
        .companion("lexicon", "remixerdec/Inflect-Nano-v2-GGUF/lexicon.bin")
        .build()) {

    Files.write(Path.of("hello.wav"), speech.call("Hello from local Java inference."));
}
```

Kokoro 以相同方式将其声音作为伴随文件：

```java
try (var speech = JinferSpeechModel.builder()
        .model("simonfxr/kokoro.cpp-GGUF:Q8_0")
        .companion("voice", "simonfxr/kokoro.cpp-GGUF/voices/kokoro-voice-af_heart.gguf")
        .build()) {

    Files.write(Path.of("kokoro.wav"), speech.call("Hello from Kokoro."));
}
```

`close()` 阻塞直到进行中的合成完成，然后释放模型权重。
