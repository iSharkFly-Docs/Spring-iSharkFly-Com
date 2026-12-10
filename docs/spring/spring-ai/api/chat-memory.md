# Chat Memory {#ChatMemory}

::: warning 警告
`ChatMemory` API、其存储库、`MessageChatMemoryAdvisor` 及其自动配置自 2.1.0 起弃用，将在 3.0.0 中移除。
请改用 [Session Memory](/spring/spring-ai/api/session)；[chat-memory-migration](#chat-memory-migration) 将一个映射到另一个。
Cassandra、Neo4j、MongoDB 和 Redis 的 session stores，以及 HSQLDB、Oracle 和 SQLite 的 session dialects，计划在 3.0.0 之前完成，届时弃用的模块将被移除。
`VectorStoreChatMemoryAdvisor` 未弃用。
:::

大型语言模型 (LLMs) 是无状态的，意味着它们不保留有关先前交互的信息。当您想要在多次交互中维护上下文或状态时，这可能是一个限制。为了解决这个问题，Spring AI 提供了聊天内存功能，允许您在与 LLM 的多次交互中存储和检索信息。

`ChatMemory` 抽象允许您实现各种类型的内存以支持不同的用例。消息的底层存储由 `ChatMemoryRepository` 处理，其唯一职责是存储和检索消息。由 `ChatMemory` 实现决定保留哪些消息以及何时删除它们。策略示例可能包括保留最后 N 条消息、保留一定时间段内的消息或保留消息直到达到某个 token 限制。

在选择内存类型之前，了解聊天内存和聊天历史之间的区别至关重要。

- **聊天内存**。大型语言模型保留并用于在整个对话中维护上下文感知的信息。
- **聊天历史**。整个对话历史，包括用户和模型之间交换的所有消息。

`ChatMemory` 抽象旨在管理*聊天内存*。它允许您存储和检索与当前对话上下文相关的消息。但是，它不是存储*聊天历史*的最佳选择。如果您需要维护所有交换消息的完整记录，您应该考虑使用不同的方法，例如依赖 Spring Data 进行完整聊天历史的高效存储和检索。

## 快速入门 {#quick-start}

Spring AI 自动配置一个 `ChatMemory` bean，您可以直接在应用程序中使用。默认情况下，它使用内存存储库来存储消息（`InMemoryChatMemoryRepository`）和 `MessageWindowChatMemory` 实现来管理对话历史。如果已配置不同的存储库（例如 Cassandra、JDBC 或 Neo4j），Spring AI 将改用它。

```java
@Autowired
ChatMemory chatMemory;
```

以下部分将进一步描述 Spring AI 中可用的不同内存类型和存储库。

## 使用对话 ID {#working-with-conversation-ids}

每个聊天内存操作都以对话 ID 为键。
`ChatMemory` 和 `ChatMemoryRepository` 抽象使用此标识符来决定读取、追加或删除哪个对话，并且必须始终显式提供。

对话 ID 是限定对话范围的唯一标识。
消息针对提供的确切对话 ID 进行存储和检索，因此如何分配这些 ID 决定了交互是分组在一起还是分开保存。

在多用户应用程序中，使对话 ID 对每个用户唯一（如果用户可以有多个对话，则对每个对话也唯一），以便每个用户的消息保留在自己的对话中。
一种常见方法是在服务器端从当前用户或会话派生 ID，而不是使用固定或共享值：

```java
// 从当前用户/会话构建对话 ID，以便每个
// 用户的消息保留在自己的对话中。
String conversationId = currentUser.getId() + ":" + httpSession.getId();

chatClient.prompt()
    .user(userInput)
    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, conversationId))
    .call()
    .content();
```

随着应用程序的增长，一些做法有助于保持对话有序：

- 为每个用户分配一个不同的对话 ID，当单个用户可以持有多个对话时，也为每个对话分配。
- 在服务器端从用户或会话派生对话 ID，而不是跨用户重用固定值。
- 列出或删除对话时，对属于当前用户的对话 ID 进行操作，而不是跨所有对话 ID。

## 内存类型 {#memory-types}

`ChatMemory` 抽象允许您实现各种类型的内存以适应不同的用例。内存类型的选择可以显著影响应用程序的性能和行为。本节描述 Spring AI 提供的内置内存类型及其特性。

### Message Window Chat Memory {#message-window-chat-memory}

`MessageWindowChatMemory` 维护一个最多指定最大大小的消息滑动窗口。当消息数量超过最大值时，较旧的消息被驱逐，同时始终保留 `SystemMessage` 实例。默认窗口大小为 20 条消息。

```java
MessageWindowChatMemory memory = MessageWindowChatMemory.builder()
    .maxMessages(10)
    .build();
```

这是 Spring AI 用于自动配置 `ChatMemory` bean 的默认消息类型。

#### 轮次边界驱逐 {#turn-boundary-eviction}

当需要驱逐时，`MessageWindowChatMemory` 总是删除整个轮次而不是在轮次中间切断。*轮次*从 `UserMessage` 开始，包括所有后续的 assistant 回复、工具调用和工具响应，直到下一个 `UserMessage`。如果原始驱逐点落在非用户消息上（例如，工具调用交换中间的 assistant 回复），切点向前推进到下一个 `UserMessage`，以便保留的窗口始终从完整的轮次开始。

这意味着 `maxMessages` 是存储消息数量的*上限*——当需要对齐以找到下一个轮次边界时，实际数量可能略低。

::: info 注意
如果 `maxMessages` 小于单个完整轮次（例如，超过窗口大小的多步工具调用交换），所有非系统消息可能会被驱逐，直到添加新的 `UserMessage`。将 `maxMessages` 设置得足够大以容纳您用例的至少一个代表性轮次。
:::

## 内存存储 {#memory-storage}

Spring AI 提供 `ChatMemoryRepository` 抽象用于存储聊天内存。本节描述 Spring AI 提供的内置存储库以及如何使用它们，但您也可以根据需要实现自己的存储库。

### In-Memory Repository {#in-memory-repository}

`InMemoryChatMemoryRepository` 使用 `ConcurrentHashMap` 在内存中存储消息。

默认情况下，如果没有配置其他存储库，Spring AI 会自动配置一个类型为 `InMemoryChatMemoryRepository` 的 `ChatMemoryRepository` bean，您可以直接在应用程序中使用。

```java
@Autowired
ChatMemoryRepository chatMemoryRepository;
```

如果您更愿意手动创建 `InMemoryChatMemoryRepository`，可以这样做：

```java
ChatMemoryRepository repository = new InMemoryChatMemoryRepository();
```

### JdbcChatMemoryRepository {#jdbcchatmemoryrepository}

`JdbcChatMemoryRepository` 是一个内置实现，使用 JDBC 在关系数据库中存储消息。它开箱即用地支持多种数据库，适用于需要聊天内存持久存储的应用程序。

消息按升序（从最旧到最新）检索，这是 LLM 对话历史的预期格式。排序由记录每条消息在其对话中位置的 `sequence_id` 列维护。每条消息还存储创建 `timestamp`，在消息元数据中以 `JdbcChatMemoryRepository.CONVERSATION_TS` 键作为 `java.time.Instant` 公开，以便应用程序可以显示消息的创建时间。

::: warning 警告
**`JdbcChatMemoryRepository` 不支持工具调用消息。**
包含工具调用的 `AssistantMessage` 实例和 `ToolResponseMessage` 实例在保存时被静默过滤掉，不会出现在检索的对话历史中。
如果您的应用程序使用工具调用，请使用带有 [JDBC session repository](/spring/spring-ai/api/session/jdbc) 的 [Session Memory](/spring/spring-ai/api/session)，它可以持久化所有消息类型。
:::

首先，将以下依赖项添加到您的项目：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-chat-memory-repository-jdbc</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-chat-memory-repository-jdbc'
}
```
:::

Spring AI 为 `JdbcChatMemoryRepository` 提供自动配置，您可以直接在应用程序中使用。

```java
@Autowired
JdbcChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果您更愿意手动创建 `JdbcChatMemoryRepository`，可以通过提供 `JdbcTemplate` 实例和 `JdbcChatMemoryRepositoryDialect` 来完成：

