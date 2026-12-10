# Spring AI API

## Introduction {#introduction}

The Spring AI API covers a wide range of functionalities.
Each major feature is detailed in its own dedicated section.
To provide an overview, the following key functionalities are available:

### AI Model API {#ai-model-api}

Portable `Model API` across AI providers for `Chat`, `Text to Image`, `Audio Transcription`, `Text to Speech`, and `Embedding` models.
Both `synchronous` and `stream` API options are supported.
Dropping down to access model specific features is also supported.

![Model hierarchy](/spring/spring-ai/images/model-hierarchy.jpg)

With support for AI Models from OpenAI, Microsoft, Amazon, Google, Amazon Bedrock and more.

![spring ai chat completions clients](/spring/spring-ai/images/spring-ai-chat-completions-clients.jpg)

### Vector Store API {#vector-store-api}

Portable `Vector Store API` across multiple providers, including a novel `SQL-like metadata filter API` that is also portable. Support for many vector databases is available.

### Tool Calling API {#tool-calling-api}

Spring AI makes it easy to have the AI model invoke your services as `@Tool`-annotated methods or POJO `java.util.Function` objects.

![The main sequence of actions for tool calling](/spring/spring-ai/images/tools/tool-calling-01.jpg)

Check the Spring AI [Tool Calling](/spring/spring-ai/api/tools) documentation.

### ChatClient API {#chatclient-api}

The [ChatClient API](/spring/spring-ai/api/chatclient) offers a fluent API for communicating with an AI Model, idiomatic to Spring developers and similar to `WebClient` or `RestClient`.

### Advisors API {#advisors-api}

The [Advisors API](/spring/spring-ai/api/advisors) encapsulates recurring Generative AI patterns, transforms data sent to and from Language Models (LLMs), and provides portability across various models and use cases (e.g., memory, tool-calling, RAG).

### MCP (Model Context Protocol) {#mcp-model-context-protocol}

[MCP (Model Context Protocol)](/spring/spring-ai/api/mcp/mcp-overview) - Seamless integration for building AI applications that consume MCP servers or expose Spring-based services to the AI ecosystem.

### Auto Configuration {#auto-configuration}

Spring Boot Auto Configuration and Starters for AI Models and Vector Stores.

### ETL Data Engineering {#etl-data-engineering}

ETL framework for Data Engineering.  This provides the basis of loading data into a vector database, helping implement the Retrieval Augmented Generation pattern that enables you to bring your data to the AI model to incorporate into its response.

![etl pipeline](/spring/spring-ai/images/etl-pipeline.jpg)

## Feedback and Contributions {#feedback-and-contributions}

The project’s [GitHub discussions](https://github.com/spring-projects/spring-ai/discussions) is a great place to send feedback.
