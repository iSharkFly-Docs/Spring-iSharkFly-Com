# MCP Server 注解

MCP Server 注解提供了一种声明式的方式来使用 Java 注解实现 MCP 服务器功能。
这些注解简化了工具、资源、提示和完成处理程序的创建。

## Server 注解 {#server-annotations}

### @McpTool {#mcptool}

`@McpTool` 注解将方法标记为具有自动 JSON schema 生成的 MCP 工具实现。

#### 基本用法 {#basic-usage}

```java
@Component
public class CalculatorTools {

    @McpTool(name = "add", description = "Add two numbers together")
    public int add(
            @McpToolParam(description = "First number", required = true) int a,
            @McpToolParam(description = "Second number", required = true) int b) {
        return a + b;
    }
}
```

#### 注解属性 {#annotation-attributes}

`@McpTool` 注解支持以下属性：

| 属性 | 默认值 | 描述 |
| --- | --- | --- |
| `name` | 方法名 | 工具标识符。如未提供，默认为方法名。 |
| `description` | 方法名 | 工具的人类可读描述。 |
| `title` | `""` | 用于 UI 和最终用户上下文 - 优化为人类可读。如未提供，则使用 `name` 显示。（优先级：`annotations.title` > `title` > `name`） |
| `generateOutputSchema` | `false` | 如为 `true`，自动为非原始返回类型生成 JSON 输出 schema。 |
| `annotations` | `@McpAnnotations` | 客户端的附加提示（见下方工具注解）。 |
| `metaProvider` | `DefaultMetaProvider.class` | 实现 `MetaProvider` 的类，为工具声明中的 `_meta` 字段提供数据。 |
| `icons` | `{}` | 可选的 `@McpIcon` 条目（`src`、`mimeType`、`sizes`、`theme`），发布在工具定义中。 |
| `requiredCapabilities` | `{}` | 工具无法工作所需的 `McpClientCapability` 值（`ELICITATION_FORM`、`ELICITATION_URL`、`SAMPLING`、`ROOTS`）。现代服务器在方法运行前用 `-32021` 拒绝未声明它们的请求；遗留服务器忽略该属性并显示警告。 |

#### 工具注解（提示） {#tool-annotations-hints}

```java
@McpTool(name = "calculate-area",
         description = "Calculate the area of a rectangle",
         title = "Rectangle Area Calculator",
         generateOutputSchema = true,
         annotations = @McpTool.McpAnnotations(
             title = "Rectangle Area Calculator",
             readOnlyHint = true,
             destructiveHint = false,
             idempotentHint = true
         ))
public AreaResult calculateRectangleArea(
        @McpToolParam(description = "Width", required = true) double width,
        @McpToolParam(description = "Height", required = true) double height) {

    return new AreaResult(width * height, "square units");
}
```

`McpAnnotations` 嵌套注解提供客户端提示：

| 提示 | 默认值 | 描述 |
| --- | --- | --- |
| `title` | `""` | 工具的人类可读标题。 |
| `readOnlyHint` | `false` | 如为 `true`，工具不修改其环境。 |
| `destructiveHint` | `true` | 如为 `true`，工具可能执行破坏性更新（仅当 `readOnlyHint == false` 时有意义）。 |
| `idempotentHint` | `false` | 如为 `true`，使用相同参数调用没有额外效果（仅当 `readOnlyHint == false` 时有意义）。 |
| `openWorldHint` | `true` | 如为 `true`，工具可能与外部实体交互（例如网络搜索）。如为 `false`，域是封闭的。 |

#### 使用请求上下文 {#with-request-context}

工具可以访问请求上下文进行高级操作：

```java
@McpTool(name = "process-data", description = "Process data with request context")
public String processData(
        McpSyncRequestContext context,
        @McpToolParam(description = "Data to process", required = true) String data) {

    // 发送日志通知
    context.info("Processing data: " + data);

    // 发送进度通知（使用便捷方法）
    context.progress(p -> p.progress(0.5).total(1.0).message("Processing..."));

    // Ping 客户端
    context.ping();

    return "Processed: " + data.toUpperCase();
}
```

