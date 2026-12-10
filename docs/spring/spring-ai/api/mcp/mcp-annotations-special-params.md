# MCP 注解特殊参数

MCP 注解支持几种特殊参数类型，为注解方法提供额外的上下文和功能。
这些参数由框架自动注入，并从 JSON schema 生成中排除。

## 特殊参数类型 {#special-parameter-types}

### MetaProvider {#metaprovider}

`MetaProvider` 接口为工具、提示和资源声明中的 `_meta` 字段提供数据。

#### 概述 {#overview}

- 作为在 `@McpTool(metaProvider = ...)`、`@McpPrompt(metaProvider = ...)` 或 `@McpResource(metaProvider = ...)` 中引用的类实现
- 允许在启动时将静态或计算的元数据附加到工具/提示/资源规范
- 默认的 `DefaultMetaProvider` 返回空映射（不附加 `_meta`）

#### 自定义 MetaProvider {#custom-metaprovider}

```java
public class MyToolMetaProvider implements MetaProvider {

    @Override
    public Map<String, Object> getMeta() {
        return Map.of(
            "version", "1.0",
            "team", "platform",
            "experimental", false
        );
    }
}

@McpTool(name = "my-tool",
         description = "Tool with metadata",
         metaProvider = MyToolMetaProvider.class)
public String myTool(@McpToolParam(description = "Input") String input) {
    return "Processed: " + input;
}
```

相同的模式适用于 `@McpPrompt` 和 `@McpResource`。

### McpMeta {#mcpmeta}

`McpMeta` 类提供对 MCP 请求、通知和结果中元数据的访问。

#### 概述 {#overview-2}

- 当用作方法参数时自动注入
- 从参数计数限制和 JSON schema 生成中排除
- 通过 `get(String key)` 方法提供对元数据的便捷访问
- 如果请求中没有元数据，则注入空的 `McpMeta` 对象

#### 在工具中使用 {#usage-in-tools}

```java
@McpTool(name = "contextual-tool", description = "Tool with metadata access")
public String processWithContext(
        @McpToolParam(description = "Input data", required = true) String data,
        McpMeta meta) {

    // 从请求中访问元数据
    String userId = (String) meta.get("userId");
    String sessionId = (String) meta.get("sessionId");
    String userRole = (String) meta.get("userRole");

    // 使用元数据自定义行为
    if ("admin".equals(userRole)) {
        return processAsAdmin(data, userId);
    } else {
        return processAsUser(data, userId);
    }
}
```

#### 在资源中使用 {#usage-in-resources}

```java
@McpResource(uri = "secure-data://{id}", name = "Secure Data")
public ReadResourceResult getSecureData(String id, McpMeta meta) {

    String requestingUser = (String) meta.get("requestingUser");
    String accessLevel = (String) meta.get("accessLevel");

    // 使用元数据检查访问权限
    if (!"admin".equals(accessLevel)) {
        return ReadResourceResult.builder(List.of(
            TextResourceContents.builder("secure-data://" + id,
                "Access denied").mimeType("text/plain").build()
        )).build();
    }

    String data = loadSecureData(id);
    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("secure-data://" + id,
            data).mimeType("text/plain").build()
    )).build();
}
```

#### 在提示中使用 {#usage-in-prompts}

```java
@McpPrompt(name = "localized-prompt", description = "Localized prompt generation")
public GetPromptResult localizedPrompt(
        @McpArg(name = "topic", required = true) String topic,
        McpMeta meta) {

    String language = (String) meta.get("language");
    String region = (String) meta.get("region");

    // 根据元数据生成本地化内容
    String message = generateLocalizedMessage(topic, language, region);

    return GetPromptResult.builder(List.of(new PromptMessage(Role.ASSISTANT, TextContent.builder(message).build())))
        .description("Localized Prompt")
        .build();
}
```

### @McpProgressToken {#mcpprogresstoken}

