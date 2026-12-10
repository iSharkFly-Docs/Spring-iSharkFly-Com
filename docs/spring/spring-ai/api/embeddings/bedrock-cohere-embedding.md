# Cohere Embeddings

提供 Bedrock Cohere Embedding 模型。
将生成式 AI 能力集成到关键应用程序和工作流程中，以改善业务成果。

[AWS Bedrock Cohere 模型页面](https://aws.amazon.com/bedrock/cohere-command-embed/) 和 [Amazon Bedrock 用户指南](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html) 包含有关如何使用 AWS 托管模型的详细信息。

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

### 启用 Cohere Embedding 支持 {#enable-cohere-embedding-support}

默认情况下，Cohere embedding 模型是禁用的。
要启用它，请在应用程序配置中将 `spring.ai.model.embedding` 属性设置为 `bedrock-cohere`：

```properties
spring.ai.model.embedding=bedrock-cohere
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
export AI_MODEL_EMBEDDING=bedrock-cohere
```

您也可以在启动应用程序时使用 Java 系统属性设置此属性：

```shell
java -Dspring.ai.model.embedding=bedrock-cohere -jar your-application.jar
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

要启用，spring.ai.model.embedding=bedrock-cohere（默认启用）

要禁用，spring.ai.model.embedding=none（或任何与 bedrock-cohere 不匹配的值）

此更改是为了允许配置多个模型。
:::

前缀 `spring.ai.bedrock.cohere.embedding`（在 `BedrockCohereEmbeddingProperties` 中定义）是配置 Cohere embedding 模型实现的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.model.embedding | 启用或禁用 Cohere 支持 | bedrock-cohere |
| spring.ai.bedrock.cohere.embedding.enabled（已移除且不再有效） | 启用或禁用 Cohere 支持 | false |
| spring.ai.bedrock.cohere.embedding.model | 使用的模型 ID。请参阅 [CohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/056b95a00efa5b014a1f488329fbd07a46c02378/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java#L150) 了解支持的模型。 | cohere.embed-multilingual-v3 |
| spring.ai.bedrock.cohere.embedding.input-type | 添加特殊 Token 以区分每种类型。您不应混合不同类型，除非是在搜索和检索时混合类型。在这种情况下，使用 search_document 类型嵌入您的语料库，使用 search_query 类型嵌入查询。 | SEARCH_DOCUMENT |
| spring.ai.bedrock.cohere.embedding.truncate | 指定 API 如何处理超过最大 Token 长度的输入。如果指定 LEFT 或 RIGHT，模型会丢弃输入直到剩余输入正好等于模型的最大输入 Token 长度。 | NONE |

::: info 注意
通过 Amazon Bedrock 访问 Cohere 时，截断功能不可用。这是 Amazon Bedrock 的问题。Spring AI 类 `BedrockCohereEmbeddingModel` 将截断到 2048 字符长度，这是模型支持的最大长度。
:::

请参阅 [CohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/056b95a00efa5b014a1f488329fbd07a46c02378/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java#L150) 了解其他模型 ID。
支持的值为：`cohere.embed-multilingual-v3` 和 `cohere.embed-english-v3`。
模型 ID 值也可以在 [AWS Bedrock 基础模型 ID 文档](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html) 中找到。

::: tip 提示
所有以 `spring.ai.bedrock.cohere.embedding` 为前缀的属性都可以在运行时通过向 `EmbeddingRequest` 调用添加请求特定的 [embedding-options](#embedding-options) 来覆盖。
:::

## 运行时选项 {#embedding-options}

[BedrockCohereEmbeddingOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingOptions.java) 提供模型配置，如 `input-type` 或 `truncate`。

在启动时，可以使用 `BedrockCohereEmbeddingModel(api, options)` 构造函数或 `spring.ai.bedrock.cohere.embedding.*` 属性配置默认选项。

在运行时，您可以通过向 `EmbeddingRequest` 调用添加新的请求特定选项来覆盖默认选项。
例如，为特定请求覆盖默认输入类型：

```java
EmbeddingResponse embeddingResponse = embeddingModel.call(
    new EmbeddingRequest(List.of("Hello World", "World is big and salvation is near"),
        BedrockCohereEmbeddingOptions.builder()
        .inputType(InputType.SEARCH_DOCUMENT)
        .build()));
```

## 示例控制器 {#sample-controller}

[创建](https://start.spring.io/) 一个新的 Spring Boot 项目并将 `spring-ai-starter-model-bedrock` 添加到您的 pom（或 gradle）依赖中。

在 `src/main/resources` 目录下添加一个 `application.properties` 文件，以启用和配置 Cohere Embedding 模型：

```
spring.ai.bedrock.aws.region=eu-central-1
spring.ai.bedrock.aws.access-key=${AWS_ACCESS_KEY_ID}
spring.ai.bedrock.aws.secret-key=${AWS_SECRET_ACCESS_KEY}

spring.ai.model.embedding=bedrock-cohere
spring.ai.bedrock.cohere.embedding.input-type=search-document
```

::: tip 提示
用您的 AWS 凭证替换 `regions`、`access-key` 和 `secret-key`。
:::

这将创建一个 `BedrockCohereEmbeddingModel` 实现，您可以将其注入到您的类中。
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

[BedrockCohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingModel.java) 实现了 `EmbeddingModel` 并使用 [low-level-api](#low-level-api) 连接到 Bedrock Cohere 服务。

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

接下来，创建一个 [BedrockCohereEmbeddingModel](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/BedrockCohereEmbeddingModel.java) 并使用它进行文本嵌入：

```java
var cohereEmbeddingApi =new CohereEmbeddingBedrockApi(
		CohereEmbeddingModel.COHERE_EMBED_MULTILINGUAL_V1.id(),
		EnvironmentVariableCredentialsProvider.create(), Region.US_EAST_1.id(), new JsonMapper());

var embeddingModel = new BedrockCohereEmbeddingModel(this.cohereEmbeddingApi);

EmbeddingResponse embeddingResponse = this.embeddingModel
	.embedForResponse(List.of("Hello World", "World is big and salvation is near"));
```

## 低级 CohereEmbeddingBedrockApi 客户端 {#low-level-api}

[CohereEmbeddingBedrockApi](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-bedrock/src/main/java/org/springframework/ai/bedrock/cohere/api/CohereEmbeddingBedrockApi.java) 是在 AWS Bedrock [Cohere Command 模型](https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-cohere-command.html) 之上的轻量级 Java 客户端。

以下类图说明了 CohereEmbeddingBedrockApi 接口和构建块：

![bedrock cohere embedding low level api](/spring/spring-ai/images/bedrock/bedrock-cohere-embedding-low-level-api.jpg)

CohereEmbeddingBedrockApi 支持 `cohere.embed-english-v3` 和 `cohere.embed-multilingual-v3` 模型用于单个和批量嵌入计算。

以下是如何以编程方式使用该 API 的简单代码片段：

```java
CohereEmbeddingBedrockApi api = new CohereEmbeddingBedrockApi(
		CohereEmbeddingModel.COHERE_EMBED_MULTILINGUAL_V1.id(),
		EnvironmentVariableCredentialsProvider.create(),
		Region.US_EAST_1.id(), new JsonMapper());

CohereEmbeddingRequest request = new CohereEmbeddingRequest(
		List.of("I like to eat apples", "I like to eat oranges"),
		CohereEmbeddingRequest.InputType.search_document,
		CohereEmbeddingRequest.Truncate.NONE);

CohereEmbeddingResponse response = this.api.embedding(this.request);
```