```java
ChatMemoryRepository chatMemoryRepository = JdbcChatMemoryRepository.builder()
    .jdbcTemplate(jdbcTemplate)
    .dialect(new PostgresChatMemoryRepositoryDialect())
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 读取消息时间戳 {#reading-message-timestamps}

每条存储的消息都记录了其创建时间。时间戳在消息元数据中以 `JdbcChatMemoryRepository.CONVERSATION_TS` 键作为 `java.time.Instant` 可用，这对于在 UI 中显示消息时间很有用：

```java
List<Message> messages = chatMemory.get(conversationId);
for (Message message : messages) {
    Instant createdAt = (Instant) message.getMetadata().get(JdbcChatMemoryRepository.CONVERSATION_TS);
}
```

再次保存对话时，时间戳会被保留，因此消息在对话的整个生命周期中保持其原始创建时间。

#### 支持的数据库和 Dialect 抽象 {#supported-databases-and-dialect-abstraction}

Spring AI 通过 dialect 抽象支持多种关系数据库。以下数据库开箱即用：

- PostgreSQL
- MySQL / MariaDB
- SQL Server
- HSQLDB
- Oracle Database

使用 `JdbcChatMemoryRepositoryDialect.from(DataSource)` 时可以从 JDBC URL 自动检测正确的 dialect。您可以通过实现 `JdbcChatMemoryRepositoryDialect` 接口来扩展对其他数据库的支持。

#### 配置属性 {#configuration-properties}

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| `spring.ai.chat.memory.repository.jdbc.initialize-schema` | 控制何时初始化 schema。值：`embedded`（默认）、`always`、`never`。 | `embedded` |
| `spring.ai.chat.memory.repository.jdbc.schema` | 用于初始化的 schema 脚本位置。支持 `classpath:` URL 和平台占位符。 | `classpath:org/springframework/ai/chat/memory/repository/jdbc/schema-@@platform@@.sql` |
| `spring.ai.chat.memory.repository.jdbc.platform` | 如果使用 @@platform@@ 占位符，在初始化脚本中使用的平台。 | *自动检测* |

#### Schema 初始化 {#schema-initialization}

自动配置将在启动时自动创建 `SPRING_AI_CHAT_MEMORY` 表，使用针对您数据库的特定供应商 SQL 脚本。默认情况下，schema 初始化仅对嵌入式数据库（H2、HSQL、Derby 等）运行。

::: info 注意
从 2.0.0 开始，schema 添加了一个确定消息排序的 `sequence_id` 列，与现有的 `timestamp` 列（现在通过消息元数据公开）并列。升级现有应用程序需要添加新列；有关迁移步骤，请参见[升级说明](/spring/spring-ai/upgrade-notes)。
:::

您可以使用 `spring.ai.chat.memory.repository.jdbc.initialize-schema` 属性控制 schema 初始化：

```properties
spring.ai.chat.memory.repository.jdbc.initialize-schema=embedded # 仅用于嵌入式数据库（默认）
spring.ai.chat.memory.repository.jdbc.initialize-schema=always   # 始终初始化
spring.ai.chat.memory.repository.jdbc.initialize-schema=never    # 从不初始化（与 Flyway/Liquibase 一起使用时有用）
```

要覆盖 schema 脚本位置，请使用：

```properties
spring.ai.chat.memory.repository.jdbc.schema=classpath:/custom/path/schema-mysql.sql
```

#### 扩展 Dialects {#extending-dialects}

要添加对新数据库的支持，请实现 `JdbcChatMemoryRepositoryDialect` 接口并提供选择、插入和删除消息的 SQL。然后您可以将自定义 dialect 传递给存储库构建器。

```java
ChatMemoryRepository chatMemoryRepository = JdbcChatMemoryRepository.builder()
    .jdbcTemplate(jdbcTemplate)
    .dialect(new MyCustomDbDialect())
    .build();
