# JDBC 存储库 {#session-jdbc}

`spring-ai-session-jdbc` 在关系数据库中存储会话。
它开箱即用地支持 PostgreSQL、MySQL、MariaDB、Microsoft SQL Server 和 H2。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-session-jdbc</artifactId>
</dependency>
```

## 表 {#tables}

```
AI_SESSION          会话元数据：id、created_at、expires_at、metadata JSON、event_version
AI_SESSION_INDEX    索引的元数据属性：session_id、attr_name、attr_value (FK → AI_SESSION)
AI_SESSION_EVENT    事件日志，按数据库分配的 seq 排序 (FK → AI_SESSION, ON DELETE CASCADE)
```

日志是仅追加的：压缩追加一个 `COMPACTION` 行，按事件 id 命名活动视图，永不更新或删除行。

## 模式 {#schema}

模式脚本在类路径上。
每个支持的数据库有一个方言，从数据库元数据检测，和一个脚本：

| 数据库 | 方言 | 脚本 |
| --- | --- | --- |
| PostgreSQL | `PostgresJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-postgresql.sql` |
| MySQL, MariaDB | `MysqlJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-mysql.sql` |
| Microsoft SQL Server (2016 及更高版本) | `SqlServerJdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-sqlserver.sql` |
| H2 | `H2JdbcSessionRepositoryDialect` | `org/springframework/ai/session/jdbc/schema-h2.sql` |

另一个数据库在启动时被拒绝，抛出 `IllegalStateException`；要使用它，实现 `JdbcSessionRepositoryDialect` 并传递给构建器。

使用自动配置，`initialize-schema` 在启动时应用脚本。
否则使用 Spring Boot 的 SQL 初始化，`spring.sql.init.schema-locations=classpath:org/springframework/ai/session/jdbc/schema-postgresql.sql`，或将脚本复制到您的迁移工具中。
脚本可以安全地重新运行。

## 手动 bean 设置 {#manual-bean-setup}

```java
@Bean
SessionRepository sessionRepository(DataSource dataSource) {
    return JdbcSessionRepository.builder()
        .dataSource(dataSource)                               // 检测方言
        .build();
}

@Bean
SessionService sessionService(SessionRepository sessionRepository) {
    return DefaultSessionService.builder().sessionRepository(sessionRepository).build();
}
```

构建器接受可选的覆盖：

```java
JdbcSessionRepository.builder()
    .dataSource(dataSource)
    .dialect(new PostgresJdbcSessionRepositoryDialect())      // 显式方言
    .transactionManager(transactionManager)                   // 您自己的事务管理器
    .jsonMapper(jsonMapper)                                   // 元数据和 payload 的 JSON 序列化
    .indexedAttributes(Set.of("tenant"))                      // 除了 principal name
    .build();
