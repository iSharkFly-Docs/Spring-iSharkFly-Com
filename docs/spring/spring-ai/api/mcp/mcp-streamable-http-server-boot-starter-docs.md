# Streamable-HTTP MCP 服务器 {#streamable-http-mcp-servers}

[Streamable HTTP 传输](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http)允许 MCP 服务器作为独立进程运行，可以使用 HTTP POST 和 GET 请求处理多个客户端连接，并可选择使用服务器发送事件（SSE）流式传输多个服务器消息。它取代了 SSE 传输。

这些服务器在规范版本 [2025-03-26](https://modelcontextprotocol.io/specification/2025-03-26) 中引入，非常适合需要向客户端通知工具、资源或提示动态变化的应用程序。

::: tip 提示
设置 `spring.ai.mcp.server.protocol=STREAMABLE` 属性
:::

::: tip 提示
使用 [Streamable-HTTP 客户端](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs#_streamable_http_transport_properties)连接到 Streamable-HTTP 服务器。
:::

### Streamable-HTTP WebMVC 服务器 {#streamable-http-webmvc-server}

使用 `spring-ai-starter-mcp-server-webmvc` 依赖：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

并将 `spring.ai.mcp.server.protocol` 属性设置为 `STREAMABLE`。

- 使用 Spring MVC Streamable 传输的完整 MCP 服务器功能
- 支持工具、资源、提示、完成、日志、进度、ping、根变更功能
- 持久连接管理

### Streamable-HTTP WebFlux 服务器 {#streamable-http-webflux-server}

使用 `spring-ai-starter-mcp-server-webflux` 依赖：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

并将 `spring.ai.mcp.server.protocol` 属性设置为 `STREAMABLE`。

- 使用 WebFlux Streamable 传输的响应式 MCP 服务器
- 支持工具、资源、提示、完成、日志、进度、ping、根变更功能
- 非阻塞、持久连接管理

## 配置属性 {#configuration-properties}

### 通用属性 {#common-properties}

所有通用属性都以 `spring.ai.mcp.server` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用 streamable MCP 服务器 | `true` |
| `protocol` | MCP 服务器协议 | 必须设置为 `STREAMABLE` 以启用 streamable 服务器 |
| `tool-callback-converter` | 启用/禁用将 Spring AI ToolCallbacks 转换为 MCP Tool 规范 | `true` |
| `name` | 用于标识的服务器名称 | `mcp-server` |
| `version` | 服务器版本 | `1.0.0` |
| `instructions` | 客户端交互的可选说明 | `null` |
| `type` | 服务器类型（SYNC/ASYNC） | `SYNC` |
| `capabilities.resource` | 启用/禁用资源功能 | `true` |
| `capabilities.tool` | 启用/禁用工具功能 | `true` |
| `capabilities.prompt` | 启用/禁用提示功能 | `true` |
| `capabilities.completion` | 启用/禁用完成功能 | `true` |
| `resource-change-notification` | 启用资源变更通知 | `true` |
| `prompt-change-notification` | 启用提示变更通知 | `true` |
| `tool-change-notification` | 启用工具变更通知 | `true` |
| `expose-mcp-client-tools` | 是否将下游 MCP 工具（由 MCP 客户端提供）重新暴露为此 MCP 服务器中的工具 | `false` |
| `tool-response-mime-type` | 每个工具名称的响应 MIME 类型 | `-` |
| `request-timeout` | 请求超时时长 | `20 seconds` |

### MCP 注解属性 {#mcp-annotations-properties}

MCP Server 注解提供了一种声明式的方式来使用 Java 注解实现 MCP 服务器处理程序。

服务器 mcp-annotations 属性以 `spring.ai.mcp.server.annotation-scanner` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用 MCP 服务器注解自动扫描 | `true` |

### Streamable-HTTP 属性 {#streamable-http-properties}

所有 streamable-HTTP 属性都以 `spring.ai.mcp.server.streamable-http` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `mcp-endpoint` | 自定义 MCP 端点路径 | `/mcp` |
| `keep-alive-interval` | 连接保活间隔 | `null`（禁用） |
| `disallow-delete` | 禁止删除操作 | `false` |

## 功能和能力 {#features-and-capabilities}

MCP 服务器支持四种主要功能类型，可以单独启用或禁用：

- **Tools** - 使用 `spring.ai.mcp.server.capabilities.tool=true|false` 启用/禁用工具功能
- **Resources** - 使用 `spring.ai.mcp.server.capabilities.resource=true|false` 启用/禁用资源功能
- **Prompts** - 使用 `spring.ai.mcp.server.capabilities.prompt=true|false` 启用/禁用提示功能
- **Completions** - 使用 `spring.ai.mcp.server.capabilities.completion=true|false` 启用/禁用完成功能

默认情况下所有功能都已启用。禁用某个功能将阻止服务器注册和向客户端公开相应的特性。

MCP Server Boot Starter 允许服务器向客户端公开工具、资源和提示。
它自动将注册为 Spring bean 的自定义功能处理程序根据服务器类型转换为同步/异步规范：

### Tools {#118tools119}

允许服务器公开可由语言模型调用的工具。MCP Server Boot Starter 提供：

- 变更通知支持
- [Spring AI Tools](/spring/spring-ai/api/tools) 根据服务器类型自动转换为同步/异步规范
- 通过 Spring bean 自动工具规范：

```java
@Bean
public ToolCallbackProvider myTools(...) {
    List<ToolCallback> tools = ...
    return ToolCallbackProvider.from(tools);
}
```

或使用低级 API：

```java
@Bean
public List<McpServerFeatures.SyncToolSpecification> myTools(...) {
    List<McpServerFeatures.SyncToolSpecification> tools = ...
    return tools;
}
```

自动配置将自动检测和注册所有工具回调：

- 单个 `ToolCallback` bean
- `ToolCallback` bean 列表
- `ToolCallbackProvider` bean

工具按名称去重，使用每个工具名称的第一次出现。

::: tip 提示
您可以通过将 `tool-callback-converter` 设置为 `false` 来禁用所有工具回调的自动检测和注册。
:::

#### Tool Context 支持 {#tool-context-support}

支持 [ToolContext](/spring/spring-ai/api/tools#tool-context)，允许将上下文信息传递给工具调用。它在 `exchange` 键下包含一个 `McpSyncServerExchange` 实例，可通过 `McpToolUtils.getMcpExchange(toolContext)` 访问。请参阅此[示例](https://github.com/spring-projects/spring-ai-examples/blob/3fab8483b8deddc241b1e16b8b049616604b7767/model-context-protocol/sampling/mcp-weather-webmvc-server/src/main/java/org/springframework/ai/mcp/sample/server/WeatherService.java#L59-L126)，演示 `exchange.loggingNotification(...)` 和 `exchange.createMessage(...)`。

### Resources {#120resources121}

为服务器向客户端公开资源提供标准化方式。

- 静态和动态资源规范
- 可选变更通知
- 支持资源模板
- 同步/异步资源规范之间的自动转换
- 通过 Spring bean 自动资源规范：

```java
@Bean
public List<McpServerFeatures.SyncResourceSpecification> myResources(...) {
    var systemInfoResource = McpSchema.Resource.builder(...);
    var resourceSpecification = new McpServerFeatures.SyncResourceSpecification(systemInfoResource, (exchange, request) -> {
        try {
            var systemInfo = Map.of(...);
            String jsonContent = new JsonMapper().writeValueAsString(systemInfo);
            return McpSchema.ReadResourceResult.builder(
                    List.of(McpSchema.TextResourceContents.builder(request.uri(), jsonContent).mimeType("application/json").build())).build();
        }
        catch (Exception e) {
            throw new RuntimeException("Failed to generate system info", e);
        }
    });

    return List.of(resourceSpecification);
}
```

### Prompts {#122prompts123}

为服务器向客户端公开提示模板提供标准化方式。

- 变更通知支持
- 模板版本控制
- 同步/异步提示规范之间的自动转换
- 通过 Spring bean 自动提示规范：

```java
@Bean
public List<McpServerFeatures.SyncPromptSpecification> myPrompts() {
    var prompt = McpSchema.Prompt.builder("greeting").description("A friendly greeting prompt")
        .arguments(List.of(McpSchema.PromptArgument.builder("name").title("The name to greet").required(true).build())).build();

    var promptSpecification = new McpServerFeatures.SyncPromptSpecification(prompt, (exchange, getPromptRequest) -> {
        String nameArgument = (String) getPromptRequest.arguments().get("name");
        if (nameArgument == null) { nameArgument = "friend"; }
        var userMessage = PromptMessage.builder(Role.USER, TextContent.builder("Hello " + nameArgument + "! How can I assist you today?").build()).build();
        return GetPromptResult.builder(List.of(userMessage)).description("A personalized greeting message").build();
    });

    return List.of(promptSpecification);
}
```

### Completions {#124completions125}

为服务器向客户端公开完成功能提供标准化方式。

- 支持同步和异步完成规范
- 通过 Spring bean 自动注册：

```java
@Bean
public List<McpServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder( "code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // 返回完成建议的实现
            return new McpSchema.CompleteResult(List.of("python", "pytorch", "pyside"), 10, true);
        }
    );

    return List.of(completion);
}
```

### Logging {#126logging127}

为服务器向客户端发送结构化日志消息提供标准化方式。
在工具、资源、提示或完成调用处理程序中使用提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 对象发送日志消息：

```java
(exchange, request) -> {
        exchange.loggingNotification(LoggingMessageNotification.builder(LoggingLevel.INFO, "This is a test log message")
            .logger("test-logger")
            .build());
}
```

在 MCP 客户端上，您可以注册[日志消费者](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs#_customization_types)来处理这些消息：

```java
mcpClientSpec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
    // 处理日志消息
});
```

### Progress {#128progress129}

为服务器向客户端发送进度更新提供标准化方式。
在工具、资源、提示或完成调用处理程序中使用提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 对象发送进度通知：

```java
(exchange, request) -> {
        exchange.progressNotification(ProgressNotification.builder("test-progress-token", 0.25)
            .total(1.0)
            .message("tool call in progress")
            .build());
}
```

MCP 客户端可以接收进度通知并相应地更新其 UI。
为此，它需要注册一个进度消费者。

```java
mcpClientSpec.progressConsumer((McpSchema.ProgressNotification progress) -> {
    // 处理进度通知
});
```

### Root List Changes {#130root-list-changes131}

当 roots 更改时，支持 `listChanged` 的客户端会发送根变更通知。

- 支持监控根变更
- 为响应式应用程序自动转换为异步消费者
- 通过 Spring bean 可选注册

```java
@Bean
public BiConsumer<McpSyncServerExchange, List<McpSchema.Root>> rootsChangeHandler() {
    return (exchange, roots) -> {
        logger.info("Registering root resources: {}", roots);
    };
}
```

### Ping {#132ping133}

服务器用于验证其客户端是否仍然活动的 Ping 机制。
在工具、资源、提示或完成调用处理程序中使用提供的 `McpSyncServerExchange`/`McpAsyncServerExchange` `exchange` 对象发送 ping 消息：

```java
(exchange, request) -> {
        exchange.ping();
}
```

### Keep Alive {#keep-alive}

服务器可以选择定期向连接的客户端发出 ping 以验证连接健康状况。

默认情况下，keep-alive 是禁用的。
要启用 keep-alive，在配置中设置 `keep-alive-interval` 属性：

```yaml
spring:
  ai:
    mcp:
      server:
        streamable-http:
          keep-alive-interval: 30s
```

::: info 注意
目前，对于 streamable-http 服务器，keep-alive 机制仅适用于[从服务器监听消息（SSE）](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#listening-for-messages-from-the-server)连接。
:::

## 使用示例 {#usage-examples}

### Streamable HTTP 服务器配置 {#streamable-http-server-configuration}

```yaml
# 使用 spring-ai-starter-mcp-server-streamable-webmvc
spring:
  ai:
    mcp:
      server:
        protocol: STREAMABLE
        name: streamable-mcp-server
        version: 1.0.0
        type: SYNC
        instructions: "This streamable server provides real-time notifications"
        resource-change-notification: true
        tool-change-notification: true
        prompt-change-notification: true
        streamable-http:
          mcp-endpoint: /api/mcp
          keep-alive-interval: 30s
```

### 创建带有 MCP 服务器的 Spring Boot 应用程序 {#creating-a-spring-boot-application-with-mcp-server}

```java
@Service
public class WeatherService {

    @Tool(description = "Get weather information by city name")
    public String getWeather(String cityName) {
        // 实现
    }
}

@SpringBootApplication
public class McpServerApplication {

    private static final Logger logger = LoggerFactory.getLogger(McpServerApplication.class);

    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }

	@Bean
	public ToolCallbackProvider weatherTools(WeatherService weatherService) {
		return MethodToolCallbackProvider.builder().toolObjects(weatherService).build();
	}
}
```

自动配置将自动将工具回调注册为 MCP 工具。
您可以拥有多个产生 ToolCallbacks 的 bean，自动配置将合并它们。