```

### CassandraChatMemoryRepository {#cassandrachatmemoryrepository}

`CassandraChatMemoryRepository` 使用 Apache Cassandra 存储消息。它适用于需要聊天内存持久存储的应用程序，特别是在可用性、持久性、规模以及利用生存时间 (TTL) 功能方面。

`CassandraChatMemoryRepository` 具有时间序列 schema，保留所有过去聊天窗口的记录，对治理和审计很有价值。建议将生存时间设置为某个值，例如三年。

消息按时间戳升序（从最旧到最新）检索，这是 LLM 对话历史的预期格式。

要使用 `CassandraChatMemoryRepository`，首先将依赖项添加到您的项目：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-chat-memory-repository-cassandra</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-chat-memory-repository-cassandra'
}
```
:::

Spring AI 为 `CassandraChatMemoryRepository` 提供自动配置，您可以直接在应用程序中使用。

```java
@Autowired
CassandraChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果您更愿意手动创建 `CassandraChatMemoryRepository`，可以通过提供 `CassandraChatMemoryRepositoryConfig` 实例来完成：

```java
ChatMemoryRepository chatMemoryRepository = CassandraChatMemoryRepository
    .create(CassandraChatMemoryRepositoryConfig.builder().withCqlSession(cqlSession));

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 配置属性 {#configuration-properties-2}

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| `spring.cassandra.contactPoints` | 用于启动集群发现的主机 | `127.0.0.1` |
| `spring.cassandra.port` | 要连接的 Cassandra 原生协议端口 | `9042` |
| `spring.cassandra.localDatacenter` | 要连接的 Cassandra 数据中心 | `datacenter1` |
| `spring.ai.chat.memory.cassandra.time-to-live` | Cassandra 中写入消息的生存时间 (TTL) |  |
| `spring.ai.chat.memory.cassandra.keyspace` | Cassandra keyspace | `springframework` |
| `spring.ai.chat.memory.cassandra.messages-column` | 消息的 Cassandra 列名 | `springframework` |
| `spring.ai.chat.memory.cassandra.table` | Cassandra 表 | `ai_chat_memory` |
| `spring.ai.chat.memory.cassandra.initialize-schema` | 是否在启动时初始化 schema。 | `true` |

#### Schema 初始化 {#schema-initialization-2}

自动配置将自动创建 `ai_chat_memory` 表。

您可以通过将 `spring.ai.chat.memory.repository.cassandra.initialize-schema` 属性设置为 `false` 来禁用 schema 初始化。

::: warning 警告
**`CassandraChatMemoryRepository` 不支持工具调用消息。**
包含工具调用的 `AssistantMessage` 实例和 `ToolResponseMessage` 实例在保存时被静默过滤掉，不会出现在检索的对话历史中。
如果您的应用程序使用工具调用，请使用带有 [JDBC session repository](/spring/spring-ai/api/session/jdbc) 的 [Session Memory](/spring/spring-ai/api/session)，它可以持久化所有消息类型。
:::

### Neo4j ChatMemoryRepository {#neo4j-chatmemoryrepository}

`Neo4jChatMemoryRepository` 是一个内置实现，使用 Neo4j 将聊天消息作为节点和关系存储在属性图数据库中。它适用于想要利用 Neo4j 的图功能进行聊天内存持久化的应用程序。

消息按消息索引升序（从最旧到最新）检索，这是 LLM 对话历史的预期格式。

首先，将以下依赖项添加到您的项目：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-chat-memory-repository-neo4j</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-chat-memory-repository-neo4j'
}
```
:::

Spring AI 为 `Neo4jChatMemoryRepository` 提供自动配置，您可以直接在应用程序中使用。

```java
@Autowired
Neo4jChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果您更愿意手动创建 `Neo4jChatMemoryRepository`，可以通过提供 Neo4j `Driver` 实例来完成：