```

## 设计说明 {#design-notes}

**事件序列化。**
事件存储在四列中：`event_type`、`message_type`（携带消息的事件的 `MessageType`，否则 `NULL`）、`message_content`（该消息的纯文本，它自己的列以便存储可以搜索它）和 `payload`（JSON，永不 `NULL`）。
会话和事件的 `metadata` 列是 JSON 且永不 `NULL`；从早期脚本创建的表，其中它们是可空的，需要添加约束。
对于带消息的事件，payload 保存消息的有序 Spring AI `MessagePart` 和它的元数据，使用部件自己的多态 JSON 序列化，所以媒体、工具调用、工具结果和提供商签名的推理都能在往返中存活。
对于任何其他事件类型，它保存 `SessionEvent.getPayload()`。
`SessionEventCodec` 定义这个形状，所以您自己的存储可以保持相同的东西。

**幂等追加。**
`appendEvent` 在会话行锁下在插入前查找事件 id。
已为同一会话存储的 id 是重试的追加，是空操作；另一个会话使用的 id 被拒绝。
先检查，而不是依赖唯一约束违反，防止重放将调用者的外围事务标记为仅回滚，或在 PostgreSQL 和 SQL Server（使用 `XACT_ABORT ON`）上中止它。
`saveIfAbsent` 出于同样的原因在这两个数据库上避免违反：PostgreSQL 上的 `INSERT ... ON CONFLICT DO NOTHING` 和 SQL Server 上的仅插入 `MERGE` 通过更新计数报告现有 id。

**乐观并发。**
`AI_SESSION` 的 `event_version` 列在每次追加新事件和每次成功的 `appendEvents` 时推进。
`appendEvents` 在插入前用 `UPDATE … WHERE event_version = ?` 声明版本，所以两个并发压缩不能都落地边界。
`appendEvent` 也首先在同一行锁下推进版本，所以压缩永远不会错过正在追加的事件：事件的 `seq` 只在压缩提交后才分配，它作为此后追加的进入视图。

![压缩和并发追加](/spring/spring-ai/images/session/session-jdbc-append-sequence.svg)

**活动视图。**
带视图标志的读取选择会话的最新 `COMPACTION` 行，在一个查询中获取它命名的行加上从边界开始的每一行，按 `seq` 排序，并让 `EventFilter.apply` 将它们按视图顺序放置，过滤和窗口化它们。

**窗口。**
`lastN` 窗口是 `ORDER BY seq DESC LIMIT ?`，或在 SQL Server 上是 `OFFSET 0 ROWS FETCH NEXT ? ROWS ONLY`。
当窗口落在轮次中间时，一个有界的额外查询获取最近的前一个用户消息和窗口之间的行，由 `(session_id, seq)` 索引服务，所以窗口保持轮次完整。
会话的最新边界，在每个视图之前读取，由 `(session_id, event_type, seq)` 索引服务。

**键区分大小写。**
在 MySQL 和 MariaDB 上，id 和索引列使用 `utf8mb4_bin` 排序规则，在 SQL Server 上使用 `Latin1_General_100_BIN2` 排序规则，所以 `findByMetadata` 和 id 查找是区分大小写的，与其他数据库一样。
这三个数据库在比较键时忽略尾随空格，所以会话 id 或事件 id 不能仅通过尾随空格与另一个不同：`abc` 和 `abc` 后跟一个空格在那里是相同的 id，在 PostgreSQL 和 H2 上是不同的 id。
`findByMetadata` 不受影响，因为它在返回的会话上再次比较完整值。

**索引属性。**
在每次保存时，存储库将键配置为索引的元数据条目（始终包括 `SessionAttributes.PRINCIPAL_NAME`）复制到 `AI_SESSION_INDEX`，每个属性一行，取值的前 512 个字符；然后在返回的会话上比较完整值，所以该行是前缀索引，不是匹配。
`findByMetadata(name, value)` 是对该表的一个查询，以及对它返回的内容的精确匹配。

**`synthetic` 列**单独存储，不仅在元数据 JSON 中，所以 `excludeSynthetic` 是 SQL 谓词而不是进程内扫描。

**搜索。**
`searchEvents` 是对会话消息行的一个查询：每个关键字一个 `LOWER(COALESCE(message_content, '')) LIKE LOWER(?) ESCAPE '!'` 谓词，用 `OR` 或 `AND` 连接，按 `seq` 排序。
数据库对两边进行小写转换，所以一套规则折叠关键字和文本。
关键字在两个 `%` 之间绑定，转义 `!`、`%` 和 `_`，在 SQL Server 上也转义 `[`，所以它作为文本匹配。
一页从第一个匹配开始读取：查询限于该页和之前的页，存储库保留该页。
没有文本索引：搜索扫描一个会话的行，`(session_id, seq)` 索引限制它。
方言可以用 `getKeywordPredicate()` 和 `toKeywordParameter(keyword)` 更改谓词和绑定值。

## 自动配置 {#auto-configuration}

启动器 `spring-ai-starter-model-session-jdbc` 带来两个自动配置和 Spring Boot 的 JDBC 启动器。
当存在单个 `DataSource` bean 时，`JdbcSessionRepositoryAutoConfiguration` 创建 `JdbcSessionRepository`，`SessionServiceAutoConfiguration` 在单个 `SessionRepository` bean 之上创建 `DefaultSessionService`，无论其实现如何。
两者都使用 `@ConditionalOnMissingBean`：声明您自己的任一类型的 bean，自动配置退让。
存储库在应用程序的单个 `PlatformTransactionManager` 中运行其写入，当该管理器在同一个 `DataSource` 上时，JDBC 或 JPA，或 JTA；使用任何其他管理器，例如消息代理或文档存储的，它使用自己的 `DataSourceTransactionManager`。
`SessionServiceDecorator` bean 包装自动配置的服务，用于授权等横切关注点，而不需要后处理每个 `SessionService` bean。

| 属性 | 默认值 | 描述 |
| --- | --- | --- |
| `spring.ai.session.time-to-live` | `60d` | 服务创建的没有自己生存时间的会话的生存时间；任何 `Duration`，如 `2h` 或 `30d`。 |
| `spring.ai.session.allow-system-messages` | `false` | 是否可以在会话中存储 `SystemMessage`；参见[系统消息](/spring/spring-ai/api/session/system-messages)。 |
| `spring.ai.session.repository.jdbc.initialize-schema` | `embedded` | 模式脚本何时运行：`embedded`（嵌入式数据库如 H2）、`always` 或 `never`。 |
| `spring.ai.session.repository.jdbc.schema` | `classpath:org/springframework/ai/session/jdbc/schema-@@platform@@.sql` | 模式脚本；`@@platform@@` 解析为检测到的数据库。 |
| `spring.ai.session.repository.jdbc.platform` | 检测到的 | 覆盖用于解析 `@@platform@@` 的平台检测。 |
| `spring.ai.session.repository.jdbc.continue-on-error` | `true` | 如果模式脚本失败是否继续启动。 |
| `spring.ai.session.repository.jdbc.indexed-attributes` | 空 | 除 principal name 外索引的元数据键，以便 `findByMetadata` 为它们回答。 |

## 实现存储库 {#session-jdbc-custom}

存储实现 `SessionRepository` 遵循一条规则：后端拥有选择，核心拥有解释。
过滤和窗口化是后端的工作，因为它们的成本随日志增长；压缩意味着什么在核心中决定并作为普通写入交给后端。

- **读取下推过滤器。**
  `findEvents(sessionId, filter)` 在查询中评估类型、合成标志和窗口。
  `EventFilter.apply(events)` 是作为列表持有的日志的参考实现；用它来处理存储无法表达的内容。
  视图读取获取最新边界命名的行加上从边界开始的行，并让 `EventFilter.apply` 投影、过滤和窗口化它们。
  `lastN` 窗口保持轮次完整，如[过滤器页面](/spring/spring-ai/api/session/event-filter#session-event-filter-turns)所述。
- **搜索也可以下推。**
  `searchEvents(sessionId, query)` 有一个默认实现，读取日志并运行 `EventQuery.apply(events)`。
  当存储可以在其查询中匹配文本时覆盖它，并与参考一致：整个日志，仅消息事件，从不合成的，最旧的在前。
- **事件有一个持久化形状。**
  `SessionEventCodec` 将事件编码为其类型、消息类型、文本和 JSON payload，并解码回来。
- **压缩是追加。**
  `appendEvents(sessionId, events, expectedVersion)` 在一次版本检查的写入中追加边界及其摘要事件，在过时版本时返回 `false`。
  现有事件永不移动、更改或消失；`CompactionBoundary.project(log)` 是参考投影。
- **`findByMetadata` 是唯一的作用域查找**：每个存储为 `SessionAttributes.PRINCIPAL_NAME` 建立索引。

`spring-ai-test` 提供 `AbstractSessionRepositoryContractTests`，内存、H2、PostgreSQL、MySQL、MariaDB 和 SQL Server 存储库运行的套件。
扩展它并返回您的存储库：

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-test</artifactId>
    <scope>test</scope>
</dependency>
```

```java
class MySessionRepositoryContractTests extends AbstractSessionRepositoryContractTests {

    @Override
    protected SessionRepository createRepository() {
        return new MySessionRepository(/* 一个新的或清空的存储 */);
    }

}
```

它涵盖幂等追加、版本规则、并发创建下的 `saveIfAbsent`、过期清理、每个过滤条件和窗口，以及每个压缩规则：在过时版本下的原子追加、被拒绝的 id，以及边界定义的视图，跨越链式边界。
