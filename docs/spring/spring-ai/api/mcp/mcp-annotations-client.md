# MCP Client 注解

MCP Client 注解提供了一种声明式的方式来使用 Java 注解实现 MCP 客户端处理程序。
这些注解简化了服务器通知和客户端操作的处理。

::: warning 警告
**所有 MCP 客户端注解必须包含 `clients` 参数**以将处理程序与特定的 MCP 客户端连接关联。`clients` 必须与应用程序属性中配置的连接名称匹配。
:::

::: info 注意
相同的方法也服务于使用 MCP 2026-07-28（"现代"）协议修订版的连接，因此一个方法可以同时响应遗留服务器和现代服务器。
在现代连接上，`@McpElicitation` 和 `@McpProgress` 方法为每个工具调用设置，可以将该调用的 `ToolContext` 作为附加参数。
`@McpToolListChanged`、`@McpPromptListChanged` 和 `@McpResourceListChanged` 方法在设置 `listen=true` 的现代连接上被调用。
`@McpSampling` 和 `@McpLogging` 方法不会在现代连接上被调用，因为现代客户端不支持采样和日志记录。
详情请参阅 [Modern Connections](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs#mcp-modern-connections)。
:::

## Client 注解 {#client-annotations}

### @McpLogging {#mcplogging}

`@McpLogging` 注解处理来自 MCP 服务器的日志消息通知。

#### 基本用法 {#basic-usage}

```java
@Component
public class LoggingHandler {

    @McpLogging(clients = "my-mcp-server")
    public void handleLoggingMessage(LoggingMessageNotification notification) {
        System.out.println("Received log: " + notification.level() +
                          " - " + notification.data());
    }
}
```

#### 使用独立参数 {#with-individual-parameters}

```java
@McpLogging(clients = "my-mcp-server")
public void handleLoggingWithParams(LoggingLevel level, String logger, String data) {
    System.out.println(String.format("[%s] %s: %s", level, logger, data));
}
```

### @McpSampling {#mcpsampling}

`@McpSampling` 注解处理来自 MCP 服务器的 LLM 完成采样请求。

#### 同步实现 {#synchronous-implementation}

```java
@Component
public class SamplingHandler {

    @McpSampling(clients = "llm-server")
    public CreateMessageResult handleSamplingRequest(CreateMessageRequest request) {
        // 处理请求并生成响应
        String response = generateLLMResponse(request);

        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-4")
            .build();
    }
}
```

#### 异步实现 {#asynchronous-implementation}

```java
@Component
public class AsyncSamplingHandler {

    @McpSampling(clients = "llm-server")
    public Mono<CreateMessageResult> handleAsyncSampling(CreateMessageRequest request) {
        return Mono.fromCallable(() -> {
            String response = generateLLMResponse(request);

            return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-4")
                .build();
        }).subscribeOn(Schedulers.boundedElastic());
    }
}
```

### @McpElicitation {#mcpelicitation}

`@McpElicitation` 注解处理引出请求，以从用户收集额外信息。

#### 基本用法 {#basic-usage-2}

```java
@Component
public class ElicitationHandler {

    @McpElicitation(clients = "interactive-server")
    public ElicitResult handleElicitationRequest(ElicitRequest request) {
        // 向用户展示请求并收集输入
        Map<String, Object> userData = presentFormToUser(request.requestedSchema());

        if (userData != null) {
            return new ElicitResult(ElicitResult.Action.ACCEPT, userData);
        } else {
            return new ElicitResult(ElicitResult.Action.DECLINE, null);
        }
    }
}
```

#### 用户交互 {#with-user-interaction}

```java
@McpElicitation(clients = "interactive-server")
public ElicitResult handleInteractiveElicitation(ElicitRequest request) {
    Map<String, Object> schema = request.requestedSchema();
    Map<String, Object> userData = new HashMap<>();

    // 检查请求了哪些信息
    if (schema != null && schema.containsKey("properties")) {
        @SuppressWarnings("unchecked")
        Map<String, Object> properties = (Map<String, Object>) schema.get("properties");

        // 根据 schema 收集用户输入
        if (properties.containsKey("name")) {
            userData.put("name", promptUser("Enter your name:"));
        }
        if (properties.containsKey("email")) {
            userData.put("email", promptUser("Enter your email:"));
        }
        if (properties.containsKey("preferences")) {
            userData.put("preferences", gatherPreferences());
        }
    }

    return new ElicitResult(ElicitResult.Action.ACCEPT, userData);
}
```

#### 异步引出 {#async-elicitation}

```java
@McpElicitation(clients = "interactive-server")
public Mono<ElicitResult> handleAsyncElicitation(ElicitRequest request) {
    return Mono.fromCallable(() -> {
        // 异步用户交互
        Map<String, Object> userData = asyncGatherUserInput(request);
        return new ElicitResult(ElicitResult.Action.ACCEPT, userData);
    }).timeout(Duration.ofSeconds(30))
      .onErrorReturn(new ElicitResult(ElicitResult.Action.CANCEL, null));
}
```

### @McpProgress {#mcpprogress}

`@McpProgress` 注解处理长时间运行操作的进度通知。

#### 基本用法 {#basic-usage-3}

```java
@Component
public class ProgressHandler {

    @McpProgress(clients = "my-mcp-server")
    public void handleProgressNotification(ProgressNotification notification) {
        double percentage = notification.progress() * 100;
        System.out.println(String.format("Progress: %.2f%% - %s",
            percentage, notification.message()));
    }
}
```

#### 使用独立参数 {#with-individual-parameters-2}

```java
@McpProgress(clients = "my-mcp-server")
public void handleProgressWithDetails(
        String progressToken,
        double progress,
        Double total,
        String message) {

    if (total != null) {
        System.out.println(String.format("[%s] %.0f/%.0f - %s",
            progressToken, progress, total, message));
    } else {
        System.out.println(String.format("[%s] %.2f%% - %s",
            progressToken, progress * 100, message));
    }

    // 更新 UI 进度条
    updateProgressBar(progressToken, progress);
}
```

#### 客户端特定进度 {#client-specific-progress}

```java
@McpProgress(clients = "long-running-server")
public void handleLongRunningProgress(ProgressNotification notification) {
    // 跟踪特定服务器的进度
    progressTracker.update("long-running-server", notification);

    // 如需要发送通知
    if (notification.progress() >= 1.0) {
        notifyCompletion(notification.progressToken());
    }
}
```

### @McpToolListChanged {#mcptoollistchanged}

`@McpToolListChanged` 注解处理服务器工具列表更改时的通知。

#### 基本用法 {#basic-usage-4}

```java
@Component
public class ToolListChangedHandler {

    @McpToolListChanged(clients = "tool-server")
    public void handleToolListChanged(List<McpSchema.Tool> updatedTools) {
        System.out.println("Tool list updated: " + updatedTools.size() + " tools available");

        // 更新本地工具注册表
        toolRegistry.updateTools(updatedTools);

        // 记录新工具
        for (McpSchema.Tool tool : updatedTools) {
            System.out.println("  - " + tool.name() + ": " + tool.description());
        }
    }
}
```

#### 异步处理 {#async-handling}

```java
@McpToolListChanged(clients = "tool-server")
public Mono<Void> handleAsyncToolListChanged(List<McpSchema.Tool> updatedTools) {
    return Mono.fromRunnable(() -> {
        // 异步处理工具列表更新
        processToolListUpdate(updatedTools);

        // 通知相关组件
        eventBus.publish(new ToolListUpdatedEvent(updatedTools));
    }).then();
}
```

#### 客户端特定工具更新 {#client-specific-tool-updates}

```java
@McpToolListChanged(clients = "dynamic-server")
public void handleDynamicServerToolUpdate(List<McpSchema.Tool> updatedTools) {
    // 处理来自频繁更改工具的特定服务器的工具
    dynamicToolManager.updateServerTools("dynamic-server", updatedTools);

    // 重新评估工具可用性
    reevaluateToolCapabilities();
}
```

### @McpResourceListChanged {#mcpresourcelistchanged}

`@McpResourceListChanged` 注解处理服务器资源列表更改时的通知。

#### 基本用法 {#basic-usage-5}

```java
@Component
public class ResourceListChangedHandler {

    @McpResourceListChanged(clients = "resource-server")
    public void handleResourceListChanged(List<McpSchema.Resource> updatedResources) {
        System.out.println("Resources updated: " + updatedResources.size());

        // 更新资源缓存
        resourceCache.clear();
        for (McpSchema.Resource resource : updatedResources) {
            resourceCache.register(resource);
        }
    }
}
```

#### 资源分析 {#with-resource-analysis}

```java
@McpResourceListChanged(clients = "resource-server")
public void analyzeResourceChanges(List<McpSchema.Resource> updatedResources) {
    // 分析变更内容
    Set<String> newUris = updatedResources.stream()
        .map(McpSchema.Resource::uri)
        .collect(Collectors.toSet());

    Set<String> removedUris = previousUris.stream()
        .filter(uri -> !newUris.contains(uri))
        .collect(Collectors.toSet());

    if (!removedUris.isEmpty()) {
        handleRemovedResources(removedUris);
    }

    // 更新跟踪
    previousUris = newUris;
}
```

### @McpPromptListChanged {#mcppromptlistchanged}

`@McpPromptListChanged` 注解处理服务器提示列表更改时的通知。

#### 基本用法 {#basic-usage-6}

```java
@Component
public class PromptListChangedHandler {

    @McpPromptListChanged(clients = "prompt-server")
    public void handlePromptListChanged(List<McpSchema.Prompt> updatedPrompts) {
        System.out.println("Prompts updated: " + updatedPrompts.size());

        // 更新提示目录
        promptCatalog.updatePrompts(updatedPrompts);

        // 如需要刷新 UI
        if (uiController != null) {
            uiController.refreshPromptList(updatedPrompts);
        }
    }
}
```

#### 异步处理 {#async-processing}

```java
@McpPromptListChanged(clients = "prompt-server")
public Mono<Void> handleAsyncPromptUpdate(List<McpSchema.Prompt> updatedPrompts) {
    return Flux.fromIterable(updatedPrompts)
        .flatMap(prompt -> validatePrompt(prompt))
        .collectList()
        .doOnNext(validPrompts -> {
            promptRepository.saveAll(validPrompts);
        })
        .then();
}
```

## Spring Boot 集成 {#spring-boot-integration}

使用 Spring Boot 自动配置，客户端处理程序会自动被检测和注册：

```java
@SpringBootApplication
public class McpClientApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpClientApplication.class, args);
    }
}

@Component
public class MyClientHandlers {

    @McpLogging(clients = "my-server")
    public void handleLogs(LoggingMessageNotification notification) {
        // 处理日志
    }

    @McpSampling(clients = "my-server")
    public CreateMessageResult handleSampling(CreateMessageRequest request) {
        // 处理采样
    }

    @McpProgress(clients = "my-server")
    public void handleProgress(ProgressNotification notification) {
        // 处理进度
    }
}
```

自动配置将：

1. 扫描带有 MCP 客户端注解的 bean
2. 创建适当的规范
3. 将它们注册到 MCP 客户端
4. 支持同步和异步实现
5. 使用客户端特定处理程序处理多个客户端

## 配置属性 {#configuration-properties}

配置客户端注解扫描器和客户端连接：

```yaml
spring:
  ai:
    mcp:
      client:
        type: SYNC  # 或 ASYNC
        annotation-scanner:
          enabled: true
        # 配置客户端连接 - 连接名称成为 clients 值
        sse:
          connections:
            my-server:  # 这成为 clients
              url: http://localhost:8080
            tool-server:  # 另一个 clients
              url: http://localhost:8081
        stdio:
          connections:
            local-server:  # 这成为 clients
              command: /path/to/mcp-server
              args:
                - --mode=production
```

::: warning 警告
注解中的 `clients` 参数必须与配置中定义的连接名称匹配。在上面的示例中，有效的 `clients` 值为：`"my-server"`、`"tool-server"` 和 `"local-server"`。
:::

## 与 MCP Client 配合使用 {#usage-with-mcp-client}

注解的处理程序会自动与 MCP 客户端集成：

```java
@Autowired
private List<McpSyncClient> mcpClients;

// 客户端将根据 clients 自动使用您的注解处理程序
// 无需手动注册 - 处理程序按名称与客户端匹配
```

对于每个 MCP 客户端连接，具有匹配 `clients` 的处理程序将在相应事件发生时自动注册和调用。

## 其他资源 {#additional-resources}

- [MCP 注解概述](/spring/spring-ai/api/mcp/mcp-annotations-overview)
- [Server 注解](/spring/spring-ai/api/mcp/mcp-annotations-server)
- [特殊参数](/spring/spring-ai/api/mcp/mcp-annotations-special-params)
- [MCP Client Boot Starter](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs)
