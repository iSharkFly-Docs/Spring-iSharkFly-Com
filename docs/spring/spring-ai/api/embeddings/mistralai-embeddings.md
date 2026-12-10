# Mistral AI Embeddings

Spring AI 支持 Mistral AI 的文本 embeddings 模型。
Embeddings 是文本的向量表示，通过其在高维向量空间中的位置来捕获段落的语义含义。Mistral AI Embeddings API 提供最先进的文本嵌入，可用于许多 NLP 任务。

## 可用模型 {#available-models}

Mistral AI 提供两种 embedding 模型，每种针对不同用例进行了优化：

| 模型 | 维度 | 用例 | 描述 |
| --- | --- | --- | --- |
| `mistral-embed` | 1024 | 通用文本 | 通用 embedding 模型，适用于语义搜索、聚类和文本相似性任务。适合自然语言内容。 |
| `codestral-embed` | 1536 | 代码 | 专门针对代码相似性、代码搜索和代码仓库的检索增强生成（RAG）优化的 embedding 模型。提供专门为理解代码语义而设计的更高维度嵌入。 |

选择模型时：

- 对于一般文本内容（如文档、文章或用户查询），使用 `mistral-embed`
- 在处理代码、技术文档或构建代码感知的 RAG 系统时，使用 `codestral-embed`

## 前提条件 {#prerequisites}

您需要创建一个 MistralAI API 来访问 MistralAI embeddings 模型。

在 [MistralAI 注册页面](https://auth.mistral.ai/ui/registration) 创建账户，并在 [API Keys 页面](https://console.mistral.ai/api-keys/) 生成 Token。

Spring AI 项目定义了一个名为 `spring.ai.mistralai.api-key` 的配置属性，您应将其设置为从 console.mistral.ai 获取的 `API Key` 的值。

您可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.mistralai.api-key=<your-mistralai-api-key>
```

为了在处理敏感信息（如 API 密钥）时增强安全性，您可以使用 Spring 表达式语言（SpEL）引用环境变量：

```yaml
# 在 application.yml 中
spring:
  ai:
    mistralai:
      api-key: ${MISTRALAI_API_KEY}
```

```bash
# 在您的环境或 .env 文件中
export MISTRALAI_API_KEY=<your-mistralai-api-key>
```

您也可以在应用程序代码中以编程方式设置此配置：

```java
// 从安全来源或环境变量检索 API 密钥
String apiKey = System.getenv("MISTRALAI_API_KEY");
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

Spring AI 为 MistralAI Embedding 模型提供 Spring Boot 自动配置。
要启用它，请将以下依赖添加到项目的 Maven `pom.xml` 文件：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建文件。
:::

### Embedding 属性 {#embedding-properties}

#### 重试属性 {#retry-properties}

前缀 `spring.ai.retry` 用作属性前缀，让您配置 Mistral AI Embedding 模型的重试机制。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠时间。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避时间。 | 3 分钟 |
| spring.ai.retry.on-client-errors | 如果为 false，对于 `4xx` 客户端错误代码抛出 NonTransientAiException，不尝试重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态码列表（例如抛出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 应触发重试的 HTTP 状态码列表（例如抛出 TransientAiException）。 | 空 |

#### 连接属性 {#connection-properties}

前缀 `spring.ai.mistralai` 用作属性前缀，让您连接到 MistralAI。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.mistralai.base-url | 连接的 URL | <https://api.mistral.ai> |
| spring.ai.mistralai.api-key | API 密钥 | \- |

#### 配置属性 {#configuration-properties}

::: info 注意
embedding 自动配置的启用和禁用现在通过前缀为 `spring.ai.model.embedding` 的顶级属性进行配置。

要启用，spring.ai.model.embedding=mistral（默认启用）

要禁用，spring.ai.model.embedding=none（或任何与 mistral 不匹配的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.mistralai.embedding` 是配置 MistralAI `EmbeddingModel` 实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.mistralai.embedding.enabled（已移除且不再有效） | 启用 OpenAI embedding 模型。 | true |
| spring.ai.model.embedding | 启用 OpenAI embedding 模型。 | mistral |
| spring.ai.mistralai.embedding.base-url | 可选覆盖 spring.ai.mistralai.base-url 以提供特定于 embedding 的 url | \- |
| spring.ai.mistralai.embedding.api-key | 可选覆盖 spring.ai.mistralai.api-key 以提供特定于 embedding 的 api-key | \- |
| spring.ai.mistralai.embedding.metadata-mode | 文档内容提取模式。 | EMBED |
| spring.ai.mistralai.embedding.model | 使用的模型 | mistral-embed |
| spring.ai.mistralai.embedding.encoding-format | 返回嵌入的格式。可以是 float 或 base64。 | \- |

::: info 注意
您可以为 `ChatModel` 和 `EmbeddingModel` 实现覆盖通用的 `spring.ai.mistralai.base-url` 和 `spring.ai.mistralai.api-key`。
如果设置了 `spring.ai.mistralai.embedding.base-url` 和 `spring.ai.mistralai.embedding.api-key` 属性，它们优先于通用属性。
类似地，如果设置了 `spring.ai.mistralai.chat.base-url` 和 `spring.ai.mistralai.chat.api-key` 属性，它们优先于通用属性。
如果您想为不同的模型和不同的模型端点使用不同的 MistralAI 账户，这很有用。
:::

::: tip 提示
所有以 `spring.ai.mistralai.embedding` 为前缀的属性都可以在运行时通过向 `EmbeddingRequest` 调用添加请求特定的 [embedding-options](#embedding-options) 来覆盖。
:::

## 运行时选项 {#embedding-options}

[MistralAiEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-mistral-ai/src/main/java/org/springframework/ai/mistralai/MistralAiEmbeddingOptions.java) 提供 MistralAI 配置，如要使用的模型等。

默认选项也可以使用 `spring.ai.mistralai.embedding` 属性进行配置。

在启动时使用 `MistralAiEmbeddingModel` 构造函数设置用于所有 embedding 请求的默认选项。
在运行时，您可以使用 `MistralAiEmbeddingOptions` 实例作为 `EmbeddingRequest` 的一部分来覆盖默认选项。

例如，为特定请求覆盖默认模型名称：

```java
// 对通用文本使用 mistral-embed
EmbeddingResponse textEmbeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        MistralAiEmbeddingOptions.builder()
            .withModel("mistral-embed")
        .build()));

