# MCP 2026-07-28（"Modern"）服务器 {#mcp-modern-server-boot-starter}

MCP 服务器 Boot starter 可以通过实现 [2026-07-28 MCP 规范修订版](https://modelcontextprotocol.io/specification/2026-07-28)的服务器来公开您的工具、资源、提示和完成功能。
此修订版是对协议的重新设计：

- 它是**无状态的**。
  没有初始化握手，也没有会话。
  每个请求在其 `_meta` 块中携带协议版本和客户端功能，客户端通过 `server/discover` 了解服务器提供的内容。
- 它**仅使用 POST**。
  请求用 JSON 文档响应，或者当处理程序在其结果之前推送进度通知时，使用短暂的 `text/event-stream`。
- 服务器发起的输入（引出、采样、根）是**多轮请求**（MRTR）。
  处理程序用 `InputRequiredResult` 应答，客户端用收集的 `inputResponses` 和服务器密封的 `requestState` 重试相同的调用。
- 列表变更和资源更新通知通过专用的 `subscriptions/listen` 流传递。
- Ping 和调用内引出或采样不再存在。
- 日志已弃用，改为按请求处理：服务器只能在客户端请求了日志的请求流上发送日志消息，请参阅[迁移说明](#migration-notes)。

现代服务器通过 `spring.ai.mcp.server.protocol=MODERN` 选择，可用于 WebMVC、WebFlux 和 STDIO。
您与其他协议一起使用的相同注解 bean 和 `ToolCallback` 保持不变地提供服务。

::: info 注意
现代服务器需要 MCP Java SDK `2.2.0` 系列或更高版本。
支持两种 API 类型：`spring.ai.mcp.server.type=SYNC`（默认）服务阻塞处理程序方法，`type=ASYNC` 服务响应式方法，请参阅[异步 API 类型](#the-asynchronous-api-type)。
:::

### WebMVC 服务器 {#webmvc-server}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: MODERN
        modern:
          mcp-endpoint: /mcp
```

### WebFlux 服务器 {#webflux-server}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webflux</artifactId>
</dependency>
```

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: MODERN
```

### STDIO 服务器 {#stdio-server}

```yaml
spring:
  ai:
    mcp:
      server:
        protocol: MODERN
        stdio: true
```

## 配置属性 {#configuration-properties}

通用属性（`spring.ai.mcp.server.name`、`version`、`instructions`、`type`、`capabilities.**`、`tool-callback-converter`、`tool-response-mime-type`）和 MCP 注解扫描器属性的适用方式与其他协议相同。
`spring.ai.mcp.server.type` 选择编程模型：`SYNC`（默认）注册 `McpSync**` 原语和内存存储库，`ASYNC` 注册它们的 `McpAsync*` 孪生体。

`spring.ai.mcp.server.tool-callback-converter=false` 阻止 `ToolCallback` bean 作为 MCP 工具公开。
它不影响 `@McpTool`、`@McpResource`、`@McpPrompt` 或 `@McpComplete` 方法，这些由注解扫描器属性 `spring.ai.mcp.server.annotation-scanner.enabled` 控制。
`spring.ai.mcp.server.expose-mcp-client-tools=true` 重新公开应用程序 MCP 客户端的工具；对于现代客户端连接，请先查看[关于重新公开工具的警告](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs#mcp-modern-re-exposed-tools)。
以下属性特定于现代服务器。
`mcp-endpoint`、`keep-alive-interval` 和 `max-request-size` 仅适用于 WebMVC 和 WebFlux 传输，不适用于 STDIO。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.mcp.server.modern.mcp-endpoint` | 服务器监听的 HTTP 端点（仅 POST）。 | `/mcp` |
| `spring.ai.mcp.server.modern.supported-versions` | `_meta` 中接受的协议版本和 `server/discover` 公布的协议版本。 | `2026-07-28` |
| `spring.ai.mcp.server.modern.discover-ttl` | 客户端可以缓存 `server/discover` 结果的时长。零禁用缓存。 | `0` |
| `spring.ai.mcp.server.modern.discover-cache-scope` | 谁可以重用缓存的 `server/discover` 结果：`PRIVATE` 或 `PUBLIC`。 | `PRIVATE` |
| `spring.ai.mcp.server.modern.list-ttl` | 客户端可以缓存 `tools/list`、`prompts/list`、`resources/list` 和 `resources/templates/list` 结果的时长。 | `0` |
| `spring.ai.mcp.server.modern.list-cache-scope` | 谁可以重用缓存的列表结果。 | `PRIVATE` |
| `spring.ai.mcp.server.modern.page-size` | 内存存储库服务的每页最大条目数。未设置时在一页上返回所有内容。 | 未设置 |
| `spring.ai.mcp.server.modern.keep-alive-interval` | 流式响应上保活注释之间的间隔。零禁用保活。 | `30s` |
| `spring.ai.mcp.server.modern.max-request-size` | 接受的最大请求体大小。 | `16MB` |
| `spring.ai.mcp.server.modern.request-state-secret` | 用于密封多轮 `requestState` 的密钥，至少 32 字节。在负载均衡器后面的每个实例上设置相同的值。未设置时，使用随机的每实例密钥，重试必须到达同一实例。 | \- |
| `spring.ai.mcp.server.modern.request-state-ttl` | 密封的 `requestState` 保持有效的时长。 | `10m`（SDK 默认值） |
| `spring.ai.mcp.server.modern.subscriptions` | 是否提供 `subscriptions/listen` 服务。 | `true` |
| `spring.ai.mcp.server.modern.resource-subscribe` | 服务器是否公布每资源订阅（`resources.subscribe`）。 | `false` |

## 编程模型 {#programming-model}

### 工具、资源、提示和完成 {#tools-resources-prompts-and-completions}

具有 `@McpTool`、`@McpResource`、`@McpPrompt` 和 `@McpComplete` 方法的 bean，以及 `ToolCallback` 和 `ToolCallbackProvider` bean，与无状态服务器上完全一样地公开。
方法保持其返回类型。
使用旧版 `McpSchema` 类型化的结果在输出时转换为现代 schema，因此一组 bean 可以服务于两代服务器。

转换是兼容性下限，而非上限。
每个原语也直接接受现代类型，这些类型原样传递：

| 原语 | 现代参数 | 现代返回类型 |
| --- | --- | --- |
| `@McpTool` | `McpModernRequestContext`、`McpRequestContext`、`McpSyncNotifier`、`CallToolRequest` | `CallToolOutcome`（`CallToolResult` 或 `InputRequiredResult`） |
| `@McpResource` | `McpModernRequestContext`、`McpRequestContext`、`McpSyncNotifier`、`ReadResourceRequest` | `ReadResourceOutcome`（带有 `ttlMs` 和 `cacheScope` 的 `ReadResourceResult`，或 `InputRequiredResult`） |
| `@McpPrompt` | `McpModernRequestContext`、`McpRequestContext`、`McpSyncNotifier`、`GetPromptRequest` | `GetPromptOutcome`（`GetPromptResult` 或 `InputRequiredResult`） |
| `@McpComplete` | `McpModernRequestContext`、`McpRequestContext`、`CompleteRequest` | `CompleteResult` |

在 `type=ASYNC` 时，通知器是 `McpAsyncNotifier`，每个返回类型都可以包装在 `Mono` 中；请参阅[异步 API 类型](#the-asynchronous-api-type)。

当功能没有旧版等效项时使用现代类型：任何原语上的多轮请求，以及资源读取的每响应缓存提示。

对于缓存提示是静态的资源，请改为在注解上设置它们。
`ttlMs`（默认 `0`，不可缓存）和 `cacheScope`（默认 `PRIVATE`）应用于回调转换的每个旧版返回值。
返回现代 `ReadResourceResult` 的方法保留其自己构建的提示。
在旧版服务器上，这些属性在启动时被忽略并显示警告。

```java
@McpResource(uri = "catalog://products", ttlMs = 60_000, cacheScope = CacheScope.PUBLIC)
public String products() {
    return catalog.asJson();
}
```

```java
@McpResource(uri = "catalog://products", name = "products", description = "Product catalog")
public ReadResourceResult products(String uri) {
    return ReadResourceResult.builder(List.of(TextResourceContents.builder(uri, loadCatalog()).build()))
        .ttlMs(60_000)
        .cacheScope(CacheScope.PUBLIC)
        .build();
}
```

基于会话的服务器的双向参数（`McpSyncServerExchange`、`McpSyncRequestContext`）不可用，因为没有会话可以回调。
声明它们的方法会被跳过并显示警告。

### 请求上下文 {#request-context}

工具、资源、提示或完成方法可以声明一个 `McpModernRequestContext` 参数。
它提供对协议版本、客户端功能和信息、请求 `_meta`、进度令牌、传输上下文和多轮字段的访问。
其中没有任何阻塞，因此同一类型服务于同步和异步方法；`McpModernSyncRequestContext` 是同步方法可以声明的别名。
声明上下文不会改变响应的形状：方法仍然用普通 JSON 结果应答。

### 进度和流式响应 {#progress-and-streaming-responses}

在现代协议上，处理程序选择其响应的形状，单个结果或以结果结束的通知流，服务器从不将一种转换为另一种。
注解方法通过其签名做出相同的选择：声明 SDK `McpSyncNotifier` 参数的工具、资源或提示方法作为流式响应（`text/event-stream`）提供服务，它推送的通知在结果之前到达客户端。
没有该参数的方法是普通结果，无论它声明了什么其他内容。
完成方法始终是普通结果，不能声明通知器。

```java
@McpTool(name = "index", description = "Indexes the given paths")
public String index(McpSyncNotifier notifier, @McpToolParam(description = "paths") List<String> paths) {
    for (int i = 0; i < paths.size(); i++) {
        notifier.progress(i + 1, (double) paths.size(), paths.get(i));
        index(paths.get(i));
    }
    return "Indexed " + paths.size() + " paths";
}
```

::: info 注意
形状由签名固定，而不是由请求固定：声明通知器的方法在每次调用时都通过 `text/event-stream` 应答，就像返回 `McpSyncResponse.streaming` 的 SDK 处理程序一样。
只有当请求在 `_meta` 中携带 `progressToken` 时才传递进度通知；`McpModernRequestContext.progressToken()` 告诉它是否有，没有时流仅携带结果。
仅在方法报告进度时声明通知器。
:::

### 多轮请求 {#multi-round-trip-requests}

要向客户端请求输入，从工具、资源或提示方法返回 `InputRequiredResult`。
客户端用答案重试调用，上下文通过 `inputResponses()` 和 `inputResponse(key, type)` 公开；后者在第一次调用时返回 `null`，即客户端回答之前。
您附加的 `requestState` 由服务器密封并在重试时验证，因此不能被篡改。

```java
@McpTool(name = "book", description = "Books a table")
public CallToolOutcome book(McpModernRequestContext ctx, @McpToolParam(description = "guests") int guests) {
    ElicitResult confirmation = ctx.inputResponse("confirm", ElicitResult.class);
    if (confirmation == null) {
        return InputRequiredResult.builder()
            .elicit("confirm", ElicitFormRequest.builder("Book a table for " + guests + "?",
                    Map.of("type", "object", "properties", Map.of("ok", Map.of("type", "boolean")))).build())
            .requestState("guests=" + guests)
            .build();
    }
    boolean booked = confirmation.action() == ElicitResult.Action.ACCEPT
            && Boolean.TRUE.equals(confirmation.content().get("ok"));
    return CallToolResult.builder().addContent(TextContent.builder(booked ? "Booked" : "Not booked").build()).build();
}
```

引出的答案是一个 `ElicitResult`，因此方法在操作之前检查其动作：用户也可能拒绝或取消。

只需要原始字段的方法可以声明现代请求类型（`CallToolRequest`、`ReadResourceRequest` 或 `GetPromptRequest`）而不是上下文。

### 必需的客户端功能 {#required-client-capabilities}

现代客户端在每个请求中声明其功能，服务器只能请求请求声明的功能的输入。
在 `@McpTool`、`@McpResource` 或 `@McpPrompt` 的 `requiredCapabilities` 中声明方法无法工作的功能：

```java
@McpTool(name = "summarize", description = "Asks the client's model for a summary",
        requiredCapabilities = McpClientCapability.SAMPLING)
public CallToolOutcome summarize(McpModernRequestContext ctx) {
    ...
}
```

服务器在方法运行之前检查属性，并以 JSON-RPC 错误 `-32021 Missing required client capability` 应答缺少任何功能的请求，列出缺少的功能。
方法不运行，声明 `McpSyncNotifier` 的方法不打开流。

方法可以不需要的输入不需要条目；仅当 `ctx.clientCapabilities()` 声明它时才请求它，例如 `supportsSampling()`，否则回退。

返回请求未声明功能的 `InputRequiredResult` 的方法仍然用 `-32021` 应答，但仅在它运行之后。
这种情况首次发生时，警告建议使用属性。
声明 `requiredCapabilities` 但返回无法携带 `InputRequiredResult` 的类型的方法在启动时报告警告。
该属性涵盖根、采样和表单及 URL 引出；依赖于 `experimental` 或扩展功能的方法使用 SDK `ClientCapabilities` 以编程方式注册。
旧版服务器忽略该属性并显示警告，就像对资源缓存提示一样。

### 异步 API 类型 {#the-asynchronous-api-type}

`spring.ai.mcp.server.type=ASYNC` 将注解方法、存储库和 `ToolCallback` 适配器切换到它们的响应式孪生体。
方法可以返回 `Mono`、`CompletableFuture` 或 `CompletionStage`，或同步模型接受的任何返回类型的 `Publisher`，现代或旧版。

MCP 请求有一个结果，这为流设置了规则。
声明返回 `Flux` 的方法在启动时被拒绝；改为返回结果的 `Mono`，例如 `Mono<List<String>>` 或 `Mono<CompleteResult>`。
声明返回 `Publisher` 或 `Object` 的方法从它返回的值解析，因此它们后面的 `Mono` 是单个值，发出多个元素的发布者会使调用失败而不是丢失元素。
工具将失败报告为错误结果，资源、提示和完成用 `-32603` 应答。

方法通过声明 SDK `McpAsyncNotifier` 推送进度，其方法返回 `Mono<Void>`；与 `McpSyncNotifier` 一样，仅该参数就使响应成为流。
请求上下文是相同的 `McpModernRequestContext`。

```java
@McpTool(name = "index", description = "Indexes the given paths")
public Mono<String> index(McpAsyncNotifier notifier, @McpToolParam(description = "paths") List<String> paths) {
    return Flux.range(0, paths.size())
        .concatMap(i -> notifier.progress(i + 1, (double) paths.size(), paths.get(i)).then(index(paths.get(i))))
        .then(Mono.just("Indexed " + paths.size() + " paths"));
}
```

异步服务器也接受普通的阻塞返回类型。
然后方法通过 `McpModernAsyncUtils.fromBlocking` 运行：当请求阻塞服务时（WebMVC 传输）在调用线程上，否则在 Reactor 的 `boundedElastic` 调度器上，因此 WebFlux 事件循环永远不会被阻塞。
`ToolCallback` bean 以相同方式包装。
另一方面，同步服务器跳过具有异步返回类型（`Mono`、`Flux` 或其他 `Publisher`，或 `CompletionStage`）的方法并显示警告。
声明另一个编程模型的通知器的方法也会被跳过并显示警告，当直接构建其回调时被拒绝。

异步服务器从异步存储库服务相同的原语：`McpAsyncToolRepository`、`McpAsyncResourceRepository` 和 `McpAsyncPromptRepository`，默认由 `InMemoryAsyncToolRepository`、`InMemoryAsyncResourceRepository` 和 `InMemoryAsyncPromptRepository` 支持，并由下面描述的 `McpAsyncTool`、`AsyncResourceRegistration`、`AsyncResourceTemplateRegistration` 和 `McpAsyncPrompt` 列表 bean 提供。
类型属性仅选择这些默认值：任一风格的存储库 bean 都可以在任一类型上服务，这让 `type=SYNC` 应用程序从非阻塞存储库服务一个原语。
同一原语的同步和异步存储库 bean 会在启动时使应用程序失败。
存储库仅读取其自己风格的列表 bean。
另一类型的列表 bean，例如 `type=ASYNC` 上的 `List<McpSyncTool>`，当内存存储库服务该原语时会在启动时使应用程序失败。
在另一风格的应用程序定义的存储库旁边，例如 `type=ASYNC` 上 `McpSyncToolRepository` bean 旁边的注解方法，服务器启动并记录警告，因为这样的存储库可能有意服务自己的目录。

::: info 注意
两种类型的传输相同。
WebFlux 传输在 `type=ASYNC` 上端到端非阻塞；WebMVC 传输在容器线程上订阅并等待结果，就像对同步处理程序一样，因此 `McpRequestContext.isBlocking()` 在那里为 `true`。
:::

### 运行时变更和订阅 {#runtime-changes-and-subscriptions}

每个原语由 SDK 存储库 bean 服务：`McpSyncToolRepository`、`McpSyncResourceRepository` 和 `McpSyncPromptRepository`。
存储库列出定义并找到定义及其处理程序：`McpSyncTool`、`McpSyncPrompt` 和 `McpSyncResource` 是 SDK 的定义和处理程序对，服务器验证请求并自己调度到处理程序。
除非您自己定义该类型的 bean，否则自动配置会为每个原语注册内存存储库（`InMemorySyncToolRepository`、`InMemorySyncResourceRepository`、`InMemorySyncPromptRepository`）和支持 `subscriptions/listen` 的 `McpChangeFeed`。
注入内存存储库以在运行时添加或删除原语；匹配的列表变更通知会广播到监听的客户端。
调用 `InMemorySyncResourceRepository.resourceUpdated(uri)` 通知订阅者资源变更。
在 `type=ASYNC` 上，内存存储库是 `InMemoryAsyncToolRepository`、`InMemoryAsyncResourceRepository` 和 `InMemoryAsyncPromptRepository`，具有相同的 `add`、`remove` 和 `resourceUpdated(uri)` 方法。

#### 原语列表 Bean {#the-primitive-list-beans}

注解方法和 `ToolCallback` bean 不直接到达服务器。
自动配置将它们作为 SDK 原语类型的列表 bean 发布，内存存储库从这些列表构建。
列表是扫描侧和存储库侧之间的契约：您自己定义的存储库可以建立在相同的列表上，就像[按调用者过滤](#filtering-per-caller)中的包装器一样，您自己定义的列表 bean 会合并到内存存储库中。

| Bean 类型 | 生产自 | 消费于 |
| --- | --- | --- |
| `List<McpSyncTool>` | `@McpTool` 方法（bean `modernTools`），`ToolCallback` 和 `ToolCallbackProvider` bean（bean `modernSyncTools`） | `InMemorySyncToolRepository` |
| `List<SyncResourceRegistration>` | 具有普通 URI 的 `@McpResource` 方法（bean `modernResources`） | `InMemorySyncResourceRepository` |
| `List<SyncResourceTemplateRegistration>` | 具有 URI 模板的 `@McpResource` 方法（bean `modernResourceTemplates`） | `InMemorySyncResourceRepository` |
| `List<McpSyncPrompt>` | `@McpPrompt` 方法（bean `modernPrompts`） | `InMemorySyncPromptRepository` |

`SyncResourceRegistration` 和 `SyncResourceTemplateRegistration` 将资源或模板定义与其 `McpSyncResource` 配对，后者没有自己的定义。
在 `type=ASYNC` 上，契约与异步孪生体相同：`List<McpAsyncTool>`（bean `modernAsyncTools` 和 `modernAsyncToolCallbacks`）、`List<AsyncResourceRegistration>`（`modernAsyncResources`）、`List<AsyncResourceTemplateRegistration>`（`modernAsyncResourceTemplates`）和 `List<McpAsyncPrompt>`（`modernAsyncPrompts`），由 `InMemoryAsync*Repository` bean 消费。
每种列表类型可以有多个 bean，因此将它们注入为 `ObjectProvider<List<McpSyncTool>>` 并扁平化，如下面的示例所示。

```java
@Autowired InMemorySyncToolRepository tools;

void addLater() {
    tools.add(McpSyncTool.of(
        Tool.builder("late", Map.of("type", "object")).description("Added at runtime").build(),
        (ctx, request) -> McpSyncResponse.result(
            CallToolResult.builder().addContent(TextContent.builder("late").build()).build())));
}
```

#### 完成 {#completions}

完成没有自己的列表 bean 和存储库。
完成处理程序与它完成的提示或资源模板一起传递，提示和资源存储库从中服务 `completion/complete`。
每个 `@McpComplete` 方法都附加到它命名的 `@McpPrompt` 方法或 `@McpResource` 模板，当没有时应用程序无法启动；静态资源没有变量，因此命名其 URI 也会失败。
提示或模板方法被跳过的完成，例如 `type=SYNC` 上具有异步返回类型的方法，也会被跳过并显示警告。
一个方法完成其提示或模板的每个参数，并从 `CompleteRequest.argument().name()` 读取参数。

在代码中定义的提示或模板通过 `withCompletionHandler` 获取其处理程序，在 `McpSyncPrompt` 或 `SyncResourceTemplateRegistration`（及其异步孪生体）上：

```java
@Bean
List<SyncResourceTemplateRegistration> cityResources() {
    return List.of(SyncResourceTemplateRegistration
        .of(ResourceTemplate.builder("weather://{city}", "weather").build(), this::readWeather)
        .withCompletionHandler((ctx, request) -> CompleteResult.of(
            new CompleteResult.Completion(cities.startingWith(request.argument().value())))));
}
```

服务器对不知道的提示或模板以及提示或模板未声明的参数用 `-32602` 应答，对没有处理程序的提示或模板不返回值。
`spring.ai.mcp.server.capabilities.completion=false` 用 `completionSupported(false)` 构建内存提示和资源存储库，然后服务器既不公布 `completions` 也不应答 `completion/complete`。

::: info 注意
对于像 Spring AI 2.1.0-RC2 中那样注册完成的应用程序，请参阅[升级说明](/spring/spring-ai/upgrade-notes#upgrading-modern-mcp-completions)。
:::

#### 按调用者过滤 {#filtering-per-caller}

要向每个调用者显示不同的子集而不放弃注解目录，请定义您自己的存储库 bean，该 bean 从自动配置将使用的相同列表 bean 构建内存存储库，并包装它。
自动配置的内存存储库因为存在 `McpSyncToolRepository` bean 而退出。
过滤 `list` 并从 `find` 返回 `null` 的包装器完全隐藏原语：它不被列出，对它的调用、读取或获取用 `Unknown tool`、`Unknown resource` 或 `Unknown prompt`（`-32602`）应答，就像不存在的原语一样。
包装器通过 `McpRequestContext` 接收的传输上下文为空，除非 `McpTransportContextExtractor<ServerRequest>` bean 填充它（请参阅[自定义服务器和传输](#customizing-the-server-and-the-transport)）。
下面的示例通过 `McpTransportContexts.header(ctx, name)` 读取 `X-Role`，因此它需要复制该头的提取器：

```java
@Bean
McpTransportContextExtractor<ServerRequest> roleHeaderExtractor() {
    return request -> McpTransportContexts.fromHeaders(List.of("X-Role"), request.headers().asHttpHeaders()::get);
}
```

头仅与设置它的东西一样值得信任：客户端可以发送任何它喜欢的 `X-Role`，因此这样的过滤器属于验证调用者后覆盖头的网关或安全过滤器后面。

```java
@Bean
McpSyncToolRepository toolRepository(ObjectProvider<List<McpSyncTool>> tools, McpChangeFeed changes) {
    McpSyncToolRepository inMemory = InMemorySyncToolRepository.builder()
        .tools(tools.stream().flatMap(List::stream).toList())
        .changeBroadcaster(changes)
        .build();
    return new McpSyncToolRepository() {

        @Override
        public ToolsPage list(McpRequestContext ctx, String cursor) {
            ToolsPage page = inMemory.list(ctx, cursor);
            List<Tool> allowed = page.tools().stream().filter(tool -> allowed(ctx, tool)).toList();
            return new ToolsPage(allowed, page.nextCursor(), page.ttlMs(), CacheScope.PRIVATE);
        }

        @Override
        public McpSyncTool find(McpRequestContext ctx, String name) {
            McpSyncTool tool = inMemory.find(ctx, name);
            return tool != null && allowed(ctx, tool.definition()) ? tool : null;
        }

        private boolean allowed(McpRequestContext ctx, Tool tool) {
            return "admin".equals(McpTransportContexts.header(ctx, "x-role")) || !tool.name().startsWith("admin_");
        }
    };
}
```

`ObjectProvider` 收集每个 `List<McpSyncTool>` bean，因此包装器同时服务注解工具和 `ToolCallback`。
依赖于调用者的列表必须用 `cacheScope: private` 返回，如上所示，以便共享缓存永远不会将一个调用者的视图提供给另一个调用者。
存储库分页后过滤页面的包装器可能返回短页面；在分页之前过滤，或保持 `spring.ai.mcp.server.modern.page-size` 未设置，以便在一页上服务所有内容。
`subscriptions/listen` 上的资源订阅由 SDK 匹配而不咨询存储库，因此隐藏资源的更新通知仍然到达订阅其 URI 的客户端。
要按调用者缩小它们，请在 `McpServerCustomizer<McpServer.Builder>` 中使用 `restrictSubscriptions(...)` 设置 `SubscriptionRestriction`。

::: warning 警告
`supportsCompletion()`，以及资源存储库上的 `findTemplate`，是 SDK 接口的默认方法，因此提示或资源包装器必须委托它们，否则它会静默关闭完成。
作为回报，包装器从 `find` 隐藏的提示，或从 `findTemplate` 隐藏的模板，也从完成中隐藏。
:::

#### 自定义存储库 {#custom-repositories}

要用您自己的存储（数据库、远程目录、工具网关）支持原语，请实现 SDK 存储库接口并将其定义为 bean。
接口有两个方法，`list` 和 `find`；资源存储库添加 `listTemplates` 和 `supportsSubscribe`，`find(ctx, uri)` 服务列出的资源和模板匹配。
提示和资源存储库仅当 `supportsCompletion()` 返回 `true` 时才服务 `completion/complete`。
提示的完成处理程序来自 `find` 返回的 `McpSyncPrompt`，资源模板的来自 `findTemplate(ctx, uriTemplate)` 返回的 `McpSyncResourceTemplate`。
`supportsCompletion()` 和 `findTemplate` 是保持完成关闭的默认方法，因此完成其提示的提示存储库覆盖 `supportsCompletion()`，完成其模板的资源存储库同时覆盖两者。
该原语的内存存储库退出，不再为其收集原语列表，因此您的存储库是唯一的真实来源。
其他原语的存储库不受影响。
留空的页面的列表 `ttlMs` 和 `cacheScope` 来自 `spring.ai.mcp.server.modern.list-ttl` 和 `list-cache-scope`。

```java
@Component
public class CatalogToolRepository implements McpSyncToolRepository {

    private final ToolCatalog catalog;

    public CatalogToolRepository(ToolCatalog catalog) {
        this.catalog = catalog;
    }

    @Override
    public ToolsPage list(McpRequestContext ctx, String cursor) {
        ToolCatalog.Page page = catalog.page(tenant(ctx), cursor, 100);
        return new ToolsPage(page.tools(), page.nextCursor(), null, CacheScope.PRIVATE);
    }

    @Override
    public McpSyncTool find(McpRequestContext ctx, String name) {
        ToolCatalog.Entry entry = catalog.find(tenant(ctx), name);   // 调用时的定义 + 处理程序
        return entry != null ? McpSyncTool.of(entry.tool(), entry::call) : null;
    }

    private String tenant(McpRequestContext ctx) {
        return McpTransportContexts.header(ctx, "x-tenant");
    }
}
```

`McpSyncTool` 或 `McpSyncPrompt` 还可以声明它无法工作的客户端功能，使用 `of(definition, requiredCapabilities, handler)`，这是 `requiredCapabilities` 属性的编程对应物；服务器在处理程序运行之前用 `-32021` 应答未声明它们的客户端。
`McpSyncResource` 使用 `of(requiredCapabilities, handler)` 获取它们，`SyncResourceRegistration.of(resource, requiredCapabilities, handler)` 和 `SyncResourceTemplateRegistration.of(...)` 对注册的资源做同样的事情。
实现异步 SDK 接口（`McpAsyncToolRepository`、`McpAsyncResourceRepository`、`McpAsyncPromptRepository`）之一的存储库以相同方式服务，在任一 `type` 上；其 `list` 和 `find` 返回 `Mono`，空的 `find` 表示"未找到"。

### 自定义服务器和传输 {#customizing-the-server-and-the-transport}

- `McpServer.Builder` 可以在构建服务器之前使用 `McpServerCustomizer<McpServer.Builder>` 自定义。
  使用它添加扩展功能或替换请求状态编解码器。
- 传输构建器可以使用 `McpServerCustomizer<WebMvcModernServerTransport.Builder>` 和 `McpServerCustomizer<WebFluxMcpTransport.Builder>` 自定义。
- 所有匹配的自定义器 bean 按 `@Order` 或 `Ordered` 顺序应用。
- `RequestStateCodec` bean 替换从属性配置的 HMAC 编解码器。
- HTTP 传输默认使用 SDK 的 `DefaultServerTransportSecurityValidator` 验证每个请求的头，该验证器不允许任何来源，因此它对每个携带 `Origin` 头的请求（例如来自浏览器页面的请求）用 `403` 应答。
  `ServerHttpHeaderValidator` bean 替换它，例如用允许的来源和主机构建的 `DefaultServerTransportSecurityValidator`，或 `ServerHttpHeaderValidator.NOOP` 关闭检查。
- 处理程序、存储库和 `ToolCallback` 看到的 `McpTransportContext` 默认为空：没有请求头、cookie 或凭证到达它们，除非应用程序放置它。
  `McpTransportContextExtractor<ServerRequest>` bean 从传入请求派生上下文；`McpTransportContexts.fromHeaders(names, request.headers().asHttpHeaders()::get)` 在 `McpTransportContexts.HEADERS` 下复制命名的头，`McpTransportContexts.header(ctx, name)` 在那里读取它们。
  在 WebMVC 上，提取器也是解析调用者一次的地方，例如从 `ServerRequest.principal()`，并存储主体而不是原始头。
  在 WebFlux 上，提取器在事件循环上运行，`ServerRequest.principal()` 返回 `Mono`，因此主体无法在那里不阻塞地解析。
  要将密封的 `requestState` 也绑定到该主体，请定义用 `HmacRequestStateCodec.builder().principalExtractor(...)` 构建的 `RequestStateCodec` bean；自动配置的编解码器仅将状态绑定到方法和原语。
- 传输是普通的 `WebMvcModernServerTransport` 和 `WebFluxMcpTransport` bean，当需要更多控制时可以从 `McpRequestManager` 手动构建。

## 迁移说明 {#migration-notes}

与基于会话的服务器相比：

- `ctx.elicit(...)`、`ctx.sample(...)`、`ctx.roots()` 和 `ctx.ping()` 没有直接等效项。
  引出、采样和根是多轮请求；`ping` 已消失。
- 日志已弃用，改为按请求处理：客户端使用请求 `_meta` 的 `io.modelcontextprotocol/logLevel` 键选择加入，`McpModernRequestContext.requestMeta()` 公开它。
  声明通知器的方法然后可以使用 `notifier.notify(McpSchema.METHOD_NOTIFICATION_MESSAGE, new McpSchema.LoggingMessageParams(...))` 在该请求的流上发送日志消息。
- 进度需要流式响应，方法通过声明 `McpSyncNotifier`（`type=ASYNC` 上为 `McpAsyncNotifier`）选择加入；`McpModernRequestContext` 仅携带请求数据。
- 支持 `type=ASYNC`：响应式方法返回 `Mono`，阻塞方法移出事件循环；请参阅[异步 API 类型](#the-asynchronous-api-type)。
- 客户端必须发送与请求体一致的 `Mcp-Method`、`MCP-Protocol-Version` 以及（对于 `tools/call`、`prompts/get` 和 `resources/read`）`Mcp-Name` 头。
  不一致的请求用 JSON-RPC 错误 `-32020` 拒绝。
- `server/discover` 替换 `initialize`；其缓存提示和列表缓存提示由上述属性控制。
