# 使用 Tool Search Tool 实现动态工具发现

随着 AI 代理连接到更多服务——Slack、GitHub、Jira、MCP 服务器——工具库迅速增长。典型的多服务器设置很容易拥有 50+ 个工具，在任何对话开始之前就消耗大量 Token。更糟糕的是，当模型面对 30+ 个名称相似的工具时，工具选择准确性会下降。

**Tool Search Tool** 模式，[由 Anthropic 首创](https://www.anthropic.com/engineering/advanced-tool-use)，解决了这个问题：模型不是预先加载所有工具定义，而是按需发现工具。它最初只接收搜索工具，在需要时查询功能，并将相关工具定义扩展到上下文中。

Spring AI 的实现在 OpenAI、Anthropic 和 Gemini 模型上实现了 **34-64% 的 Token 减少**，同时保持对数百个工具的完全访问。

## 简介 {#introduction}

Tool Search Tool 扩展了 Spring AI 的[递归 Advisors](/spring/spring-ai/api/advisors-recursive) 以实现动态工具发现，可在 Spring AI 支持的**任何 LLM 提供商**上工作。

**主要优势：**

- **Token 节省** - 只有被发现的工具定义才会发送到 LLM
- **提高准确性** - 模型从更小、更相关的集合中更可靠地选择工具
- **可扩展性** - 管理数百个工具而不会导致上下文膨胀
- **可移植性** - 适用于 OpenAI、Anthropic、Gemini、Ollama 等

## 博客文章 {#blog-post}

📖 **完整教程：** [智能工具选择：使用 Spring AI 动态工具发现实现 34-64% Token 节省](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)

该博客文章涵盖了完整的实现细节、性能基准测试和高级用例。

## 快速入门 {#quick-start}

### 依赖项 {#dependencies}

使用 Spring Boot starter 进行最简单的设置（包含 Lucene 和自动配置）：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-tool-search-advisor</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-tool-search-advisor'
}
```
:::

使用 starter 后，在 `application.properties` 中启用 advisor——无需 Java 配置：

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

有关配置属性和 ToolIndex 选择选项的完整列表，请参阅 [Tool Search Tool 自动配置](/spring/spring-ai/api/tools#tool-search-tool)。

或者，仅添加库以进行手动 `@Bean` 配置：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-tool-search-advisor</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-tool-search-advisor'
}
```
:::

### 基本用法 {#basic-usage}

```java
@SpringBootApplication
public class Application {

    @Bean
    CommandLineRunner demo(ChatClient.Builder builder, ToolIndex toolIndex) {
        return args -> {
            var advisor = ToolSearchToolCallingAdvisor.builder()
                .toolIndex(toolIndex)
                .build();

            ChatClient chatClient = builder
                .defaultTools(new MyTools())  // 注册了 100 多个工具但最初不会发送到 LLM
                .defaultAdvisors(advisor)     // 激活 Tool Search Tool
                .build();

            var answer = chatClient.prompt("""
                帮我计划今天在阿姆斯特丹穿什么。
                请推荐现在营业的服装店。
                """).call().content();

            System.out.println(answer);
        };
    }

    static class MyTools {
        @Tool(description = "Get the weather for a given location at a given time")
        public String weather(String location,
            @ToolParam(description = "YYYY-MM-DDTHH:mm") String atTime) {
            // 实现
        }

        @Tool(description = "Get clothing shop names for a given location at a given time")
        public List<String> clothing(String location,
                @ToolParam(description = "YYYY-MM-DDTHH:mm") String openAtTime) {
            // 实现
        }

        @Tool(description = "Current date and time for a given location")
        public String currentTime(String location) {
            // 实现
        }

        // ... 可能还有数百个工具
    }
}
```

## 工作原理 {#how-it-works}

`ToolSearchToolCallingAdvisor` 扩展了 Spring AI 的 `ToolCallingAdvisor` 以实现动态工具发现：

![Tool Search Tool 流程](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251208/spring-ai-tool-search-tool-calling-flow.png)

1. **索引**：在对话开始时，所有注册的工具在 `ToolIndex` 中建立索引（但不发送到 LLM）
2. **初始请求**：只有 **Tool Search Tool** 定义发送到 LLM
3. **发现调用**：当 LLM 需要功能时，它使用查询调用搜索工具
4. **搜索与扩展**：`ToolIndex` 找到匹配的工具，它们的定义被添加到下一个请求中
5. **工具调用**：LLM 现在同时看到搜索工具和发现的工具定义
6. **工具执行**：发现的工具被执行并返回结果
7. **响应**：LLM 生成最终答案

## 搜索策略 {#search-strategies}

`ToolIndex` 接口支持多种搜索实现：

| 策略 | 实现 | 最适合 |
| --- | --- | --- |
| **语义** | `VectorToolIndex` | 自然语言查询、模糊匹配 |
| **关键词** | `LuceneToolIndex` | 精确术语匹配、已知工具名称 |
| **正则表达式** | `RegexToolIndex` | 工具名称模式（`get_*_data`） |

有关所有可用实现和配置选项，请参阅 [Tool Search Tool](/spring/spring-ai/api/tools#tool-search-tool)。

## 性能 {#performance}

使用 28 个工具的初步基准测试显示出显著的 Token 节省：

| 模型 | 使用 Tool Search | 不使用 | 节省 |
| --- | --- | --- | --- |
| Gemini | 2,165 tokens | 5,375 tokens | **60%** |
| OpenAI | 4,706 tokens | 7,175 tokens | **34%** |
| Anthropic | 6,273 tokens | 17,342 tokens | **64%** |

## 何时使用 {#when-to-use}

| Tool Search Tool 方法 | 传统方法 |
| --- | --- |
| 系统中有 20+ 个工具 | 小型工具库（<20 个工具） |
| 工具定义消耗 >5K tokens | 每个会话都频繁使用所有工具 |
| 构建具有多个服务器的 MCP 驱动系统 | 非常紧凑的工具定义 |
| 遇到工具选择准确性问题 |  |

## 相关文档 {#related-documentation}

- [Tool Calling 工具调用](/spring/spring-ai/api/tools)
- [递归 Advisors](/spring/spring-ai/api/advisors-recursive)
- [ChatClient](/spring/spring-ai/api/chatclient)

## 参考资料 {#references}

- [Anthropic 高级工具使用](https://www.anthropic.com/engineering/advanced-tool-use) - 原始模式描述
- [Spring AI 递归 Advisors 博客](https://spring.io/blog/2025/11/04/spring-ai-recursive-advisors) - 工具搜索实现的基础
