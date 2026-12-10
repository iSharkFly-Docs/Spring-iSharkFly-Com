# Google GenAI Transcriptions

Spring AI 通过 `GoogleGenAiTranscriptionModel`（实现可移植的 `TranscriptionModel` 接口）支持使用 Google 的 [Gemini Transcribe](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-transcribe) 模型进行音频转录。
音频通过 Google Gen AI SDK (`com.google.genai`) 内联发送到 Gemini transcription 模型，模型返回转录文本。
支持 Gemini Developer API 和 Vertex AI。

此实现提供两种认证模式：

- **Gemini Developer API**：使用 API 密钥进行快速原型开发和开发
- **Vertex AI**：使用 Google Cloud 凭据进行具有企业功能的生产部署

## 前提条件 {#prerequisites}

选择以下认证方法之一：

### 选项 1：Gemini Developer API（API 密钥） {#option-1-gemini-developer-api-api-key}

- 从 [Google AI Studio](https://aistudio.google.com/app/apikey) 获取 API 密钥
- 将 API 密钥设置为环境变量或在应用程序属性中设置

### 选项 2：Vertex AI（Google Cloud） {#option-2-vertex-ai-google-cloud}

- 安装适合您操作系统的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 通过运行以下命令进行认证。
  将 `PROJECT_ID` 替换为您的 Google Cloud 项目 ID，将 `ACCOUNT` 替换为您的 Google Cloud 用户名。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

或者，将 `spring.ai.google.genai.transcription.credentials-uri` 指向服务账号 JSON，并配合 `spring.ai.google.genai.transcription.project-id`。
默认 Vertex AI 位置是 `global`。

### 添加仓库和 BOM {#add-repositories-and-bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅 [构件仓库](/spring/spring-ai/getting-started#artifact-repositories) 部分，将这些仓库添加到您的构建系统中。

为了帮助依赖管理，Spring AI 提供了一个 BOM（物料清单）以确保在整个项目中使用一致的 Spring AI 版本。请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分，将 Spring AI BOM 添加到您的构建系统中。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称已有重大变更。
请参阅 [升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) 了解更多信息。
:::

Spring AI 为 Google GenAI Transcription Model 提供 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-transcription</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-transcription'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分，将 Spring AI BOM 添加到您的构建文件中。
:::

## Transcription 属性 {#transcription-properties}

### 连接属性 {#connection-properties}

前缀 `spring.ai.google.genai.transcription` 用作属性前缀，让您可以连接到 Gemini API。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.google.genai.transcription.api-key | Gemini Developer API 的 API 密钥。提供后，客户端使用 Gemini Developer API 而不是 Vertex AI。 | \- |
| spring.ai.google.genai.transcription.project-id | Google Cloud Platform 项目 ID（Vertex AI 模式必需）。 | \- |
| spring.ai.google.genai.transcription.location | Google Cloud 区域（Vertex AI 模式必需），例如 `global`、`us`、`eu`。 | global |
| spring.ai.google.genai.transcription.credentials-uri | Google Cloud 凭据 JSON 的 URI。提供后，它将用于创建用于认证的 `GoogleCredentials` 实例；未设置时，使用应用程序默认凭据 (ADC)。 | \- |
| spring.ai.google.genai.transcription.vertex-ai | 显式启用 Vertex AI 模式。当同时存在 API 密钥和 Vertex AI 配置时有用；否则模式自动确定（API 密钥优先）。 | false |

### 启用和禁用 Transcription 自动配置 {#enabling-and-disabling-transcription-auto-configuration}

Spring AI 使用配置属性 `spring.ai.model.audio.transcription` 让您启用或禁用 transcription 模型。

要启用，将 `spring.ai.model.audio.transcription` 设置为 `google-genai`（默认启用）。

要禁用，将 `spring.ai.model.audio.transcription` 设置为 `none`（或任何不匹配 `google-genai` 的值）。

此配置对于允许多个不同的 transcription 提供商很有用。

```application.properties
spring.ai.model.audio.transcription=google-genai
```

### Transcription 生成属性 {#transcription-generation-properties}

前缀 `spring.ai.google.genai.transcription` 是让您配置 transcription 模型的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.google.genai.transcription.model | 要使用的 Gemini transcription 模型（`gemini-3.5-transcribe` 或 `gemini-3.5-transcribe-live`）。 | gemini-3.5-transcribe |
| spring.ai.google.genai.transcription.prompt | 指导转录的自然语言指令（例如格式化、词汇提示）。 | Transcribe the audio. |
| spring.ai.google.genai.transcription.language | 音频的 BCP-47 语言代码（例如 `en-US`），作为转录指令中的提示使用。 | \- |
| spring.ai.google.genai.transcription.temperature | 用于转录请求的采样温度。 | \- |
| spring.ai.google.genai.transcription.top-p | 采样时考虑的令牌的最大累积概率（核采样）。 | \- |
| spring.ai.google.genai.transcription.top-k | 采样时考虑的最大令牌数（top-k 采样）。 | \- |
| spring.ai.google.genai.transcription.candidate-count | 要生成的转录候选数量。 | \- |
| spring.ai.google.genai.transcription.max-output-tokens | 转录中生成的最大令牌数。 | \- |
| spring.ai.google.genai.transcription.stop-sequences | 模型停止生成转录的序列。 | \- |
| spring.ai.google.genai.transcription.response-mime-type | 转录响应的 MIME 类型（例如 `text/plain`）。 | \- |
| spring.ai.google.genai.transcription.presence-penalty | 基于令牌在生成的转录中是否出现而应用的惩罚。 | \- |
| spring.ai.google.genai.transcription.frequency-penalty | 基于令牌在生成的转录中出现的频率而应用的惩罚。 | \- |
| spring.ai.google.genai.transcription.seed | 用于确定性采样的种子。 | \- |

## 模型选择 {#model-selection}

有两个 Gemini transcription 模型可用：

- `gemini-3.5-transcribe`（默认）通过标准 `generateContent` 请求转录音频文件。
- `gemini-3.5-transcribe-live` 专为通过 Gemini Live API 进行实时（流式）语音到文本设计。

## 运行时选项 {#runtime-options}

`GoogleGenAiAudioTranscriptionOptions` 类提供发出转录时使用的选项。
在启动时，使用 `spring.ai.google.genai.transcription` 属性指定的选项，但您可以在运行时覆盖这些选项。

例如：

```java
GoogleGenAiAudioTranscriptionOptions transcriptionOptions = GoogleGenAiAudioTranscriptionOptions.builder()
    .model("gemini-3.5-transcribe")
    .prompt("Transcribe this interview verbatim, including speaker labels.")
    .language("en-US")
    .temperature(0.1f)
    .build();

AudioTranscriptionPrompt transcriptionRequest = new AudioTranscriptionPrompt(audioFile, transcriptionOptions);
AudioTranscriptionResponse response = transcriptionModel.call(transcriptionRequest);
```

## 示例 Controller {#sample-controller}

创建一个新的 Spring Boot 项目并将 `spring-ai-starter-model-google-genai-transcription` 添加到您的依赖项中。

在 `src/main/resources` 下添加一个 `application.properties` 文件，以启用和配置 Google GenAI transcription 模型：

### 使用 Gemini Developer API（API 密钥） {#using-gemini-developer-api-api-key}

```application.properties
spring.ai.google.genai.transcription.api-key=YOUR_API_KEY
spring.ai.google.genai.transcription.model=gemini-3.5-transcribe
spring.ai.google.genai.transcription.language=en-US
```

### 使用 Vertex AI {#using-vertex-ai}

```application.properties
spring.ai.google.genai.transcription.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.transcription.location=YOUR_PROJECT_LOCATION
spring.ai.google.genai.transcription.model=gemini-3.5-transcribe
```

```java
@RestController
public class TranscriptionController {

    private final GoogleGenAiTranscriptionModel transcriptionModel;

    @Value("classpath:/speech/jfk.flac")
    private Resource audioFile;

    TranscriptionController(GoogleGenAiTranscriptionModel transcriptionModel) {
        this.transcriptionModel = transcriptionModel;
    }

    @GetMapping("/ai/transcription")
    public String transcribe() {
        AudioTranscriptionPrompt prompt = new AudioTranscriptionPrompt(this.audioFile);
        AudioTranscriptionResponse response = this.transcriptionModel.call(prompt);
        return response.getResult().getOutput();
    }
}
```

## 手动配置 {#manual-configuration}

将 `spring-ai-google-genai-transcription` 依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-transcription</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-transcription'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分，将 Spring AI BOM 添加到您的构建文件中。
:::

接下来，创建一个 `GoogleGenAiTranscriptionModel`：

### 使用 API 密钥 {#using-api-key}

```java
var connectionDetails = GoogleGenAiTranscriptionConnectionDetails.builder()
    .apiKey(System.getenv("GOOGLE_API_KEY"))
    .build();

var options = GoogleGenAiAudioTranscriptionOptions.builder()
    .model("gemini-3.5-transcribe")
    .language("en-US")
    .build();

var transcriptionModel = new GoogleGenAiTranscriptionModel(connectionDetails, options);

var audioFile = new FileSystemResource("/path/to/audio.wav");
AudioTranscriptionResponse response = transcriptionModel
    .call(new AudioTranscriptionPrompt(audioFile));
System.out.println(response.getResult().getOutput());
```

### 使用 Vertex AI {#using-vertex-ai-2}

```java
var connectionDetails = GoogleGenAiTranscriptionConnectionDetails.builder()
    .projectId(System.getenv("GOOGLE_CLOUD_PROJECT"))
    .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
    .build();

var options = GoogleGenAiAudioTranscriptionOptions.builder()
    .model("gemini-3.5-transcribe")
    .language("en-US")
    .build();

var transcriptionModel = new GoogleGenAiTranscriptionModel(connectionDetails, options);

var audioFile = new FileSystemResource("/path/to/audio.wav");
AudioTranscriptionResponse response = transcriptionModel
    .call(new AudioTranscriptionPrompt(audioFile));
System.out.println(response.getResult().getOutput());
```