`@McpProgressToken` 注解标记参数以接收 MCP 请求中的进度令牌。

#### 概述 {#overview-3}

- 参数类型应为 `String`
- 自动从请求中接收进度令牌值
- 从生成的 JSON schema 中排除
- 如果没有进度令牌，则注入 `null`
- 用于跟踪长时间运行的操作

#### 在工具中使用 {#usage-in-tools-2}

```java
@McpTool(name = "long-operation", description = "Long-running operation with progress")
public String performLongOperation(
        @McpProgressToken String progressToken,
        @McpToolParam(description = "Operation name", required = true) String operation,
        @McpToolParam(description = "Duration in seconds", required = true) int duration,
        McpSyncServerExchange exchange) {

    if (progressToken != null) {
        // 发送初始进度
        exchange.progressNotification(ProgressNotification.builder(progressToken, 0.0)
            .total(1.0).message("Starting " + operation).build());

        // 模拟带有进度更新的工作
        for (int i = 1; i <= duration; i++) {
            Thread.sleep(1000);
            double progress = (double) i / duration;

            exchange.progressNotification(ProgressNotification.builder(progressToken, progress)
                .total(1.0).message(String.format("Processing... %d%%", (int)(progress * 100))).build());
        }
    }

    return "Operation " + operation + " completed";
}
```

#### 在资源中使用 {#usage-in-resources-2}

```java
@McpResource(uri = "large-file://{path}", name = "Large File Resource")
public ReadResourceResult getLargeFile(
        @McpProgressToken String progressToken,
        String path,
        McpSyncServerExchange exchange) {

    File file = new File(path);
    long fileSize = file.length();

    if (progressToken != null) {
        // 跟踪文件读取进度
        exchange.progressNotification(ProgressNotification.builder(progressToken, 0.0)
            .total(fileSize).message("Reading file").build());
    }

    String content = readFileWithProgress(file, progressToken, exchange);

    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, fileSize)
            .total(fileSize).message("File read complete").build());
    }

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("large-file://" + path, content).mimeType("text/plain").build()
    )).build();
}
```

### McpSyncRequestContext / McpAsyncRequestContext {#mcpsyncrequestcontext-mcpasyncrequestcontext}

请求上下文对象提供对 MCP 请求信息和服务器端操作的统一访问。

#### 概述 {#overview-4}

- 为有状态和无状态操作提供统一接口
- 当用作参数时自动注入
- 从 JSON schema 生成中排除
- 启用日志、进度通知、采样、引出和 roots 访问等高级功能
- 适用于有状态（服务器交换）和无状态（传输上下文）模式

