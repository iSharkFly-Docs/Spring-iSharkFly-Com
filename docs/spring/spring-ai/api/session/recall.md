# 召回 {#session-recall}

压缩通过将较旧的消息从活动视图中取出来保持提示词小。
它们保留在日志中。
召回是重新找到它们的方式：对会话消息的关键字搜索，供您的代码使用，也通过工具供模型使用。

## 搜索会话 {#searching-a-session}

`SessionService.searchEvents(id, query)` 返回 `EventQuery` 找到的消息事件，最旧的在前，一次一页。

```java
// 包含 "invoice" 的消息的第一页，忽略大小写
List<SessionEvent> found = sessionService.searchEvents(id, EventQuery.keyword("invoice"));

// 包含两个词的消息，来自上周，20 个一页的第二页
EventQuery query = EventQuery.builder()
    .keywords("invoice", "refund")
    .matchMode(EventQuery.MatchMode.ALL)
    .since(Instant.now().minus(7, ChronoUnit.DAYS))
    .page(1)
    .pageSize(20)
    .build();
```

| 选项 | 含义 |
| --- | --- |
| `keywords` | 一个或多个关键字，最多 20 个，每个最多 200 个字符。当消息的文本包含关键字时匹配，忽略大小写。它被视为文本：`%`、`_` 和 `[` 不是通配符。 |
| `matchMode` | `ANY`（默认）匹配包含其中一个关键字的消息；`ALL` 匹配包含每个关键字的消息。 |
| `messageTypes` | 要搜索的消息类型；默认为每种类型。 |
| `since` | 只有在此时刻或之后的事件，精确到微秒。 |
| `page`, `pageSize` | 匹配的从零开始的页和其大小，默认 10，最多 100。搜索在前 1000 个匹配中分页；超出它们的页被拒绝。 |

界限使一次搜索的成本有界：存储从第一个匹配读取到请求的页。

搜索覆盖的内容与 [`EventFilter`](/spring/spring-ai/api/session/event-filter) 读取（服务于提示词）的区别：

- **整个日志。**
  搜索找到压缩覆盖的事件。
  它不查看活动视图。
- **仅消息，按其文本。**
  其他类型的事件不被搜索。
  工具结果在消息文本之外携带其数据，所以不会被找到。
- **永不合成事件。**
  摘要重复日志仍然持有的内容。
- **一个会话。**
  搜索永远不会读取另一个会话。
  要搜索一个用户的会话，用 `findByMetadata(SessionAttributes.PRINCIPAL_NAME, name)` 列出它们并搜索每一个。
- **ASCII 之外的字母遵循存储。**
  ASCII 文本到处以相同方式匹配。
  对于其他文本，数据库根据其排序规则决定：例如，MySQL 和 MariaDB 默认忽略重音，所以 `cafe` 在那里找到 `café`，在 PostgreSQL 上不会。
  数据库对关键字和文本都进行大小写折叠，所以消息总是匹配它自己的词。

`JdbcSessionRepository` 在 SQL 中运行搜索。
不实现它的存储库读取会话的日志并在内存中匹配，这就是 `EventQuery.apply(events)` 做的。

## `conversation_search` 工具 {#session-recall-tool}

`SessionRecallTools` 给模型相同的搜索作为工具。
当模型需要不再在其上下文中的内容时调用它。

```java
ChatClient client = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .defaultTools(SessionRecallTools.builder(sessionService).build())
    .build();

String reply = client.prompt()
    .user(text)
    .advisors(SessionAdvisors.session(sessionId))
    .toolContext(Map.of(SessionRecallTools.SESSION_ID_CONTEXT_KEY, sessionId))   (1)
    .call()
    .content();
```

