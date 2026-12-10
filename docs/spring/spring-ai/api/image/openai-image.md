# OpenAI Image 生成

Spring AI 支持 OpenAI 的 Image 生成模型 DALL-E。

::: info 注意
从 `2.0.0-M5` 版本开始，Spring AI 在底层使用官方的 `openai-java` SDK 来支持所有 OpenAI 模型。这个过渡对于现有使用 OpenAI API 属性和构建器的用户应该是无缝的，不会有破坏性变更。如果您发现任何问题，请在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 向我们报告。
:::

## 前提条件 {#prerequisites}

您需要在 OpenAI 创建一个 API 密钥来访问 ChatGPT 模型。

在 [OpenAI 注册页面](https://platform.openai.com/signup) 创建账户，并在 [API Keys 页面](https://platform.openai.com/account/api-keys) 生成令牌。

Spring AI 项目定义了一个名为 `spring.ai.openai.api-key` 的配置属性，您应该将其设置为从 openai.com 获取的 `API Key` 值。

您可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.openai.api-key=<your-openai-api-key>
```

为了在处理敏感信息（如 API 密钥）时增强安全性，您可以使用 Spring 表达式语言 (SpEL) 来引用自定义环境变量：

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
// 从安全来源或环境变量获取 API 密钥
String apiKey = System.getenv("OPENAI_API_KEY");
```

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称已有重大变更。
请参阅 [升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) 了解更多信息。
:::

Spring AI 为 OpenAI Image 生成客户端提供 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分，将 Spring AI BOM 添加到您的构建文件中。
:::

### Image 生成属性 {#image-generation-properties}

#### 连接属性 {#connection-properties}

前缀 `spring.ai.openai` 用作属性前缀，让您可以连接到 OpenAI。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.openai.base-url | 要连接的 URL | <https://api.openai.com> |
| spring.ai.openai.api-key | API 密钥 | \- |
| spring.ai.openai.organization-id | 可选，您可以指定用于 API 请求的组织。 | \- |
| spring.ai.openai.project-id | 可选，您可以指定用于 API 请求的项目。 | \- |
| spring.ai.openai.timeout | OpenAI 客户端的请求超时时间。 | 60 秒 |
| spring.ai.openai.max-retries | OpenAI 客户端的最大重试次数。 | 3 |
| spring.ai.openai.proxy | OpenAI 客户端的代理设置。 | \- |
| spring.ai.openai.custom-headers | 添加到 OpenAI 客户端请求的自定义 HTTP 头。 | 空 |
| spring.ai.openai.connection-pool-metrics-enabled | 是否为底层 OkHttp 客户端启用连接池指标。 | false |

::: tip 提示
对于属于多个组织的用户（或通过旧版用户 API 密钥访问项目的用户），可以选择指定用于 API 请求的组织和项目。
这些 API 请求的使用量将计入指定组织和项目的用量。
:::

#### 重试属性 {#retry-properties}

前缀 `spring.ai.retry` 用作属性前缀，让您可以配置 OpenAI Image 客户端的重试机制。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.retry.max-attempts | 最大重试次数。 | 10 |
| spring.ai.retry.backoff.initial-interval | 指数退避策略的初始休眠时间。 | 2 秒 |
| spring.ai.retry.backoff.multiplier | 退避间隔乘数。 | 5 |
| spring.ai.retry.backoff.max-interval | 最大退避时间。 | 3 分钟 |
| spring.ai.retry.on-client-errors | 如果为 false，则对 `4xx` 客户端错误码抛出 NonTransientAiException，不尝试重试 | false |
| spring.ai.retry.exclude-on-http-codes | 不应触发重试的 HTTP 状态码列表（例如抛出 NonTransientAiException）。 | 空 |
| spring.ai.retry.on-http-codes | 应触发重试的 HTTP 状态码列表（例如抛出 TransientAiException）。 | 空 |

#### 配置属性 {#configuration-properties}

::: info 注意
Image 自动配置的启用和禁用现在通过前缀 `spring.ai.model.image` 的顶级属性进行配置。

要启用，spring.ai.model.image=openai（默认启用）

要禁用，spring.ai.model.image=none（或任何不匹配 openai 的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.openai.image` 是让您配置 OpenAI 的 `ImageModel` 实现的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.openai.image.enabled（已移除且不再有效） | 启用 OpenAI image 模型。 | true |
| spring.ai.model.image | 启用 OpenAI image 模型。 | openai |
| spring.ai.openai.image.base-url | 可选，覆盖 spring.ai.openai.base-url 以提供 chat 专用 url | \- |
| spring.ai.openai.image.api-key | 可选，覆盖 spring.ai.openai.api-key 以提供 chat 专用 api-key | \- |
| spring.ai.openai.image.organization-id | 可选，您可以指定用于 API 请求的组织。 | \- |
| spring.ai.openai.image.project-id | 可选，您可以指定用于 API 请求的项目。 | \- |
| spring.ai.openai.image.n | 要生成的图像数量。必须在 1 到 10 之间。对于 dall-e-3，只支持 n=1。 | \- |
| spring.ai.openai.image.model | 用于图像生成的模型。 | ImageModel.GPT_IMAGE_1_MINI.toString() |
| spring.ai.openai.image.quality | 生成图像的质量。HD 创建具有更精细细节和更大一致性的图像。此参数仅支持 dall-e-3。 | \- |
| spring.ai.openai.image.response_format | 返回生成图像的格式。必须是 URL 或 b64_json 之一。 | \- |
| `spring.ai.openai.image.size` | 生成图像的尺寸。对于 dall-e-2 必须是 256x256、512x512 或 1024x1024 之一。对于 dall-e-3 模型必须是 1024x1024、1792x1024 或 1024x1792 之一。 | \- |
| `spring.ai.openai.image.size_width` | 生成图像的宽度。对于 dall-e-2 必须是 256、512 或 1024 之一。 | \- |
| `spring.ai.openai.image.size_height` | 生成图像的高度。对于 dall-e-2 必须是 256、512 或 1024 之一。 | \- |
| `spring.ai.openai.image.style` | 生成图像的风格。必须是 vivid 或 natural 之一。Vivid 使模型倾向于生成超现实和戏剧性的图像。Natural 使模型生成更自然、不那么超现实的图像。此参数仅支持 dall-e-3。 | \- |
| `spring.ai.openai.image.user` | 代表您终端用户的唯一标识符，可帮助 OpenAI 监控和检测滥用行为。 | \- |

::: info 注意
您可以覆盖通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 和 `spring.ai.openai.project-id` 属性。
如果设置了 `spring.ai.openai.image.base-url`、`spring.ai.openai.image.api-key`、`spring.ai.openai.image.organization-id` 和 `spring.ai.openai.image.project-id` 属性，则它们优先于通用属性。
如果您想为不同的模型和不同的模型端点使用不同的 OpenAI 账户，这将很有用。
:::

::: tip 提示
所有以 `spring.ai.openai.image.options` 为前缀的属性都可以在运行时覆盖。
:::

## 运行时选项 {#image-options}

[OpenAiImageOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiImageOptions.java) 提供模型配置，例如要使用的模型、质量、尺寸等。

在启动时，可以通过向 `OpenAiImageModel` 构造函数传递 `OpenAiImageOptions` 来配置默认选项。或者，使用前面描述的 `spring.ai.openai.image.*` 属性。

在运行时，您可以通过向 `ImagePrompt` 调用添加新的、特定于请求的选项来覆盖默认选项。
例如，要覆盖 OpenAI 特定的选项（如质量和要创建的图像数量），请使用以下代码示例：

```java
ImageResponse response = openaiImageModel.call(
        new ImagePrompt("A light cream colored mini golden doodle",
        OpenAiImageOptions.builder()
                .quality("hd")
                .n(4)
                .height(1024)
                .width(1024).build())

);
```

::: tip 提示
除了模型特定的 [OpenAiImageOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-openai/src/main/java/org/springframework/ai/openai/OpenAiImageOptions.java)，您还可以使用便携式 [ImageOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptions.java) 实例，通过 [ImageOptionsBuilder#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptionsBuilder.java) 创建。
:::

## 自定义 HTTP 客户端 {#customizing-the-http-client}

Spring AI 在底层使用官方的 `openai-java` SDK，并使用由 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端配置其 HTTP 传输。
您可以通过暴露一个或多个 `OpenAiHttpClientBuilderCustomizer` bean 来在创建底层 `OkHttpClient` 之前拦截该构建器。
每个自定义器接收由每个 OpenAI 模型（chat、embedding、image、audio、moderation）使用的相同构建器，因此自定义将统一应用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（认证、传播头、自定义日志）；
- 替换调度器 `ExecutorService`（例如，通过虚拟线程路由异步 I/O）；
- 配置代理、SSL、主机名验证或构建器暴露的连接池大小。

当存在多个自定义器时，它们按 `@Order` / `Ordered` 顺序应用，在 Spring AI 自己的默认值之后，因此用户代码优先。

通过 `OpenAi*Model.Builder` 手动连接模型时，也可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```
