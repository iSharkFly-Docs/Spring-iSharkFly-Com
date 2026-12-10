# STDIO 和 SSE MCP 服务器 {#stdio-and-sse-mcp-servers}

STDIO 和 SSE MCP 服务器支持多种传输机制，每种都有其专用的 starter。

::: tip 提示
使用 [STDIO 客户端](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs#_stdio_transport_properties)或 [SSE 客户端](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs#_sse_transport_properties)连接到 STDIO 和 SSE 服务器。
:::

### STDIO MCP 服务器 {#stdio-mcp-server}

使用 `STDIO` 服务器传输的完整 MCP 服务器功能支持。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server</artifactId>
</dependency>
```

- 适合命令行和桌面工具
- 不需要额外的 Web 依赖
- 基本服务器组件配置
- 工具、资源和提示规范处理
- 服务器功能和变更通知管理
- 支持同步和异步服务器实现

### SSE WebMVC 服务器 {#sse-webmvc-server}

使用基于 Spring MVC 的 `SSE`（服务器发送事件）服务器传输和可选的 `STDIO` 传输的完整 MCP 服务器功能支持。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

- 使用 Spring MVC 的基于 HTTP 的传输（`WebMvcSseServerTransportProvider`）
- 自动配置的 SSE 端点
- 可选的 `STDIO` 传输（通过设置 `spring.ai.mcp.server.stdio=true` 启用）
- 包含 `spring-boot-starter-web` 和 `org.springframework.ai:mcp-spring-webmvc` 依赖

### SSE WebFlux 服务器 {#sse-webflux-server}

使用基于 Spring WebFlux 的 `SSE`（服务器发送事件）服务器传输和可选的 `STDIO` 传输的完整 MCP 服务器功能支持。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

Starter 激活 `McpWebFluxServerAutoConfiguration` 和 `McpServerAutoConfiguration` 自动配置以提供：

- 使用 Spring WebFlux 的响应式传输（`WebFluxSseServerTransportProvider`）
- 自动配置的响应式 SSE 端点
- 可选的 `STDIO` 传输（通过设置 `spring.ai.mcp.server.stdio=true` 启用）
- 包含 `spring-boot-starter-webflux` 和 `org.springframework.ai:mcp-spring-webflux` 依赖

::: info 注意
由于 Spring Boot 的默认行为，当 `org.springframework.web.servlet.DispatcherServlet` 和 `org.springframework.web.reactive.DispatcherHandler` 同时存在于类路径中时，Spring Boot 将优先使用 `DispatcherServlet`。因此，如果您的项目使用 `spring-boot-starter-web`，建议使用 `spring-ai-starter-mcp-server-webmvc` 而不是 `spring-ai-starter-mcp-server-webflux`。
:::

## 配置属性 {#configuration-properties}

### 通用属性 {#common-properties}

所有通用属性都以 `spring.ai.mcp.server` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用 MCP 服务器 | `true` |
| `tool-callback-converter` | 启用/禁用将 Spring AI ToolCallbacks 转换为 MCP Tool 规范 | `true` |
| `stdio` | 启用/禁用 STDIO 传输 | `false` |
| `name` | 用于标识的服务器名称 | `mcp-server` |
| `version` | 服务器版本 | `1.0.0` |
| `instructions` | 为客户端提供与此服务器交互方式指导的可选说明 | `null` |
| `type` | 服务器类型（SYNC/ASYNC） | `SYNC` |
| `capabilities.resource` | 启用/禁用资源功能 | `true` |
| `capabilities.tool` | 启用/禁用工具功能 | `true` |
| `capabilities.prompt` | 启用/禁用提示功能 | `true` |
| `capabilities.completion` | 启用/禁用完成功能 | `true` |
| `resource-change-notification` | 启用资源变更通知 | `true` |
| `prompt-change-notification` | 启用提示变更通知 | `true` |
| `tool-change-notification` | 启用工具变更通知 | `true` |
| `expose-mcp-client-tools` | 是否将下游 MCP 工具（由 MCP 客户端提供）重新暴露为此 MCP 服务器中的工具 | `false` |
| `tool-response-mime-type` | 可选的每个工具名称的响应 MIME 类型。例如，`spring.ai.mcp.server.tool-response-mime-type.generateImage=image/png` 将 `image/png` MIME 类型与 `generateImage()` 工具名称关联 | `-` |
| `request-timeout` | 等待服务器响应的时长，超时前请求将失败。适用于通过客户端发出的所有请求，包括工具调用、资源访问和提示操作 | `20 seconds` |

### MCP 注解属性 {#mcp-annotations-properties}

MCP Server 注解提供了一种声明式的方式来使用 Java 注解实现 MCP 服务器处理程序。

服务器 mcp-annotations 属性以 `spring.ai.mcp.server.annotation-scanner` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用 MCP 服务器注解自动扫描 | `true` |

### SSE 属性 {#sse-properties}

所有 SSE 属性都以 `spring.ai.mcp.server` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `sse-message-endpoint` | 客户端用于发送消息的 Web 传输自定义 SSE 消息端点路径 | `/mcp/message` |
| `sse-endpoint` | Web 传输的自定义 SSE 端点路径 | `/sse` |
| `base-url` | 可选的 URL 前缀。例如，`base-url=/api/v1` 意味着客户端应访问 `/api/v1` + `sse-endpoint` 处的 SSE 端点，消息端点为 `/api/v1` + `sse-message-endpoint` | `-` |
| `keep-alive-interval` | 连接保活间隔 | `null`（禁用） |

::: info 注意
出于向后兼容性原因，SSE 属性没有额外的后缀（如 `.sse`）。
:::

## 功能和能力 {#features-and-capabilities}

MCP Server Boot Starter 允许服务器向客户端公开工具、资源和提示。
它自动将注册为 Spring bean 的自定义功能处理程序根据服务器类型转换为同步/异步规范：

### Tools {#53tools54}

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

### Resources {#55resources56}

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
                    List.of(McpSchema.TextResourceContents.builder(request.uri(), jsonContent).mimeType("application/json").build()));
        }
        catch (Exception e) {
            throw new RuntimeException("Failed to generate system info", e);
        }
    });

    return List.of(resourceSpecification);
}
```

### Prompts {#57prompts58}

为服务器向客户端公开提示模板提供标准化方式。

- 变更通知支持
- 模板版本控制
- 同步/异步提示规范之间的自动转换
- 通过 Spring bean 自动提示规范：

```java
@Bean
public List<McpServerFeatures.SyncPromptSpecification> myPrompts() {
    var prompt = McpSchema.Prompt.builder("greeting").description("A friendly greeting prompt")
        .arguments(List.of(McpSchema.PromptArgument.builder("name").description("The name to greet").required(true).build())).build();

    var promptSpecification = new McpServerFeatures.SyncPromptSpecification(prompt, (exchange, getPromptRequest) -> {
        String nameArgument = (String) getPromptRequest.arguments().get("name");
        if (nameArgument == null) { nameArgument = "friend"; }
        var userMessage = PromptMessage.builder(Role.USER, TextContent.builder("Hello " + nameArgument + "! How can I assist you today?").build()).build();
        return GetPromptResult.builder(List.of(userMessage)).description("A personalized greeting message").build();
    });

    return List.of(promptSpecification);
}
```

### Completions {#59completions60}

为服务器向客户端公开完成功能提供标准化方式。

- 支持同步和异步完成规范
- 通过 Spring bean 自动注册：

```java
@Bean
public List<McpServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder("code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // 返回完成建议的实现
            return new McpSchema.CompleteResult(List.of("python", "pytorch", "pyside"), 10, true);
        }
    );

    return List.of(completion);
}
```

### Logging {#61logging62}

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

### Progress {#63progress64}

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

### Root List Changes {#65root-list-changes66}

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

### Ping {#67ping68}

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
        keep-alive-interval: 30s
```

## 使用示例 {#usage-examples}

### 标准 STDIO 服务器配置 {#standard-stdio-server-configuration}

```yaml
# 使用 spring-ai-starter-mcp-server
spring:
  ai:
    mcp:
      server:
        name: stdio-mcp-server
        version: 1.0.0
        type: SYNC
```

### WebMVC 服务器配置 {#webmvc-server-configuration}

```yaml
# 使用 spring-ai-starter-mcp-server-webmvc
spring:
  ai:
    mcp:
      server:
        name: webmvc-mcp-server
        version: 1.0.0
        type: SYNC
        instructions: "This server provides weather information tools and resources"
        capabilities:
          tool: true
          resource: true
          prompt: true
          completion: true
        # sse 属性
        sse-message-endpoint: /mcp/messages
        keep-alive-interval: 30s
```

### WebFlux 服务器配置 {#webflux-server-configuration}

```yaml
# 使用 spring-ai-starter-mcp-server-webflux
spring:
  ai:
    mcp:
      server:
        name: webflux-mcp-server
        version: 1.0.0
        type: ASYNC  # 推荐用于响应式应用程序
        instructions: "This reactive server provides weather information tools and resources"
        capabilities:
          tool: true
          resource: true
          prompt: true
          completion: true
        # sse 属性
        sse-message-endpoint: /mcp/messages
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

## 示例应用程序 {#example-applications}

- [Weather Server (WebFlux)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server) - 使用 WebFlux 传输的 Spring AI MCP Server Boot Starter
- [Weather Server (STDIO)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-stdio-server) - 使用 STDIO 传输的 Spring AI MCP Server Boot Starter
- [Weather Server 手动配置](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/manual-webflux-server) - 不使用自动配置但使用 Java SDK 手动配置服务器的 Spring AI MCP Server Boot Starter
