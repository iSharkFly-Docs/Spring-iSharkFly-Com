# ChatModel Tool Calling {#chatmodel-tool-calling}

`ChatModel` 是与 chat 提供商的低级请求/响应接口。它接受工具定义，将它们发送到模型，并返回模型的响应。该响应中的工具调用**不会**自动执行——这是调用者的责任。

对于大多数应用程序，[`ChatClient`](/spring/spring-ai/api/tools) 是推荐的入口点：它通过 [`ToolCallingAdvisor`](/spring/spring-ai/api/tools/tool-calling-advisor) 处理工具调用循环，与内存和可观测性 advisor 组合，并支持自动配置扩展点。本页面适用于有意选择低级路径的用户。

## 何时直接使用 `ChatModel` {#when-to-use}

在以下情况下，`ChatModel` 是正确的选择：

- 您不想要 advisor 链（没有内存 advisor、没有可观测性 advisor、没有 `ToolCallingAdvisor`）。
- 您正在将工具调用集成到自定义编排器（领域特定的工作流引擎、非 Spring 代理框架）中，该编排器拥有自己的循环。
- 您正在 Spring AI 之上构建基础设施——例如，自定义 `ChatClient` 实现，或公开自己更高级 API 的库。

对于其他所有情况——chat 应用程序、RAG、代理工作流、工具密集型助手——请使用 `ChatClient`。

## 无内部工具执行 {#no-internal-tool-execution}