::: info 注意
现代服务器（`spring.ai.mcp.server.protocol=MODERN`）没有可回调的会话，因此会跳过声明 `McpSyncRequestContext`、`McpAsyncRequestContext` 或服务器交换的方法，并显示警告。
在那里声明 `McpModernRequestContext`，以及用于进度的 SDK 通知器，请参阅 [Request Context](/spring/spring-ai/api/mcp/mcp-modern-server-boot-starter-docs#_request_context)。
:::

#### 上下文获取器 {#context-getters}

`McpSyncRequestContext` 和 `McpAsyncRequestContext` 都公开以下只读上下文：

| 方法 | 描述 |
| --- | --- |
| `request()` | 原始 MCP 请求（例如 `CallToolRequest`、`ReadResourceRequest`）。使用 `request().progressToken()` 访问进度令牌。 |
| `exchange()` | 底层服务器交换（`McpSyncServerExchange` / `McpAsyncServerExchange`）。仅在有状态模式下可用；无状态模式下为 `null`。 |
| `sessionId()` | 当前会话标识符。 |
| `clientInfo()` | 客户端实现信息（`Implementation`）。 |
| `clientCapabilities()` | 客户端声明的功能。 |
| `requestMeta()` | 请求 `_meta` 字段中的元数据映射。当已使用上下文对象时，优先于注入 `McpMeta`。 |
| `transportContext()` | 传输级上下文（`McpTransportContext`）。 |

#### McpSyncRequestContext 功能 {#mcpsyncrequestcontext-features}

```java
public record UserInfo(String name, String email, int age) {}

@McpTool(name = "advanced-tool", description = "Tool with full server capabilities")
public String advancedTool(
        McpSyncRequestContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // 发送日志通知
    context.info("Processing: " + input);

    // Ping 客户端
    context.ping();

    // 发送进度更新
    context.progress(50); // 50% 完成

    // 使用前检查是否支持引出
    if (context.elicitEnabled()) {
        // 请求用户提供额外信息
        StructuredElicitResult<UserInfo> elicitResult = context.elicit(
            e -> e.message("Need additional information"),
            UserInfo.class
        );

        if (elicitResult.action() == ElicitResult.Action.ACCEPT) {
            UserInfo userInfo = elicitResult.structuredContent();
            // 使用用户信息
        }
    }

    // 使用前检查是否支持采样
    if (context.sampleEnabled()) {
        // 请求 LLM 采样
        CreateMessageResult samplingResult = context.sample(
            s -> s.message("Process: " + input)
                .modelPreferences(pref -> pref.modelHints("gpt-4"))
        );
    }

    // 访问客户端根目录（仅在有状态模式下可用）
    if (context.rootsEnabled()) {
        ListRootsResult roots = context.roots();
        roots.roots().forEach(root -> context.info("Client root: " + root.uri()));
    }

    return "Processed with advanced features";
}
```

#### McpAsyncRequestContext 功能 {#mcpasyncrequestcontext-features}

```java
public record UserInfo(String name, String email, int age) {}

@McpTool(name = "async-advanced-tool", description = "Async tool with server capabilities")
public Mono<String> asyncAdvancedTool(
        McpAsyncRequestContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    return context.info("Async processing: " + input)
        .then(context.progress(25))
        .then(context.ping())
        .flatMap(v -> {
            // 如果支持则执行引出
            if (context.elicitEnabled()) {
                return context.elicitation(UserInfo.class)
                    .map(userInfo -> "Processing for user: " + userInfo.name());
            }
            return Mono.just("Processing...");
        })
        .flatMap(msg -> {
            // 如果支持则执行采样
            if (context.sampleEnabled()) {
                return context.sampling("Process: " + input)
                    .map(result -> "Completed: " + result);
            }
            return Mono.just("Completed: " + msg);
        });
}
```

### McpTransportContext {#mcptransportcontext}

用于无状态操作的轻量级上下文。

#### 概述 {#overview-5}

- 提供无需完整服务器交换的最小上下文
- 用于无状态实现
- 当用作参数时自动注入
- 从 JSON schema 生成中排除

#### 使用示例 {#usage-example}

```java
@McpTool(name = "stateless-tool", description = "Stateless tool with context")
public String statelessTool(
        McpTransportContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // 有限的上下文访问
    // 对传输级操作有用

    return "Processed in stateless mode: " + input;
}

@McpResource(uri = "stateless://{id}", name = "Stateless Resource")
public ReadResourceResult statelessResource(
        McpTransportContext context,
        String id) {

    // 如需要访问传输上下文
    String data = loadData(id);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("stateless://" + id, data).mimeType("text/plain").build()
    )).build();
}
```

### CallToolRequest {#calltoolrequest}

需要访问具有动态 schema 的完整请求的工具的特殊参数。

#### 概述 {#overview-6}

- 提供对完整工具请求的访问
- 启用运行时动态 schema 处理
- 自动注入并从 schema 生成中排除
- 对适应不同输入 schema 的灵活工具有用

#### 使用示例 {#usage-examples}

```java
@McpTool(name = "dynamic-tool", description = "Tool with dynamic schema support")
public CallToolResult processDynamicSchema(CallToolRequest request) {
    Map<String, Object> args = request.arguments();

    // 基于运行时提供的任何 schema 进行处理
    StringBuilder result = new StringBuilder("Processed:\n");

    for (Map.Entry<String, Object> entry : args.entrySet()) {
        result.append("  ").append(entry.getKey())
              .append(": ").append(entry.getValue()).append("\n");
    }

    return CallToolResult.builder()
        .addTextContent(result.toString())
        .build();
}
```

#### 混合参数 {#mixed-parameters}

```java
@McpTool(name = "hybrid-tool", description = "Tool with typed and dynamic parameters")
public String processHybrid(
        @McpToolParam(description = "Operation", required = true) String operation,
        @McpToolParam(description = "Priority", required = false) Integer priority,
        CallToolRequest request) {

    // 对已知字段使用类型化参数
    String result = "Operation: " + operation;
    if (priority != null) {
        result += " (Priority: " + priority + ")";
    }

    // 访问额外的动态参数
    Map<String, Object> allArgs = request.arguments();

    // 移除已知参数以获取仅额外参数
    Map<String, Object> additionalArgs = new HashMap<>(allArgs);
    additionalArgs.remove("operation");
    additionalArgs.remove("priority");

    if (!additionalArgs.isEmpty()) {
        result += " with " + additionalArgs.size() + " additional parameters";
    }

    return result;
}
```

#### 带进度令牌 {#with-progress-token}

```java
@McpTool(name = "flexible-with-progress", description = "Flexible tool with progress")
public CallToolResult flexibleWithProgress(
        @McpProgressToken String progressToken,
        CallToolRequest request,
        McpSyncServerExchange exchange) {

    Map<String, Object> args = request.arguments();

    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, 0.0)
            .total(1.0).message("Processing dynamic request").build());
    }

    // 处理动态参数
    String result = processDynamicArgs(args);

    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, 1.0)
            .total(1.0).message("Complete").build());
    }

    return CallToolResult.builder()
        .addTextContent(result)
        .build();
}
```

### ToolContext {#toolcontext}

客户端的 `@McpElicitation` 和 `@McpProgress` 方法可以将其服务的工具调用的 `ToolContext` 作为附加参数。
它保存应用程序随聊天请求传递的条目，例如 `chatClient.prompt(...).toolContext(Map.of("user", userName))`，因此处理程序知道请求属于哪个调用者。
示例使用 `io.modelcontextprotocol.modern.McpSchema` 的现代 schema 类型；处理程序也可以使用 `io.modelcontextprotocol.spec.McpSchema` 的遗留类型：

```java
@McpElicitation(clients = "tickets")
public ElicitResult confirm(ElicitFormRequest request, ToolContext toolContext) {
    String user = (String) toolContext.getContext().get("user");
    boolean confirmed = askUser(user, request.message());
    return confirmed ? ElicitResult.accept(Map.of("confirmed", true)) : ElicitResult.decline();
}
```

`ToolContext` 为使用 MCP 2026-07-28（"现代"）协议修订版的连接设置，适用于两种客户端类型。
对于遗留连接，其引出请求和进度通知不与工具调用绑定，以及对于应用程序直接使用的现代客户端，它为 `null`。
请参阅 [Elicitation and Progress Handlers](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs#_elicitation_and_progress_handlers)。

## 参数注入规则 {#parameter-injection-rules}

### 自动注入 {#automatic-injection}

以下参数由框架自动注入：

1. `McpMeta` - 请求 `_meta` 字段中的元数据
2. `@McpProgressToken String` - 进度令牌（如果可用）
3. `McpSyncRequestContext` / `McpAsyncRequestContext` - 统一请求上下文（推荐）
4. `McpSyncServerExchange` / `McpAsyncServerExchange` - 低级服务器交换上下文（仅有状态）
5. `McpTransportContext` - 用于无状态操作的传输上下文
6. `CallToolRequest` - 用于动态 schema 的完整工具请求（仅工具）
7. `ToolContext` - 工具调用的工具上下文（仅客户端 `@McpElicitation` 和 `@McpProgress` 方法）

现代服务器注入其自己的类型而不是 3 和 4：`McpModernRequestContext`、SDK `McpRequestContext`、`McpSyncNotifier` 或 `McpAsyncNotifier`，以及现代 `CallToolRequest`、`ReadResourceRequest` 或 `GetPromptRequest`。
请参阅 [Tools](/spring/spring-ai/api/mcp/mcp-modern-server-boot-starter-docs#_tools_resources_prompts_and_completions)。

### Schema 生成 {#schema-generation}

特殊参数从 JSON schema 生成中排除：

- 它们不出现在工具的输入 schema 中
- 它们不计入参数限制
- 它们对 MCP 客户端不可见

### Null 处理 {#null-handling}

- `McpMeta` - 永不为 null，如果没有元数据则为空对象
- `@McpProgressToken` - 如果没有提供令牌则可以为 null
- 服务器交换 - 正确配置时永不为 null
- `CallToolRequest` - 对于工具方法永不为 null

## 最佳实践 {#best-practices}

### 使用 McpMeta 获取上下文 {#use-mcpmeta-for-context}

```java
@McpTool(name = "context-aware", description = "Context-aware tool")
public String contextAware(
        @McpToolParam(description = "Data", required = true) String data,
        McpMeta meta) {

    // 始终检查元数据中的 null 值
    String userId = (String) meta.get("userId");
    if (userId == null) {
        userId = "anonymous";
    }

    return processForUser(data, userId);
}
```

### 进度令牌 Null 检查 {#progress-token-null-checks}

```java
@McpTool(name = "safe-progress", description = "Safe progress handling")
public String safeProgress(
        @McpProgressToken String progressToken,
        @McpToolParam(description = "Task", required = true) String task,
        McpSyncServerExchange exchange) {

    // 始终检查进度令牌是否可用
    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, 0.0)
            .total(1.0).message("Starting").build());
    }

    // 执行工作...

    if (progressToken != null) {
        exchange.progressNotification(ProgressNotification.builder(progressToken, 1.0)
            .total(1.0).message("Complete").build());
    }

    return "Task completed";
}
```

### 选择正确的上下文 {#choose-the-right-context}

- 使用 `McpSyncRequestContext` / `McpAsyncRequestContext` 统一访问请求上下文，支持有状态和无状态操作，并提供便捷的辅助方法
- 当只需要传输级上下文时，对简单的无状态操作使用 `McpTransportContext`
- 对于最简单的情况完全省略上下文参数

### 功能检查 {#capability-checking}

在使用客户端功能之前始终检查功能支持：

```java
@McpTool(name = "capability-aware", description = "Tool that checks capabilities")
public String capabilityAware(
        McpSyncRequestContext context,
        @McpToolParam(description = "Data", required = true) String data) {

    // 使用前检查是否支持引出
    if (context.elicitEnabled()) {
        // 可以安全使用引出
        var result = context.elicit(UserInfo.class);
        // 处理结果...
    }

    // 使用前检查是否支持采样
    if (context.sampleEnabled()) {
        // 可以安全使用采样
        var samplingResult = context.sample("Process: " + data);
        // 处理结果...
    }

    // 注意：无状态服务器不支持双向操作
    // （roots、elicitation、sampling）这些检查将返回 false

    return "Processed with capability awareness";
}
```

## 其他资源 {#additional-resources}

- [MCP 注解概述](/spring/spring-ai/api/mcp/mcp-annotations-overview)
- [Server 注解](/spring/spring-ai/api/mcp/mcp-annotations-server)
- [Client 注解](/spring/spring-ai/api/mcp/mcp-annotations-client)
- [示例](/spring/spring-ai/api/mcp/mcp-annotations-examples)
