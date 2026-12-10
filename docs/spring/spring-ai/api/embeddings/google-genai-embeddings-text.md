# Google GenAI 文本 Embeddings

[Google GenAI Embeddings API](https://ai.google.dev/gemini-api/docs/embeddings) 通过 Gemini Developer API 或 Vertex AI 使用 Google 的 embedding 模型提供文本嵌入生成。
本文档描述了如何使用 Google GenAI Text embeddings API 创建文本嵌入。

Google GenAI 文本 embeddings API 使用密集向量表示。
与稀疏向量（通常直接将单词映射到数字）不同，密集向量旨在更好地表示文本的含义。
在生成式 AI 中使用密集向量嵌入的好处是，您可以更好地搜索与查询含义一致的段落，即使这些段落没有使用相同的语言，而不是搜索直接的单词或语法匹配。

::: info 注意
目前，Google GenAI SDK 仅支持文本嵌入。多模态嵌入支持正在等待中，将在 SDK 中可用时添加。
:::

此实现提供两种认证模式：

- **Gemini Developer API**：使用 API 密钥进行快速原型设计和开发
- **Vertex AI**：使用 Google Cloud 凭证进行具有企业功能的生产部署

## 前提条件 {#prerequisites}

选择以下认证方法之一：

### 选项 1：Gemini Developer API（API 密钥） {#option-1-gemini-developer-api-api-key}

- 从 [Google AI Studio](https://aistudio.google.com/app/apikey) 获取 API 密钥
- 将 API 密钥设置为环境变量或在应用程序属性中设置

### 选项 2：Vertex AI（Google Cloud） {#option-2-vertex-ai-google-cloud}

- 安装适用于您操作系统的 [gcloud](https://cloud.google.com/sdk/docs/install) CLI。
- 通过运行以下命令进行认证。
  将 `PROJECT_ID` 替换为您的 Google Cloud 项目 ID，将 `ACCOUNT` 替换为您的 Google Cloud 用户名。

```
gcloud config set project <PROJECT_ID> &&
gcloud auth application-default login <ACCOUNT>
```

### 添加仓库和 BOM {#add-repositories-and-bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅 [构件仓库](/spring/spring-ai/getting-started#artifact-repositories) 部分将这些仓库添加到您的构建系统。

为了帮助进行依赖管理，Spring AI 提供了 BOM（物料清单）以确保在整个项目中使用一致的 Spring AI 版本。请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建系统。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的构件名称有重大变更。
请参阅 [升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) 获取更多信息。
:::

Spring AI 为 Google GenAI Embedding 模型提供 Spring Boot 自动配置。
要启用它，请将以下依赖添加到项目的 Maven `pom.xml` 文件：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-google-genai-embedding</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-google-genai-embedding'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建文件。
:::

### Embedding 属性 {#embedding-properties}

#### 连接属性 {#connection-properties}

前缀 `spring.ai.google.genai.embedding` 用作属性前缀，让您连接到 Google GenAI Embedding API。

::: info 注意
连接属性与 Google GenAI Chat 模块共享。如果您同时使用聊天和嵌入，只需使用 `spring.ai.google.genai` 前缀（用于聊天）或 `spring.ai.google.genai.embedding` 前缀（用于嵌入）配置一次连接即可。
:::

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.google.genai.embedding.api-key | Gemini Developer API 的 API 密钥。提供时，客户端使用 Gemini Developer API 而不是 Vertex AI。 | \- |
| spring.ai.google.genai.embedding.project-id | Google Cloud Platform 项目 ID（Vertex AI 模式必需） | \- |
| spring.ai.google.genai.embedding.location | Google Cloud 区域（Vertex AI 模式必需） | \- |
| spring.ai.google.genai.embedding.credentials-uri | Google Cloud 凭证的 URI。提供时用于创建 `GoogleCredentials` 实例进行认证。 | \- |

::: info 注意
embedding 自动配置的启用和禁用现在通过前缀为 `spring.ai.model.embedding` 的顶级属性进行配置。

要启用，spring.ai.model.embedding.text=google-genai（默认启用）

要禁用，spring.ai.model.embedding.text=none（或任何与 google-genai 不匹配的值）

此更改是为了允许配置多个模型。
:::

#### 文本 Embedding 属性 {#text-embedding-properties}

前缀 `spring.ai.google.genai.embedding.text` 是用于配置 Google GenAI Text Embedding 的 embedding 模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.embedding.text | 启用 Google GenAI Embedding API 模型。 | google-genai |
| spring.ai.google.genai.embedding.text.model | 使用的 [Google GenAI Text Embedding 模型](https://ai.google.dev/gemini-api/docs/models/gemini#text-embedding)。支持的模型包括 `text-embedding-004` 和 `text-multilingual-embedding-002` | text-embedding-004 |
| spring.ai.google.genai.embedding.text.task-type | 预期的下游应用，帮助模型生成更高质量的嵌入。可用的 [task-types](https://ai.google.dev/api/embeddings#tasktype)：`RETRIEVAL_QUERY`、`RETRIEVAL_DOCUMENT`、`SEMANTIC_SIMILARITY`、`CLASSIFICATION`、`CLUSTERING`、`QUESTION_ANSWERING`、`FACT_VERIFICATION` | `RETRIEVAL_DOCUMENT` |
| spring.ai.google.genai.embedding.text.title | 可选标题，仅在 task_type=RETRIEVAL_DOCUMENT 时有效。 | \- |
| spring.ai.google.genai.embedding.text.dimensions | 结果输出嵌入应具有的维度数。支持模型版本 004 及更高版本。您可以使用此参数减小嵌入大小，例如用于存储优化。 | \- |
| spring.ai.google.genai.embedding.text.auto-truncate | 设置为 true 时，输入文本将被截断。设置为 false 时，如果输入文本超过模型支持的最大长度，将返回错误。 | true |

## 示例控制器 {#sample-controller}

[创建](https://start.spring.io/) 一个新的 Spring Boot 项目并将 `spring-ai-starter-model-google-genai-embedding` 添加到您的 pom（或 gradle）依赖中。

在 `src/main/resources` 目录下添加一个 `application.properties` 文件，以启用和配置 Google GenAI embedding 模型：

### 使用 Gemini Developer API（API 密钥） {#using-gemini-developer-api-api-key}

```application.properties
spring.ai.google.genai.embedding.api-key=YOUR_API_KEY
spring.ai.google.genai.embedding.text.model=text-embedding-004
```

### 使用 Vertex AI {#using-vertex-ai}

```application.properties
spring.ai.google.genai.embedding.project-id=YOUR_PROJECT_ID
spring.ai.google.genai.embedding.location=YOUR_PROJECT_LOCATION
spring.ai.google.genai.embedding.text.model=text-embedding-004
```

这将创建一个 `GoogleGenAiTextEmbeddingModel` 实现，您可以将其注入到您的类中。
这是一个使用 embedding 模型生成嵌入的简单 `@Controller` 类示例。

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

[GoogleGenAiTextEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-google-genai-embedding/src/main/java/org/springframework/ai/google/genai/text/GoogleGenAiTextEmbeddingModel.java) 实现了 `EmbeddingModel`。

将 `spring-ai-google-genai-embedding` 依赖添加到项目的 Maven `pom.xml` 文件：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-google-genai-embedding</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-google-genai-embedding'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建文件。
:::

接下来，创建一个 `GoogleGenAiTextEmbeddingModel` 并使用它进行文本嵌入：

### 使用 API 密钥 {#using-api-key}

```java
GoogleGenAiEmbeddingConnectionDetails connectionDetails =
    GoogleGenAiEmbeddingConnectionDetails.builder()
        .apiKey(System.getenv("GOOGLE_API_KEY"))
        .build();

GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model(GoogleGenAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .build();

var embeddingModel = new GoogleGenAiTextEmbeddingModel(connectionDetails, options);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

### 使用 Vertex AI {#using-vertex-ai-2}

```java
GoogleGenAiEmbeddingConnectionDetails connectionDetails =
    GoogleGenAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv("GOOGLE_CLOUD_PROJECT"))
        .location(System.getenv("GOOGLE_CLOUD_LOCATION"))
        .build();

GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model(GoogleGenAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .build();

var embeddingModel = new GoogleGenAiTextEmbeddingModel(connectionDetails, options);

EmbeddingResponse embeddingResponse = embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

## 任务类型 {#task-types}

Google GenAI embeddings API 支持不同的任务类型，以针对特定用例优化嵌入：

- `RETRIEVAL_QUERY`：针对检索系统中的搜索查询优化
- `RETRIEVAL_DOCUMENT`：针对检索系统中的文档优化
- `SEMANTIC_SIMILARITY`：针对测量文本之间的语义相似性优化
- `CLASSIFICATION`：针对文本分类任务优化
- `CLUSTERING`：针对聚类相似文本优化
- `QUESTION_ANSWERING`：针对问答系统优化
- `FACT_VERIFICATION`：针对事实验证任务优化

使用不同任务类型的示例：

```java
// 用于索引文档
GoogleGenAiTextEmbeddingOptions docOptions = GoogleGenAiTextEmbeddingOptions.builder()
    .model("text-embedding-004")
    .taskType(TaskType.RETRIEVAL_DOCUMENT)
    .title("Product Documentation")  // 文档的可选标题
    .build();

// 用于搜索查询
GoogleGenAiTextEmbeddingOptions queryOptions = GoogleGenAiTextEmbeddingOptions.builder()
    .model("text-embedding-004")
    .taskType(TaskType.RETRIEVAL_QUERY)
    .build();
```

## 维度缩减 {#dimension-reduction}

对于模型版本 004 及更高版本，您可以减少嵌入维度以优化存储：

```java
GoogleGenAiTextEmbeddingOptions options = GoogleGenAiTextEmbeddingOptions.builder()
    .model("text-embedding-004")
    .dimensions(256)  // 从默认的 768 减少到 256 维度
    .build();
```

## 从 Vertex AI Text Embeddings 迁移 {#migration-from-vertex-ai-text-embeddings}

如果您当前使用的是 Vertex AI Text Embeddings 实现（`spring-ai-vertex-ai-embedding`），您可以通过最小的更改迁移到 Google GenAI：

主要区别：

1. **SDK**：Google GenAI 使用新的 `com.google.genai.Client` 而不是 Vertex AI SDK
2. **认证**：支持 API 密钥和 Google Cloud 凭证（Vertex AI 模式）
3. **包名**：类位于 `org.springframework.ai.google.genai.text` 而不是 `org.springframework.ai.vertexai.embedding`
4. **属性前缀**：使用 `spring.ai.google.genai.embedding` 而不是 `spring.ai.vertex.ai.embedding`
5. **连接详情**：使用 `GoogleGenAiEmbeddingConnectionDetails` 而不是 `VertexAiEmbeddingConnectionDetails`

Google GenAI 支持使用 API 密钥进行快速原型设计，以及通过 Google Cloud 凭证使用 Vertex AI 进行生产部署。
