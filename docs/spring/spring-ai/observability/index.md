# Observability 可观测性 {#introduction}

Spring AI 基于 Spring 生态系统中的可观测性功能构建，为 AI 相关操作提供洞察。它为其核心组件提供指标和追踪功能：`ChatClient`（包括 `Advisor`）、`ChatModel`、`EmbeddingModel`、`ImageModel` 和 `VectorStore`。

请参阅 [Spring Boot Metrics](https://docs.spring.io/spring-boot/reference/actuator/metrics.html) 和
[Spring Boot Tracing](https://docs.spring.io/spring-boot/reference/actuator/tracing.html) 文档以在您的应用程序中启用指标和追踪支持。

::: info 注意
低基数键将添加到指标和追踪中，而高基数键仅添加到追踪中。
:::

## Chat Client {#chat-client}

当调用 ChatClient 的 `call()` 或 `stream()` 操作时，会记录 `spring.ai.chat.client` 观测数据。
它们测量执行调用所花费的时间并传播相关的追踪信息。

**低基数键**

| 名称 | 描述 |
| --- | --- |
| `gen_ai.operation.name` | 始终为 `framework`。 |
| `gen_ai.system` | 始终为 `spring_ai`。 |
| `spring.ai.chat.client.stream` | Chat 模型响应是否为流 - `true 或 false` |
| `spring.ai.kind` | Spring AI 中的框架 API 类型：`chat_client`。 |

**高基数键**

|   |   |
| --- | --- |
| 名称 | 描述 |
| `spring.ai.chat.client.advisors` | 配置的 chat client advisor 列表。 |
| `spring.ai.chat.client.conversation.id` | 使用 chat memory 时的对话标识符。 |
| `spring.ai.chat.client.tool.names` | 传递给 chat client 的工具名称。 |

### Prompt 和 Completion 数据 {#prompt-and-completion-data}

`ChatClient` 的 prompt 和 completion 数据通常较大，可能包含敏感信息。
因此，默认情况下不导出。

Spring AI 支持记录 prompt 和 completion 数据以帮助调试和故障排除。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.chat.client.observations.log-prompt` | 是否记录 chat client prompt 内容。 | `false` |
| `spring.ai.chat.client.observations.log-completion` | 是否记录 chat client completion 内容。 | `false` |

::: warning 警告
如果您启用 chat client prompt 和 completion 数据的日志记录，存在暴露敏感或私人信息的风险。请小心！
:::

### Chat Client Advisors {#chat-client-advisors}

当执行 advisor 时，会记录 `spring.ai.advisor` 观测数据。
它们测量在 advisor 中花费的时间（包括在内部 advisor 中花费的时间）并传播相关的追踪信息。

**低基数键**

| 名称 | 描述 |
| --- | --- |
| `gen_ai.operation.name` | 始终为 `framework`。 |
| `gen_ai.system` | 始终为 `spring_ai`。 |
| `spring.ai.advisor.name` | Advisor 名称。 |
| `spring.ai.kind` | Spring AI 中的框架 API 类型：`advisor`。 |

**高基数键**

| 名称 | 描述 |
| --- | --- |
| `spring.ai.advisor.order` | Advisor 在 advisor 链中的顺序。 |

## Chat Model {#chat-model}

::: info 注意
OpenAI 和 Anthropic chat 模型**都**发出 HTTP 层观测数据（chat-model 层 + HTTP 层），但 OpenAI 流式调用有一个限制。
HTTP 层观测携带 HTTP 方法、URI、状态码，并在线上向下游服务（AI 网关、代理、OpenAI 兼容的推理服务器）传播 `traceparent`。

对于同步调用和 Anthropic 流式调用，`okhttp.requests` span 正确嵌套在 `gen_ai.client.operation` span 下。
对于 OpenAI 流式调用，HTTP span 被记录但**不**作为 chat-model span 的子级 — SDK 的异步流式路径在调用 Spring AI 的 HTTP 客户端之前跳转到 `ForkJoinPool.commonPool()`，在该边界丢弃调用线程的观测上下文。

有关详细信息，请参阅 [OpenAI chat 文档](/spring/spring-ai/api/chat/openai-chat#_observability) 和 [Anthropic chat 文档](/spring/spring-ai/api/chat/anthropic-chat#_observability)。
:::

调用 ChatModel 的 `call` 或 `stream` 方法时，会记录 `gen_ai.client.operation` 观测数据。
它们测量方法完成所花费的时间并传播相关的追踪信息。

::: warning 重要
`gen_ai.client.token.usage` 指标测量单个模型调用使用的输入和输出 token 数量。
:::

**低基数键**

| 名称 | 描述 |
| --- | --- |
| `gen_ai.operation.name` | 正在执行的操作名称。 |
| `gen_ai.system` | 由客户端检测识别的模型提供商。 |
| `gen_ai.request.model` | 请求发送到的模型名称。 |
| `gen_ai.response.model` | 生成响应的模型名称。 |

**高基数键**

| 名称 | 描述 |
| --- | --- |
| `gen_ai.request.frequency_penalty` | 模型请求的频率惩罚设置。 |
| `gen_ai.request.max_tokens` | 模型为请求生成的最大 token 数。 |
| `gen_ai.request.presence_penalty` | 模型请求的存在惩罚设置。 |
| `gen_ai.request.stop_sequences` | 模型用于停止生成更多 token 的序列列表。 |
| `gen_ai.request.stream` | 请求是否以流式模式发出。仅在 `true` 时存在。 |
| `gen_ai.request.temperature` | 模型请求的 temperature 设置。 |
| `gen_ai.request.top_k` | 模型请求的 top_k 采样设置。 |
| `gen_ai.request.top_p` | 模型请求的 top_p 采样设置。 |
| `gen_ai.response.finish_reasons` | 模型停止生成 token 的原因，对应于收到的每个生成。 |
| `gen_ai.response.id` | AI 响应的唯一标识符。 |
| `gen_ai.usage.cache_creation.input_tokens` | 写入提供商托管缓存的输入 token 数量。 |
| `gen_ai.usage.cache_read.input_tokens` | 从提供商托管缓存提供的输入 token 数量。 |
| `gen_ai.usage.input_tokens` | 模型输入（prompt）中使用的 token 数量。 |
| `gen_ai.usage.output_tokens` | 模型输出（completion）中使用的 token 数量。 |
| `gen_ai.usage.total_tokens` | 模型交换中使用的总 token 数量。 |
| `spring.ai.model.request.tool.names` | 请求中提供给模型的工具定义列表。 |

::: info 注意
对于测量用户 token，上表列出了观测追踪中存在的值。
使用 `ChatModel` 提供的指标名称 `gen_ai.client.token.usage`。
:::

### Chat Prompt 和 Completion 数据 {#chat-prompt-and-completion-data}

Chat prompt 和 completion 数据通常较大，可能包含敏感信息。
因此，默认情况下不导出。

Spring AI 支持记录 chat prompt 和 completion 数据，对故障排除场景很有用。当追踪可用时，日志将包含追踪信息以便更好地关联。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.chat.observations.log-prompt` | 记录 prompt 内容。`true` 或 `false` | `false` |
| `spring.ai.chat.observations.log-completion` | 记录 completion 内容。`true` 或 `false` | `false` |
| `spring.ai.chat.observations.include-error-logging` | 在观测中包含错误日志记录。`true` 或 `false` | `false` |

::: warning 警告
如果您启用 chat prompt 和 completion 数据的日志记录，存在暴露敏感或私人信息的风险。请小心！
:::

## Tool Calling 工具调用 {#tool-calling}

在 chat 模型交互上下文中执行工具调用时，会记录 `spring.ai.tool` 观测数据。它们测量工具调用完成所花费的时间并传播相关的追踪信息。

**低基数键**

| 名称 | 描述 |
| --- | --- |
| `gen_ai.operation.name` | 正在执行的操作名称。始终为 `execute_tool`。 |
| `gen_ai.system` | 负责操作的提供商。始终为 `spring_ai`。 |
| `spring.ai.kind` | Spring AI 执行的操作类型。始终为 `tool_call`。 |
| `spring.ai.tool.definition.name` | 工具名称。 |
| `spring.ai.tool.type` | 工具类型。默认为 `function`。 |

**高基数键**

|   |   |
| --- | --- |
| 名称 | 描述 |
| `spring.ai.tool.definition.description` | 工具描述。 |
| `spring.ai.tool.definition.schema` | 用于调用工具的参数模式。 |
| `spring.ai.tool.call.id` | 工具调用的 ID，由 chat 模型识别。 |
| `spring.ai.tool.call.arguments` | 工具调用的输入参数。（仅在启用时） |
| `spring.ai.tool.call.result` | 工具调用执行的结果。（仅在启用时） |

### 工具调用参数和结果数据 {#tool-call-arguments-and-result-data}

工具调用的输入参数和结果默认不导出，因为它们可能是敏感的。

Spring AI 支持将工具调用参数和结果数据作为 span 属性导出。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.tools.observations.include-content` | 在观测中包含工具调用内容。`true` 或 `false` | `false` |

::: warning 警告
如果您启用在观测中包含工具调用参数和结果，存在暴露敏感或私人信息的风险。请小心！
:::

## EmbeddingModel {#embeddingmodel}

::: info 注意
可观测性功能目前仅支持以下 AI 模型提供商的 `EmbeddingModel` 实现：Mistral AI、Ollama 和 OpenAI。
更多 AI 模型提供商将在未来版本中支持。
:::

在 embedding 模型方法调用时会记录 `gen_ai.client.operation` 观测数据。
它们测量方法完成所花费的时间并传播相关的追踪信息。

::: warning 重要
`gen_ai.client.token.usage` 指标测量单个模型调用使用的输入和输出 token 数量。
:::

**低基数键**

| 名称 | 描述 |
| --- | --- |
| `gen_ai.operation.name` | 正在执行的操作名称。 |
| `gen_ai.system` | 由客户端检测识别的模型提供商。 |
| `gen_ai.request.model` | 请求发送到的模型名称。 |
| `gen_ai.response.model` | 生成响应的模型名称。 |

**高基数键**

| 名称 | 描述 |
| --- | --- |
| `gen_ai.request.embedding.dimensions` | 结果输出 embedding 的维度数。 |
| `gen_ai.usage.input_tokens` | 模型输入中使用的 token 数量。 |
| `gen_ai.usage.total_tokens` | 模型交换中使用的总 token 数量。 |

::: info 注意
对于测量用户 token，上表列出了观测追踪中存在的值。
使用 `EmbeddingModel` 提供的指标名称 `gen_ai.client.token.usage`。
:::

## Image Model 图像模型 {#image-model}

::: info 注意
可观测性功能目前仅支持以下 AI 模型提供商的 `ImageModel` 实现：OpenAI、Stability AI。
更多 AI 模型提供商将在未来版本中支持。
:::

在 image 模型方法调用时会记录 `gen_ai.client.operation` 观测数据。
它们测量方法完成所花费的时间并传播相关的追踪信息。

::: warning 重要
`gen_ai.client.token.usage` 指标测量单个模型调用使用的输入和输出 token 数量。
:::

**低基数键**

| 名称 | 描述 |
| --- | --- |
| `gen_ai.operation.name` | 正在执行的操作名称。 |
| `gen_ai.system` | 由客户端检测识别的模型提供商。 |
| `gen_ai.request.model` | 请求发送到的模型名称。 |

**高基数键**

| 名称 | 描述 |
| --- | --- |
| `gen_ai.request.image.response_format` | 生成图像返回的格式。 |
| `gen_ai.request.image.size` | 要生成的图像大小（例如 `1024x1024`）。 |
| `gen_ai.request.image.style` | 要生成的图像风格。 |
| `gen_ai.usage.input_tokens` | 模型输入中使用的 token 数量。 |
| `gen_ai.usage.output_tokens` | 模型输出中使用的 token 数量。 |
| `gen_ai.usage.total_tokens` | 模型交换中使用的总 token 数量。 |

### Image Prompt 数据 {#image-prompt-data}

Image prompt 数据通常较大，可能包含敏感信息。
因此，默认情况下不导出。

Spring AI 支持记录 image prompt 数据，对故障排除场景很有用。当追踪可用时，日志将包含追踪信息以便更好地关联。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.image.observations.log-prompt` | 记录 image prompt 内容。`true` 或 `false` | `false` |

::: warning 警告
如果您启用 image prompt 数据的日志记录，存在暴露敏感或私人信息的风险。请小心！
:::

## Text-to-Speech 文本转语音模型 {#text-to-speech-model}

::: info 注意
可观测性功能目前仅支持以下 AI 模型提供商的 `TextToSpeechModel` 实现：OpenAI、ElevenLabs、Google GenAI。
:::

在 text-to-speech 模型方法调用时会记录 `gen_ai.client.operation` 观测数据，`call` 和 `stream` 都一样（流式调用是一个观测，从订阅到流结束）。
它们测量方法完成所花费的时间并传播相关的追踪信息。

::: warning 重要
`gen_ai.client.token.usage` 指标测量单个模型调用使用的输入和输出 token 数量。
:::

**低基数键**

| 名称 | 描述 |
| --- | --- |
| `gen_ai.operation.name` | 正在执行的操作名称：`text_to_speech`。 |
| `gen_ai.system` | 由客户端检测识别的模型提供商。 |
| `gen_ai.request.model` | 请求发送到的模型名称。 |

**高基数键**

| 名称 | 描述 |
| --- | --- |
| `gen_ai.request.audio.voice` | 用于合成语音的声音。 |
| `gen_ai.request.audio.response_format` | 合成音频返回的格式。 |
| `gen_ai.request.audio.speed` | 合成语音的速度。 |
| `gen_ai.request.stream` | 请求是否以流式模式发出。仅在 `true` 时存在。 |

### Text-to-Speech 文本数据 {#text-to-speech-text-data}

提供给模型的文本可能包含敏感信息，因此默认不导出。
返回的音频永远不会导出。

Spring AI 支持记录文本，对故障排除场景很有用。
当追踪可用时，日志将包含追踪信息以便更好地关联。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.audio.speech.observations.log-text` | 记录提供给 text-to-speech 模型的文本。`true` 或 `false` | `false` |

::: warning 警告
如果您启用 text-to-speech 文本的日志记录，存在暴露敏感或私人信息的风险。请小心！
:::

## Transcription 转录模型 {#transcription-model}

::: info 注意
可观测性功能目前仅支持以下 AI 模型提供商的 `TranscriptionModel` 实现：OpenAI、Google GenAI。
:::

在 transcription 模型方法调用时会记录 `gen_ai.client.operation` 观测数据，`call` 和 `stream` 都一样。
它们测量方法完成所花费的时间并传播相关的追踪信息。

::: warning 重要
`gen_ai.client.token.usage` 指标测量单个模型调用使用的输入和输出 token 数量。
:::

**低基数键**

| 名称 | 描述 |
| --- | --- |
| `gen_ai.operation.name` | 正在执行的操作名称：`transcription`。 |
| `gen_ai.system` | 由客户端检测识别的模型提供商。 |
| `gen_ai.request.model` | 请求发送到的模型名称。 |

**高基数键**

| 名称 | 描述 |
| --- | --- |
| `gen_ai.request.stream` | 请求是否以流式模式发出。仅在 `true` 时存在。 |

提供给模型的音频从不被描述（其名称将是调用者机器上的路径），也从不被观测处理程序读取，因为它可能是模型只消费一次的流。

### Transcript 转录数据 {#transcript-data}

转录模型返回的转录通常是个人数据，因此默认不导出。

Spring AI 支持记录转录，对故障排除场景很有用。
当追踪可用时，日志将包含追踪信息以便更好地关联。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.audio.transcription.observations.log-transcript` | 记录转录模型返回的转录。`true` 或 `false` | `false` |

::: warning 警告
如果您启用转录的日志记录，存在暴露敏感或私人信息的风险。请小心！
:::

## Decision Model 决策模型 {#decision-model}

在 decision 模型方法调用时会记录 `gen_ai.client.operation` 观测数据，操作名称为 `decision`。
它们测量方法完成所花费的时间并传播相关的追踪信息。
包含多个问题的请求是一个操作：其持续时间和 token 使用量记录一次。
决策请求不携带生成参数，因此不记录任何参数。

**低基数键**

| 名称 | 描述 |
| --- | --- |
| `gen_ai.operation.name` | 正在执行的操作名称，始终为 `decision`。 |
| `gen_ai.system` | 由客户端检测识别的模型提供商。 |
| `gen_ai.request.model` | 请求发送到的模型名称。 |
| `gen_ai.response.model` | 生成响应的模型名称。 |

**高基数键**

| 名称 | 描述 |
| --- | --- |
| `gen_ai.response.id` | AI 响应的唯一标识符，当提供商报告时。 |
| `gen_ai.usage.input_tokens` | 模型输入中使用的 token 数量。 |
| `gen_ai.usage.output_tokens` | 模型输出中使用的 token 数量。 |
| `gen_ai.usage.total_tokens` | 模型交换中使用的总 token 数量。 |

## Vector Store 向量存储 {#vector-stores}

Spring AI 中的所有 vector store 实现都经过检测，通过 Micrometer 提供指标和分布式追踪数据。

与 Vector Store 交互时会记录 `db.vector.client.operation` 观测数据。
它们测量 `query`、`add`、`upsert` 和 `delete` 操作所花费的时间并传播相关的追踪信息。

**低基数键**

| 名称 | 描述 |
| --- | --- |
| `db.operation.name` | 正在执行的操作或命令的名称。`add`、`upsert`、`delete` 或 `query` 之一。 |
| `db.system` | 由客户端检测识别的数据库管理系统（DBMS）产品。`pg_vector`、`azure`、`cassandra`、`chroma`、`elasticsearch`、`milvus`、`neo4j`、`opensearch`、`qdrant`、`redis`、`typesense`、`weaviate`、`pinecone`、`oracle`、`mongodb`、`gemfire`、`simple` 之一。 |
| `spring.ai.kind` | Spring AI 中的框架 API 类型：`vector_store`。 |

**高基数键**

| 名称 | 描述 |
| --- | --- |
| `db.collection.name` | 数据库中集合（表、容器）的名称。 |
| `db.namespace` | 数据库的名称，在服务器地址和端口内完全限定。 |
| `db.search.similarity_metric` | 相似性搜索中使用的指标。 |
| `db.vector.dimension_count` | 向量的维度。 |
| `db.vector.field_name` | 向量的名称字段（例如字段名）。 |
| `db.vector.query.content` | 正在执行的搜索查询的内容。 |
| `db.vector.query.filter` | 搜索查询中使用的元数据过滤器。 |
| `db.vector.query.response.documents` | 相似性搜索查询返回的文档。可选。 |
| `db.vector.query.similarity_threshold` | 接受所有搜索分数的相似性阈值。阈值值为 0.0 表示接受任何相似性或禁用相似性阈值过滤。阈值值为 1.0 表示需要完全匹配。 |
| `db.vector.query.top_k` | 查询返回的 top-k 个最相似向量。 |

### 响应数据 {#response-data}

向量搜索响应数据通常较大，可能包含敏感信息。
因此，默认情况下不导出。

Spring AI 支持记录向量搜索响应数据，对故障排除场景很有用。当追踪可用时，日志将包含追踪信息以便更好地关联。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.vectorstore.observations.log-query-response` | 记录 vector store 查询响应内容。`true` 或 `false` | `false` |

::: warning 警告
如果您启用向量搜索响应数据的日志记录，存在暴露敏感或私人信息的风险。请小心！
:::

## 更多指标参考 {#more-metrics-reference}

本节记录 Spring AI 组件发出的指标在 Prometheus 中的显示方式。

### 指标命名约定 {#metric-naming-conventions}

Spring AI 使用 Micrometer。基本指标名称使用点（例如 `gen_ai.client.operation`），Prometheus 使用下划线和标准后缀导出：

- **计时器** → `<base>_seconds_count`、`<base>_seconds_sum`、`<base>_seconds_max` 和（如果支持）`<base>_active_count`
- **计数器** → `<base>_total`（单调）

::: info 注意
以下显示基本指标名称如何扩展为 Prometheus 时间序列。

| 基本指标名称 | 导出的时间序列 |
| --- | --- |
| `gen_ai.client.operation` | `gen_ai_client_operation_seconds_count`<br> `gen_ai_client_operation_seconds_sum`<br> `gen_ai_client_operation_seconds_max`<br> `gen_ai_client_operation_active_count` |
| `db.vector.client.operation` | `db_vector_client_operation_seconds_count`<br> `db_vector_client_operation_seconds_sum`<br> `db_vector_client_operation_seconds_max`<br> `db_vector_client_operation_active_count` |
:::

#### 参考资料 {#references}

- OpenTelemetry — [生成式 AI 语义约定（概述）](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- Micrometer — [命名计量器](https://docs.micrometer.io/micrometer/reference/concepts/naming.html)

### Chat Client 指标 {#chat-client-metrics}

| 指标名称 | 类型 | 单位 | 描述 |
| --- | --- | --- | --- |
| `gen_ai_chat_client_operation_seconds_sum` | 计时器 | 秒 | ChatClient 操作（call/stream）花费的总时间 |
| `gen_ai_chat_client_operation_seconds_count` | 计数器 | 计数 | 完成的 ChatClient 操作数量 |
| `gen_ai_chat_client_operation_seconds_max` | 仪表 | 秒 | ChatClient 操作观察到的最大持续时间 |
| `gen_ai_chat_client_operation_active_count` | 仪表 | 计数 | 当前正在进行的 ChatClient 操作数量 |

**活动与完成**：`**_active_count` 显示正在进行的调用；`_seconds_**` 系列仅反映已完成的调用。

### Chat Model 指标（模型提供商执行） {#chat-model-metrics-model-provider-execution}

| 指标名称 | 类型 | 单位 | 描述 |
| --- | --- | --- | --- |
| `gen_ai_client_operation_seconds_sum` | 计时器 | 秒 | 执行 chat model 操作的总时间 |
| `gen_ai_client_operation_seconds_count` | 计数器 | 计数 | 完成的 chat model 操作数量 |
| `gen_ai_client_operation_seconds_max` | 仪表 | 秒 | chat model 操作观察到的最大持续时间 |
| `gen_ai_client_operation_active_count` | 仪表 | 计数 | 当前正在进行的 chat model 操作数量 |

#### Token 使用量 {#token-usage}

| 指标名称 | 类型 | 单位 | 描述 |
| --- | --- | --- | --- |
| `gen_ai_client_token_usage_total` | 计数器 | tokens | 消耗的总 token，按 token 类型标记 |

#### 标签 {#labels}

| 标签 | 含义 |
| --- | --- |
| `gen_ai_token_type=input` | 发送到模型的 prompt token |
| `gen_ai_token_type=output` | 模型返回的 completion token |
| `gen_ai_token_type=total` | 输入 + 输出 |

### Vector Store 指标 {#vector-store-metrics}

| 指标名称 | 类型 | 单位 | 描述 |
| --- | --- | --- | --- |
| `db_vector_client_operation_seconds_sum` | 计时器 | 秒 | vector store 操作（add/upsert/delete/query）花费的总时间 |
| `db_vector_client_operation_seconds_count` | 计数器 | 计数 | 完成的 vector store 操作数量 |
| `db_vector_client_operation_seconds_max` | 仪表 | 秒 | vector store 操作观察到的最大持续时间 |
| `db_vector_client_operation_active_count` | 仪表 | 计数 | 当前正在进行的 vector store 操作数量 |

#### 标签 {#labels-2}

| 标签 | 含义 |
| --- | --- |
| `db_operation_name` | 操作类型（`add`、`upsert`、`delete`、`query`） |
| `db_system` | Vector DB/提供商（`redis`、`chroma`、`pgvector` 等） |
| `spring_ai_kind` | `vector_store` |

### 理解活动与完成 {#understanding-active-vs-completed}

- **活动（`*_active_count`）** — 正在进行的操作的即时仪表（并发/负载）。
- **完成（`*_seconds_sum|count|max`）** — 已完成操作的统计信息：
- `_seconds_sum / _seconds_count` → 平均延迟
- `_seconds_max` → 自上次抓取以来的高水位线（取决于注册表行为）
