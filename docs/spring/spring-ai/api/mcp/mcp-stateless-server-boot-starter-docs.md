# 无状态 Streamable-HTTP MCP 服务器 {#stateless-streamable-http-mcp-servers}

无状态 Streamable-HTTP MCP 服务器设计用于简化部署，其中请求之间不维护会话状态。
这些服务器非常适合微服务架构和云原生部署。

::: tip 提示
设置 `spring.ai.mcp.server.protocol=STATELESS` 属性
:::

::: tip 提示
使用 [Streamable-HTTP 客户端](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs#_streamable_http_transport_properties)连接到无状态服务器。
:::

::: info 注意
无状态服务器不支持向 MCP 客户端发送消息请求（例如引出、采样、ping）。
:::

### 无状态 WebMVC 服务器 {#stateless-webmvc-server}

使用 `spring-ai-starter-mcp-server-webmvc` 依赖：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

并将 `spring.ai.mcp.server.protocol` 属性设置为 `STATELESS`。

```
spring.ai.mcp.server.protocol=STATELESS
```

- 使用 Spring MVC 传输的无状态操作
- 无会话状态管理
- 简化的部署模型
- 针对云原生环境优化

### 无状态 WebFlux 服务器 {#stateless-webflux-server}

使用 `spring-ai-starter-mcp-server-webflux` 依赖：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

并将 `spring.ai.mcp.server.protocol` 属性设置为 `STATELESS`。

- 使用 WebFlux 传输的响应式无状态操作
- 无会话状态管理
- 非阻塞请求处理
- 针对高吞吐量场景优化

## 配置属性 {#configuration-properties}

### 通用属性 {#common-properties}

所有通用属性都以 `spring.ai.mcp.server` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用无状态 MCP 服务器 | `true` |
| `protocol` | MCP 服务器协议 | 必须设置为 `STATELESS` 以启用无状态服务器 |
| `tool-callback-converter` | 启用/禁用将 Spring AI ToolCallbacks 转换为 MCP Tool 规范 | `true` |
| `name` | 用于标识的服务器名称 | `mcp-server` |
| `version` | 服务器版本 | `1.0.0` |
| `instructions` | 客户端交互的可选说明 | `null` |
| `type` | 服务器类型（SYNC/ASYNC） | `SYNC` |
| `capabilities.resource` | 启用/禁用资源功能 | `true` |
| `capabilities.tool` | 启用/禁用工具功能 | `true` |
| `capabilities.prompt` | 启用/禁用提示功能 | `true` |
| `capabilities.completion` | 启用/禁用完成功能 | `true` |
| `expose-mcp-client-tools` | 是否将下游 MCP 工具（由 MCP 客户端提供）重新暴露为此 MCP 服务器中的工具 | `false` |
| `tool-response-mime-type` | 每个工具名称的响应 MIME 类型 | `-` |
| `request-timeout` | 请求超时时长 | `20 seconds` |

### MCP 注解属性 {#mcp-annotations-properties}

MCP Server 注解提供了一种声明式的方式来使用 Java 注解实现 MCP 服务器处理程序。

服务器 mcp-annotations 属性以 `spring.ai.mcp.server.annotation-scanner` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用 MCP 服务器注解自动扫描 | `true` |

### 无状态连接属性 {#stateless-connection-properties}

所有连接属性都以 `spring.ai.mcp.server.stateless` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `mcp-endpoint` | 自定义 MCP 端点路径 | `/mcp` |
| `disallow-delete` | 禁止删除操作 | `false` |

## 功能和能力 {#features-and-capabilities}

MCP Server Boot Starter 允许服务器向客户端公开工具、资源和提示。
它自动将注册为 Spring bean 的自定义功能处理程序根据服务器类型转换为同步/异步规范：

### Tools {#186tools187}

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
public List<McpStatelessServerFeatures.SyncToolSpecification> myTools(...) {
    List<McpStatelessServerFeatures.SyncToolSpecification> tools = ...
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

::: info 注意
Tool Context 支持不适用于无状态服务器。
:::

### Resources {#188resources189}

为服务器向客户端公开资源提供标准化方式。

- 静态和动态资源规范
- 可选变更通知
- 支持资源模板
- 同步/异步资源规范之间的自动转换
- 通过 Spring bean 自动资源规范：

```java
@Bean
public List<McpStatelessServerFeatures.SyncResourceSpecification> myResources(...) {
    var systemInfoResource = McpSchema.Resource.builder(...);
    var resourceSpecification = new McpStatelessServerFeatures.SyncResourceSpecification(systemInfoResource, (context, request) -> {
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

### Prompts {#190prompts191}

为服务器向客户端公开提示模板提供标准化方式。

- 变更通知支持
- 模板版本控制
- 同步/异步提示规范之间的自动转换
- 通过 Spring bean 自动提示规范：

```java
@Bean
public List<McpStatelessServerFeatures.SyncPromptSpecification> myPrompts() {
    var prompt = McpSchema.Prompt.builder("greeting").description("A friendly greeting prompt")
        .arguments(List.of(McpSchema.PromptArgument.builder("name").description("The name to greet").required(true).build())).build();

    var promptSpecification = new McpStatelessServerFeatures.SyncPromptSpecification(prompt, (context, getPromptRequest) -> {
        String nameArgument = (String) getPromptRequest.arguments().get("name");
        if (nameArgument == null) { nameArgument = "friend"; }
        var userMessage = PromptMessage.builder(Role.USER, TextContent.builder("Hello " + nameArgument + "! How can I assist you today?").build()).build();
        return GetPromptResult.builder(List.of(userMessage)).description("A personalized greeting message").build();
    });

    return List.of(promptSpecification);
}
```

### Completion {#192completion193}

为服务器向客户端公开完成功能提供标准化方式。

- 支持同步和异步完成规范
- 通过 Spring bean 自动注册：

```java
@Bean
public List<McpStatelessServerFeatures.SyncCompletionSpecification> myCompletions() {
    var completion = new McpStatelessServerFeatures.SyncCompletionSpecification(
        McpSchema.PromptReference.builder("code-completion").title("Provides code completion suggestions").build(),
        (exchange, request) -> {
            // 返回完成建议的实现
            return new McpSchema.CompleteResult(List.of("python", "pytorch", "pyside"), 10, true);
        }
    );

    return List.of(completion);
}
```

## 使用示例 {#usage-examples}

### 无状态服务器配置 {#stateless-server-configuration}

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: STATELESS
        name: stateless-mcp-server
        version: 1.0.0
        type: ASYNC
        instructions: "This stateless server is optimized for cloud deployments"
        streamable-http:
          mcp-endpoint: /api/mcp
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
