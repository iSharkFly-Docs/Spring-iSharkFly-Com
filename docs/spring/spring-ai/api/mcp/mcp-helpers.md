# MCP 工具类

MCP 工具类为在 Spring AI 应用程序中集成 Model Context Protocol 提供基础支持。
这些工具类实现了 Spring AI 工具系统与 MCP 服务器之间的无缝通信，支持同步和异步操作。
它们通常用于编程式 MCP Client 和 Server 配置和交互。
对于更简化的配置，请考虑使用 Boot Starter。

## ToolCallback 工具类 {#toolcallback-utility}

### Tool Callback 适配器 {#tool-callback-adapter}

将 MCP 工具适配到 Spring AI 的工具接口，支持同步和异步执行。

::: code-group
```java [Sync]
McpSyncClient mcpClient = // 获取 MCP 客户端
Tool mcpTool = // 获取 MCP 工具定义
ToolCallback callback = new SyncMcpToolCallback(mcpClient, mcpTool);

// 通过 Spring AI 的接口使用工具
ToolDefinition definition = callback.getToolDefinition();
String result = callback.call("{\"param\": \"value\"}");
```

```java [Async]
McpAsyncClient mcpClient = // 获取 MCP 客户端
Tool mcpTool = // 获取 MCP 工具定义
ToolCallback callback = new AsyncMcpToolCallback(mcpClient, mcpTool);

// 通过 Spring AI 的接口使用工具
ToolDefinition definition = callback.getToolDefinition();
String result = callback.call("{\"param\": \"value\"}");
```
:::

### Tool Callback 提供程序 {#tool-callback-providers}

从 MCP 客户端发现并提供 MCP 工具。

**Sync**

```java
McpSyncClient mcpClient = // 获取 MCP 客户端
ToolCallbackProvider provider = new SyncMcpToolCallbackProvider(mcpClient);

// 获取所有可用工具
ToolCallback[] tools = provider.getToolCallbacks();
```

对于多个客户端：

```java
List<McpSyncClient> clients = // 获取客户端列表
List<ToolCallback> callbacks = SyncMcpToolCallbackProvider.syncToolCallbacks(clients);
```

用于动态选择客户端子集：

```java
@Autowired
private List<McpSyncClient> mcpSyncClients;

public ToolCallbackProvider buildProvider(Set<String> allowedServerNames) {
    // 按 server.name() 过滤。
    List<McpSyncClient> selected = mcpSyncClients.stream()
        .filter(c -> allowedServerNames.contains(c.getServerInfo().name()))
        .toList();

    return new SyncMcpToolCallbackProvider(selected);
}
```

**Async**

```java
McpAsyncClient mcpClient = // 获取 MCP 客户端
ToolCallbackProvider provider = new AsyncMcpToolCallbackProvider(mcpClient);

// 获取所有可用工具
ToolCallback[] tools = provider.getToolCallbacks();
```

对于多个客户端：

```java
List<McpAsyncClient> clients = // 获取客户端列表
Flux<ToolCallback> callbacks = AsyncMcpToolCallbackProvider.asyncToolCallbacks(clients);
```

## McpToolUtils {#mcptoolutils}

### ToolCallbacks 转换为 ToolSpecifications {#toolcallbacks-to-toolspecifications}

将 Spring AI 工具回调转换为 MCP 工具规范：

**Sync**

```java
List<ToolCallback> toolCallbacks = // 获取工具回调
List<SyncToolSpecifications> syncToolSpecs = McpToolUtils.toSyncToolSpecifications(toolCallbacks);
```

然后您可以使用 `McpServer.SyncSpecification` 注册工具规范：

```java
McpServer.SyncSpecification syncSpec = ...
syncSpec.tools(syncToolSpecs);
```

**Async**

```java
List<ToolCallback> toolCallbacks = // 获取工具回调
List<AsyncToolSpecification> asyncToolSpecifications = McpToolUtils.toAsyncToolSpecifications(toolCallbacks);
```

然后您可以使用 `McpServer.AsyncSpecification` 注册工具规范：

```java
McpServer.AsyncSpecification asyncSpec = ...
asyncSpec.tools(asyncToolSpecifications);
```

### MCP Clients 转换为 ToolCallbacks {#mcp-clients-to-toolcallbacks}

从 MCP 客户端获取工具回调：

::: code-group
```java [Sync]
List<McpSyncClient> syncClients = // 获取同步客户端
List<ToolCallback> syncCallbacks = McpToolUtils.getToolCallbacksFromSyncClients(syncClients);
```

```java [Async]
List<McpAsyncClient> asyncClients = // 获取异步客户端
List<ToolCallback> asyncCallbacks = McpToolUtils.getToolCallbacksFromAsyncClients(asyncClients);
```
:::

## 原生镜像支持 {#native-image-support}

`McpHints` 类为 MCP schema 类提供 GraalVM 原生镜像提示。
此类在构建原生镜像时自动注册所有必要的 MCP schema 类反射提示。
