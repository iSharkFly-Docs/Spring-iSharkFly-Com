# Chat 模型比较

此表格比较了 Spring AI 支持的各种 Chat 模型，详细说明其功能：

- [多模态](/spring/spring-ai/api/multimodality)：模型可以处理的输入类型（例如文本、图像、音频、视频）。
- [工具/函数调用](/spring/spring-ai/api/tools)：模型是否支持函数调用或工具使用。
- 流式传输：模型是否提供流式响应。
- 重试：对重试机制的支持。
- [可观测性](/spring/spring-ai/observability/)：用于监控和调试的功能。
- [内置 JSON](/spring/spring-ai/api/structured-output/native#_provider_built_in_json_mode)：对 JSON 输出的原生支持。
- 本地部署：模型是否可以在本地运行。
- OpenAI API 兼容性：模型是否兼容 OpenAI 的 API。

| 提供商 | 多模态 | 工具/函数 | 流式传输 | 重试 | 可观测性 | 内置 JSON | 本地 | OpenAI API 兼容 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Anthropic Claude](/spring/spring-ai/api/chat/anthropic-chat) | 文本、PDF、图像 | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![否](/spring/spring-ai/images/no.svg) | ![否](/spring/spring-ai/images/no.svg) | ![否](/spring/spring-ai/images/no.svg) |
| [DeepSeek (OpenAI代理)](/spring/spring-ai/api/chat/deepseek-chat) | 文本 | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) |
| [Google GenAI](/spring/spring-ai/api/chat/google-genai-chat) | 文本、PDF、图像、音频、视频 | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![否](/spring/spring-ai/images/no.svg) | ![否](/spring/spring-ai/images/no.svg) |
| [Groq (OpenAI代理)](/spring/spring-ai/api/chat/groq-chat) | 文本、图像 | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![否](/spring/spring-ai/images/no.svg) | ![否](/spring/spring-ai/images/no.svg) | ![是](/spring/spring-ai/images/yes.svg) |
| [Mistral AI](/spring/spring-ai/api/chat/mistralai-chat) | 文本、图像、音频 | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![否](/spring/spring-ai/images/no.svg) | ![是](/spring/spring-ai/images/yes.svg) |
| [MiniMax (Anthropic代理)](/spring/spring-ai/api/chat/minimax-chat) | 文本、图像 | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![否](/spring/spring-ai/images/no.svg) | ![否](/spring/spring-ai/images/no.svg) | ![是](/spring/spring-ai/images/yes.svg) |
| [NVIDIA (OpenAI代理)](/spring/spring-ai/api/chat/nvidia-chat) | 文本、图像 | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![否](/spring/spring-ai/images/no.svg) | ![否](/spring/spring-ai/images/no.svg) | ![是](/spring/spring-ai/images/yes.svg) |
| [Ollama](/spring/spring-ai/api/chat/ollama-chat) | 文本、图像 | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) |
| [OpenAI](/spring/spring-ai/api/chat/openai-chat) | 输入：文本、图像、音频 输出：文本、音频 | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![否](/spring/spring-ai/images/no.svg) | ![是](/spring/spring-ai/images/yes.svg) |
| [OpenAI Responses API](/spring/spring-ai/api/chat/openai-responses-chat) | 输入：文本、图像、PDF 输出：文本、图像 | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![否](/spring/spring-ai/images/no.svg) | ![否](/spring/spring-ai/images/no.svg) |
| [Perplexity (OpenAI代理)](/spring/spring-ai/api/chat/perplexity-chat) | 文本 | ![否](/spring/spring-ai/images/no.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![否](/spring/spring-ai/images/no.svg) | ![否](/spring/spring-ai/images/no.svg) | ![是](/spring/spring-ai/images/yes.svg) |
| [Qxotic jinfer](/spring/spring-ai/api/chat/jinfer-chat) | 文本、图像、音频、视频（取决于模型） | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![否](/spring/spring-ai/images/no.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![否](/spring/spring-ai/images/no.svg) |
| [Amazon Bedrock Converse](/spring/spring-ai/api/chat/bedrock-converse) | 文本、图像、视频、文档（PDF、HTML、MD、DOCX 等） | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![是](/spring/spring-ai/images/yes.svg) | ![否](/spring/spring-ai/images/no.svg) | ![否](/spring/spring-ai/images/no.svg) | ![否](/spring/spring-ai/images/no.svg) |
