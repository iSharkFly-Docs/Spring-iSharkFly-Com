# MCP（Model Context Protocol 模型上下文协议）

::: tip 提示
**初次接触 MCP？** 从我们的 [MCP 入门指南](/spring/spring-ai/guides/getting-started-mcp)开始，获取快速介绍和实践示例。
:::

[Model Context Protocol](https://modelcontextprotocol.org/docs/concepts/architecture)（MCP 模型上下文协议）是一个标准化协议，使 AI 模型能够以结构化的方式与外部工具和资源进行交互。
可以将其视为 AI 模型与现实世界之间的桥梁——允许它们通过一致的接口访问数据库、API、文件系统和其他外部服务。
它支持多种传输机制，以在不同环境中提供灵活性。

[MCP Java SDK](https://modelcontextprotocol.io/sdk/java/mcp-overview) 提供了 Model Context Protocol 的 Java 实现，通过同步和异步通信模式实现与 AI 模型和工具的标准化交互。

Spring AI 通过专用的 Boot Starter 和 MCP Java 注解全面支持 MCP，使构建能够无缝连接到外部系统的复杂 AI 驱动应用程序变得比以往更加容易。
这意味着 Spring 开发者可以参与 MCP 生态系统的两端——构建消费 MCP 服务器的 AI 应用程序，以及创建将基于 Spring 的服务暴露给更广泛 AI 社区的 MCP 服务器。
使用 [Spring Initializer](https://start.spring.io) 启动您的具有 MCP 支持的 AI 应用程序。

## MCP Java SDK 架构 {#mcp-java-sdk-architecture}

::: tip 提示
本节提供 [MCP Java SDK 架构](https://modelcontextprotocol.io/sdk/java/mcp-overview)的概述。
有关 Spring AI MCP 集成，请参阅 [Spring AI MCP Boot Starters](/spring/spring-ai/api/mcp/mcp-overview#_spring_ai_mcp_integration) 文档。
:::

Java MCP 实现遵循三层架构，将关注点分离以提高可维护性和灵活性：

![MCP Stack 架构](/spring/spring-ai/images/mcp/mcp-stack.svg)

### Client/Server 层（顶层） {#clientserver-layer-top}

顶层处理主要的应用程序逻辑和协议操作：

- **McpClient** - 管理客户端操作和服务器连接
- **McpServer** - 处理服务器端协议操作和客户端请求
- 两个组件都使用下面的会话层进行通信管理

### Session 层（中层） {#session-layer-middle}

中间层管理通信模式并维护连接状态：

- **McpSession** - 核心会话管理接口
- **McpClientSession** - 客户端特定的会话实现
- **McpServerSession** - 服务器端特定的会话实现

### Transport 层（底层） {#transport-layer-bottom}

底层处理实际的消息传输和序列化：

- **McpTransport** - 管理 JSON-RPC 消息序列化和反序列化
- 支持多种传输实现（STDIO、HTTP/SSE、Streamable-HTTP 等）
- 为所有高级通信提供基础

| [MCP Client](https://modelcontextprotocol.io/sdk/java/mcp-client) |  |
| --- | --- |
| MCP Client 是 Model Context Protocol（MCP）架构中的关键组件，负责与 MCP 服务器建立和管理连接。它实现了协议的客户端，处理：<br><br>- 协议版本协商以确保与服务器的兼容性<br><br>- 功能协商以确定可用功能<br><br>- 消息传输和 JSON-RPC 通信<br><br>- 工具发现和执行<br><br>- 资源访问和管理<br><br>- 提示系统交互<br><br>- 可选功能：<br><br>  - Roots 管理   - Sampling 支持<br><br>- 同步和异步操作<br><br>- 传输选项：<br><br>  - 基于 Stdio 的传输用于进程间通信   - 基于 Java HttpClient 的 SSE 客户端传输   - WebFlux SSE 客户端传输用于响应式 HTTP 流 | ![Java MCP Client 架构](/spring/spring-ai/images/mcp/java-mcp-client-architecture.jpg) |

| [MCP Server](https://modelcontextprotocol.io/sdk/java/mcp-server) |  |
| --- | --- |
| MCP Server 是 Model Context Protocol（MCP）架构中的基础组件，向客户端提供工具、资源和功能。它实现了协议的服务器端，负责：<br><br>- 服务器端协议操作实现<br><br>  - 工具暴露和发现   - 基于 URI 访问的资源管理   - 提示模板提供和处理   - 与客户端的功能协商   - 结构化日志和通知<br><br>- 并发客户端连接管理<br><br>- 同步和异步 API 支持<br><br>- 传输实现：<br><br>  - Stdio、Streamable-HTTP、Stateless Streamable-HTTP、SSE | ![Java MCP Server 架构](/spring/spring-ai/images/mcp/java-mcp-server-architecture.jpg) |

有关使用低级 MCP Client/Server API 的详细实现指导，请参阅 [MCP Java SDK 文档](https://modelcontextprotocol.io/sdk/java/mcp-overview)。
要使用 Spring Boot 进行简化设置，请使用下面描述的 MCP Boot Starter。

## Spring AI MCP 集成 {#spring-ai-mcp-integration}

Spring AI 通过以下 Spring Boot starter 提供 MCP 集成：

### Client Starter {#401client-starters402}

- `spring-ai-starter-mcp-client` - 核心 starter，提供 `STDIO`、基于 Servlet 的 `Streamable-HTTP`、`Stateless Streamable-HTTP` 和 `SSE` 支持
- `spring-ai-starter-mcp-client-webflux` - 基于 WebFlux 的 `Streamable-HTTP`、`Stateless Streamable-HTTP` 和 `SSE` 传输实现

任一 starter 的 Streamable-HTTP 连接也可以使用 MCP 2026-07-28（"现代"）协议修订版，参见 [Modern Connections](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs#mcp-modern-connections)。

### Server Starter {#403server-starters404}

#### STDIO {#stdio}

| Server 类型 | 依赖 | 属性 |
| --- | --- | --- |
| [Standard Input/Output (STDIO)](/spring/spring-ai/api/mcp/mcp-stdio-sse-server-boot-starter-docs) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` |
| [Modern STDIO](/spring/spring-ai/api/mcp/mcp-modern-server-boot-starter-docs#_stdio_server) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` 和 `spring.ai.mcp.server.protocol=MODERN` |

#### WebMVC {#webmvc}

|   |   |   |
| --- | --- | --- |
| Server 类型 | 依赖 | 属性 |
| [SSE WebMVC](/spring/spring-ai/api/mcp/mcp-stdio-sse-server-boot-starter-docs#_sse_webmvc_server) | `spring-ai-starter-mcp-server-webmvc` | `spring.ai.mcp.server.protocol=SSE` 或空 |
| [Streamable-HTTP WebMVC](/spring/spring-ai/api/mcp/mcp-streamable-http-server-boot-starter-docs#_streamable_http_webmvc_server) | `spring-ai-starter-mcp-server-webmvc` | `spring.ai.mcp.server.protocol=STREAMABLE` |
| [Stateless Streamable-HTTP WebMVC](/spring/spring-ai/api/mcp/mcp-stateless-server-boot-starter-docs#_stateless_webmvc_server) | `spring-ai-starter-mcp-server-webmvc` | `spring.ai.mcp.server.protocol=STATELESS` |
| [Modern WebMVC](/spring/spring-ai/api/mcp/mcp-modern-server-boot-starter-docs#_webmvc_server) | `spring-ai-starter-mcp-server-webmvc` | `spring.ai.mcp.server.protocol=MODERN` |

#### WebFlux（响应式） {#webflux-reactive}

|   |   |   |
| --- | --- | --- |
| Server 类型 | 依赖 | 属性 |
| [SSE WebFlux](/spring/spring-ai/api/mcp/mcp-stdio-sse-server-boot-starter-docs#_sse_webflux_server) | `spring-ai-starter-mcp-server-webflux` | `spring.ai.mcp.server.protocol=SSE` 或空 |
| [Streamable-HTTP WebFlux](/spring/spring-ai/api/mcp/mcp-streamable-http-server-boot-starter-docs#_streamable_http_webflux_server) | `spring-ai-starter-mcp-server-webflux` | `spring.ai.mcp.server.protocol=STREAMABLE` |
| [Stateless Streamable-HTTP WebFlux](/spring/spring-ai/api/mcp/mcp-stateless-server-boot-starter-docs#_stateless_webflux_server) | `spring-ai-starter-mcp-server-webflux` | `spring.ai.mcp.server.protocol=STATELESS` |
| [Modern WebFlux](/spring/spring-ai/api/mcp/mcp-modern-server-boot-starter-docs#_webflux_server) | `spring-ai-starter-mcp-server-webflux` | `spring.ai.mcp.server.protocol=MODERN` |

## Spring AI MCP 注解 {#405spring-ai-mcp-annotations406}

除了编程式 MCP client 和 server 配置外，Spring AI 还通过 [MCP Annotations](/spring/spring-ai/api/mcp/mcp-annotations-overview) 模块为 MCP server 和 client 提供基于注解的方法处理。
这种方法使用 Java 注解的简洁、声明式编程模型简化了 MCP 操作的创建和注册。

MCP Annotations 模块使开发者能够：

- 使用简单的注解创建 MCP 工具、资源和提示
- 以声明方式处理客户端通知和请求
- 减少样板代码并提高可维护性
- 自动生成工具参数的 JSON schema
- 访问特殊参数和上下文信息

主要功能包括：

- [Server 注解](/spring/spring-ai/api/mcp/mcp-annotations-server)：`@McpTool`、`@McpResource`、`@McpPrompt`、`@McpComplete`
- [Client 注解](/spring/spring-ai/api/mcp/mcp-annotations-client)：`@McpLogging`、`@McpSampling`、`@McpElicitation`、`@McpProgress`
- [特殊参数](/spring/spring-ai/api/mcp/mcp-annotations-special-params)：`McpSyncServerExchange`、`McpAsyncServerExchange`、`McpTransportContext`、`McpMeta`
- **自动发现**：注解扫描，支持可配置的包包含/排除
- **Spring Boot 集成**：与 MCP Boot Starter 无缝集成

## 升级到 Spring AI 2.0 {#upgrading-to-spring-ai-2-0}

从 **Spring AI 2.0** 开始，特定于 Spring 的 MCP 传输实现（`mcp-spring-webflux` 和 `mcp-spring-webmvc`）不再由 MCP Java SDK 提供。它们已移至 Spring AI 项目本身。这是一个破坏性更改，需要对直接引用这些传输构件或类的应用程序进行依赖和导入更新。

### Maven 依赖 Group ID 更改 {#maven-dependency-group-id-change}

`mcp-spring-webflux` 和 `mcp-spring-webmvc` 构件已从 `io.modelcontextprotocol.sdk` group 移至 `org.springframework.ai`。

**之前（MCP Java SDK < 1.0.x 和 Spring AI < 2.0.x）**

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

**之后（MCP Java SDK >= 1.0.x 和 Spring AI >= 2.0.x）**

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
当使用 `spring-ai-bom` 或 Spring AI starter 依赖（`spring-ai-starter-mcp-server-webflux`、`spring-ai-starter-mcp-server-webmvc`、`spring-ai-starter-mcp-client-webflux`）时，**不需要显式版本**——BOM 会自动管理它。
:::

### Java 包重定位 {#java-package-relocation}

所有传输类已重定位到 `org.springframework.ai` 包。

**Server 传输类**

| 类 | 旧包（MCP SDK） | 新包（Spring AI） |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**Client 传输类**

| 类 | 旧包（MCP SDK） | 新包（Spring AI） |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

**导入更新示例**

```java
// 之前
import io.modelcontextprotocol.server.transport.WebFluxSseServerTransportProvider;
import io.modelcontextprotocol.server.transport.WebMvcSseServerTransportProvider;
import io.modelcontextprotocol.client.transport.WebFluxSseClientTransport;
import io.modelcontextprotocol.client.transport.WebClientStreamableHttpTransport;

// 之后
import org.springframework.ai.mcp.server.webflux.transport.WebFluxSseServerTransportProvider;
import org.springframework.ai.mcp.server.webmvc.transport.WebMvcSseServerTransportProvider;
import org.springframework.ai.mcp.client.webflux.transport.WebFluxSseClientTransport;
import org.springframework.ai.mcp.client.webflux.transport.WebClientStreamableHttpTransport;
```

### MCP SDK 版本要求 {#mcp-sdk-version-requirement}

Spring AI 2.0 需要 **MCP Java SDK 1.0.0**（RC1 或更高版本）。SDK 版本已从 `0.18.x` 升级到 `1.0.x` 发布线。相应地更新您的 BOM 或显式版本。

### Spring Boot 自动配置用户 {#spring-boot-auto-configuration-users}

如果您**完全依赖 Spring Boot 自动配置**通过 Spring AI starter，您**不需要**更改任何 Java 代码。自动配置已在内部更新以引用新包。只需按上述方式更新您的 `pom.xml`/`build.gradle` 依赖坐标。

## 其他资源 {#additional-resources}

- [MCP 注解文档](/spring/spring-ai/api/mcp/mcp-annotations-overview)
- [MCP Client Boot Starter 文档](mcp-client-boot-starter-docs.html)
- [MCP Server Boot Starter 文档](mcp-server-boot-starter-docs.html)
- [MCP 工具文档](mcp-helpers.html)
- [Model Context Protocol 规范](https://modelcontextprotocol.github.io/specification/)
