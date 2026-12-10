# Stability AI Image 生成

Spring AI 支持 Stability AI 的[文本到图像生成模型](https://platform.stability.ai/docs/api-reference#tag/v1generation)。

## 前提条件 {#prerequisites}

您需要在 Stability AI 创建一个 API 密钥来访问他们的 AI 模型。请按照他们的[入门文档](https://platform.stability.ai/docs/getting-started/authentication)获取您的 API 密钥。

Spring AI 项目定义了一个名为 `spring.ai.stabilityai.api-key` 的配置属性，您应该将其设置为从 Stability AI 获取的 `API Key` 值。

您可以在 `application.properties` 文件中设置此配置属性：

```properties
spring.ai.stabilityai.api-key=<your-stabilityai-api-key>
```

为了在处理敏感信息（如 API 密钥）时增强安全性，您可以使用 Spring 表达式语言 (SpEL) 来引用自定义环境变量：

```yaml
# 在 application.yml 中
spring:
  ai:
    stabilityai:
      api-key: ${STABILITYAI_API_KEY}
```

```bash
# 在您的环境或 .env 文件中
export STABILITYAI_API_KEY=<your-stabilityai-api-key>
```

您也可以在应用程序代码中以编程方式设置此配置：

```java
// 从安全来源或环境变量获取 API 密钥
String apiKey = System.getenv("STABILITYAI_API_KEY");
```

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的 artifact 名称已有重大变更。
请参阅 [升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) 了解更多信息。
:::

Spring AI 为 Stability AI Image 生成客户端提供 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-stability-ai</artifactId>
</dependency>
```

或添加到您的 Gradle `build.gradle` 构建文件中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-stability-ai'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分，将 Spring AI BOM 添加到您的构建文件中。
:::

### Image 生成属性 {#image-generation-properties}

前缀 `spring.ai.stabilityai` 用作属性前缀，让您可以连接到 Stability AI。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.stabilityai.base-url | 要连接的 URL | <https://api.stability.ai/v1> |
| spring.ai.stabilityai.api-key | API 密钥 | \- |

::: info 注意
Image 自动配置的启用和禁用现在通过前缀 `spring.ai.model.image` 的顶级属性进行配置。

要启用，spring.ai.model.image=stabilityai（默认启用）

要禁用，spring.ai.model.image=none（或任何不匹配 stabilityai 的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.stabilityai.image` 是让您配置 Stability AI 的 `ImageModel` 实现的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.stabilityai.image.enabled（已移除且不再有效） | 启用 Stability AI image 模型。 | true |
| spring.ai.model.image | 启用 Stability AI image 模型。 | stabilityai |
| spring.ai.stabilityai.image.base-url | 可选，覆盖 spring.ai.openai.base-url 以提供特定 url | `https://api.stability.ai/v1` |
| spring.ai.stabilityai.image.api-key | 可选，覆盖 spring.ai.openai.api-key 以提供特定 api-key | \- |
| spring.ai.stabilityai.image.n | 要生成的图像数量。必须在 1 到 10 之间。 | 1 |
| spring.ai.stabilityai.image.model | 在 Stability AI 中使用的引擎/模型。模型作为路径参数传递在 URL 中。 | `stable-diffusion-v1-6` |
| spring.ai.stabilityai.image.width | 要生成的图像宽度，以像素为单位，必须是 64 的整数倍。适用引擎特定的尺寸验证。 | 512 |
| spring.ai.stabilityai.image.height | 要生成的图像高度，以像素为单位，必须是 64 的整数倍。适用引擎特定的尺寸验证。 | 512 |
| spring.ai.stabilityai.image.response-format | 返回生成图像的格式。必须是 "application/json" 或 "image/png"。 | \- |
| spring.ai.stabilityai.image.cfg_scale | 扩散过程对提示文本的严格程度。范围：0 到 35。 | 7 |
| spring.ai.stabilityai.image.clip_guidance_preset | 传入风格预设以引导图像模型朝向特定风格。此风格预设列表可能会更改。 | `NONE` |
| spring.ai.stabilityai.image.sampler | 用于扩散过程的采样器。如果省略此值，将自动选择适当的采样器。 | \- |
| spring.ai.stabilityai.image.seed | 随机噪声种子（省略此选项或使用 0 表示随机种子）。有效范围：0 到 4294967295。 | 0 |
| spring.ai.stabilityai.image.steps | 要运行的扩散步骤数。有效范围：10 到 50。 | 30 |
| spring.ai.stabilityai.image.style_preset | 传入风格预设以引导图像模型朝向特定风格。此风格预设列表可能会更改。 | \- |

## 运行时选项 {#image-options}

[StabilityAiImageOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-stabilityai/src/main/java/org/springframework/ai/stabilityai/api/StabilityAiImageOptions.java) 提供模型配置，例如要使用的模型、风格、尺寸等。

在启动时，可以通过 `StabilityAiImageModel(StabilityAiApi stabilityAiApi, StabilityAiImageOptions options)` 构造函数配置默认选项。或者，使用前面描述的 `spring.ai.stabilityai.image.*` 属性。

在运行时，您可以通过向 `ImagePrompt` 调用添加新的、特定于请求的选项来覆盖默认选项。
例如，要覆盖 Stability AI 特定的选项（如质量和要创建的图像数量），请使用以下代码示例：

```java
ImageResponse response = stabilityaiImageModel.call(
        new ImagePrompt("A light cream colored mini golden doodle",
        StabilityAiImageOptions.builder()
                .stylePreset("cinematic")
                .n(4)
                .height(1024)
                .width(1024).build())

);
```

::: tip 提示
除了模型特定的 [StabilityAiImageOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-stabilityai/src/main/java/org/springframework/ai/stabilityai/api/StabilityAiImageOptions.java)，您还可以使用便携式 [ImageOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptions.java) 实例，通过 [ImageOptionsBuilder#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptionsBuilder.java) 创建。
:::
