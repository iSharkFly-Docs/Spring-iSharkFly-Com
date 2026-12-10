# Tool Call 确认 {#ToolCallConfirmation}

有些工具不应该仅仅因为模型请求就运行。
预订航班、删除文件或发送电子邮件是用户可能想要先批准的操作。
Spring AI 允许您将此类工具标记为需要确认。
当模型调用其中一个时，工具调用循环*暂停*：该回复的任何工具调用都不会运行，回复会带着等待决定的调用返回给您的应用程序。
您的应用程序将它们展示给用户，按照用户的决定运行回复的调用，然后使用结果继续对话。

循环在等待时不保留任何状态。
暂停是一个普通的响应，恢复是一个普通的请求。
这使该功能在框架端保持无状态，只要您的应用程序保持对话，它就能在重启后存活。

::: info 注意
Tool call 确认自 Spring AI 2.1.0 起可用。
:::

## 工作原理 {#how-it-works}

确认检查位于 `ToolCallingManager` 中，这是执行工具调用的组件。
管理器的每个调用者都能获得它，包括 `ToolCallingAdvisor` 循环、自定义循环和[用户控制的执行](/spring/spring-ai/api/tools#user-controlled-tool-execution)。

1. 模型回复一个或多个工具调用。
2. 在回复的任何调用运行之前，管理器询问其 `ToolCallConfirmationPolicy` 哪些调用需要确认。
3. 如果有任何调用需要确认，管理器抛出 `ToolCallConfirmationRequiredException`，回复的任何内容都不会运行。
4. `ToolCallingAdvisor` 捕获异常并将回复返回给调用者，在响应元数据中列出等待决定的调用的键。键通常是调用的 id。
5. 您的应用程序为回复的每个工具调用收集一个 `ToolCallDecision`：允许它，或用消息拒绝它。
6. 您的应用程序通过 `ToolCallingManager.executeToolCalls(prompt, reply, decisions)` 使用这些决定运行回复的调用。
   允许的调用会运行，拒绝的调用会用决定的消息作为调用结果回复模型，而不是运行。
7. 您的应用程序将工具结果作为下一个请求发送给模型，对话继续。

## 标记需要确认的工具 {#marking-tools}

使用默认策略时，当工具的元数据这样说明时，工具需要确认。
对于 `@Tool` 方法，设置 `requiresConfirmation`：

```java
class BookingTools {

    @Tool(description = "Book a flight", requiresConfirmation = true)
    String bookFlight(String flightNumber) {
        return bookingService.book(flightNumber);
    }

    @Tool(description = "Get the status of a flight")
    String flightStatus(String flightNumber) {
        return bookingService.status(flightNumber);
    }

}
```

对于编程式工具，在 `ToolMetadata` 上设置它：

```java
ToolCallback bookFlight = FunctionToolCallback.builder("bookFlight", bookingService::book)
    .description("Book a flight")
    .inputType(BookingRequest.class)
    .toolMetadata(ToolMetadata.builder().requiresConfirmation(true).build())
    .build();
```

`flightStatus` 的调用照常运行。
同时请求 `flightStatus` 和 `bookFlight` 的回复会整体暂停，以便用户在任何内容运行之前对回复做出决定。

## 确认策略 {#confirmation-policy}

`ToolCallConfirmationPolicy` 决定哪些调用需要确认。
它看到工具调用及其名称和参数，以及调用将使用的工具的元数据。

| 策略 | 需要确认的调用 |
| --- | --- |
| `ToolCallConfirmationPolicy.fromToolMetadata()` | 标记为 `requiresConfirmation` 的工具的调用。这是默认值。 |
| `ToolCallConfirmationPolicy.forTools("bookFlight", "cancelBooking")` | 命名工具的调用，无论其元数据如何。对于您不拥有的工具很有用，例如 MCP 工具。 |
| `ToolCallConfirmationPolicy.none()` | 无调用。 |
| `policy.or(other)` | 任一策略命名的调用。 |

由于策略是一个函数式接口，它也可以查看参数：

```java
ToolCallConfirmationPolicy expensiveTransfers = (toolCall, toolMetadata) ->
        toolCall.name().equals("transferMoney") && amountOf(toolCall.arguments()) > 1_000;
```

在 `ToolCallingManager` 上配置策略，并将该管理器传递给工具调用 advisor：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .toolCallConfirmationPolicy(ToolCallConfirmationPolicy.fromToolMetadata()
        .or(ToolCallConfirmationPolicy.forTools("deleteFile")))
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(ToolCallingAdvisor.builder().toolCallingManager(toolCallingManager).build())
    .defaultTools(new BookingTools())
    .build();
```

恢复时使用相同的管理器运行决定。

### Spring Boot {#spring-boot}

自动配置的 `ToolCallingManager` 默认遵循 `requiresConfirmation` 标志。
`ChatClient` 和 Tool Search Tool 自动配置使用该管理器，您的应用程序在恢复时也可以通过注入它来使用。

使用属性命名其他工具，例如您无法注解的工具，如 MCP 工具：

```properties
spring.ai.tools.confirmation.tools=deleteFile,transferMoney
```

使用模型看到的名称，包括任何前缀，因为不匹配任何工具的名称没有效果。

对于查看调用本身的规则，声明 `ToolCallConfirmationPolicy` bean：

```java
@Bean
ToolCallConfirmationPolicy largeTransfers() {
    return (toolCall, toolMetadata) -> toolCall.name().equals("transferMoney")
            && amountOf(toolCall.arguments()) > 1_000;
}
```

自动配置使用 `or` 组合标志、属性和每个策略 bean：当其中任何一个这样说时，调用需要确认。
因此，属性或 bean 只能添加需要确认的调用，永远不能移除它们。
停止遵循 `requiresConfirmation` 标志的唯一方法是显式禁用它，这会在启动时记录警告：

```properties
spring.ai.tools.confirmation.enabled=false
```

仅在没有人可以确认的地方这样做，例如测试或批处理作业。
列出的工具和策略 bean 仍然适用。

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| `spring.ai.tools.confirmation.enabled` | 标记为 `requiresConfirmation` 的工具的调用是否需要用户确认。 | `true` |
| `spring.ai.tools.confirmation.tools` | 无论其元数据如何，其调用都需要确认的工具名称。 | — |

要完全控制策略，声明您自己的 `ToolCallingManager` bean，它将替换自动配置的那个。

## 识别暂停的回复 {#pausing}

暂停的回复是一个普通的 `ChatResponse`，其助手消息包含工具调用。
`ToolCallDecisions.awaitingDecision(response)` 返回等待决定的调用的键，对于任何其他响应返回空列表。
键通常是调用的 id，参见 [Tool Call 键](/spring/spring-ai/api/tools/tool-call-confirmation#tool-call-keys)。

```java
ChatResponse reply = chatClient.prompt()
    .user("Book flight VX205 for tomorrow")
    .call()
    .chatResponse();

List<String> awaiting = ToolCallDecisions.awaitingDecision(reply);
if (!awaiting.isEmpty()) {
    List<AssistantMessage.ToolCall> toolCalls = reply.getResult().getOutput().getToolCalls();
    // 向用户展示调用及其名称和参数
}
```

::: warning 重要
使用 `chatResponse()` 或 `chatClientResponse()` 读取回复。
`content()` 返回暂停回复的文本，通常是空的，不会给出循环暂停的任何迹象。
流式的 `content()` 只是结束。
:::

键命名需要确认的调用。
决定仍必须覆盖回复的*每个*调用，参见[决定](/spring/spring-ai/api/tools/tool-call-confirmation#decisions)。

流式传输时，回复的文本照常流式传输，最后一个块携带工具调用和等待键。
检查最后一个块，因为聚合的响应不携带键：

```java
List<ChatResponse> chunks = chatClient.prompt()
    .user("Book flight VX205 for tomorrow")
    .stream()
    .chatResponse()
    .collectList()
    .block();

ChatResponse last = chunks.get(chunks.size() - 1);
List<String> awaiting = ToolCallDecisions.awaitingDecision(last);
```

最后一个块保留回复的完成原因，因此循环外的 advisor 照常看到回合的结束。

### Tool Call 键 {#tool-call-keys}

决定通过键命名回复的调用。
调用的键是其 id。
一些模型提供商返回没有 id 的工具调用，回复可以给两个调用相同的 id。
这样的调用通过其在回复中的位置来命名：`#0` 表示第一个调用，`#1` 表示第二个，依此类推。

`ToolCallDecisions.toolCallKeys(message)` 按照 `message.getToolCalls()` 的顺序返回回复调用的键，因此您可以在每个调用旁边显示其键：

```java
AssistantMessage message = reply.getResult().getOutput();
List<String> keys = ToolCallDecisions.toolCallKeys(message);
for (int i = 0; i < keys.size(); i++) {
    AssistantMessage.ToolCall toolCall = message.getToolCalls().get(i);
    // 显示 keys.get(i) 的 toolCall.name() 和 toolCall.arguments()
}
```

回复本身永远不会更改：暂停的回复和工具结果携带模型给出的 id。
位置键取决于回复工具调用的顺序，因此使用存储的回复恢复，其调用保持原始顺序。

## 决定 {#decisions}

`ToolCallDecisions` 为暂停回复的每个工具调用持有一个 `ToolCallDecision`：

```java
ToolCallDecisions decisions = ToolCallDecisions.of(
        ToolCallDecision.allow("call_1"),
        ToolCallDecision.deny("call_2"),
        ToolCallDecision.deny("call_3", "The user wants an aisle seat, ask again."));
```

- `allow(key)` 让调用运行。
- `deny(key)` 用 `ToolCallDecision.DEFAULT_DENY_MESSAGE` 作为调用结果回复模型。
- `deny(key, message)` 用您的消息回复模型，以便它可以做出反应，例如向用户提问。

管理器在任何内容运行之前强制执行三条规则，当其中一条被违反时抛出 `IllegalArgumentException`：

- **回复的每个调用都需要一个决定**，包括策略未标记的调用。
  恢复时不会再次咨询策略，因此调用不能因为工具或策略在此期间发生变化而漏掉。
- **决定必须命名回复的调用。**
- **允许的调用只能使用提示词携带的工具运行。**
  恢复永远不会回退到按名称解析工具。

## 恢复对话 {#resuming}

使用模型回答的提示词（携带工具）和暂停的回复，通过管理器运行决定。
结果的对话历史以回复和一个 `ToolResponseMessage` 结束，该消息按模型请求的顺序为每个调用持有一个结果。

您如何继续取决于谁保持对话。

### 您的应用程序保持对话 {#resuming-application-conversation}

将对话作为提示词传递并发送整个历史：

```java
ToolCallingChatOptions options = ToolCallingChatOptions.builder()
    .toolCallbacks(ToolCallbacks.from(new BookingTools()))
    .build();

// 模型用暂停回复回答的对话
Prompt prompt = new Prompt(conversation, options);

ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, reply, decisions);

String answer = chatClient.prompt()
    .messages(result.conversationHistory())
    .call()
    .content();
```

提示词可能以暂停的回复本身结束，历史随后只包含它一次。

### Chat Memory Advisor 保持对话 {#resuming-chat-memory}

::: info 注意
`MessageChatMemoryAdvisor` 和 `ChatMemory` API 自 2.1.0 起已弃用，将在 3.0.0 中移除，取而代之的是[会话记忆](/spring/spring-ai/api/session)；参见[迁移到会话记忆](/spring/spring-ai/api/chat-memory#chat-memory-migration)。
:::

内存已经包含用户消息和暂停的回复。
只发送工具结果，它们是历史的最后一条消息：

```java
ToolExecutionResult result = toolCallingManager.executeToolCalls(
        new Prompt(List.of(), options), reply, decisions);

List<Message> history = result.conversationHistory();

String answer = chatClient.prompt()
    .messages(history.get(history.size() - 1))
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, conversationId))
    .call()
    .content();
```

这适用于内存 advisor [在循环外](/spring/spring-ai/api/tools#outside-the-loop)（默认）和[在循环内](/spring/spring-ai/api/tools#inside-the-loop)。
在这两种情况下，内存最终包含用户消息、带有工具调用的回复、工具结果和最终答案，这是模型提供商期望的顺序。

### 多轮回合 {#multi-round-turns}

一个回合可以在暂停之前运行工具。
例如，模型使用非受控工具查找航班，然后请求使用受控工具预订它。
暂停的响应只携带暂停的回复，而不是回合的早期轮次：它们的工具调用和工具结果留在循环内。

这些轮次最终在哪里取决于内存 advisor 的位置：

- **在循环外**（默认），内存永远看不到它们。
  恢复的请求到达模型时没有早期结果，因此模型可能缺少它基于暂停调用的信息。
  保持对话本身的应用程序也有同样的差距，因为它只收到暂停的回复。
- **在循环内**，内存在每轮发生时存储它。
  恢复的请求携带整个回合，包括早期的工具调用和结果。

如果您的应用程序的回合可以在受控工具之前运行工具，请将内存 advisor 放在循环内：

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory)
        .order(ToolCallingAdvisor.DEFAULT_ORDER + 100)
        .build())
    .defaultTools(new BookingTools())
    .build();
```

然后自动注册的 `ToolCallingAdvisor` 只转发每轮的最新消息，将历史留给内存。
如果您自己注册 `ToolCallingAdvisor`，请在其构建器上调用 `disableInternalConversationHistory()`。
按照 [Chat Memory Advisor 保持对话](/spring/spring-ai/api/tools/tool-call-confirmation#resuming-chat-memory) 中所示恢复。
在循环内，内存存储工具调用和工具结果，因此请检查您的 `ChatMemoryRepository` 是否支持它们。
参见 [Tool Calling：循环内](/spring/spring-ai/api/tools#inside-the-loop)。

### Return Direct {#return-direct}

当回复的每个调用都被允许且每个被调用的工具都有 `returnDirect = true` 时，`result.returnDirect()` 为 `true`。
工具结果就是答案，模型不需要看到它们。
使用 `ToolExecutionResult.buildGenerations(result)` 将它们转换为调用者的生成。
被拒绝的调用总是将结果发送回模型。

### Tool Call 限制 {#limits}

[Tool call 限制](/spring/spring-ai/api/tools#tool-call-limits)适用于允许的调用。
恢复时，管理器计算它在提示词中找到的当前回合的调用，因此没有回合早期轮次的提示词计数更少的调用。
当超过限制时，管理器向您的应用程序抛出 `ToolCallLimitExceededException`，因为没有循环将其转换为回复。

## 安全考虑 {#security}

管理器使用其参数运行您给它的回复的工具调用。
**从最终用户无法更改的存储中读取暂停的回复**：您自己的对话存储、chat memory 或会话日志。
永远不要从客户端请求中获取它。
可以编辑回复的客户端可以使用任何参数运行任何工具，并自己批准调用。

框架不：

- **验证批准者。**
  检查做出决定的人是否可以批准调用是您应用程序的工作。
- **防止重放。**
  运行相同的决定两次会运行工具两次。
  使恢复幂等，或记录暂停已解决。
- **清理拒绝消息。**
  拒绝消息作为工具结果发送给模型。
  将其视为来自提供决定的人的模型输入。

## 放弃的暂停 {#abandoned-pauses}

如果用户从不做决定，chat memory 会持有一个带有工具调用但没有工具结果的回复。
大多数模型提供商会在下一个请求时拒绝这样的对话。
在您接受有待处理暂停的对话的新输入之前，解决暂停，例如通过用"用户继续了。"这样的消息拒绝所有调用。

使用[会话记忆](/spring/spring-ai/api/session/chat-client#session-chat-client-integrity)，`SessionTurnAdvisor` 在下一个回合开始时用中性的"没有为此工具调用记录结果。"回答待处理暂停的调用，因此如果您不解决暂停，对话仍然有效。
当模型应该了解用户拒绝时，自己拒绝调用。
接受新输入后，不要恢复该暂停。

## Tool Search Tool {#tool-search}

Tool call 确认与 [Tool Search Tool](/spring/spring-ai/api/tools/tool-search-tool) 一起工作。
搜索公开的工具携带其元数据，因此标记为 `requiresConfirmation` 的公开工具会像其他任何工具一样暂停循环。
使用携带完整工具集的提示词恢复，与您在 `ChatClient` 上配置的相同。

循环只返回暂停的回复，而不是之前的搜索轮次，就像任何[多轮回合](/spring/spring-ai/api/tools/tool-call-confirmation#multi-round-turns)一样。
当内存 advisor [在循环内](/spring/spring-ai/api/tools#inside-the-loop)时，内存保留这些轮次，恢复后再次提供公开的工具。
否则模型再次只看到搜索工具，如果需要另一个工具则重新搜索。

## 自定义 Tool Calling Manager {#custom-tool-calling-managers}

`ToolCallingManager.executeToolCalls(Prompt, ChatResponse, ToolCallDecisions)` 是一个抛出 `UnsupportedOperationException` 的默认方法。
委托给 `DefaultToolCallingManager` 的自定义管理器也应该委托此方法，就像 `GoogleGenAiToolCallingManager` 所做的那样。

## 另请参阅 {#see-also}

- [Tool Calling：用户控制的工具执行](/spring/spring-ai/api/tools#user-controlled-tool-execution)——自己驱动整个循环
- [ToolCallingAdvisor](/spring/spring-ai/api/tools/tool-calling-advisor)——暂停的循环
- [Tool Calling：内存和工具循环](/spring/spring-ai/api/tools#memory-and-the-tool-loop)——内存 advisor 位置
- [Tool Search Tool](/spring/spring-ai/api/tools/tool-search-tool)——渐进式工具公开