#### 动态 Schema 支持 {#dynamic-schema-support}

工具可以接受 `CallToolRequest` 进行运行时 schema 处理：

```java
@McpTool(name = "flexible-tool", description = "Process dynamic schema")
public CallToolResult processDynamic(CallToolRequest request) {
    Map<String, Object> args = request.arguments();

    // 基于运行时 schema 处理
    String result = "Processed " + args.size() + " arguments dynamically";

    return CallToolResult.builder()
        .addTextContent(result)
        .build();
}
```

#### 进度跟踪 {#progress-tracking}

工具可以接收进度令牌以跟踪长时间运行的操作：

```java
@McpTool(name = "long-task", description = "Long-running task with progress")
public String performLongTask(
        McpSyncRequestContext context,
        @McpToolParam(description = "Task name", required = true) String taskName) {

    // 从上下文访问进度令牌
    String progressToken = context.request().progressToken();

    if (progressToken != null) {
        context.progress(p -> p.progress(0.0).total(1.0).message("Starting task"));

        // 执行工作...

        context.progress(p -> p.progress(1.0).total(1.0).message("Task completed"));
    }

    return "Task " + taskName + " completed";
}
```

#### 异常处理 {#exception-handling}

`@McpTool` 方法抛出的异常遵循与常规 [Spring AI `@Tool` 方法](/spring/spring-ai/api/tools#exception-handling)相同的契约。

- `RuntimeException` 被转换为错误 `CallToolResult` 并传达给模型，模型可以推理或重试。
- 声明的检查异常或 `Error` 会向上冒泡并使工具调用失败，因此不会传达给模型。

换句话说，如果您不希望失败传达给模型，请在工具方法签名中声明检查异常并抛出它。

```java
@McpTool(name = "read-file", description = "Read a file from disk")
public String readFile(@McpToolParam(description = "Path", required = true) String path) throws IOException {
    // IOException 向上冒泡并使工具调用失败，而不是作为错误结果发送回模型。
    return Files.readString(Path.of(path));
}
```

相反，`RuntimeException` 作为错误结果报告给模型，以便它可以恢复。

```java
@McpTool(name = "divide", description = "Divide two numbers")
public double divide(int a, int b) {
    if (b == 0) {
        // 作为错误结果传达给模型。
        throw new IllegalArgumentException("Cannot divide by zero");
    }
    return (double) a / b;
}
```

::: info 注意
协议级 `McpError` 异常（例如用于 URL 引出和其他 MCP 协议流程的异常）始终传播到 MCP 协议层，而不是被转换为错误 `CallToolResult`。
无论 `McpError` 是直接抛出还是通过响应式返回类型（`Mono` 或 `Flux`）发出，都适用此规则。
:::

### @McpResource {#mcpresource}

`@McpResource` 注解通过 URI 模板提供对资源的访问。

#### 注解属性 {#annotation-attributes-2}

| 属性 | 默认值 | 描述 |
| --- | --- | --- |
| `uri` | `""` | 资源的 URI（或 URI 模板）。使用 `{varName}` 作为模板变量。 |
| `name` | `""` | 程序标识符。当 `title` 不存在时也用作显示名称。 |
| `title` | `""` | 可选的人类可读显示名称。 |
| `description` | `""` | 资源表示内容的描述。 |
| `mimeType` | `"text/plain"` | 资源内容的 MIME 类型。 |
| `metaProvider` | `DefaultMetaProvider.class` | 实现 `MetaProvider` 的类，为 `_meta` 字段提供数据。 |
| `annotations` | `@McpAnnotations(...)` | 用于受众、优先级和最后修改元数据的客户端注解。 |
| `ttlMs` | `0` | 客户端可以缓存读取结果的时间（毫秒）。仅由现代（`protocol=MODERN`）服务器传输；否则忽略并显示警告。 |
| `cacheScope` | `CacheScope.PRIVATE` | 缓存的读取结果是否可以在授权上下文之间共享（`PUBLIC`）或不共享（`PRIVATE`）。仅由现代服务器传输。 |
| `icons` | `{}` | 发布在资源定义中的可选 `@McpIcon` 条目。 |
| `size` | `-1` | 已知时资源内容的大小（字节）；`-1` 表示未设置。 |
| `requiredCapabilities` | `{}` | 资源无法工作所需的 `McpClientCapability` 值（`ELICITATION_FORM`、`ELICITATION_URL`、`SAMPLING`、`ROOTS`）。现代服务器在方法运行前用 `-32021` 拒绝未声明它们的请求；遗留服务器忽略该属性并显示警告。 |

资源的嵌套 `McpAnnotations` 支持：

| 属性 | 默认值 | 描述 |
| --- | --- | --- |
| `audience` | `{Role.USER}` | 描述预期消费者（`Role.USER`、`Role.ASSISTANT` 或两者）。 |
| `priority` | `0.5` | 重要性从 `0.0`（最低）到 `1.0`（最高）。值为 `1.0` 表示实际上是必需的。 |
| `lastModified` | `""` | 资源最后修改的 ISO 8601 日期时间。 |

#### 基本用法 {#basic-usage-2}

```java
@Component
public class ResourceProvider {

    @McpResource(
        uri = "config://{key}",
        name = "Configuration",
        title = "App Configuration",
        description = "Provides configuration data")
    public String getConfig(String key) {
        return configData.get(key);
    }
}
```

#### 使用 ReadResourceResult {#with-readresourceresult}

```java
@McpResource(
    uri = "user-profile://{username}",
    name = "User Profile",
    description = "Provides user profile information")
public ReadResourceResult getUserProfile(String username) {
    String profileData = loadUserProfile(username);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder(
            "user-profile://" + username,
            profileData).mimeType("application/json").build()
    )).build();
}
```

#### 使用请求上下文 {#with-request-context-2}

```java
@McpResource(
    uri = "data://{id}",
    name = "Data Resource",
    description = "Resource with request context")
public ReadResourceResult getData(
        McpSyncRequestContext context,
        String id) {

    // 使用便捷方法发送日志通知
    context.info("Accessing resource: " + id);

    // Ping 客户端
    context.ping();

    String data = fetchData(id);

    return ReadResourceResult.builder(List.of(
        TextResourceContents.builder("data://" + id, data).mimeType("text/plain").build()
    )).build();
}
```

### @McpPrompt {#mcpprompt}

`@McpPrompt` 注解为 AI 交互生成提示消息。

#### 注解属性 {#annotation-attributes-3}

| 属性 | 默认值 | 描述 |
| --- | --- | --- |
| `name` | `""` | 提示的唯一标识符。 |
| `title` | `""` | 可选的人类可读显示名称。 |
| `description` | `""` | 可选的人类可读描述。 |
| `metaProvider` | `DefaultMetaProvider.class` | 实现 `MetaProvider` 的类，为 `_meta` 字段提供数据。 |
| `icons` | `{}` | 发布在提示定义中的可选 `@McpIcon` 条目。 |
| `requiredCapabilities` | `{}` | 提示无法工作所需的 `McpClientCapability` 值（`ELICITATION_FORM`、`ELICITATION_URL`、`SAMPLING`、`ROOTS`）。现代服务器在方法运行前用 `-32021` 拒绝未声明它们的请求；遗留服务器忽略该属性并显示警告。 |

`@McpArg` 接受 `name`、`description`、`required`，以及从 2.1.0 开始的 `title`（参数的显示名称）。
`@McpToolParam` 接受 `description`、`required`，以及从 2.1.0 开始的 `header`：当为 `true` 时，参数的 schema 携带 `x-mcp-header: <name>`，因此 Streamable HTTP 客户端也将其作为 `Mcp-Param-<name>` 头发送，现代传输将其传递给 SDK：省略头或头与参数不一致的调用将被 `-32020` 拒绝，因此该工具的头是强制性的（schema 类型为 `string`、`integer` 或 `boolean` 的参数，包括枚举；其他类型在启动时被拒绝）。
该关键字由 2026-07-28 修订版定义，但 schema 生成器是共享的，因此遗留和无状态服务器也会发布它。
早期修订版的客户端会忽略未知关键字，类型限制在每种服务器类型上都在启动时应用。

#### 基本用法 {#basic-usage-3}

```java
@Component
public class PromptProvider {

    @McpPrompt(
        name = "greeting",
        description = "Generate a greeting message")
    public GetPromptResult greeting(
            @McpArg(name = "name", description = "User's name", required = true)
            String name) {

        String message = "Hello, " + name + "! How can I help you today?";

        return GetPromptResult.builder(List.of(new PromptMessage(Role.ASSISTANT, TextContent.builder(message).build())))
            .description("Greeting")
            .build();
    }
}
```

#### 使用可选参数 {#with-optional-arguments}

```java
@McpPrompt(
    name = "personalized-message",
    description = "Generate a personalized message")
public GetPromptResult personalizedMessage(
        @McpArg(name = "name", required = true) String name,
        @McpArg(name = "age", required = false) Integer age,
        @McpArg(name = "interests", required = false) String interests) {

    StringBuilder message = new StringBuilder();
    message.append("Hello, ").append(name).append("!\n\n");

    if (age != null) {
        message.append("At ").append(age).append(" years old, ");
        // 添加年龄特定内容
    }

    if (interests != null && !interests.isEmpty()) {
        message.append("Your interest in ").append(interests);
        // 添加兴趣特定内容
    }

    return GetPromptResult.builder(List.of(new PromptMessage(Role.ASSISTANT, TextContent.builder(message.toString()).build())))
        .description("Personalized Message")
        .build();
}
```

### @McpComplete {#mcpcomplete}

`@McpComplete` 注解为提示和资源 URI 模板提供自动完成功能。

使用 `prompt` 或 `uri` 属性之一 — 不能同时使用：

- `prompt` — 完成命名提示的参数
- `uri` — 完成命名资源 URI 的 URI 模板表达式

::: info 注意
在现代服务器（`spring.ai.mcp.server.protocol=MODERN`）上，完成属于其提示或模板。
命名的提示必须是 `@McpPrompt` 方法，URI 必须是 `@McpResource` URI 模板，否则应用程序启动失败，并且服务器仅完成提示或模板声明的参数。
如果提示或模板方法被跳过（例如由于不支持的返回类型），其完成也会被跳过并显示警告。
请参阅 [Completions](/spring/spring-ai/api/mcp/mcp-modern-server-boot-starter-docs#_completions)。
:::

#### 提示参数完成 {#prompt-argument-completion}

```java
@Component
public class CompletionProvider {

    @McpComplete(prompt = "city-search")
    public List<String> completeCityName(String prefix) {
        return cities.stream()
            .filter(city -> city.toLowerCase().startsWith(prefix.toLowerCase()))
            .limit(10)
            .toList();
    }
}
```

#### 资源 URI 完成 {#resource-uri-completion}

```java
@McpComplete(uri = "config://{key}")
public List<String> completeConfigKey(String prefix) {
    return configKeys.stream()
        .filter(key -> key.startsWith(prefix))
        .limit(10)
        .toList();
}
```

#### 使用 CompleteRequest.CompleteArgument {#with-completerequest-completeargument}

```java
@McpComplete(prompt = "travel-planner")
public List<String> completeTravelDestination(CompleteRequest.CompleteArgument argument) {
    String prefix = argument.value().toLowerCase();
    String argumentName = argument.name();

    // 基于参数名称的不同完成
    if ("city".equals(argumentName)) {
        return completeCities(prefix);
    } else if ("country".equals(argumentName)) {
        return completeCountries(prefix);
    }

    return List.of();
}
```

#### 使用 CompleteResult {#with-completeresult}

```java
@McpComplete(prompt = "code-completion")
public CompleteResult completeCode(String prefix) {
    List<String> completions = generateCodeCompletions(prefix);

    return new CompleteResult(
        new CompleteResult.CompleteCompletion(
            completions,
            completions.size(),  // total
            hasMoreCompletions   // hasMore 标志
        )
    );
}
```

## 无状态与有状态实现 {#stateless-vs-stateful-implementations}

### 统一请求上下文（推荐） {#unified-request-context-recommended}

使用 `McpSyncRequestContext` 或 `McpAsyncRequestContext` 获得适用于有状态和无状态操作的统一接口：

```java
public record UserInfo(String name, String email, int age) {}

@McpTool(name = "unified-tool", description = "Tool with unified request context")
public String unifiedTool(
        McpSyncRequestContext context,
        @McpToolParam(description = "Input", required = true) String input) {

    // 访问请求和元数据
    String progressToken = context.request().progressToken();

    // 使用便捷方法记录日志
    context.info("Processing: " + input);

    // 进度通知（注意客户端应在其请求中设置进度令牌才能接收进度更新）
    context.progress(50); // 简单百分比

    // Ping 客户端
    context.ping();

    // 使用前检查功能
    if (context.elicitEnabled()) {
        // 请求用户输入（仅在有状态模式下）
        StructuredElicitResult<UserInfo> elicitResult = context.elicit(UserInfo.class);
        if (elicitResult.action() == ElicitResult.Action.ACCEPT) {
            // 使用引出的数据
        }
    }

    if (context.sampleEnabled()) {
        // 请求 LLM 采样（仅在有状态模式下）
        CreateMessageResult samplingResult = context.sample("Generate response");
        // 使用采样结果
    }

    // 访问根目录（仅在有状态模式下）
    if (context.rootsEnabled()) {
        ListRootsResult roots = context.roots();
        roots.roots().forEach(root -> context.info("Root: " + root.uri()));
    }

    return "Processed with unified context";
}
```

### 简单操作（无上下文） {#simple-operations-no-context}

对于简单操作，您可以完全省略上下文参数：

```java
@McpTool(name = "simple-add", description = "Simple addition")
public int simpleAdd(
        @McpToolParam(description = "First number", required = true) int a,
        @McpToolParam(description = "Second number", required = true) int b) {
    return a + b;
}
```

### 轻量级无状态（使用 McpTransportContext） {#lightweight-stateless-with-mcptransportcontext}

对于需要最小传输上下文的无状态操作：

```java
@McpTool(name = "stateless-tool", description = "Stateless with transport context")
public String statelessTool(
        McpTransportContext context,
        @McpToolParam(description = "Input", required = true) String input) {
    // 仅访问传输级上下文
    // 无双向操作（roots、elicitation、sampling）
    return "Processed: " + input;
}
```

::: warning 警告
**无状态服务器不支持双向操作：**
:::

因此，在无状态模式下使用 `McpSyncRequestContext` 或 `McpAsyncRequestContext` 的方法会被忽略。

## 按服务器类型过滤方法 {#method-filtering-by-server-type}

MCP 注解框架根据服务器类型和方法特征自动过滤注解方法。这确保只有适当的方法被注册到每个服务器配置。
为每个被过滤的方法记录警告以帮助调试。

### 同步与异步过滤 {#synchronous-vs-asynchronous-filtering}

#### 同步服务器 {#synchronous-servers}

同步服务器（使用 `spring.ai.mcp.server.type=SYNC` 配置）使用同步提供程序：

- **接受**具有非响应式返回类型的方法：

  - 原始类型（`int`、`double`、`boolean`）
  - 对象类型（`String`、`Integer`、自定义 POJO）
  - MCP 类型（`CallToolResult`、`ReadResourceResult`、`GetPromptResult`、`CompleteResult`）
  - 集合（`List<String>`、`Map<String, Object>`）

- **过滤掉**具有响应式返回类型的方法：

  - `Mono<T>`
  - `Flux<T>`
  - `Publisher<T>`

```java
@Component
public class SyncTools {

    @McpTool(name = "sync-tool", description = "Synchronous tool")
    public String syncTool(String input) {
        // 此方法将在同步服务器上注册
        return "Processed: " + input;
    }

    @McpTool(name = "async-tool", description = "Async tool")
    public Mono<String> asyncTool(String input) {
        // 此方法将在同步服务器上被过滤掉
        // 将记录警告
        return Mono.just("Processed: " + input);
    }
}
```

::: info 注意
在现代服务器（`spring.ai.mcp.server.protocol=MODERN`）上，同步提供程序还会过滤掉返回 `CompletableFuture` 或 `CompletionStage` 的方法，因为它们无法等待这些方法。
:::

#### 异步服务器 {#asynchronous-servers}

异步服务器（使用 `spring.ai.mcp.server.type=ASYNC` 配置）使用异步提供程序：

- **接受**具有响应式返回类型的方法：

  - `Mono<T>`（用于单个结果）
  - `Flux<T>`（用于流式结果）
  - `Publisher<T>`（通用响应式类型）

- **过滤掉**具有非响应式返回类型的方法：

  - 原始类型
  - 对象类型
  - 集合
  - MCP 结果类型

```java
@Component
public class AsyncTools {

    @McpTool(name = "async-tool", description = "Async tool")
    public Mono<String> asyncTool(String input) {
        // 此方法将在异步服务器上注册
        return Mono.just("Processed: " + input);
    }

    @McpTool(name = "sync-tool", description = "Sync tool")
    public String syncTool(String input) {
        // 此方法将在异步服务器上被过滤掉
        // 将记录警告
        return "Processed: " + input;
    }
}
```

::: info 注意
现代服务器（`spring.ai.mcp.server.protocol=MODERN`）使用 `type=ASYNC` 是例外：它也服务非响应式方法，其流参数是 SDK `McpAsyncNotifier`。
声明返回 `Flux` 的方法会在启动时使应用程序失败，因为 MCP 请求只有一个结果；改为返回结果的 `Mono`，例如 `Mono<List<String>>`。
非响应式方法在 Reactor 的 `boundedElastic` 调度器上运行，或者当传输阻塞地服务请求时在调用线程上运行，如 WebMVC 传输所做的那样。
声明另一个编程模型的通知器的方法会被跳过并显示警告。
请参阅 [MCP 2026-07-28（"现代"）服务器](/spring/spring-ai/api/mcp/mcp-modern-server-boot-starter-docs#mcp-modern-server-boot-starter)。
:::

### 有状态与无状态过滤 {#stateful-vs-stateless-filtering}

#### 有状态服务器 {#stateful-servers}

有状态服务器支持双向通信并接受具有以下内容的方法：

- **双向上下文参数**：

  - `McpSyncRequestContext`（用于同步操作）
  - `McpAsyncRequestContext`（用于异步操作）
  - `McpSyncServerExchange`（遗留，用于同步操作）
  - `McpAsyncServerExchange`（遗留，用于异步操作）

- 支持双向操作：

  - `roots()` - 访问根目录
  - `elicit()` - 请求用户输入
  - `sample()` - 请求 LLM 采样

```java
@Component
public class StatefulTools {

    @McpTool(name = "interactive-tool", description = "Tool with bidirectional operations")
    public String interactiveTool(
            McpSyncRequestContext context,
            @McpToolParam(description = "Input", required = true) String input) {

        // 此方法将在有状态服务器上注册
        // 可以使用 elicitation、sampling、roots
        if (context.sampleEnabled()) {
            var samplingResult = context.sample("Generate response");
            // 处理采样结果...
        }

        return "Processed with context";
    }
}
```

#### 无状态服务器 {#stateless-servers}

无状态服务器针对简单的请求-响应模式进行了优化：

- **过滤掉**具有双向上下文参数的方法：

  - 具有 `McpSyncRequestContext` 的方法被跳过
  - 具有 `McpAsyncRequestContext` 的方法被跳过
  - 具有 `McpSyncServerExchange` 的方法被跳过
  - 具有 `McpAsyncServerExchange` 的方法被跳过
  - 为每个被过滤的方法记录警告

- **接受**具有以下内容的方法：

  - `McpTransportContext`（轻量级无状态上下文）
  - 完全没有上下文参数
  - 仅常规 `@McpToolParam` 参数

- **不**支持双向操作：

  - `roots()` - 不可用
  - `elicit()` - 不可用
  - `sample()` - 不可用

```java
@Component
public class StatelessTools {

    @McpTool(name = "simple-tool", description = "Simple stateless tool")
    public String simpleTool(@McpToolParam(description = "Input") String input) {
        // 此方法将在无状态服务器上注册
        return "Processed: " + input;
    }

    @McpTool(name = "context-tool", description = "Tool with transport context")
    public String contextTool(
            McpTransportContext context,
            @McpToolParam(description = "Input") String input) {
        // 此方法将在无状态服务器上注册
        return "Processed: " + input;
    }

    @McpTool(name = "bidirectional-tool", description = "Tool with bidirectional context")
    public String bidirectionalTool(
            McpSyncRequestContext context,
            @McpToolParam(description = "Input") String input) {
        // 此方法将在无状态服务器上被过滤掉
        // 将记录警告
        return "Processed with sampling";
    }
}
```

### 过滤摘要 {#filtering-summary}

| 服务器类型 | 接受的方法 | 过滤的方法 |
| --- | --- | --- |
| **同步有状态** | 非响应式返回 + 双向上下文 | 响应式返回（Mono/Flux） |
| **异步有状态** | 响应式返回（Mono/Flux）+ 双向上下文 | 非响应式返回 |
| **同步无状态** | 非响应式返回 + 无双向上下文 | 响应式返回或双向上下文参数 |
| **异步无状态** | 响应式返回（Mono/Flux）+ 无双向上下文 | 非响应式返回或双向上下文参数 |

::: tip 提示
**方法过滤最佳实践：**
:::

1. **保持方法与服务器类型一致** - 同步服务器使用同步方法，异步服务器使用异步方法
2. **将有状态和无状态实现分离**到不同的类中以提高清晰度
3. **检查启动时的日志**以查看被过滤方法的警告
4. **使用正确的上下文** - 有状态使用 `McpSyncRequestContext`/`McpAsyncRequestContext`，无状态使用 `McpTransportContext`
5. **测试两种模式** 如果您同时支持有状态和无状态部署

## 异步支持 {#async-support}

所有服务器注解都支持使用 Reactor 的异步实现：

```java
@Component
public class AsyncTools {

    @McpTool(name = "async-fetch", description = "Fetch data asynchronously")
    public Mono<String> asyncFetch(
            @McpToolParam(description = "URL", required = true) String url) {

        return Mono.fromCallable(() -> {
            // 模拟异步操作
            return fetchFromUrl(url);
        }).subscribeOn(Schedulers.boundedElastic());
    }

    @McpResource(uri = "async-data://{id}", name = "Async Data")
    public Mono<ReadResourceResult> asyncResource(String id) {
        return Mono.fromCallable(() -> {
            String data = loadData(id);
            return ReadResourceResult.builder(List.of(
                TextResourceContents.builder("async-data://" + id, data).mimeType("text/plain").build()
            )).build();
        }).delayElements(Duration.ofMillis(100));
    }
}
```

## Spring Boot 集成 {#spring-boot-integration}

使用 Spring Boot 自动配置，注解的 bean 会自动被检测和注册：

```java
@SpringBootApplication
public class McpServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpServerApplication.class, args);
    }
}

@Component
public class MyMcpTools {
    // 您的 @McpTool 注解方法
}

@Component
public class MyMcpResources {
    // 您的 @McpResource 注解方法
}
```

自动配置将：

1. 扫描带有 MCP 注解的 bean
2. 创建适当的规范
3. 将它们注册到 MCP 服务器
4. 根据配置处理同步和异步实现

## 配置属性 {#configuration-properties}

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

## 其他资源 {#additional-resources}

- [MCP 注解概述](/spring/spring-ai/api/mcp/mcp-annotations-overview)
- [Client 注解](/spring/spring-ai/api/mcp/mcp-annotations-client)
- [特殊参数](/spring/spring-ai/api/mcp/mcp-annotations-special-params)
- [MCP Server Boot Starter](/spring/spring-ai/api/mcp/mcp-server-boot-starter-docs)
