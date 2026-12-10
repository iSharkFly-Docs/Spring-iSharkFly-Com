# 简介 {#introduction}

![Integration Problem](/spring/spring-ai/images/spring_ai_logo_with_text.svg)

`Spring AI` 项目旨在简化集成人工智能功能的应用程序开发，避免不必要的复杂性。

该项目从 LangChain 和 LlamaIndex 等著名 Python 项目中汲取灵感，但 Spring AI 并非这些项目的直接移植。
该项目的创立基于这样一个信念：下一波生成式 AI 应用不仅仅面向 Python 开发者，而是将在众多编程语言中普及。

::: info 注意
Spring AI 解决了 AI 集成的根本挑战：`将您的企业数据和 API 与 AI 模型连接起来`。
:::

![Interactive](/spring/spring-ai/images/spring-ai-integration-diagram-3.svg)

Spring AI 提供的抽象层作为开发 AI 应用程序的基础。
这些抽象具有多种实现，可以轻松更换组件而只需最少的代码改动。

Spring AI 提供以下功能：

- 跨 AI 提供商的可移植 API 支持，包括 Chat、文本生成图像和 Embedding 模型。同时支持同步和流式 API 选项。还可访问特定模型的功能。

- 支持所有主要的 [AI 模型提供商](/spring/spring-ai/api/)，如 Anthropic、OpenAI、Microsoft、Amazon、Google 和 Ollama。支持的模型类型包括：

  - [Chat 对话补全](/spring/spring-ai/api/chatmodel)
  - [Embedding 嵌入](/spring/spring-ai/api/embeddings)
  - [文本生成图像](/spring/spring-ai/api/imageclient)
  - [Audio Transcription 音频转录](/spring/spring-ai/api/audio/transcriptions)
  - [Text to Speech 文本转语音](/spring/spring-ai/api/audio/speech)
  - [Moderation 内容审核](/spring/spring-ai/api/moderation)

- [Structured Outputs 结构化输出](/spring/spring-ai/api/structured-output) - 将 AI 模型输出映射到 POJO。

- 支持所有主要的 [Vector Database 向量数据库提供商](/spring/spring-ai/api/vectordbs)，如 Apache Cassandra、Azure Vector Search、Chroma、Elasticsearch、GemFire、MariaDB、Milvus、MongoDB Atlas、Neo4j、OpenSearch、Oracle、PostgreSQL/PGVector、Pinecone、Qdrant、Redis、Typesense 和 Weaviate。

- 跨 Vector Store 提供商的可移植 API，包括新颖的类 SQL 元数据过滤 API。

- [Tools/Function Calling 工具/函数调用](/spring/spring-ai/api/tools) - 允许模型请求执行客户端工具和函数，从而根据需要访问必要的实时信息并采取行动。

- [Observability 可观测性](/spring/spring-ai/observability/) - 提供 AI 相关操作的洞察。

- 用于数据工程的文档摄取 [ETL 框架](/spring/spring-ai/api/etl-pipeline)。

- [AI 模型评估](/spring/spring-ai/api/testing) - 帮助评估生成内容并防止幻觉响应的工具。

- [MCP（Model Context Protocol 模型上下文协议）](/spring/spring-ai/api/mcp/mcp-overview) - 无缝集成，用于构建消费 MCP 服务器或将基于 Spring 的服务暴露给 AI 生态系统的 AI 应用程序。

- 用于 AI 模型和 Vector Store 的 Spring Boot 自动配置和 Starter。

- [ChatClient API](/spring/spring-ai/api/chatclient) - 与 AI Chat 模型通信的流式 API，习惯上类似于 WebClient 和 RestClient API。

- [Advisors API](/spring/spring-ai/api/advisors) - 封装重复的生成式 AI 模式，转换发送到大语言模型（LLM）和从 LLM 接收的数据，并提供跨各种模型和用例的可移植性。

- 支持 [Chat 对话记忆](/spring/spring-ai/api/chatclient#_chat_memory) 和 [RAG 检索增强生成](/spring/spring-ai/api/chatclient#_retrieval_augmented_generation)。

这些功能让您能够实现常见用例，例如"基于文档的问答"或"与文档对话"。

[概念部分](/spring/spring-ai/concepts)提供了 AI 概念及其在 Spring AI 中表示方式的高级概述。

[入门指南](/spring/spring-ai/getting-started)部分向您展示如何创建您的第一个 AI 应用程序。
后续部分深入研究每个组件和常见用例，采用以代码为中心的方法。
