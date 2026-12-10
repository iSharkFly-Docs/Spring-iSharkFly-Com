# MCP 客户端 Boot Starter {#mcp-client-boot-starter}

Spring AI MCP（模型上下文协议）客户端 Boot Starter 为 Spring Boot 应用程序中的 MCP 客户端功能提供自动配置。
它支持同步和异步客户端实现，以及多种传输选项。

MCP 客户端 Boot Starter 提供：

- 多客户端实例管理
- 自动客户端初始化（如果启用）
- 支持多种命名传输（STDIO、Http/SSE 和 Streamable HTTP）
- 与 Spring AI 工具执行框架的集成
- 工具过滤功能，用于选择性包含/排除工具
- 可自定义的工具名称前缀生成，以避免命名冲突
- 适当的生命周期管理，在应用程序上下文关闭时自动清理资源
- 通过自定义器进行可自定义的客户端创建

## Starter {#starters}

### 标准 MCP 客户端 {#standard-mcp-client}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

标准 starter 同时通过 `STDIO`（进程内）、`SSE`、`Streamable-HTTP` 和 `无状态 Streamable-HTTP` 传输连接到一个或多个 MCP 服务器。
SSE 和 Streamable-Http 传输使用基于 JDK HttpClient 的传输实现。
每个到 MCP 服务器的连接创建一个新的 MCP 客户端实例。
您可以选择 `SYNC` 或 `ASYNC` MCP 客户端（注意：不能混合使用同步和异步客户端）。
对于生产部署，我们建议使用 `spring-ai-starter-mcp-client-webflux` 的基于 WebFlux 的 SSE & StreamableHttp 连接。

### WebFlux 客户端 {#webflux-client}

WebFlux starter 提供与标准 starter 类似的功能，但使用基于 WebFlux 的 Streamable-Http、无状态 Streamable-Http 和 SSE 传输实现。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client-webflux</artifactId>
</dependency>
```

## 配置属性 {#configuration-properties}

### 通用属性 {#common-properties}

通用属性以 `spring.ai.mcp.client` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用 MCP 客户端 | `true` |
| `name` | MCP 客户端实例名称 | `spring-ai-mcp-client` |
| `version` | MCP 客户端实例版本 | `1.0.0` |
| `initialized` | 是否在创建时初始化客户端 | `true` |
| `request-timeout` | MCP 客户端请求的超时时长 | `20s` |
| `type` | 客户端类型（SYNC 或 ASYNC）。所有客户端必须是同步或异步的；不支持混合使用 | `SYNC` |
| `root-change-notification` | 为所有客户端启用/禁用根变更通知 | `true` |
| `toolcallback.enabled` | 启用/禁用 MCP 工具回调与 Spring AI 工具执行框架的集成 | `true` |

### MCP 注解属性 {#mcp-annotations-properties}

MCP 客户端注解提供了一种声明式的方式来使用 Java 注解实现 MCP 客户端处理程序。
客户端 mcp-annotations 属性以 `spring.ai.mcp.client.annotation-scanner` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `enabled` | 启用/禁用 MCP 客户端注解自动扫描 | `true` |

### Stdio 传输属性 {#stdio-transport-properties}

标准 I/O 传输的属性以 `spring.ai.mcp.client.stdio` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `servers-configuration` | 包含 JSON 格式 MCP 服务器配置的资源 | \- |
| `connections` | 命名的 stdio 连接配置映射 | \- |
| `connections.[name].command` | 要执行的 MCP 服务器命令 | \- |
| `connections.[name].args` | 命令参数列表 | \- |
| `connections.[name].env` | 服务器进程的环境变量映射 | \- |

配置示例：

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          root-change-notification: true
          connections:
            server1:
              command: /path/to/server
              args:
                - --port=8080
                - --mode=production
              env:
                API_KEY: your-api-key
                DEBUG: "true"
```

或者，您可以使用 [Claude Desktop 格式](https://modelcontextprotocol.io/quickstart/user)的外部 JSON 文件配置 stdio 连接：

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          servers-configuration: classpath:mcp-servers.json
```

Claude Desktop 格式如下所示：

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/username/Desktop",
        "/Users/username/Downloads"
      ]
    }
  }
}
```

### Windows STDIO 配置 {#windows-stdio-configuration}

::: warning 警告
在 Windows 上，像 `npx`、`npm` 和 `node` 这样的命令是作为**批处理文件**（`.cmd`）实现的，而不是原生可执行文件。Java 的 `ProcessBuilder` 无法直接执行批处理文件，需要 `cmd.exe /c` 包装器。
:::

#### 为什么 Windows 需要特殊处理 {#why-windows-needs-special-handling}

当 Java 的 `ProcessBuilder`（由 `StdioClientTransport` 内部使用）尝试在 Windows 上启动进程时，它只能执行：

- 原生可执行文件（`.exe` 文件）
- `cmd.exe` 可用的系统命令

Windows 批处理文件如 `npx.cmd`、`npm.cmd`，甚至 `python.cmd`（来自 Microsoft Store）需要 `cmd.exe` shell 来执行它们。

#### 解决方案：cmd.exe 包装器 {#solution-cmd-exe-wrapper}

用 `cmd.exe /c` 包装批处理文件命令：

**Windows 配置：**

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "cmd.exe",
      "args": [
        "/c",
        "npx",
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "C:\\Users\\username\\Desktop"
      ]
    }
  }
}
```

**Linux/macOS 配置：**

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/username/Desktop"
      ]
    }
  }
}
```

#### 跨平台编程配置 {#cross-platform-programmatic-configuration}

对于需要跨平台工作而无需单独配置文件的应用程序，在 Spring Boot 应用程序中使用操作系统检测：

```java
@Bean(destroyMethod = "close")
@ConditionalOnMissingBean(McpSyncClient.class)
public McpSyncClient mcpClient() {
    ServerParameters stdioParams;

    if (isWindows()) {
        // Windows: cmd.exe /c npx 方法
        var winArgs = new ArrayList<>(Arrays.asList(
            "/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "target"));
        stdioParams = ServerParameters.builder("cmd.exe")
                .args(winArgs)
                .build();
    } else {
        // Linux/Mac: 直接 npx 方法
        stdioParams = ServerParameters.builder("npx")
                .args("-y", "@modelcontextprotocol/server-filesystem", "target")
                .build();
    }

    return McpClient.sync(new StdioClientTransport(stdioParams, McpJsonDefaults.getMapper()))
            .requestTimeout(Duration.ofSeconds(10))
            .build()
            .initialize();
}

private static boolean isWindows() {
    return System.getProperty("os.name").toLowerCase().contains("win");
}
```

::: info 注意
当使用 `@Bean` 编程配置时，添加 `@ConditionalOnMissingBean(McpSyncClient.class)` 以避免与 JSON 文件自动配置冲突。
:::

#### 路径注意事项 {#path-considerations}

**相对路径**（推荐用于可移植性）：

```json
{
  "command": "cmd.exe",
  "args": ["/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "target"]
}
```

MCP 服务器根据应用程序的工作目录解析相对路径。

**绝对路径**（Windows 需要反斜杠或转义的正斜杠）：

```json
{
  "command": "cmd.exe",
  "args": ["/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "C:\\Users\\username\\project\\target"]
}
```

#### 需要 cmd.exe 的常见 Windows 批处理文件 {#common-windows-batch-files-requiring-cmd-exe}

- `npx.cmd`、`npm.cmd` - Node 包管理器
- `python.cmd` - Python（Microsoft Store 安装）
- `pip.cmd` - Python 包管理器
- `mvn.cmd` - Maven 包装器
- `gradle.cmd` - Gradle 包装器
- 自定义 `.cmd` 或 `.bat` 脚本

#### 参考实现 {#reference-implementation}

请参阅 [Spring AI 示例 - 文件系统](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/filesystem)获取完整的跨平台 MCP 客户端实现，它自动检测操作系统并适当配置客户端。

### Streamable-HTTP 传输属性 {#streamable-http-transport-properties}