`ChatModel` 不执行工具调用。`ChatModel.call(prompt)` 和 `ChatModel.stream(prompt)` 返回模型的原始响应，包括任何工具调用请求，但不执行它们。执行请求的工具并重新调用模型是调用者的责任——参见[手动驱动循环](/spring/spring-ai/api/tools/chatmodel-tool-calling#driving-the-loop-manually)。

::: info 注意
如果您来自 Spring AI 1.x，其中每个 `ChatModel` 运行自己的内部工具执行循环，请参阅[从 1.x 升级到 2.0 的工具调用](/spring/spring-ai/upgrade-notes#tool-calling-1x-to-2x)了解更改内容和迁移方法。
:::

## 将工具传递给 `ChatModel` {#passing-tools}

工具通过 `ToolCallingChatOptions.toolCallbacks(...)` 传递。选项接受 `List<ToolCallback>` 或 `ToolCallback[]`。使用 `ToolCallbacks.from(...)` 将 `@Tool` 注解的对象转换为回调。

### 每请求工具 {#per-request-tools}

```java
ChatModel chatModel = ...
ToolCallback[] tools = ToolCallbacks.from(new DateTimeTools());

ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

Prompt prompt = new Prompt("What day is tomorrow?", chatOptions);
ChatResponse response = chatModel.call(prompt);
```

这会将工具定义发送到模型。如果模型决定调用工具，响应包含调用请求；您自己执行它（参见[手动驱动循环](/spring/spring-ai/api/tools/chatmodel-tool-calling#driving-the-loop-manually)）。

### 默认工具（在模型上配置） {#default-tools}

一些 `ChatModel` 构建器接受默认选项。在默认选项中设置的工具适用于每个请求，除非被覆盖：

```java
ToolCallback[] dateTimeTools = ToolCallbacks.from(new DateTimeTools());

ChatModel chatModel = OllamaChatModel.builder()
    .ollamaApi(OllamaApi.builder().build())
    .options(ToolCallingChatOptions.builder()
        .toolCallbacks(dateTimeTools)
        .build())
    .build();
```

::: warning 警告
默认工具在通过此 `ChatModel` 实例发出的每个请求上发送到模型。这对于应该始终可用的工具很方便，但也可能很危险——风险级别和破坏性工具通常应该按请求添加，而不是作为默认值。
:::

### 覆盖语义 {#override-semantics}

当工具同时在 `ChatModel` 的默认选项和每请求选项中设置时，**每请求工具列表完全替换默认值**：

```java
ChatModel chatModel = OllamaChatModel.builder()
    .options(ToolCallingChatOptions.builder()
        .toolCallbacks(defaultTools)  // 5 个默认工具
        .build())
    .build();

ChatOptions runtimeOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(otherTool)          // 1 个工具
    .build();

ChatResponse response = chatModel.call(new Prompt("...", runtimeOptions));
// 模型只看到 otherTool——defaultTools 被替换，而不是追加。
```

要在单个请求上使用默认值加一个额外工具，请在运行时选项中显式包含默认值：

```java
List<ToolCallback> combined = new ArrayList<>(Arrays.asList(defaultTools));
combined.add(otherTool);

ChatOptions runtimeOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(combined)
    .build();
```

::: info 注意
此覆盖行为特定于 `ChatModel` API。使用 `ChatClient` 时，每次调用的 `.tools(...)` **追加**到 `.defaultTools(...)`——两层自然组合。参见[将工具传递给 ChatClient](/spring/spring-ai/api/tools#passing-tools)。
:::

## 手动驱动循环 {#driving-the-loop-manually}

当模型返回带有工具调用的响应时，您执行工具并使用结果再次调用模型。这是 `ToolCallingAdvisor` 为 `ChatClient` 自动运行的循环。使用 `ChatModel` 时，您自己编写它。

### 阻塞 {#blocking-loop}

```java
ChatModel chatModel = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

Prompt prompt = new Prompt("What is the weather in Amsterdam and Paris?", chatOptions);
ChatResponse response = chatModel.call(prompt);

while (response.hasToolCalls()) {
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);

    if (result.returnDirect()) {
        // 工具的 returnDirect=true——跳出而不发送回模型
        return result.conversationHistory();
    }

    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatModel.call(prompt);
}

String finalAnswer = response.getResult().getOutput().getText();
```

关键组件：

- `ToolCallingManager`——执行工具调用。默认的 `DefaultToolCallingManager` 由 Spring Boot 自动配置。当您不使用自动配置时，使用 `ToolCallingManager.builder().build()` 手动构建一个。
- `response.hasToolCalls()`——如果模型请求了至少一个工具则为 `true`。
- `toolCallingManager.executeToolCalls(prompt, response)`——查找每个请求的工具，执行它，并返回包含更新的对话历史的 `ToolExecutionResult`。
- `result.returnDirect()`——如果**所有**被调用的工具都有 `returnDirect = true` 则为 `true`。参见 [Return Direct](/spring/spring-ai/api/tools/chatmodel-tool-calling#return-direct)。
- `result.conversationHistory()`——原始消息加上助手的工具调用请求和工具响应。将此用作下一个提示词的消息。

### 流式 {#streaming-loop}

流式变体通过 `ChatClientMessageAggregator` 聚合每次迭代的块，然后检查工具调用。您可以在聚合时将原始块流转发给下游订阅者（例如 SSE 端点）：

```java
ChatModel chatModel = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(tools)
    .build();

Prompt prompt = new Prompt("What is the weather in Amsterdam and Paris?", chatOptions);

while (true) {
    AtomicReference<ChatResponse> aggregated = new AtomicReference<>();

    new MessageAggregator().aggregate(
        chatModel.stream(prompt).doOnNext(chunk -> forwardToSse(chunk)),
        aggregated::set
    ).blockLast();

    ChatResponse response = aggregated.get();
    if (!response.hasToolCalls()) {
        break;
    }

    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);
    if (result.returnDirect()) {
        break;
    }
    prompt = new Prompt(result.conversationHistory(), chatOptions);
}
```

对于具有完整 advisor 组合的 `ChatClient` 驱动的流式，请参阅 [ToolCallingAdvisor：用户控制的流式](/spring/spring-ai/api/tools/tool-calling-advisor#user-controlled-streaming)。

## 工具上下文 {#tool-context}

工具上下文——传递给工具方法的非模型数据——在 `ChatModel` 中的工作方式与 `ChatClient` 相同。通过 `ToolCallingChatOptions` 设置它：

```java
ChatOptions chatOptions = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new CustomerTools()))
    .toolContext(Map.of("tenantId", "acme"))
    .build();

Prompt prompt = new Prompt("Tell me about customer 42", chatOptions);
chatModel.call(prompt);
```

当同时设置默认和运行时 `toolContext` 时，结果上下文是两者的**合并**（与 `toolCallbacks` 不同，它是被替换的）——对于匹配的键，运行时条目优先于默认值。

参见[工具上下文](/spring/spring-ai/api/tools#tool-context)了解工具端 API。

## Return Direct {#return-direct}

`returnDirect` 标志由 `ToolCallingManager.executeToolCalls(...)` 执行。执行后，检查 `ToolExecutionResult.returnDirect()`：

```java
ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response);

if (result.returnDirect()) {
    // 跳过下一次模型调用——将工具结果返回给调用者
    return result.conversationHistory();
}
```

如果模型在单次迭代中请求了多个工具调用，则只有当**所有**被调用的工具都有 `returnDirect = true` 时，`returnDirect()` 才为 `true`。参见 [Return Direct](/spring/spring-ai/api/tools#return-direct) 了解如何在工具上声明该标志。

## 另请参阅 {#see-also}

- [Tool Calling 工具调用](/spring/spring-ai/api/tools)——推荐的基于 `ChatClient` 的路径
- [`ToolCallingAdvisor`](/spring/spring-ai/api/tools/tool-calling-advisor)——为 `ChatClient` 运行循环的 advisor
- [使用 ChatClient 的用户控制流式](/spring/spring-ai/api/tools/tool-calling-advisor#user-controlled-streaming)——advisor 链仍然存在的类似模式
- [从 1.x 升级到 2.0 的工具调用](/spring/spring-ai/upgrade-notes#tool-calling-1x-to-2x)