```java
ChatMemoryRepository chatMemoryRepository = Neo4jChatMemoryRepository.builder()
    .driver(driver)
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 配置属性 {#configuration-properties-3}

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| `spring.ai.chat.memory.repository.neo4j.session-label` | 存储对话会话的节点标签 | `Session` |
| `spring.ai.chat.memory.repository.neo4j.message-label` | 存储消息的节点标签 | `Message` |
| `spring.ai.chat.memory.repository.neo4j.tool-call-label` | 存储工具调用的节点标签（例如在 Assistant Messages 中） | `ToolCall` |
| `spring.ai.chat.memory.repository.neo4j.metadata-label` | 存储消息元数据的节点标签 | `Metadata` |
| `spring.ai.chat.memory.repository.neo4j.tool-response-label` | 存储工具响应的节点标签 | `ToolResponse` |
| `spring.ai.chat.memory.repository.neo4j.media-label` | 存储与消息关联的媒体的节点标签 | `Media` |

::: info 注意
标签值必须是有效的 Neo4j 标识符：它们必须以字母或下划线开头，只包含字母、数字或下划线。
提供不满足这些要求的值将导致在应用程序启动时抛出 `IllegalArgumentException`。
:::

#### 索引初始化 {#index-initialization}

Neo4j 存储库将自动确保为对话 ID 和消息索引创建索引以优化性能。如果您使用自定义标签，也会为这些标签创建索引。不需要 schema 初始化，但您应确保您的 Neo4j 实例可供应用程序访问。

### CosmosDBChatMemoryRepository {#cosmosdbchatmemoryrepository}

`CosmosDBChatMemoryRepository` 聊天内存存储库支持作为由 Azure Cosmos DB 团队维护的外部模块提供。有关更多信息，请参阅[相关文档](https://azurecosmosdb.github.io/spring-ai/docs/chat-memory.html)。

### MongoChatMemoryRepository {#mongochatmemoryrepository}

`MongoChatMemoryRepository` 是一个内置实现，使用 MongoDB 存储消息。它适用于需要灵活、面向文档的数据库进行聊天内存持久化的应用程序。

消息按时间戳升序（从最旧到最新）检索，这是 LLM 对话历史的预期格式。此排序在所有聊天内存存储库实现中是一致的。

::: warning 警告
**`MongoChatMemoryRepository` 不支持工具调用消息。**
包含工具调用的 `AssistantMessage` 实例和 `ToolResponseMessage` 实例在保存时被静默过滤掉，不会出现在检索的对话历史中。
如果您的应用程序使用工具调用，请使用带有 [JDBC session repository](/spring/spring-ai/api/session/jdbc) 的 [Session Memory](/spring/spring-ai/api/session)，它可以持久化所有消息类型。
:::

首先，将以下依赖项添加到您的项目：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-chat-memory-repository-mongodb</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-chat-memory-repository-mongodb'
}
```
:::

