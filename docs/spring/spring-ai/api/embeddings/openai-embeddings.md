# OpenAI Embeddings

Spring AI 支持 OpenAI 的文本 embeddings 模型。
OpenAI 的文本嵌入用于衡量文本字符串的相关性。
嵌入是浮点数的向量（列表）。两个向量之间的距离衡量它们的相关性。较小的距离表示高相关性，较大的距离表示低相关性。

::: info 注意
从 `2.0.0-M5` 版本开始，Spring AI 在底层使用官方 `openai-java` SDK 来支持所有 OpenAI 模型。这个过渡对于 OpenAI API 属性和构建器的现有用户来说应该是无缝的，没有破坏性更改。如果您发现任何问题，请在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 上报告。
:::

## 前提条件 {#prerequisites}

您需要创建一个 OpenAI API 来访问 OpenAI embeddings 模型。

在 [OpenAI 注册页面](https://platform.openai.com/signup) 创建账户，并在 [API Keys 页面](https://platform.openai.com/account/api-keys) 生成 Token。

Spring AI 项目定义了一个名为 `spring.ai.openai.api-key` 的配置属性，您应将其设置为从 openai.com 获取的 `API Key` 的值。

您可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

为了在处理敏感信息（如 API 密钥）时增强安全性，您可以使用 Spring 表达式语言（SpEL）引用环境变量：

```yaml
# 在 application.yml 中
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
```

```bash
# 在您的环境或 .env 文件中
export OPENAI_API_KEY=<your-openai-api-key>
```

您也可以在应用程序代码中以编程方式设置此配置：

```java
// 从安全来源或环境变量检索 API 密钥
String apiKey = System.getenv("OPENAI_API_KEY");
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

Spring AI 为 OpenAI Embedding 模型提供 Spring Boot 自动配置。
要启用它，请将以下依赖添加到项目的 Maven `pom.xml` 文件：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建文件。
:::

### Embedding 属性 {#embedding-properties}

#### 重试属性 {#retry-properties}

前缀 `spring.ai.retry` 用作属性前缀，让您配置 OpenAI Embedding 模型的重试机制。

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

前缀 `spring.ai.openai` 用作属性前缀，让您连接到 OpenAI。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.openai.base-url | 连接的 URL | https://api.openai.com |
| spring.ai.openai.api-key | API 密钥 | \- |
| spring.ai.openai.organization-id | 可选，您可以指定用于 API 请求的组织。 | \- |
| spring.ai.openai.project-id | 可选，您可以指定用于 API 请求的项目。 | \- |
| spring.ai.openai.timeout | OpenAI 客户端的请求超时。 | 60 秒 |
| spring.ai.openai.max-retries | OpenAI 客户端的最大重试次数。 | 3 |
| spring.ai.openai.proxy | OpenAI 客户端的代理设置。 | \- |
| spring.ai.openai.custom-headers | 添加到 OpenAI 客户端请求的自定义 HTTP 头。 | 空 |
| spring.ai.openai.connection-pool-metrics-enabled | 是否为底层 OkHttp 客户端启用连接池指标。 | false |

::: tip 提示
对于属于多个组织的用户（或通过其旧用户 API 密钥访问其项目），可选地，您可以指定用于 API 请求的组织和项目。
这些 API 请求的使用情况将计入指定组织和项目的使用量。
:::

#### 配置属性 {#configuration-properties}

::: info 注意
embedding 自动配置的启用和禁用现在通过前缀为 `spring.ai.model.embedding` 的顶级属性进行配置。

要启用，spring.ai.model.embedding=openai（默认启用）

要禁用，spring.ai.model.embedding=none（或任何与 openai 不匹配的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.openai.embedding` 是配置 OpenAI `EmbeddingModel` 实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.model.embedding | 启用 OpenAI embedding 模型。 | openai |
| spring.ai.openai.embedding.base-url | 可选覆盖 spring.ai.openai.base-url 以提供特定于 embedding 的 url | \- |
| spring.ai.openai.embedding.api-key | 可选覆盖 spring.ai.openai.api-key 以提供特定于 embedding 的 api-key | \- |
| spring.ai.openai.embedding.organization-id | 可选，您可以指定用于 API 请求的组织。 | \- |
| spring.ai.openai.embedding.project-id | 可选，您可以指定用于 API 请求的项目。 | \- |
| spring.ai.openai.embedding.metadata-mode | 文档内容提取模式。 | EMBED |
| spring.ai.openai.embedding.model | 使用的模型 | text-embedding-ada-002（其他选项：text-embedding-3-large、text-embedding-3-small） |
| spring.ai.openai.embedding.encoding-format | 返回嵌入的格式。可以是 float 或 base64。 | \- |
| spring.ai.openai.embedding.user | 代表您的最终用户的唯一标识符，可帮助 OpenAI 监控和检测滥用。 | \- |
| spring.ai.openai.embedding.dimensions | 结果输出嵌入应具有的维度数。仅在 `text-embedding-3` 及更高版本模型中支持。 | \- |
| spring.ai.openai.embedding.extra-body | 发送到 OpenAI 兼容提供商的附加 body 属性。 | \- |

::: info 注意
您可以为 `ChatModel` 和 `EmbeddingModel` 实现覆盖通用的 `spring.ai.openai.base-url` 和 `spring.ai.openai.api-key`。
如果设置了 `spring.ai.openai.embedding.base-url` 和 `spring.ai.openai.embedding.api-key` 属性，它们优先于通用属性。
类似地，如果设置了 `spring.ai.openai.chat.base-url` 和 `spring.ai.openai.chat.api-key` 属性，它们优先于通用属性。
如果您想为不同的模型和不同的模型端点使用不同的 OpenAI 账户，这很有用。
:::

::: tip 提示
所有以 `spring.ai.openai.embedding` 为前缀的属性都可以在运行时通过向 `EmbeddingRequest` 调用添加请求特定的 [embedding-options](#embedding-options) 来覆盖。
:::

## 运行时选项 {#embedding-options}

[OpenAiEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiEmbeddingOptions.java) 提供 OpenAI 配置，如要使用的模型等。

默认选项也可以使用 `spring.ai.openai.embedding.options` 属性进行配置。

在启动时使用 `OpenAiEmbeddingModel` 构造函数设置用于所有 embedding 请求的默认选项。
在运行时，您可以使用 `OpenAiEmbeddingOptions` 实例作为 `EmbeddingRequest` 的一部分来覆盖默认选项。

例如，为特定请求覆盖默认模型名称：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        OpenAiEmbeddingOptions.builder()
            .model("Different-Embedding-Model-Deployment-Name")
        .build()));
