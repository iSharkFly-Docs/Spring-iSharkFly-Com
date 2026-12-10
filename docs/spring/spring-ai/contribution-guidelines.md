# 贡献指南 {#contribution-guidelines}

## 代码格式化和 Javadoc {#code-formatting-and-javadoc}

在提交 PR 之前，请运行以下命令以确保正确的格式化和 Javadoc 处理

```
./mvnw spring-javaformat:apply javadoc:javadoc -Pjavadoc
```

`-Pjavadoc` 是一个启用 Javadoc 处理的配置文件，以避免开发时的长时间构建。

## 贡献新的 AI 模型实现 {#contributing-a-new-ai-model-implementation}

本节概述了贡献新 AI 模型实现的步骤。
AI 模型差异很大，具有多样化的输入和输出——从将文本输入转换为文本输出的 Chat 模型，到从文本描述生成图像的文本生成图像模型。
复杂的模型甚至可能处理多种类型的输入和输出，例如将文本、图像和视频组合以产生混合媒体输出。

要贡献新模型，请遵循以下步骤：

1. **创建低级客户端 API 类**：如果没有现有的 Java 客户端适合该 AI 模型，
   您需要开发一个低级客户端 API 类。这通常涉及使用 Spring Framework 的 `RestClient` 类，类似于 `MistralAiApi` 类。
2. **创建模型实现**
   确保您的客户端符合[通用模型 API](https://docs.spring.io/spring-ai/reference/api/generic-model.html)。
   如果您的模型的输入和输出受支持，请使用现有的请求和响应类。
   如果不支持，请为通用模型 API 创建新类并建立新的 Java 包。
   记录个人身份信息（PII）时，使用 [`PII_MARKER`](https://github.com/spring-projects/spring-ai/tree/main/spring-ai-core/src/main/java/org/springframework/ai/util/LoggingMarkers.java) Slf4j 标记进行标记。
3. **实现自动配置和 Spring Boot Starter**：这一步涉及创建必要的自动配置和 Spring Boot Starter，以便在 Spring Boot 应用程序中轻松实例化新模型。
4. **编写测试**：所有新类都应附带全面的测试。
   现有测试可以作为构建和实现测试的有用参考。
5. **记录您的贡献**：确保您的文档遵循现有格式，
   有关建议的结构和格式的示例，请参阅 [Open AI Chat 文档](https://docs.spring.io/spring-ai/reference/api/chat/openai-chat.html)。

通过遵循这些指南，我们可以在遵循通用实现和文档模式的同时，大大扩展框架支持的模型范围。