Spring AI 为 `MongoChatMemoryRepository` 提供自动配置，您可以直接在应用程序中使用。

```java
@Autowired
MongoChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果您更愿意手动创建 `MongoChatMemoryRepository`，可以通过提供 `MongoTemplate` 实例来完成：

```java
ChatMemoryRepository chatMemoryRepository = MongoChatMemoryRepository.builder()
    .mongoTemplate(mongoTemplate)
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 配置属性 {#configuration-properties-4}

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| `spring.ai.chat.memory.repository.mongo.create-indices` | 是否在启动时自动创建或重新创建索引。注意：更改 TTL 值将删除 TTL 索引并重新创建它 | `false` |
| `spring.ai.chat.memory.repository.mongo.ttl` | MongoDB 中写入消息的生存时间 (TTL)，以秒为单位。如果未设置，消息将无限期存储。 | `0` |

#### 集合初始化 {#collection-initialization}

自动配置将在启动时自动创建 `ai_chat_memory` 集合（如果它尚不存在）。

### RedisChatMemoryRepository {#redischatmemoryrepository}

`RedisChatMemoryRepository` 是一个内置实现，使用 Redis Stack（带有 Redis Query Engine 和 RedisJSON）存储聊天消息。
它适用于需要高性能、低延迟聊天内存持久化，具有可选 TTL（生存时间）支持和高级查询功能的应用程序。

存储库将消息存储为 JSON 文档并创建搜索索引以进行高效查询。
它还通过 `AdvancedRedisChatMemoryRepository` 接口提供扩展的查询功能，用于按内容、类型、时间范围和元数据搜索消息。

消息按时间戳升序（从最旧到最新）检索，这是 LLM 对话历史的预期格式。

首先，将以下依赖项添加到您的项目：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-chat-memory-repository-redis</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-chat-memory-repository-redis'
}
```
:::

Spring AI 为 `RedisChatMemoryRepository` 提供自动配置，您可以直接在应用程序中使用。

```java
@Autowired
RedisChatMemoryRepository chatMemoryRepository;

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

