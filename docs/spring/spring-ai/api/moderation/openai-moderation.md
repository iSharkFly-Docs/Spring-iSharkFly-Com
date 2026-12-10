# Moderation 内容审核

## 简介 {#introduction}

Spring AI 支持 OpenAI 的 Moderation 模型，允许您检测文本中潜在的有害或敏感内容。
请按照此[指南](https://platform.openai.com/docs/guides/moderation)了解有关 OpenAI moderation 模型的更多信息。

::: info 注意
从版本 `2.0.0-M5` 开始，Spring AI 在底层使用官方的 `openai-java` SDK 用于所有 OpenAI 模型。预计过渡将是无缝的，对于 OpenAI API 属性和构建器的现有用户没有破坏性更改。如果您发现任何问题，请在 [Spring AI GitHub Issues](https://github.com/spring-projects/spring-ai/issues) 向我们报告。
:::

## 先决条件 {#prerequisites}

1. 创建 OpenAI 账户并获取 API 密钥。您可以在 [OpenAI 注册页面](https://platform.openai.com/signup)注册，并在 [API 密钥页面](https://platform.openai.com/account/api-keys)生成 API 密钥。
2. 将 `spring-ai-openai` 依赖项添加到项目的构建文件。有关更多信息，请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的构件名称有重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 OpenAI Moderation 模型提供 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-openai'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件。
:::

## Moderation 属性 {#moderation-properties}

### 连接属性 {#connection-properties}

前缀 spring.ai.openai 用作让您连接到 OpenAI 的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.openai.base-url | 要连接的 URL | <https://api.openai.com> |
| spring.ai.openai.api-key | API 密钥 | \- |
| spring.ai.openai.organization-id | 可选地，您可以指定用于 API 请求的组织。 | \- |
| spring.ai.openai.project-id | 可选地，您可以指定用于 API 请求的项目。 | \- |
| spring.ai.openai.timeout | OpenAI 客户端的请求超时。 | 60 秒 |
| spring.ai.openai.max-retries | OpenAI 客户端的最大重试次数。 | 3 |
| spring.ai.openai.proxy | OpenAI 客户端的代理设置。 | \- |
| spring.ai.openai.custom-headers | 添加到 OpenAI 客户端请求的自定义 HTTP 头。 | 空 |
| spring.ai.openai.connection-pool-metrics-enabled | 是否为底层 OkHttp 客户端启用连接池指标。 | false |

::: tip 提示
对于属于多个组织的用户（或通过其旧版用户 API 密钥访问其项目的用户），可选地，您可以指定用于 API 请求的组织和项目。
这些 API 请求的使用将计为指定组织和项目的使用。
:::

### 配置属性 {#configuration-properties}

::: info 注意
embedding 自动配置的启用和禁用现在通过前缀为 `spring.ai.model.moderation` 的顶级属性配置。

要启用，spring.ai.model.moderation=openai（默认启用）

要禁用，spring.ai.model.moderation=none（或任何与 openai 不匹配的值）

此更改是为了允许配置多个模型。
:::

前缀 spring.ai.openai.moderation 用作配置 OpenAI moderation 模型的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.model.moderation | 启用 Moderation 模型 | openai |
| spring.ai.openai.moderation.base-url | 要连接的 URL | <https://api.openai.com> |
| spring.ai.openai.moderation.api-key | API 密钥 | \- |
| spring.ai.openai.moderation.organization-id | 可选地，您可以指定用于 API 请求的组织。 | \- |
| spring.ai.openai.moderation.project-id | 可选地，您可以指定用于 API 请求的项目。 | \- |
| spring.ai.openai.moderation.model | 用于 moderation 的模型 ID。 | omni-moderation-latest |

::: info 注意
您可以覆盖通用的 `spring.ai.openai.base-url`、`spring.ai.openai.api-key`、`spring.ai.openai.organization-id` 和 `spring.ai.openai.project-id` 属性。
如果设置了 `spring.ai.openai.moderation.base-url`、`spring.ai.openai.moderation.api-key`、`spring.ai.openai.moderation.organization-id` 和 `spring.ai.openai.moderation.project-id` 属性，它们优先于通用属性。
当您想为不同的模型和不同的模型端点使用不同的 OpenAI 账户时，这很有用。
:::

::: tip 提示
所有以 `spring.ai.openai.moderation` 为前缀的属性都可以在运行时覆盖。
:::

## 运行时选项 {#runtime-options}

OpenAiModerationOptions 类提供发出 moderation 请求时使用的选项。
启动时，使用 spring.ai.openai.moderation 指定的选项，但您可以在运行时覆盖这些选项。

例如：

```java
OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .model("omni-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = openAiModerationModel.call(this.moderationPrompt);

// 访问 moderation 结果
Moderation moderation = moderationResponse.getResult().getOutput();

// 打印一般信息
System.out.println("Moderation ID: " + moderation.getId());
System.out.println("Model used: " + moderation.getModel());

// 访问 moderation 结果（通常只有一个，但它是一个列表）
for (ModerationResult result : moderation.getResults()) {
    System.out.println("\nModeration Result:");
    System.out.println("Flagged: " + result.isFlagged());

    // 访问类别
    Categories categories = this.result.getCategories();
    System.out.println("\nCategories:");
    System.out.println("Sexual: " + categories.isSexual());
    System.out.println("Hate: " + categories.isHate());
    System.out.println("Harassment: " + categories.isHarassment());
    System.out.println("Self-Harm: " + categories.isSelfHarm());
    System.out.println("Sexual/Minors: " + categories.isSexualMinors());
    System.out.println("Hate/Threatening: " + categories.isHateThreatening());
    System.out.println("Violence/Graphic: " + categories.isViolenceGraphic());
    System.out.println("Self-Harm/Intent: " + categories.isSelfHarmIntent());
    System.out.println("Self-Harm/Instructions: " + categories.isSelfHarmInstructions());
    System.out.println("Harassment/Threatening: " + categories.isHarassmentThreatening());
    System.out.println("Violence: " + categories.isViolence());

    // 访问类别分数
    CategoryScores scores = this.result.getCategoryScores();
    System.out.println("\nCategory Scores:");
    System.out.println("Sexual: " + scores.getSexual());
    System.out.println("Hate: " + scores.getHate());
    System.out.println("Harassment: " + scores.getHarassment());
    System.out.println("Self-Harm: " + scores.getSelfHarm());
    System.out.println("Sexual/Minors: " + scores.getSexualMinors());
    System.out.println("Hate/Threatening: " + scores.getHateThreatening());
    System.out.println("Violence/Graphic: " + scores.getViolenceGraphic());
    System.out.println("Self-Harm/Intent: " + scores.getSelfHarmIntent());
    System.out.println("Self-Harm/Instructions: " + scores.getSelfHarmInstructions());
    System.out.println("Harassment/Threatening: " + scores.getHarassmentThreatening());
    System.out.println("Violence: " + scores.getViolence());
}
```

## 手动配置 {#manual-configuration}

将 `spring-ai-openai` 依赖项添加到项目的 Maven `pom.xml` 文件：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-openai'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件。
:::

接下来，创建 OpenAiModerationModel：

```java
OpenAiModerationApi openAiModerationApi = new OpenAiModerationApi(System.getenv("OPENAI_API_KEY"));

OpenAiModerationModel openAiModerationModel = new OpenAiModerationModel(this.openAiModerationApi);

OpenAiModerationOptions moderationOptions = OpenAiModerationOptions.builder()
    .model("omni-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = this.openAiModerationModel.call(this.moderationPrompt);
```

## 自定义 HTTP 客户端 {#customizing-the-http-client}

Spring AI 在底层使用官方的 `openai-java` SDK，并使用由 `SpringAiOpenAiHttpClient.Builder` 构建的自定义 OkHttp 客户端配置其 HTTP 传输。
您可以通过暴露一个或多个 `OpenAiHttpClientBuilderCustomizer` bean 在底层 `OkHttpClient` 创建之前拦截该构建器。
每个定制器接收每个 OpenAI 模型（chat、embedding、image、audio、moderation）使用的相同构建器，因此定制统一应用。

```java
@FunctionalInterface
public interface OpenAiHttpClientBuilderCustomizer {
    void customize(SpringAiOpenAiHttpClient.Builder builder);
}
```

典型用例包括：

- 注册 OkHttp `Interceptor` 实例（身份验证、传播头、自定义日志记录）；
- 交换调度器 `ExecutorService`（例如，通过虚拟线程路由异步 I/O）；
- 配置构建器公开的代理、SSL、主机名验证或连接池大小。

当存在多个定制器时，它们按 `@Order` / `Ordered` 顺序应用，在 Spring AI 自己的默认值之后，因此用户代码获胜。

通过 `OpenAi*Model.Builder` 手动连接模型时，可以使用相同的钩子：

```java
var chatModel = OpenAiChatModel.builder()
    .options(OpenAiChatOptions.builder().model("gpt-4o").build())
    .httpClientBuilderCustomizer(myCustomizer)
    .build();
```

## 示例代码 {#example-code}

`OpenAiModerationModelIT` 测试提供了一些关于如何使用库的一般示例。您可以参考此测试了解更详细的使用示例。
