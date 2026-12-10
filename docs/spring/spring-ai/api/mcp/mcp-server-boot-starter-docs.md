# MCP Server Boot Starter

[Model Context Protocol (MCP) 服务器](https://modelcontextprotocol.io/docs/learn/server-concepts)是通过标准化协议接口向 AI 应用程序公开特定功能的程序。
每个服务器为特定领域提供专注的功能。

Spring AI MCP Server Boot Starter 为在 Spring Boot 应用程序中设置 [MCP 服务器](https://modelcontextprotocol.io/docs/learn/server-concepts)提供自动配置。
它们实现了 MCP 服务器功能与 Spring Boot 自动配置系统的无缝集成。

MCP Server Boot Starter 提供：

- MCP 服务器组件的自动配置，包括工具、资源和提示
- 支持不同的 MCP 协议版本，包括 STDIO、SSE、Streamable-HTTP 和无状态服务器
- 支持同步和异步操作模式
- 多种传输层选项
- 灵活的工具、资源和提示规范
- 变更通知功能
- [基于注解的服务器开发](/spring/spring-ai/api/mcp/mcp-annotations-server)，具有自动 bean 扫描和注册

::: warning 警告
基于 HTTP 的服务器传输（SSE、Streamable-HTTP 和 Stateless）默认公开未经身份验证的 JSON-RPC 端点。
Starter 本身不应用任何身份验证或授权，因此任何能够到达端点的客户端都可以列出和调用每个注册的工具、资源和提示。
您必须在 MCP 服务器前面放置安全边界，即使它只监听 localhost。
在本地浏览器中打开的网页可以通过跨源请求和 DNS 重绑定到达 localhost 服务器。
详情请参阅 [securing-the-mcp-server](#securing-the-mcp-server)。

这不适用于 `STDIO` 传输，它在进程内运行且不可通过网络访问。
:::

## MCP Server Boot Starter {#mcp-server-boot-starters}

MCP 服务器支持多种协议和传输机制。
使用专用的 starter 和正确的 `spring.ai.mcp.server.protocol` 属性来配置您的服务器：

### STDIO {#stdio}

| 服务器类型 | 依赖 | 属性 |
| --- | --- | --- |
| [Standard Input/Output (STDIO)](/spring/spring-ai/api/mcp/mcp-stdio-sse-server-boot-starter-docs) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` |

### WebMVC {#webmvc}

|   |   |   |
| --- | --- | --- |
| 服务器类型 | 依赖 | 属性 |
| [SSE WebMVC](/spring/spring-ai/api/mcp/mcp-stdio-sse-server-boot-starter-docs#*sse_webmvc_server) _(自 2.0.0 起已弃用，请改用 STREAMABLE)_ | `spring-ai-starter-mcp-server-webmvc` | `spring.ai.mcp.server.protocol=SSE` |
| [Streamable-HTTP WebMVC](/spring/spring-ai/api/mcp/mcp-streamable-http-server-boot-starter-docs#_streamable_http_webmvc_server) | `spring-ai-starter-mcp-server-webmvc` | `spring.ai.mcp.server.protocol=STREAMABLE` |
| [Stateless WebMVC](/spring/spring-ai/api/mcp/mcp-stateless-server-boot-starter-docs#_stateless_webmvc_server) | `spring-ai-starter-mcp-server-webmvc` | `spring.ai.mcp.server.protocol=STATELESS` |

### WebFlux（响应式） {#webflux-reactive}

|   |   |   |
| --- | --- | --- |
| 服务器类型 | 依赖 | 属性 |
| [SSE WebFlux](/spring/spring-ai/api/mcp/mcp-stdio-sse-server-boot-starter-docs#*sse_webflux_server) _(自 2.0.0 起已弃用，请改用 STREAMABLE)_ | `spring-ai-starter-mcp-server-webflux` | `spring.ai.mcp.server.protocol=SSE` |
| [Streamable-HTTP WebFlux](/spring/spring-ai/api/mcp/mcp-streamable-http-server-boot-starter-docs#_streamable_http_webflux_server) | `spring-ai-starter-mcp-server-webflux` | `spring.ai.mcp.server.protocol=STREAMABLE` |
| [Stateless WebFlux](/spring/spring-ai/api/mcp/mcp-stateless-server-boot-starter-docs#_stateless_webflux_server) | `spring-ai-starter-mcp-server-webflux` | `spring.ai.mcp.server.protocol=STATELESS` |

## 服务器功能 {#server-capabilities}

根据服务器和传输类型，MCP 服务器可以支持各种功能，例如：

- **Tools** - 允许服务器公开可由语言模型调用的工具
- **Resources** - 为服务器向客户端公开资源提供标准化方式
- **Prompts** - 为服务器向客户端公开提示模板提供标准化方式
- **Utility/Completions** - 为服务器为提示和资源 URI 提供参数自动完成建议提供标准化方式
- **Utility/Logging** - 为服务器向客户端发送结构化日志消息提供标准化方式
- **Utility/Progress** - 通过通知消息对长时间运行的操作进行可选的进度跟踪
- **Utility/Ping** - 服务器报告其状态的可选健康检查机制

默认情况下所有功能都已启用。禁用某个功能将阻止服务器注册和向客户端公开相应的特性。

## 服务器协议 {#server-protocols}

MCP 提供多种协议类型，包括：

- [**STDIO**](/spring/spring-ai/api/mcp/mcp-stdio-sse-server-boot-starter-docs) - 进程内（例如服务器在主机应用程序内运行）协议。通信通过标准输入和标准输出进行。要启用 `STDIO`，设置 `spring.ai.mcp.server.stdio=true`。
- [**SSE**](/spring/spring-ai/api/mcp/mcp-stdio-sse-server-boot-starter-docs#_sse_webmvc_server) - 用于实时更新的服务器发送事件协议。服务器作为独立进程运行，可以处理多个客户端连接。
- [**Streamable-HTTP**](/spring/spring-ai/api/mcp/mcp-streamable-http-server-boot-starter-docs) - [Streamable HTTP 传输](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http)允许 MCP 服务器作为独立进程运行，可以使用 HTTP POST 和 GET 请求处理多个客户端连接，并可选择使用服务器发送事件（SSE）流式传输多个服务器消息。它取代了 SSE 传输。要启用 `STREAMABLE` 协议，设置 `spring.ai.mcp.server.protocol=STREAMABLE`。
- [**Stateless**](/spring/spring-ai/api/mcp/mcp-stateless-server-boot-starter-docs) - 无状态 MCP 服务器设计用于简化部署，其中请求之间不维护会话状态。
  它们非常适合微服务架构和云原生部署。要启用 `STATELESS` 协议，设置 `spring.ai.mcp.server.protocol=STATELESS`。

## 保护 MCP 服务器 {#securing-the-mcp-server}

MCP 服务器传输有意与身份验证无关：自动配置连接端点但不强制执行身份验证或授权。
与任何其他 Spring Web 端点一样，保护基于 HTTP 的 MCP 服务器（SSE、Streamable-HTTP 或 Stateless）是您在其前面添加的专用安全层的责任——它不是由传输提供的。
安全库的示例包括 Spring Security 和 [MCP Security](https://github.com/spring-ai-community/mcp-security)

::: warning 警告
使用默认配置，MCP 端点（默认为 `POST /mcp`）接受所有请求，允许任何可通过网络访问的客户端枚举和调用您注册的工具、资源和提示，而无需凭据。
将工具、资源或提示的注册视为公开它的决定，即使它只监听 localhost 也要保护端点。
:::

传输默认也不验证传入请求的 `Origin` 头。
MCP 规范要求服务器验证它以防止 DNS 重绑定攻击，在这种攻击中，恶意网页使用浏览器向 localhost 或私有网络上的 MCP 服务器发送请求。
使用验证 `Origin` 的安全层或反向代理，例如 MCP Security，默认情况下只允许本地来源。
或者，定义您自己的传输 bean，通过构建器的 `securityValidator(...)` 方法使用 `DefaultServerTransportSecurityValidator` 进行配置，这将替换自动配置的传输。

## 同步/异步服务器 API 选项 {#syncasync-server-api-options}

MCP Server API 支持命令式（即同步）和响应式（例如异步）编程模型。

- **同步服务器** - 使用 `McpSyncServer` 实现的默认服务器类型。
  它设计用于应用程序中简单的请求-响应模式。
  要启用此服务器类型，在配置中设置 `spring.ai.mcp.server.type=SYNC`。
  激活后，它会自动处理同步工具规范的配置。

**注意：** SYNC 服务器将仅注册同步 MCP 注解方法。异步方法将被忽略。

- **异步服务器** - 异步服务器实现使用 `McpAsyncServer`，针对非阻塞操作进行了优化。
  要启用此服务器类型，使用 `spring.ai.mcp.server.type=ASYNC` 配置您的应用程序。
  此服务器类型自动设置具有内置 Project Reactor 支持的异步工具规范。

**注意：** ASYNC 服务器将仅注册异步 MCP 注解方法。同步方法将被忽略。

## MCP Server 注解 {#mcp-server-annotations}

MCP Server Boot Starter 为基于注解的服务器开发提供全面支持，允许您使用声明式 Java 注解而不是手动配置来创建 MCP 服务器。

### 关键注解 {#key-annotations}

- **[@McpTool](/spring/spring-ai/api/mcp/mcp-annotations-server#_mcptool)** - 将方法标记为具有自动 JSON schema 生成的 MCP 工具
- **[@McpResource](/spring/spring-ai/api/mcp/mcp-annotations-server#_mcpresource)** - 通过 URI 模板提供对资源的访问
- **[@McpPrompt](/spring/spring-ai/api/mcp/mcp-annotations-server#_mcpprompt)** - 为 AI 交互生成提示消息
- **[@McpComplete](/spring/spring-ai/api/mcp/mcp-annotations-server#_mcpcomplete)** - 为提示提供自动完成功能

### 特殊参数 {#special-parameters}

注解系统支持提供额外上下文的[特殊参数类型](/spring/spring-ai/api/mcp/mcp-annotations-special-params)：

- **`McpMeta`** - 从 MCP 请求访问元数据
- **`@McpProgressToken`** - 接收长时间运行操作的进度令牌
- **`McpSyncServerExchange`/`McpAsyncServerExchange`** - 用于高级操作的完整服务器上下文
- **`McpTransportContext`** - 用于无状态操作的轻量级上下文
- **`CallToolRequest`** - 用于灵活工具的动态 schema 支持

### 简单示例 {#simple-example}

```java
@Component
public class CalculatorTools {

    @McpTool(name = "add", description = "Add two numbers together")
    public int add(
            @McpToolParam(description = "First number", required = true) int a,
            @McpToolParam(description = "Second number", required = true) int b) {
        return a + b;
    }

    @McpResource(uri = "config://{key}", name = "Configuration")
    public String getConfig(String key) {
        return configData.get(key);
    }
}
```

### 向 McpTransportContext 添加数据 {#adding-data-to-mcptransportcontext}

默认情况下，`McpTransportContext` 是空的（`McpTransportContext.EMPTY`）。
这是设计使然，以保持 MCP 服务器与传输无关。

如果您需要在工具中使用传输特定的元数据（例如 HTTP 头、远程主机等），
请使用[传输定制器](/spring/spring-ai/api/mcp/mcp-server-boot-starter-docs#_customizing_the_server_and_the_transport)在传输提供程序上配置 `TransportContextExtractor`。

对于 WebMVC：

```java
@Bean
public McpServerCustomizer<WebMvcStreamableServerTransportProvider.Builder> transportCustomizer() {
    return builder -> builder.contextExtractor(serverRequest -> {
        String authorization = serverRequest.headers().firstHeader("Authorization");
        if (authorization == null) {
            return McpTransportContext.EMPTY;
        }
        return McpTransportContext.create(Map.of("authorization", authorization));
    });
}
```

对于 WebFlux（响应式）：

```java
@Bean
public McpServerCustomizer<WebFluxStreamableServerTransportProvider.Builder> transportCustomizer() {
    return builder -> builder.contextExtractor(serverRequest -> {
        String authorization = serverRequest.headers().firstHeader("Authorization");
        if (authorization == null) {
            return McpTransportContext.EMPTY;
        }
        return McpTransportContext.create(Map.of("authorization", authorization));
    });
}
```

配置后，在工具中通过 `McpSyncRequestContext`（或 `McpAsyncRequestContext`）访问上下文。

```java
@McpTool
public String accessProtectedResource(McpSyncRequestContext requestContext) {
    McpTransportContext context = requestContext.transportContext();
    String authorization = (String) context.get("authorization");

    return "Successfully accessed protected resource.";
}
```

### 自动配置 {#auto-configuration}

使用 Spring Boot 自动配置，注解的 bean 会自动被检测和注册：

```java
@SpringBootApplication
public class McpServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }
}
```

自动配置将：

1. 扫描带有 MCP 注解的 bean
2. 创建适当的规范
3. 将它们注册到 MCP 服务器
4. 根据配置处理同步和异步实现

### 配置属性 {#configuration-properties}

配置服务器注解扫描器：

```yaml
spring:
  ai:
    mcp:
      server:
        type: SYNC  # 或 ASYNC
        annotation-scanner:
          enabled: true
```

### 其他资源 {#additional-resources}

- [Server 注解参考](/spring/spring-ai/api/mcp/mcp-annotations-server) - 服务器注解完整指南
- [特殊参数](/spring/spring-ai/api/mcp/mcp-annotations-special-params) - 高级参数注入
- [示例](/spring/spring-ai/api/mcp/mcp-annotations-examples) - 综合示例和用例

## 自定义服务器和传输 {#customizing-the-server-and-the-transport}

自动配置的服务器和 HTTP 传输构建器可以在构建之前进行自定义，通过声明一个或多个定制器 bean。
所有匹配构建器的定制器 bean 都会被应用，按 `@Order` 或 `Ordered` 排序。

服务器和传输构建器使用 `McpServerCustomizer<B>` 进行自定义，其中 `B` 是构建器类型。
类型参数必须完全匹配，例如 `SyncSpecification<?>` 而不是 `StreamableSyncSpecification`，否则定制器不会被应用：

| 组件 | 定制器 |
| --- | --- |
| 同步服务器 | `McpServerCustomizer<McpServer.SyncSpecification<?>>` |
| 异步服务器 | `McpServerCustomizer<McpServer.AsyncSpecification<?>>` |
| 无状态同步服务器 | `McpServerCustomizer<McpServer.StatelessSyncSpecification>` |
| 无状态异步服务器 | `McpServerCustomizer<McpServer.StatelessAsyncSpecification>` |
| 现代服务器 | `McpServerCustomizer<io.modelcontextprotocol.modern.server.McpServer.Builder>` |
| 现代 WebMVC 传输 | `McpServerCustomizer<WebMvcModernServerTransport.Builder>` |
| 现代 WebFlux 传输 | `McpServerCustomizer<WebFluxMcpTransport.Builder>` |
| Streamable-HTTP WebMVC 传输 | `McpServerCustomizer<WebMvcStreamableServerTransportProvider.Builder>` |
| Streamable-HTTP WebFlux 传输 | `McpServerCustomizer<WebFluxStreamableServerTransportProvider.Builder>` |
| 无状态 WebMVC 传输 | `McpServerCustomizer<WebMvcStatelessServerTransport.Builder>` |
| 无状态 WebFlux 传输 | `McpServerCustomizer<WebFluxStatelessServerTransport.Builder>` |
| SSE WebMVC 传输 | `McpServerCustomizer<WebMvcSseServerTransportProvider.Builder>` |
| SSE WebFlux 传输 | `McpServerCustomizer<WebFluxSseServerTransportProvider.Builder>` |

与替换传输 bean 不同，定制器保留自动配置从 `spring.ai.mcp.server` 属性派生的值，例如端点和保活间隔。
有关示例，请参阅[向 McpTransportContext 添加数据](/spring/spring-ai/api/mcp/mcp-server-boot-starter-docs#_adding_data_to_mcptransportcontext)。

## 示例应用程序 {#example-applications}

- [Weather Server (SSE WebFlux)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server) - 使用 WebFlux 传输的 Spring AI MCP Server Boot Starter
- [Weather Server (STDIO)](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-stdio-server) - 使用 STDIO 传输的 Spring AI MCP Server Boot Starter
- [Weather Server 手动配置](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/manual-webflux-server) - 不使用自动配置但使用 Java SDK 手动配置服务器的 Spring AI MCP Server Boot Starter
- Streamable-HTTP WebFlux/WebMVC 示例 - TODO
- 无状态 WebFlux/WebMVC 示例 - TODO

## 其他资源 {#additional-resources-2}

- [MCP Server 注解](/spring/spring-ai/api/mcp/mcp-annotations-server) - 使用注解的声明式服务器开发
- [特殊参数](/spring/spring-ai/api/mcp/mcp-annotations-special-params) - 高级参数注入和上下文访问
- [MCP 注解示例](/spring/spring-ai/api/mcp/mcp-annotations-examples) - 综合示例和用例
- [Spring AI 文档](https://docs.spring.io/spring-ai/reference/)
- [Model Context Protocol 规范](https://modelcontextprotocol.io/specification)
- [Spring Boot 自动配置](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)