如果您更愿意手动创建 `RedisChatMemoryRepository`，可以通过提供 `RedisClient` 客户端来完成：

```java
RedisClient jedisClient = RedisClient.builder().hostAndPort("localhost", 6379).build();

ChatMemoryRepository chatMemoryRepository = RedisChatMemoryRepository.builder()
    .jedisClient(jedisClient)
    .indexName("my-chat-index")
    .keyPrefix("my-chat:")
    .timeToLive(Duration.ofHours(24))
    .build();

ChatMemory chatMemory = MessageWindowChatMemory.builder()
    .chatMemoryRepository(chatMemoryRepository)
    .maxMessages(10)
    .build();
```

#### 配置属性 {#configuration-properties-5}

|   |   |   |
| --- | --- | --- |
| 属性 | 描述 | 默认值 |
| `spring.ai.chat.memory.repository.redis.host` | Redis 服务器主机 | `localhost` |
| `spring.ai.chat.memory.repository.redis.port` | Redis 服务器端口 | `6379` |
| `spring.ai.chat.memory.repository.redis.username` | Redis ACL 用户名 | *无* |
| `spring.ai.chat.memory.repository.redis.password` | Redis 服务器密码 | *无* |
| `spring.ai.chat.memory.repository.redis.index-name` | Redis 搜索索引名称 | `chat-memory-idx` |
| `spring.ai.chat.memory.repository.redis.key-prefix` | 聊天内存条目的键前缀 | `chat-memory:` |
| `spring.ai.chat.memory.repository.redis.time-to-live` | 聊天内存条目的生存时间（例如 `24h`、`30d`） | *不过期* |
| `spring.ai.chat.memory.repository.redis.initialize-schema` | 是否在启动时初始化 Redis schema | `true` |
| `spring.ai.chat.memory.repository.redis.max-conversation-ids` | 返回的最大对话 ID 数量 | `1000` |
| `spring.ai.chat.memory.repository.redis.max-messages-per-conversation` | 每个对话返回的最大消息数量 | `1000` |

#### 高级查询 {#advanced-querying}

`RedisChatMemoryRepository` 还实现了 `AdvancedRedisChatMemoryRepository`，提供扩展的查询功能：

```java
// 转换以访问高级功能
AdvancedRedisChatMemoryRepository advancedRepo = (AdvancedRedisChatMemoryRepository) chatMemoryRepository;

// 按类型在所有对话中查找消息
List<MessageWithConversation> userMessages = advancedRepo.findByType(MessageType.USER, 100);

// 查找包含特定内容的消息
List<MessageWithConversation> results = advancedRepo.findByContent("Spring AI", 50);

// 在时间范围内查找消息
List<MessageWithConversation> recentMessages = advancedRepo.findByTimeRange(
    conversationId,
    Instant.now().minus(Duration.ofHours(1)),
    Instant.now(),
    100
);

// 按元数据查找消息
List<MessageWithConversation> priorityMessages = advancedRepo.findByMetadata("priority", "high", 50);

// 执行自定义 Redis 查询
List<MessageWithConversation> customResults = advancedRepo.executeQuery("@type:USER @content:Redis", 100);
```

