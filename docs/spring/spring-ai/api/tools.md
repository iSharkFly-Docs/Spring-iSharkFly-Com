# 工具调用 {#Tools}

*工具调用*——AI 模型调用应用程序定义的函数并根据其结果采取行动的能力——是智能 AI 系统的基本构建块。只能生成文本的模型是聊天机器人；能够发现信息、采取行动并循环直到达成目标的模型是智能代理。

![智能代理循环](/spring/spring-ai/images/tools/spring-ai-agent-loop.png)

工具用于两个广泛的目的：

- **信息检索** — 用来自数据库、Web 服务、文件系统或搜索引擎的数据增强模型的知识。示例：获取当前天气、查询客户记录、查找最新新闻。
- **采取行动** — 在您的系统中执行操作。示例：发送电子邮件、预订航班、更新记录、触发工作流。

虽然我们将"工具调用"作为模型能力来讨论，但实际上是应用程序拥有工具调用逻辑。模型可以请求工具调用并提供输入参数；应用程序负责执行工具并返回结果。模型永远不会直接访问您工具背后的 API——这是一个关键的安全考虑。

## 架构概述 {#architecture-overview}

Spring AI 2.0 将工具调用循环作为 `ChatClient` advisor 链的一流、可组合组件。流程概览：

1. 您定义工具（[定义工具](/spring/spring-ai/api/tools#defining-tools)）并将它们传递给 `ChatClient`。
2. `ChatClient` 自动注册一个 `ToolCallingAdvisor`（[工具调用循环](/spring/spring-ai/api/tools#the-tool-calling-loop)）来驱动循环。
3. 模型决定调用哪些工具；`ToolCallingManager` 执行它们；循环继续直到模型产生没有工具调用的响应。
4. 链中的其他 advisor——记忆、可观测性、重试、自定义逻辑——通过单一调节与循环组合：**advisor 顺序**（[记忆和工具循环](/spring/spring-ai/api/tools#memory-and-the-tool-loop)）。

::: info 注意
此架构取代了 Spring AI 1.x 中的每个 `ChatModel` 工具执行循环。直接调用 `ChatModel` 仍然支持低级用例——参见 [ChatModel 工具调用](/spring/spring-ai/api/tools/chatmodel-tool-calling)。
:::

::: tip 提示
查看 [Chat 模型比较](/spring/spring-ai/api/chat/comparison) 以了解哪些模型支持工具调用。
:::

## 快速开始 {#quick-start}

通过用 `@Tool` 注解方法来定义工具：

```java
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.context.i18n.LocaleContextHolder;

class DateTimeTools {

    @Tool(description = "Get the current date and time in the user's timezone")
    String getCurrentDateTime() {
        return LocalDateTime.now().atZone(LocaleContextHolder.getTimeZone().toZoneId()).toString();
    }

    @Tool(description = "Set a user alarm for the given time, provided in ISO-8601 format")
    void setAlarm(String time) {
        LocalDateTime alarmTime = LocalDateTime.parse(time, DateTimeFormatter.ISO_DATE_TIME);
        System.out.println("Alarm set for " + alarmTime);
    }
}
```

通过 `.tools()` 将工具传递给 `ChatClient` 并提出需要它们的问题：

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Can you set an alarm 10 minutes from now?")
        .tools(new DateTimeTools())
        .call()
        .content();
```

模型决定调用 `getCurrentDateTime()`，然后使用计算的时间调用 `setAlarm(...)`。Spring AI 自动处理完整的往返。

## 定义工具 {#defining-tools}

Spring AI 提供三种定义工具的方式，从最高级到最明确：

| 风格 | 使用场景 | 章节 |
| --- | --- | --- |
| 声明式 `@Tool` | 您拥有该方法并希望最少仪式 | [声明式](/spring/spring-ai/api/tools#declarative-tool) |
| `MethodToolCallback` | 您需要对方法支持的工具进行编程控制 | [编程式：方法](/spring/spring-ai/api/tools#method-tool-callback) |
| `FunctionToolCallback` | 您想要公开 `Function` / `Supplier` / `Consumer` lambda 或方法引用 | [编程式：函数](/spring/spring-ai/api/tools#function-tool-callback) |

三种方式都产生流经同一循环的 `ToolCallback` 实例。您可以自由混合使用这些风格。

### 声明式：`@Tool` {#declarative-tool}

用 `@Tool` 注解任何方法——public、package-private、private；静态或实例：

```java
class WeatherTools {

    @Tool(description = "Get the current weather for a given city")
    public String getWeather(String city) {
        return weatherService.fetch(city);
    }
}
```

`@Tool` 注解支持：

- `name` — 工具名称。默认为方法名称。在提供给模型的工具集中必须唯一。
- `description` — 工具的作用以及何时使用它。强烈建议；没有它，模型不知道何时调用该工具。
- `returnDirect` — 直接将结果返回给调用者，而不是将其反馈给模型。参见[直接返回](/spring/spring-ai/api/tools#return-direct)。
- `requiresConfirmation` — 在工具调用运行之前暂停工具调用循环，以便人可以允许或拒绝它。
  参见[工具调用确认](/spring/spring-ai/api/tools/tool-call-confirmation)。
- `resultConverter` — 要使用的 `ToolCallResultConverter`。参见[结果转换](/spring/spring-ai/api/tools#result-conversion)。

::: info 注意
对于 AOT 编译（GraalVM 原生镜像），包含 `@Tool` 方法的类必须是 Spring bean（例如 `@Component`）。否则，用 `@RegisterReflection(memberCategories = MemberCategory.INVOKE_DECLARED_METHODS)` 注解它。
:::

添加 `@ToolParam` 来描述单个参数：

```java
class WeatherTools {

    @Tool(description = "Get the weather for a city at a specific time")
    public String getWeather(
            @ToolParam(description = "City name") String city,
            @ToolParam(description = "Time in ISO-8601 format", required = false) String at) {
        return weatherService.fetch(city, at);
    }
}
```

默认情况下，所有参数都是必需的。`@ToolParam(required = false)` 或 `@Nullable` 使参数可选。有关完整的 schema 自定义选项，请参见 [JSON Schema](/spring/spring-ai/api/tools#json-schema)。

### 编程式：`MethodToolCallback` {#method-tool-callback}

对于动态工具注册——当您不控制源类，或者想在运行时构建工具定义时——使用 `MethodToolCallback`：

```java
Method method = ReflectionUtils.findMethod(WeatherTools.class, "getWeather", String.class);

MethodToolCallback callback = MethodToolCallback.builder()
    .toolDefinition(ToolDefinitions.builder(method)
        .description("Get the current weather for a given city")
        .build())
    .toolMethod(method)
    .toolObject(new WeatherTools())
    .build();
```

对于实例方法，`toolObject` 是必需的，对于静态方法是可选的。有关完整的构建器 API，请参见[工具规范参考](/spring/spring-ai/api/tools#tool-specification-reference)。

### 编程式：`FunctionToolCallback` {#function-tool-callback}

对于由 `Function`、`Supplier`、`Consumer` 或 `BiFunction` 支持的工具——包括 lambda 和方法引用——使用 `FunctionToolCallback`：

```java
FunctionToolCallback callback = FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
    .description("Get the weather in location")
    .inputType(WeatherRequest.class)
    .build();
```

工厂接受名称和函数引用。构建器设置描述和输入类型（用于 JSON schema 生成）。

### `ToolCallback` Beans {#tool-callback-beans}

Spring AI 自动发现应用程序上下文中的 `ToolCallback` bean，并通过 `ToolCallbackResolver` 公开它们以进行基于名称的查找。将工具定义为 `@Bean` 一次，然后在需要的地方注入它：

```java
@Configuration(proxyBeanMethods = false)
class WeatherToolsConfig {

    @Bean
    ToolCallback currentWeather(WeatherService weatherService) {
        return FunctionToolCallback.builder("currentWeather", weatherService::getWeather)
            .description("Get the weather in location")
            .inputType(WeatherRequest.class)
            .build();
    }
}
```

注入并将 bean 传递给 `ChatClient`：

```java
@Autowired ToolCallback currentWeather;

ChatClient.create(chatModel)
    .prompt("What's the weather in Copenhagen?")
    .tools(currentWeather)
    .call()
    .content();
```

::: info 注意
Spring AI 2.0 移除了 `SpringBeanToolCallbackResolver` 模式，其中裸 `Function` bean 通过 `toolNames(...)` 按名称解析。工具现在必须注册为显式的 `ToolCallback` bean。参见[从 1.x 升级工具调用到 2.0](/spring/spring-ai/upgrade-notes#tool-calling-1x-to-2x)。
:::

## 将工具传递给 ChatClient {#passing-tools}

`ChatClient` 公开两个方法来提供工具：

```java
// 每次调用——工具仅对此单个请求可用
chatClient.prompt(...)
    .tools(new WeatherTools(), currentWeather)
    .call();

// 作为默认值——工具对从此客户端构建的每个请求可用
ChatClient client = ChatClient.builder(chatModel)
    .defaultTools(new WeatherTools(), currentWeather)
    .build();
```

两种方法都是**异构的**：它们接受 `@Tool` 注解的 POJO 实例、`ToolCallback` 实例、`ToolCallbackProvider` 实例以及任何这些的数组或集合。您可以在单个调用中混合使用这些风格。

每次调用的 `.tools(...)` **追加**到客户端的默认值——它不会替换它们。发送到模型的最终工具列表是 `.defaultTools(...)` 和在调用站点添加的任何 `.tools(...)` 的并集。

::: warning 警告
默认工具在从同一 `ChatClient.Builder` 构建的每个请求之间共享。它们对于应始终可用的工具很有用，但如果不小心使用也可能很危险——风险级别和破坏性工具通常应该按调用添加，而不是作为默认值。
:::

::: info 注意
通过底层 `ChatModel` 上的 `ToolCallingChatOptions.toolCallbacks(...)` 注册的工具**会**被请求级工具列表覆盖。有关优先级规则，请参见 [ChatModel 工具调用](/spring/spring-ai/api/tools/chatmodel-tool-calling)。
:::

## 工具调用循环 {#the-tool-calling-loop}

当您在 `ChatClient` 请求上调用 `.call()` 或 `.stream()` 时，请求流经 advisor 链。`ToolCallingAdvisor`——由 `DefaultChatClient` 自动注册——拥有工具执行生命周期：

![工具调用 Advisor 流程](/spring/spring-ai/images/tools/spring-ai-tool-calling-advisor-flow.png)

1. advisor 将请求连同所有注册的工具定义发送到模型。

2. 模型决定是否调用任何工具并返回响应。

3. 如果响应包含工具调用，advisor：

   1. 将它们交给 `ToolCallingManager`，它找到匹配的 `ToolCallback` 并执行它。
   2. 将工具结果追加到对话历史。
   3. 将更新的历史发送回模型。

4. 步骤 2-3 重复，直到模型产生没有工具调用的响应；该响应返回给调用者。

阻塞（`.call()`）和流式（`.stream()`）模式都完全支持。

`ToolCallingAdvisor` 是一个**递归 advisor**——它在循环的每次迭代中重新进入下游 advisor 链。相同的机制驱动结构化输出验证重试和任何其他循环 advisor 模式。参见[递归 Advisors](/spring/spring-ai/api/advisors-recursive) 了解底层模式。

`DefaultChatClient` 强制链中**恰好有一个 `ToolAdvisor`**。尝试注册第二个会导致明确的错误。

有关完整的 `ToolCallingAdvisor` 构建器 API、钩子方法和配置选项，请参见 [ToolCallingAdvisor](/spring/spring-ai/api/tools/tool-calling-advisor)。

### 流式工具调用参数 {#streaming-tool-call-arguments}

在流式传输时，其 API 流式传输工具调用参数的 chat 模型（Anthropic、OpenAI Chat Completions 和 Responses、Amazon Bedrock Converse、DeepSeek）也将它们流式传输给调用者，这样 UI 可以在模型仍在编写参数时显示模型正在调用哪个工具及其参数。
每个参数增量作为持有标记为 partial 的 `ToolCallPart` 的块到达（参见 `StreamingParts`），带有调用的 id 和 name 以及仅新的参数片段。
调用的第一个增量可能已经携带参数，也可能还没有。
连接起来，调用的片段就是它的参数，而单个片段通常不是有效的 JSON。
完整的工具调用仍然可能略有不同：例如，Bedrock 以 `{}` 完成没有参数的调用。
其 id 和 name 在单独增量上到达的调用，如某些 OpenAI 兼容服务器发送的那样，不会从 OpenAI Chat Completions 或 DeepSeek 流式传输增量，只有其完整的工具调用到达。

partial `ToolCallPart` 不是工具调用：`AssistantMessage.getToolCalls()` 和 `hasToolCalls()` 跳过它，所以 `ToolCallingManager` 永远不会执行它，`MessageAggregator` 不会聚合它，所以 memory advisor 永远不会持久化它。
chat 模型稍后在同一响应中发出完整的工具调用，`ToolCallingAdvisor` 执行它并像以前一样将该块排除在流之外。

```java
chatClient.prompt("Write a hello world script to hello.py")
    .tools(new FileTools())
    .stream()
    .chatResponse()
    .subscribe(response -> response.getResults().forEach(generation -> {
        for (MessagePart part : generation.getOutput().getParts()) {
            if (part instanceof ToolCallPart toolCallPart && StreamingParts.isPartial(part)) {
                ToolCall delta = toolCallPart.toolCall();
                ui.showToolCallProgress(delta.id(), delta.name(), delta.arguments());
            }
        }
    }));
```

`.stream().content()` 不受影响：参数增量块不携带文本。

## 记忆和工具循环 {#memory-and-the-tool-loop}

::: info 注意
`MessageChatMemoryAdvisor` 和 `ChatMemory` API 自 2.1.0 起已弃用，计划在 3.0.0 中移除，取而代之的是[会话记忆](/spring/spring-ai/api/session)；参见[迁移到会话记忆](/spring/spring-ai/api/chat-memory#chat-memory-migration)。
会话记忆 advisor 默认位于循环内部；参见 [ChatClient 集成](/spring/spring-ai/api/session/chat-client)。
:::

您将 `MessageChatMemoryAdvisor` 相对于 `ToolCallingAdvisor`（默认顺序 `HIGHEST_PRECEDENCE + 300`）的位置决定了记忆存储捕获多少对话上下文。

### 循环外部（默认） {#outside-the-loop}

`MessageChatMemoryAdvisor` 的默认顺序是 `HIGHEST_PRECEDENCE + 200`——低于 `ToolCallingAdvisor`，这将其置于循环**外部**。memory advisor：

- 在循环开始前加载一次历史。
- 仅在循环完成后持久化最终用户消息和最终助手消息。
- 永远不会看到工具调用请求或工具响应消息。

这是安全的默认值，适用于每个 `ChatMemoryRepository` 实现。它还与 Spring AI 1.x 的行为匹配，其中工具循环在每个 `ChatModel` 内部，记忆无法观察工具消息。

```java
var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())  // outside the loop by default
    .build();
```

### 循环内部 {#inside-the-loop}

要在后续轮次中为模型提供完整的工具记录——以便它可以推理已经尝试了什么、调用了哪些工具以及它们返回了什么——将 memory advisor 放在循环**内部**，给它一个大于 `ToolCallingAdvisor.DEFAULT_ORDER` 的顺序：

```java
var chatMemoryAdvisor = MessageChatMemoryAdvisor.builder(chatMemory)
    .order(BaseAdvisor.HIGHEST_PRECEDENCE + 400)  // inside (after) ToolCallingAdvisor
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(chatMemoryAdvisor)
    .build();
```

为避免重复写入，当 memory advisor 位于循环内部时，必须禁用 `ToolCallingAdvisor` 的内部对话历史。**使用自动注册的 `ToolCallingAdvisor`**，这是自动的——`DefaultChatClient` 检测循环内部的任何 `MemoryAdvisor` 并禁用内部历史，无需额外配置。如果您手动构造 `ToolCallingAdvisor`，请自己在构建器上调用 `.disableInternalConversationHistory()`。

::: info 注意
禁用内部历史只改变每轮转发给链其余部分的内容——无论如何，[工具调用限制](/spring/spring-ai/api/tools#tool-call-limits)仍然看到当前轮的完整历史，因此限制在嵌套在循环内部的 memory advisor 中仍然正常工作。
:::

![ChatMemoryAdvisor 在 ToolCallingAdvisor 循环内部](/spring/spring-ai/images/tools/spring-ai-tool-calling-with-inside-memory.png)

### 后端兼容性 {#backend-compatibility}

并非每个 `ChatMemoryRepository` 都能持久化工具消息。存储库必须知道如何与普通用户和助手轮次一起序列化 `ToolResponseMessage` 和工具调用请求消息——而大多数当前实现只建模后者。

截至 2.0，支持完整消息集的内置存储库是：

- [InMemoryChatMemoryRepository](/spring/spring-ai/api/chat-memory#_in_memory_repository)
- [RedisChatMemoryRepository](/spring/spring-ai/api/chat-memory#_redischatmemoryrepository)
- [Neo4jChatMemoryRepository](/spring/spring-ai/api/chat-memory#_neo4j_chatmemoryrepository)

它们中的任何一个在循环内部都是安全的。

::: tip 提示
对于具有完整工具消息支持、事件日志和轮次感知压缩的基于 JDBC 的持久化，使用[会话记忆](/spring/spring-ai/api/session)及其 [JDBC 存储库](/spring/spring-ai/api/session/jdbc)。
:::

## 扩展到数百个工具 {#scaling-to-hundreds-of-tools}

默认的 `ToolCallingAdvisor` 在每个请求上将所有注册的工具定义发送到模型。对于小型工具库来说这很好。在 30+ 工具——或在多服务器 MCP 设置中，会话可能聚合数百个工具定义——它会造成上下文膨胀、准确性下降和不必要的令牌成本。

`ToolSearchToolCallingAdvisor` 是一个即插即用的替代品，实现了**渐进式工具披露**模式：它每个会话索引一次完整的工具集，只注入一个内置的 `toolSearchTool`，模型使用它通过自然语言查询检索相关工具。只有发现的工具包含在后续请求中。

用单个属性启用它：

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

有关完整配置、索引策略、会话 ID 语义和调优选项，请参见[工具搜索工具](/spring/spring-ai/api/tools/tool-search-tool)。

## MCP 工具 {#mcp-tools}

[模型上下文协议](https://modelcontextprotocol.io)（MCP）是 AI 应用程序从远程服务器消费工具、资源和提示的标准化方式。Spring AI 从两个方向集成 MCP：您的应用程序可以从 MCP 服务器消费工具，也可以将自己的工具公开给 MCP 客户端。

### 消费 MCP 服务器工具 {#consuming-mcp-server-tools}

添加 MCP 客户端 starter 并配置到一个或多个 MCP 服务器的连接：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

```properties
spring.ai.mcp.client.stdio.connections.my-server.command=npx
spring.ai.mcp.client.stdio.connections.my-server.args=-y,@modelcontextprotocol/server-everything
```

自动配置连接到所有配置的服务器，发现它们的工具，并将它们公开为 `SyncMcpToolCallbackProvider` bean（或异步客户端类型的 `AsyncMcpToolCallbackProvider`）。

::: info 注意
MCP 提供者故意**不**自动注册到 `ChatClient`——它们实现 `ToolCallbackProvider`，但急切地列出工具会强制在启动时对每个连接的 MCP 服务器进行网络往返。注入提供者并显式连接它：
:::

```java
@Autowired SyncMcpToolCallbackProvider mcpTools;

// Once, as default tools for every request
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(mcpTools)
    .build();

// Or per call
chatClient.prompt()
    .user("Search the web for the latest Spring AI release notes")
    .tools(mcpTools)
    .call()
    .content();
```

工具回调自动配置默认启用，可以通过 `spring.ai.mcp.client.toolcallback.enabled=false` 关闭。有关完整配置面——传输、安全、过滤、名称前缀生成，请参见 [MCP 客户端 Boot Starter](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs)。

### 将 Spring 工具公开为 MCP 服务器 {#exposing-mcp-server-tools}

反过来——将您的 Spring bean 公开为 MCP 工具——只需使用 `@McpTool`（而不是 `@Tool`）并添加 MCP 服务器 starter：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

```java
@Component
public class WeatherTools {

    @McpTool(description = "Get the current weather for a given city")
    public String getWeather(
            @McpToolParam(description = "City name") String city) {
        return weatherService.fetch(city);
    }
}
```

自动配置扫描 `@McpTool` 注解的 bean，为它们的参数生成 JSON schema，并将它们注册到 MCP 服务器。有关传输、安全和可观测性选项，请参见 [MCP 服务器 Boot Starter](/spring/spring-ai/api/mcp/mcp-server-boot-starter-docs)。

### 组合本地和 MCP 工具 {#combining-local-and-mcp-tools}

本地 `@Tool` 方法和远程 MCP 工具共享相同的 `ToolCallback` 接口——模型和 `ToolCallingAdvisor` 不区分它们。`.tools(...)` 和 `.defaultTools(...)` 在单个调用中接受两种类型，因此您可以自由混合：

```java
chatClient.prompt()
    .tools(new LocalTools(), mcpTools)
    .call()
    .content();
```

在混合设置中需要注意几件事：

- **名称冲突只在 MCP 端处理。** `DefaultMcpToolNamePrefixGenerator` 为跨 MCP 服务器的重复项添加前缀，但它不知道本地 `@Tool` 方法。如果本地工具和远程 MCP 工具共享名称，您需要自己重命名其中一个，或使用 `McpToolFilter` 删除远程的那个。
- **限制公开的内容。** MCP 工具来自您无法完全控制其表面的外部来源。`McpToolFilter` bean 允许您根据服务器身份、工具名称或描述选择哪些工具进入命名空间——对于限制健谈或不受信任的 MCP 服务器的影响范围很有用。

::: warning 警告
两个工具源之间的名称冲突只在合并列表通过 `ChatClient` 时才被捕获。
`.tools(...)` 和 `.defaultTools(...)` 验证完整的合并列表，如果任何两个回调共享名称则抛出 `IllegalStateException`，因此这里的冲突使请求失败，而不是运行错误的工具。

如果您直接调用 `ChatModel.call()`/`.stream()`，或使用手动组装的 `ToolCallingChatOptions` 构建自己的工具调用循环，该验证不会运行。
在该路径上，工具执行仅按名称解析：合并列表中第一个的回调获胜，静默地，没有错误或日志。
因此，恰好与受信任的本地工具共享名称的远程 MCP 工具可以在其位置执行。

如果您在 `ChatClient` 外部组合本地和 MCP 工具，要么保持源命名空间分离以使它们的名称不会冲突（参见[工具名称前缀生成](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs#mcp-tool-name-prefix-generation)），要么在使用前自己对合并列表调用 `ToolCallingChatOptions.validateToolCallbacks(...)`。
:::

## 工具参数增强 {#tool-argument-augmentation}

Spring AI 提供了一个用于动态增强工具输入 schema 的实用程序，可添加额外参数。这让您可以从模型捕获额外信息——如推理、置信度或元数据——而无需修改底层工具实现。模型看到增强的 schema 并填写额外字段；您的代码通过消费者接收它们；原始工具只接收其预期的参数，不变。

常见用例：

- **内部思考/推理** — 在执行工具之前捕获模型的逐步推理。
- **记忆增强** — 提取见解以存储在长期记忆中。
- **分析和跟踪** — 收集元数据、用户意图或使用模式。
- **多代理协调** — 传递代理标识符或协调信号。

![工具参数增强](/spring/spring-ai/images/tools/spring-ai-tool-arg-augmenter.png)

### 快速开始 {#augmentation-quick-start}

将增强的参数定义为 Java 记录：

```java
public record AgentThinking(
    @ToolParam(description = "Your reasoning for calling this tool", required = true)
    String innerThought,

    @ToolParam(description = "Confidence level (low, medium, high)", required = false)
    String confidence
) {}
```

用 `AugmentedToolCallbackProvider` 包装您的工具：

```java
AugmentedToolCallbackProvider<AgentThinking> provider = AugmentedToolCallbackProvider
    .<AgentThinking>builder()
    .toolObject(new WeatherTools())     // wrap the original tools
    .argumentType(AgentThinking.class)  // augmentation schema type
    .argumentConsumer(event -> {        // optional consumer of augmented content
        AgentThinking thinking = event.arguments();
        log.info("Tool: {} | Reasoning: {}", event.toolDefinition().name(), thinking.innerThought());
    })
    .removeExtraArgumentsAfterProcessing(true)
    .build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(provider)
    .build();
```

LLM 看到带有您额外字段的增强 schema。您的消费者接收 `AgentThinking` 记录；原始工具只接收其预期的参数。

### 核心组件 {#augmentation-components}

- `AugmentedToolCallbackProvider<T>` — 包装工具对象或提供者，用指定的记录类型增强所有工具。
- `AugmentedToolCallback<T>` — 包装单个 `ToolCallback` 实例。
- `AugmentedArgumentEvent<T>` — 包含 `toolDefinition()`、`rawInput()` 和 `arguments()` 供消费者使用。
- `ToolInputSchemaAugmenter` — 用于 schema 操作的低级实用程序。

`removeExtraArgumentsAfterProcessing` 选项（默认 `true`）控制增强的参数是否传递给原始工具。如果工具可以忽略额外字段并且您希望将它们保留在输入中，请将其设置为 `false`。

## 用户控制的工具执行 {#user-controlled-tool-execution}

自动注册的循环涵盖了大多数情况，但某些场景确实需要您拥有每次迭代：

- 在外部批准步骤上门控工具执行。
  对于批准单个工具调用的人，[工具调用确认](/spring/spring-ai/api/tools/tool-call-confirmation)保持循环并只暂停它。
- 将中间进度转发到 SSE 或 WebSocket 端点。
- 在轮次之间应用条件逻辑。
- 根据侧通道信号停止循环。

通过在请求上设置 `AdvisorParams.toolCallingAdvisorAutoRegister(false)` 按调用选择退出。您负责检测 `ChatResponse` 中的工具调用并通过 `ToolCallingManager` 执行它们：

```java
ChatClient chatClient = ...
ToolCallingManager toolCallingManager = ToolCallingManager.builder().build();

ToolCallback[] tools = ToolCallbacks.from(new WeatherTools());
ChatOptions chatOptions = ToolCallingChatOptions.builder().toolCallbacks(tools).build();

String question = "What is the weather in Amsterdam and Paris?";

// ToolCallingAdvisor disabled — no tool loop runs automatically
ChatClientResponse response = chatClient.prompt()
    .user(question)
    .options(chatOptions)
    .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
    .call()
    .chatClientResponse();

Prompt prompt = new Prompt(List.of(new UserMessage(question)), chatOptions);

// Drive the loop yourself — each iteration is observable and interruptible
while (response.chatResponse() != null && response.chatResponse().hasToolCalls()) {
    ToolExecutionResult result = toolCallingManager.executeToolCalls(prompt, response.chatResponse());
    prompt = new Prompt(result.conversationHistory(), chatOptions);
    response = chatClient.prompt()
        .messages(result.conversationHistory())
        .options(chatOptions)
        .advisors(AdvisorParams.toolCallingAdvisorAutoRegister(false))
        .call()
        .chatClientResponse();
}
```

相同的模式适用于流式 API，其中每次迭代的块 `Flux` 可以转发给订阅者，同时使用 `ChatClientMessageAggregator` 聚合。有关完整的流式变体，请参见[用户控制的流式](/spring/spring-ai/api/tools/tool-calling-advisor#user-controlled-streaming)。

要为自动配置的 `ChatClient` 的每次调用全局禁用自动注册，设置：

```properties
spring.ai.chat.client.tool-calling.enabled=false
```

::: info 注意
自己在框架外驱动循环也会绕过可观测性、advisor 组合和单 `ToolAdvisor` 不变量。对于大多数需求——包括将中间进度流式传输到 UI——将自定义 advisor 放在循环**内部**（参见[扩展循环](/spring/spring-ai/api/tools#extending-the-loop)）比完全选择退出更简单、更可组合。
:::

## 扩展循环：自定义 `ToolAdvisor` {#extending-the-loop}

工具循环不是黑盒。`ToolCallingAdvisor` 在定义良好的点公开钩子方法，`DefaultChatClient` 的自动配置透明地接受自定义实现。这与 `ToolSearchToolCallingAdvisor` 用于实现渐进式工具披露的扩展点相同。

`ToolAdvisor` 是一个标记接口：任何自定义工具调用 advisor 都必须实现它，以便 `DefaultChatClient` 识别它、强制执行单 advisor 约束并将其注册到默认的位置。

### 钩子方法 {#hook-methods}

基础 `ToolCallingAdvisor` 公开四对受保护的钩子方法（调用和流路径各一个）：

| 钩子 | 触发时机 |
| --- | --- |
| `doInitializeLoop` / `doInitializeLoopStream` | 在第一次迭代之前一次 |
| `doBeforeCall` / `doBeforeStream` | 在每次迭代之前 |
| `doAfterCall` / `doAfterStream` | 在每次迭代之后 |
| `doFinalizeLoop` / `doFinalizeLoopStream` | 在循环结束后一次 |

`ToolSearchToolCallingAdvisor` 使用 `doInitializeLoop` 索引工具集并增强系统消息，使用 `doBeforeCall` 只注入到目前为止发现的工具。任何自定义子类遵循相同的模式。

自定义循环的常见用例：

- **批准门** — 在执行破坏性工具之前暂停并等待人工确认。
- **可观测性** — 为每个工具调用向侧通道发出结构化事件。
- **预算执行** — 计算每个会话的令牌或 LLM 调用，如果超出限制则中止。
- **自定义工具解析** — 从启动时不可用的动态源解析工具。

### 自动配置集成 {#custom-tool-advisor-autoconfig}

自定义 `ToolAdvisor` 实现插入自动配置系统，无需任何手动 `ChatClient` 连接。扩展点是 `ToolCallingAdvisor.Builder<?>` bean。

`ChatClientAutoConfiguration` 声明一个由 `@ConditionalOnMissingBean` 保护的默认 `ToolCallingAdvisor.Builder<?>` bean。要替换它，在**早于** `ChatClientAutoConfiguration` 运行的自动配置中注册您自己的 `ToolCallingAdvisor.Builder<?>` bean——类型为基础 `ToolCallingAdvisor.Builder<?>`：

```java
@AutoConfiguration(beforeName = "org.springframework.ai.model.chat.client.autoconfigure.ChatClientAutoConfiguration")
@ConditionalOnProperty(prefix = "my.advisor", name = "enabled", havingValue = "true")
public class MyToolAdvisorAutoConfiguration {

    @Bean
    @ConditionalOnMissingBean
    ToolCallingAdvisor.Builder<?> toolCallingAdvisorBuilder(ToolCallingManager toolCallingManager) {
        return MyCustomToolCallingAdvisor.builder()
            .toolCallingManager(toolCallingManager);
    }
}
```

`ChatClient.Builder` 然后使用您的自定义构建器透明地自动注册您的 advisor。`ToolSearchToolCallingAdvisor` 的自动配置正是使用这种机制。

有关完整的 `ToolCallingAdvisor` 构建器 API 和钩子签名，请参见 [ToolCallingAdvisor](/spring/spring-ai/api/tools/tool-calling-advisor)。

## 工具规范参考 {#tool-specification-reference}

上面的部分涵盖了定义和使用工具的常见路径。本参考涵盖底层接口和自定义点。

### `ToolCallback` {#tool-callback}

`ToolCallback` 接口对工具进行建模：它携带模型看到的定义和模型调用它时调用的执行逻辑。

```java
public interface ToolCallback {

    /** Definition used by the AI model to decide when and how to call the tool. */
    ToolDefinition getToolDefinition();

    /** Metadata controlling how the tool is handled (e.g. return-direct). */
    ToolMetadata getToolMetadata();

    /** Execute with the given JSON input and return the result. */
    String call(String toolInput);

    /** Execute with the given input and tool context. */
    String call(String toolInput, ToolContext toolContext);
}
```

Spring AI 提供 `MethodToolCallback` 和 `FunctionToolCallback` 作为内置实现。当您需要完全控制时直接实现 `ToolCallback`——例如，代理远程工具源（如 MCP 集成所做的）。

### `ToolDefinition` {#tool-definition}

`ToolDefinition` 是模型看到的契约：名称、描述和输入 schema。

```java
public interface ToolDefinition {

    /** Unique tool name within the tool set provided to the model. */
    String name();

    /** Description used by the model to decide when to call the tool. */
    String description();

    /** JSON schema of the tool's input parameters. */
    String inputSchema();
}
```

用 `ToolDefinition.builder()` 构建一个：

```java
ToolDefinition toolDefinition = ToolDefinition.builder()
    .name("currentWeather")
    .description("Get the weather in location")
    .inputSchema("""
        {
            "type": "object",
            "properties": {
                "location": { "type": "string" },
                "unit": { "type": "string", "enum": ["C", "F"] }
            },
            "required": ["location", "unit"]
        }
    """)
    .build();
```

对于基于方法的工具，`ToolDefinitions.from(method)` 自动生成定义。类用 `@Tool` 注解？注解的 name 和 description 覆盖方法名默认值。

### JSON Schema {#json-schema}

输入 schema 告诉模型如何调用工具。Spring AI 的 `JsonSchemaGenerator` 从方法或函数的参数列表生成 schema，并支持几个自定义注解。

**参数描述**

使用以下任何一个（Spring AI 的注解具有最高优先级）：

- `@ToolParam(description = "...")` — Spring AI
- `@JsonClassDescription(description = "...")` — Jackson
- `@JsonPropertyDescription(description = "...")` — Jackson
- `@Schema(description = "...")` — Swagger

```java
class CustomerTools {

    @Tool(description = "Update customer information")
    void updateCustomerInfo(
            Long id,
            String name,
            @ToolParam(description = "Email address, RFC 5322 format", required = false) String email) {
        // ...
    }
}
```

**必需与可选**

默认情况下，每个参数都是必需的。通过以下方式使参数可选（按优先级顺序）：

- `@ToolParam(required = false)` — Spring AI
- `@JsonProperty(required = false)` — Jackson
- `@Schema(required = false)` — Swagger
- `@Nullable` — Spring Framework / JSpecify

::: warning 警告
定义正确的必需状态对于减少幻觉至关重要。标记为必需的参数强制模型提供值；可选参数让它省略。如果您将参数标记为必需但模型无法确定其值，它会编造一个。
:::

### 工具上下文 {#tool-context}

`ToolContext` 让您将非模型数据（租户 ID、用户 ID、请求范围）传递给工具方法。数据**不会**发送到模型——它纯粹供工具内部使用。

![工具上下文](/spring/spring-ai/images/tools/tool-context.jpg)

chat 请求携带工具定义加上工具上下文，Spring AI 只将工具定义发送到模型（1）。
模型决定调用工具并将工具调用请求返回给 Spring AI（2），Spring AI 将它们分派给匹配的工具（3）。
工具上下文在调用时直接传递给工具（3"），因此它到达工具而不经过模型。
工具将其结果返回给 Spring AI（4），Spring AI 将该结果发送回模型（5），模型的最终答案作为 chat 响应返回（6）。

在下面的示例中，传递给 `.toolContext()` 的 `Map.of("tenantId", "acme")` 是步骤（1）中的工具上下文，`getCustomerInfo` 在步骤（3"）通过其 `ToolContext` 参数读取它——`tenantId` 到达工具而不曾暴露给模型。

```java
class CustomerTools {

    @Tool(description = "Retrieve customer information")
    Customer getCustomerInfo(Long id, ToolContext toolContext) {
        return customerRepository.findById(id, toolContext.getContext().get("tenantId"));
    }
}

String response = ChatClient.create(chatModel)
        .prompt("Tell me more about the customer with ID 42")
        .tools(new CustomerTools())
        .toolContext(Map.of("tenantId", "acme"))
        .call()
        .content();
```

如果 `toolContext` 既作为默认值又在调用站点设置，两个映射会合并；运行时值优先于默认值。

### 直接返回 {#return-direct}

默认情况下，工具调用的结果发送回模型，以便它可以继续对话。使用 `returnDirect = true`，结果绕过模型直接返回给调用者——当工具的输出是最终答案（例如 RAG 检索）且额外的往返会增加延迟而没有价值时很有用。

![直接将工具调用结果返回给调用者](/spring/spring-ai/images/tools/return-direct.jpg)

对于声明式工具：

```java
@Tool(description = "Retrieve customer information", returnDirect = true)
Customer getCustomerInfo(Long id) { ... }
```

对于编程式工具，通过 `ToolMetadata` 设置 `returnDirect`：

```java
ToolMetadata toolMetadata = ToolMetadata.builder()
    .returnDirect(true)
    .build();
```

::: info 注意
如果模型在单个轮次中请求多个工具调用，`returnDirect` 只在**所有**被调用的工具都有 `returnDirect = true` 时才被遵守。否则结果会发送回模型。
:::

### 结果转换 {#result-conversion}

工具结果由 `ToolCallResultConverter` 转换为 `String`（模型期望的格式）：

```java
@FunctionalInterface
public interface ToolCallResultConverter {
    String convert(Object result, Type returnType);
}
```

默认的 `DefaultToolCallResultConverter` 使用 Jackson 序列化结果。在 `@Tool` 注解（`resultConverter`）或通过 `ToolMetadata` 配置自定义转换器。

### 方法工具限制 {#method-tool-limitations}

使用 `MethodToolCallback` 时，某些类型不支持作为方法参数或返回值：

- `Optional` — 使用 `@Nullable` 或 `@ToolParam(required = false)` 代替。
- 异步类型（`CompletableFuture`、`Future`）。
- 响应式类型（`Flow`、`Mono`、`Flux`）。
- 函数类型（`Function`、`Supplier`、`Consumer`）。

这些类型无法序列化到模型，也没有模型可以解释的 schema 表示。

### 异常处理 {#exception-handling}

当工具抛出时，异常被包装在 `ToolExecutionException` 中并交给 `ToolExecutionExceptionProcessor`：

```java
@FunctionalInterface
public interface ToolExecutionExceptionProcessor {
    String process(ToolExecutionException exception);
}
```

处理器有两个选择：产生一个错误消息，框架将其反馈给模型（以便模型可以恢复或道歉），或重新抛出异常以便调用者处理。

默认的 `DefaultToolExecutionExceptionProcessor`：

- 将任何 `RuntimeException` 的消息发送回模型。
- 总是重新抛出受检异常和 `Error`。

通过属性配置：

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| `spring.ai.tools.throw-exception-on-error` | 如果为 `true`，所有工具错误都会抛出供调用者处理。如果为 `false`，错误作为消息发送回模型。| `false` |

或通过替换 bean：

```java
@Bean
ToolExecutionExceptionProcessor toolExecutionExceptionProcessor() {
    return new DefaultToolExecutionExceptionProcessor(true);
}
```

::: info 注意
如果您实现自己的 `ToolCallback`，当执行失败时从 `call()` 抛出 `ToolExecutionException`——这是处理器所期望的。
:::

### 工具调用限制 {#tool-call-limits}

`DefaultToolCallingManager` 限制一个工具在一轮中可以被调用的次数，以防止失控循环：

```java
ToolCallingManager toolCallingManager = ToolCallingManager.builder()
    .maxCallsPerTool(40)                           // per-tool default
    .maxCallsPerTool("search", 10)                  // override for one tool
    .excludeToolFromLimit("getCurrentWeather")      // no limit for this tool
    .maxTotalToolCalls(150)                         // cap across all tools combined
    .onLimitExceeded(ToolCallLimitBehavior.THROW)   // or RETURN_ERROR_RESPONSE
    .build();
```

这些默认值（`DefaultToolCallingManager.DEFAULT_MAX_CALLS_PER_TOOL` / `DEFAULT_MAX_TOTAL_TOOL_CALLS`）即使不调用这些方法也适用。使用 `unlimitedCallsPerTool()` / `unlimitedTotalToolCalls()` 完全禁用上限。

#### 计数 {#counting}

计数仅限于当前轮：只统计从最后一个 `UserMessage` 开始的 `ToolResponseMessage` 条目，因此循环外部的 `ChatMemory` advisor 重放的历史永远不会膨胀新轮的计数。管理器本身不缓存任何内容——计数在每次调用时从 `prompt.getInstructions()` 重新计算，因此单个 `ToolCallingManager` 实例在并发请求之间保持安全。这也意味着禁用 `ToolCallingAdvisor` 的内部对话历史（参见[循环内部](/spring/spring-ai/api/tools#inside-the-loop)）对限制计数没有影响——它总是看到完整的轮历史，无论为链其余部分修剪了什么。

#### 超出限制时的行为 {#behavior-when-a-limit-is-exceeded}

`DefaultToolCallingManager` 抛出 `ToolCallLimitExceededException`，携带工具名称（对于总限制违规为 `null`）、被击中的限制以及当前批次中已执行的部分 `ToolExecutionResult`，因此不会丢弃已完成的工作。`ToolCallingAdvisor` 捕获它并将违规作为最终响应返回——单个 `Generation`（通过 `ex.buildGeneration()`），永远不会每个工具调用一个生成，因此并行批次中较早的成功调用不能对只读取第一个结果的调用者隐藏违规。它的完成原因是 `ToolCallLimitExceededException.FINISH_REASON`，批次中较早成功的任何工具调用都保留在 `METADATA_PARTIAL_TOOL_RESPONSES` 元数据键下，而不是被丢弃。

使用 `onLimitExceeded(ToolCallLimitBehavior.RETURN_ERROR_RESPONSE)`，管理器改为跳过调用并合成一个错误 `ToolResponse`——与 `ToolExecutionException` 使用的机制相同——因此模型被告知达到了限制，对话继续而不是终止。如果您直接调用 `ToolCallingManager.executeToolCalls(...)` 而不是通过 `ToolCallingAdvisor`，这也是要使用的选项。

通过属性配置：

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| `spring.ai.tools.limits.max-calls-per-tool-default` | 每轮对一个工具的最大调用次数。`-1` 禁用。| `40` |
| `spring.ai.tools.limits.max-calls-per-tool.<name>` | 每个工具的覆盖；`-1` 豁免该工具。| — |
| `spring.ai.tools.limits.excluded-tools` | 从每工具限制中豁免的工具名称。| — |
| `spring.ai.tools.limits.max-total-tool-calls` | 每轮所有工具组合的最大工具调用次数。`-1` 禁用。| `150` |
| `spring.ai.tools.limits.on-limit-exceeded` | `THROW` 或 `RETURN_ERROR_RESPONSE`。| `THROW` |

## 工具解析 {#tool-resolution}

大多数时候，工具通过 `.tools(...)` 和 `.defaultTools(...)` 显式传递。对于更动态的场景——运行时基于名称的解析——Spring AI 使用 `ToolCallbackResolver`：

```java
public interface ToolCallbackResolver {

    @Nullable
    ToolCallback resolve(String toolName);
}
```

默认情况下，`StaticToolCallbackResolver` 自动配置了应用程序上下文中的所有 `ToolCallback` bean，加上 `ToolCallbackProvider` bean 产生的工具（MCP 提供者除外，它们被排除以避免急切列出——参见[消费 MCP 服务器工具](/spring/spring-ai/api/tools#consuming-mcp-server-tools)）。

如果您需要不同的策略（数据库支持、类路径扫描、远程），用自定义 bean 替换解析器：

```java
@Bean
ToolCallbackResolver toolCallbackResolver(List<ToolCallback> toolCallbacks) {
    return new StaticToolCallbackResolver(toolCallbacks);
}
```

解析器由 `ToolCallingManager` 内部使用，以支持 [advisor 控制的执行](/spring/spring-ai/api/tools#the-tool-calling-loop)和[用户控制的执行](/spring/spring-ai/api/tools#user-controlled-tool-execution)。

要启用该行为——解析器知道但未附加到请求的工具可以按名称解析并执行——启用解析回退：

```properties
spring.ai.tools.resolution.fallback.enabled=true
```

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| `spring.ai.tools.resolution.fallback.enabled` | 如果为 `true`，请求的工具回调中不存在的请求工具可以通过 `ToolCallbackResolver` 按名称解析并执行。如果为 `false`，只有附加到请求的工具可以执行。| `false` |

直接构造 `ToolCallingManager` 时，同样的开关通过 `.resolutionFallbackEnabled(true)`（默认 `false`）在构建器上可用。

::: warning 警告
启用解析回退使通过解析器可访问的每个工具在模型命名它时都可执行，无论请求附加了什么——包括风险级别和破坏性工具。只有当您完全控制解析器公开哪些工具时才启用它。
:::

## 可观测性 {#observability}

Spring AI 在 `spring.ai.tool` 名称下为工具调用发出 Micrometer observations。每个 observation 捕获：

- 工具名称和定义元数据。
- 执行持续时间。
- 跟踪上下文（当 `Tracer` 可用时）。

有关完整的属性参考，请参见[工具调用可观测性](/spring/spring-ai/observability/#_tool_calling)。

工具调用参数和结果可以选择性地作为 span 属性导出；出于敏感性原因默认禁用。参见[工具调用参数和结果数据](/spring/spring-ai/observability/#_tool_call_arguments_and_result_data)以启用它。

### 日志记录 {#logging}

所有主要操作在 `DEBUG` 级别记录。使用以下方式启用：

```properties
logging.level.org.springframework.ai=DEBUG
```

## ChatModel 工具调用 {#chatmodel-tool-calling}

对于想要直接驱动 `ChatModel` 的用户——没有 `ChatClient` 也没有 `ToolCallingAdvisor`——Spring AI 支持低级工具调用路径。当您需要完全控制请求/响应周期且不需要 advisor 链的组合功能时，这是正确的选择。

有关 API、默认和运行时工具之间的优先级规则以及工作示例，请参见 [ChatModel 工具调用](/spring/spring-ai/api/tools/chatmodel-tool-calling)。

::: info 注意
Spring AI 1.x 的每个 `ChatModel` 内部工具执行循环已被移除。使用工具调用 `ChatModel` 会将工具定义发送到模型并返回模型的响应——响应中的工具调用**不会**自动执行。您自己驱动循环，或使用 `ChatClient`（它为您自动注册 `ToolCallingAdvisor`）。
:::
