# Google VertexAI 文本 Embeddings

Vertex AI 支持两种类型的 embeddings 模型：文本和多模态。
本文档描述了如何使用 Vertex AI [文本 embeddings API](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api) 创建文本嵌入。

Vertex AI 文本 embeddings API 使用密集向量表示。
与稀疏向量（通常直接将单词映射到数字）不同，密集向量旨在更好地表示文本的含义。
在生成式 AI 中使用密集向量嵌入的好处是，您可以更好地搜索与查询含义一致的段落，即使这些段落没有使用相同的语言，而不是搜索直接的单词或语法匹配。

## 前提条件 {#prerequisites}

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

Spring AI 为 VertexAI Embedding 模型提供 Spring Boot 自动配置。
要启用它，请将以下依赖添加到项目的 Maven `pom.xml` 文件：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-vertex-ai-embedding</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-vertex-ai-embedding'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建文件。
:::

### Embedding 属性 {#embedding-properties}

前缀 `spring.ai.vertex.ai.embedding` 用作属性前缀，让您连接到 VertexAI Embedding API。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.project-id | Google Cloud Platform 项目 ID | \- |
| spring.ai.vertex.ai.embedding.location | 区域 | \- |
| spring.ai.vertex.ai.embedding.api-endpoint | Vertex AI Embedding API 端点。 | \- |

::: info 注意
embedding 自动配置的启用和禁用现在通过前缀为 `spring.ai.model.embedding` 的顶级属性进行配置。

要启用，spring.ai.model.embedding.text=vertexai（默认启用）

要禁用，spring.ai.model.embedding.text=none（或任何与 vertexai 不匹配的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.vertex.ai.embedding.text` 是用于配置 VertexAI 文本 Embedding 的 embedding 模型实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.vertex.ai.embedding.text.enabled（已移除且不再有效） | 启用 Vertex AI Embedding API 模型。 | true |
| spring.ai.model.embedding.text | 启用 Vertex AI Embedding API 模型。 | vertexai |
| spring.ai.vertex.ai.embedding.text.model | 这是要使用的 [Vertex Text Embedding 模型](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings/get-text-embeddings#supported-models) | text-embedding-004 |
| spring.ai.vertex.ai.embedding.text.task-type | 预期的下游应用，帮助模型生成更高质量的嵌入。可用的 [task-types](https://cloud.google.com/vertex-ai/generative-ai/docs/model-reference/text-embeddings-api#request_body) | `RETRIEVAL_DOCUMENT` |
| spring.ai.vertex.ai.embedding.text.title | 可选标题，仅在 task_type=RETRIEVAL_DOCUMENT 时有效。 | \- |
| spring.ai.vertex.ai.embedding.text.dimensions | 结果输出嵌入应具有的维度数。支持模型版本 004 及更高版本。您可以使用此参数减小嵌入大小，例如用于存储优化。 | \- |
| spring.ai.vertex.ai.embedding.text.auto-truncate | 设置为 true 时，输入文本将被截断。设置为 false 时，如果输入文本超过模型支持的最大长度，将返回错误。 | true |

## 示例控制器 {#sample-controller}

[创建](https://start.spring.io/) 一个新的 Spring Boot 项目并将 `spring-ai-starter-model-vertex-ai-embedding` 添加到您的 pom（或 gradle）依赖中。

在 `src/main/resources` 目录下添加一个 `application.properties` 文件，以启用和配置 VertexAi chat 模型：

```application.properties
spring.ai.vertex.ai.embedding.project-id=<YOUR_PROJECT_ID>
spring.ai.vertex.ai.embedding.location=<YOUR_PROJECT_LOCATION>
spring.ai.vertex.ai.embedding.text.model=text-embedding-004
```

这将创建一个 `VertexAiTextEmbeddingModel` 实现，您可以将其注入到您的类中。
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

[VertexAiTextEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-vertex-ai-embedding/src/main/java/org/springframework/ai/vertexai/embedding/VertexAiTextEmbeddingModel.java) 实现了 `EmbeddingModel`。

将 `spring-ai-vertex-ai-embedding` 依赖添加到项目的 Maven `pom.xml` 文件：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-embedding</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-vertex-ai-embedding'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建文件。
:::

接下来，创建一个 `VertexAiTextEmbeddingModel` 并使用它进行文本生成：

```java
VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .build();

VertexAiTextEmbeddingOptions options = VertexAiTextEmbeddingOptions.builder()
    .model(VertexAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
    .build();

var embeddingModel = new VertexAiTextEmbeddingModel(this.connectionDetails, this.options);

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

### 从 Google 服务账户加载凭证 {#load-credentials-from-a-google-service-account}

要以编程方式从服务账户 json 文件加载 GoogleCredentials，您可以使用以下方法：

```java
GoogleCredentials credentials = GoogleCredentials.fromStream(<INPUT_STREAM_TO_CREDENTIALS_JSON>)
        .createScoped("https://www.googleapis.com/auth/cloud-platform");
credentials.refreshIfExpired();

VertexAiEmbeddingConnectionDetails connectionDetails =
    VertexAiEmbeddingConnectionDetails.builder()
        .projectId(System.getenv(<VERTEX_AI_GEMINI_PROJECT_ID>))
        .location(System.getenv(<VERTEX_AI_GEMINI_LOCATION>))
        .apiEndpoint(endpoint)
        .predictionServiceSettings(
            PredictionServiceSettings.newBuilder()
                .setEndpoint(endpoint)
                .setCredentialsProvider(FixedCredentialsProvider.create(credentials))
                .build());
```
