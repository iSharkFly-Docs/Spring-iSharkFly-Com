# Moderation 内容审核

## 简介 {#introduction}

Spring AI 支持 Mistral AI 推出的新 moderation 服务，由 Mistral Moderation 模型驱动。
它能够沿多个策略维度检测有害文本内容。
请点击此[链接](https://docs.mistral.ai/capabilities/guardrailing/)了解有关 Mistral AI moderation 模型的更多信息。

## 先决条件 {#prerequisites}

1. 创建 Mistral AI 账户并获取 API 密钥。您可以在 [Mistral AI 注册页面](https://auth.mistral.ai/ui/registration)注册，并在 [API 密钥页面](https://console.mistral.ai/api-keys/)生成 API 密钥。
2. 将 `spring-ai-mistral-ai` 依赖项添加到项目的构建文件。有关更多信息，请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分。

## 自动配置 {#auto-configuration}

::: info 注意
Spring AI 自动配置、starter 模块的构件名称有重大变化。
请参阅[升级说明](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)了解更多信息。
:::

Spring AI 为 Mistral AI Moderation 模型提供 Spring Boot 自动配置。
要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-mistral-ai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-mistral-ai'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件。
:::

## Moderation 属性 {#moderation-properties}

### 连接属性 {#connection-properties}

前缀 spring.ai.mistralai 用作让您连接到 Mistral AI 的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.mistralai.base-url | 要连接的 URL | <https://api.mistral.ai> |
| spring.ai.mistralai.api-key | API 密钥 | \- |

### 配置属性 {#configuration-properties}

::: info 注意
moderation 自动配置的启用和禁用现在通过前缀为 `spring.ai.model.moderation` 的顶级属性配置。

要启用，spring.ai.model.moderation=mistral（默认启用）

要禁用，spring.ai.model.moderation=none（或任何与 mistral 不匹配的值）

此更改是为了允许配置多个模型。
:::

前缀 spring.ai.mistralai.moderation 用作配置 Mistral AI moderation 模型的属性前缀。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| spring.ai.model.moderation | 启用 Moderation 模型 | mistral |
| spring.ai.mistralai.moderation.base-url | 要连接的 URL | <https://api.mistral.ai> |
| spring.ai.mistralai.moderation.api-key | API 密钥 | \- |
| spring.ai.mistralai.moderation.model | 用于 moderation 的模型 ID。 | mistral-moderation-latest |

::: info 注意
您可以覆盖通用的 `spring.ai.mistralai.base-url`、`spring.ai.mistralai.api-key` 属性。
如果设置了 `spring.ai.mistralai.moderation.base-url`、`spring.ai.mistralai.moderation.api-key` 属性，它们优先于通用属性。
当您想为不同的模型和不同的模型端点使用不同的 Mistral AI 账户时，这很有用。
:::

::: tip 提示
所有以 `spring.ai.mistralai.moderation` 为前缀的属性都可以在运行时覆盖。
:::

## 运行时选项 {#runtime-options}

MistralAiModerationOptions 类提供发出 moderation 请求时使用的选项。
启动时，使用 spring.ai.mistralai.moderation 指定的选项，但您可以在运行时覆盖这些选项。

例如：

```java
MistralAiModerationOptions moderationOptions = MistralAiModerationOptions.builder()
    .model("mistral-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = mistralAiModerationModel.call(this.moderationPrompt);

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
    System.out.println("Law: " + categories.isLaw());
    System.out.println("Financial: " + categories.isFinancial());
    System.out.println("PII: " + categories.isPii());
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
    System.out.println("Law: " + scores.getLaw());
    System.out.println("Financial: " + scores.getFinancial());
    System.out.println("PII: " + scores.getPii());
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

将 `spring-ai-mistral-ai` 依赖项添加到项目的 Maven `pom.xml` 文件：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mistral-ai</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-mistral-ai'
}
```

::: tip 提示
请参阅[依赖管理](/spring/spring-ai/getting-started#dependency-management)部分将 Spring AI BOM 添加到您的构建文件。
:::

接下来，创建 MistralAiModerationModel：

```java
MistralAiModerationApi mistralAiModerationApi = new MistralAiModerationApi(System.getenv("MISTRAL_AI_API_KEY"));

MistralAiModerationModel mistralAiModerationModel = new MistralAiModerationModel(this.mistralAiModerationApi);

MistralAiModerationOptions moderationOptions = MistralAiModerationOptions.builder()
    .model("mistral-moderation-latest")
    .build();

ModerationPrompt moderationPrompt = new ModerationPrompt("Text to be moderated", this.moderationOptions);
ModerationResponse response = this.mistralAiModerationModel.call(this.moderationPrompt);
```

## 示例代码 {#example-code}

`MistralAiModerationModelIT` 测试提供了一些关于如何使用库的一般示例。您可以参考此测试了解更详细的使用示例。