#### 元数据字段索引 {#metadata-field-indexing}

要启用对自定义元数据字段的高效查询，您可以配置元数据字段定义：

```properties
spring.ai.chat.memory.repository.redis.metadata-fields[0].name=priority
spring.ai.chat.memory.repository.redis.metadata-fields[0].type=tag
spring.ai.chat.memory.repository.redis.metadata-fields[1].name=score
spring.ai.chat.memory.repository.redis.metadata-fields[1].type=numeric
spring.ai.chat.memory.repository.redis.metadata-fields[2].name=category
spring.ai.chat.memory.repository.redis.metadata-fields[2].type=tag
```

支持的字段类型有：`tag`（用于精确匹配过滤）、`text`（用于全文搜索）和 `numeric`（用于范围查询）。

#### Schema 初始化 {#schema-initialization-3}

自动配置将在启动时自动创建 Redis 搜索索引（如果它尚不存在）。
您可以通过设置 `spring.ai.chat.memory.repository.redis.initialize-schema=false` 来禁用此行为。

#### 要求 {#requirements}

- Redis Stack 7.0 或更高版本（包括 Redis Query Engine 和 RedisJSON 模块）
- Jedis 客户端库（作为依赖项包含）

## ChatClient 中的内存 {#memory-in-chat-client}

使用 ChatClient API 时，您可以提供 `ChatMemory` 实现以在多次交互中维护对话上下文。

Spring AI 提供了一些内置 Advisors，您可以根据需要使用它们来配置 `ChatClient` 的内存行为。

