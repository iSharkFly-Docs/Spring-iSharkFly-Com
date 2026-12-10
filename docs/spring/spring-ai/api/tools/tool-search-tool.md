# Tool Search Tool {#ToolSearchTool}

随着 AI 代理连接到更多服务——Slack、GitHub、Jira、MCP 服务器——工具库迅速增长。典型的多服务器设置很容易聚合 50+ 个工具，在任何对话开始之前就消耗 **55,000+ Token**。当模型面对 30+ 个名称相似的工具时，工具选择准确性也会下降。

`ToolSearchToolCallingAdvisor` 通过用**渐进式工具公开**模式的实现替换默认的 `ToolCallingAdvisor` 来解决这个问题：工具定义按需逐步暴露给模型，而不是预先发送。在 OpenAI、Anthropic 和 Gemini 上的基准测试显示 **34-64% 的 Token 减少**，同时保持对大型工具目录的访问——有关测量和方法论，请参阅[智能工具选择博客文章](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)。

本页面是 advisor、其 `ToolIndex` 策略、配置和 Spring Boot 自动配置的参考。有关此 advisor 在更广泛的工具调用架构中的概念位置，请参阅[扩展到数百个工具](/spring/spring-ai/api/tools#scaling-to-hundreds-of-tools)。

## 工作原理 {#how-it-works}

![Tool Search Tool Calling 流程](/spring/spring-ai/images/tools/spring-ai-tool-search-tool-calling-flow.png)

`ToolSearchToolCallingAdvisor` 扩展 `ToolCallingAdvisor` 并覆盖循环的初始化和每次迭代的钩子。运行时流程：

1. **索引**——在会话开始时，所有注册的工具在配置的 `ToolIndex` 中建立索引。**不向模型发送工具定义。**
2. **初始请求**——发送给 LLM 的第一个请求只包含内置的 `toolSearchTool` 定义。
3. **发现调用**——当模型需要某种能力时，它使用自然语言查询调用 `toolSearchTool`。
4. **搜索与扩展**——`ToolIndex` 找到匹配的工具；它们的定义被附加到下一次迭代的对话中。
5. **工具调用**——模型现在配备了相关定义，发出正常的工具调用。
6. **工具执行**——`ToolCallingManager` 执行发现的工具并返回其结果。
7. **响应**——模型使用工具结果生成最终答案。

索引的工具集按会话范围限定（参见[会话范围](/spring/spring-ai/api/tools/tool-search-tool#session-scoping)）；并发对话有隔离的索引。

## 何时使用 {#when-to-use}

**适合的情况：**

- 在 `ChatClient` 上注册了 10+ 个工具。
- 每个请求的工具定义消耗超过 10K Token。
- 聚合工具目录较大的多服务器 MCP 设置。
- 大型工具集存在工具选择准确性问题的症状。

**在以下情况下坚持使用默认的 `ToolCallingAdvisor`：**

- 您的工具库很小（少于 10 个工具）。
- 每个会话都频繁使用所有工具。
- 工具定义非常紧凑（搜索往返会超过 Token 节省）。

## 安装 {#installation}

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

或直接使用库进行手动配置：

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

## 快速入门 {#quick-start}

最快的路径是自动配置——请参阅下面的 [Spring Boot 自动配置](/spring/spring-ai/api/tools/tool-search-tool#spring-boot-auto-configuration)。对于手动配置：

```java
// 1. 配置 ToolIndex（语义、关键词或正则表达式）
@Bean
ToolIndex toolIndex(VectorStore vectorStore) {
    return new VectorToolIndex(vectorStore);
}

// 2. 构建 advisor
var toolSearchAdvisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .maxResults(5)
    .build();

// 3. 在 ChatClient 上注册——工具已索引但不会预先发送到 LLM
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultTools(new MyTools())
    .defaultAdvisors(toolSearchAdvisor)
    .build();

// 4. 发出请求——通过 advisor 上下文提供会话 ID
String answer = chatClient.prompt("Help me plan what to wear today in Amsterdam")
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "user-42-session"))
    .call()
    .content();
```

## 会话范围 {#session-scoping}

`ToolSearchToolCallingAdvisor` **按会话**索引工具。会话 ID 决定请求看到哪个工具索引——这实现了多租户和多对话隔离。

调用者必须在每个请求中提供会话 ID。默认情况下，advisor 从 advisor 上下文中 `MemoryAdvisor.CONVERSATION_ID` 键下读取会话 ID：

```java
chatClient.prompt()
    .advisors(a -> a.param(MemoryAdvisor.CONVERSATION_ID, "user-42-session"))
    .user("...")
    .call()
    .content();
```

如果您的应用程序已经在不同的键下传递会话标识符——例如 `tenantId` 或 `userId`——通过 `sessionIdKeyName(...)`（或相应的属性）更改查找键：

```java
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .sessionIdKeyName("tenantId")
    .build();
```

::: info 注意
如果内存 advisor 配置了对话 ID（使用 `SessionAdvisors` 的标准模式，或已弃用的 `MessageChatMemoryAdvisor`），相同的键已经在上下文中——您通过内存设置"免费"获得会话范围。
:::

## 搜索策略 {#search-strategies}

`ToolIndex` 接口抽象了搜索实现。提供了四种开箱即用的策略：

| 策略 | 实现 | 最适合 |
| --- | --- | --- |
| **语义** | `VectorToolIndex` | 自然语言查询、模糊匹配、新颖的表述——当调用者描述他们需要什么而不是命名工具时 |
| **关键词** | `LuceneToolIndex` | 精确术语匹配、快速检索、已知词汇 |
| **正则表达式** | `RegexToolIndex` | 工具名称模式（例如 `get_*_data`）；无依赖的轻量级默认值 |
| **决策** | `DecisionToolIndex` | 从自然语言请求中选择正确的工具，当没有适用时拒绝；需要 `DecisionModel` |

### `VectorToolIndex`（语义） {#vector-tool-index}

使用基于嵌入的相似性搜索。当调用者用自然语言描述他们需要什么时最好。

```java
@Bean
ToolIndex vectorToolIndex(VectorStore vectorStore) {
    return new VectorToolIndex(vectorStore);
}
```

需要 `VectorStore` bean（例如通过 `spring-ai-starter-vector-store-pgvector`）。工具名称和描述在索引时嵌入；来自 `toolSearchTool` 的查询被嵌入并返回 top-K 匹配。

### `LuceneToolIndex`（关键词） {#lucene-tool-index}

使用 Apache Lucene 进行基于关键词的搜索。快速，不需要嵌入模型。

```java
@Bean
ToolIndex luceneToolIndex() {
    return new LuceneToolIndex();          // 默认最小分数 0.25
    // return new LuceneToolIndex(0.4f);   // 自定义最小分数阈值
}
```

低于最小分数阈值的命中被静默丢弃。提高阈值以更具选择性；降低它以更宽松。

### `RegexToolIndex`（模式） {#regex-tool-index}

对工具名称使用正则表达式模式匹配。当工具名称遵循严格的命名约定（例如 `get_*`、`**_database_**`）时有用。零额外依赖。

```java
@Bean
ToolIndex regexToolIndex() {
    return new RegexToolIndex();
}
```

未配置显式 `tool-index-type` 时的默认索引。

### `DecisionToolIndex`（决策） {#decision-tool-index}

使用[决策模型](/spring/spring-ai/api/decision)选择适合请求的工具，而不是匹配关键词或嵌入。
当请求与工具描述共享的词很少时，或当不返回工具比返回错误的工具更好时最好。

关键词和向量索引总是返回它们最接近的匹配，即使没有任何工具可以处理请求。
`DecisionToolIndex` 可以不返回任何东西。
对于每次搜索，它在单次调用中询问模型两个问题：

- 哪个工具最适合请求？
- 是否有任何工具适合请求？

如果模型对第二个答案的置信度低于适用性阈值，搜索不返回任何工具。

```java
@Bean
ToolIndex decisionToolIndex(DecisionModel decisionModel) {
    return DecisionToolIndex.builder(decisionModel)
            .applicabilityThreshold(0.5)   // 模型必须多确信某个工具适合
            .minimumRelevance(0.0)         // 丢弃概率较低的工具
            .build();
}
```

| 构建器方法 | 默认值 | 描述 |
| --- | --- | --- |
| `applicabilityThreshold(double)` | `0.5` | 模型必须多确信至少有一个工具适合。低于此值，不返回任何工具。当调用错误的工具比不调用更糟时提高它。 |
| `minimumRelevance(double)` | `0.0` | 工具需要被返回的最低概率。为零时，模型给出概率高于零的每个工具都被返回。 |
| `options(DecisionOptions)` | 模型的默认值 | 每次调用模型时发送的选项，例如模型名称。 |

每个返回的工具都有模型给它的概率作为其 `relevanceScore()`。
模型选择的工具排在第一位，除非其概率低于 `minimumRelevance`，否则会被返回。
其他工具按概率顺序排列，只有概率高于零的才会被返回。
因此，明确的请求通常返回比 `maxResults`（默认为十）更少的工具。

例如，"bill Acme Corp for last month"找到 `createInvoice`，即使它与工具没有共同的词，而"what is the capital of Peru"不返回任何工具。

还有一些需要了解的事情：

- 请求上的 `categoryFilter` 将搜索限制在名称或描述包含它的工具，当没有工具匹配时被忽略。
- 当会话只有一个工具时，只询问模型该工具是否适合，该概率成为其分数。
- 未知或空的会话不调用模型就不返回任何工具。
- 如果模型拒绝回答，不返回任何工具。

会话中的所有工具在每次搜索时都发送给模型。
这对于数十个工具效果很好，但每添加一个工具，提示词就会增长。
对于数百个工具，首先用更便宜的索引（如 `VectorToolIndex`）筛选它们，让 `DecisionToolIndex` 从筛选列表中选择。

## 配置 {#configuration}

`ToolSearchToolCallingAdvisor.Builder` 扩展 `ToolCallingAdvisor.Builder` 并添加搜索特定的选项。有关继承的设置，请参阅 [ToolCallingAdvisor 构建器选项](/spring/spring-ai/api/tools/tool-calling-advisor#builder-options)。

| 选项 | 描述 | 默认值 |
| --- | --- | --- |
| `toolIndex(ToolIndex)` | 要使用的搜索实现。 | **必需** |
| `maxResults(Integer)` | 每次 `toolSearchTool` 调用返回的最大工具引用。当为 `null` 时，由 LLM 决定（内置工具描述提示为 5）。 | `null` |
| `systemMessageSuffix(String)` | 附加到系统消息的自定义提示词后缀，以指导模型如何使用 `toolSearchTool`。 | 内置模板（参见 `DEFAULT_SYSTEM_PROMPT_SUFFIX.md`） |
| `referenceToolNameAccumulation(boolean)` | 当为 `true` 时，在所有先前 `toolSearchTool` 调用中发现的工具名称被累积并注入。当为 `false` 时，只使用最近回合的结果（包括该回合内的所有并行 `toolSearchTool` 调用）。 | `true` |
| `sessionIdKeyName(String)` | 用于查找对话/会话 ID 的 advisor 上下文键。 | `MemoryAdvisor.CONVERSATION_ID` |
| `evictionStrategy(ToolIndexEvictionStrategy)` | 确定何时释放会话工具索引。参见[索引驱逐](/spring/spring-ai/api/tools/tool-search-tool#index-eviction)。 | `LruEvictionStrategy(1000)` |

## `ToolIndex` API {#tool-index-api}

`ToolIndex` 接口及其配套类型（`ToolSearchRequest`、`ToolSearchResponse`、`ToolReference`）位于 `spring-ai-tool-search-tool` 模块的 `org.springframework.ai.tool.toolsearch` 下。内置实现（`LuceneToolIndex`、`VectorToolIndex`、`RegexToolIndex`）也在此模块中。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-tool-search-tool</artifactId>
</dependency>
```

```java
public interface ToolIndex {

    void indexTool(String sessionId, ToolReference toolReference);

    /** 默认实现循环调用 indexTool。 */
    void indexTools(String sessionId, List<ToolReference> toolReferences);

    ToolSearchResponse search(ToolSearchRequest request);

    void clearIndex(String sessionId);
}
```

每个操作都按 `sessionId` 范围限定。当您需要自定义搜索策略时直接实现 `ToolIndex`——例如，具有基于角色过滤的数据库支持目录，或缓存的远程工具注册表。

## 索引驱逐 {#index-eviction}

每会话工具索引消耗内存。`ToolIndexEvictionStrategy` 决定何时释放它们。

默认情况下（`LruEvictionStrategy(1000)`），保留最多 1,000 个活动会话，一旦超过上限就驱逐最近最少使用的会话。调用 `advisor.evictSession(sessionId)` 以急切地释放会话（例如在注销时）。

驱逐在每个请求上惰性评估——不需要后台线程。

提供了五种内置策略：

| 策略 | 行为 |
| --- | --- |
| `LruEvictionStrategy(maxSessions)`（**默认**） | 一旦活动会话数超过 `maxSessions` 就驱逐最近最少使用的会话。 |
| `NeverEvictStrategy.INSTANCE` | 从不自动驱逐；索引持续存在直到显式调用 `evictSession()`。 |
| `AlwaysEvictStrategy.INSTANCE` | 在每个请求之前清除会话的索引，强制每回合完全重新索引。用于测试或工具集每个请求都更改时。 |
| `TtlEvictionStrategy(duration)` | 驱逐最后访问时间超过给定 TTL 的会话。 |
| `CompositeEvictionStrategy(strategies...)` | 委托给多个策略；如果**任何**委托请求，则驱逐会话。 |

```java
// 默认：1000 个会话的 LRU 上限——无需配置
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .build();

// 从不驱逐——自己管理会话生命周期
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(NeverEvictStrategy.INSTANCE)
    .build();

// 总是驱逐——每个请求重新索引（用于测试）
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(AlwaysEvictStrategy.INSTANCE)
    .build();

// 自定义上限的 LRU
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new LruEvictionStrategy(200))
    .build();

// 驱逐空闲超过 30 分钟的会话
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new TtlEvictionStrategy(Duration.ofMinutes(30)))
    .build();

// 组合：TTL + LRU 上限
var advisor = ToolSearchToolCallingAdvisor.builder()
    .toolIndex(toolIndex)
    .evictionStrategy(new CompositeEvictionStrategy(
        new TtlEvictionStrategy(Duration.ofMinutes(30)),
        new LruEvictionStrategy(200)))
    .build();
```

## Spring Boot 自动配置 {#spring-boot-auto-configuration}

`spring-ai-starter-tool-search-advisor` starter 提供零样板设置。使用单个属性启用它：

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
```

启用时，自动配置：

- 注册一个类型为 `ToolCallingAdvisor.Builder<?>` 的 `ToolSearchToolCallingAdvisor.Builder` bean。由于默认构建器上的 `@ConditionalOnMissingBean` 保护，这透明地替换默认的 `ToolCallingAdvisor`——无需更改 `ChatClient` 的代码。有关底层机制，请参阅[自定义 ToolAdvisor：自动配置集成](/spring/spring-ai/api/tools#custom-tool-advisor-autoconfig)。
- 除非您的应用程序显式声明，否则自动注册 `ToolIndex` bean。

### `ToolIndex` 自动选择 {#tool-index-auto-selection}

设置 `spring.ai.chat.client.tool-search-advisor.tool-index-type` 以选择实现：

| 值 | 实现 | 要求 |
| --- | --- | --- |
| `regex`（**默认**） | `RegexToolIndex` | 无额外依赖 |
| `lucene` | `LuceneToolIndex` | 类路径上有 `org.apache.lucene:lucene-core`（starter 中捆绑） |
| `vector` | `VectorToolIndex` | 应用程序上下文中有 `VectorStore` bean |
| `decision` | `DecisionToolIndex` | 应用程序上下文中有 `DecisionModel` bean |

应用程序声明的自定义 `ToolIndex` bean 总是优先——`@ConditionalOnMissingBean` 跳过自动配置的那个。

### 配置属性参考 {#properties-reference}

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| `spring.ai.chat.client.tool-search-advisor.enabled` | 启用 advisor。当为 `true` 时替换默认的 `ToolCallingAdvisor`。 | `false` |
| `spring.ai.chat.client.tool-search-advisor.tool-index-type` | `ToolIndex` 实现：`regex`、`lucene`、`vector` 或 `decision`。 | `regex` |
| `spring.ai.chat.client.tool-search-advisor.max-results` | 每次搜索调用返回的最大工具引用。`null` 使用内置默认值。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.system-message-suffix` | 附加到系统消息的自定义提示词后缀。`null` 使用内置模板。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.reference-tool-name-accumulation` | 当为 `true` 时，在所有搜索回合中累积工具名称；当为 `false` 时，只保留最近的回合（包括其中的所有并行调用）。 | `true` |
| `spring.ai.chat.client.tool-search-advisor.session-id-key-name` | 携带对话/会话 ID 的 advisor 上下文键。 | `chat_memory_conversation_id` |
| `spring.ai.chat.client.tool-search-advisor.advisor-order` | 此 advisor 在 advisor 链中的位置。 | `HIGHEST_PRECEDENCE + 300` |
| `spring.ai.chat.client.tool-search-advisor.eviction.lru-max-sessions` | LRU 驱逐策略保留的最大活动会话数。 | `1000` |
| `spring.ai.chat.client.tool-search-advisor.eviction.ttl` | 空闲会话的 TTL。设置时，使用复合 LRU+TTL 策略。接受 `java.time.Duration` 字符串（例如 `30m`、`1h`）。 | `null` |
| `spring.ai.chat.client.tool-search-advisor.lucene.min-score-threshold` | 要包含的命中的最小 Lucene 分数。当 `tool-index-type=lucene` 时适用。 | `0.25` |
| `spring.ai.chat.client.tool-search-advisor.decision.applicability-threshold` | 决策模型必须多确信至少有一个工具适合才返回任何工具。当 `tool-index-type=decision` 时适用。 | `0.5` |
| `spring.ai.chat.client.tool-search-advisor.decision.minimum-relevance` | 工具需要被返回的最低概率。当 `tool-index-type=decision` 时适用。 | `0.0` |

### 示例配置 {#example-configurations}

**带自定义阈值和 TTL 驱逐的 Lucene：**

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=lucene
spring.ai.chat.client.tool-search-advisor.lucene.min-score-threshold=0.4
spring.ai.chat.client.tool-search-advisor.eviction.ttl=30m
```

**向量搜索（需要 `VectorStore` bean）：**

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=vector
```

**仅当模型确信某个工具适合时才返回工具的决策索引（需要 `DecisionModel` bean）：**

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=decision
spring.ai.chat.client.tool-search-advisor.decision.applicability-threshold=0.7
```

**多租户部署的自定义会话 ID 键：**

```properties
spring.ai.chat.client.tool-search-advisor.enabled=true
spring.ai.chat.client.tool-search-advisor.tool-index-type=vector
spring.ai.chat.client.tool-search-advisor.session-id-key-name=tenantId
```

## 另请参阅 {#see-also}

- [Tool Calling：扩展到数百个工具](/spring/spring-ai/api/tools#scaling-to-hundreds-of-tools)——概念概述
- [ToolCallingAdvisor](/spring/spring-ai/api/tools/tool-calling-advisor)——基类和继承的构建器选项
- [Tool Call 确认：Tool Search Tool](/spring/spring-ai/api/tools/tool-call-confirmation#tool-search)——在需要用户确认的公开工具上暂停
- [智能工具选择：34-64% Token 节省](https://spring.io/blog/2025/12/11/spring-ai-tool-search-tools-tzolov)（2025 年 12 月）——基准测试和方法论
- [动态工具发现指南](/spring/spring-ai/guides/dynamic-tool-search)——实践示例
