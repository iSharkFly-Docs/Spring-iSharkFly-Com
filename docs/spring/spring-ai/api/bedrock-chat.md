# Amazon Bedrock

::: info 注意
根据 Bedrock 的建议，Spring AI 已过渡到使用 Amazon Bedrock 的 Converse API 来实现 Spring AI 中的所有 Chat 对话实现。
[Bedrock Converse API](/spring/spring-ai/api/chat/bedrock-converse) 具有以下主要优势：

- 统一接口：编写一次代码，即可与任何支持的 Amazon Bedrock 模型一起使用
- 模型灵活性：无需更改代码即可在不同的对话模型之间无缝切换
- 扩展功能：通过专用结构支持特定模型的参数
- 工具支持：与函数调用和工具使用功能原生集成
- 多模态能力：内置支持视觉和其他多模态功能
- 面向未来：符合 Amazon Bedrock 推荐的最佳实践

Converse API 不支持嵌入操作，因此这些将保留在当前 API 中，现有 `InvokeModel API` 中的嵌入模型功能将被保留
:::

[Amazon Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html) 是一项托管服务，提供来自各种 AI 提供商的基础模型，可通过统一的 API 获取。

Spring AI 通过实现 Spring `EmbeddingModel` 接口来支持通过 Amazon Bedrock 提供的 [Embedding AI 模型](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)。

此外，Spring AI 为所有客户端提供 Spring 自动配置和 Boot Starter，使 Bedrock 模型的引导和配置变得简单。

## 入门 {#getting-started}

入门需要几个步骤：

- 将 Bedrock 的 Spring Boot starter 添加到您的项目。
- 获取 AWS 凭证：如果您还没有 AWS 账户和 AWS CLI 配置，这个视频指南可以帮助您配置：[AWS CLI & SDK Setup in Less Than 4 Minutes!](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb)。您应该能够获取您的访问密钥和安全密钥。
- 启用要使用的模型：前往 [Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home)，从左侧的 [Model Access](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess) 菜单配置对您要使用的模型的访问权限。

### 项目依赖 {#project-dependencies}

然后将 Spring Boot Starter 依赖项添加到项目的 Maven `pom.xml` 构建文件中：

```xml
<dependency>
 <artifactId>spring-ai-starter-model-bedrock</artifactId>
 <groupId>org.springframework.ai</groupId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip 提示
参考 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 章节将 Spring AI BOM 添加到您的构建文件中。
:::

### 连接到 AWS Bedrock {#connect-to-aws-bedrock}

使用 `BedrockAwsConnectionProperties` 配置 AWS 凭证和区域：

```shell
spring.ai.bedrock.aws.region=eu-north-1

spring.ai.bedrock.aws.access-key=YOUR_ACCESS_KEY
spring.ai.bedrock.aws.secret-key=YOUR_SECRET_KEY

spring.ai.bedrock.aws.profile.name=YOUR_PROFILE_NAME
spring.ai.bedrock.aws.profile.credentials-path=YOUR_CREDENTIALS_PATH
spring.ai.bedrock.aws.profile.configuration-path=YOUR_CONFIGURATION_PATH

spring.ai.bedrock.aws.timeout=10m
```

AWS 凭证按以下顺序解析：

1. Spring AI Bedrock `spring.ai.bedrock.aws.access-key` 和 `spring.ai.bedrock.aws.secret-key` 属性。
2. Spring AI Bedrock `spring.ai.bedrock.aws.profile.name`，如果未指定 `spring.ai.bedrock.aws.profile.credentials-path` 和 `spring.ai.bedrock.aws.profile.configuration-path`，Spring AI 使用标准 AWS 共享文件：`~/.aws/credentials` 用于凭证，`~/.aws/config` 用于配置。
3. Java 系统属性 - `aws.accessKeyId` 和 `aws.secretAccessKey`。
4. 环境变量 - `AWS_ACCESS_KEY_ID` 和 `AWS_SECRET_ACCESS_KEY`。
5. 来自系统属性或环境变量的 Web Identity Token 凭证。
6. 默认位置（`~/.aws/credentials`）的凭证配置文件，由所有 AWS SDK 和 AWS CLI 共享。
7. 如果设置了 `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI` 环境变量且安全管理器有权限访问该变量，则通过 Amazon EC2 容器服务交付的凭证。
8. 通过 Amazon EC2 元数据服务交付的实例配置文件凭证，或设置 `AWS_ACCESS_KEY_ID` 和 `AWS_SECRET_ACCESS_KEY` 环境变量。

AWS 区域按以下顺序解析：

1. Spring AI Bedrock `spring.ai.bedrock.aws.region` 属性。
2. Java 系统属性 - `aws.region`。
3. 环境变量 - `AWS_REGION`。
4. 默认位置（`~/.aws/credentials`）的凭证配置文件，由所有 AWS SDK 和 AWS CLI 共享。
5. 通过 Amazon EC2 元数据服务交付的实例配置文件区域。
6. 如果未定义区域，则默认为 `US_EAST_1`

除了标准的 Spring AI Bedrock 凭证和区域属性配置外，Spring AI 还支持自定义 `AwsCredentialsProvider` 和 `AwsRegionProvider` bean。

::: info 注意
例如，同时使用 Spring AI 和 [Spring Cloud for Amazon Web Services](https://spring.io/projects/spring-cloud-aws)。Spring AI 与 Spring Cloud for Amazon Web Services 凭证配置兼容。
:::

### 启用选定的 Bedrock 模型 {#enable-selected-bedrock-model}

::: info 注意
默认情况下，所有模型都被禁用。您必须使用 `spring.ai.model.embedding=<model-name>` 属性明确启用所选的 Bedrock 模型。
:::

以下是支持的 `<model-name>`：

|   |
| --- |
| Model |
| bedrock-cohere |
| bedrock-titan（尚不支持批处理） |

例如，要启用 Bedrock Cohere 嵌入模型，您需要设置 `spring.ai.model.embedding=bedrock-cohere`。

然后，您可以使用 `spring.ai.bedrock.<model>.embedding.*` 属性按提供的方式配置每个模型。

有关更多信息，请参阅下面每个支持模型的文档。

- [Spring AI Bedrock Cohere Embeddings](/spring/spring-ai/api/embeddings/bedrock-cohere-embedding)：`spring.ai.model.embedding=bedrock-cohere`
- [Spring AI Bedrock Titan Embeddings](/spring/spring-ai/api/embeddings/bedrock-titan-embedding)：`spring.ai.model.embedding=bedrock-titan`
