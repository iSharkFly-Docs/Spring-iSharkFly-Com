# Spring AI API

## 简介 {#introduction}

Spring AI API 涵盖了广泛的功能。
每个主要功能都在其专门的章节中详细介绍。
为了提供概述，以下是可用的关键功能：

### AI Model API {#ai-model-api}

跨 AI 提供商的可移植 `Model API`，支持 `Chat`、`Text to Image`、`Audio Transcription`、`Text to Speech` 和 `Embedding` 模型。
同时支持 `synchronous` 和 `stream` API 选项。
还支持向下访问特定模型的功能。

![模型层次结构](/spring/spring-ai/images/model-hierarchy.jpg)

支持来自 OpenAI、Microsoft、Amazon、Google、Amazon Bedrock 等的 AI 模型。

![spring ai chat completions clients](/spring/spring-ai/images/spring-ai-chat-completions-clients.jpg)

### Vector Store API {#vector-store-api}

跨多个提供商的可移植 `Vector Store API`，包括新颖的 `SQL-like metadata filter API`，该 API 也是可移植的。支持许多向量数据库。

### Tool Calling API {#tool-calling-api}

Spring AI 使 AI 模型可以轻松调用您的服务，支持 `@Tool` 注解的方法或 POJO `java.util.Function` 对象。

![工具调用的主要动作序列](/spring/spring-ai/images/tools/tool-calling-01.jpg)

查看 Spring AI [Tool Calling](/spring/spring-ai/api/tools) 文档。

### ChatClient API {#chatclient-api}

[ChatClient API](/spring/spring-ai/api/chatclient) 提供了一个流式 API 用于与 AI 模型通信，对 Spring 开发者来说是惯用的，类似于 `WebClient` 或 `RestClient`。

### Advisors API {#advisors-api}

[Advisors API](/spring/spring-ai/api/advisors) 封装了重复出现的生成式 AI 模式，转换发送到大型语言模型（LLM）的数据和从其接收的数据，并提供跨各种模型和用例的可移植性（例如，memory、tool-calling、RAG）。

### MCP (Model Context Protocol) {#mcp-model-context-protocol}

[MCP (Model Context Protocol)](/spring/spring-ai/api/mcp/mcp-overview) - 无缝集成，用于构建消费 MCP 服务器或向 AI 生态系统公开基于 Spring 的服务的 AI 应用程序。

### 自动配置 {#auto-configuration}

用于 AI 模型和 Vector Store 的 Spring Boot 自动配置和 Starter。

### ETL 数据工程 {#etl-data-engineering}

用于数据工程的 ETL 框架。这为将数据加载到向量数据库提供了基础，帮助实现检索增强生成（RAG）模式，使您能够将数据带到 AI 模型以纳入其响应中。

![etl pipeline](/spring/spring-ai/images/etl-pipeline.jpg)

## 反馈与贡献 {#feedback-and-contributions}

项目的 [GitHub discussions](https://github.com/spring-projects/spring-ai/discussions) 是发送反馈的好地方。
