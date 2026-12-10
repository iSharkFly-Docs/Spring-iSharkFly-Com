# 升级说明 {#upgrade-notes}

## 升级到 2.1.0 {#upgrading-to-2-1-0}

### Decision Models {#decision-models}

#### 新增: undefined API {#new-296-api}

新增的 `DecisionModel` API 位于 `org.springframework.ai.decision` 包中，用于从一组已知的结果中进行选择，例如是或否、多个类别中的一个或量表上的某个级别，并报告每个结果的可能性。
它遵循其他 Model API 的形式：输入 `DecisionPrompt`，输出 `DecisionResponse`，`DecisionOptions` 用于调整调用。
提供三种实现：

- `OpenAiDecisionModel`，由 OpenAI Decisions API 支持，通过 OpenAI starter 在 `spring.ai.openai.decision` 下自动配置。
  参见 [OpenAI Decision Models](/spring/spring-ai/api/decision/openai-decision)；
- `OllamaDecisionModel`，由 Ollama `/v1/systemone` 端点支持，通过 `spring-ai-systemone` 的 `SystemOneClient` 实现，通过 Ollama starter 在 `spring.ai.ollama.decision` 下自动配置，默认 Model 为 `d1-omni:600m`，`spring.ai.ollama.init.decision` 用于在启动时拉取决策模型。
  参见 [Ollama Decision Models](/spring/spring-ai/api/decision/ollama-decision)；
- `SystemOneDecisionModel`，专为 `/v1/systemone` 端点设计，使用 `spring-ai-systemone` 模块中的协议 `SystemOneClient`，可与 TypeSafe、Laya、llmman、Ollama 及其他兼容的推理服务一起使用，通过 `spring-ai-starter-model-systemone` starter 在 `spring.ai.systemone` 下自动配置。
  参见 [System One Decision Models](/spring/spring-ai/api/decision/systemone-decision)。

Decision Models 使用 `decision` 操作名称进行观测，新增的 `spring-ai-autoconfigure-model-decision-observation` 模块添加了 Token 使用量指标。
参见 [Decision Models](/spring/spring-ai/api/decision)。

### Message Parts {#message-parts}

#### 新增: undefined 和 undefined 上的有序 undefined 内容 {#new-ordered-297-content-on-298-and-299}

