# MCP（Model Context Protocol 模型上下文协议）入门

MCP（Model Context Protocol 模型上下文协议）标准化了 AI 应用程序与外部工具和资源的交互方式。

Spring 作为关键贡献者很早就加入了 MCP 生态系统，帮助开发和维护[官方 MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk)，它是基于 Java 的 MCP 实现的基础。
基于这一贡献，Spring AI 通过 Boot Starter 和注解提供 MCP 支持，使构建 MCP 服务器和客户端变得简单。

## 介绍视频 {#introduction-video}

**[MCP（Model Context Protocol 模型上下文协议）介绍 - YouTube](https://www.youtube.com/watch?v=FLpS7OfD5-s)**

从这里开始了解模型上下文协议的概述，解释核心概念和架构。

## 完整教程和源代码 {#complete-tutorial-and-source-code}

**📖 博客教程：** [将您的 AI 连接到一切](https://spring.io/blog/2025/09/16/spring-ai-mcp-intro-blog)

**💻 完整源代码：** [MCP 天气示例仓库](https://github.com/tzolov/spring-ai-mcp-blogpost)

该教程涵盖了使用 Spring AI 进行 MCP 开发的要点，包括高级功能和部署模式。
以下所有代码示例均来自本教程。

## 快速入门 {#quick-start}

最快的入门方式是使用 Spring AI 基于注解的方法。以下示例来自博客教程：

### 简单的 MCP 服务器 {#simple-mcp-server}

```java
@Service
public class WeatherService {

    @McpTool(description = "Get current temperature for a location")
    public String getTemperature(
            @McpToolParam(description = "City name", required = true) String city) {
        return String.format("Current temperature in %s: 22°C", city);
    }
}
```

添加依赖项并配置：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

```properties
spring.ai.mcp.server.protocol=STREAMABLE
```

### 简单的 MCP 客户端 {#simple-mcp-client}

```java
@Bean
public CommandLineRunner demo(ChatClient chatClient, ToolCallbackProvider mcpTools) {
    return args -> {
        String response = chatClient
            .prompt("What's the weather like in Paris?")
            .tools(mcpTools)
            .call()
            .content();
        System.out.println(response);
    };
}
```

添加依赖项并配置：

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            weather-server:
              url: http://localhost:8080
```

## 学习资源 {#learning-resources}

### 实现视频 {#implementation-video}

**[Spring AI MCP（Model Context Protocol 模型上下文协议）集成 - YouTube](https://www.youtube.com/watch?v=hmEVUtulHTI)**

一个关于 Spring AI MCP 集成的视频演练，涵盖服务器和客户端实现。

## 其他示例仓库 {#additional-examples-repository}

除了教程示例外，[Spring AI Examples](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol) 仓库包含大量 MCP 实现。

### 推荐的起点 {#recommended-starting-points}

**基于注解的示例**

- [完整注解示例](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/mcp-annotations/) - 所有注解功能（客户端和服务器）
- [使用注解进行采样](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/sampling/annotations/) - 高级双向 AI（客户端和服务器）
- [MCP 天气教程](https://github.com/tzolov/spring-ai-mcp-blogpost) - 完整教程源代码（客户端和服务器）

### 按用例分类 {#by-use-case}

**天气服务：**

- [WebFlux 天气服务器](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server)
- [OAuth2 安全天气服务器](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webmvc-oauth2-server)

**数据集成：**

- [SQLite AI 聊天机器人](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/sqlite/chatbot)
- [文件系统访问服务器](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/filesystem)

**Web 集成：**

- [Brave 搜索聊天机器人](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/web-search/brave-chatbot)

**客户端示例：**

- [基本 MCP 客户端](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-default-client)
- [注解客户端](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/mcp-annotations/mcp-annotations-client)

## 社区资源 {#community-resources}

- [Awesome Spring AI](https://github.com/spring-ai-community/awesome-spring-ai) - 社区示例和资源
- [官方 MCP 规范](https://modelcontextprotocol.org/)
- [官方 MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk) - 由 Spring 团队开发的 Java SDK
- [MCP Java SDK 文档](https://modelcontextprotocol.io/sdk/java/mcp-overview)

## 参考文档 {#reference-documentation}

- [MCP 概述和架构](/spring/spring-ai/api/mcp/mcp-overview)
- [MCP 注解指南](/spring/spring-ai/api/mcp/mcp-annotations-overview)
- [Server Boot Starter](/spring/spring-ai/api/mcp/mcp-server-boot-starter-docs)
- [Client Boot Starter](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs)
