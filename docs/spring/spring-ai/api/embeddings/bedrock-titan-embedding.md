# Titan Embeddings

提供 Bedrock Titan Embedding 模型。
[Amazon Titan](https://aws.amazon.com/bedrock/titan/) 基础模型（FM）通过完全托管的 API 为客户提供多种高性能的图像、多模态嵌入和文本模型选择。
Amazon Titan 模型由 AWS 创建并在大型数据集上预训练，使其成为强大的通用模型，旨在支持各种用例，同时支持负责任地使用 AI。
您可以按原样使用它们，或使用您自己的数据进行私有定制。

::: info 注意
Bedrock Titan Embedding 支持文本和图像嵌入。
:::

::: info 注意
Bedrock Titan Embedding 不支持批量嵌入。
:::

[AWS Bedrock Titan 模型页面](https://aws.amazon.com/bedrock/titan/) 和 [Amazon Bedrock 用户指南](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html) 包含有关如何使用 AWS 托管模型的详细信息。

## 前提条件 {#prerequisites}

请参阅 [Amazon Bedrock 的 Spring AI 文档](/spring/spring-ai/api/bedrock) 了解如何设置 API 访问。

### 添加仓库和 BOM {#add-repositories-and-bom}

Spring AI 构件发布在 Maven Central 和 Spring Snapshot 仓库中。
请参阅 [构件仓库](/spring/spring-ai/getting-started#artifact-repositories) 部分将这些仓库添加到您的构建系统。

为了帮助进行依赖管理，Spring AI 提供了 BOM（物料清单）以确保在整个项目中使用一致的 Spring AI 版本。请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建系统。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的构件名称有重大变更。
请参阅 [升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) 获取更多信息。
:::

将 `spring-ai-starter-model-bedrock` 依赖添加到项目的 Maven `pom.xml` 文件：

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-model-bedrock</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件。

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建文件。
:::

### 启用 Titan Embedding 支持 {#enable-titan-embedding-support}

默认情况下，Titan embedding 模型是禁用的。
要启用它，请在应用程序配置中将 `spring.ai.model.embedding` 属性设置为 `bedrock-titan`：

```properties
spring.ai.model.embedding=bedrock-titan
```

或者，您可以使用 Spring 表达式语言（SpEL）引用环境变量：

```yaml
# 在 application.yml 中
spring:
  ai:
    model:
      embedding: ${AI_MODEL_EMBEDDING}
```

```bash
# 在您的环境或 .env 文件中
export AI_MODEL_EMBEDDING=bedrock-titan
```

您也可以在启动应用程序时使用 Java 系统属性设置此属性：

```shell
java -Dspring.ai.model.embedding=bedrock-titan -jar your-application.jar
```

### Embedding 属性 {#embedding-properties}

前缀 `spring.ai.bedrock.aws` 是用于配置与 AWS Bedrock 连接的属性前缀。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.bedrock.aws.region | 使用的 AWS 区域。 | us-east-1 |
| spring.ai.bedrock.aws.access-key | AWS 访问密钥。 | \- |
| spring.ai.bedrock.aws.secret-key | AWS 秘密密钥。 | \- |
| spring.ai.bedrock.aws.profile.name | AWS 配置文件名称。 | \- |
| spring.ai.bedrock.aws.profile.credentials-path | AWS 凭证文件路径。 | \- |
| spring.ai.bedrock.aws.profile.configuration-path | AWS 配置文件路径。 | \- |

::: info 注意
embedding 自动配置的启用和禁用现在通过前缀为 `spring.ai.model.embedding` 的顶级属性进行配置。

要启用，spring.ai.model.embedding=bedrock-titan（默认启用）

要禁用，spring.ai.model.embedding=none（或任何与 bedrock-titan 不匹配的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.bedrock.titan.embedding`（在 `BedrockTitanEmbeddingProperties` 中定义）是配置 Titan embedding 模型实现的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.bedrock.titan.embedding.enabled（已移除且不再有效） | 启用或禁用 Titan embedding 支持 | false |
| spring.ai.model.embedding | 启用或禁用 Titan embedding 支持 | bedrock-titan |
| spring.ai.bedrock.titan.embedding.model | 使用的模型 ID。请参阅 `TitanEmbeddingModel` 了解支持的模型。 | amazon.titan-embed-image-v1 |

支持的值为：`amazon.titan-embed-image-v1`、`amazon.titan-embed-text-v1` 和 `amazon.titan-embed-text-v2:0`。
模型 ID 值也可以在 [AWS Bedrock 基础模型 ID 文档](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html) 中找到。

## 运行时选项 {#embedding-options}

[BedrockTitanEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingOptions.java) 提供模型配置，如 `input-type`。
在启动时，可以使用 `BedrockTitanEmbeddingOptions.builder().inputType(type).build()` 方法或 `spring.ai.bedrock.titan.embedding.input-type` 属性配置默认选项。

在运行时，您可以通过向 `EmbeddingRequest` 调用添加新的请求特定选项来覆盖默认选项。
例如，为特定请求覆盖默认温度：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        BedrockTitanEmbeddingOptions.builder()
        .inputType(InputType.TEXT)
        .build()));
```

## 示例控制器 {#sample-controller}

[创建](https://start.spring.io/) 一个新的 Spring Boot 项目并将 `spring-ai-starter-model-bedrock` 添加到您的 pom（或 gradle）依赖中。

在 `src/main/resources` 目录下添加一个 `application.properties` 文件，以启用和配置 Titan Embedding 模型：

```
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}

spring.ai.model.embedding=bedrock-titan
```

::: tip 提示
用您的 AWS 凭证替换 `regions`、`access-key` 和 `secret-key`。
:::

这将创建一个 `EmbeddingController` 实现，您可以将其注入到您的类中。
这是一个使用聊天模型进行文本生成的简单 `@Controller` 类示例。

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

[BedrockTitanEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingModel.java) 实现了 `EmbeddingModel` 并使用 [low-level-api](#low-level-api) 连接到 Bedrock Titan 服务。

将 `spring-ai-bedrock` 依赖添加到项目的 Maven `pom.xml` 文件：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-bedrock</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件。

```gradle
dependencies {
    implementation 'org.springframework.ai:spring-ai-bedrock'
}
```

::: tip 提示
请参阅 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分将 Spring AI BOM 添加到您的构建文件。
:::

接下来，创建一个 [BedrockTitanEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/BedrockTitanEmbeddingModel.java) 并使用它进行文本嵌入：

```java
var titanEmbeddingApi = new TitanEmbeddingBedrockApi(
	TitanEmbeddingModel.TITAN_EMBED_IMAGE_V1.id(), Region.US_EAST_1.id());

var embeddingModel = new BedrockTitanEmbeddingModel(this.titanEmbeddingApi);

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World")); // 注意：titan 不支持批量嵌入。
```

## 低级 TitanEmbeddingBedrockApi 客户端 {#low-level-api}

[TitanEmbeddingBedrockApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/titan/api/TitanEmbeddingBedrockApi.java) 是在 AWS Bedrock [Titan Embedding 模型](https://docs.aws.amazon.com/bedrock/latest/userguide/titan-multiemb-models.html) 之上的轻量级 Java 客户端。

以下类图说明了 TitanEmbeddingBedrockApi 接口和构建块：

![bedrock titan embedding low level api](/spring/spring-ai/images/bedrock/bedrock-titan-embedding-low-level-api.jpg)

TitanEmbeddingBedrockApi 支持 `amazon.titan-embed-image-v1` 和 `amazon.titan-embed-image-v1` 模型用于单个和批量嵌入计算。

以下是如何以编程方式使用该 API 的简单代码片段：

```java
TitanEmbeddingBedrockApi titanEmbedApi = new TitanEmbeddingBedrockApi(
		TitanEmbeddingModel.TITAN_EMBED_TEXT_V1.id(), Region.US_EAST_1.id());

TitanEmbeddingRequest request = TitanEmbeddingRequest.builder()
	.withInputText("I like to eat apples.")
	.build();

TitanEmbeddingResponse response = this.titanEmbedApi.embedding(this.request);
```

要嵌入图像，您需要将其转换为 `base64` 格式：

```java
TitanEmbeddingBedrockApi titanEmbedApi = new TitanEmbeddingBedrockApi(
		TitanEmbeddingModel.TITAN_EMBED_IMAGE_V1.id(), Region.US_EAST_1.id());

byte[] image = new DefaultResourceLoader()
	.getResource("classpath:/spring_framework.png")
	.getContentAsByteArray();

TitanEmbeddingRequest request = TitanEmbeddingRequest.builder()
	.withInputImage(Base64.getEncoder().encodeToString(this.image))
	.build();

TitanEmbeddingResponse response = this.titanEmbedApi.embedding(this.request);
```
