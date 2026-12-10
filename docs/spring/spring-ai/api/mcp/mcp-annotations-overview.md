# MCP 注解

Spring AI MCP Annotations 模块为 Java 中的 [Model Context Protocol (MCP)](https://github.com/modelcontextprotocol/spec) 服务器和客户端提供基于注解的方法处理。
它通过使用 Java 注解的简洁、声明式方法简化了 MCP 服务器方法和客户端处理程序的创建和注册。

```text
 MCP Annotations 使开发者能够使用声明式注解创建和注册 MCP 操作处理程序。
这种方法通过减少样板代码和提高可维护性来简化 MCP 服务器和客户端功能的实现。
```

这个库构建在 [MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk) 之上，为实现 MCP 服务器和客户端提供更高级别的、基于注解的编程模型。

## 架构 {#architecture}

MCP Annotations 模块包含：

### Server 注解 {#server-annotations}

对于 MCP Server，提供以下注解：

- `@McpTool` - 实现具有自动 JSON schema 生成的 MCP 工具
- `@McpResource` - 通过 URI 模板提供资源访问
- `@McpPrompt` - 生成提示消息
- `@McpComplete` - 提供自动完成功能

### Client 注解 {#client-annotations}

对于 MCP Client，提供以下注解：

- `@McpLogging` - 处理日志消息通知
- `@McpSampling` - 处理采样请求
- `@McpElicitation` - 处理用于收集额外信息的引出请求
- `@McpProgress` - 处理长时间运行操作期间的进度通知
- `@McpToolListChanged` - 处理工具列表更改通知
- `@McpResourceListChanged` - 处理资源列表更改通知
- `@McpPromptListChanged` - 处理提示列表更改通知

客户端注解服务于传统连接以及使用 MCP 2026-07-28（"现代"）协议修订版的连接，参见 [Modern Connections](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs#mcp-modern-connections)。

### 特殊参数和注解 {#special-parameters-and-annotations}

- `McpSyncRequestContext` - 同步操作的特殊参数类型，提供访问 MCP 请求上下文的统一接口，包括原始请求、服务器交换（用于有状态操作）、传输上下文（用于无状态操作），以及日志、进度、采样、引出和 roots 访问的便捷方法。此参数自动注入并从 JSON schema 生成中排除。**支持 Complete、Prompt、Resource 和 Tool 方法。**
- `McpAsyncRequestContext` - 异步操作的特殊参数类型，提供与 `McpSyncRequestContext` 相同的统一接口，但具有响应式（基于 Mono）的返回类型。此参数自动注入并从 JSON schema 生成中排除。**支持 Complete、Prompt、Resource 和 Tool 方法。**
- `McpTransportContext` - 无状态操作的特殊参数类型，提供对传输级上下文的轻量级访问，无需完整的服务器交换功能。此参数自动注入并从 JSON schema 生成中排除
- `@McpProgressToken` - 标记方法参数以接收请求中的进度令牌。此参数自动注入并从生成的 JSON schema 中排除。**注意：**使用 `McpSyncRequestContext` 或 `McpAsyncRequestContext` 时，可以通过 `ctx.request().progressToken()` 访问进度令牌，而不是使用此注解。
- `McpMeta` - 特殊参数类型，提供对 MCP 请求、通知和结果中元数据的访问。此参数自动注入并从参数计数限制和 JSON schema 生成中排除。**注意：**使用 `McpSyncRequestContext` 或 `McpAsyncRequestContext` 时，可以通过 `ctx.requestMeta()` 获取元数据。
- `MetaProvider` - 实现以为工具、提示和资源声明提供 `_meta` 字段数据的接口。通过 `@McpTool`、`@McpPrompt` 和 `@McpResource` 的 `metaProvider` 属性引用。

## 入门 {#getting-started}

### 依赖项 {#dependencies}

将 MCP annotations 依赖项添加到您的项目：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-mcp-annotations</artifactId>
</dependency>
```

当您使用任何 MCP Boot Starter 时，MCP annotations 会自动包含：

- `spring-ai-starter-mcp-client`
- `spring-ai-starter-mcp-client-webflux`
- `spring-ai-starter-mcp-server`
- `spring-ai-starter-mcp-server-webflux`
- `spring-ai-starter-mcp-server-webmvc`

### 配置 {#configuration}

使用 MCP Boot Starter 时，注解扫描默认启用。您可以使用以下属性配置扫描行为：

#### Client 注解扫描器 {#client-annotation-scanner}

```yaml
spring:
  ai:
    mcp:
      client:
        annotation-scanner:
          enabled: true  # 启用/禁用注解扫描
```

#### Server 注解扫描器 {#server-annotation-scanner}

```yaml
spring:
  ai:
    mcp:
      server:
        annotation-scanner:
          enabled: true  # 启用/禁用注解扫描
```

## 快速示例 {#quick-example}

这是一个使用 MCP 注解创建计算器工具的简单示例：

```java
@Component
public class CalculatorTools {

    @McpTool(name = "add", description = "Add two numbers together")
    public int add(
            @McpToolParam(description = "First number", required = true) int a,
            @McpToolParam(description = "Second number", required = true) int b) {
        return a + b;
    }

    @McpTool(name = "multiply", description = "Multiply two numbers")
    public double multiply(
            @McpToolParam(description = "First number", required = true) double x,
            @McpToolParam(description = "Second number", required = true) double y) {
        return x * y;
    }
}
```

以及一个简单的日志客户端处理程序：

```java
@Component
public class LoggingHandler {

    @McpLogging(clients = "my-server")
    public void handleLoggingMessage(LoggingMessageNotification notification) {
        System.out.println("Received log: " + notification.level() +
                          " - " + notification.data());
    }
}
```

使用 Spring Boot 自动配置，这些注解的 bean 会自动被检测并注册到 MCP 服务器或客户端。

## 文档 {#documentation}

- [Client 注解](/spring/spring-ai/api/mcp/mcp-annotations-client) - 客户端注解详细指南
- [Server 注解](/spring/spring-ai/api/mcp/mcp-annotations-server) - 服务器端注解详细指南
- [特殊参数](/spring/spring-ai/api/mcp/mcp-annotations-special-params) - 特殊参数类型指南
- [示例](/spring/spring-ai/api/mcp/mcp-annotations-examples) - 综合示例和用例

## 其他资源 {#additional-resources}

- [MCP 概述](/spring/spring-ai/api/mcp/mcp-overview)
- [MCP Client Boot Starter](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs)
- [MCP Server Boot Starter](/spring/spring-ai/api/mcp/mcp-server-boot-starter-docs)
- [Model Context Protocol 规范](https://modelcontextprotocol.github.io/specification/)