// 对代码使用 codestral-embed
EmbeddingResponse codeEmbeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("public class HelloWorld {}", "def hello_world():"),
        MistralAiEmbeddingOptions.builder()
            .withModel("codestral-embed")
        .build()));
```

## 示例控制器 {#sample-controller}

这将创建一个 `EmbeddingModel` 实现，您可以将其注入到您的类中。
这是一个使用 `EmbeddingModel` 实现的简单 `@Controller` 类示例。

```application.properties
spring.ai.mistralai.api-key=YOUR_API_KEY
spring.ai.mistralai.embedding.model=mistral-embed
```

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
        var embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 手动配置 {#manual-configuration}

如果您不使用 Spring Boot，可以手动配置 OpenAI Embedding 模型。
为此，将 `spring-ai-mistral-ai` 依赖添加到项目的 Maven `pom.xml` 文件：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建文件。
:::

::: info 注意
`spring-ai-mistral-ai` 依赖还提供对 `MistralAiChatModel` 的访问。
有关 `MistralAiChatModel` 的更多信息，请参阅 [MistralAI Chat Client](../chat/mistralai-chat.html) 部分。
:::

接下来，创建一个 `MistralAiEmbeddingModel` 实例并使用它计算两个输入文本之间的相似性：

```java
var mistralAiApi = new MistralAiApi(System.getenv("MISTRAL_AI_API_KEY"));

var embeddingModel = new MistralAiEmbeddingModel(this.mistralAiApi,
        MistralAiEmbeddingOptions.builder()
                .withModel("mistral-embed")
                .withEncodingFormat("float")
                .build());

EmbeddingResponse embeddingResponse = this.embeddingModel
        .embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

`MistralAiEmbeddingOptions` 提供 embedding 请求的配置信息。
options 类提供了一个 `builder()` 以便于创建选项。