`AssistantMessage` 和 `UserMessage` 现在将其内容保存为有序的 `MessagePart` 条目列表（`TextPart`、`ReasoningPart`、`ToolCallPart`、`ToolResultPart`、`MediaPart`、`UnknownPart`），可通过 `getParts()` 访问。
`getText()`、`getMedia()`、`getToolCalls()` 和新增的 `getReasoning()` 是这些 parts 的视图。
参见 [Message Parts](/spring/spring-ai/api/chatmodel#message-parts)。

##### 影响 {#impact}

构造函数和现有的 builder 方法继续工作，并按文本、工具调用、媒体的顺序生成 parts，因此不需要更改代码。

- `getMedia()` 和 `getToolCalls()` 返回不可修改的列表；通过 builder 添加媒体和工具调用，而不是修改返回的列表。
- 两种消息类型的 `equals()` 和 `hashCode()` 会比较 parts，因此媒体现在参与相等性比较；`Media` 获得了基于 id、MIME 类型和数据的值相等性（名称被排除在外，因为它默认为随机值）。
- 具有 parts 但没有文本 part 的消息具有空文本；只有对于没有任何 part 的消息，`getText()` 才为 `null`。
- 在同时持有 parts 的 builder 上，例如 `mutate()` 返回的 builder，旧式 setter 会原地替换其类型的 parts，而不是添加到其中：`content(...)` 替换文本 parts，`toolCalls(...)` 替换工具调用 parts，`media(...)` 替换媒体 parts，在 `ToolResponseMessage` 上，`responses(...)` 替换工具结果 parts。
  要保留现有的文本 parts 并在 parts 末尾追加一个新的，请改用 `part(TextPart.of(...))`。

##### 已弃用 {#deprecated}

以下内容仍会写入或接受一个版本，之后将被移除。

- 所有 AbstractMessage 子类的受保护字段 `textContent` 被保留，但应通过 `getText()` 访问
- `AssistantMessage` 和 `UserMessage` 的受保护字段 `media`，为读取它的子类保留。
- `ToolResponseMessage` 的受保护字段 `responses`，为读取它的子类保留。

#### 新增: Parts 的流式契约 {#new-streaming-contract-for-parts}

流式 chunk 携带索引的部分 parts（`StreamingParts`）和响应 id，`MessageAggregator` 从中重建完整的 parts。
只读取 `getText()` 的原始 `ChatModel.stream()` 订阅者看到的文本增量与之前完全相同。
推理增量现在在 `ReasoningPart` 中携带其文本。

##### 影响 {#impact-2}

流式 chunk 永远不会有 `null` 文本，因此 `map(AssistantMessage::getText).collect(Collectors.joining())` 继续工作。
其 API 流式传输工具调用参数的 Chat Model（Anthropic、OpenAI Chat Completions 和 Responses、Bedrock Converse、DeepSeek）将每个参数增量作为包含部分 `ToolCallPart` 的 chunk 发出，然后完整调用像以前一样到达一次。
部分 `ToolCallPart` 不是工具调用：`getToolCalls()` 和 `hasToolCalls()` 会跳过它，因此不会在其上执行任何操作，`MessageAggregator` 也会跳过它，因此 Chat Memory 永远不会持久化它。
`ChatClient` 传递这些 chunk，以便 UI 可以显示正在进行的调用；`.stream().content()` 不受影响，因为它们不携带文本。
参见 [流式工具调用参数](/spring/spring-ai/api/tools#streaming-tool-call-arguments)。

在 2.1.0-M1 和 2.1.0-RC1 中，`MessageAggregator` 将部分 `ToolCallPart` 的参数追加到其调用中。
现在它会跳过它们，因此仅将工具调用作为部分 `ToolCallPart` 流式传输的自定义 Chat Model 会聚合为没有该工具调用的消息。
这样的 Chat Model 还必须发出完整的 `ToolCallPart`，与其增量位于相同的索引处，就像内置 Chat Model 所做的那样。

### Anthropic {#anthropic}

#### 变更: Anthropic Java SDK 3.x {#changed-anthropic-java-sdk-3-x}

Anthropic 模块现在使用 Java SDK `3.4.0` 和 API 版本 `2026-10-21`。
从 Model 默认值和请求选项中移除 `temperature`、`topP` 和 `topK`，包括显式默认值。
移除 `spring.ai.anthropic.chat.temperature`、`spring.ai.anthropic.chat.top-p` 和 `spring.ai.anthropic.chat.top-k`，包括它们的旧式 `.options` 别名。
保留的 Java 方法和 Boot 属性自 `2.1.0` 起已弃用；旧式别名自 `2.0.0` 起仍处于弃用状态。
Model 默认值和请求选项中的采样值会被丢弃，并记录 `WARN` 消息。

API 密钥现在使用 `Authorization: Bearer` 而不是 `X-Api-Key`。
更新依赖于先前头部的代理、拦截器和头部允许列表。
详见 [Anthropic Java SDK 3.x 迁移](/spring/spring-ai/api/chat/anthropic-migration#anthropic-sdk-3)。

#### 变更: Thinking 作为单个 Generation 的 `ReasoningPart` 返回 {#changed-thinking-is-returned-as-reasoningparts-of-a-single-generation}

`AnthropicChatModel` 将响应的每个内容块映射到一个 `MessagePart`，按块顺序：thinking 和 redacted thinking 变成 `ReasoningPart`，其 payload 携带签名或编辑后的块数据，Spring AI 尚未建模的块（server tool use、server tool results、container upload）变成 `UnknownPart` 而不是被丢弃。
助手消息按 part 顺序重放给 Anthropic，因此签名的 thinking 块保持在它所证明的工具调用之前，server tool 块以它们到达时的 JSON 形式返回；由另一个提供者产生的推理和 `UnknownPart` 不会被重放。
参见 [响应结构](/spring/spring-ai/api/chat/anthropic-chat#_response_structure)。

##### 影响 {#impact-3}

- 非流式响应只有一个 `Generation`；单独的 thinking 和 redacted thinking generation 已消失。
  从 `getResult().getOutput().getReasoning()` 读取推理内容。
- 包私有的 `AnthropicChatModel.AnthropicAssistantMessage` 被移除，连同 `anthropicThinkingContents` 元数据条目。
  从早期版本写入的 Chat Memory 恢复的消息在重放时会丢失其 thinking 块。
- `signature` 和 `data` 元数据键不再在非流式响应上设置。
- redacted thinking `ReasoningPart` 没有文本；其 payload 类型是 `AnthropicChatModel.PAYLOAD_REDACTED_THINKING`。

##### 已弃用 {#deprecated-2}

流式 chunk 仍然携带 `thinking`（`AnthropicChatModel.THINKING_METADATA_KEY`）、`thinkingText`（`AnthropicChatModel.THINKING_TEXT_METADATA_KEY`）、`signature` 和 `data` 元数据键一个版本；请改为读取 chunk 的 parts。

### Google GenAI {#google-genai}

#### 变更: 每个 Candidate 一个 undefined，带有有序的 Message Parts {#changed-one-300-per-candidate-with-ordered-message-parts}

`GoogleGenAiChatModel` 现在每个响应候选返回一个 `Generation`，其消息按顺序保存 Gemini parts：thoughts 作为 `ReasoningPart`，文本作为 `TextPart`，函数调用作为 `ToolCallPart`，内联数据作为 `MediaPart`，服务器端工具调用和响应、可执行代码、代码执行结果和文件数据作为 `UnknownPart`。
每个 thought 签名是携带它的 part 的 `OpaquePayload`，并在同一 part 上重放。
参见 [Message Parts](/spring/spring-ai/api/chat/google-genai-chat#message-parts)。

##### 影响 {#impact-4}

- 启用 `includeThoughts` 时，thoughts 不再是用 `isThought` 元数据键标记的单独 generation，函数调用候选不再分成 thought、工具调用和答案 generation。
  `getResult()` 是整个候选，因此 `ChatClient...content()` 返回答案而不是第一个 thought。
  使用 `AssistantMessage.getReasoning()` 读取 thoughts。
- 在同一候选中位于函数调用之前的文本是消息文本的一部分。
- 服务器端工具 parts、可执行代码和代码执行结果在消息重放时被发送回 Gemini，而不是被丢弃。
- 流式 chunk 携带响应 id 和索引的部分 parts，如上述流式契约所述。

##### 迁移 {#migration}

替换迭代 `getResults()` 并按 `isThought` 元数据键过滤的代码：

```java
// Before
List<String> thoughts = response.getResults().stream()
    .filter(g -> Boolean.TRUE.equals(g.getOutput().getMetadata().get("isThought")))
    .map(g -> g.getOutput().getText())
    .toList();

// After
List<String> thoughts = response.getResult().getOutput().getReasoning().stream()
    .map(ReasoningPart::text)
    .toList();
```

##### 已移除 {#removed}

- `GoogleGenAiChatModel.THOUGHT_METADATA_KEY` 及其命名的 `isThought` 元数据键（在 2.0.x 线上添加）已消失。
  仍然携带该键的助手消息（例如从 2.0.x 写入的 Chat Memory 恢复的消息）不再作为 thought 重放给 Gemini：其文本作为纯文本发送，Gemini 接受这种方式。

##### 已弃用 {#deprecated-3}

- `thoughtSignatures` 消息元数据列表仍然被写入，用于重放其 parts 不携带签名的消息的签名，但 part payloads 是真实来源。

### OpenAI Chat Completions {#openai-chat-completions}

#### 变更: undefined 从 Message Parts 构建其消息 {#changed-301-builds-its-messages-from-message-parts}

`OpenAiChatModel` 将 Chat Completions 响应的每个选择映射到有序的消息 parts：OpenAI 兼容服务器的 `reasoning_content`（或 `reasoning`）字段变成 `ReasoningPart`，内容变成 `TextPart`，每个函数工具调用变成 `ToolCallPart`，音频输出变成 `MediaPart`。
服务器在工具调用上返回的额外字段（例如 `extra_content` 中的 Gemini thought 签名）是该 `ToolCallPart` 的 `OpaquePayload`（provider `OpenAiChatModel.CHAT_COMPLETIONS_PROVIDER`，kind `OpenAiChatModel.PAYLOAD_TOOL_CALL_ADDITIONAL_PROPERTIES`）。
助手消息从其 parts 重放，用户消息 parts 按其顺序发送，因此文本和媒体可以交错。
参见 [Message Parts](/spring/spring-ai/api/chat/openai-chat#message-parts)。

##### 影响 {#impact-5}

- 仅包含工具调用的选择不再持有空的 `TextPart`；`getText()` 仍然返回空字符串。
- 没有 payload 的推理 parts 作为 `reasoning_content` 重放，包括由另一个 Chat Model 产生的推理，例如 `OpenAiResponsesChatModel` 为没有加密内容的推理项返回的推理文本（例如来自 Responses 兼容服务器后面的 `gpt-oss`）。
  由另一个提供者签名的推理不会被重放，持有推理的消息的任何推理也不会被重放。
  对于拒绝 `reasoning_content` 的服务器，将 `replayReasoningContent` 设置为 `false`。
- 流式 chunk 携带索引的部分推理和文本 parts，如上述流式契约所述。
- 服务器在一个回合的工具调用增量旁边或之后流式传输的文本不再被截断到其第一个片段。

##### 已弃用 {#deprecated-4}

以下消息元数据键仍然被写入，并在 parts 不携带该值时在重放时被读取，持续一个版本；请改为读取 parts。

- `reasoningContent`：使用 `AssistantMessage.getReasoning()`。
  在流式 chunk 上，它保存到目前为止累积的推理，而不是增量。
- `openai.tool_calls.additional_properties`：使用 `ToolCallPart` 的 payload。

#### 变更: 保留 API 未定义的完成原因 {#changed-a-finish-reason-that-the-api-does-not-define-is-kept}

OpenAI 兼容的提供者可能会发送 OpenAI API 未定义的完成原因，例如 `eos`。
`OpenAiChatModel` 以前为此报告 `null`。
`ChatGenerationMetadata.getFinishReason()` 现在按发送时的原样返回该值。
API 定义的完成原因仍然按其名称报告，例如 `STOP`，与之前一样。

### DeepSeek {#deepseek}

#### 变更: undefined 从 Message Parts 构建其消息 {#changed-302-builds-its-messages-from-message-parts}

`DeepSeekChatModel` 将每个选择映射到有序的消息 parts：`reasoning_content` 变成 `ReasoningPart`，内容变成 `TextPart`，每个工具调用变成 `ToolCallPart`。
助手消息从其 parts 重放，聊天前缀完成标志是新的 `DeepSeekChatModel.PREFIX_METADATA_KEY`（`deepseek.prefix`）元数据条目，因此普通的 `AssistantMessage` 可以同时携带两者。
参见 [Message Parts](/spring/spring-ai/api/chat/deepseek-chat#message-parts)。

##### 影响 {#impact-6}

- 仅包含工具调用的选择不再持有空的 `TextPart`；`getText()` 返回空字符串。
- 没有任何内容的选择具有空文本而不是 `null` 文本。
- 流式响应现在保留推理：聚合的消息持有 `ReasoningPart`，并作为 `reasoning_content` 重放，DeepSeek 文档要求在 thinking 模式下对于携带工具的请求的每个助手消息都这样做。
- 早期助手消息（包括流式消息）的推理也在没有工具的请求中作为 `reasoning_content` 发送，API 会忽略它。
- 在与工具调用相同的流式 chunk 中发送的推理（DeepSeek 通常在工具调用之前流式传输）不再被截断到其最后一个片段。
- 前缀标志仅在提示的最后一条消息上生效。

##### 已弃用 {#deprecated-5}

`DeepSeekAssistantMessage` 已弃用并将被移除。
`DeepSeekChatModel` 仍然返回它，因此现有的类型转换继续工作，其访问器是普通 `AssistantMessage` 状态的视图：

- `getReasoningContent()` 连接 `ReasoningPart` 的文本，builder 的 `reasoningContent(...)` 替换它们；请改用 `AssistantMessage.getReasoning()`。
  `setReasoningContent(...)` 无法更改不可变的 parts：它覆盖 `getReasoningContent()` 返回的内容和重放的内容，`copy()` 或 `mutate()` 将覆盖转换为新消息的推理 part。
- `getPrefix()`、`setPrefix(...)` 和 builder 的 `prefix(...)` 读取和写入 `DeepSeekChatModel.PREFIX_METADATA_KEY` 元数据条目；请改为设置该条目。

##### 已移除 {#removed-2}

`DeepSeekAssistantMessage.prefixAssistantMessage(...)` 工厂方法自 2.0.0 起已弃用，现已移除。

##### 迁移 {#migration-2}

```java
// Before
String reasoning = ((DeepSeekAssistantMessage) response.getResult().getOutput()).getReasoningContent();
Message prefix = DeepSeekAssistantMessage.builder().content("```python\n").prefix(true).build();

// After
List<ReasoningPart> reasoning = response.getResult().getOutput().getReasoning();
Message prefix = AssistantMessage.builder()
	.content("```python\n")
	.properties(Map.of(DeepSeekChatModel.PREFIX_METADATA_KEY, true))
	.build();
```

将前缀消息的推理内容添加为 `ReasoningPart`，例如使用 `AssistantMessage.builder().part(ReasoningPart.of(...))`。

#### 变更: undefined 通过 undefined 流式传输 {#changed-303-streams-through-304}

`DeepSeekChatModel` 通过新的 `DeepSeekApi.chatCompletionStreamRaw` 流式传输，它按服务器发送的方式返回 chunk，以便可以流式传输工具调用参数增量。
`DeepSeekApi.chatCompletionStream` 仍然合并工具调用的 chunk，`DeepSeekChatModel` 不再使用它。

##### 影响 {#impact-7}

覆盖 `chatCompletionStream` 的 `DeepSeekApi` 子类不再被 `DeepSeekChatModel` 调用。
仅 stub `chatCompletionStream` 的测试 mock 从 `chatCompletionStreamRaw` 返回 `null`，然后流式传输会因 `NullPointerException` 而失败。

##### 迁移 {#migration-3}

覆盖或 stub `chatCompletionStreamRaw` 而不是 `chatCompletionStream`。

### OpenAI Service Connections {#openai-service-connections}

#### 新增: undefined {#new-305}

OpenAI 自动配置现在通过 Spring Boot `ConnectionDetails` bean `OpenAiConnectionDetails` 解析基础 URL 和 API 密钥。
默认情况下，该 bean 由 `spring.ai.openai.base-url` 和 `spring.ai.openai.api-key` 属性支持，因此现有配置继续工作。
声明您自己的 `OpenAiConnectionDetails` bean 会取代这两个属性，而模型级覆盖（如 `spring.ai.openai.chat.base-url` 和 `spring.ai.openai.chat.api-key`）仍然优先。
这是将 OpenAI Model 指向在容器中运行的 OpenAI 兼容服务器的钩子，例如通过 Testcontainers 或 Docker Compose。
参见 [Connection Details](/spring/spring-ai/api/chat/openai-chat#_connection_details)。

### Bedrock Converse {#bedrock-converse}

#### 变更: 响应是有序 `MessagePart` 的单个 Generation {#changed-a-response-is-a-single-generation-of-ordered-messageparts}

`BedrockProxyChatModel` 将响应的每个内容块映射到一个 `MessagePart`，按块顺序：文本变成 `TextPart`，工具使用变成 `ToolCallPart`，签名或编辑的推理变成 `ReasoningPart`，其 payload 携带签名或 Base64 编码的编辑内容。
助手消息按 part 顺序重放给 Bedrock，`UserMessage` 的 parts 按其顺序发送，因此文本和媒体可以交错。
流式响应现在携带它们之前丢弃的推理，因此具有扩展思考的流式工具循环也会重放其推理。
参见 [推理](/spring/spring-ai/api/chat/bedrock-converse#_reasoning)。

##### 影响 {#impact-8}

- 非流式响应只有一个 `Generation`。
  具有多个文本块或具有文本和工具使用的响应过去会为每个文本块生成一个 generation，另外为工具调用生成一个；从 `getResult().getOutput().getText()` 读取连接的文本，从 `getResult().getOutput().getToolCalls()` 读取工具调用。
- 包私有的 `BedrockAssistantMessage` 和 `BedrockReasoningContent` 被移除。
  从 `getResult().getOutput().getReasoning()` 读取推理内容。
- 没有签名返回的推理（例如由 OpenAI gpt-oss Model 返回的）仅在其 `ReasoningPart` 携带设置为 `bedrock` 的 `provider` 属性（`MessagePart.PROVIDER_ATTRIBUTE`）时才会重放，因此当对话历史在没有 part 属性的情况下存储或重建时会丢失；由另一个提供者产生的未签名推理不会被重放。
- 流式文本增量现在在索引的部分 `TextPart` 中携带其文本；每个 chunk 上的 `getText()` 返回与之前相同的增量。
- 流现在为推理增量、推理签名和编辑的推理发出额外的 chunk。
  它们具有空的 `getText()` 且不携带工具调用，因此计算 chunk 数量或将每个 chunk 视为答案文本的代码会看到它们。

#### undefined 扩展为 undefined {#306-widened-to-307}

`BedrockChatOptions.requestParameters`（及其 Spring Boot 属性镜像 `BedrockConverseProxyChatProperties.requestParameters`）已从 `Map<String, String>` 扩展为 `Map<String, Object>`。
这允许嵌套的映射和列表作为值，这对于结构化的提供者特定字段是必需的，例如通过 Bedrock Converse 的 `additionalModelRequestFields` 传递的 Anthropic 的 `output_config`。

##### 影响 {#impact-9}

这对于持有显式类型为 `Map<String, String>` 变量并分配给或从此 API 读取的调用者来说是源代码级的破坏性更改。
内联映射字面量和已经使用 `Map<String, Object>`（或 `var`）的调用者不受影响。

##### 迁移 {#migration-4}

将任何显式类型为 `Map<String, String>` 的变量更改为 `Map<String, Object>`：

```java
// Before
Map<String, String> params = Map.of("anthropic_version", "bedrock-2023-05-31");
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(params)
    .build();

// After
Map<String, Object> params = Map.of("anthropic_version", "bedrock-2023-05-31");
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(params)
    .build();
```

现在支持嵌套值：

```java
BedrockChatOptions options = BedrockChatOptions.builder()
    .requestParameters(Map.of("output_config", Map.of("effort", "low")))
    .build();
```

```yaml
spring:
  ai:
    bedrock:
      converse:
        chat:
          request-parameters:
            output_config:
              effort: low
            anthropic_version: bedrock-2023-05-31
```

::: info 注意
Map 键按字面绑定 - 使用确切的提供者字段名称（例如 `output_config`，而不是 `output-config`）。
:::

### Mistral AI {#mistral-ai}

#### 变更: undefined 从 Message Parts 构建其消息 {#changed-308-builds-its-messages-from-message-parts}

`MistralAiChatModel` 将响应的每个内容 chunk 映射到一个 `MessagePart`，按 chunk 顺序：thinking 变成 `ReasoningPart`，文本变成 `TextPart`，引用参考或图像 chunk 变成 `UnknownPart`；工具调用随后作为 `ToolCallPart`。
携带 Mistral 推理或其他 Mistral chunk 的助手消息按 part 顺序作为内容 chunk 重放，因此推理 Model 会收回其 thinking，正如 Mistral 所建议的。
带有媒体的 `UserMessage` 的 parts 按其顺序发送，因此文本和图像可以交错。
参见 [推理内容](/spring/spring-ai/api/chat/mistralai-chat#_reasoning_content)。

##### 影响 {#impact-10}

- `getText()` 在没有分隔符的情况下连接响应的文本 chunk；它过去使用平台行分隔符连接它们，这会在引用周围分割文本。
- 流式 chunk 现在始终在其 `ChatResponseMetadata` 中携带响应 id 和 Model；没有使用量的 chunk 报告空的使用量。
- 推理仅在其 `ReasoningPart` 携带设置为 `mistral_ai` 的 `provider` 属性（`MessagePart.PROVIDER_ATTRIBUTE`）时才会重放，因此当对话历史在没有 part 属性的情况下存储或重建时会丢失。
- 没有推理 parts 的助手消息（例如由早期版本构建的）将 `thinking_content` 元数据键下的 thinking 作为 thinking chunk 重放；早期版本从未发送回 thinking。
- 带有媒体但没有文本的 `UserMessage` 不再发送空的文本 chunk。
- `MistralAiApi.ChatCompletionMessage.ThinkChunk` 增加了一个 `signature` 组件；使用记录模式解构它的代码必须添加该组件。

##### 已弃用 {#deprecated-6}

- `MistralAiChatModel.THINKING_CONTENT_METADATA`：从 `getResult().getOutput().getReasoning()` 读取推理内容。
  元数据条目仍然被写入，并且仅从没有推理 parts 的助手消息在重放时读取。

### PgVector Store {#pgvector-store}

#### undefined 是 undefined 中的保留元数据键 {#309-is-a-reserved-metadata-key-in-310}

`PgVectorStore` 将计算的相似度距离写入每个返回文档的元数据中，键为 `distance`（通过 `DocumentMetadata.DISTANCE`）。
以前，如果存储的文档在其自己的元数据中已包含 `distance` 键，它会被静默覆盖为计算值。
这已被修复：存储的值现在会被保留，并在检测到冲突时记录警告。

##### 影响 {#impact-11}

如果您的文档为特定领域数据（例如地理距离）存储名为 `distance` 的字段，该值现在会在相似性搜索后保留。
对于每个受影响的文档会发出 `WARN` 级别的日志条目：

```
Skipping computed similarity distance for document <id> because its metadata already contains a ‘distance’ key
```

无论元数据键是否被写入，计算的相似度分数仍然可以通过 `Document.getScore()` 获得。

##### 迁移 {#migration-5}

如果您依赖从 `document.getMetadata().get("distance")` 读取计算的相似度距离，请改用 `document.getScore()`，它始终会被填充并返回 `1.0 - distance`（值越高越相似）。
如果您的文档将 `distance` 用于特定领域数据，请考虑重命名该字段以避免冲突和警告。

### Chat Client {#chat-client}

#### 新增: 完成原因类别 {#new-finish-reason-categories}

`ChatGenerationMetadata.getFinishReasonCategory()` 将提供者的完成原因映射到 `FinishReasonCategory`（`COMPLETED`、`TRUNCATED`、`TOOL_CALL`、`FILTERED`、`OTHER`、`UNSPECIFIED`），`ChatResponse.hasFinishReasonCategory(...)` 检查响应的所有 generation。
`getFinishReason()` 仍然返回提供者使用的名称。
Spring AI 的 Chat Model 对其自己的完成原因进行分类。
自定义 `ChatModel` 可以使用 `ChatGenerationMetadata.builder().finishReasonCategory(...)` 做同样的事情。
如果没有它，类别将从原始完成原因推导。
参见 [完成原因类别](/spring/spring-ai/api/chatclient#finish-reason-categories)。

#### 变更: undefined 为无法转换的过滤响应抛出 undefined {#changed-311-throws-a-312-for-a-filtered-response-it-cannot-convert}

当 `entity(...)` 转换的 generation 以 `FILTERED` 类别完成时（例如 `content_filter`、`refusal`、`guardrail_intervened` 或 `SAFETY`），并且其文本为空或无法转换，`entity(...)` 抛出 `ContentFilteredException`。
在相同情况下，`responseEntity(...)` 返回带有 `null` 实体的响应。

##### 影响 {#impact-12}

- 可以转换的过滤响应像以前一样返回。
- 以前，`entity(...)` 因转换器的解析错误而失败，或在响应没有文本时返回 `null`。
  捕获解析错误或处理 `null` 以获取过滤响应的代码现在会得到 `ContentFilteredException`。
  解析错误是其原因。
- 以前，`responseEntity(...)` 因解析错误而失败。
  它现在返回 `null` 实体。
- `content()`、`chatResponse()` 和流式传输保持不变。

##### 迁移 {#migration-6}

在应该处理过滤响应的地方捕获 `ContentFilteredException`。
它携带完成原因、提供者返回的文本和响应。

#### 变更: `ContentFilteredException` 不重复过滤响应 {#changed-313-does-not-repeat-a-filtered-response}

当响应未通过验证并以 `FILTERED` 类别完成时，advisor 返回它而不再次询问 Model。
以前，它会将带有验证错误的请求重复最多 `maxRepeatAttempts` 次，每次尝试都以相同的方式被停止。

### Chat Memory {#chat-memory}

#### 已弃用: `responseEntity(...)` 以支持 Session Memory {#deprecated-314-in-favor-of-session-memory}

`ChatMemory` API（`ChatMemory`、`MessageWindowChatMemory`、`ChatMemoryRepository`、`InMemoryChatMemoryRepository`）、`MessageChatMemoryAdvisor`、JDBC、Cassandra、Neo4j、MongoDB 和 Redis Chat Memory 仓库及其自动配置已弃用，将在 3.0.0 中移除。
[Session memory](/spring/spring-ai/api/session) 取代它们；[迁移到 Session Memory](/spring/spring-ai/api/chat-memory#chat-memory-migration) 将两者进行映射。
Cassandra、Neo4j、MongoDB 和 Redis 的 Session Store，以及 HSQLDB、Oracle、SQL Server 和 SQLite 的 Session Dialect，计划在 3.0.0 之前（弃用模块被移除时）提供。

##### 影响 {#impact-13}

运行时没有任何变化：弃用的类型在 3.0.0 之前继续工作。

- 对话键移动到 `MemoryAdvisor.CONVERSATION_ID`，与 `ChatMemory.CONVERSATION_ID` 值相同，因此请求可以同时到达 Chat Memory 和 Session Advisor。
- `getConversationId(context)` 从 `BaseChatMemoryAdvisor` 上移到 `MemoryAdvisor`；`BaseChatMemoryAdvisor` 继承它，因此其实现不需要更改。
- `VectorStoreChatMemoryAdvisor` 未被弃用。

### Advisors {#advisors}

#### 变更: 护栏拒绝被标记 {#changed-guardrail-refusals-are-marked}

`SafeGuardAdvisor` 的失败响应现在被标记为护栏的拒绝，完成原因为 `GuardrailRefusal.FINISH_REASON`（`guardrailRefusal`）。
`GuardrailRefusal.isRefusal(chatResponse)` 可以区分这种回复与 Model 的答案，`GuardrailRefusal.generation(text)` 在您自己的护栏 advisor 中构建一个。
参见 [Advisors](/spring/spring-ai/api/advisors)。

##### 影响 {#impact-14}

失败响应的文本和 `content()`、`chatResponse()` 和 `stream()` 的结果与之前相同。

- `ChatClient.entity(...)` 抛出 `GuardrailRefusalException`，它携带拒绝内容，而之前它将失败响应传递给输出转换器。
  它是 `ContentFilteredException`。
  使用默认的 JSON 转换器时转换失败，因此异常类型会改变。
  使用接受纯文本的转换器（如 `ListOutputConverter`）时，调用返回转换后的失败响应，现在会抛出异常。
- `ChatClient.responseEntity(...)` 返回带有 `null` 实体的响应而不是转换结果。
- `StructuredOutputValidationAdvisor` 按原样返回拒绝，不验证它或再次询问 Model。
- `SemanticCacheAdvisor` 不缓存拒绝。
- 失败响应以前没有完成原因。
  在流中，基于 `BaseAdvisor` 构建的 advisor 在具有完成原因的响应上运行其 `after` 步骤，因此链中 `SafeGuardAdvisor` 之前的 advisor 现在在拒绝上运行它，就像它们已经为调用所做的那样。

##### 迁移 {#migration-7}

在链中有 `SafeGuardAdvisor` 的地方，在 `entity(...)` 周围捕获 `GuardrailRefusalException`，并使用 `getRefusal()` 读取拒绝内容。
使用 `responseEntity(...)` 获取拒绝而不抛出异常。

### Modern MCP Server {#modern-mcp-server}

#### 变更: Completions 属于其 Prompt 或 Template {#upgrading-modern-mcp-completions}

在 Spring AI 2.1.0-RC2 中，modern MCP server（`spring.ai.mcp.server.protocol=MODERN`）从单独的 `List<SyncCompletionRegistration>` bean 和 `McpSyncCompletionRepository` 提供 completions。
两者都已消失：completion 现在属于其 prompt 或资源模板。
参见 [Completions](/spring/spring-ai/api/mcp/mcp-modern-server-boot-starter-docs#_completions)。

##### 迁移 {#migration-8}

- 将程序化 completion 移动到其 prompt 或 template 上的 `withCompletionHandler`。
- `SyncResourceTemplateRegistration` 现在持有 SDK 的 `McpSyncResourceTemplate`。
  其 `of(...)` 工厂方法不变，但访问器是 `template()`，其 `definition()` 是 `resourceTemplate()` 返回的 `ResourceTemplate`，规范构造函数接受 SDK template。

## 升级到 2.0.3 {#upgrading-to-2-0-3}

### 带缓存的 Prompt Token 使用量 {#prompt-token-usage-with-caching}

Anthropic 和 Bedrock Converse 现在在 `Usage.getPromptTokens()` 和 `gen_ai.usage.input_tokens` 观测属性中包含缓存读取和缓存写入 Token，适用于同步和流式响应。
以前，这些值仅计算未缓存的输入 Token。
Anthropic 的 `Usage.getTotalTokens()` 也包括缓存的输入 Token；Bedrock 提供者报告的总数已经包含它们。
单独的缓存读取和缓存写入使用字段仍然可用。
如果您的应用程序手动将缓存 Token 添加到 Prompt Token 计数以补偿先前的行为，请删除该调整以避免重复计数。

### TikaDocumentReader 文本提取限制 {#tikadocumentreader-text-extraction-limit}

`TikaDocumentReader` 现在从文档中最多提取 `TikaDocumentReader.DEFAULT_MAX_CHARACTERS`（10,000,000）个字符。
以前整个文档被提取到内存中，因此读取使用的内存仅受文档大小限制。

#### 影响 {#impact-15}

读取文本超过 10,000,000 个字符的文档现在会抛出 `IllegalStateException` 而不是返回 `Document`。
这大约是几千页文本，因此典型文档不受影响。

接受 `ContentHandler` 的构造函数不受影响，因为处理程序继续控制其自己的写入限制。

#### 迁移 {#migration-9}

传递显式限制以读取更大的文档，或 `-1` 以恢复先前的行为。
因为提取的文本保存在内存中，禁用限制仅对来自可信来源的文档是安全的。

```java
// Before
new TikaDocumentReader(resource, ExtractedTextFormatter.defaults());

// After, reading documents of up to 50,000,000 characters
new TikaDocumentReader(resource, 50_000_000, ExtractedTextFormatter.defaults());

// After, without any limit
new TikaDocumentReader(resource, -1, ExtractedTextFormatter.defaults());
```

### Typesense Vector Store 过滤值转义加强 {#typesense-vector-store-filter-value-escaping-hardened}

`TypesenseFilterExpressionConverter` 不再将过滤值序列化为 JSON。
`filter_by` 语法不是 JSON：只有反引号分隔字符串字面量，双引号作为值的一部分而不是分隔符进行匹配。
值现在作为反引号字面量发出，包含反引号的值会被拒绝，`java.util.Date` 值作为纪元毫秒发出。

#### 影响 {#impact-16}

- 字符串值过滤器生成的 `filter_by` 字符串更改了格式，使用反引号而不是双引号分隔值：

```
# Before
metadata.country: "BG"

# After
metadata.country: `BG`
```

对于不包含反引号、双引号、括号、方括号、逗号、`&&` 或 `||` 的值，Typesense 对两种形式的评估相同，因此大多数应用程序除了线路格式外不会看到行为变化。
包含这些字符中任何一个的值在此更改之前被错误匹配。
\* 包含字面反引号字符的过滤值现在在转换时会被拒绝并抛出 `IllegalArgumentException`。
Typesense 的 `filter_by` 解析器没有嵌入反引号的转义机制，因此这样的值无法安全表示，在此更改之前已经不可靠。
\* 既不是 `Number`、`Boolean` 也不是 `Date` 的值使用 `String#valueOf` 转换并作为反引号字面量发出。
以前这样的值是 JSON 序列化的，用双引号引用。
例如，枚举过滤值现在生成 ``metadata.day: `MONDAY` `` 而不是 `metadata.day: "MONDAY"`。
\* `java.util.Date` 过滤值现在作为纪元毫秒发出，与 Typesense 客户端存储它们时使用的表示形式匹配：

```
# Before
metadata.activationDate: "1970-01-01T00:00:02.000Z"

# After
metadata.activationDate: 2000
```

在此更改之前，日期过滤器无法匹配任何文档，因为存储的值是数字，而过滤器与引用的字符串进行比较。

#### 迁移 {#migration-10}

除非您的应用程序执行以下操作，否则不需要更改代码：

- 断言 `TypesenseFilterExpressionConverter#convertExpression()` 生成的确切字符串，例如在测试中。
  更新期望值为反引号分隔的格式。
- 将包含反引号字符的元数据值传递到 Typesense 支持的 Vector Store 的 `SearchRequest.filterExpression()` 中。
  删除或替换反引号，因为此类值不再被接受。
- 解决先前损坏的日期过滤问题，例如通过传递纪元毫秒作为数字而不是 `Date`。
  此类过滤器继续工作，`Date` 值现在可以直接传递。

## 升级到 2.0.2 {#upgrading-to-2-0-2}

### 文本转语音和转录 Model 的观测 {#observations-for-text-to-speech-and-transcription-models}

OpenAI 文本转语音和转录 Model、ElevenLabs 文本转语音 Model 和 Stability AI 图像 Model 现在在 `ObservationRegistry` 可用时报告观测（`gen_ai.client.operation`，`gen_ai.operation.name` 设置为 `text_to_speech`、`transcription` 或 `image`）。
具有注册表的应用程序将看到这些调用的新指标序列和 span。
内容日志记录处理程序默认关闭；参见 [可观测性](/spring/spring-ai/observability/)。

### Neo4j Chat Memory Repository {#neo4j-chat-memory-repository}

#### 用正确的属性索引替换过时索引 {#stale-indexes-replaced-with-correct-property-indexes}

`Neo4jChatMemoryRepositoryConfig` 创建的索引引用了错误的节点属性，因此总是为空，导致每次对话查找都回退到完整标签扫描。

##### 影响 {#impact-17}

现有部署有两个过时索引，它们索引没有节点携带的属性：

- `Session.conversationId` 上的 `session_conversation_id_index`（仓库查询 `Session.id`）
- `Message.index` 上的 `message_index_index`（仓库按 `Message.idx` 排序）

启动时会创建两个具有正确属性的新索引：

- `Session.id` 上的 `session_id_index`
- `Message.idx` 上的 `message_idx_index`

##### 迁移 {#migration-11}

过时索引无害但浪费空间。
升级后手动删除它们：

```cypher
DROP INDEX session_conversation_id_index IF EXISTS;
DROP INDEX message_index_index IF EXISTS;
```

### `null` 的强制作用域解析器 {#mandatory-scope-resolver-for-315}

`SemanticCacheAdvisor` 现在需要一个 `SemanticCacheScopeResolver` 来返回每个请求的作用域，例如租户或用户标识符。
缓存的响应仅在解析到相同作用域的请求之间共享，因此为一个用户生成的响应不再返回给询问类似问题的另一个用户。
参见 [缓存作用域](/spring/spring-ai/api/vectordbs/redis#semantic-cache-scope)。

#### 影响 {#impact-18}

- `SemanticCacheAdvisor` 构造函数将 `SemanticCacheScopeResolver` 作为第二个参数，如果未设置 `scopeResolver`，`SemanticCacheAdvisor.Builder.build()` 会失败。
- 当解析器返回 `null` 或空白字符串时，请求绕过缓存：不从中读取或写入任何内容。
- 自动配置仅在应用程序定义了 `SemanticCacheScopeResolver` bean 时才注册 `SemanticCacheAdvisor` bean。
- 作用域取代系统提示作为隔离边界：具有不同系统提示的请求在作用域内共享缓存响应，除非解析器在作用域中包含系统提示。
- 自定义 `SemanticCache` 实现必须实现上下文哈希方法，参见 [semantic-cache-interface-changes](#semantic-cache-interface-changes)。
- `SemanticCacheAdvisor` 通过 `SemanticCacheAdvisor.Builder.ttl(Duration)` 或自动配置 advisor 的 `spring.ai.vectorstore.redis.semantic-cache.ttl` 属性接受缓存响应的可选生存时间。
  如果没有它，缓存响应永不过期，与之前一样。
- 与每个缓存条目一起存储的上下文哈希现在是作用域的哈希，因此先前版本缓存的条目不再返回；使用 `SemanticCache.clear()` 删除它们，或者如果它们是用 TTL 存储的，让它们过期。

#### 迁移 {#migration-12}

提供一个从可信来源派生作用域的作用域解析器，例如应用程序从经过身份验证的主体设置的 advisor 参数：

```java
SemanticCacheAdvisor cacheAdvisor = SemanticCacheAdvisor.builder()
    .cache(semanticCache)
    .scopeResolver(request -> (String) request.context().get("tenantId"))
    .build();

chatClient.prompt()
    .user(question)
    .advisors(a -> a.param("tenantId", tenantId))
    .call();
```

当依赖自动配置时，将解析器声明为 bean：

```java
@Bean
SemanticCacheScopeResolver semanticCacheScopeResolver() {
    return request -> (String) request.context().get("tenantId");
}
```

要保持所有用户共享单个缓存并按系统提示隔离的先前行为，请在常量作用域中包含系统提示，例如 `request -> "shared|" + request.prompt().getSystemMessage().getText()`。

### `SemanticCache` 接口变更 {#semantic-cache-interface-changes}

`SemanticCacheAdvisor` 通过将作用域的哈希作为上下文哈希传递给 `SemanticCache` 来隔离缓存响应。
`SemanticCache` 的上下文哈希方法过去是默认方法，会忽略上下文哈希，因此未覆盖它们的自定义实现会跨所有作用域共享缓存响应。

#### 影响 {#impact-19}

- `set(String query, ChatResponse response, @Nullable String contextHash)` 和 `get(String query, @Nullable String contextHash)` 现在是抽象的。
- 新的抽象方法 `set(String query, ChatResponse response, @Nullable String contextHash, Duration ttl)` 存储在给定生存时间后过期的缓存响应。
  当配置了 TTL 时，`SemanticCacheAdvisor` 使用它。
- 自定义 `SemanticCache` 实现在实现这些方法之前无法编译。
  `DefaultSemanticCache` 实现了它们；其 TTL 变体要求底层 Vector Store 是 `RedisVectorStore`，否则抛出 `UnsupportedOperationException`。

#### 迁移 {#migration-13}

在自定义 `SemanticCache` 实现中实现这三个方法。
将上下文哈希与每个条目一起存储，并且只返回使用相同上下文哈希存储的条目：

```java
@Override
public void set(String query, ChatResponse response, @Nullable String contextHash) {
    // store the entry together with the context hash
}

@Override
public void set(String query, ChatResponse response, @Nullable String contextHash, Duration ttl) {
    // store the entry together with the context hash, expiring after the TTL
}

@Override
public Optional<ChatResponse> get(String query, @Nullable String contextHash) {
    // only match entries stored with the same context hash
}
```

不要在忽略上下文哈希的情况下委托给 `set(String, ChatResponse)` 或 `get(String)`，因为这会跨作用域共享缓存响应。

## 升级到 2.0.1 {#upgrading-to-2-0-1}

### Redis Chat Memory Repository 自动配置模块重命名 {#redis-chat-memory-repository-auto-configuration-module-renaming}

Redis Chat Memory 自动配置模块重命名为 `spring-ai-autoconfigure-model-chat-memory-repository-redis`。

#### 影响 {#impact-20}

Redis Chat Memory 自动配置模块的 artifact ID 和配置属性已更改：

- **Artifact:** `spring-ai-autoconfigure-model-chat-memory-redis` → `spring-ai-autoconfigure-model-chat-memory-repository-redis`
- **配置属性:** `spring.ai.chat.memory.redis.**` → `spring.ai.chat.memory.repository.redis.**`

#### 迁移 {#migration-14}

- 更新您的 Maven/Gradle 依赖以使用新的 artifact ID：

```xml
<!-- Before -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-chat-memory-redis</artifactId>
</dependency>

<!-- After -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-chat-memory-repository-redis</artifactId>
</dependency>
```

- 更新您的配置属性以使用新前缀：

```properties
# 之前
spring.ai.chat.memory.redis.*=xxx

# 之后
spring.ai.chat.memory.repository.redis.*=xxx
```

#### 平滑过渡 {#smooth-transition}

新模块提供从弃用模块的平滑过渡：

- 弃用的 `spring-ai-autoconfigure-model-chat-memory-redis` 模块仍然存在，并通过传递依赖依赖于新模块，因此现有依赖无需更改即可继续工作。
- 弃用的 `RedisChatMemoryProperties`（`spring.ai.chat.memory.redis`）将每个属性委托给当前的 `RedisChatMemoryRepositoryProperties`（`spring.ai.chat.memory.repository.redis`），与本页后面的 `.options` 弃用使用相同的委托机制，因此现有属性配置继续工作。

::: info 注意
弃用的模块和旧配置前缀将在未来版本中移除。
:::

### Mistral AI Moderation 类别重构 {#mistral-ai-moderation-categories-restructured}

Mistral AI Moderation Model 已从 `mistral-moderation-2411`（2026 年 6 月 30 日退役）迁移到 `mistral-moderation-2603`。
作为此迁移的一部分，单个 `dangerousAndCriminalContent` 类别已拆分为两个不同的类别：`dangerous` 和 `criminal`。
还添加了新的 `jailbreaking` 类别。

#### 影响 {#impact-21}

`Categories` 和 `CategoryScores` 上的以下方法已弃用，将在未来版本中移除：

- `Categories.isDangerousAndCriminalContent()`
- `Categories.Builder.dangerousAndCriminalContent(boolean)`
- `CategoryScores.getDangerousAndCriminalContent()`
- `CategoryScores.Builder.dangerousAndCriminalContent(double)`

#### 迁移 {#migration-15}

将弃用的 `dangerousAndCriminalContent` 方法的使用替换为新的 `criminal` 和 `dangerous` 等效方法：

```java
// Before
boolean flagged = categories.isDangerousAndCriminalContent();
double score = categoryScores.getDangerousAndCriminalContent();

Categories categories = Categories.builder()
    .dangerousAndCriminalContent(true)
    .build();

// After
boolean flagged = categories.isCriminal() || categories.isDangerous();
double score = categoryScores.getCriminal() + categoryScores.getDangerous();

Categories categories = Categories.builder()
    .criminal(true)
    .dangerous(true)
    .build();
```

您还可以检查新的 `jailbreaking` 类别，它没有先前的等效项：

```java
boolean jailbreakAttempt = categories.isJailbreaking();
double jailbreakScore = categoryScores.getJailbreaking();
```

### Mistral AI Chat Model 枚举更新 {#mistral-ai-chat-model-enumeration-updated}

`MistralAiApi.ChatModel` 已更新以跟踪 Mistral AI 的[当前 Model 阵容](https://docs.mistral.ai/models/overview#legacy-models)。几个常量指向 Mistral AI 已退役的 Model。

#### 影响 {#impact-22}

- `ChatModel.MAGISTRAL_MEDIUM`、`ChatModel.MAGISTRAL_SMALL`、`ChatModel.DEVSTRAL` 和 `ChatModel.OPEN_MISTRAL_NEMO` 已被移除。它们指向的 Model（`magistral-medium-latest`、`magistral-small-latest`、`devstral-latest`、`open-mistral-nemo`）都已过了退役日期，因此引用这些常量的代码将无法编译。
- `ChatModel.MISTRAL_SMALL` 现在指向 `mistral-small-2603`（之前是 `mistral-small-latest`）。
- `ChatModel.MISTRAL_MEDIUM` 现在指向 `mistral-medium-3-5`（之前是 `mistral-medium-latest`）。
- `ChatModel.MISTRAL_LARGE` 现在也指向 `mistral-medium-3-5`。Mistral Large 已退役，Mistral AI 推荐 Mistral Medium 3.5 作为其替代品；`MISTRAL_LARGE` 仅作为向后兼容的别名保留。

#### 迁移 {#migration-16}

将对已移除常量的任何引用替换为支持的 Model：

```java
// Before
String model = MistralAiApi.ChatModel.MAGISTRAL_MEDIUM.getValue();

// After
String model = MistralAiApi.ChatModel.MISTRAL_MEDIUM.getValue();
```

如果您依赖 Magistral 的推理（"thinking"）输出，请改用 `MistralAiApi.ChatCompletionRequest.ReasoningEffort` 与 `MISTRAL_SMALL` 或 `MISTRAL_MEDIUM` 结合使用。

### MCP Tool 异常处理 {#mcp-tool-exception-handling}

#### 变更: `entity(...)` 异常处理现在与 `null` 保持一致 {#changed-316-exception-handling-now-mirrors-317}

`@McpTool` 注解的服务器方法的异常处理契约已与 `@Tool` 对齐。
以前，`@McpTool` 方法抛出的所有异常——包括声明的受检异常、`Error` 子类型和协议级 `McpError`——都被捕获并静默转换为传递给 Model 的错误 `CallToolResult`。
从 2.0.1 开始，异常分发遵循与 `@Tool` 使用的相同的基于类型的规则：

| 异常类型 | 行为 |
| --- | --- |
| `RuntimeException`（非 `McpError`） | 转换为错误 `CallToolResult` 并传递给 Model |
| 声明的受检异常 | 作为 `UndeclaredThrowableException` 向上冒泡 - 硬失败，永远不会到达 Model |
| `Error` 子类型 | 原样向上冒泡 - 硬失败 |
| `McpError` | 原样向上冒泡 - 硬失败（协议级信号，例如 URL 引出） |

##### 影响 {#impact-23}

有意抛出受检异常或 `Error` 以指示问题的 `@McpTool` 方法（期望异常作为错误消息传达给 Model）现在将传播异常。

##### 迁移 {#migration-17}

如果您的 `@McpTool` 方法抛出受检异常或 `Error`，并且您希望 Model 看到错误消息，请在抛出之前在方法体中将其转换为 `RuntimeException`（或其子类）：

```java
// Before — checked exception was silently converted to an error result
@McpTool(description = "Look up an order")
public String lookupOrder(String orderId) throws NotFoundException {
    throw new NotFoundException("Order not found: " + orderId);
}

// After — wrap in RuntimeException to convey error to model,
//         or remove the checked-exception declaration and let it propagate
@McpTool(description = "Look up an order")
public String lookupOrder(String orderId) {
    throw new RuntimeException("Order not found: " + orderId); // reaches model as error result
}
```

如果您希望受检异常是硬失败，则不需要更改 - 默认情况下它已经作为 `UndeclaredThrowableException` 向上冒泡。

#### 已弃用: `null` 构造函数参数 {#deprecated-318-constructor-parameter}

以下类上的 `toolCallExceptionClass` 参数已弃用，将在 2.1.0 中移除。
它在运行时被忽略 - 异常分发现在是基于类型的，而不是基于类的。

- `SyncMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AsyncMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `SyncStatelessMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AsyncStatelessMcpToolMethodCallback(ReturnMode, Method, Object, Class<? extends Throwable>)`
- `AbstractMcpToolProvider.doGetToolCallException()`

##### 迁移 {#migration-18}

使用三参数构造函数。
`toolCallExceptionClass` 参数被接受但不再有任何效果：

```java
// Before
new SyncMcpToolMethodCallback(ReturnMode.TEXT, method, provider, Exception.class);

// After
new SyncMcpToolMethodCallback(ReturnMode.TEXT, method, provider);
```

### 工具调用 {#tool-calling}

#### 新增: 工具调用限制 {#new-tool-call-limits}

`DefaultToolCallingManager` 现在限制每轮工具调用 - 每个工具 `DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL`（40）次，总共 `DEFAULT_MAX_TOTAL_TOOL_CALLS`（150）次 - 而以前根本没有限制。

大多数应用程序不会注意到，因为这些默认值很宽松。如果合法工作负载超过它们，请通过 `ToolCallingManager.builder().maxCallsPerTool(...)` / `.unlimitedCallsPerTool()`（或 `spring.ai.tools.limits.*` 属性）提高或禁用限制。参见 [工具调用限制](/spring/spring-ai/api/tools#tool-call-limits)。

#### 变更: `ContentFilteredException` 使用量现在跨循环累积 {#changed-319-usage-now-accumulated-across-the-loop}

`ToolCallingAdvisor` 现在在工具调用循环中的每个内部 Model 调用之间组合 Token 使用量，而不是仅在最终的 `ChatClientResponse` 上公开最后一次调用的 `Usage`。断言工具调用交换后确切 `Usage`/Token 计数的代码或测试将观察到更高的、现在是累积的值。不需要 API 更改。

### OpenAI {#openai}

#### 变更: 工具调用严格模式现在默认为 `responseEntity(...)` {#changed-tool-calling-strict-mode-now-defaults-to-320}

`OpenAiChatModel` 不再默认将工具模式设置为 `strict(true)`。`JsonSchemaGenerator` 从 `required` 中省略可选参数，而不是使用 OpenAI 严格模式所需的可空类型模式，因此在旧默认值下，任何具有可选参数的工具都会被 OpenAI 以 400 错误拒绝。

##### 影响 {#impact-24}

依赖隐式 `strict(true)` 默认值的工具现在作为非严格发送，除非显式请求。这仅影响 OpenAI 自己的模式遵守检查；工具执行和结果不变。

##### 迁移 {#migration-19}

通过 `OpenAiChatOptions#strict(true)` 重新启用。启用时，可选参数会自动扩展为可空类型并回填到 `required` 中，以便模式仍然满足 OpenAI 的严格模式契约：

```java
OpenAiChatOptions options = OpenAiChatOptions.builder()
    .strict(true)
    .build();
```

#### 变更: `null` 流式传输现在发出真正的音频块 {#changed-321-streaming-now-emits-real-audio-chunks}

`OpenAiAudioSpeechModel.stream(TextToSpeechPrompt)` 以前缓冲整个响应并将其作为单个 `Flux` 元素发出。它现在从 OpenAI 请求 `stream_format=audio` 并在块到达时发出它们。

##### 影响 {#impact-25}

仅消费 `Flux` 的第一个元素的代码（例如通过 `blockFirst()`），假设它持有完整的音频，现在只获得第一个块。

##### 迁移 {#migration-20}

连接每个发出的块，而不是取第一个元素。参见 [桥接流式响应](/spring/spring-ai/api/audio/speech#streaming-consume-inputstream) 获取完整示例。

### TranscriptionModel 现在扩展 StreamingTranscriptionModel {#transcriptionmodel-now-extends-streamingtranscriptionmodel}

`TranscriptionModel` 现在扩展 `StreamingTranscriptionModel`，使流式转录成为每个转录 Model 的一等能力。

`StreamingTranscriptionModel` 提供默认的 `stream(AudioTranscriptionPrompt)` 实现，返回 `Flux.error(new UnsupportedOperationException(...))`，因此 `TranscriptionModel` 的现有自定义实现无需更改即可继续编译。

#### 影响 {#impact-26}

在未覆盖它的自定义实现上调用 `stream()` 将返回一个发出 `UnsupportedOperationException` 的 `Flux`。

#### 迁移 {#migration-21}

如果您的自定义 `TranscriptionModel` 需要支持流式转录，请覆盖 `stream(AudioTranscriptionPrompt)` 方法。
您可以提供原生流式实现，或将同步 `call()` 结果包装在单元素 `Flux` 中：

```java
public class CustomTranscriptionModel implements TranscriptionModel {

    @Override
    public AudioTranscriptionResponse call(AudioTranscriptionPrompt prompt) {
        // ...
    }

    @Override
    public Flux<AudioTranscriptionResponse> stream(AudioTranscriptionPrompt prompt) {
        // Wrap the synchronous call result as a single-element Flux
        return Flux.just(call(prompt));
    }
}
```

如果不需要流式传输，则不需要任何操作 - 默认实现会自动继承。

### Media Builder: 类型化 `content()` 重载替换 `chatResponse()` {#media-builder-typed-322-overloads-replace-323}

`Media.Builder.data(Object)` 已被类型化重载替换：`data(byte[])`、`data(String)`、`data(URI)`、`data(URL)` 和 `data(Resource)`。

#### 影响 {#impact-27}

使用静态类型为 `Object` 的参数调用 `.data(...)` 的代码不再编译 - 没有匹配的重载。

#### 迁移 {#migration-22}

在调用 `.data(...)` 之前收窄到具体类型：

```java
// Before
Object data = getMediaData();
Media.builder().mimeType(mimeType).data(data).build();

// After
Object data = getMediaData();
if (data instanceof byte[] bytes) {
    Media.builder().mimeType(mimeType).data(bytes).build();
}
else if (data instanceof String s) {
    Media.builder().mimeType(mimeType).data(s).build();
}
```

### 工具解析回退默认禁用 {#tool-resolution-fallback-disabled-by-default}

默认情况下已禁用解析和执行注册为 bean 但未附加到请求的工具的回退。
以前，当 Model 为未附加到请求的工具返回工具调用时，`DefaultToolCallingManager` 回退到应用程序范围的 `ToolCallbackResolver`（由应用程序上下文中的每个 `ToolCallback` bean 支持）并执行解析的工具。
从 2.0.1 开始，附加到请求的工具 - 通过 `.tools(...)`、`.defaultTools(...)` 或 `ToolCallingChatOptions.toolCallbacks(...)` - 是该请求可以执行的唯一工具。

要恢复先前的行为，请重新启用解析回退：

```properties
spring.ai.tools.resolution.fallback.enabled=true
```

直接构建 `ToolCallingManager` 时，请改用 builder 开关：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .toolCallbackResolver(toolCallbackResolver)
    .resolutionFallbackEnabled(true) // 默认为 false
    .build();
```

详见 [工具解析](/spring/spring-ai/api/tools#tool-resolution)。

## 升级到 2.0.0 {#upgrading-to-2-0-0}

本节介绍从 Spring AI 1.1.x 升级到 2.0.0 时的所有破坏性更改和迁移步骤。

### Advisors {#advisors-2}

#### `ContentFilteredException` 重命名为 `FILTERED` {#324-renamed-to-325}

`spring-ai-advisors-vector-store` 模块已重命名为 `spring-ai-vector-store-advisor`，以更好地与其他 Spring AI 模块的命名约定保持一致。

#### 新增: `maxRepeatAttempts` 自动配置和 Starter {#new-326-auto-configuration-and-starter}

现在提供 Spring Boot 自动配置（`spring-ai-autoconfigure-tool-search-advisor`）和匹配的 starter（`spring-ai-starter-tool-search-advisor`）。
启用后，`ToolSearchToolCallingAdvisor` 在自动配置的 `ChatClient` 中替换默认的 `ToolCallingAdvisor`，将每次调用发送给 LLM 的工具定义限制为仅最相关的工具（通过关键字或语义搜索）。

通过添加 starter 并设置属性来启用：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true

# Choose the index type: regex (default), lucene, or vector
spring.ai.chat.client.tool-search-advisor.tool-index-type=regex
```

`regex` 索引不需要额外的依赖。
`lucene` 索引需要类路径上有 `org.apache.lucene:lucene-core`。
`vector` 索引需要 `VectorStore` bean（类路径上有 `spring-ai-vector-store`）。

#### 变更: `ChatMemory` 默认值 {#changed-327-default-value}

`Advisor.DEFAULT_CHAT_MEMORY_PRECEDENCE_ORDER` 从 `Ordered.HIGHEST_PRECEDENCE + 1000` 更改为 `Ordered.HIGHEST_PRECEDENCE + 200`，将 memory advisor 置于其默认顺序*在* `ToolCallingAdvisor`（`HIGHEST_PRECEDENCE + 300`）*之外*。

`ToolCallingAdvisor` 现在默认在内部跨工具调用迭代管理对话历史。memory advisor 仅存储最终的用户/助手交换，从不将工具调用消息写入 `ChatMemoryRepository`。这是正确的默认值，因为大多数仓库实现不支持这些消息类型。

如果您需要在循环*内部*使用 memory（例如使用 `InMemoryChatMemoryRepository`），请显式将 advisor 顺序设置为高于 `ToolCallingAdvisor.DEFAULT_ORDER` 并调用 `.disableInternalConversationHistory()`：

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .disableInternalConversationHistory()
    .build();
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .advisorOrder(Ordered.HIGHEST_PRECEDENCE + 400)
    .build();
```

::: tip 提示
从 2.1.0 开始，[session memory](/spring/spring-ai/api/session) 取代 `ChatMemory`：它保留工具调用消息，默认在工具循环内运行，并从对话的回合感知视图构建每个提示。参见 [迁移到 Session Memory](/spring/spring-ai/api/chat-memory#chat-memory-migration)。
:::

### 工具调用 {#tool-calling-1x-to-2x}

#### 已移除: `MessageWindowChatMemory` 中的 `ChatMemory` {#removed-328-from-329}

`internalToolExecutionEnabled` 选项已从 `ToolCallingChatOptions` 和所有提供者特定的 `ChatOptions` 类（例如 `OpenAiChatOptions`、`AnthropicChatOptions`）中移除。相应的 Spring Boot 配置属性 `spring.ai.<provider>.chat.internal-tool-execution-enabled` 也已移除。

##### 影响 {#impact-28}

设置 `.internalToolExecutionEnabled(false)` 以选择用户控制的工具执行的代码将无法编译。
设置 `.internalToolExecutionEnabled(true)`（显式启用内部循环）的代码将无法编译，它所暗示的行为不再存在 - 每个 Model 的内部工具执行已从所有 `ChatModel` 实现中移除。

##### 迁移 {#migration-23}

移除所有对 `.internalToolExecutionEnabled(...)` 的调用。推荐的方法是：

- **通过 `ChatClient` 使用 `ToolCallingAdvisor`**（推荐）- 当存在工具时自动注册；不需要标志。
- **通过 `ChatModel` 直接进行用户控制的循环** - 简单地在没有 `ToolCallingAdvisor` 的情况下调用 `ChatModel`。工具调用不会自动执行；自己检查 `chatResponse.hasToolCalls()` 并使用 `ToolCallingManager` 驱动循环。

```java
// Before
ChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new MyTools()))
    .internalToolExecutionEnabled(false)   // <-- remove this line
    .build();

// After
ChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new MyTools()))
    .build();
```

#### 已移除: `ChatMemoryRepository` 和 `InMemoryChatMemoryRepository` {#removed-330-and-331}

`ToolExecutionEligibilityPredicate`（自 2.0.0 起已弃用）及其默认实现 `DefaultToolExecutionEligibilityPredicate` 已被移除。这些接口将基于选项的策略检查（`internalToolExecutionEnabled`）与响应检查（`hasToolCalls()`）结合在一起。由于基于选项的标志已消失，在 `ChatModel` 级别没有替代品。

##### 迁移 {#migration-24}

如果您实现了 `ToolExecutionEligibilityPredicate` 来自定义工具执行触发的时机，请迁移到 `ToolExecutionEligibilityChecker`（见下文）并将其提供给 `ToolCallingAdvisor`。

#### 新增: [ 中的 `MessageChatMemoryAdvisor` {#new-332-in-333}

`ToolExecutionEligibilityChecker`（`Function<ChatResponse, Boolean>`）现在可以在 `ToolCallingAdvisor.Builder` 上设置，以自定义工具调用循环迭代的时机。默认值是 `chatResponse -> chatResponse != null && chatResponse.hasToolCalls()`。

这是提供者特定停止原因逻辑的扩展点（例如除了工具调用存在之外还检查完成原因）：

```java
ToolCallingAdvisor advisor = ToolCallingAdvisor.builder()
    .toolExecutionEligibilityChecker(response ->
        response != null && response.hasToolCalls()
            && !"stop".equals(response.getResult().getMetadata().getFinishReason()))
    .build();
```

Spring Boot 用户可以提供 `ToolExecutionEligibilityChecker` bean；它将被自动配置的 `ToolCallingAdvisor.Builder` 自动拾取：

```java
@Bean
ToolExecutionEligibilityChecker myChecker() {
    return response -> response != null && response.hasToolCalls();
}
```

#### 新增: ](/spring/spring-ai/api/session) 属性 {#new-334-property}

新的 `spring.ai.chat.client.tool-calling.enabled` 属性（默认 `true`）控制 `ToolCallingAdvisor` 是否由自动配置的 `ChatClient` 自动注册。
将其设置为 `false` 以禁用所有调用的自动工具执行 - 工具仍然作为定义发送到 AI Model，但工具调用响应不会自动执行。

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

这是在每个单独调用上使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 的全局替代方案。

#### 已移除: Advisor Builder 和自动配置中的 [ {#removed-335-from-advisor-builders-and-auto-configuration}

`streamToolCallResponses` 选项已从 `ToolCallingAdvisor.Builder`、`ToolCallAdvisor.Builder` 和 `ToolSearchToolCallingAdvisor.Builder` 以及它们相应的 Spring Boot 自动配置属性中移除：

- `spring.ai.chat.client.tool-calling.stream-tool-call-responses`
- `spring.ai.chat.client.tool-search-advisor.stream-tool-call-responses`

##### 原因 {#why}

当 `streamToolCallResponses=true` 时，中间工具调用请求块被流式传输到下游，但配对的 `ToolResponseMessage`（发送回 LLM）没有。
任何记录这些块的下游 memory advisor 都会收到没有相应工具响应的工具调用请求，产生损坏的对话历史。
该设计缺陷无法在不引入对 `ChatClientResponse` 的破坏性更改的情况下修复，因此该选项已完全移除。

##### 影响 {#impact-29}

- 在 advisor builder 上调用 `.streamToolCallResponses(true)` 或 `.streamToolCallResponses(false)` 的任何代码都将无法编译。
- 任何针对已移除属性的 `application.properties` 或 `application.yml` 条目都会被静默忽略。

##### 迁移 {#migration-25}

从您的 builder 链中移除所有对 `.streamToolCallResponses(...)` 的调用：

```java
// Before
var advisor = ToolCallingAdvisor.builder()
    .streamToolCallResponses(true)   // <-- remove this line
    .build();

// After
var advisor = ToolCallingAdvisor.builder().build();
```

要获得工具调用循环每次迭代的可见性 - 这是 `streamToolCallResponses=true` 旨在解决的用例 - 请选择退出自动注册的 advisor 并使用 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 手动驱动循环：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();
ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

String question = "What is the weather in Amsterdam and Paris?";
Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

ChatClientResponse response = chatClient.prompt()
    .user(question)
    .options(chatOptions)
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .chatClientResponse();

while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    // inspect or forward the tool-call chunk here before executing
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatClient.prompt()
        .messages(result.conversationHistory())
        .options(chatOptions)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
// forward or process the final answer here
```

有关包含流式路径的完整示例，参见 [用户控制的工具执行 - 使用 ChatClient](/spring/spring-ai/api/tools#user-controlled-tool-execution)。

#### 已移除: ](/spring/spring-ai/api/chat-memory#chat-memory-migration) 中的内部工具执行循环 {#removed-internal-tool-execution-loop-in-336}

在 Spring AI 1.x 中，每个 `ChatModel` 实现都包含其自己的内部工具执行循环：使用工具调用 `chatModel.call(prompt)` 会执行响应中的任何工具调用并自动重新调用 Model，循环直到 Model 产生非工具调用响应。

在 2.0 中，此内部循环已从每个 `ChatModel` 实现（OpenAI、Anthropic、Ollama、DeepSeek、Bedrock、MiniMax、Mistral、Google GenAI）中移除。`ChatModel.call(prompt)` 和 `ChatModel.stream(prompt)` 现在返回 Model 的原始响应 - 工具调用不会自动执行。

##### 影响 {#impact-30}

直接使用工具调用 `ChatModel` 并依赖自动执行的代码现在在响应中收到 Model 的工具调用请求，但不会被执行。

##### 迁移 {#migration-26}

对于大多数应用程序，请切换到 `ChatClient`。自动注册的 `ToolCallingAdvisor` 为您运行循环：

```java
ChatClient.create(chatModel)
    .prompt(question)
    .tools(new MyTools())
    .call()
    .content();
```

当您确实需要直接使用 `ChatModel`（自定义编排器、基础设施代码）时，请使用 `ToolCallingManager` 手动驱动循环。参见 [ChatModel 工具调用：手动驱动循环](/spring/spring-ai/api/tools/chatmodel-tool-calling#driving-the-loop-manually)。

#### 已移除: `MemoryAdvisor.CONVERSATION_ID` 和 `ChatMemory.CONVERSATION_ID` {#removed-337-and-338}

`SpringBeanToolCallbackResolver` 和 `toolNames()` API - 它们按名称从裸 `Function`/`Supplier`/`Consumer` bean 解析工具 - 已被移除。工具现在必须注册为显式的 `ToolCallback` 实例或 `@Tool` 注解的对象。

##### 影响 {#impact-31}

声明 `Function` bean 并通过 `toolNames(...)` 按名称引用它们的代码将无法编译或解析。

##### 迁移 {#migration-27}

直接声明 `ToolCallback` bean（对于函数风格的工具，使用 `FunctionToolCallback.builder()`）：

```java
// Before (1.x) — bare Function bean resolved by name
@Bean
@Description("Get the weather in location")
Function<WeatherRequest, WeatherResponse> currentWeather() {
    return weatherService::getWeather;
}
chatClient.prompt().toolNames("currentWeather"); // no longer exists

// After (2.0) — explicit ToolCallback bean
@Bean
ToolCallback currentWeather() {
    return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
        .description("Get the weather in location")
        .inputType(WeatherRequest.class)
        .build();
}

@Autowired ToolCallback currentWeather;

chatClient.prompt()
    .user("What's the weather in Copenhagen?")
    .tools(currentWeather)
    .call()
    .content();
```

Method-based tools can also be declared with `@Tool`:

```java
class WeatherTools {
    @Tool(description = "Get the weather in location")
    WeatherResponse currentWeather(WeatherRequest request) {
        return weatherService.getWeather(request);
    }
}

chatClient.prompt().tools(new WeatherTools()).call().content();
```

#### 重命名: `getConversationId(context)` → `BaseChatMemoryAdvisor` {#renamed-339-340}

递归工具调用 advisor 类已被重命名以提高精确性。如果您直接引用了 `ToolCallAdvisor`（例如通过注册自定义实例或扩展它），请将引用更新为 `ToolCallingAdvisor`。

```java
// 之前 (1.x)
var advisor = ToolCallAdvisor.builder()...;

// 之后 (2.0)
var advisor = ToolCallingAdvisor.builder()...;
```

#### 重命名: `MemoryAdvisor` API → `BaseChatMemoryAdvisor` API {#renamed-341-api-342-api}

Spring AI 1.0 引入了 `ToolCallback` 作为旧 `FunctionCallback` API 的替代品；2.0 完全移除了已弃用的 `FunctionCallback` 类型和方法。术语现在一致 - 到处都是 "tools"，没有 "functions"。

如果您从仍使用旧 `FunctionCallback` API 的版本升级：

| Before (legacy) | After (2.0) |
| --- | --- |
| `FunctionCallback` | `ToolCallback` |
| `FunctionCallback.builder().function(name, fn)` | `FunctionToolCallback.builder(name, fn)` |
| `FunctionCallback.builder().method(...)` | `MethodToolCallback.builder()` with `ToolDefinition` |
| `FunctionCallingOptions` | `ToolCallingChatOptions` |
| `FunctionCallingOptions.builder().functionCallbacks(...)` | `ToolCallingChatOptions.builder().toolCallbacks(...)` |
| `ChatClient.Builder#defaultFunctions(...)` | `ChatClient.Builder#defaultTools(...)` |
| `ChatClient.prompt().functions(...)` | `ChatClient.prompt().tools(...)` |

Examples:

```java
// Before — function-style callback
FunctionCallback.builder()
    .function("getCurrentWeather", new MockWeatherService())
    .description("Get the weather in location")
    .inputType(MockWeatherService.Request.class)
    .build();

// After — explicit ToolCallback via FunctionToolCallback
FunctionToolCallback.builder("getCurrentWeather", new MockWeatherService())
    .description("Get the weather in location")
    .inputType(MockWeatherService.Request.class)
    .build();
```

```java
// Before — defaultFunctions in builder
ChatClient.builder(chatModel)
    .defaultFunctions(
        FunctionCallback.builder()
            .function("WeatherInfo", new MockWeatherService())
            .description("Get the current weather")
            .inputType(MockWeatherService.Request.class)
            .build())
    .build();

// After — defaultTools in builder
ChatClient.builder(chatModel)
    .defaultTools(
        FunctionToolCallback.builder("WeatherInfo", new MockWeatherService())
            .description("Get the current weather")
            .inputType(MockWeatherService.Request.class)
            .build())
    .build();
```

```java
// Before — per-call functions()
chatClient.prompt()
    .user("...")
    .functions(callback)
    .call();

// After — per-call tools()
chatClient.prompt()
    .user("...")
    .tools(callback)
    .call();
```

对于新代码，优先使用声明式 `@Tool` 注解 - 参见 [定义工具](/spring/spring-ai/api/tools#defining-tools)。

### JDBC Chat Memory `VectorStoreChatMemoryAdvisor` 列 {#jdbc-chat-memory-343-column}

`JdbcChatMemoryRepository` 模式添加了一个 `sequence_id BIGINT` 列，用于确定对话中的消息顺序。以前，排序依赖于 `timestamp` 列，但 `TIMESTAMP` 精度因数据库而异 - 在 MySQL 和 MariaDB 上，默认精度是一秒，因此在同一秒内保存的消息以非确定性顺序返回。专用整数序列在每个支持的数据库中排序相同。

`timestamp` 列被保留。它现在存储消息创建时间，并在消息元数据中以 `JdbcChatMemoryRepository.CONVERSATION_TS` 键（`java.time.Instant`）公开，因此应用程序可以显示消息的创建时间。时间戳在保存时被保留：重新保存对话会保留每条现有消息的原始创建时间。

#### 影响 {#impact-32}

- `SPRING_AI_CHAT_MEMORY` 表增加了一个 `sequence_id` 列（`BIGINT`，或 Oracle 上的 `NUMBER(19)` 和 SQLite 上的 `INTEGER`）和一个 `SPRING_AI_CHAT_MEMORY_CONVERSATION_ID_SEQUENCE_ID_IDX` 索引。`timestamp` 列及其索引保持不变。
- Spring AI 1.x 创建的现有表在工作之前需要新列，因为消息现在按 `sequence_id` 排序。
- 从仓库读取的消息现在在元数据中携带其创建时间戳。因为元数据不同，检索到的消息不再等于（`Message.equals`）代码中构造的其他相同消息。按值比较消息或在集合或映射中依赖消息标识的代码应考虑到这一点。

#### 迁移 {#migration-28}

更改是添加性的：添加新列并从现有的每对话顺序回填它。不会丢失数据，`timestamp` 列保持不变。对于 PostgreSQL：

```sql
ALTER TABLE SPRING_AI_CHAT_MEMORY ADD COLUMN sequence_id BIGINT;

WITH ordered AS (
    SELECT ctid, ROW_NUMBER() OVER (PARTITION BY conversation_id ORDER BY "timestamp") - 1 AS seq
    FROM SPRING_AI_CHAT_MEMORY
)
UPDATE SPRING_AI_CHAT_MEMORY t
SET sequence_id = o.seq
FROM ordered o
WHERE t.ctid = o.ctid;

ALTER TABLE SPRING_AI_CHAT_MEMORY ALTER COLUMN sequence_id SET NOT NULL;

CREATE INDEX SPRING_AI_CHAT_MEMORY_CONVERSATION_ID_SEQUENCE_ID_IDX
ON SPRING_AI_CHAT_MEMORY(conversation_id, sequence_id);
```

根据您的数据库调整标识符引用和行标识表达式（上面的 `ctid`）。`ROW_NUMBER() OVER (PARTITION BY conversation_id ORDER BY <timestamp>)` 模式在每个支持的引擎上重现现有的每对话顺序。或者，由于 Chat Memory 保存的是最近的对话上下文而不是永久历史记录，您可以从更新的 `schema-<platform>.sql` 脚本中删除并重新创建表。

### Options 不可变性和默认值 {#options-immutability-and-default-values}

#### Options 的严格不可变性 {#strict-immutability-for-options}

Options 类（如 `ChatOptions`、`EmbeddingOptions` 等）现在是严格不可变的。
Options 中的集合（如 `toolCallbacks`、`stopSequences`、`customHeaders`）现在存储为不可修改的集合。
此外，现在使用可空集合而不是空集合来更好地表示值的缺失。

##### 影响 {#impact-33}

- `ChatOptions#copy()` 和 `*Options#fromOptions(*Options)` 方法已被移除，因为 options 现在是严格不可变的。
- 修改 options getter 返回的集合将抛出 `UnsupportedOperationException`。

##### 迁移 {#migration-29}

要创建 options 实例的修改副本，请使用 `mutate()` 方法而不是 `copy()` 或 `fromOptions()`：

```java
// Before
OllamaChatOptions options = originalOptions.copy();
options.setFoo("...");

// After
OllamaChatOptions options = originalOptions.mutate()
        .foo("...")
        .build();
```

#### 默认值移至 Options 构造函数 {#default-values-moved-to-options-constructors}

Options 的默认值（如默认 Model 名称、温度等）已从 `Model` 实现和 `*Properties` 配置类移至 options 构造函数本身。
`*Properties` 类中的默认配置属性已被移除，因为它们不再需要，应该与 options 级别的默认值一致。

##### 影响 {#impact-34}

- `ChatModel#getDefaultOptions()` 已弃用，推荐使用 `ChatModel#getOptions()`。
- 默认值不再在 `*Properties` 类中重复。

##### 迁移 {#migration-30}

检索 Model 的默认 options 时，使用 `getOptions()` 而不是 `getDefaultOptions()`：

```java
// Before
ChatOptions options = chatModel.getDefaultOptions();

// After
ChatOptions options = chatModel.getOptions();
```

#### 配置属性扁平化 {#configuration-properties-flattening}

基于上述 chat 配置更改，所有其他 Model（Embedding、Image、Audio、Moderation、OCR 等）的配置属性不再使用 `.options` 前缀。
例如，以前的 `spring.ai.openai.embedding.options.model` 现在是 `spring.ai.openai.embedding.model`。
为 `.options` 变体提供了弃用的配置属性，以确保更平滑的迁移体验。

##### 影响 {#impact-35}

- `*Properties` 类中的 `getOptions()` 方法已弃用。
- `*Properties` 中的嵌套 `Options` 类已弃用。
- `toOptions()` 方法已从嵌套 `Options` 类移至根 `*Properties` 类。

##### 迁移 {#migration-31}

更新您的 `application.properties` 或 `application.yml` 以从属性键中移除 `.options` 段。

```properties
# 之前
spring.ai.openai.embedding.options.model=text-embedding-3-small

# 之后
spring.ai.openai.embedding.model=text-embedding-3-small
```

在 Java 代码中，直接使用根 properties 类访问 options 或调用 `toOptions()`：

```java
// Before
String model = properties.getOptions().getModel();
OpenAiEmbeddingOptions options = properties.getOptions().toOptions();

// After
String model = properties.getModel();
OpenAiEmbeddingOptions options = properties.toOptions();
```

#### Options Builder 中 `SafeGuardAdvisor` 重命名为 `GuardrailRefusal.FINISH_REASON` {#renamed-344-to-345-in-options-builders}

各种 `*Options` 和配置属性类中的 `N()` builder 方法已重命名为 `n()` 以符合 Java 命名约定。

##### 影响 {#impact-36}

- 在这些 builder 上调用 `.N(value)` 的任何 Java 代码都将无法编译。

##### 迁移 {#migration-32}

更新您的代码以调用 `.n(value)`。

```java
// 之前
OpenAiChatOptions.builder().N(1).build();

// 之后
OpenAiChatOptions.builder().n(1).build();
```

### Ollama {#ollama}

#### 重命名: `guardrailRefusal` 为 `GuardrailRefusal.isRefusal(chatResponse)` {#renamed-346-to-347}

`spring.ai.ollama.chat.think-option` 配置属性已重命名为 `spring.ai.ollama.chat.think`。

相应地更新您的 `application.properties` 或 `application.yml`：

```properties
# 之前
spring.ai.ollama.chat.think-option=true

# 之后
spring.ai.ollama.chat.think=true
```

### Minimax 专用支持被 Anthropic 支持取代 {#minimax-dedicated-support-superseded-by-anthropic-support}

Minimax 专用支持已被移除，改为使用 [Minimax 自己推荐的](https://platform.minimax.io/docs/api-reference/text-anthropic-api) Anthropic 支持。
请改用 Spring AI Anthropic 支持，使用 `\https://api.minimax.io/anthropic` 基础 URL 和 MiniMax Model 进行配置。
不再支持 Embedding。

### JSON 实用工具重构 {#json-utilities-refactoring}

#### 新增: `GuardrailRefusal.generation(text)` 和更新的 [ {#new-348-and-updated-349}

在 `spring-ai-commons` 中引入了新的 `JsonHelper` 类，作为执行 JSON 序列化和反序列化的规范方式。
它是可实例化的，接受自定义 `JsonMapper`，使得按用例自定义 JSON 行为变得简单。
`JacksonUtils` 增加了新的 `getDefaultJsonMapper()` 静态方法，返回共享的、预配置的 `JsonMapper` 实例。

`JsonHelper` 集中了以前分散在 `JsonParser`、`ModelOptionsUtils` 和 `McpJsonParser` 中的 JSON 操作。
默认构造函数使用来自 `JacksonUtils.getDefaultJsonMapper()` 的共享映射器。
如果您需要不同的序列化设置，请注入自定义 `JsonMapper`：

```java
// Default — uses the shared JsonMapper from JacksonUtils
JsonHelper jsonHelper = new JsonHelper();

// Custom — supply your own JsonMapper
JsonMapper myMapper = JsonMapper.builder()
    .addModule(new JavaTimeModule())
    .build();
JsonHelper customHelper = new JsonHelper(myMapper);
```

#### 已弃用: ](/spring/spring-ai/api/advisors) {#deprecated-350}

`JsonParser`（在 `org.springframework.ai.util.json` 中）已弃用并将被移除。所有方法现在都委托给 `JsonHelper`。

##### 影响 {#impact-37}

调用 `JsonParser` 方法的代码将在编译时看到弃用警告。

##### 迁移 {#migration-33}

| 之前 | 之后 |
| --- | --- |
| `JsonParser.getJsonMapper()` | `JacksonUtils.getDefaultJsonMapper()` |
| `JsonParser.fromJson(json, MyType.class)` | `jsonHelper.fromJson(json, MyType.class)` |
| `JsonParser.fromJson(json, type)` | `jsonHelper.fromJson(json, type)` |
| `JsonParser.toJson(object)` | `jsonHelper.toJson(object)` |
| `JsonParser.toTypedObject(value, type)` | `jsonHelper.convertToTypedObject(value, type)` |

#### 已移除: `content()` 中的 JSON 方法 {#removed-json-methods-from-351}

`ModelOptionsUtils` 的以下成员已被移除，因为 Model options 不再直接依赖 Jackson。

| 已移除的成员 | 替代 |
| --- | --- |
| `ModelOptionsUtils.JSON_MAPPER` | `JacksonUtils.getDefaultJsonMapper()` |
| `ModelOptionsUtils.jsonToMap(String)` | `jsonHelper.fromJsonToMap(json)` |
| `ModelOptionsUtils.jsonToObject(String, Class<T>)` | `jsonHelper.fromJson(json, type)` |
| `ModelOptionsUtils.toJsonString(Object)` | `jsonHelper.toJson(object)` |
| `ModelOptionsUtils.toJsonStringPrettyPrinter(Object)` | `JacksonUtils.getDefaultJsonMapper().writerWithDefaultPrettyPrinter().writeValueAsString(object)` |
| `ModelOptionsUtils.getJsonSchema(Type, boolean)` | `JsonSchemaUtils.getJsonSchema(type, toUpperCase)` |
| `ModelOptionsUtils.getJsonSchema(Type)` | `JsonSchemaUtils.getJsonSchema(type)` |
| `ModelOptionsUtils.toUpperCaseTypeValues(ObjectNode)` | `JsonSchemaUtils.toUpperCaseTypeValues(node)` |

##### 影响 {#impact-38}

引用已移除字段或方法的代码将无法编译。

##### 迁移 {#migration-34}

```java
// Before
import org.springframework.ai.model.ModelOptionsUtils;

Map<String, Object> map = ModelOptionsUtils.jsonToMap(jsonString);
String json = ModelOptionsUtils.toJsonString(myObject);
JsonMapper mapper = ModelOptionsUtils.JSON_MAPPER;

// After
import org.springframework.ai.util.JsonHelper;
import org.springframework.ai.util.JacksonUtils;

private static final JsonHelper jsonHelper = new JsonHelper();

Map<String, Object> map = jsonHelper.fromJsonToMap(jsonString);
String json = jsonHelper.toJson(myObject);
JsonMapper mapper = JacksonUtils.getDefaultJsonMapper();
```

#### 已移除: `chatResponse()` {#removed-352}

`McpJsonParser`（在 `org.springframework.ai.mcp.annotation.method.tool.utils` 中）已被删除。
其功能现在由 `JsonHelper` 覆盖。

##### 迁移 {#migration-35}

| 之前 | 之后 |
| --- | --- |
| `McpJsonParser.toMap(object)` | `jsonHelper.convertToMap(object)` |
| `McpJsonParser.fromMap(map, MyType.class)` | `jsonHelper.convertFromMap(map, MyType.class)` |
| `McpJsonParser.fromMap(map, typeReference)` | `jsonHelper.convertFromMap(map, parameterizedTypeReference)` |

### MCP Elicitation API: `stream()` 被 `ChatClient.entity(...)` 替换 {#mcp-elicitation-api-353-replaced-by-354}

`McpAsyncRequestContext` 和 `McpSyncRequestContext` 中以前接受 `tools.jackson.core.type.TypeReference<T>` 的 `elicit(...)` 重载现在接受 `org.springframework.core.ParameterizedTypeReference<T>`。

#### 影响 {#impact-39}

使用 Jackson `TypeReference` 调用这些方法的任何代码都将无法编译。

受影响的方法签名：

- `McpAsyncRequestContext.elicit(TypeReference<T>)`
- `McpAsyncRequestContext.elicit(Consumer<ElicitationSpec>, TypeReference<T>)`
- `McpSyncRequestContext.elicit(TypeReference<T>)`
- `McpSyncRequestContext.elicit(Consumer<ElicitationSpec>, TypeReference<T>)`

#### 迁移 {#migration-36}

将 Jackson `TypeReference` 匿名类替换为 Spring `ParameterizedTypeReference` 匿名类：

```java
// Before
import tools.jackson.core.type.TypeReference;

Mono<StructuredElicitResult<Map<String, Object>>> result =
    context.elicit(e -> e.message("Please fill in the form"),
        new TypeReference<Map<String, Object>>() {});

// After
import org.springframework.core.ParameterizedTypeReference;

Mono<StructuredElicitResult<Map<String, Object>>> result =
    context.elicit(e -> e.message("Please fill in the form"),
        new ParameterizedTypeReference<Map<String, Object>>() {});
```

同样的更改适用于 `McpSyncRequestContext`：

```java
// 之前
StructuredElicitResult<Person> result =
    context.elicit(e -> e.message("Provide your details"),
        new TypeReference<Person>() {});

// 之后
StructuredElicitResult<Person> result =
    context.elicit(e -> e.message("Provide your details"),
        new ParameterizedTypeReference<Person>() {});
```

### Google GenAI Embedding: `GuardrailRefusalException` 包更改 {#google-genai-embedding-355-package-change}

`GoogleGenAiEmbeddingConnectionDetails` 已从 `org.springframework.ai.google.genai` 移至 `org.springframework.ai.google.genai.embedding`。

#### 影响 {#impact-40}

直接导入 `GoogleGenAiEmbeddingConnectionDetails` 的任何代码都将无法编译。

#### 迁移 {#migration-37}

更新导入语句：

```java
// 之前
import org.springframework.ai.google.genai.GoogleGenAiEmbeddingConnectionDetails;

// 之后
import org.springframework.ai.google.genai.embedding.GoogleGenAiEmbeddingConnectionDetails;
```

### ChatClient 工具调用 {#chatclient-tool-calling}

#### 自动 `ContentFilteredException` 注册 {#automatic-356-registration}

`ChatClient` 现在始终在 advisor 链中自动注册 `ToolCallingAdvisor`（除非显式禁用），因此 Model 请求的工具调用会自动处理，无论工具是静态配置还是在运行时由另一个 advisor 注入。

##### 影响 {#impact-41}

已经显式添加 `ToolCallingAdvisor` 的现有代码将在链中有两次 advisor - 一次来自显式添加，一次来自自动注册。

##### 迁移 {#migration-38}

从链中移除显式的 `ToolCallingAdvisor`，让自动注册处理它。如果您需要自定义配置，请在 `ChatClient` 构建时提供预配置的 `ToolCallingAdvisor.Builder`（参见 [自定义默认 ToolCallingAdvisor](/spring/spring-ai/api/chatclient#_customizing_the_default_toolcallingadvisor) 部分），或禁用自动注册并手动注册 advisor：

```java
// Before — manual registration
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .advisors(ToolCallingAdvisor.builder().build())
    .call().content();

// After — auto-registration handles it; no explicit advisor needed
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .call().content();

// Or, to keep full control, disable auto-registration explicitly
chatClient.prompt("What's the weather?")
    .tools(weatherTool)
    .advisors(
        AdvisorParams.toolCallingAdvisorAutoRegister(false),
        ToolCallingAdvisor.builder().build()
    )
    .call().content();
```

#### 新增: `ListOutputConverter` 标记接口 {#new-357-marker-interface}

添加了 `ToolAdvisor` 标记接口。`ToolCallingAdvisor` 实现它。`DefaultChatClient` 检查此标记以决定是否自动注册 `ToolCallingAdvisor` - 如果链中的任何 advisor 已经实现了 `ToolAdvisor`，则跳过自动注册。

拥有工具调用生命周期的自定义 advisor 应该实现 `ToolAdvisor` 以防止自动添加重复的 `ToolCallingAdvisor`。

#### 新增: `ChatClient.responseEntity(...)` 标记接口 {#new-358-marker-interface}

添加了 `MemoryAdvisor` 标记接口。`BaseChatMemoryAdvisor` 现在扩展它。`DefaultChatClient` 使用此标记检测下游 memory advisor，并在存在时禁用 `ToolCallingAdvisor` 的内部对话历史。

不扩展 `BaseChatMemoryAdvisor` 但应该与工具调用自动注册逻辑集成的自定义 memory advisor 应该实现 `MemoryAdvisor`。

#### 新增: 自定义 `StructuredOutputValidationAdvisor` 配置的 `null` 重载 {#new-359-overload-for-custom-360-configuration}

新的 5 参数 `ChatClient.builder()` 静态方法和匹配的 `DefaultChatClientBuilder` 构造函数接受 `ToolCallingAdvisor.Builder<?>` 来配置自动注册期间使用的 advisor：

```java
ChatClient chatClient = ChatClient
    .builder(chatModel, observationRegistry, null, null,
            ToolCallingAdvisor.builder().toolCallingManager(myToolCallingManager))
    .build();
```

Spring Boot 用户应该优先使用以下选项之一：

- 设置 `spring.ai.chat.client.tool-calling.advisor-order` 来控制 advisor 在链中的位置。
- 声明 `ToolCallingAdvisor.Builder<?>` bean 以完全替换自动配置的 builder（通过 `@ConditionalOnMissingBean` 抑制）。

#### 已移除: `BaseAdvisor` 上的 `SemanticCacheAdvisor` Consumer API {#removed-361-consumer-api-on-362}

`tools(Consumer<ToolSpec>)` / `defaultTools(Consumer<ToolSpec>)` API 和 `ChatClient.ToolSpec` 接口已被移除。`tools(Object...)` / `defaultTools(Object...)` 方法现在直接接受 `ToolCallback`、`ToolCallbackProvider`、`@Tool` 注解的 POJO 实例以及这些类型的任何集合或数组。上下文通过专用的 `toolContext()` / `defaultToolContext()` 方法单独设置。

##### 迁移 {#migration-39}

```java
// 之前
chatClient.prompt()
    .tools(t -> t.callbacks(myCallback).context("tenantId", "acme"))
    .call().content();

// 之后
chatClient.prompt()
    .tools(myCallback)
    .toolContext(Map.of("tenantId", "acme"))
    .call().content();
```

`ChatClientRequestSpec` 上的单独 `toolCallbacks()` 方法和 `ChatClient.Builder` 上的 `defaultToolCallbacks()` 已弃用，推荐使用 `tools(Object...)` / `defaultTools(Object...)`。

#### 变更: `after` 抛出 `SafeGuardAdvisor` 而不是 `GuardrailRefusalException` {#changed-363-throws-364-instead-of-365}

`MethodToolCallbackProvider` 现在在两种情况下抛出 `IllegalArgumentException`（而不是 `IllegalStateException`）：

- 当工具对象没有 `@Tool` 注解的方法时。
- 当多个工具对象产生具有重复名称的回调时。

##### 影响 {#impact-42}

从 `MethodToolCallbackProvider`（直接或通过 `ToolCallbacks.from()`）捕获 `IllegalStateException` 的代码必须更新。

```java
// 之前
try {
    ToolCallbacks.from(myObject);
}
catch (IllegalStateException e) { ... }

// 之后
try {
    ToolCallbacks.from(myObject);
}
catch (IllegalArgumentException e) { ... }
```

#### 已移除: Spring Bean 工具解析 (`entity(...)`) {#removed-spring-bean-tool-resolution-366}

`SpringBeanToolCallbackResolver` 和声明裸 `Function` / `Supplier` / `Consumer` bean 并通过 `toolNames()` 按名称引用它们的模式已被移除。`toolNames()` 方法已从所有 chat options 类和 `ChatClient` 中移除。

##### 迁移 {#migration-40}

直接声明 `ToolCallback` bean 而不是原始函数式 bean：

```java
// Before — bare Function bean resolved by name at runtime
@Bean
@Description("Get the weather in location")
Function<WeatherRequest, WeatherResponse> currentWeather() {
    return weatherService::getWeather;
}

// After — explicit ToolCallback bean
@Bean
ToolCallback currentWeather() {
    return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
        .description("Get the weather in location")
        .inputType(WeatherRequest.class)
        .build();
}
```

然后直接使用 `tools()` 注册 bean：

```java
chatClient.prompt("What's the weather like in Copenhagen?")
    .tools(currentWeather)
    .call().content();
```

或者，使用 `@Tool` 注解的方法进行声明式方法（参见 [Tools API](/spring/spring-ai/api/tools)）。

### Cloud Bindings {#cloud-bindings}

提供 <https://github.com/spring-cloud/spring-cloud-bindings> 集成的 `spring-ai-spring-cloud-bindings` 模块已被移除。

### BeanOutputConverter JSON Schema 生成 {#beanoutputconverter-json-schema-generation}

`BeanOutputConverter` 现在将 JSON Schema 生成委托给 `JsonSchemaGenerator`，使结构化输出转换与用于工具调用的 JSON Schema 行为保持一致。

#### 影响 {#impact-43}

- 在其主构造函数中可选的 Kotlin 属性（可空或使用默认值声明）不再包含在 JSON Schema `required` 数组中。
- 使用 `@JsonProperty(required = false)` 注解的属性（包括未指定 `required` 的 `@JsonProperty` 声明）不再被视为必需的。
- 生成的模式现在包括原始类型的 OpenAPI 风格 `format` 提示（例如，`int` 的 `int32`，`long` 的 `int64`，`LocalDateTime` 的 `date-time`），与用于工具调用的格式约定匹配。
- `BeanOutputConverter.postProcessSchema(JsonNode)` 扩展点已被移除。覆盖此方法的自定义子类将无法编译。

#### 迁移 {#migration-41}

要自定义 JSON Schema 生成，请覆盖 `BeanOutputConverter.generateSchema()`。子类可以通过委托给 `super.generateSchema()` 来后处理默认模式。

```java
// Before
class CustomConverter extends BeanOutputConverter<MyType> {

    CustomConverter() {
        super(MyType.class);
    }

    @Override
    protected void postProcessSchema(JsonNode schema) {
        // mutate schema
    }
}

// After
class CustomConverter extends BeanOutputConverter<MyType> {

    CustomConverter() {
        super(MyType.class);
    }

    @Override
    protected String generateSchema() {
        String schema = super.generateSchema();
        // post-process schema
        return schema;
    }
}
```

### Azure Cosmos DB 支持 {#azure-cosmos-db-support}

Azure Cosmos DB Vector Store（`spring-ai-azure-cosmos-db-store`）和 Chat Memory Repository（`spring-ai-model-chat-memory-repository-cosmos-db`）模块及其相应的自动配置和 starter 已从 Spring AI 项目中移除。

Azure Cosmos DB 支持现在作为由 Azure Cosmos DB 团队维护的外部模块提供。
参见 <https://azurecosmosdb.github.io/spring-ai/docs/index.html> 获取文档和依赖坐标。

### MCP SDK 破坏性更改: 必填字段 {#mcp-sdk-breaking-changes-required-fields}

MCP SDK 通过紧凑记录构造函数中的 `Assert.notNull()` 在构造时强制将以前的可选字段作为必填字段。

#### 破坏性更改: `SafeGuardAdvisor` — `getRefusal()` 现在必填 {#breaking-367-368-now-required}

```java
// Before
CreateMessageResult.builder()
    .content(TextContent.builder(response).build())
    .build();

// After
CreateMessageResult.builder(Role.ASSISTANT, response, modelHint)
    .build();
```

#### 破坏性更改: `responseEntity(...)` — `spring.ai.mcp.server.protocol=MODERN` 现在必填 {#breaking-369-370-now-required}

```java
// 之前
CreateMessageRequest.builder()
    .messages(messages)
    .build();

// 之后
CreateMessageRequest.builder(messages, 500)
    .build();
```

#### 已弃用的 Builder API {#deprecated-builder-apis}

以下无参构造函数和 `builder()` 方法已弃用，推荐使用需要预先提供必填参数的工厂方法：

| 已弃用 | 替代 |
| --- | --- |
| `new TextContent(text)` | `TextContent.builder(text).build()` |
| `new ReadResourceResult(contents)` | `ReadResourceResult.builder(contents).build()` |
| `new GetPromptResult(description, messages)` | `GetPromptResult.builder(messages).description(description).build()` |
| `new ProgressNotification(token, progress, total, message)` | `ProgressNotification.builder(token, progress).total(total).message(message).build()` |
| `LoggingMessageNotification.builder()` | `LoggingMessageNotification.builder(level, data)` |
| `ElicitRequest.builder()` | `ElicitRequest.builder(message, requestedSchema)` |
| `CallToolRequest.builder()` | `CallToolRequest.builder(name)` |

### 可观测性 {#observability}

#### 工具调用 {#tool-calling-2}

工具调用操作产生的观测已更改如下：

- span 名称是 `execute_tool <tool-name>` 而不是 `tool_call <tool-name>`。
- 指标/span 属性 `gen_ai.operation.name` 的值是 `execute_tool` 而不是 `framework`。
- 引入了新的 `spring.ai.tool.type` 指标/span 属性来捕获工具类型（例如 `function`）。
- 引入了新的 `spring.ai.tool.call.id` span 属性来捕获工具调用 ID，由 Chat Model 标识。

### 已移除的模块 {#removed-modules}

#### `List<SyncCompletionRegistration>` 模块移除 {#371-module-removal}

`spring-ai-hanadb-store` 模块已从 Spring AI 中**移除**。

### Chat Memory Advisors: 对话 ID 现在是必需的 {#chat-memory-advisors-conversation-id-is-now-required}

对于内置 memory advisor（`MessageChatMemoryAdvisor` 和 `VectorStoreChatMemoryAdvisor`），对话 ID 不再是可选的。
通过这些 advisor 的每次调用都必须通过 advisor 上下文提供 `ChatMemory.CONVERSATION_ID`。
如果该值缺失或为 `null`，advisor 会立即抛出 `IllegalArgumentException`。

#### 已移除: `McpSyncCompletionRepository` {#removed-372}

常量 `ChatMemory.DEFAULT_CONVERSATION_ID`（值为 `"default"`）已从 `ChatMemory` 接口中移除。

##### 影响 {#impact-44}

引用此常量的代码将无法编译。

##### 迁移 {#migration-42}

将对 `ChatMemory.DEFAULT_CONVERSATION_ID` 的任何引用替换为显式的对话 ID 字符串或从会话/用户上下文派生的值。

```java
// Before
String conversationId = ChatMemory.DEFAULT_CONVERSATION_ID;

// After
String conversationId = "my-conversation-id";
```

#### 已移除: Memory Advisor 上的 [ Builder 方法 {#removed-373-builder-method-on-memory-advisors}

`.conversationId(String)` builder 方法已从 `MessageChatMemoryAdvisor.Builder` 和 `VectorStoreChatMemoryAdvisor.Builder` 中移除。
不再支持在构建时设置默认对话 ID。

##### 影响 {#impact-45}

在这些 builder 上调用 `.conversationId()` 的代码将无法编译。

##### 迁移 {#migration-43}

移除 `.conversationId()` builder 调用，始终在调用时通过 advisor 上下文使用 `ChatMemory.CONVERSATION_ID` 提供对话 ID：

```java
// Before
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .conversationId("my-session")
        .build())
    .build();

chatClient.prompt()
    .user("Hello!")
    .call()
    .content();

// After
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

chatClient.prompt()
    .user("Hello!")
    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, "my-session"))
    .call()
    .content();
```

#### 变更: ](/spring/spring-ai/api/mcp/mcp-modern-server-boot-starter-docs#_completions) 签名 {#changed-374-signature}

默认方法 `BaseChatMemoryAdvisor.getConversationId(Map, String)` 已被 `getConversationId(Map)` 替换。

##### 影响 {#impact-46}

覆盖或调用两参数形式的自定义 advisor 实现将无法编译。

##### 迁移 {#migration-44}

将覆盖和调用点更新为单参数形式。确保在调用该方法之前，上下文始终包含 `ChatMemory.CONVERSATION_ID`。

```java
// Before
String conversationId = getConversationId(context, this.defaultConversationId);

// After
String conversationId = getConversationId(context); // throws if CONVERSATION_ID is absent
```

### 已移除: `withCompletionHandler` {#removed-375}

`PromptChatMemoryAdvisor` 已被移除。请使用 `MessageChatMemoryAdvisor` 作为替代。

#### 影响 {#impact-47}

导入或引用 `PromptChatMemoryAdvisor` 的代码将无法编译。

#### 迁移 {#migration-45}

将 `PromptChatMemoryAdvisor` 替换为 `MessageChatMemoryAdvisor`。builder API 是相同的。
`MessageChatMemoryAdvisor` 不是将 memory 作为纯文本注入系统提示，而是将对话历史直接作为聊天消息包含在提示中。

```java
// Before
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(PromptChatMemoryAdvisor.builder(chatMemory).build())
    .build();

// After
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();
```

### ChatClient Options 现在需要 Builder {#chatclient-options-now-require-a-builder}

使用 `ChatClient` 时，`.options()` / `.defaultOptions()` 方法现在接受 `ChatOptions.Builder`（或任何提供者特定的 builder 子类型），而不是完全构建的 `ChatOptions` 实例。
此更改通过方法的泛型类型约束 `<B extends ChatOptions.Builder<?>>` 在编译时强制执行。

options builder 在调用第一个 advisor 之前与 Model 的默认 options 合并，因此只有您显式设置的字段会覆盖默认值。

```java
// Before — passing a built ChatOptions instance (no longer compiles with ChatClient)
ChatOptions opts = AnthropicChatOptions.builder()
    .maxTokens(100)
    .temperature(0.7)
    .build();
String response = chatClient.prompt("Tell me a joke")
    .options(opts)
    .call().content();

// After — pass the builder directly
String response = chatClient.prompt("Tell me a joke")
    .options(AnthropicChatOptions.builder()
        .maxTokens(100)
        .temperature(0.7))
    .call().content();
```

::: info 注意
此限制仅适用于 `ChatClient`。直接调用 `ChatModel.call(Prompt)` 时，提示必须携带 Model 期望的具体类型的完全构建的 `ChatOptions` 实例（*例如* `AnthropicChatModel` 的 `AnthropicChatOptions`）。`ChatModel` **不会**合并 options：如果 `Prompt.getOptions()` 非空，则按原样使用；如果为 `null`，则使用 Model 自己的默认 options。在 `ChatModel` 级别不会发生部分合并。
:::

#### `SyncResourceTemplateRegistration` 从公共 API 中移除 {#376-removed-from-public-api}

`buildRequestPrompt` 方法不再是公共 API 的一部分。
它以前是错误公开的，现已恢复为私有或包私有可见性。

### OpenAI Java SDK 过渡 {#openai-java-sdk-transition}

Spring AI 现在在底层使用官方 `openai-java` SDK 来处理 `spring-ai-openai` 模块中的所有 OpenAI Model（Chat、Embeddings、Image、Audio Speech、Audio Transcription 和 Moderation）。

过渡应该是无缝的，对于 `spring-ai-openai` 模块的现有用户**不应有重大破坏性更改**。
所有属性（带有 `spring.ai.openai.*` 前缀）、builder 和 options 保持完整。现有的 `extraBody` 配置参数透明地映射到 `openai-java` SDK 中的底层 `additionalBodyProperties`。

#### `McpSyncResourceTemplate` 模块移除 {#377-module-removal}

`spring-ai-azure-openai` 模块（及其相关的 Spring Boot starter `spring-ai-starter-model-azure-openai` 和自动配置 `spring-ai-autoconfigure-model-azure-openai`）已从 Spring AI 中**移除**。

现有用户应改用 `spring-ai-openai` 模块（及相关的 starter 和自动配置），并相应地调整类名（例如删除 `Azure` 前缀）和配置属性。

#### `of(...)` 模块移除 {#378-module-removal}

`spring-ai-openai-sdk` 模块（及其相关的 Spring Boot starter `spring-ai-starter-model-openai-sdk` 和自动配置 `spring-ai-autoconfigure-model-openai-sdk`）已从 Spring AI 中**移除**。

现有用户应改用 `spring-ai-openai` 模块（及相关的 starter 和自动配置），并相应地调整类名（例如删除 `Sdk` 后缀）和配置属性。

#### `template()` 模块移除 {#379-module-removal}

相关模块现在可以在 <https://github.com/oracle/spring-cloud-oracle/tree/main/spring-ai-oracle> 找到。

### MCP Java SDK 升级到 2.0.0 {#mcp-java-sdk-upgraded-to-2-0-0}

Spring AI 2.0.0 将 MCP Java SDK 从 `1.1.x` 升级到 `2.0.0`。此版本在 SDK 级别引入了几个破坏性更改，可能会影响直接与 MCP 类型交互的应用程序。

#### 服务器端工具输入验证默认启用 {#server-side-tool-input-validation-enabled-by-default}

MCP 服务器现在在调用工具处理程序之前，根据工具的 JSON 模式验证传入的工具参数。
验证失败会产生一个 `isError=true` 和描述性错误消息的 `CallToolResult`。

##### 影响 {#impact-48}

以前接受松散类型或缺失工具参数的现有 MCP 服务器现在可能会向发送不符合参数的客户端返回验证错误。

##### 迁移 {#migration-46}

确保您的工具定义携带准确的 JSON 模式，并且所有客户端发送符合的参数。
要禁用验证并恢复 2.0 之前的行为，请在服务器 builder 上设置 `validateToolInputs(false)`：

```java
McpServer.sync(transportProvider)
    .validateToolInputs(false)
    .tool(myTool, handler)
    .build();
```

::: info 注意
使用 `@McpTool` 注解时，Spring AI 会自动从方法参数生成 JSON 模式。这些模式与内置验证器兼容，不需要额外操作。
:::

#### `definition()` 从 `ResourceTemplate` 更改为 `resourceTemplate()` {#380-changed-from-381-to-382}

`McpSchema.Tool.inputSchema()`（和 `outputSchema()`）现在返回 `Map<String, Object>` 而不是以前的 `JsonSchema` 记录。
这允许任意 JSON Schema 方言关键字（`$ref`、`unevaluatedProperties`、供应商扩展）往返而不被修剪。

##### 影响 {#impact-49}

将 `tool.inputSchema()` 作为 `JsonSchema` 对象使用的代码将无法编译。

##### 迁移 {#migration-47}

切换到 `Map<String, Object>`：

```java
// Before
McpSchema.JsonSchema schema = tool.inputSchema();

// After
Map<String, Object> schema = tool.inputSchema();
```

通过 `McpSchema.Tool.Builder` 构建工具时，已弃用的 `inputSchema(JsonSchema)` 辅助方法仍可用于向后兼容，但优先使用 `inputSchema(Map)` 或 `inputSchema(McpJsonMapper, String)`。

::: info 注意
使用 `@McpTool` 注解或 Spring AI 的 `SyncMcpToolProvider` / `AsyncMcpToolProvider` 的应用程序不受影响 — Spring AI 在内部处理模式生成。
:::

#### `Usage.getPromptTokens()` 从 HTTP 客户端传输中移除 {#383-removed-from-http-client-transports}

已弃用的 `Builder.customizeRequest()` 方法已从 `HttpClientSseClientTransport.Builder` 和 `HttpClientStreamableHttpTransport.Builder` 中移除。

##### 影响 {#impact-50}

在这些 builder 类型上直接调用 `.customizeRequest()` 的任何代码都将无法编译。

##### 迁移 {#migration-48}

将 `customizeRequest()` 替换为 `httpRequestCustomizer()`（同步）或 `asyncHttpRequestCustomizer()`（异步）：

```java
// Before
HttpClientSseClientTransport.builder(baseUrl)
    .customizeRequest(req -> req.header("Authorization", "Bearer token"))
    .build();

// After
HttpClientSseClientTransport.builder(baseUrl)
    .httpRequestCustomizer(req -> req.header("Authorization", "Bearer token"))
    .build();
```

::: info 注意
如果您已经迁移到 `McpClientCustomizer<B>` API，则不需要进一步操作。
:::

#### 密封的 MCP Schema 接口已移除 {#sealed-mcp-schema-interfaces-removed}

以下接口不再是 `sealed` 的：
`McpSchema.JSONRPCMessage`、`McpSchema.Request`、`McpSchema.Result`、`McpSchema.Notification`、
`McpSchema.ResourceContents`、`McpSchema.CompleteReference` 和 `McpSchema.Content`。

##### 影响 {#impact-51}

依赖密封层次结构完整性的这些类型上的穷尽 `switch` 表达式在没有 `default` 分支的情况下不再编译。

##### 迁移 {#migration-49}

在这些类型上的任何穷尽 `switch` 中添加 `default` 分支：

```java
// Before (no default needed when McpSchema.Content was sealed)
String text = switch (content) {
    case McpSchema.TextContent tc   -> tc.text();
    case McpSchema.ImageContent ic  -> "[image]";
    case McpSchema.EmbeddedResource er -> "[resource]";
};

// After
String text = switch (content) {
    case McpSchema.TextContent tc   -> tc.text();
    case McpSchema.ImageContent ic  -> "[image]";
    case McpSchema.EmbeddedResource er -> "[resource]";
    default -> throw new IllegalArgumentException("Unknown content type: " + content);
};
```

::: info 注意
此更改不太可能影响大多数通过注解或 Spring AI 更高级抽象与 MCP 交互的 Spring AI 用户。
:::

### `gen_ai.usage.input_tokens` 上的统一缓存使用量指标 {#unified-cache-usage-metrics-on-384}

`org.springframework.ai.chat.metadata.Usage` 接口增加了两个默认方法 `getCacheReadInputTokens()` 和 `getCacheWriteInputTokens()`。当提供者不报告值时，两者都返回 `null`。

Anthropic、Bedrock Converse、OpenAI 和 Google GenAI 会填充它们：Anthropic 和 Bedrock 双向填充，OpenAI 和 Google 仅填充缓存读取。

转换为原生类型或读取这些数字的提供者特定元数据键的代码可以切换到接口方法。参见 [Prompt 缓存使用量指标](/spring/spring-ai/api/usage-handling#_prompt_cache_usage_metrics) 获取示例。

### Anthropic 模块 {#anthropic-module}

`spring-ai-anthropic` 现在基于 `com.anthropic:anthropic-java` 构建，而不是手工编写的 `RestClient` / `WebClient` 实现。

对于大多数应用程序，更改是透明的。Maven artifact、`spring.ai.anthropic.*` 配置和 `AnthropicChatModel` / `AnthropicChatOptions` / `ChatClient` API 被保留，通过 `ChatClient` 或 `ChatModel.call(Prompt)` 的代码不需要更新。

从 `org.springframework.ai.anthropic.api` 导入、使用 `AnthropicApi` 参数构造 `AnthropicChatModel` 或依赖旧 `maxTokens` 默认值的代码需要注意。

#### 影响 {#impact-52}

- `org.springframework.ai.anthropic.api.AnthropicApi` 及其所有嵌套记录类型（`ChatCompletionRequest`、`ContentBlock`、`Tool`、`ToolChoice*`、流式事件记录）已消失。引用这些的代码将无法编译。
- 公共 `AnthropicChatModel(AnthropicApi, AnthropicChatOptions, ...)` 构造函数已消失。使用 `AnthropicChatModel.builder()`。
- `AnthropicChatOptions#maxTokens` 默认为 `4096` 而不是 `500`。达到旧上限的响应现在会运行更长时间，相应的 Token 使用量更高。
- `AnthropicCacheOptions`、`AnthropicCacheStrategy`、`AnthropicCacheTtl`、`CacheBreakpointTracker` 和 `CacheEligibilityResolver` 从 `api`（和 `api.utils`）移出到根 `org.springframework.ai.anthropic` 包。
- `AnthropicCacheType`、`StreamHelper` 和 `metadata.AnthropicRateLimit` 被移除；直接使用等效的 SDK 类型（`CacheControlEphemeral`、`AsyncStreamResponse<RawMessageStreamEvent>`、`RateLimitException`）。
- `CitationDocument` 重命名为 `AnthropicCitationDocument`。
- `com.anthropic:anthropic-java` 传递性地将 `com.squareup.okhttp3:okhttp` 带入类路径。

#### 迁移 {#migration-50}

更新已移动的缓存和引用类的导入：

| Before | After |
| --- | --- |
| `org.springframework.ai.anthropic.api.AnthropicCacheOptions` | `org.springframework.ai.anthropic.AnthropicCacheOptions` |
| `org.springframework.ai.anthropic.api.AnthropicCacheStrategy` | `org.springframework.ai.anthropic.AnthropicCacheStrategy` |
| `org.springframework.ai.anthropic.api.AnthropicCacheTtl` | `org.springframework.ai.anthropic.AnthropicCacheTtl` |
| `org.springframework.ai.anthropic.api.utils.CacheBreakpointTracker` | `org.springframework.ai.anthropic.CacheBreakpointTracker` |
| `org.springframework.ai.anthropic.api.utils.CacheEligibilityResolver` | `org.springframework.ai.anthropic.CacheEligibilityResolver` |
| `org.springframework.ai.anthropic.api.CitationDocument` | `org.springframework.ai.anthropic.AnthropicCitationDocument` |

`AnthropicCacheStrategy`（`NONE`、`TOOLS_ONLY`、`SYSTEM_ONLY`、`SYSTEM_AND_TOOLS`、`CONVERSATION_HISTORY`）和 `AnthropicCacheTtl`（`FIVE_MINUTES`、`ONE_HOUR`）保持相同的枚举值。

将直接构造函数使用替换为 builder：

```java
// Before
AnthropicApi anthropicApi = new AnthropicApi(apiKey);
AnthropicChatModel chatModel = new AnthropicChatModel(anthropicApi, options);

// After
AnthropicChatModel chatModel = AnthropicChatModel.builder()
    .apiKey(apiKey)
    .defaultOptions(options)
    .build();
```

如果您依赖 `500` Token 默认值来限制成本，请显式设置它：

```java
AnthropicChatOptions.builder()
    .maxTokens(500)
    // ...
    .build();
```

[将 Anthropic 模块迁移到官方 Java SDK](/spring/spring-ai/api/chat/anthropic-migration) 涵盖其余部分：直接 SDK 访问、流式行为、Prompt 缓存、引用和已移除的类型。

#### 新的 Chat Options {#new-chat-options}

`spring-ai-anthropic` 还增加了四个新的 chat options。每个的完整参考在 [Anthropic Chat](/spring/spring-ai/api/chat/anthropic-chat)；要点：

| 选项 | 添加的内容 |
| --- | --- |
| Thinking 显示 | `thinkingEnabled` / `thinkingAdaptive` builder 上的 `Display.SUMMARIZED` 和 `Display.OMITTED`，因此 Claude 可以使用 thinking 预算而不显示完整推理。 |
| 服务层级 | `AnthropicServiceTier.AUTO` / `STANDARD_ONLY` 用于 Anthropic 的优先容量层级。属性 `spring.ai.anthropic.chat.service-tier`。 |
| 内置网络搜索 | `AnthropicWebSearchTool` 让 Claude 在请求期间搜索网络。属性在 `spring.ai.anthropic.chat.web-search-tool.*` 下。 |
| 推理地理位置 | `inferenceGeo("us")` 或 `inferenceGeo("eu")` 用于数据驻留路由。属性 `spring.ai.anthropic.chat.inference-geo`。 |

::: info 注意
如果您从 `1.1.x`（或 `1.0.x`）升级，请参见 [将 Anthropic 模块迁移到官方 Java SDK](/spring/spring-ai/api/chat/anthropic-migration) 获取完整的 `RestClient` → SDK 过渡指南。
:::

### MCP 注解迁移到 Spring AI {#mcp-annotations-migrated-into-spring-ai}

`org.springaicommunity:mcp-annotations` 外部库已作为 `mcp-annotations` 模块的依赖被移除。
其类现在是 Spring AI 本身的一部分，位于新的包结构下。

#### 影响 {#impact-53}

- 所有 MCP 注解和 provider 类都有新的完全限定名。
- `org.springaicommunity:mcp-annotations` artifact 不再由 Spring AI 传递性提供。
- 任何从 `org.springaicommunity.mcp.*` 导入的代码都将无法编译。

#### 包重命名 {#package-rename}

| 旧包名 | 新包名 |
| --- | --- |
| `org.springaicommunity.mcp.annotation.*` | `org.springframework.ai.mcp.annotation.*` |
| `org.springaicommunity.mcp.method.*` | `org.springframework.ai.mcp.annotation.method.*` |
| `org.springaicommunity.mcp.provider.*` | `org.springframework.ai.mcp.annotation.provider.*` |

#### 迁移 {#migration-51}

更新应用程序代码中的所有导入：

```java
// Before
import org.springaicommunity.mcp.annotation.McpTool;
import org.springaicommunity.mcp.annotation.McpPrompt;
import org.springaicommunity.mcp.annotation.McpResource;
import org.springaicommunity.mcp.annotation.McpSampling;
import org.springaicommunity.mcp.provider.tool.SyncMcpToolProvider;
import org.springaicommunity.mcp.provider.prompt.AsyncMcpPromptProvider;

// After
import org.springframework.ai.mcp.annotation.McpTool;
import org.springframework.ai.mcp.annotation.McpPrompt;
import org.springframework.ai.mcp.annotation.McpResource;
import org.springframework.ai.mcp.annotation.McpSampling;
import org.springframework.ai.mcp.annotation.provider.tool.SyncMcpToolProvider;
import org.springframework.ai.mcp.annotation.provider.prompt.AsyncMcpPromptProvider;
```

如果您将 `org.springaicommunity:mcp-annotations` 声明为直接的 Maven 或 Gradle 依赖，请移除它 — 这些类现在由 Spring AI 的 `spring-ai-mcp-annotations` 模块提供。

#### 使用 OpenRewrite 自动迁移 {#automated-migration-with-openrewrite}

您可以使用提供的 OpenRewrite 配方自动化所有导入和依赖更改。

从命令行应用 [`migrate-to-2-0-0-M3.yaml`](https://github.com/spring-projects/spring-ai/blob/main/src/rewrite/migrate-to-2-0-0-M3.yaml) 配方：

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpAnnotations \
  -Dmaven.compiler.failOnError=false
```

该配方自动执行两项更改：

1. **移除** `org.springaicommunity:mcp-annotations` Maven 依赖。
2. **重写**所有 `.java` 文件中的 `import` 语句，指向新的 `org.springframework.ai.mcp.annotation.*` 包。

要一次运行所有 M3 迁移，请使用总体配方 — 参见 [run-all-m3-migrations](#run-all-m3-migrations)。

### MCP Spring Transport 模块迁移到 Spring AI {#mcp-spring-transport-modules-moved-to-spring-ai}

`mcp-spring-webflux` 和 `mcp-spring-webmvc` transport 模块不再由 MCP Java SDK 提供。从 Spring AI 2.0 开始，它们是 Spring AI 项目本身的一部分。

#### 影响 {#impact-54}

- 两个 artifact 的 Maven group ID 已更改。
- 所有 Spring 特定 transport 类的 Java 包名已更改。
- MCP Java SDK 版本要求已从 `0.18.x` 升级到 `1.0.x`。

#### Maven 依赖 Group ID 更改 {#maven-dependency-group-id-change}

**更改前**

```xml
<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

**更改后**

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

::: info 注意
使用 `spring-ai-bom` 或 Spring AI MCP starter（`spring-ai-starter-mcp-server-webflux`、`spring-ai-starter-mcp-server-webmvc`、`spring-ai-starter-mcp-client-webflux`）时，**不需要显式版本** — BOM 会自动管理。
:::

#### Java 包重定位 {#java-package-relocation}

所有 Spring 特定的 transport 类已移动到 `org.springframework.ai` 包下。

**服务端 transport**

| 类名 | 旧包名 | 新包名 |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**客户端 transport**

| 类名 | 旧包名 | 新包名 |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

#### 迁移 {#migration-52}

更新您的 Java 导入：

```java
// Before
import io.modelcontextprotocol.server.transport.WebFluxSseServerTransportProvider;
import io.modelcontextprotocol.server.transport.WebMvcSseServerTransportProvider;
import io.modelcontextprotocol.client.transport.WebFluxSseClientTransport;
import io.modelcontextprotocol.client.transport.WebClientStreamableHttpTransport;

// After
import org.springframework.ai.mcp.server.webflux.transport.WebFluxSseServerTransportProvider;
import org.springframework.ai.mcp.server.webmvc.transport.WebMvcSseServerTransportProvider;
import org.springframework.ai.mcp.client.webflux.transport.WebFluxSseClientTransport;
import org.springframework.ai.mcp.client.webflux.transport.WebClientStreamableHttpTransport;
```

::: info 注意
如果您完全依赖 Spring AI starter 通过 Spring Boot 自动配置，**不需要更改 Java 代码**。只需按照上述说明更新您的 `pom.xml`/`build.gradle` 依赖坐标。
:::

有关完整的 MCP transport 迁移参考，请参见[升级到 Spring AI 2.0](/spring/spring-ai/api/mcp/mcp-overview#_upgrading_to_spring_ai_2_0)。

#### 使用 OpenRewrite 自动迁移 {#automated-migration-with-openrewrite-2}

您可以使用提供的 OpenRewrite 配方自动化所有 Maven 依赖和 Java 导入更改：

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpSpringTransports \
  -Dmaven.compiler.failOnError=false
```

::: warning 重要
如果您的项目声明了 `io.modelcontextprotocol.sdk:mcp-spring-webflux` 或 `mcp-spring-webmvc` 但**没有**显式 `<version>`（通过 BOM 管理版本），Maven 将拒绝解析 `pom.xml`，配方将永远不会运行。
请先预修补这些文件，然后再运行 OpenRewrite：
:::

```shell
# 步骤 1 – 直接修补 groupId 以便 Maven 可以加载模块
find . -name "pom.xml" -print0 \
  | xargs -0 perl -i -0pe \
    's{<groupId>io\.modelcontextprotocol\.sdk</groupId>(\s+)<artifactId>mcp-spring-webflux</artifactId>}{<groupId>org.springframework.ai</groupId>$1<artifactId>mcp-spring-webflux</artifactId>}g;
     s{<groupId>io\.modelcontextprotocol\.sdk</groupId>(\s+)<artifactId>mcp-spring-webmvc</artifactId>}{<groupId>org.springframework.ai</groupId>$1<artifactId>mcp-spring-webmvc</artifactId>}g'

# 步骤 2 – 运行 OpenRewrite 迁移 Java 导入和剩余的 POM 更改
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpSpringTransports \
  -Dmaven.compiler.failOnError=false
```

要一次运行所有 M3 迁移，请使用总体配方 — 参见 [run-all-m3-migrations](#run-all-m3-migrations)。

### MCP Client Customizer API 合并 {#mcp-client-customizer-api-consolidated}

`McpAsyncClientCustomizer` 和 `McpSyncClientCustomizer` 已被移除，替换为单一的泛型接口 `McpClientCustomizer<B>`。

#### 影响 {#impact-55}

- `McpAsyncClientCustomizer` 不再存在 — 任何实现它的 bean 都会出现编译错误。
- `McpSyncClientCustomizer` 不再存在 — 任何实现它的 bean 都会出现编译错误。
- `McpSyncClientConfigurer` 和 `McpAsyncClientConfigurer` 构造函数现在接受 `List<McpClientCustomizer<...>>` 而不是旧的类型特定列表。
- 在基于 HttpClient 的 transport 自动配置中（`SseHttpClientTransportAutoConfiguration`、`StreamableHttpHttpClientTransportAutoConfiguration`），SDK 级别的 `McpSyncHttpClientRequestCustomizer` 和 `McpAsyncHttpClientRequestCustomizer` bean **不再被应用**。Transport 级别的自定义现在分别通过 `McpClientCustomizer<HttpClientSseClientTransport.Builder>` 和 `McpClientCustomizer<HttpClientStreamableHttpTransport.Builder>` 进行。

#### 迁移 {#migration-53}

用新的泛型接口替换您的 customizer bean，根据您需要的 spec 或 builder 类型参数化：

```java
// Before
@Bean
public McpSyncClientCustomizer mySyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

@Bean
public McpAsyncClientCustomizer myAsyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

// After
@Bean
public McpClientCustomizer<McpClient.SyncSpec> mySyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}

@Bean
public McpClientCustomizer<McpClient.AsyncSpec> myAsyncCustomizer() {
    return (name, spec) -> spec.requestTimeout(Duration.ofSeconds(30));
}
```

对于 HttpClient transport 自定义（以前通过 `McpSyncHttpClientRequestCustomizer` / `McpAsyncHttpClientRequestCustomizer` 完成）：

```java
// Before
@Bean
public McpSyncHttpClientRequestCustomizer myRequestCustomizer() {
    return requestBuilder -> requestBuilder.header("Authorization", "Bearer token");
}

// After
@Bean
public McpClientCustomizer<HttpClientSseClientTransport.Builder> mySseTransportCustomizer() {
    return (name, builder) -> builder.httpRequestCustomizer(
        req -> req.header("Authorization", "Bearer token")
    );
}
```

#### 使用 OpenRewrite 自动迁移 {#automated-migration-with-openrewrite-3}

您可以使用提供的 OpenRewrite 配方自动化导入和类型更改：

```shell
mvn org.openrewrite.maven:rewrite-maven-plugin:6.32.0:run \
  -Drewrite.configLocation=https://raw.githubusercontent.com/spring-projects/spring-ai/refs/heads/main/src/rewrite/migrate-to-2-0-0-M3.yaml \
  -Drewrite.activeRecipes=org.springframework.ai.migration.M3MigrateMcpClientCustomizer \
  -Dmaven.compiler.failOnError=false
```

该配方自动执行以下更改：

1. **替换** `McpAsyncClientCustomizer` 和 `McpSyncClientCustomizer` 导入为 `McpClientCustomizer`，并添加所需的 `import io.modelcontextprotocol.client.McpClient;`。
2. **重写** `implements McpAsyncClientCustomizer` 为 `implements McpClientCustomizer<McpClient.AsyncSpec>`。
3. **重写** `implements McpSyncClientCustomizer` 为 `implements McpClientCustomizer<McpClient.SyncSpec>`。
4. **重写**所有剩余用法（返回类型、变量声明、参数类型）。

::: info 注意
`McpSyncHttpClientRequestCustomizer` 和 `McpAsyncHttpClientRequestCustomizer` bean 不再由 transport 自动配置应用。它们迁移到 `McpClientCustomizer<TransportBuilder>` 需要手动步骤 — 目标 builder 类型取决于您正在配置的 transport（SSE 还是 Streamable HTTP）。
:::

要一次运行所有 M3 迁移，请使用总体配方 — 参见 [run-all-m3-migrations](#run-all-m3-migrations)。

### MCP WebMvc Transport 头部规范化为小写 {#mcp-webmvc-transport-headers-normalized-to-lowercase}

在 `WebMvcSseServerTransportProvider`、`WebMvcStatelessServerTransport` 和 `WebMvcStreamableServerTransportProvider` 中，传递给 `securityValidator.validateHeaders(headers)` 的 `Map<String, List<String>>` 现在所有头部名称都规范化为**小写**。

以前，头部名称以其原始 HTTP 大小写形式传递（例如 `"Authorization"`、`"Content-Type"`）。现在它们始终是小写（例如 `"authorization"`、`"content-type"`）。

#### 影响 {#impact-56}

按混合大小写名称查找头部的自定义 `ServerTransportSecurityValidator` 实现将静默地找不到它们。

#### 迁移 {#migration-54}

更新 `ServerTransportSecurityValidator` 中的所有头部名称查找以使用小写键：

```java
// Before
public void validateHeaders(Map<String, List<String>> headers) {
    List<String> authHeader = headers.get("Authorization");
    // ...
}

// After
public void validateHeaders(Map<String, List<String>> headers) {
    List<String> authHeader = headers.get("authorization");
    // ...
}
```

### 对话历史从 ToolContext 中移除 {#conversation-history-removed-from-toolcontext}

对话历史不再自动添加到 `ToolContext`。`TOOL_CALL_HISTORY` 常量和 `getToolCallHistory()` 方法已从 `ToolContext` 类中移除。

#### 影响 {#impact-57}

- `ToolContext.TOOL_CALL_HISTORY` 常量不再存在
- `ToolContext.getToolCallHistory()` 方法不再存在
- 对话历史不再自动填充到 `ToolContext` 中

#### 为什么要做此更改？ {#why-this-change}

1. **内存效率**：防止长对话中内存无限增长
2. **关注点分离**：工具应该根据其参数操作，而不是管理对话状态
3. **架构对齐**：对话上下文属于 advisor 级别，而不是工具执行层

#### 迁移 {#migration-55}

如果您的应用程序需要对话历史管理，请使用 `ToolCallingAdvisor`：

**使用 ToolCallingAdvisor 管理对话历史**

```java
ChatClient chatClient = ChatClient.builder()
    .defaultAdvisors(
        ToolCallingAdvisor.builder()
            .conversationHistoryEnabled(true)  // 完整历史（默认）
            .build()
    )
    .build();
```

**ToolCallingAdvisor 的工作原理：**

`ToolCallingAdvisor` 在 advisor 级别管理对话历史：

- **conversationHistoryEnabled=true**（默认）：完整的对话历史被维护并在工具调用迭代之间发送给 LLM，允许 LLM 在完整上下文中综合结果
- **conversationHistoryEnabled=false**：只有最近的工具响应被发送给 LLM（当 ChatMemory advisor 单独管理历史时有用）

**关键点：** 对话历史由 **LLM** 用来理解上下文和形成响应，而不是由**工具**本身使用。工具只接收其输入参数和您显式提供的任何自定义上下文。

**工具中的自定义上下文：**

`ToolContext` 仍然可用于向工具传递自定义的应用程序特定数据：

**向工具传递自定义上下文**

```java
ChatResponse response = chatClient.prompt()
    .user("What’s the weather in SF?")
    .toolContext(Map.of("userId", "user123", "apiKey", "secret"))
    .call()
    .chatResponse();
```

**示例流程：**

1. 用户询问："What’s the weather in SF and LA?"
2. LLM 请求工具调用：`getWeather(SF)` 和 `getWeather(LA)`
3. 工具仅使用其参数执行（没有对话历史）
4. ToolCallingAdvisor 收集工具结果和对话历史
5. LLM 从 advisor 接收对话上下文并综合："The weather in SF is 72°F and in LA is 85°F"

LLM 通过 advisor 链看到完整对话，而不是通过 ToolContext。

#### Model 内部方法的访问级别更改为 private {#the-access-level-of-model-internal-methods-changed-to-private}

- Model 类中的所有 `internalCall` 和 `internalStream` 方法已更改为 `private`。

##### 影响 {#impact-58}

- 直接调用 `xxxModel.internalCall` 或 `xxxModel.internalStream` 方法将无法编译。

##### 迁移 {#migration-56}

- 将所有对 `xxxModel.internalCall` 的调用替换为 `xxxModel.call`。

- 将所有对 `xxxModel.internalStream` 的调用替换为 `xxxModel.stream`。

  ```java
  // Before
  ChatResponse response = model.internalCall(prompt, previousChatResponse);
  Flux<ChatResponse> responseFlux = model.internalStream(prompt, previousChatResponse);

  // After
  ChatResponse response = model.call(prompt);
  Flux<ChatResponse> responseFlux = model.stream(prompt);
  ```

### OpenSearch 依赖升级 {#opensearch-dependencies-upgraded}

OpenSearch 向量存储依赖已升级到更新版本：

- **OpenSearch Java Client**：`2.23.0` → `3.6.0`
- **OpenSearch Testcontainers**：`2.0.1` → `4.1.0`

#### 背景 {#background}

此升级是为了与 Spring Boot 4.1.x 兼容所必需的，该版本使用 HttpClient5（`org.apache.httpcomponents.client5:httpclient5`）版本 5.6。此版本的 HttpClient 有一个 gzip 内容格式化器的破坏性更改，需要升级 OpenSearch Java Client。详情请参见 [OpenSearch Java PR #1851](https://github.com/opensearch-project/opensearch-java/pull/1851)。

#### 影响 {#impact-59}

OpenSearch Java Client 3.x 引入了破坏性 API 更改，会影响直接与原生 OpenSearch 客户端交互的自定义代码。

#### 迁移 {#migration-57}

如果您通过 Spring AI 的 `VectorStore` 接口使用 OpenSearch 向量存储，则无需任何操作。升级是透明的。

**Testcontainers 类重命名**：`OpensearchContainer` → `OpenSearchContainer`（正确的驼峰命名）

Spring AI 的内部实现已更新以自动处理这些更改。

### AbstractFilterExpressionConverter：doSingleValue 现在是抽象的 {#abstractfilterexpressionconverter-dosinglevalue-is-now-abstract}

在 `AbstractFilterExpressionConverter`（由向量存储过滤表达式转换器使用）中，方法 `doSingleValue(Object value, StringBuilder context)` 已从具体方法更改为抽象方法。扩展 `AbstractFilterExpressionConverter` 的自定义向量存储实现现在必须显式实现此方法。

#### 影响 {#impact-60}

- 任何扩展 `AbstractFilterExpressionConverter` 且未覆盖 `doSingleValue()` 的自定义 `FilterExpressionConverter` 将无法编译。
- 实现必须将单个过滤值（String、Number、Boolean、Date 等）转换为目标格式并将其追加到提供的 `StringBuilder` 上下文中。

#### 迁移 {#migration-58}

在您的自定义转换器中实现 `doSingleValue(Object value, StringBuilder context)`。您可以使用提供的静态辅助方法：

- **基于 JSON 的过滤器**（例如 PostgreSQL JSONPath、Neo4j Cypher、Weaviate）：使用 `emitJsonValue(Object value, StringBuilder context)` 以正确的引号和转义序列化值。
- **基于 Lucene 的过滤器**（例如 Elasticsearch、OpenSearch、GemFire）：对字符串值使用 `emitLuceneString(String value, StringBuilder context)`，并根据您的存储的查询语法处理其他类型（数字、布尔值、日期）。
- **其他格式**：实现您自己的逻辑并将结果追加到 `context`。

::: info 注意
框架在调用 `doSingleValue` 之前会规范化值（例如将 ISO 日期字符串转换为 `Date`），因此您的实现接收的是已规范化的值。如果您需要在标准流程之外构建表达式时进行相同的规范化，可以使用静态辅助方法 `normalizeDateString(Object)`。
:::

### MongoDB 聊天记忆消息顺序已修复 {#mongodb-chat-memory-message-ordering-fixed}

`MongoChatMemoryRepository` 已修复为按发送顺序（从最旧到最新）返回消息，与所有其他聊天记忆仓库实现保持一致。以前，它错误地以相反顺序（从最新到最旧）返回消息，这破坏了 LLM 的对话流。

#### 影响 {#impact-61}

如果您的应用程序使用 `MongoChatMemoryRepository` 并解决了错误的顺序问题（例如，在检索后反转消息），您将需要移除该解决方法。

##### 迁移 {#migration-59}

移除从 MongoDB 聊天记忆检索后反转消息顺序的任何代码：

```java
// BEFORE（带有 bug 解决方法）：
List<Message> messages = chatMemoryRepository.findByConversationId(conversationId);
Collections.reverse(messages); // 移除此解决方法

// AFTER（正确的顺序）：
List<Message> messages = chatMemoryRepository.findByConversationId(conversationId);
// 消息现在按时间顺序正确排序
```

所有聊天记忆仓库现在一致地按发送顺序（从最旧到最新）返回消息，这是 LLM 对话历史的预期格式。

### 开发时服务 {#development-time-services}

- MongoDB Atlas 的 Docker Compose 和 Testcontainers 支持现在由 Spring Boot MongoDB 模块原生提供。迁移应该是透明的，不需要任何代码更改。关于依赖，您不再需要导入 `org.springframework.ai:spring-ai-spring-boot-testcontainers`。依赖 `org.springframework.boot:spring-boot-testcontainers` 就足够了。

### 默认 Temperature 配置已移除 {#default-temperature-configuration-removed}

Spring AI 不再为聊天模型自动配置属性提供默认 temperature 值。以前，Spring AI 为大多数聊天模型设置了 `0.7` 的默认 temperature。此默认值已被移除，以允许使用每个 AI 提供者的原生默认 temperature。

#### 影响 {#impact-62}

如果您的应用程序没有显式配置 temperature 值并依赖 Spring AI 的默认值 `0.7`，升级后您可能会注意到不同的行为。实际默认值现在将由每个 AI 提供者的 API 确定，可能会有所不同：

- 一些提供者默认为 `1.0`
- 一些提供者默认为 `0.7`
- 一些提供者有特定于模型的默认值

#### 迁移 {#migration-60}

如果您想保持以前的行为，请在配置中显式设置 temperature：

```properties
# OpenAI 示例
spring.ai.openai.chat.temperature=0.7

# 仅适用于 Spring AI 2.1.0 之前的 Anthropic；升级到 2.1.0 时移除此属性。
spring.ai.anthropic.chat.temperature=0.7

# Azure OpenAI 示例
spring.ai.azure.openai.chat.temperature=0.7
```

或者在构建请求时以编程方式设置：

```java
ChatResponse response = chatModel.call(
    new Prompt("Your prompt here",
        OpenAiChatOptions.builder()
            .temperature(0.7)
            .build()));
```

## 升级到 1.1.0-RC1 {#upgrading-to-1-1-0-RC1}

### 破坏性更改 {#breaking-changes}

#### 文本转语音 (TTS) API 迁移 {#text-to-speech-tts-api-migration}

OpenAI 文本转语音实现已从提供者特定的类迁移到共享接口。这使得编写可跨多个 TTS 提供者（OpenAI、ElevenLabs 和未来的提供者）工作的可移植代码成为可能。

##### 已移除的类 {#removed-classes}

以下已弃用的类已从 `org.springframework.ai.openai.audio.speech` 包中移除：

- `SpeechModel` → 使用 `TextToSpeechModel`（来自 `org.springframework.ai.audio.tts`）
- `StreamingSpeechModel` → 使用 `StreamingTextToSpeechModel`（来自 `org.springframework.ai.audio.tts`）
- `SpeechPrompt` → 使用 `TextToSpeechPrompt`（来自 `org.springframework.ai.audio.tts`）
- `SpeechResponse` → 使用 `TextToSpeechResponse`（来自 `org.springframework.ai.audio.tts`）
- `SpeechMessage` → 使用 `TextToSpeechMessage`（来自 `org.springframework.ai.audio.tts`）
- `Speech`（在 `org.springframework.ai.openai.audio.speech` 中）→ 使用 `Speech`（来自 `org.springframework.ai.audio.tts`）

此外，为了与其他 TTS 提供者保持一致，所有 OpenAI TTS 组件中的 `speed` 参数类型从 `Float` 更改为 `Double`。

##### 迁移步骤 {#migration-steps}

1. **更新导入**：将所有从 `org.springframework.ai.openai.audio.speech.**` 的导入替换为 `org.springframework.ai.audio.tts.**`

2. **更新类型引用**：将所有旧类名替换为新类名：

   ```text
   Find:    SpeechModel
   Replace: TextToSpeechModel

   Find:    StreamingSpeechModel
   Replace: StreamingTextToSpeechModel

   Find:    SpeechPrompt
   Replace: TextToSpeechPrompt

   Find:    SpeechResponse
   Replace: TextToSpeechResponse

   Find:    SpeechMessage
   Replace: TextToSpeechMessage
   ```

3. **更新 Speed 参数**：从 `Float` 更改为 `Double`：

   ```text
   Find:    .speed(1.0f)
   Replace: .speed(1.0)

   Find:    Float speed
   Replace: Double speed
   ```

4. **更新依赖注入**：如果您注入 `SpeechModel`，请更新为 `TextToSpeechModel`：

   ```java
   // Before
   public MyService(SpeechModel speechModel) { ... }

   // After
   public MyService(TextToSpeechModel textToSpeechModel) { ... }
   ```

##### 优势 {#benefits}

- **可移植性**：编写一次代码，轻松在 OpenAI、ElevenLabs 或其他 TTS 提供者之间切换
- **一致性**：与 ChatModel 和其他 Spring AI 抽象相同的模式
- **类型安全**：通过适当的接口实现改进了类型层次结构
- **面向未来**：新的 TTS 提供者将自动与您现有的代码一起工作

##### 其他资源 {#additional-resources}

有关带有详细代码示例的综合迁移指南，请参见：

- [OpenAI TTS 迁移指南](/spring/spring-ai/api/audio/speech/openai-speech#_migration_guide)
- [编写与提供者无关的 TTS 代码](/spring/spring-ai/api/audio/speech#_writing_provider_agnostic_code)

## 升级到 1.0.0-SNAPSHOT {#upgrading-to-1-0-0-snapshot}

### 概述 {#overview}

1.0.0-SNAPSHOT 版本包括对 artifact ID、包名和模块结构的重大更改。本节提供使用 SNAPSHOT 版本的特定指导。

### 添加快照仓库 {#add-snapshot-repositories}

要使用 1.0.0-SNAPSHOT 版本，您需要将快照仓库添加到您的构建文件中。
有关详细说明，请参阅入门指南中的 [快照 - 添加快照仓库](/spring/spring-ai/getting-started#_snapshots_add_snapshot_repositories) 部分。

### 更新依赖管理 {#update-dependency-management}

在您的构建配置中将 Spring AI BOM 版本更新为 `1.0.0-SNAPSHOT`。
有关配置依赖管理的详细说明，请参阅入门指南中的 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 部分。

### Artifact ID、包和模块更改 {#artifact-id-package-and-module-changes}

1.0.0-SNAPSHOT 包括对 artifact ID、包名和模块结构的更改。

有关详细信息，请参阅：
\- [通用 Artifact ID 更改](/spring/spring-ai/upgrade-notes#common-artifact-id-changes)
\- [通用包更改](/spring/spring-ai/upgrade-notes#common-package-changes)
\- [通用模块结构](/spring/spring-ai/upgrade-notes#common-module-structure)

## 升级到 1.0.0-RC1 {#upgrading-to-1-0-0-RC1}

您可以使用 OpenRewrite 配方自动化升级到 1.0.0-RC1 的过程。
此配方有助于应用此版本所需的许多代码更改。
在 [Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md) 找到配方和使用说明。

### 破坏性更改 {#breaking-changes-2}

#### Chat Client 和 Advisors {#chat-client-and-advisors}

影响最终用户代码的主要更改是：

- 在 `VectorStoreChatMemoryAdvisor` 中：

  - 常量 `CHAT_MEMORY_RETRIEVE_SIZE_KEY` 已重命名为 `TOP_K`。
  - 常量 `DEFAULT_CHAT_MEMORY_RESPONSE_SIZE`（值：100）已重命名为 `DEFAULT_TOP_K`，新默认值为 20。

- 常量 `CHAT_MEMORY_CONVERSATION_ID_KEY` 已重命名为 `CONVERSATION_ID`，并从 `AbstractChatMemoryAdvisor` 移动到 `ChatMemory` 接口。更新您的导入以使用 `org.springframework.ai.chat.memory.ChatMemory.CONVERSATION_ID`。

##### Advisors 中的自包含模板 {#self-contained-templates-in-advisors}

执行 prompt 增强的内置 advisors 已更新为使用自包含模板。目标是让每个 advisor 能够执行模板操作，而不会影响或受到其他 advisor 中模板和 prompt 决策的影响。

**如果您为以下 advisors 提供了自定义模板，您需要更新它们以确保包含所有预期的占位符。**

- `QuestionAnswerAdvisor` 期望一个带有以下占位符的模板（参见[更多详情](/spring/spring-ai/api/retrieval-augmented-generation#_questionansweradvisor)）：

  - 一个 `query` 占位符用于接收用户问题。
  - 一个 `question_answer_context` 占位符用于接收检索到的上下文。

- `VectorStoreChatMemoryAdvisor` 期望一个带有以下占位符的模板（参见[更多详情](/spring/spring-ai/api/chat-memory#_vectorstorechatmemoryadvisor)）：

  - 一个 `instructions` 占位符用于接收原始系统消息。
  - 一个 `long_term_memory` 占位符用于接收检索到的对话记忆。

#### 可观测性 {#observability-2}

- 重构内容观测以使用日志记录而不是追踪（[ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897)）

  - 用日志处理程序替换内容观测过滤器

  - 重命名配置属性以更好地反映其用途：

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - 添加 `TracingAwareLoggingObservationHandler` 用于追踪感知的日志记录

  - 用 `micrometer-tracing` 替换 `micrometer-tracing-bridge-otel`

  - 移除基于事件的追踪，改用直接日志记录

  - 移除对 OTel SDK 的直接依赖

  - 在观测属性中将 `includePrompt` 重命名为 `logPrompt`（在 `ChatClientBuilderProperties`、`ChatObservationProperties` 和 `ImageObservationProperties` 中）

#### Chat Memory Repository 模块和自动配置重命名 {#chat-memory-repository-module-and-autoconfiguration-renaming}

我们通过在整个代码库中添加 repository 后缀来标准化聊天记忆组件的命名模式。此更改影响 Cassandra、JDBC 和 Neo4j 实现，影响 artifact ID、Java 包名和类名以提高清晰度。

#### Artifact ID {#artifact-ids}

所有与内存相关的 artifact 现在都遵循一致的模式：

- `spring-ai-model-chat-memory-**` → `spring-ai-model-chat-memory-repository-**`
- `spring-ai-autoconfigure-model-chat-memory-**` → `spring-ai-autoconfigure-model-chat-memory-repository-**`
- `spring-ai-starter-model-chat-memory-**` → `spring-ai-starter-model-chat-memory-repository-**`

#### Java 包 {#java-packages}

- 包路径现在包含 `.repository.` 段
- 示例：`org.springframework.ai.chat.memory.jdbc` → `org.springframework.ai.chat.memory.repository.jdbc`

#### 配置类 {#configuration-classes}

- 主要自动配置类现在使用 `Repository` 后缀
- 示例：`JdbcChatMemoryAutoConfiguration` → `JdbcChatMemoryRepositoryAutoConfiguration`

#### 属性 {#properties}

- 配置属性从 `spring.ai.chat.memory.<storage>...` 重命名为 `spring.ai.chat.memory.repository.<storage>...`

**需要迁移：**
\- 更新您的 Maven/Gradle 依赖以使用新的 artifact ID。
\- 更新使用旧包名或类名的任何导入、类引用或配置。

#### Message Aggregator 重构 {#message-aggregator-refactoring}

##### 更改 {#changes}

- `MessageAggregator` 类已从 `spring-ai-client-chat` 模块中的 `org.springframework.ai.chat.model` 包移动到 `spring-ai-model` 模块（相同的包名）
- `aggregateChatClientResponse` 方法已从 `MessageAggregator` 中移除，并移动到 `org.springframework.ai.chat.client` 包中的新类 `ChatClientMessageAggregator`

##### 迁移指南 {#migration-guide}

如果您直接使用 `MessageAggregator` 中的 `aggregateChatClientResponse` 方法，您需要改用新的 `ChatClientMessageAggregator` 类：

```java
// Before
new MessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);

// After
new ChatClientMessageAggregator().aggregateChatClientResponse(chatClientResponses, aggregationHandler);
```

不要忘记添加适当的导入：

```java
import org.springframework.ai.chat.client.ChatClientMessageAggregator;
```

#### Watson {#watson}

Watson AI 模型已被移除，因为它基于较旧的文本生成，现已有新的聊天生成模型可用，被认为已过时。
希望 Watson 会在 Spring AI 的未来版本中重新出现。

#### MoonShot 和 QianFan {#moonshot-and-qianfan}

Moonshot 和 Qianfan 已被移除，因为它们在中国境外无法访问。这些已移至 Spring AI Community 仓库。

#### 已移除的 Vector Store {#removed-vector-store}

- 移除 HanaDB 向量存储自动配置（[f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25)）

#### 内存管理 {#memory-management}

- 移除 CassandraChatMemory 实现（[11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408)）
- 简化聊天记忆 advisor 层次结构并移除已弃用的 API（[848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a)）
- 移除 JdbcChatMemory 中的弃用项（[356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475)）
- 重构聊天记忆仓库 artifact 以提高清晰度（[2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11)）
- 重构聊天记忆仓库自动配置和 Spring Boot starter 以提高清晰度（[f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb)）

#### Message 和 Template API {#message-and-template-apis}

- 移除已弃用的 UserMessage 构造函数（[06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c)）
- 移除已弃用的 PromptTemplate 构造函数（[722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62)）
- 移除 Media 中已弃用的方法（[228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118)）
- 重构 StTemplateRenderer：将 supportStFunctions 重命名为 validateStFunctions（[0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a)）
- 移除移动后遗留的 TemplateRender 接口（[52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938)）

#### 其他 Client API 更改 {#additional-client-api-changes}

- 移除 ChatClient 和 Advisors 中的弃用项（[4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2)）
- 移除 OllamaApi 和 AnthropicApi 中的弃用项（[46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f)）

#### 包结构更改 {#package-structure-changes}

- 移除 spring-ai-model 中的包间依赖循环（[ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89)）
- 将 MessageAggregator 移动到 spring-ai-model 模块（[54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49)）

#### 依赖 {#dependencies}

- 移除 spring-ai-openai 中未使用的 json-path 依赖（[9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9)）

### 行为更改 {#behavior-changes}

#### Azure OpenAI {#azure-openai}

- 为 Azure OpenAI 添加 Entra ID 身份管理，配有干净的自动配置（[3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99)）

### 常规清理 {#general-cleanup}

- 移除所有代码弃用项（[76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355)）和（[b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605)）

## 升级到 1.0.0-M8 {#upgrading-to-1-0-0-m8}

您可以使用 OpenRewrite 配方自动化升级到 1.0.0-M8 的过程。
此配方有助于应用此版本所需的许多代码更改。
在 [Arconia Spring AI Migrations](https://github.com/arconia-io/arconia-migrations/blob/main/docs/spring-ai.md) 找到配方和使用说明。

### 破坏性更改 {#breaking-changes-3}

从 Spring AI 1.0 M7 升级到 1.0 M8 时，之前注册工具回调的用户会遇到破坏性更改，导致工具调用功能静默失败。这特别影响使用已弃用的 `tools()` 方法的代码。

#### 示例 {#example}

以下是在 M7 中有效但在 M8 中不再按预期工作的代码示例：

```java
// 这在 M7 中有效，但在 M8 中静默失败
ChatClient chatClient = new OpenAiChatClient(api)
    .tools(List.of(
        new Tool("get_current_weather", "Get the current weather in a given location",
            new ToolSpecification.ToolParameter("location", "The city and state, e.g. San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // 天气获取逻辑
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "Sunny");
        })
    ));
```

#### 解决方案 {#solution}

解决方案是使用 `toolSpecifications()` 方法而不是已弃用的 `tools()` 方法：

```java
// 这在 M8 中有效
ChatClient chatClient = new OpenAiChatClient(api)
    .toolSpecifications(List.of(
        new Tool("get_current_weather", "Get the current weather in a given location",
            new ToolSpecification.ToolParameter("location", "The city and state, e.g. San Francisco, CA", true))
    ))
    .toolCallbacks(List.of(
        new ToolCallback("get_current_weather", (toolName, params) -> {
            // 天气获取逻辑
            return Map.of("temperature", 72, "unit", "fahrenheit", "description", "Sunny");
        })
    ));
```

### 已移除的实现和 API {#removed-implementations-and-apis}

#### 内存管理 {#memory-management-2}

- 移除 CassandraChatMemory 实现（[11e3c8f](https://github.com/spring-projects/spring-ai/commit/11e3c8f9a6636d77f203968b83625d3e5694c408)）
- 简化聊天记忆 advisor 层次结构并移除已弃用的 API（[848a3fd](https://github.com/spring-projects/spring-ai/commit/848a3fd31fadd07c9ba77f6dc30425389d095e9a)）
- 移除 JdbcChatMemory 中的弃用项（[356a68f](https://github.com/spring-projects/spring-ai/commit/356a68f15eea07a040bd27c66442472fc55e6475)）
- 重构聊天记忆仓库 artifact 以提高清晰度（[2d517ee](https://github.com/spring-projects/spring-ai/commit/2d517eec5cd7ce5f88149b876ed57a06ad353e11)）
- 重构聊天记忆仓库自动配置和 Spring Boot starter 以提高清晰度（[f6dba1b](https://github.com/spring-projects/spring-ai/commit/f6dba1bf083d847cdc07888ba62746683e3d61bb)）

#### Client API {#client-apis}

- 移除 ChatClient 和 Advisors 中的弃用项（[4fe74d8](https://github.com/spring-projects/spring-ai/commit/4fe74d886e26d52abf6f2f5545264d422a0be4b2)）
- ChatClient 工具调用的破坏性更改（[5b7849d](https://github.com/spring-projects/spring-ai/commit/5b7849de088b3c93c7ec894fcaddc85a611a8572)）
- 移除 OllamaApi 和 AnthropicApi 中的弃用项（[46be898](https://github.com/spring-projects/spring-ai/commit/46be8987d6bc385bf74b9296aa4308c7a8658d2f)）

#### Message 和 Template API {#message-and-template-apis-2}

- 移除已弃用的 UserMessage 构造函数（[06edee4](https://github.com/spring-projects/spring-ai/commit/06edee406978d172a1f87f4c7b255282f9d55e4c)）
- 移除已弃用的 PromptTemplate 构造函数（[722c77e](https://github.com/spring-projects/spring-ai/commit/722c77e812f3f3ea40cf2258056fcf1578b15c62)）
- 移除 Media 中已弃用的方法（[228ef10](https://github.com/spring-projects/spring-ai/commit/228ef10bfbfe279d7d09f2a7ba166db873372118)）
- 重构 StTemplateRenderer：将 supportStFunctions 重命名为 validateStFunctions（[0e15197](https://github.com/spring-projects/spring-ai/commit/0e15197298c0848b78a746f3d740191e6a6aee7a)）
- 移除移动后遗留的 TemplateRender 接口（[52675d8](https://github.com/spring-projects/spring-ai/commit/52675d854ccecbc702cec24c4f070520eca64938)）

#### Model 实现 {#model-implementations}

- 移除 Watson 文本生成模型（[9e71b16](https://github.com/spring-projects/spring-ai/commit/9e71b163e315199fe7b46495d87a0828a807b88f)）
- 移除 Qianfan 代码（[bfcaad7](https://github.com/spring-projects/spring-ai/commit/bfcaad7b5495c5927a62b44169e8713e044c2497)）
- 移除 HanaDB 向量存储自动配置（[f3b4624](https://github.com/spring-projects/spring-ai/commit/f3b46244942c5072c2e2fa89e62cde71c61bbf25)）
- 从 OpenAiApi 中移除 deepseek 选项（[59b36d1](https://github.com/spring-projects/spring-ai/commit/59b36d14dab72d76f2f3d49ce9385a69faaabbba)）

#### 包结构更改 {#package-structure-changes-2}

- 移除 spring-ai-model 中的包间依赖循环（[ebfa5b9](https://github.com/spring-projects/spring-ai/commit/ebfa5b9b2cc2ab0d20e25dc6128c4b1c9c327f89)）
- 将 MessageAggregator 移动到 spring-ai-model 模块（[54e5c07](https://github.com/spring-projects/spring-ai/commit/54e5c07428909ceec248e3bbd71e2df4b0812e49)）

#### 依赖 {#dependencies-2}

- 移除 spring-ai-openai 中未使用的 json-path 依赖（[9de13d1](https://github.com/spring-projects/spring-ai/commit/9de13d1b2fdb67219dc7afbf319ade789784f2b9)）

### 行为更改 {#behavior-changes-2}

#### 可观测性 {#observability-3}

- 重构内容观测以使用日志记录而不是追踪（[ca843e8](https://github.com/spring-projects/spring-ai/commit/ca843e85887aa1da6300c77550c379c103500897)）

  - 用日志处理程序替换内容观测过滤器

  - 重命名配置属性以更好地反映其用途：

    - `include-prompt` → `log-prompt`
    - `include-completion` → `log-completion`
    - `include-query-response` → `log-query-response`

  - 添加 `TracingAwareLoggingObservationHandler` 用于追踪感知的日志记录

  - 用 `micrometer-tracing` 替换 `micrometer-tracing-bridge-otel`

  - 移除基于事件的追踪，改用直接日志记录

  - 移除对 OTel SDK 的直接依赖

  - 在观测属性中将 `includePrompt` 重命名为 `logPrompt`（在 `ChatClientBuilderProperties`、`ChatObservationProperties` 和 `ImageObservationProperties` 中）

#### Azure OpenAI {#azure-openai-2}

- 为 Azure OpenAI 添加 Entra ID 身份管理，配有干净的自动配置（[3dc86d3](https://github.com/spring-projects/spring-ai/commit/3dc86d33ce90ebd68ec3997a0eb4704ab7774e99)）

### 常规清理 {#general-cleanup-2}

- 移除 1.0.0-M8 中的所有弃用项（[76bee8c](https://github.com/spring-projects/spring-ai/commit/76bee8ceb2854839f93a6c52876f50bb24219355)）
- 常规弃用清理（[b6ce7f3](https://github.com/spring-projects/spring-ai/commit/b6ce7f3e4a7aafe6b9031043f63813dde6e73605)）

## 升级到 1.0.0-M7 {#upgrading-to-1-0-0-m7}

### 更改概述 {#overview-of-changes}

Spring AI 1.0.0-M7 是 RC1 和 GA 发布之前的最后一个里程碑版本。它引入了对 artifact ID、包名和模块结构的几个重要更改，这些更改将在最终版本中保持。

### Artifact ID、包和模块更改 {#artifact-id-package-and-module-changes-2}

1.0.0-M7 包含与 1.0.0-SNAPSHOT 相同的结构更改。

有关详细信息，请参阅：
\- [通用 Artifact ID 更改](/spring/spring-ai/upgrade-notes#common-artifact-id-changes)
\- [通用包更改](/spring/spring-ai/upgrade-notes#common-package-changes)
\- [通用模块结构](/spring/spring-ai/upgrade-notes#common-module-structure)

### MCP Java SDK 升级到 0.9.0 {#mcp-java-sdk-upgrade-to-0-9-0}

Spring AI 1.0.0-M7 现在使用 MCP Java SDK 版本 0.9.0，该版本包含与之前版本相比的重大更改。如果您在应用程序中使用 MCP，您需要更新代码以适应这些更改。

主要更改包括：

#### 接口重命名 {#interface-renaming}

- `ClientMcpTransport` → `McpClientTransport`
- `ServerMcpTransport` → `McpServerTransport`
- `DefaultMcpSession` → `McpClientSession` 或 `McpServerSession`
- 所有 `*Registration` 类 → `*Specification` 类

#### 服务器创建更改 {#server-creation-changes}

- 使用 `McpServerTransportProvider` 而不是 `ServerMcpTransport`

```java
// Before
ServerMcpTransport transport = new WebFluxSseServerTransport(objectMapper, "/mcp/message");
var server = McpServer.sync(transport)
    .serverInfo("my-server", "1.0.0")
    .build();

// After
McpServerTransportProvider transportProvider = new WebFluxSseServerTransportProvider(objectMapper, "/mcp/message");
var server = McpServer.sync(transportProvider)
    .serverInfo("my-server", "1.0.0")
    .build();
```

#### Handler 签名更改 {#handler-signature-changes}

所有 handler 现在都接收一个 `exchange` 参数作为其第一个参数：

```java
// Before
.tool(calculatorTool, args -> new CallToolResult("Result: " + calculate(args)))

// After
.tool(calculatorTool, (exchange, args) -> new CallToolResult("Result: " + calculate(args)))
```

#### 通过 Exchange 进行客户端交互 {#client-interaction-via-exchange}

以前在服务器上可用的方法现在通过 exchange 对象访问：

```java
// Before
ClientCapabilities capabilities = server.getClientCapabilities();
CreateMessageResult result = server.createMessage(new CreateMessageRequest(...));

// After
ClientCapabilities capabilities = exchange.getClientCapabilities();
CreateMessageResult result = exchange.createMessage(new CreateMessageRequest(...));
```

#### Roots 更改处理程序 {#roots-change-handlers}

```java
// Before
.rootsChangeConsumers(List.of(
    roots -> System.out.println("Roots changed: " + roots)
))

// After
.rootsChangeHandlers(List.of(
    (exchange, roots) -> System.out.println("Roots changed: " + roots)
))
```

有关迁移 MCP 代码的完整指南，请参阅 [MCP 迁移指南](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-docs/src/main/antora/modules/ROOT/pages/mcp-migration.adoc)。

### 启用/禁用 Model 自动配置 {#enablingdisabling-model-auto-configuration}

用于启用/禁用 Model 自动配置的先前配置属性已被移除：

- `spring.ai.<provider>.chat.enabled`
- `spring.ai.<provider>.embedding.enabled`
- `spring.ai.<provider>.image.enabled`
- `spring.ai.<provider>.moderation.enabled`

默认情况下，如果在类路径上找到 Model 提供者（例如 OpenAI、Ollama），则会启用其相关 Model 类型（chat、embedding 等）的相应自动配置。如果存在同一 Model 类型的多个提供者（例如同时存在 `spring-ai-openai-spring-boot-starter` 和 `spring-ai-ollama-spring-boot-starter`），您可以使用以下属性来选择**哪个**提供者的自动配置应该处于活动状态，从而有效地为该特定 Model 类型禁用其他提供者。

要完全禁用特定 Model 类型的自动配置，即使只有一个提供者存在，也要将相应属性设置为与类路径上的任何提供者都不匹配的值（例如 `none` 或 `disabled`）。

您可以参考 [`SpringAIModels`](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/model/SpringAIModels.java) 枚举获取已知提供者值的列表。

- `spring.ai.model.audio.speech=<model-provider|none>`
- `spring.ai.model.audio.transcription=<model-provider|none>`
- `spring.ai.model.chat=<model-provider|none>`
- `spring.ai.model.embedding=<model-provider|none>`
- `spring.ai.model.embedding.multimodal=<model-provider|none>`
- `spring.ai.model.embedding.text=<model-provider|none>`
- `spring.ai.model.image=<model-provider|none>`
- `spring.ai.model.moderation=<model-provider|none>`

### 使用 AI 自动化升级 {#automating-upgrading-using-ai}

您可以使用 Claude Code CLI 工具配合提供的提示自动化升级到 1.0.0-M7 的过程：

1. 下载 [Claude Code CLI 工具](https://docs.anthropic.com/en/docs/agents-and-tools/claude-code/overview)
2. 从 [update-to-m7.txt](https://github.com/spring-projects/spring-ai/blob/main/src/prompts/update-to-m7.txt) 文件复制提示
3. 将提示粘贴到 Claude Code CLI 中
4. AI 将分析您的项目并进行必要的更改

::: info 注意
自动化升级提示目前处理 artifact ID 更改、包重定位和模块结构更改，但尚不包含升级到 MCP 0.9.0 的自动更改。如果您使用 MCP，您需要按照 [MCP Java SDK 升级](/spring/spring-ai/upgrade-notes#_mcp_java_sdk_upgrade_to_0_9_0) 部分的指导手动更新代码。
:::

## 跨版本的通用更改 {#common-sections}

### Artifact ID 更改 {#common-artifact-id-changes}

Spring AI starter artifact 的命名模式已更改。
您需要根据以下模式更新您的依赖：

- Model starter：`spring-ai-{model}-spring-boot-starter` → `spring-ai-starter-model-{model}`
- Vector Store starter：`spring-ai-{store}-store-spring-boot-starter` → `spring-ai-starter-vector-store-{store}`
- MCP starter：`spring-ai-mcp-{type}-spring-boot-starter` → `spring-ai-starter-mcp-{type}`

#### 示例 {#examples}

::: code-group
```xml [Maven]
<!-- BEFORE -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
</dependency>

<!-- AFTER -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```groovy [Gradle]
// BEFORE
implementation 'org.springframework.ai:spring-ai-openai-spring-boot-starter'
implementation 'org.springframework.ai:spring-ai-redis-store-spring-boot-starter'

// AFTER
implementation 'org.springframework.ai:spring-ai-starter-model-openai'
implementation 'org.springframework.ai:spring-ai-starter-vector-store-redis'
```
:::

#### Spring AI 自动配置 Artifact 的更改 {#changes-to-spring-ai-autoconfiguration-artifacts}

Spring AI 自动配置已从单个整体 artifact 更改为每个 Model、Vector Store 和其他组件的单独自动配置 artifact。
此更改是为了最大限度地减少依赖库不同版本冲突的影响，例如 Google Protocol Buffers、Google RPC 等。
通过将自动配置分离为组件特定的 artifact，您可以避免引入不必要的依赖并降低应用程序中版本冲突的风险。

原始的整体 artifact 不再可用：

```xml
<!-- NO LONGER AVAILABLE -->
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-spring-boot-autoconfigure</artifactId>
    <version>${project.version}</version>
</dependency>
```

相反，每个组件现在都有自己的自动配置 artifact，遵循这些模式：

- Model 自动配置：`spring-ai-autoconfigure-model-{model}`
- Vector Store 自动配置：`spring-ai-autoconfigure-vector-store-{store}`
- MCP 自动配置：`spring-ai-autoconfigure-mcp-{type}`

#### 新自动配置 Artifact 的示例 {#examples-of-new-autoconfiguration-artifacts}

::: code-group
```xml [Models]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-openai</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-model-anthropic</artifactId>
</dependency>
```

```xml [Vector Stores]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-redis</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-pgvector</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-vector-store-chroma</artifactId>
</dependency>
```

```xml [MCP]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-mcp-client</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-autoconfigure-mcp-server</artifactId>
</dependency>
```
:::

::: info 注意
在大多数情况下，您不需要显式添加这些自动配置依赖。
使用相应的 starter 依赖时，它们会被传递性包含。
:::

### 包名更改 {#common-package-changes}

您的 IDE 应该会协助重构到新的包位置。

- `KeywordMetadataEnricher` 和 `SummaryMetadataEnricher` 已从 `org.springframework.ai.transformer` 移动到 `org.springframework.ai.chat.transformer`。
- `Content`、`MediaContent` 和 `Media` 已从 `org.springframework.ai.model` 移动到 `org.springframework.ai.content`。

### 模块结构 {#common-module-structure}

项目的模块和 artifact 结构经历了重大更改。以前，`spring-ai-core` 包含所有核心接口，但现在已拆分为专门的领域模块，以减少应用程序中不必要的依赖。

![Spring AI 依赖](/spring/spring-ai/images/spring-ai-dependencies.png)

#### spring-ai-commons {#spring-ai-commons}

不依赖其他 Spring AI 模块的基础模块。包含：
\- 核心领域模型（`Document`、`TextSplitter`）
\- JSON 实用工具和资源处理
\- 结构化日志和可观测性支持

#### spring-ai-model {#spring-ai-model}

提供 AI 能力抽象：
\- 接口如 `ChatModel`、`EmbeddingModel` 和 `ImageModel`
\- 消息类型和 Prompt 模板
\- 函数调用框架（`ToolDefinition`、`ToolCallback`）
\- 内容过滤和观测支持

#### spring-ai-vector-store {#spring-ai-vector-store}

统一的向量数据库抽象：
\- 用于相似性搜索的 `VectorStore` 接口
\- 使用类 SQL 表达式的高级过滤
\- 用于内存使用的 `SimpleVectorStore`
\- Embedding 的批处理支持

#### spring-ai-client-chat {#spring-ai-client-chat}

高级对话 AI API：
\- `ChatClient` 接口
\- 通过 `ChatMemory` 进行对话持久化
\- 使用 `OutputConverter` 进行响应转换
\- 基于 Advisor 的拦截
\- 同步和响应式流支持

#### spring-ai-vector-store-advisor {#spring-ai-vector-store-advisor}

为 RAG 桥接聊天与 Vector Store：
\- `QuestionAnswerAdvisor`：将上下文注入提示
\- `VectorStoreChatMemoryAdvisor`：存储/检索对话历史

#### spring-ai-model-chat-memory-cassandra {#spring-ai-model-chat-memory-cassandra}

`ChatMemory` 的 Apache Cassandra 持久化：
\- `CassandraChatMemory` 实现
\- 使用 Cassandra QueryBuilder 的类型安全 CQL
==== spring-ai-model-chat-memory-neo4j

聊天对话的 Neo4j 图数据库持久化。

#### spring-ai-rag {#spring-ai-rag}

检索增强生成的综合框架：
\- RAG 管道的模块化架构
\- `RetrievalAugmentationAdvisor` 作为主要入口点
\- 具有可组合组件的函数式编程原则

### 依赖结构 {#dependency-structure}

依赖层次结构可以概括为：

- `spring-ai-commons`（基础）
- `spring-ai-model`（依赖 commons）
- `spring-ai-vector-store` 和 `spring-ai-client-chat`（都依赖 model）
- `spring-ai-vector-store-advisor` 和 `spring-ai-rag`（依赖 client-chat 和 vector-store）
- `spring-ai-model-chat-memory-*` 模块（依赖 client-chat）

### ToolContext 更改 {#common-toolcontext-changes}

`ToolContext` 类已增强以支持显式和隐式工具解析。工具现在可以是：

1. **显式包含**：在提示中显式请求并包含在对 Model 调用中的工具。
2. **隐式可用**：为运行时动态解析提供的工具，但除非显式请求，否则永远不会包含在对 Model 的任何调用中。

从 1.0.0-M7 开始，只有在提示中显式请求或在调用中显式包含时，工具才会包含在对 Model 的调用中。

此外，`ToolContext` 类现在已标记为 final，不能再扩展。它从来不应该被子类化。您可以在实例化 `ToolContext` 时以 `Map<String, Object>` 的形式添加所有需要的上下文数据。有关更多信息，请查看[文档](<https://docs.spring.io/spring-ai/reference/api/tools.html#_tool_context>)。

## 升级到 1.0.0-M6 {#upgrading-to-1-0-0-m6}

### Usage 接口和 DefaultUsage 实现的更改 {#changes-to-usage-interface-and-defaultusage-implementation}

`Usage` 接口及其默认实现 `DefaultUsage` 经历了以下更改：

1. 方法重命名：

   - `getGenerationTokens()` 现在是 `getCompletionTokens()`

2. 类型更改：

   - `DefaultUsage` 中的所有 Token 计数字段从 `Long` 更改为 `Integer`：

     - `promptTokens`
     - `completionTokens`（以前是 `generationTokens`）
     - `totalTokens`

#### 必需操作 {#required-actions}

- 将所有对 `getGenerationTokens()` 的调用替换为 `getCompletionTokens()`
- 更新 `DefaultUsage` 构造函数调用：

```
// Old (M5)
new DefaultUsage(Long promptTokens, Long generationTokens, Long totalTokens)

// New (M6)
new DefaultUsage(Integer promptTokens, Integer completionTokens, Integer totalTokens)
```

::: info 注意
有关处理 Usage 的更多信息，请参阅[此处](/spring/spring-ai/api/usage-handling)
:::

#### JSON 序列化/反序列化更改 {#json-serdeser-changes}

虽然 M6 保持了 `generationTokens` 字段的 JSON 反序列化的向后兼容性，但此字段将在 M7 中移除。任何使用旧字段名的持久化 JSON 文档都应更新为使用 `completionTokens`。

新 JSON 格式的示例：

```json
{
  "promptTokens": 100,
  "completionTokens": 50,
  "totalTokens": 150
}
```

### 工具调用中 FunctionCallingOptions 使用的更改 {#changes-to-usage-of-functioncallingoptions-for-tool-calling}

每个 `ChatModel` 实例在构建时接受一个可选的 `ChatOptions` 或 `FunctionCallingOptions` 实例，可用于配置调用 Model 时使用的默认工具。

1.0.0-M6 之前：

- 通过默认 `FunctionCallingOptions` 实例的 `functions()` 方法传递的任何工具都包含在从该 `ChatModel` 实例对 Model 的每次调用中，可能被运行时选项覆盖。
- 通过默认 `FunctionCallingOptions` 实例的 `functionCallbacks()` 方法传递的任何工具仅可用于运行时动态解析（参见 [工具解析](/spring/spring-ai/api/tools#tool-resolution)），但除非显式请求，否则永远不会包含在对 Model 的任何调用中。

从 1.0.0-M6 开始：

- 通过默认 `FunctionCallingOptions` 实例的 `functions()` 方法或 `functionCallbacks()` 传递的任何工具现在以相同的方式处理：它包含在从该 `ChatModel` 实例对 Model 的每次调用中，可能被运行时选项覆盖。这样，工具包含在对 Model 的调用中的方式就一致了，并防止了由于 `functionCallbacks()` 和所有其他选项之间的行为差异而造成的任何混淆。

如果您想让工具可用于运行时动态解析，并且仅在显式请求时才将其包含在对 Model 的聊天请求中，您可以使用 [工具解析](/spring/spring-ai/api/tools#tool-resolution) 中描述的策略之一。

::: info 注意
1.0.0-M6 引入了用于处理工具调用的新 API。除上述场景外，所有场景都保持了对旧 API 的向后兼容性。旧 API 仍然可用，但已弃用，将在 1.0.0-M7 中移除。
:::

### 移除已弃用的 Amazon Bedrock Chat Model {#removal-of-deprecated-amazon-bedrock-chat-models}

从 1.0.0-M6 开始，Spring AI 过渡到使用 Amazon Bedrock 的 Converse API 来实现 Spring AI 中的所有聊天对话实现。
除了 Cohere 和 Titan 的 Embedding Model 外，所有 Amazon Bedrock Chat Model 都已移除。

::: info 注意
有关使用 Chat Model 的信息，请参阅 [Bedrock Converse](/spring/spring-ai/api/chat/bedrock-converse) 文档。
:::

### 更改为使用 Spring Boot 3.4.2 进行依赖管理 {#changes-to-use-spring-boot-3-4-2-for-dependency-management}

Spring AI 更新为使用 Spring Boot 3.4.2 进行依赖管理。您可以参考[此处](https://github.com/spring-projects/spring-boot/blob/v3.4.2/spring-boot-project/spring-boot-dependencies/build.gradle)了解 Spring Boot 3.4.2 管理的依赖项

#### 必需操作 {#required-actions-2}

- 如果您要升级到 Spring Boot 3.4.2，请确保参阅[此](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.4-Release-Notes#upgrading-from-spring-boot-33)文档了解配置 REST Client 所需的更改。值得注意的是，如果类路径上没有 HTTP 客户端库，这可能会导致使用 `JdkClientHttpRequestFactory`，而以前会使用 `SimpleClientHttpRequestFactory`。要切换到使用 `SimpleClientHttpRequestFactory`，您需要设置 `spring.http.client.factory=simple`。
- 如果您使用的是不同版本的 Spring Boot（例如 Spring Boot 3.3.x）并且需要特定版本的依赖项，您可以在构建配置中覆盖它。

### Vector Store API 更改 {#vector-store-api-changes}

在 1.0.0-M6 版本中，`VectorStore` 接口中的 `delete` 方法已修改为 void 操作，而不是返回 `Optional<Boolean>`。
如果您的代码以前检查了删除操作的返回值，您需要移除此检查。
如果删除失败，该操作现在会抛出异常，提供更直接的错误处理。

#### 1.0.0-M6 之前: {#before-1-0-0-m6}

```java
Optional<Boolean> result = vectorStore.delete(ids);
if (result.isPresent() && result.get()) {
    // handle successful deletion
}
```

#### 1.0.0-M6 及更高版本: {#in-1-0-0-m6-and-later}

```java
vectorStore.delete(ids);
// 如果没有抛出异常则删除成功
```

## 升级到 1.0.0.M5 {#upgrading-to-1-0-0-m5}

- Vector Builder 已重构以保持一致性。
- 当前 VectorStore 实现的构造函数已弃用，请使用 builder 模式。
- VectorStore 实现包已移动到唯一的包名中，以避免跨 artifact 冲突。例如从 `org.springframework.ai.vectorstore` 到 `org.springframework.ai.pgvector.vectorstore`。

## 升级到 1.0.0.RC3 {#upgrading-to-1-0-0-rc3}

- 可移植聊天选项（`frequencyPenalty`、`presencePenalty`、`temperature`、`topP`）的类型已从 `Float` 更改为 `Double`。

## 升级到 1.0.0.M2 {#upgrading-to-1-0-0-m2}

- Chroma Vector Store 的配置前缀已从 `spring.ai.vectorstore.chroma.store` 更改为 `spring.ai.vectorstore.chroma`，以与其他 Vector Store 的命名约定保持一致。

- 能够初始化 schema 的 Vector Store 上 `initialize-schema` 属性的默认值现在设置为 `false`。
  这意味着如果期望在应用程序启动时创建 schema，应用程序现在需要在支持的 Vector Store 上显式选择 schema 初始化。
  并非所有 Vector Store 都支持此属性。
  请参阅相应的 Vector Store 文档了解更多详情。
  以下是目前不支持 `initialize-schema` 属性的 Vector Store：

  1. Pinecone
  2. Weaviate

- 在 Bedrock Jurassic 2 中，聊天选项 `countPenalty`、`frequencyPenalty` 和 `presencePenalty`
  已重命名为 `countPenaltyOptions`、`frequencyPenaltyOptions` 和 `presencePenaltyOptions`。
  此外，聊天选项 `stopSequences` 的类型已从 `String[]` 更改为 `List<String>`。

- 在 Azure OpenAI 中，聊天选项 `frequencyPenalty` 和 `presencePenalty` 的类型
  已从 `Double` 更改为 `Float`，与所有其他实现保持一致。

## 升级到 1.0.0.M1 {#upgrading-to-1-0-0-m1}

在我们发布 1.0.0 M1 的过程中，我们进行了几项破坏性更改。抱歉，这是为了更好的发展！

### ChatClient 更改 {#chatclient-changes}

进行了一个重大更改，将"旧" `ChatClient` 的功能移动到了 `ChatModel` 中。"新" `ChatClient` 现在接受一个 `ChatModel` 实例。这样做是为了支持以类似于 Spring 生态系统中其他客户端类（如 `RestClient`、`WebClient` 和 `JdbcClient`）的风格创建和执行 Prompt 的流式 API。有关流式 API 的更多信息，请参阅 [JavaDoc](https://docs.spring.io/spring-ai/docs/current/api/)，适当的参考文档即将推出。

我们将"旧" `ModelClient` 重命名为 `Model`，并重命名了实现类，例如 `ImageClient` 被重命名为 `ImageModel`。`Model` 实现代表在 Spring AI API 和底层 AI Model API 之间进行转换的可移植层。

一个新的 `model` 包，包含用于支持为任何输入/输出数据类型组合创建 AI Model Client 的接口和基类。目前，chat 和 image model 包实现了这一点。我们将很快将 embedding 包更新到这个新模型。

一个新的"可移植选项"设计模式。我们希望在 `ModelCall` 中尽可能多地提供跨不同基于聊天的 AI Model 的可移植性。有一组通用的生成选项，然后是特定于模型提供者的选项。使用了一种类似"鸭子类型"的方法。model 包中的 `ModelOptions` 是一个标记接口，表示此类的实现将提供模型的选项。请参阅 `ImageOptions`，这是一个定义所有 text→image `ImageModel` 实现的可移植选项的子接口。然后 `StabilityAiImageOptions` 和 `OpenAiImageOptions` 提供每个模型提供者特定的选项。所有选项类都通过流式 API builder 创建，都可以传递到可移植的 `ImageModel` API 中。这些选项数据类型用于 `ImageModel` 实现的自动配置/配置属性。

### Artifact 名称更改 {#artifact-name-changes}

重命名的 POM artifact 名称：
\- spring-ai-qdrant → spring-ai-qdrant-store
\- spring-ai-cassandra → spring-ai-cassandra-store
\- spring-ai-pinecone → spring-ai-pinecone-store
\- spring-ai-redis → spring-ai-redis-store
\- spring-ai-qdrant → spring-ai-qdrant-store
\- spring-ai-gemfire → spring-ai-gemfire-store
\- spring-ai-azure-vector-store-spring-boot-starter → spring-ai-azure-store-spring-boot-starter
\- spring-ai-redis-spring-boot-starter → spring-ai-starter-vector-store-redis

## 升级到 0.8.1 {#upgrading-to-0-8-1}

之前的 `spring-ai-vertex-ai` 已重命名为 `spring-ai-vertex-ai-palm2`，`spring-ai-vertex-ai-spring-boot-starter` 已重命名为 `spring-ai-vertex-ai-palm2-spring-boot-starter`。

因此，您需要将依赖从

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai</artifactId>
</dependency>
```

更改为

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2</artifactId>
</dependency>
```

相关的 Palm2 模型 Boot starter 已从

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-spring-boot-starter</artifactId>
</dependency>
```

更改为

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-vertex-ai-palm2-spring-boot-starter</artifactId>
</dependency>
```

- 重命名的类（01.03.2024）

  - VertexAiApi → VertexAiPalm2Api
  - VertexAiClientChat → VertexAiPalm2ChatClient
  - VertexAiEmbeddingClient → VertexAiPalm2EmbeddingClient
  - VertexAiChatOptions → VertexAiPalm2ChatOptions

## 升级到 0.8.0 {#upgrading-to-0-8-0}

### 2024年1月24日更新 {#january-24-2024-update}

- 将 `prompt`、`messages` 和 `metadata` 包移动到 `org.springframework.ai.chat` 的子包中
- 新功能是 **text to image** 客户端。类为 `OpenAiImageModel` 和 `StabilityAiImageModel`。有关用法，请参阅集成测试，文档即将推出。
- 一个新的 `model` 包，包含用于支持为任何输入/输出数据类型组合创建 AI Model Client 的接口和基类。目前，chat 和 image model 包实现了这一点。我们将很快将 embedding 包更新到这个新模型。
- 一个新的"可移植选项"设计模式。我们希望在 `ModelCall` 中尽可能多地提供跨不同基于聊天的 AI Model 的可移植性。有一组通用的生成选项，然后是特定于模型提供者的选项。使用了一种类似"鸭子类型"的方法。model 包中的 `ModelOptions` 是一个标记接口，表示此类的实现将提供模型的选项。请参阅 `ImageOptions`，这是一个定义所有 text→image `ImageModel` 实现的可移植选项的子接口。然后 `StabilityAiImageOptions` 和 `OpenAiImageOptions` 提供每个模型提供者特定的选项。所有选项类都通过流式 API builder 创建，都可以传递到可移植的 `ImageModel` API 中。这些选项数据类型用于 `ImageModel` 实现的自动配置/配置属性。

### 2024年1月13日更新 {#january-13-2024-update}

以下 OpenAi 自动配置聊天属性已更改

- 从 `spring.ai.openai.model` 到 `spring.ai.openai.chat.model`。
- 从 `spring.ai.openai.temperature` 到 `spring.ai.openai.chat.temperature`。

有关 OpenAi 属性的更新文档，请参阅：<https://docs.spring.io/spring-ai/reference/api/chat/openai-chat.html>

### 2023年12月27日更新 {#december-27-2023-update}

将 SimplePersistentVectorStore 和 InMemoryVectorStore 合并为 SimpleVectorStore
\* 用 SimpleVectorStore 替换 InMemoryVectorStore

### 2023年12月20日更新 {#december-20-2023-update}

重构 Ollama 客户端及相关类和包名

- 用 org.springframework.ai.ollama.OllamaModelCall 替换 org.springframework.ai.ollama.client.OllamaClient。
- OllamaChatClient 方法签名已更改。
- 将 org.springframework.ai.autoconfigure.ollama.OllamaProperties 重命名为 org.springframework.ai.model.ollama.autoconfigure.OllamaChatProperties，并将前缀更改为：`spring.ai.ollama.chat`。一些属性也已更改。

### 2023年12月19日更新 {#december-19-2023-update}

重命名 AiClient 及相关类和包名

- 将 AiClient 重命名为 ChatClient
- 将 AiResponse 重命名为 ChatResponse
- 将 AiStreamClient 重命名为 StreamingChatClient
- 将包 org.sf.ai.client 重命名为 org.sf.ai.chat

重命名 artifact ID

- `transformers-embedding` 改为 `spring-ai-transformers`

将 Maven 模块从顶层目录和 `embedding-clients` 子目录移动到单个 `models` 目录下。

### 2023年12月1日 {#december-1-2023}

我们正在转换项目的 Group ID：

- **从**：`org.springframework.experimental.ai`
- **到**：`org.springframework.ai`

Artifact 仍将托管在如下所示的 snapshot 仓库中。

main 分支将移动到版本 `0.8.0-SNAPSHOT`。
它将在一两周内不稳定。
如果您不想使用最前沿的版本，请使用 0.7.1-SNAPSHOT。

您可以像以前一样访问 `0.7.1-SNAPSHOT` artifact，并仍然可以访问 [0.7.1-SNAPSHOT 文档](https://markpollack.github.io/spring-ai-0.7.1/)。

### 0.7.1-SNAPSHOT 依赖 {#0-7-1-snapshot-dependencies}

- Azure OpenAI

  ```xml
  <dependency>
      <groupId>org.springframework.experimental.ai</groupId>
      <artifactId>spring-ai-azure-openai-spring-boot-starter</artifactId>
      <version>0.7.1-SNAPSHOT</version>
  </dependency>
  ```

- OpenAI

  ```xml
  <dependency>
      <groupId>org.springframework.experimental.ai</groupId>
      <artifactId>spring-ai-openai-spring-boot-starter</artifactId>
      <version>0.7.1-SNAPSHOT</version>
  </dependency>
  ```