```

## 示例控制器 {#sample-controller}

这将创建一个 `EmbeddingModel` 实现，您可以将其注入到您的类中。
这是一个使用 `EmbeddingModel` 实现的简单 `@Controller` 类示例。

```application.properties
spring.ai.openai.api-key=YOUR_API_KEY
spring.ai.openai.embedding.model=text-embedding-ada-002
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
        EmbeddingResponse embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
        return Map.of("embedding", embeddingResponse);
    }
}
```

## 手动配置 {#manual-configuration}

如果您不使用 Spring Boot，可以手动配置 OpenAI Embedding 模型。
为此，将 `spring-ai-openai` 依赖添加到项目的 Maven `pom.xml` 文件：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建文件。
:::

::: info 注意
`spring-ai-openai` 依赖还提供对 `OpenAiChatModel` 的访问。
有关 `OpenAiChatModel` 的更多信息，请参阅 [OpenAI Chat Client](../chat/openai-chat.html) 部分。
:::

接下来，创建一个 `OpenAiEmbeddingModel` 实例并使用它计算两个输入文本之间的相似性：

```java
var embeddingModel = new OpenAiEmbeddingModel(
        MetadataMode.EMBED,
        OpenAiEmbeddingOptions.builder()
                .apiKey(System.getenv("OPENAI_API_KEY"))
                .model("text-embedding-ada-002")
                .user("user-6")
                .build());

EmbeddingResponse embeddingResponse = this.embeddingModel
        .embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

`OpenAiEmbeddingOptions` 提供 embedding 请求的配置信息。
api 和 options 类提供了一个 `builder()` 以便于创建选项。

## 自定义 HTTP 客户端 {#customizing-the-http-client}

Spring AI 在底层使用官方 `openai-java` SDK，并使用 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端配置其 HTTP 传输。
您可以通过暴露一个或多个 `OpenAiHttpClientBuilderCustomizer` bean 在底层 `OkHttpClient` 创建之前拦截该构建器。
每个自定义器都会收到每个 OpenAI 模型（chat、embedding、image、audio、moderation）使用的相同构建器，因此自定义将统一应用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（认证、传播头、自定义日志）；
- 交换调度器 `ExecutorService`（例如，将异步 I/O 路由到虚拟线程）；
- 配置构建器公开的代理、SSL、主机名验证或连接池大小。

当存在多个自定义器时，它们按 `@Order` / `Ordered` 顺序应用，在 Spring AI 自己的默认值之后，因此用户代码优先。

通过 `OpenAi*Model.Builder` 手动连接模型时，也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```