::: warning 警告
目前，执行工具调用时与大型语言模型交换的中间消息不会存储在内存中。这是当前实现的限制，将在未来版本中解决。如果您需要存储这些消息，请参阅[用户控制的工具执行](/spring/spring-ai/api/tools#user-controlled-tool-execution)的说明。
:::

- `MessageChatMemoryAdvisor`。此 advisor 使用提供的 `ChatMemory` 实现管理对话内存。在每次交互中，它从内存中检索对话历史并将其作为消息集合包含在提示中。
- `VectorStoreChatMemoryAdvisor`。此 advisor 使用提供的 `VectorStore` 实现管理对话内存。在每次交互中，它从 vector store 检索对话历史并将其作为纯文本附加到系统消息。

例如，如果您想将 `MessageWindowChatMemory` 与 `MessageChatMemoryAdvisor` 一起使用，可以这样配置：

```java
ChatMemory chatMemory = MessageWindowChatMemory.builder().build();

ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();
```

调用 `ChatClient` 时，内存将由 `MessageChatMemoryAdvisor` 自动管理。对话历史将根据指定的对话 ID 从内存中检索。

::: warning 重要
`ChatMemory.CONVERSATION_ID` 参数对于所有内存 advisors 是**必需的**。省略此参数的调用将在运行时抛出 `IllegalArgumentException`。没有默认的对话 ID。
:::

```java
String conversationId = "007";

chatClient.prompt()
    .user("Do I have license to code?")
    .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, conversationId))
    .call()
    .content();
```

### VectorStoreChatMemoryAdvisor {#vectorstorechatmemoryadvisor}

#### 自定义模板 {#custom-template}

`VectorStoreChatMemoryAdvisor` 使用默认模板用检索的对话内存增强系统消息。您可以通过 `.promptTemplate()` 构建器方法提供自己的 `PromptTemplate` 对象来自定义此行为。

::: info 注意
这里提供的 `PromptTemplate` 自定义 advisor 如何将检索的内存与系统消息合并。这与在 `ChatClient` 本身上配置 `TemplateRenderer`（使用 `.templateRenderer()`）不同，后者影响 advisor 运行**之前**初始用户/系统提示内容的渲染。有关客户端级别模板渲染的更多详细信息，请参阅 [ChatClient Prompt Templates](/spring/spring-ai/api/chatclient#_prompt_templates)。
:::

自定义 `PromptTemplate` 可以使用任何 `TemplateRenderer` 实现（默认情况下，它使用基于 [StringTemplate](https://www.stringtemplate.org/) 引擎的 `StPromptTemplate`）。重要的要求是模板必须包含以下两个占位符：

- `instructions` 占位符用于接收原始系统消息。
- `long_term_memory` 占位符用于接收检索的对话内存。

## ChatModel 中的内存 {#memory-in-chat-model}

如果您直接使用 `ChatModel` 而不是 `ChatClient`，可以显式管理内存：

```java
// 创建内存实例
ChatMemory chatMemory = MessageWindowChatMemory.builder().build();
String conversationId = "007";

// 第一次交互
UserMessage userMessage1 = new UserMessage("My name is James Bond");
chatMemory.add(conversationId, userMessage1);
ChatResponse response1 = chatModel.call(new Prompt(chatMemory.get(conversationId)));
chatMemory.add(conversationId, response1.getResult().getOutput());

// 第二次交互
UserMessage userMessage2 = new UserMessage("What is my name?");
chatMemory.add(conversationId, userMessage2);
ChatResponse response2 = chatModel.call(new Prompt(chatMemory.get(conversationId)));
chatMemory.add(conversationId, response2.getResult().getOutput());

// 响应将包含 "James Bond"
```

## 迁移到 Session Memory {#chat-memory-migration}

[Session memory](/spring/spring-ai/api/session) 取代了 `ChatMemory` API。
Session 将对话保存为仅追加的事件日志，prompt 从其视图构建，因此窗口或压缩永远不会丢失所说的内容，也不会分割轮次。

| Chat memory | Session memory |
| --- | --- |
| `MessageChatMemoryAdvisor.builder(chatMemory)` | `SessionAdvisors.builder(sessionService)`，来自 `spring-ai-session-advisor` |
| `ChatMemory.CONVERSATION_ID` | `MemoryAdvisor.CONVERSATION_ID`，相同的键，或 `SessionAdvisors.session(conversationId)` |
| `MessageWindowChatMemory`，`maxMessages` | memory advisor 上的窗口，`EventFilter.lastN`，或[压缩](/spring/spring-ai/api/session/compaction) |
| `chatMemory.get(id)`，`add(id, messages)`，`clear(id)` | `sessionService.getActiveMessages(id)`，`appendMessage(id, message)`，`delete(id)`；首先创建 session，`findOrCreate` |
| `ChatMemoryRepository`，`InMemoryChatMemoryRepository` | `SessionRepository`，`InMemorySessionRepository` |
| `JdbcChatMemoryRepository`，`spring-ai-starter-model-chat-memory-repository-jdbc` | `JdbcSessionRepository`，`spring-ai-starter-model-session-jdbc`：PostgreSQL、MySQL、MariaDB、Microsoft SQL Server 和 H2 |
| Cassandra、Neo4j、MongoDB 和 Redis 存储库；HSQLDB、Oracle 和 SQLite dialects | 尚无 session 对应物；它们计划在 3.0.0 之前完成，届时这些模块将被移除。在此之前，store 实现 `SessionRepository` 并使用来自 `spring-ai-test` 的 `AbstractSessionRepositoryContractTests` 检查自己，dialect 实现 `JdbcSessionRepositoryDialect`。 |

上下文键保持不变，因此设置 `ChatMemory.CONVERSATION_ID` 的请求原样到达 session advisors：

```java
// 之前
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(MessageChatMemoryAdvisor.builder(chatMemory).build())
    .build();

// 之后
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

chatClient.prompt()
    .user("Hello")
    .advisors(SessionAdvisors.session(conversationId))
    .call()
    .content();
```

在类路径上有 `spring-ai-starter-model-session-jdbc` 时，`SessionService` 在应用程序的 `DataSource` 上自动配置。

两个 stores 不共享它们的表：保存在 `SPRING_AI_CHAT_MEMORY` 中的对话不会被 session memory 读取。
