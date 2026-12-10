# Model Context Protocol (MCP)

::: tip TIP
**New to MCP?** Start with our [Getting Started with MCP](/spring/spring-ai/guides/getting-started-mcp) guide for a quick introduction and hands-on examples.
:::

The [Model Context Protocol](https://modelcontextprotocol.org/docs/concepts/architecture) (MCP) is a standardized protocol that enables AI models to interact with external tools and resources in a structured way.
Think of it as a bridge between your AI models and the real world - allowing them to access databases, APIs, file systems, and other external services through a consistent interface.
It supports multiple transport mechanisms to provide flexibility across different environments.

The [MCP Java SDK](https://modelcontextprotocol.io/sdk/java/mcp-overview) provides a Java implementation of the Model Context Protocol, enabling standardized interaction with AI models and tools through both synchronous and asynchronous communication patterns.

Spring AI embraces MCP with comprehensive support through dedicated Boot Starters and MCP Java Annotations, making it easier than ever to build sophisticated AI-powered applications that can seamlessly connect to external systems.
This means Spring developers can participate in both sides of the MCP ecosystem - building AI applications that consume MCP servers and creating MCP servers that expose Spring-based services to the wider AI community.
Bootstrap your AI applications with MCP support using [Spring Initializer](https://start.spring.io).

## MCP Java SDK Architecture {#mcp-java-sdk-architecture}

::: tip TIP
This section provides an overview for the [MCP Java SDK architecture](https://modelcontextprotocol.io/sdk/java/mcp-overview).
For the Spring AI MCP integration, refer to the [Spring AI MCP Boot Starters](/spring/spring-ai/api/mcp/mcp-overview#_spring_ai_mcp_integration) documentation.
:::

The Java MCP implementation follows a three-layer architecture that separates concerns for maintainability and flexibility:

![MCP Stack Architecture](/spring/spring-ai/images/mcp/mcp-stack.svg)

### Client/Server Layer (Top) {#clientserver-layer-top}

The top layer handles the main application logic and protocol operations:

- **McpClient** - Manages client-side operations and server connections
- **McpServer** - Handles server-side protocol operations and client requests
- Both components utilize the session layer below for communication management

### Session Layer (Middle) {#session-layer-middle}

The middle layer manages communication patterns and maintains connection state:

- **McpSession** - Core session management interface
- **McpClientSession** - Client-specific session implementation
- **McpServerSession** - Server-specific session implementation

### Transport Layer (Bottom) {#transport-layer-bottom}

The bottom layer handles the actual message transport and serialization:

- **McpTransport** - Manages JSON-RPC message serialization and deserialization
- Supports multiple transport implementations (STDIO, HTTP/SSE, Streamable-HTTP, etc.)
- Provides the foundation for all higher-level communication

| [MCP Client](https://modelcontextprotocol.io/sdk/java/mcp-client) |  |
| --- | --- |
| The MCP Client is a key component in the Model Context Protocol (MCP) architecture, responsible for establishing and managing connections with MCP servers. It implements the client-side of the protocol, handling:<br><br>- Protocol version negotiation to ensure compatibility with servers<br><br>- Capability negotiation to determine available features<br><br>- Message transport and JSON-RPC communication<br><br>- Tool discovery and execution<br><br>- Resource access and management<br><br>- Prompt system interactions<br><br>- Optional features:<br><br>  - Roots management   - Sampling support<br><br>- Synchronous and asynchronous operations<br><br>- Transport options:<br><br>  - Stdio-based transport for process-based communication   - Java HttpClient-based SSE client transport   - WebFlux SSE client transport for reactive HTTP streaming | ![Java MCP Client Architecture](/spring/spring-ai/images/mcp/java-mcp-client-architecture.jpg) |

| [MCP Server](https://modelcontextprotocol.io/sdk/java/mcp-server) |  |
| --- | --- |
| The MCP Server is a foundational component in the Model Context Protocol (MCP) architecture that provides tools, resources, and capabilities to clients. It implements the server-side of the protocol, responsible for:<br><br>- Server-side protocol operations implementation<br><br>  - Tool exposure and discovery   - Resource management with URI-based access   - Prompt template provision and handling   - Capability negotiation with clients   - Structured logging and notifications<br><br>- Concurrent client connection management<br><br>- Synchronous and Asynchronous API support<br><br>- Transport implementations:<br><br>  - Stdio, Streamable-HTTP, Stateless Streamable-HTTP, SSE | ![Java MCP Server Architecture](/spring/spring-ai/images/mcp/java-mcp-server-architecture.jpg) |

For detailed implementation guidance, using the low-level MCP Client/Server APIs, refer to the [MCP Java SDK documentation](https://modelcontextprotocol.io/sdk/java/mcp-overview).
For simplified setup using Spring Boot, use the MCP Boot Starters described below.

## Spring AI MCP Integration {#spring-ai-mcp-integration}

Spring AI provides MCP integration through the following Spring Boot starters:

### undefinedClient Startersundefined {#401client-starters402}

- `spring-ai-starter-mcp-client` - Core starter providing `STDIO`, Servlet-based `Streamable-HTTP`, `Stateless Streamable-HTTP` and `SSE` support
- `spring-ai-starter-mcp-client-webflux` - WebFlux-based  `Streamable-HTTP`, `Stateless Streamable-HTTP` and `SSE` transport implementation

A Streamable-HTTP connection of either starter can also speak the MCP 2026-07-28 ("modern") protocol revision, see [Modern Connections](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs#mcp-modern-connections).

### undefinedServer Startersundefined {#403server-starters404}

#### STDIO {#stdio}

| Server Type | Dependency | Property |
| --- | --- | --- |
| [Standard Input/Output (STDIO)](/spring/spring-ai/api/mcp/mcp-stdio-sse-server-boot-starter-docs) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` |
| [Modern STDIO](/spring/spring-ai/api/mcp/mcp-modern-server-boot-starter-docs#_stdio_server) | `spring-ai-starter-mcp-server` | `spring.ai.mcp.server.stdio=true` and `spring.ai.mcp.server.protocol=MODERN` |

#### WebMVC {#webmvc}

|   |   |   |
| --- | --- | --- |
| Server Type | Dependency | Property |
| [SSE WebMVC](/spring/spring-ai/api/mcp/mcp-stdio-sse-server-boot-starter-docs#_sse_webmvc_server) | `spring-ai-starter-mcp-server-webmvc` | `spring.ai.mcp.server.protocol=SSE` or empty |
| [Streamable-HTTP WebMVC](/spring/spring-ai/api/mcp/mcp-streamable-http-server-boot-starter-docs#_streamable_http_webmvc_server) | `spring-ai-starter-mcp-server-webmvc` | `spring.ai.mcp.server.protocol=STREAMABLE` |
| [Stateless Streamable-HTTP WebMVC](/spring/spring-ai/api/mcp/mcp-stateless-server-boot-starter-docs#_stateless_webmvc_server) | `spring-ai-starter-mcp-server-webmvc` | `spring.ai.mcp.server.protocol=STATELESS` |
| [Modern WebMVC](/spring/spring-ai/api/mcp/mcp-modern-server-boot-starter-docs#_webmvc_server) | `spring-ai-starter-mcp-server-webmvc` | `spring.ai.mcp.server.protocol=MODERN` |

#### WebFlux (Reactive) {#webflux-reactive}

|   |   |   |
| --- | --- | --- |
| Server Type | Dependency | Property |
| [SSE WebFlux](/spring/spring-ai/api/mcp/mcp-stdio-sse-server-boot-starter-docs#_sse_webflux_server) | `spring-ai-starter-mcp-server-webflux` | `spring.ai.mcp.server.protocol=SSE` or empty |
| [Streamable-HTTP WebFlux](/spring/spring-ai/api/mcp/mcp-streamable-http-server-boot-starter-docs#_streamable_http_webflux_server) | `spring-ai-starter-mcp-server-webflux` | `spring.ai.mcp.server.protocol=STREAMABLE` |
| [Stateless Streamable-HTTP WebFlux](/spring/spring-ai/api/mcp/mcp-stateless-server-boot-starter-docs#_stateless_webflux_server) | `spring-ai-starter-mcp-server-webflux` | `spring.ai.mcp.server.protocol=STATELESS` |
| [Modern WebFlux](/spring/spring-ai/api/mcp/mcp-modern-server-boot-starter-docs#_webflux_server) | `spring-ai-starter-mcp-server-webflux` | `spring.ai.mcp.server.protocol=MODERN` |

## undefinedSpring AI MCP Annotationsundefined {#405spring-ai-mcp-annotations406}

In addition to the programmatic MCP client &amp; server configuration, Spring AI provides annotation-based method handling for MCP servers and clients through the [MCP Annotations](/spring/spring-ai/api/mcp/mcp-annotations-overview) module.
This approach simplifies the creation and registration of MCP operations using a clean, declarative programming model with Java annotations.

The MCP Annotations module enables developers to:

- Create MCP tools, resources, and prompts using simple annotations
- Handle client-side notifications and requests declaratively
- Reduce boilerplate code and improve maintainability
- Automatically generate JSON schemas for tool parameters
- Access special parameters and context information

Key features include:

- [Server Annotations](/spring/spring-ai/api/mcp/mcp-annotations-server): `@McpTool`, `@McpResource`, `@McpPrompt`, `@McpComplete`
- [Client Annotations](/spring/spring-ai/api/mcp/mcp-annotations-client): `@McpLogging`, `@McpSampling`, `@McpElicitation`, `@McpProgress`
- [Special Parameters](/spring/spring-ai/api/mcp/mcp-annotations-special-params): `McpSyncServerExchange`, `McpAsyncServerExchange`, `McpTransportContext`, `McpMeta`
- **Automatic Discovery**: Annotation scanning with configurable package inclusion/exclusion
- **Spring Boot Integration**: Seamless integration with MCP Boot Starters

## Upgrading to Spring AI 2.0 {#upgrading-to-spring-ai-2-0}

Starting with **Spring AI 2.0**, the Spring-specific MCP transport implementations (`mcp-spring-webflux` and `mcp-spring-webmvc`) are no longer shipped by the MCP Java SDK. They have been moved into the Spring AI project itself. This is a breaking change that requires dependency and import updates for applications that directly reference these transport artifacts or classes.

### Maven Dependency Group ID Change {#maven-dependency-group-id-change}

The `mcp-spring-webflux` and `mcp-spring-webmvc` artifacts have moved from the `io.modelcontextprotocol.sdk` group to `org.springframework.ai`.

**Before (MCP Java SDK &lt; 1.0.x and Spring AI &lt; 2.0.x)**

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

**After (MCP Java SDK &gt;= 1.0.x and Spring AI &gt;= 2.0.x)**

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

::: info NOTE
When using the `spring-ai-bom` or the Spring AI starter dependencies (`spring-ai-starter-mcp-server-webflux`, `spring-ai-starter-mcp-server-webmvc`, `spring-ai-starter-mcp-client-webflux`) **no explicit version is needed** — the BOM manages it automatically.
:::

### Java Package Relocation {#java-package-relocation}

All transport classes have been relocated to `org.springframework.ai` packages.

**Server transport classes**

| Class | Old package (MCP SDK) | New package (Spring AI) |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**Client transport classes**

| Class | Old package (MCP SDK) | New package (Spring AI) |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

**Example import update**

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

### MCP SDK Version Requirement {#mcp-sdk-version-requirement}

Spring AI 2.0 requires **MCP Java SDK 1.0.0** (RC1 or later). The SDK version has been bumped from `0.18.x` to the `1.0.x` release line. Update your BOM or explicit version accordingly.

### Spring Boot Auto-configuration Users {#spring-boot-auto-configuration-users}

If you rely **exclusively on Spring Boot auto-configuration** via the Spring AI starters, you do **not** need to change any Java code. The auto-configurations have already been updated internally to reference the new packages. Only update your `pom.xml`/`build.gradle` dependency coordinates as described above.

## Additional Resources {#additional-resources}

- [MCP Annotations Documentation](/spring/spring-ai/api/mcp/mcp-annotations-overview)
- [MCP Client Boot Starters Documentation](mcp-client-boot-starter-docs.html)
- [MCP Server Boot Starters Documentation](mcp-server-boot-starter-docs.html)
- [MCP Utilities Documentation](mcp-helpers.html)
- [Model Context Protocol Specification](https://modelcontextprotocol.github.io/specification/)