1. 工具从工具上下文读取要搜索的会话。
   不是 `String` 的值，例如 `UUID`，按其文本取。
   Advisor 参数不会到达工具，所以会话 id 传递两次：给 advisor 和给工具上下文。
   两者使用相同的键。
   [session-recall-session-id](#session-recall-session-id) 展示如何只传递一次。

工具从模型接受这些参数：

| 参数 | 含义 |
| --- | --- |
| `query` | 一个或多个关键字，用逗号分隔。关键字是字面文本：`invoice, refund` 寻找两个词，`invoice refund` 寻找那个确切的短语。 |
| `match` | `any`（默认）或 `all`。另一个值得到错误文本。 |
| `page` | 匹配的页，从 0 开始。 |

它返回一页匹配作为 JSON，最旧的在前：

```json
{
  "results": [
    { "timestamp": "2026-11-11T09:30:00Z", "type": "user", "text": "Where is my invoice?" }
  ],
  "nextPage": 1
}
```

当页满时 `nextPage` 存在，所以可能有更多匹配，搜索仍然可以读取该页。
没有匹配时工具回答 "No results found."，在后面的页上是 "No more results."。
超出上面界限的查询得到模型可以处理的错误文本。

两个构建器选项限制一次调用放入提示词的内容：

- `pageSize(n)`：一页上的匹配数，默认 10。
- `maxTextLength(n)`：结果的最长文本，默认 1000 个字符。
  更长的消息被截取为围绕它持有的第一个关键字的摘录，在截取处带 `...`。
  没有这个界限，搜索可能将压缩取出的内容放回提示词。

搜索覆盖整个日志，包括当前轮次，所以问问题的消息可能在它自己的匹配中。

模型永远不会命名会话。
工具搜索工具上下文的会话，仅此而已，它只读取。

## 给工具会话 id {#session-recall-session-id}

工具需要调用的工具上下文中的会话 id。
有两种方式把它放在那里。

### 在每次调用时传递 {#pass-it-on-every-call}

这是默认方式，如上所示：`toolContext(Map.of(SessionRecallTools.SESSION_ID_CONTEXT_KEY, sessionId))` 紧挨着 `advisors(SessionAdvisors.session(sessionId))`。
没有任何东西到达您的代码没有放在那里的工具上下文。

遗漏它的调用以两种方式之一出错，只有当模型决定搜索时：

- 使用不持有会话 id 的工具上下文，工具什么都不搜索并告诉模型搜索不可用。
- 完全没有工具上下文，调用失败并抛出 `IllegalArgumentException`：Spring AI 在那时不调用接受 `ToolContext` 的工具。

### 让 turn advisor 添加它 {#let-the-turn-advisor-add-it}

使用 `sessionIdInToolContext(true)`，`SessionTurnAdvisor` 将会话 id 放入它建议的每次调用的工具上下文中。
然后会话 id 只传递一次：

```java
ChatClient client = ChatClient.builder(chatModel)
    .defaultAdvisors(SessionAdvisors.builder(sessionService)
        .sessionIdInToolContext(true)
        .build())
    .defaultTools(SessionRecallTools.builder(sessionService).build())
    .build();

String reply = client.prompt()
    .user(text)
    .advisors(SessionAdvisors.session(sessionId))
    .call()
    .content();
```

您的代码在工具上下文中设置的会话 id 保留，工具上下文的其他条目保持。
该选项在 turn advisor 上，所以它需要 `SessionAdvisors` 或您自己的 `SessionTurnAdvisor`；仅 memory advisor 不添加 id。

它默认关闭，因为工具上下文不是会话工具私有的。
它发送给调用的每个工具。
打开该选项有这些后果：

- **每个接受 `ToolContext` 的工具都看到会话 id**，不仅是 `conversation_search`。

- **MCP 服务器接收它。**
  Spring AI 将工具上下文的条目作为工具调用的元数据发送给 MCP 服务器。
  打开该选项后，模型调用的每个 MCP 工具都携带会话 id 到其服务器。
  要将其排除，声明一个 `ToolContextToMcpMetaConverter` bean 省略该键：

  ```java
  @Bean
  ToolContextToMcpMetaConverter toolContextToMcpMetaConverter() {
      ToolContextToMcpMetaConverter defaults = ToolContextToMcpMetaConverter.defaultConverter();
      return toolContext -> {
          Map<String, Object> meta = new HashMap<>(defaults.convert(toolContext));
          meta.remove(SessionRecallTools.SESSION_ID_CONTEXT_KEY);
          return meta;
      };
  }
  ```

- **接受 `ToolContext` 的工具不再因缺少工具上下文而被拒绝。**
  没有该选项，Spring AI 在到达这样的工具而没有工具上下文时使调用失败。
  有了它，工具上下文永不为空，所以工具运行，使用持有会话 id 而没有工具可能期望的条目的上下文。

前两个后果也适用于第一种方式，从您的代码将会话 id 放入工具上下文的那一刻起。
区别在于那里它是您的代码的选择，逐个调用。