用于连接 Streamable-HTTP 和无状态 Streamable-HTTP MCP 服务器。
连接也可以使用 2026-07-28 协议修订版，请参阅 [MCP 现代连接](#mcp-modern-connections)。

Streamable-HTTP 传输的属性以 `spring.ai.mcp.client.streamable-http` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `connections` | 命名的 Streamable-HTTP 连接配置映射 | \- |
| `connections.[name].url` | 与 MCP 服务器进行 Streamable-Http 通信的基础 URL 端点 | \- |
| `connections.[name].endpoint` | 用于连接的 streamable-http 端点（作为 url 后缀） | `/mcp` |

配置示例：

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            server1:
              url: http://localhost:8080
            server2:
              url: http://otherserver:8081
              endpoint: /custom-sse
```

### SSE 传输属性 {#sse-transport-properties}

服务器发送事件（SSE）传输的属性以 `spring.ai.mcp.client.sse` 为前缀：

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `connections` | 命名的 SSE 连接配置映射 | \- |
| `connections.[name].url` | 与 MCP 服务器进行 SSE 通信的基础 URL 端点 | \- |
| `connections.[name].sse-endpoint` | 用于连接的 sse 端点（作为 url 后缀） | `/sse` |

配置示例：

```yaml
spring:
  ai:
    mcp:
      client:
        sse:
          connections:
            # 使用默认 /sse 端点的简单配置
            server1:
              url: http://localhost:8080
            # 自定义 SSE 端点
            server2:
              url: http://otherserver:8081
              sse-endpoint: /custom-sse
            # 带路径和令牌的复杂 URL（如 MCP Hub）
            mcp-hub:
              url: http://localhost:3000
              sse-endpoint: /mcp-hub/sse/cf9ec4527e3c4a2cbb149a85ea45ab01
            # 带查询参数的 SSE 端点
            api-server:
              url: https://api.example.com
              sse-endpoint: /v1/mcp/events?token=abc123&format=json
```

#### URL 分割指南 {#url-splitting-guidelines}

当您有完整的 SSE URL 时，将其分割为基础 URL 和端点路径：

| 完整 URL | 配置 |
| --- | --- |
| `\http://localhost:3000/mcp-hub/sse/token123` | `url: http://localhost:3000`<br> `sse-endpoint: /mcp-hub/sse/token123` |
| `\https://api.service.com/v2/events?key=secret` | `url: https://api.service.com`<br> `sse-endpoint: /v2/events?key=secret` |
| `\http://localhost:8080/sse` | `url: http://localhost:8080`<br> `sse-endpoint: /sse`（或省略以使用默认值） |

#### SSE 连接故障排除 {#troubleshooting-sse-connections}

**404 未找到错误：**

- 验证 URL 分割：确保基础 `url` 仅包含方案、主机和端口
- 检查 `sse-endpoint` 以 `/` 开头并包含完整路径和查询参数
- 直接在浏览器或 curl 中测试完整 URL 以确认可访问

## 功能 {#features}

### 同步/异步客户端类型 {#syncasync-client-types}

starter 支持两种类型的客户端：

- 同步 - 默认客户端类型（`spring.ai.mcp.client.type=SYNC`），适用于具有阻塞操作的传统请求-响应模式

**注意：** SYNC 客户端仅注册同步的 MCP 注解方法。异步方法将被忽略。

- 异步 - 适用于具有非阻塞操作的响应式应用程序，使用 `spring.ai.mcp.client.type=ASYNC` 配置

**注意：** ASYNC 客户端仅注册异步的 MCP 注解方法。同步方法将被忽略。

两种类型的工具都通过阻塞的 `ToolCallback` 契约解析和调用；对于现代连接请参阅[阻塞调用](#blocking-calls)。

### 客户端范围和会话边界 {#client-scope-and-session-boundaries}

自动配置的 `McpSyncClient` 和 `McpAsyncClient` bean 是应用程序范围的单例。
每个配置的 MCP 服务器连接创建一个客户端 bean，该 bean 由应用程序服务的每个请求共享。

每个客户端代表一个 MCP 协议会话。
会话在其整个生命周期内附着在客户端 bean 上，仅当服务器终止它（HTTP 404）或客户端关闭时才被替换。

::: warning 警告
**MCP 会话不是每用户边界。**

通过 `transportContextProvider(...)`、`McpSyncHttpClientRequestCustomizer` 或 `WebClient` `ExchangeFilterFunction` 传播的每请求凭证确实会以调用用户的身份到达服务器。
它们下面的 MCP 协议会话仍然由该客户端 bean 的每个调用者共享。
多用户应用程序应考虑以下几点：

- `initialize` 和 `tools/list` 交换发生一次，在客户端连接时可用的任何身份下，而不是在后来调用工具的用户身份下。
- 仅在 MCP 会话上键控的任何服务器端状态由客户端 bean 的所有用户共享。
- 服务器发起的交互如采样和引出到达共享流，不带每用户归属。

不要在连接的任何一侧将 MCP 会话视为用户或租户边界。
:::

这是否重要取决于您连接的 MCP 服务器。
针对无状态服务器，以及针对从提供的令牌授权每个请求并在会话上不保留用户意义状态的有状态服务器，共享客户端是可以的。
在以下情况下考虑每用户或每租户的单独会话：

- 服务器按身份过滤 `tools/list`、资源或提示，因为发现运行一次，然后每个用户都看到第一个调用者的视图。
- 服务器在会话上保持用户意义的状态，如工作目录、订阅、分页游标或缓存上下文。
- 您使用采样或引出，需要将那些服务器发起的请求归属于特定用户。
- 服务器按会话审计或限制速率，或您的部署要求租户不共享协议会话。
- 您无法验证第三方服务器如何处理其会话。

需要每用户或每租户单独 MCP 协议会话的应用程序必须自己管理该生命周期，为每个主体创建一个传输和客户端，并在该主体的工作完成时关闭它。
自动配置的 bean 不适合这种情况，Spring AI 不提供每用户客户端池。
请参阅[绕过 Spring AI 自动配置](/spring/spring-ai/api/mcp/mcp-security#_working_around_spring_ai_autoconfiguration)了解编程客户端构造。
这适用于旧版协议：现代连接没有会话，可以使用 `client-scope=CUSTOM` 为每个用户保持一个客户端，请参阅[客户端范围和身份](#client-scope-and-identity)。

### 客户端自定义 {#client-customization}

自动配置通过回调接口提供广泛的客户端规范自定义功能。这些自定义器允许您配置 MCP 客户端行为的各个方面，从请求超时到事件处理和消息处理。

#### 自定义类型 {#customization-types}

以下自定义选项可用：

- **请求配置** - 设置自定义请求超时

- [**自定义采样处理程序**](https://modelcontextprotocol.io/specification/2025-06-18/client/sampling) - 服务器通过客户端从 LLM 请求 LLM 采样（`completions` 或 `generations`）的标准化方式。此流程允许客户端维护对模型访问、选择和权限的控制，同时使服务器能够利用 AI 功能 — 无需服务器 API 密钥。

- [**文件系统（Roots）访问**](https://modelcontextprotocol.io/specification/2025-06-18/client/roots) - 客户端向服务器公开文件系统 `roots` 的标准化方式。
  Roots 定义服务器可以在文件系统中操作的边界，允许它们了解可以访问哪些目录和文件。
  服务器可以从支持的客户端请求根列表，并在该列表更改时接收通知。

- [**引出处理程序**](https://modelcontextprotocol.io/specification/2025-06-18/client/elicitation) - 服务器在交互期间通过客户端向用户请求附加信息的标准化方式。

- **事件处理程序** - 客户端在某些服务器事件发生时收到通知的处理程序：

  - 工具变更通知 - 当可用服务器工具列表更改时
  - 资源变更通知 - 当可用服务器资源列表更改时
  - 提示变更通知 - 当可用服务器提示列表更改时
  - [**日志处理程序**](https://modelcontextprotocol.io/specification/2025-06-18/server/utilities/logging) - 服务器向客户端发送结构化日志消息的标准化方式
  - [**进度处理程序**](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress) - 服务器向客户端发送结构化进度消息的标准化方式

客户端可以通过设置最小日志级别来控制日志详细程度

#### 客户端自定义示例 {#client-customization-example}

根据应用程序的需要，您可以实现用于同步客户端的 `McpCustomizer<McpClient.SyncSpec>` 或用于异步客户端的 `McpCustomizer<McpClient.AsyncSpec>`。

::: code-group
```java [Sync]
@Component
public class CustomMcpSyncClientCustomizer implements McpClientCustomizer<McpClient.SyncSpec> {
    @Override
    public void customize(String serverConfigurationName, McpClient.SyncSpec spec) {

        // 自定义请求超时配置
        spec.requestTimeout(Duration.ofSeconds(30));

        // 设置此客户端可以访问的根 URI
        spec.roots(roots);

        // 设置处理消息创建请求的自定义采样处理程序
        spec.sampling((CreateMessageRequest messageRequest) -> {
            // 处理采样
            CreateMessageResult result = ...
            return result;
        });

        // 设置处理引出请求的自定义引出处理程序
        spec.elicitation((ElicitRequest request) -> {
          // 处理引出
          return new ElicitResult(ElicitResult.Action.ACCEPT, Map.of("message", request.message()));
        });

        // 添加在收到进度通知时收到通知的消费者
        spec.progressConsumer((ProgressNotification progress) -> {
         // 处理进度通知
        });

        // 添加在可用工具更改时收到通知的消费者，如工具
        // 被添加或移除时
        spec.toolsChangeConsumer((List<McpSchema.Tool> tools) -> {
            // 处理工具更改
        });

        // 添加在可用资源更改时收到通知的消费者，如资源
        // 被添加或移除时
        spec.resourcesChangeConsumer((List<McpSchema.Resource> resources) -> {
            // 处理资源更改
        });

        // 添加在可用提示更改时收到通知的消费者，如提示
        // 被添加或移除时
        spec.promptsChangeConsumer((List<McpSchema.Prompt> prompts) -> {
            // 处理提示更改
        });

        // 添加在从服务器接收日志消息时收到通知的消费者
        spec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
            // 处理日志消息
        });
    }
}
```

```java [Async]
@Component
public class CustomMcpAsyncClientCustomizer implements McpClientCustomizer<McpClient.AsyncSpec> {
    @Override
    public void customize(String serverConfigurationName, McpClient.AsyncSpec spec) {
        // 自定义异步客户端配置
        spec.requestTimeout(Duration.ofSeconds(30));
    }
}
```
:::

`serverConfigurationName` 参数是自定义器正在应用的服务器配置名称，也是为其创建 MCP 客户端的配置名称。

MCP 客户端自动配置会自动检测并应用在应用程序上下文中找到的任何自定义器。

### 传输支持 {#transport-support}

自动配置支持多种传输类型：

- 标准 I/O（Stdio）（由 `spring-ai-starter-mcp-client` 和 `spring-ai-starter-mcp-client-webflux` 激活）
- （HttpClient）HTTP/SSE 和 Streamable-HTTP（由 `spring-ai-starter-mcp-client` 激活）
- （WebFlux）HTTP/SSE 和 Streamable-HTTP（由 `spring-ai-starter-mcp-client-webflux` 激活）

### 工具过滤 {#tool-filtering}

MCP 客户端 Boot Starter 通过 `McpToolFilter` 接口支持对发现的工具进行过滤。这允许您根据自定义标准（如 MCP 连接信息或工具属性）选择性地包含或排除工具。

要实现工具过滤，请创建一个实现 `McpToolFilter` 接口的 bean：

```java
@Component
public class CustomMcpToolFilter implements McpToolFilter {

    @Override
    public boolean test(McpConnectionInfo connectionInfo, McpSchema.Tool tool) {
        // 基于连接信息和工具属性的过滤逻辑
        // 返回 true 包含工具，false 排除工具

        // 示例：从特定客户端排除工具
        if (connectionInfo.clientInfo().name().equals("restricted-client")) {
            return false;
        }

        // 示例：仅包含具有特定名称的工具
        if (tool.name().startsWith("allowed_")) {
            return true;
        }

        // 示例：基于工具描述或其他属性过滤
        if (tool.description() != null &&
            tool.description().contains("experimental")) {
            return false;
        }

        return true; // 默认包含所有其他工具
    }
}
```

`McpConnectionInfo` 记录提供访问：

- `clientCapabilities` - MCP 客户端的功能
- `clientInfo` - MCP 客户端的信息（名称和版本）
- `initializeResult` - 来自 MCP 服务器的初始化结果

过滤器会自动检测并应用于同步和异步 MCP 工具回调提供者。
如果未提供自定义过滤器，默认包含所有发现的工具。

注意：应用程序上下文中应只定义一个 `McpToolFilter` bean。
如果需要多个过滤器，请将它们组合成一个复合过滤器实现。

### 工具名称前缀生成 {#mcp-tool-name-prefix-generation}

MCP 客户端 Boot Starter 通过 `McpToolNamePrefixGenerator` 接口支持可自定义的工具名称前缀生成。此功能通过向工具名称添加唯一前缀来帮助避免从多个 MCP 服务器集成工具时的命名冲突。

默认情况下，如果未提供自定义 `McpToolNamePrefixGenerator` bean，starter 使用 `DefaultMcpToolNamePrefixGenerator`，它确保所有 MCP 客户端连接中工具名称的唯一性。默认生成器：

- 跟踪所有现有连接和工具名称以确保唯一性
- 通过用下划线替换非字母数字字符来格式化工具名称（例如，`my-tool` 变成 `my_tool`）
- 当检测到跨不同连接的重复工具名称时，添加计数器前缀（例如，`alt_1_toolName`，`alt_2_toolName`）
- 是线程安全的并保持幂等性 - 相同的（客户端、服务器、工具）组合始终获得相同的唯一名称
- 确保最终名称不超过 64 个字符（必要时从开头截断）

例如：
\* 工具 `search` 的第一次出现 → `search`
\* 来自不同连接的工具 `search` 的第二次出现 → `alt_1_search`
\* 带特殊字符的工具 `my-special-tool` → `my_special_tool`

您可以通过提供自己的实现来自定义此行为：

```java
@Component
public class CustomToolNamePrefixGenerator implements McpToolNamePrefixGenerator {

    @Override
    public String prefixedToolName(McpConnectionInfo connectionInfo, Tool tool) {
        // 生成带前缀工具名称的自定义逻辑

        // 示例：使用服务器名称和版本作为前缀
        String serverName = connectionInfo.initializeResult().serverInfo().name();
        String serverVersion = connectionInfo.initializeResult().serverInfo().version();
        return serverName + "_v" + serverVersion.replace(".", "_") + "_" + tool.name();
    }
}
```

`McpConnectionInfo` 记录提供 MCP 连接的全面信息：

- `clientCapabilities` - MCP 客户端的功能
- `clientInfo` - MCP 客户端的信息（名称、标题和版本）
- `initializeResult` - 来自 MCP 服务器的初始化结果，包括服务器信息

#### 内置前缀生成器 {#built-in-prefix-generators}

框架提供几个内置前缀生成器：

- `DefaultMcpToolNamePrefixGenerator` - 通过跟踪重复项并在需要时添加计数器前缀来确保工具名称唯一（如果未提供自定义 bean 则默认使用）
- `McpToolNamePrefixGenerator.noPrefix()` - 返回不带任何前缀的工具名称（如果多个服务器提供同名工具可能导致冲突）

要完全禁用前缀并使用原始工具名称（如果使用多个 MCP 服务器不推荐），将无前缀生成器注册为 bean：

```java
@Configuration
public class McpConfiguration {

    @Bean
    public McpToolNamePrefixGenerator mcpToolNamePrefixGenerator() {
        return McpToolNamePrefixGenerator.noPrefix();
    }
}
```

前缀生成器通过 Spring 的 `ObjectProvider` 机制自动检测并应用于同步和异步 MCP 工具回调提供者。
如果未提供自定义生成器 bean，将自动使用 `DefaultMcpToolNamePrefixGenerator`。

::: warning 警告
当使用 `McpToolNamePrefixGenerator.noPrefix()` 与多个 MCP 服务器时，重复的工具名称将导致 `IllegalStateException`。默认的 `DefaultMcpToolNamePrefixGenerator` 通过自动向重复工具名称添加唯一前缀来防止这种情况。
:::

::: info 注意
此生成器仅在 MCP 连接之间去重名称；它对本地 `@Tool` 方法没有可见性。
请参阅[组合本地和 MCP 工具](/spring/spring-ai/api/tools#combining-local-and-mcp-tools)了解本地/远程冲突情况以及哪些调用路径实际上可以防止它。
:::

### 工具上下文到 MCP 元数据转换器 {#tool-context-to-mcp-meta-converter}

MCP 客户端 Boot Starter 通过 `ToolContextToMcpMetaConverter` 接口支持将 Spring AI 的 [ToolContext](/spring/spring-ai/api/tools#tool-context) 自定义转换为 MCP 工具调用元数据。
此功能允许您将附加上下文信息（例如用户 ID、密钥令牌）作为元数据与 LLM 生成的调用参数一起传递。

例如，您可以在工具上下文中传递 MCP `progressToken` 到您的 [MCP 进度流程](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress)以跟踪长时间运行操作的进度：

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Tell me more about the customer with ID 42")
        .toolContext(Map.of("progressToken", "my-progress-token"))
        .call()
        .content();
```

默认情况下，如果未提供自定义转换器 bean，starter 使用 `ToolContextToMcpMetaConverter.defaultConverter()`，它：

- 过滤掉 MCP 交换键（`McpToolUtils.TOOL_CONTEXT_MCP_EXCHANGE_KEY`）
- 过滤掉值为 null 的条目
- 将所有其他上下文条目作为元数据传递

您可以通过提供自己的实现来自定义此行为：

```java
@Component
public class CustomToolContextToMcpMetaConverter implements ToolContextToMcpMetaConverter {

    @Override
    public Map<String, Object> convert(ToolContext toolContext) {
        if (toolContext == null || toolContext.getContext() == null) {
            return Map.of();
        }

        // 将工具上下文转换为 MCP 元数据的自定义逻辑
        Map<String, Object> metadata = new HashMap<>();

        // 示例：为所有键添加自定义前缀
        for (Map.Entry<String, Object> entry : toolContext.getContext().entrySet()) {
            if (entry.getValue() != null) {
                metadata.put("app_" + entry.getKey(), entry.getValue());
            }
        }

        // 示例：添加附加元数据
        metadata.put("timestamp", System.currentTimeMillis());
        metadata.put("source", "spring-ai");

        return metadata;
    }
}
```

#### 内置转换器 {#built-in-converters}

框架提供内置转换器：

- `ToolContextToMcpMetaConverter.defaultConverter()` - 过滤掉 MCP 交换键和 null 值（如果未提供自定义 bean 则默认使用）
- `ToolContextToMcpMetaConverter.noOp()` - 返回空映射，有效禁用上下文到元数据的转换

要完全禁用上下文到元数据的转换：

```java
@Configuration
public class McpConfiguration {

    @Bean
    public ToolContextToMcpMetaConverter toolContextToMcpMetaConverter() {
        return ToolContextToMcpMetaConverter.noOp();
    }
}
```

转换器通过 Spring 的 `ObjectProvider` 机制自动检测并应用于同步和异步 MCP 工具回调。
如果未提供自定义转换器 bean，将自动使用默认转换器。

### 禁用 MCP ToolCallback 自动配置 {#disable-the-mcp-toolcallback-auto-configuration}

MCP ToolCallback 自动配置默认启用，但可以使用 `spring.ai.mcp.client.toolcallback.enabled=false` 属性禁用。

禁用后，不会从可用的 MCP 工具创建 `ToolCallbackProvider` bean。

## MCP 2026-07-28（"Modern"）连接 {#mcp-modern-connections}

Streamable-HTTP 连接可以使用 [2026-07-28 MCP 规范修订版](https://modelcontextprotocol.io/specification/2026-07-28)（"现代"协议），它是无状态的，没有 `initialize` 握手。
当连接的 `protocol` 属性为 `MODERN` 时，连接是现代的，没有该属性的连接保持在旧版协议上。
旧版和现代连接可以在同一应用程序中使用，自动配置的 `SyncMcpToolCallbackProvider` bean 返回两者的工具。

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            billing:
              url: http://localhost:8081
            tickets:
              url: http://localhost:8080
              protocol: MODERN
```

现代客户端创建时不联系服务器，因此 `spring.ai.mcp.client.initialized` 不适用，启动时不会向现代服务器发送任何内容，除非连接设置 `listen=true`，请参阅[变更通知](#change-notifications)。
现代连接使用 MCP Java SDK 的 JDK `HttpClient` 传输，两个客户端 starter 都是如此。
本节中命名的客户端和传输类型，如 `McpClient`、`McpSyncClient`、`McpAsyncClient` 和 `McpHttpRequestCustomizer`，是 `io.modelcontextprotocol.modern.client` 包及其 `transport` 子包的，而不是同名的旧版类。
对于服务器端，请参阅 [MCP 2026-07-28（"Modern"）服务器](/spring/spring-ai/api/mcp/mcp-modern-server-boot-starter-docs)。

::: info 注意
现代连接需要 MCP Java SDK `2.2.0` 系列或更高版本。
它们适用于两种客户端类型。
以下部分描述默认的同步类型；对于 `spring.ai.mcp.client.type=ASYNC` 请参阅[异步客户端类型](#asynchronous-client-type)。
:::

### 现代连接属性 {#modern-connection-properties}

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.mcp.client.streamable-http.connections.[name].protocol` | 连接使用的协议：`LEGACY` 或 `MODERN`。 | `LEGACY` |
| `spring.ai.mcp.client.streamable-http.connections.[name].client-scope` | 有多少客户端服务一个现代连接。`PER_REQUEST` 每次解析连接的工具时创建一个客户端，`ChatClient` 对每个请求执行一次。`SHARED` 在启动时创建一个客户端，用于在单一身份下调用服务器的应用程序。`CUSTOM` 让应用程序的 `SyncModernMcpClientScope` bean（`type=ASYNC` 时为 `AsyncModernMcpClientScope`）选择每个请求的客户端，例如为每个用户一个。 | `PER_REQUEST` |
| `spring.ai.mcp.client.streamable-http.connections.[name].listen` | 是否向现代连接的服务器保持监听流打开，以便在服务器报告其工具更改后立即丢弃保留的工具列表。请参阅[变更通知](#change-notifications)。 | `false` |
| `spring.ai.mcp.client.request-timeout` | 与服务器的一次交换的超时，从发送请求到响应到达。旧版客户端使用相同的属性。 | `20s` |
| `spring.ai.mcp.client.modern.call-timeout` | 整个调用的超时，包括每次交换和每次等待输入。 | \- |
| `spring.ai.mcp.client.modern.unreachable-cool-down` | 无法访问的服务器在再次请求其工具之前被放置的时长。在此期间其工具被排除，其他连接的工具保持可用。当连接失败、请求超时、响应丢失或服务器以 `5xx`、`408` 或 `429` 状态响应时，服务器被视为不可访问。任何其他失败，如 `401`、`403` 或 `404` 状态，都会抛给调用者，以便应用程序可以要求用户重新登录或修复配置。零表示每次请求都询问服务器。这也是重新打开结束的监听流之前的最长暂停，但至少一秒，请参阅[变更通知](#change-notifications)。 | `30s` |

现代连接的 `endpoint` 附加到其 `url`，`url` 中的路径保留：`http://host/api` 和 `/mcp` 给出 `http://host/api/mcp`。
`url` 的查询保留在端点后面：`http://host/api?tenant=a` 给出 `http://host/api/mcp?tenant=a`。

::: info 注意
旧版 JDK `HttpClient` 传输将端点解析为相对于 `url`，因此在那里整个地址作为 `url` 工作，例如没有 `endpoint` 的 `https://host/mcp`。
使用 `protocol=MODERN` 该连接会将其请求发送到 `https://host/mcp/mcp`，启动时会为此记录警告。
当您将这样的连接更改为现代协议时，将 `url` 设置为 `https://host`。
:::

### 客户端范围和身份 {#client-scope-and-identity}

现代客户端代表一个调用者。
创建它很便宜，因为它不持有会话，连接的所有客户端共享一个传输。
连接的 `client-scope` 决定有多少客户端服务它：

- `PER_REQUEST`（默认）每次解析连接的工具时创建一个客户端。
  `ChatClient` 对每个请求解析一次，因此每个请求获得自己的客户端，该请求的工具回调通过它调用服务器。
- `SHARED` 在应用程序启动时创建一个客户端，并将其用于所有请求。
  当应用程序在单一身份（例如服务账户）下调用服务器时使用它。
- `CUSTOM` 向应用程序的 `SyncModernMcpClientScope` bean（`type=ASYNC` 时为 `AsyncModernMcpClientScope`）请求每个请求的客户端。
  使用它以您自己的方式保持客户端，例如为每个用户一个，请参阅[自定义客户端范围](#custom-client-scope)。

旧版客户端始终共享，请参阅[客户端范围和会话边界](#client-scope-and-session-boundaries)。

::: warning 警告
使用 `ChatClient` 注册提供者，而不是它返回的回调：`ChatClient.builder(chatModel).defaultToolCallbacks(toolCallbackProvider)`。
一次从 `getToolCallbacks()` 获取的回调（例如创建 bean 时）仍然绑定到那一次调用的客户端。
:::

调用者的身份通过两个步骤到达服务器。
`McpClientCustomizer<McpClient.SyncBuilder>` bean 设置客户端的 `transportContextProvider`，它提供每次调用的 `McpTransportContext`。
`McpHttpRequestCustomizer` bean 添加到每个现代连接的传输，并将该上下文转换为 HTTP 头：

```java
@Bean
McpClientCustomizer<McpClient.SyncBuilder> callerCustomizer() {
    return (connectionName, builder) -> {
        // 构建客户端时运行：使用 PER_REQUEST 时每个请求一次，
        // 在解析工具的线程上。
        McpTransportContext caller = McpTransportContext.create(Map.of("user", CurrentUser.name()));
        builder.transportContextProvider(() -> caller);
    };
}

@Bean
McpHttpRequestCustomizer accessTokenCustomizer(TokenService tokens) {
    return McpHttpRequestCustomizer.fromSync((request, headers, context) ->
            headers.set("Authorization", "Bearer " + tokens.accessToken((String) context.get("user"))));
}
```

`CurrentUser` 和 `TokenService` 代表应用程序了解其调用者并获取令牌的方式，例如 Spring Security 上下文。

如果定义了 `McpHttpAuthorizationErrorHandler` bean，它决定用 `401` 或 `403` 应答的请求是否重新发送。
没有它，这样的答案会使调用失败。
当它是对工具列表的答案时，它会使 `getToolCallbacks()` 失败，以便应用程序可以要求用户重新登录。

::: warning 警告
不要在响应不同调用者的服务器之间共享客户端。
共享客户端可能保留第一个调用者收到的工具列表，并将其返回给随后的每个调用者。

使用 `client-scope=SHARED` 时，客户端自定义器运行一次，在启动时。
因此，共享客户端的 `transportContextProvider` 必须在每次调用时读取调用者，不能像上面的示例那样捕获它。
:::

<a id="mcp-modern-re-exposed-tools"></a>

::: warning 警告
不要使用 `spring.ai.mcp.server.expose-mcp-client-tools=true` 从同一应用程序的 MCP 服务器重新公开现代连接的工具。
服务器在启动时获取一次工具回调，在任何请求之外。
因此，工具是为没有调用者列出的，回调仍然绑定到那一次解析的客户端。

然后服务器的每个调用者都看到下游服务器向没有调用者显示的工具，工具代表没有调用者调用。
当没有调用者时提供应用程序凭证的客户端自定义器（如服务账户的凭证）将该凭证借给服务器的每个调用者。

要为您自己服务器的调用者调用现代服务器的工具，请在您自己的工具方法中解析它们，为每个请求的调用者，如上所述。
:::

#### 流式响应 {#streaming-responses}

使用 `ChatClient.stream()` 时，工具在调用 `stream()` 的线程上解析，模型的工具调用稍后在 Reactor 调度器线程上运行。
绑定到调用线程的值（如安全上下文）在该线程上不可见。

上面的自定义器是安全的。
它在构建客户端时读取调用者，在调用线程上，工具回调将该客户端带到执行工具的线程。

每次调用时读取线程绑定值的 `transportContextProvider` 在调度器线程上看不到调用者。
这适用于从线程获取调用者的每个 `SHARED` 连接。
这样的应用程序必须自己将调用者带到工具执行线程。

#### 自定义客户端范围 {#custom-client-scope}

两个内置范围都不为每个调用者保留 `private` 工具列表：`PER_REQUEST` 什么都不保留，`SHARED` 为所有调用者有一个客户端。
具有 `client-scope=CUSTOM` 的连接将客户端的选择留给 `SyncModernMcpClientScope` bean。
bean 获取连接和构建新客户端的工厂，配置与该连接的每个客户端一样：具有超时、注解处理程序和客户端自定义器。
以下范围为每个用户保持一个客户端：

```java
@Bean
SyncModernMcpClientScope perUserClientScope() {
    Map<String, McpSyncClient> clients = new ConcurrentHashMap<>();
    return (connection, clientFactory) -> clients.computeIfAbsent(
            connection.name() + "/" + CurrentUser.name(), key -> clientFactory.get());
}
```

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            tickets:
              url: http://localhost:8080
              protocol: MODERN
              client-scope: CUSTOM
```

用户的客户端为其 `ttlMs` 保留该用户的 `private` 列表，因此工具为每个用户列出一次，而不是每个请求一次。
每次解析连接的工具时调用范围，在解析它们的线程上，该请求的工具回调通过它返回的客户端调用服务器。
如果连接设置 `client-scope=CUSTOM` 而没有定义 `SyncModernMcpClientScope` bean（`type=ASYNC` 时为 `AsyncModernMcpClientScope`），启动失败。
范围必须返回工厂构建的客户端，要么是新的，要么是它从早期调用保留的。

编写范围时请记住以下几点：

- **连接：** 一个范围 bean 服务所有具有 `client-scope=CUSTOM` 的连接。
  为每个连接保持客户端，如示例中的键所做的那样。
  为另一个连接构建的客户端会将其请求发送到该连接的服务器，因此它会被 `IllegalStateException` 拒绝。
- **客户端数量：** 范围决定它保持多少客户端以及多长时间。
  客户端不持有必须释放的资源，因此不再需要的客户端只需丢弃。
  限制随用户增长的注册表，例如使用删除空闲条目的缓存。
- **凭证：** 保留的客户端超出构建它的请求的生命周期。
  客户端自定义器可以在构建客户端时捕获调用者是谁，如上面的 `callerCustomizer` 所做的那样，但不能捕获过期的凭证。
  在每次调用时读取该调用者的当前令牌，如上面的 `accessTokenCustomizer` 所做的那样。
- **更改的工具：** 当监听流丢弃连接的列表时，连接的每个客户端下次列出工具时都会询问服务器。
  工具回调提供者的 `invalidateCache()` 和 `McpToolsChangedEvent` 仅适用于旧版客户端，不会丢弃现代连接的列表。
- **应用程序的工作：** 不会为监听流或列表变更方法之前的列表调用范围。
  它们使用自己的客户端，在任何请求之外用相同的工厂构建，因此当没有调用者时永远不会向范围请求客户端。

### 工具列表 {#tool-listings}

现代连接的工具在请求解析其工具时列出，并读取列表的所有页面。
服务器决定是否可以为以后的请求保留列表，使用它与列表一起发送的 `ttlMs` 和 `cacheScope`：

| 来自服务器的列表 | `PER_REQUEST` 连接 | `SHARED` 连接 |
| --- | --- | --- |
| `ttlMs` 为零 | 每个请求重新列出。 | 每个请求重新列出。 |
| `ttlMs` 大于零，`cacheScope` 为 `public` | 为 `ttlMs` 保留并用于所有请求。 | 为 `ttlMs` 保留并用于所有请求。 |
| `ttlMs` 大于零，`cacheScope` 为 `private` | 每个请求重新列出，因为列表可能因调用者而异。 | 由共享客户端为 `ttlMs` 保留。 |

具有 `client-scope=CUSTOM` 的连接行为类似于其客户端所类似的范围：保留的客户端（例如为用户）像共享客户端一样为 `ttlMs` 保留 `private` 列表，为一个请求构建的客户端什么都不保留。

保留的列表仅保存 `tools/list` 请求。
工具调用始终通过发出它的请求的客户端到达服务器。
服务器工具的更改在保留列表的 `ttlMs` 过后变得可见，或者如果连接监听其服务器的变更则立即可见，请参阅[变更通知](#change-notifications)。

::: tip 提示
Spring AI 现代服务器发送 `ttlMs` 为零和 `cacheScope` 为 `private`，除非另有配置，因此默认情况下每个请求都会列出其工具。
如果服务器向每个调用者提供相同的工具，请在服务器上同时设置 `spring.ai.mcp.server.modern.list-ttl` 和 `spring.ai.mcp.server.modern.list-cache-scope=PUBLIC`，请参阅[其配置属性](/spring/spring-ai/api/mcp/mcp-modern-server-boot-starter-docs#_configuration_properties)。
:::

::: info 注意
`PER_REQUEST` 连接无法保留 `private` 列表，即使服务器允许它具有大于零的 `ttlMs`。
对于这样的连接会记录一次 `INFO` 消息。
如果应用程序在单一身份下调用服务器，请为连接设置 `client-scope=SHARED`。
要为每个用户保留列表，请设置 `client-scope=CUSTOM`，请参阅[自定义客户端范围](#custom-client-scope)。
:::

### 变更通知 {#change-notifications}

现代服务器在监听流上报告其工具的变更，这是客户端保持打开的长期请求。
设置 `listen=true` 的连接有这样的流，当服务器报告其工具更改时，该连接的保留工具列表会立即丢弃：

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            tickets:
              url: http://localhost:8080
              protocol: MODERN
              listen: true
```

流在应用程序启动后打开，不等待服务器。
无法访问的服务器或不服务监听流的服务器不会使启动失败。
结束或无法打开的流在一秒后重新打开。
如果那也失败，每次进一步尝试等待前一次的两倍时间，最多到 `spring.ai.mcp.client.modern.unreachable-cool-down` 时间。
一旦流保持该时间，暂停重新开始。
因此短暂的中断会很快结束，而保持离开或不服务监听流的服务器不会比其工具列表请求更频繁。
每当建立流或已建立的流结束时，保留的列表都会丢弃，因为变更可能未报告。
无法建立的流让保留的列表保持不变。
列表的 `ttlMs` 仍然是变更可能未被注意到的最长时间，无论有没有流。

没有 `listen=true` 的连接不打开流，启动时不向其服务器发送任何内容。
监听仅对保留其工具列表的连接有回报：具有公共列表的连接、具有 `client-scope=SHARED` 的连接，或具有保持其客户端的 `CUSTOM` 范围的连接。
该属性适用于使用属性配置的现代连接。
对于设置它的旧版连接会记录警告，应用程序作为 `NamedModernClientMcpTransport` bean 贡献的连接不会监听。

应用程序可以使用 `SyncModernMcpChangeListener` bean 自己听取变更：

```java
@Bean
SyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> logger.info("The server of {} reported {}", connection.name(), event);
}
```

它还可以自己定义 `SyncModernMcpChangeSubscriber` bean，以选择具有监听流的连接。

::: warning 警告
监听流属于应用程序，而不是调用者。
它在任何请求之外打开，由其自己的客户端或（使用 `client-scope=SHARED`）由共享客户端打开，因此 `transportContextProvider` 和 `McpHttpRequestCustomizer` bean 看不到调用者。
服务器必须接受具有应用程序凭证或没有凭证的流。
读取调用者的客户端自定义器（例如从安全上下文）必须处理没有调用者的情况。
:::

[MCP 客户端注解](#mcp-client-annotations)中描述的 `@McpToolListChanged`、`@McpPromptListChanged` 和 `@McpResourceListChanged` 方法会为设置 `listen=true` 的现代连接调用。
然后流还会监听提示和资源列表的变更，如果方法想听取它们。
命名没有 `listen=true` 的现代连接的方法不会被调用，启动时会记录警告。
对于返回 `Mono` 的方法也是如此，因为同步客户端类型仅调用同步方法。
异步客户端类型改为调用响应式方法，请参阅[响应式变更通知](#reactive-change-notifications)。

```java
@McpToolListChanged(clients = { "billing", "tickets" })
public void toolsChanged(List<McpSchema.Tool> tools) {
    logger.info("The server now has {} tools", tools.size());
}
```

一个方法服务两种协议的连接，它可以采用任一种的 schema 类型的列表。
现代服务器报告的变更不带列表，因此首先列出工具、提示或资源。
它们为应用程序列出，因为监听流为应用程序打开：对不同调用者有不同答案的服务器会被询问而没有调用者。
方法的 schema 类型不接受的工具、提示或资源（如旧版类型的没有名称的资源）会从列表中排除并记录。

方法在两种情况下调用：

- **报告的变更：** 服务器报告其工具、提示或资源列表已更改。
- **再次建立流：** 流已结束，新的流已建立。
  期间服务器所做的未被报告，如使用其他工具重新启动时，因此使用当前列表调用方法。

它们不会为连接的第一个流调用，也不会在服务器无法访问时调用。
方法在工具回调提供者丢弃其保留的列表后调用，因此当它向提供者请求工具时会获得新工具。

::: info 注意
使用应用程序的 `SyncModernMcpChangeSubscriber` bean 时，方法会为该订阅者的连接调用，订阅者决定流是否监听提示和资源：请参阅其 `connection(connection, promptsChanged, resourcesChanged)` 构建器方法。
:::

### 工具名称和过滤 {#tool-names-and-filtering}

现代连接的工具命名为 `<connection>_<tool>`，例如 `tickets` 连接的 `search` 工具为 `tickets_search`。
工具名称中不允许的字符被删除，连字符变成下划线。
超过 64 个字符的名称保留其开头（带连接名称），以从连接名称和工具名称派生的八个字符结尾，使两个长名称保持不同。
定义 `McpModernToolNamePrefixGenerator` bean 以不同方式命名工具：

```java
@Bean
McpModernToolNamePrefixGenerator modernToolNames() {
    return McpModernToolNamePrefixGenerator.noPrefix();
}
```

两个最终获得相同名称的工具（在旧版和现代工具中一起）会使工具的解析失败，出现 `IllegalStateException`。

`McpModernToolFilter` bean 决定公开现代连接的哪些工具。
它接收连接及其名称和工具：

```java
@Bean
McpModernToolFilter modernToolFilter() {
    return (connection, tool) -> !(connection.name().equals("tickets") && tool.name().startsWith("admin_"));
}
```

[工具过滤](#tool-filtering)和[工具名称前缀生成](#mcp-tool-name-prefix-generation)中描述的 `McpToolFilter` 和 `McpToolNamePrefixGenerator` bean 采用旧版协议的类型，不适用于现代连接：

- 定义 `McpToolFilter` bean 并具有现代连接的应用程序也必须定义 `McpModernToolFilter` bean，否则无法启动。
  `McpModernToolFilter.acceptAll()` 公开所有工具。
- 没有 `McpModernToolNamePrefixGenerator` bean 的自定义 `McpToolNamePrefixGenerator` bean 会记录警告，现代工具保留其 `<connection>_<tool>` 名称。

定义一个 `McpModernToolFilter` bean 和一个 `McpModernToolNamePrefixGenerator` bean。
这些类型之一的多个 bean 会使启动失败，除非其中一个标记为 `@Primary`，这样过滤器就不会在不通知的情况下被丢弃。

`ToolContextToMcpMetaConverter` bean 适用于两种协议。
对于现代工具调用，`progressToken` 条目和键以 `io.modelcontextprotocol/` 开头的条目被排除，因为客户端自己设置它们。

### 引出和进度处理程序 {#elicitation-and-progress-handlers}

[MCP 客户端注解](#mcp-client-annotations)中描述的 `@McpElicitation` 和 `@McpProgress` 方法也服务于现代连接。
方法服务其 `clients` 属性命名的连接，无论它们使用哪种协议，因此一个方法可以应答旧版和现代服务器：

```java
@McpElicitation(clients = { "billing", "tickets" })
public ElicitResult confirm(ElicitRequest request) {
    boolean confirmed = askUser(request.message());
    return new ElicitResult(confirmed ? Action.ACCEPT : Action.DECLINE, Map.of("confirmed", confirmed));
}

@McpProgress(clients = { "billing", "tickets" })
public void progress(ProgressNotification notification) {
    logger.info("{} of {}: {}", notification.progress(), notification.total(), notification.message());
}
```

处理程序方法可以采用旧版协议的 schema 类型（`io.modelcontextprotocol.spec.McpSchema`），如上所示，或现代修订版的类型（`io.modelcontextprotocol.modern.McpSchema`）。
请求或通知被转换为方法采用的类型，方法的答案被转换回来，有两个限制：

- 采用旧版类型的方法应答现代连接的表单引出请求，但不应答其 URL 引出请求，因为旧版 `ElicitUrlRequest` 需要现代协议没有的 `elicitationId`。
  要应答现代连接的 URL 请求，请采用现代 `ElicitUrlRequest` 或现代 `ElicitRequest`。
- 旧版 `ElicitResult` 的 `_meta` 不发送到现代服务器，其结果没有。

连接可以有一个用于表单请求的 `@McpElicitation` 方法和一个用于 URL 请求的方法，例如一个采用 `ElicitFormRequest` 的方法和一个采用现代 `ElicitUrlRequest` 的方法。
采用通用 `ElicitRequest` 的方法代表两种请求，因此它必须是它命名的连接的唯一引出方法。
旧版连接声明其方法采用的请求类型：表单引出，以及当其方法之一仅采用 URL 请求时的 URL 引出。

现代客户端声明它有处理程序的引出模式，只有当它有进度处理程序时才向服务器请求进度。
因此，需要表单引出的服务器工具对于没有表单引出处理程序（由 `@McpElicitation` 方法或客户端自定义器设置）的连接会被拒绝。

在现代连接上，引出不是来自服务器的请求。
服务器用它需要的输入应答工具调用，客户端调用处理程序，它用答案再次发送工具调用。
引出处理程序在调用工具的线程上运行，进度处理程序在另一个线程上运行。

处理程序方法可以采用它服务的工具调用的 `ToolContext` 作为附加参数。
对于现代连接，处理程序为每个工具调用设置，因此方法知道请求属于哪个调用，因此属于哪个用户：

```java
@McpElicitation(clients = "tickets")
public ElicitResult confirm(ElicitFormRequest request, ToolContext toolContext) {
    String user = (String) toolContext.getContext().get("user");
    boolean confirmed = askUser(user, request.message());
    return confirmed ? ElicitResult.accept(Map.of("confirmed", true)) : ElicitResult.decline();
}
```

应用程序随请求提供工具上下文，例如 `chatClient.prompt(...).toolContext(Map.of("user", userName))`。
这对于流式响应也有效，处理程序不在请求的线程上运行。
当请求不属于 Spring AI 进行的工具调用时，`ToolContext` 为 `null`：对于旧版连接（其引出请求和进度通知与工具调用无关），以及应用程序直接使用的现代客户端。

::: warning 警告
`ToolContext` 的条目也发送到服务器，在工具调用的 `_meta` 中，除非 `ToolContextToMcpMetaConverter` bean 另有决定。
如果工具上下文包含服务器不能看到的数据，请定义 `ToolContextToMcpMetaConverter.noOp()` bean，请参阅[工具上下文到 MCP 元数据转换器](#tool-context-to-mcp-meta-converter)。
:::

对于连接的工具调用，命名它的注解方法优先于 `McpClientCustomizer<McpClient.SyncBuilder>` bean 设置的处理程序。
在自定义器中为没有注解方法命名的连接设置 `formElicitation(...)`、`urlElicitation(...)` 或 `progress(...)`。

`SyncModernMcpToolCallCustomizer` bean 自定义现代连接的每个工具调用，使用该调用的 `ToolContext`。
这些 bean 按其顺序应用，在为调用设置注解处理程序之后，因此它们可以为一个调用替换处理程序或设置依赖于调用的任何其他内容，如超时：

```java
@Bean
SyncModernMcpToolCallCustomizer reportTimeout() {
    return (connection, toolSpec, toolContext) -> connection.name().equals("reports")
            ? toolSpec.roundTimeout(Duration.ofMinutes(5)) : toolSpec;
}
```

命名现代连接但无法服务它的处理程序方法在启动时报告警告，例如仅采用旧版 `ElicitUrlRequest` 的 `@McpElicitation` 方法，或不是同步的处理程序方法。

::: info 注意
`@McpSampling` 和 `@McpLogging` 方法不会为现代连接调用，启动时会为它们记录警告。
现代客户端既不支持采样也不支持日志。
对于 `@McpToolListChanged`、`@McpPromptListChanged` 和 `@McpResourceListChanged` 方法请参阅[变更通知](#change-notifications)。
:::

### 异步客户端类型 {#asynchronous-client-type}

使用 `spring.ai.mcp.client.type=ASYNC` 时，现代连接使用 MCP Java SDK 的异步客户端，`AsyncMcpToolCallbackProvider` bean 返回它们的工具以及旧版客户端的工具。
连接属性相同：`protocol`、`client-scope`、`listen` 和全局 `spring.ai.mcp.client.modern` 属性。

工具仍然通过阻塞的 `ToolCallback` 契约解析和调用，请参阅[阻塞调用](#blocking-calls)。

自定义连接的 bean 有异步对应物：

| 同步类型 | 异步类型 | 目的 |
| --- | --- | --- |
| `McpClientCustomizer<McpClient.SyncBuilder>` | `McpClientCustomizer<McpClient.AsyncBuilder>` | 自定义每个客户端。 |
| `SyncModernMcpClientScope` | `AsyncModernMcpClientScope` | 为具有 `client-scope=CUSTOM` 的连接选择请求的客户端。 |
| `SyncModernMcpToolCallCustomizer` | `AsyncModernMcpToolCallCustomizer` | 自定义每个工具调用。 |
| 客户端的 `transportContextProvider` | `AsyncModernMcpTransportContextProvider` | 提供请求的调用者。 |
| `SyncModernMcpChangeListener` | `AsyncModernMcpChangeListener` | 听取服务器报告的变更。 |
| `SyncModernMcpChangeSubscriber` | `AsyncModernMcpChangeSubscriber` | 保持监听流打开。 |

`McpModernToolFilter`、`McpModernToolNamePrefixGenerator` 和 `McpHttpRequestCustomizer` bean 适用于两种类型。

#### 身份 {#identity}

异步客户端不持有调用者。
它从 Reactor 上下文读取每个请求的调用者，解析工具是没有调用者的阻塞调用。
定义 `AsyncModernMcpTransportContextProvider` bean 以提供调用者：

```java
@Bean
AsyncModernMcpTransportContextProvider callerProvider() {
    // 解析工具时调用，在解析它们的线程上。
    return connection -> McpTransportContext.create(Map.of("user", CurrentUser.name()));
}
```

每次解析连接的工具时询问 bean，`ChatClient` 对每个请求执行一次。
它返回的上下文随工具列表一起，该请求的工具回调保留它，因此稍后或在另一个线程上运行的工具仍然为该调用者调用。
`McpHttpRequestCustomizer` bean 将上下文转换为 HTTP 头，就像对同步类型一样。

bean 是调用者的唯一来源，因此列表和工具调用总是为同一调用者发出。
没有 bean，或当它返回 `McpTransportContext.EMPTY` 时，两者都没有调用者发出。

::: info 注意
聊天调用的 Reactor 上下文中的 `McpTransportContext` 不使用。
它可能属于其他人，如同一应用程序的 MCP 服务器正在服务的请求，不能传递到另一个服务器。
:::

::: warning 警告
不要将 bean 与 `client-scope=SHARED` 结合用于对不同调用者有不同答案的服务器。
共享客户端为其所有请求保留 `private` 工具列表，无论调用者是谁，启动时会为这种组合记录警告。
使用 `PER_REQUEST`，或具有为每个调用者保持客户端的 `AsyncModernMcpClientScope` 的 `CUSTOM`。
:::

#### 响应式处理程序 {#reactive-handlers}

`@McpElicitation` 和 `@McpProgress` 方法也服务于异步现代连接，如[引出和进度处理程序](#elicitation-and-progress-handlers)中所述。
使用异步客户端类型时，它们是响应式方法：引出方法返回其结果的 `Mono`，进度方法返回 `Mono<Void>`。

```java
@McpElicitation(clients = "tickets")
public Mono<StructuredElicitResult<Confirmation>> confirm(McpSchema.ElicitRequest request, ToolContext toolContext) {
    return askTheUser(toolContext, request.message())
        .map(confirmed -> new StructuredElicitResult<>(ElicitResult.Action.ACCEPT, new Confirmation(confirmed), null));
}

@McpProgress(clients = "tickets")
public Mono<Void> progress(ProgressParams progress) {
    return Mono.fromRunnable(() -> logger.info("{} {}", progress.progress(), progress.message()));
}
```

示例采用旧版 schema 类型（`io.modelcontextprotocol.spec.McpSchema`），`StructuredElicitResult` 使用它，因此它仅应答表单请求。
方法可以采用任一协议的 schema 类型，以及可选地它服务的工具调用的 `ToolContext`，就像同步方法一样。
连接有一个具有异步类型的引出方法；采用现代 `ElicitRequest` 的方法应答表单和 URL 请求。
命名异步现代连接但无法服务它的方法（如同步方法）在启动时报告警告。

#### 响应式变更通知 {#reactive-change-notifications}

设置 `listen=true` 的连接使用异步类型也保持监听流打开，如[变更通知](#change-notifications)中所述。
工具回调提供者在服务器报告变更时丢弃保留的工具列表，响应式 `@McpToolListChanged`、`@McpPromptListChanged` 和 `@McpResourceListChanged` 方法使用服务器的项目调用：

```java
@McpToolListChanged(clients = "tickets")
public Mono<Void> toolsChanged(List<McpSchema.Tool> tools) {
    return Mono.fromRunnable(() -> logger.info("The tickets server now has {} tools", tools.size()));
}
```

列表变更方法返回 `Mono<Void>`，可以采用任一协议的 schema 类型的列表。

应用程序可以使用 `AsyncModernMcpChangeListener` bean 自己听取变更，其方法返回在监听器完成时完成的 `Mono`：

```java
@Bean
AsyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> Mono.fromRunnable(() -> logger.info("{} reported {}", connection.name(), event));
}
```

监听器和方法依次告知，连接的报告按到达顺序告知：下一个报告在所有监听器处理完前一个报告后告知。
监听器不能阻塞。
永不完成的 `Mono` 会阻止其连接的后续报告，包括丢弃其保留的工具列表，因此给可能挂起的调用一个超时。

监听流在这里也属于应用程序：不会向 `AsyncModernMcpTransportContextProvider` bean 请求它，列表变更方法的项目在没有调用者的情况下列出。
命名异步现代连接的同步列表变更方法不会被调用，启动时会记录警告。

### 阻塞调用 {#blocking-calls}

解析现代连接的工具会从服务器列出它们，`ToolCallbackProvider` 契约使其成为阻塞调用，两种客户端类型都是如此。
因此它必须发生在可以阻塞的线程上。
在非阻塞线程上（如 WebFlux 应用程序的事件循环），它会失败，出现命名连接和线程的 `IllegalStateException`。

`ChatClient` 在调用启动时解析工具，因此在可以阻塞的线程上启动它：

```java
Flux<String> answer = Flux.defer(() -> chatClient.prompt(question).stream().content())
    .subscribeOn(Schedulers.boundedElastic());
```

提供者保留的列表（对于具有 `cacheScope=PUBLIC` 的 `ttlMs`）不需要请求和阻塞调用。
使用同步客户端类型时，对于超出请求生命周期的客户端保留的列表（使用 `client-scope=SHARED` 或保持其客户端的 `CUSTOM` 范围）也是如此。
工具调用本身在 Spring AI 执行工具的线程上运行，可以阻塞。

自己执行工具的应用程序也必须在可以阻塞的线程上这样做。
使用异步客户端类型时，非阻塞线程上的工具调用在任何内容发送到服务器之前失败，出现 `IllegalStateException`。
失败不是工具错误，因此不会要求模型重试。

### 连接超时 {#connect-timeout}

建立连接的时间受传输的连接超时限制，而不是 `spring.ai.mcp.client.request-timeout`。
它在 MCP Java SDK 中默认为 10 秒。
没有属性。
使用 `McpClientCustomizer<HttpClientMcpTransport.Builder>` bean 设置它，该 bean 接收连接的名称：

```java
@Bean
McpClientCustomizer<HttpClientMcpTransport.Builder> connectTimeoutCustomizer() {
    return (name, builder) -> builder.connectTimeout(Duration.ofSeconds(2));
}
```

连接超时决定请求等待其主机不响应的服务器的时长。
解析工具的第一个请求等待连接超时，然后服务器被放置 `unreachable-cool-down` 时间。
较低的连接超时缩短第一次等待。

::: info 注意
在传输构建器上设置连接超时。
通过 `customizeClient(...)` 或 `clientBuilder(...)` 在 JDK `HttpClient` 构建器上设置的连接超时会被传输的值替换。
:::

### STDIO 和其他传输 {#stdio-and-other-transports}

`spring.ai.mcp.client.stdio` 属性仅创建旧版客户端。
要通过另一个传输到达现代服务器，请定义 `List<NamedModernClientMcpTransport>` bean。
列表中的每个传输成为现代连接，同一个 `SyncMcpToolCallbackProvider` bean（`type=ASYNC` 时为 `AsyncMcpToolCallbackProvider`）返回其工具。
连接为每个请求有一个客户端，除非使用属性配置的连接具有相同的名称：然后传输采用该连接的 `client-scope`。

以下示例使用 MCP Java SDK 的 `StdioMcpClientTransport` 将现代服务器作为进程运行：

```java
@Bean
StdioMcpClientTransport filesTransport() {
    ServerParameters parameters = ServerParameters.builder("java")
        .args("-jar", "files-mcp-server.jar")
        .build();
    return StdioMcpClientTransport.builder(parameters).start();
}

@Bean
List<NamedModernClientMcpTransport> modernStdioTransports(StdioMcpClientTransport filesTransport) {
    return List.of(new NamedModernClientMcpTransport("files", filesTransport));
}
```

`start()` 在创建 bean 时生成服务器进程。
客户端不拥有其传输，因此传输是自己的 bean。
Spring 在应用程序上下文关闭时关闭它，这会结束服务器进程。

## MCP 客户端注解 {#mcp-client-annotations}

MCP 客户端 Boot Starter 自动检测并注册注解方法，用于处理各种 MCP 客户端操作：

- **@McpLogging** - 处理来自 MCP 服务器的日志消息通知
- **@McpSampling** - 处理来自 MCP 服务器的 LLM 完成采样请求
- **@McpElicitation** - 处理引出请求以从用户收集附加信息
- **@McpProgress** - 处理长时间运行操作的进度通知
- **@McpToolListChanged** - 处理服务器工具列表更改时的通知
- **@McpResourceListChanged** - 处理服务器资源列表更改时的通知
- **@McpPromptListChanged** - 处理服务器提示列表更改时的通知

使用示例：

```java
@Component
public class McpClientHandlers {

    @McpLogging(clients = "server1")
    public void handleLoggingMessage(LoggingMessageNotification notification) {
        System.out.println("Received log: " + notification.level() +
                          " - " + notification.data());
    }

    @McpSampling(clients = "server1")
    public CreateMessageResult handleSamplingRequest(CreateMessageRequest request) {
        // 处理请求并生成响应
        String response = generateLLMResponse(request);

        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-4")
            .build();
    }

    @McpProgress(clients = "server1")
    public void handleProgressNotification(ProgressNotification notification) {
        double percentage = notification.progress() * 100;
        System.out.println(String.format("Progress: %.2f%% - %s",
            percentage, notification.message()));
    }

    @McpToolListChanged(clients = "server1")
    public void handleToolListChanged(List<McpSchema.Tool> updatedTools) {
        System.out.println("Tool list updated: " + updatedTools.size() + " tools available");
        // 更新本地工具注册表
        toolRegistry.updateTools(updatedTools);
    }
}
```

注解支持同步和异步实现，可以使用 `clients` 参数为特定客户端配置：

```java
@McpLogging(clients = "server1")
public void handleServer1Logs(LoggingMessageNotification notification) {
    // 处理来自特定服务器的日志
    logToFile("server1.log", notification);
}

@McpSampling(clients = "server1")
public Mono<CreateMessageResult> handleAsyncSampling(CreateMessageRequest request) {
    return Mono.fromCallable(() -> {
        String response = generateLLMResponse(request);
        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-4")
            .build();
    }).subscribeOn(Schedulers.boundedElastic());
}
```

有关所有可用注解及其使用模式的详细信息，请参阅 [MCP 客户端注解](/spring/spring-ai/api/mcp/mcp-annotations-client)文档。

## 使用示例 {#usage-example}

将适当的 starter 依赖添加到项目，并在 `application.properties` 或 `application.yml` 中配置客户端：

```yaml
spring:
  ai:
    mcp:
      client:
        enabled: true
        name: my-mcp-client
        version: 1.0.0
        request-timeout: 30s
        type: SYNC  # 或 ASYNC 用于响应式应用程序
        sse:
          connections:
            server1:
              url: http://localhost:8080
            server2:
              url: http://otherserver:8081
        streamable-http:
          connections:
            server3:
              url: http://localhost:8083
              endpoint: /mcp
        stdio:
          root-change-notification: false
          connections:
            server1:
              command: /path/to/server
              args:
                - --port=8080
                - --mode=production
              env:
                API_KEY: your-api-key
                DEBUG: "true"
```

MCP 客户端 bean 将自动配置并可用于注入：

```java
@Autowired
private List<McpSyncClient> mcpSyncClients;  // 用于同步客户端

// 或

@Autowired
private List<McpAsyncClient> mcpAsyncClients;  // 用于异步客户端
```

当启用工具回调（默认行为）时，所有 MCP 客户端注册的 MCP 工具作为 `ToolCallbackProvider` 实例提供：

```java
@Autowired
private SyncMcpToolCallbackProvider toolCallbackProvider;
ToolCallback[] toolCallbacks = toolCallbackProvider.getToolCallbacks();
```

## 示例应用程序 {#example-applications}

- [Brave Web 搜索聊天机器人](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/web-search/brave-chatbot) - 使用模型上下文协议与 Web 搜索服务器交互的聊天机器人
- [默认 MCP 客户端 Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-default-client) - 使用默认 `spring-ai-starter-mcp-client` MCP 客户端 Boot Starter 的简单示例
- [WebFlux MCP 客户端 Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-webflux-client) - 使用 `spring-ai-starter-mcp-client-webflux` MCP 客户端 Boot Starter 的简单示例
- [现代 MCP 客户端](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-from-legacy) - 具有现代连接的同步客户端：客户端范围、采用 `ToolContext` 的注解引出和进度处理程序、列表变更处理程序，以及旧版连接旁边的现代连接
- [异步现代 MCP 客户端](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-async) - 使用 `spring.ai.mcp.client.type=ASYNC` 的相同客户端：响应式处理程序、调用者身份和响应式变更通知
- [迁移到现代协议](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration) - 旧版和现代协议上的相同票务应用程序，作为服务器和客户端，以及每次迁移中的变化

## 附加资源 {#additional-resources}

- [Spring AI 文档](https://docs.spring.io/spring-ai/reference/)
- [模型上下文协议规范](https://modelcontextprotocol.github.io/specification/)
- [Spring Boot 自动配置](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)
