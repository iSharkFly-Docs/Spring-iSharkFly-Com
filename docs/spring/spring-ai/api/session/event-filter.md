# 事件过滤 {#session-event-filter}

`EventFilter` 选择 `SessionService.getEvents(id, filter)` 返回什么：整个日志或活动视图，哪些事件和消息类型，是否包含合成摘要事件，以及一个窗口。
它是一个读取侧过滤器：它排除的事件保留在日志中，只是从结果中省略。

## 快捷方式 {#shortcuts}

```java
// 日志的每个事件，包括边界和被覆盖的事件
sessionService.getEvents(id, EventFilter.all());

// 活动视图的消息事件：上下文窗口
sessionService.getEvents(id, EventFilter.active());

// 最新 20 个事件，扩展到窗口所在轮次的开始
sessionService.getEvents(id, EventFilter.lastN(20));
```

## 构建器 {#builder}

```java
EventFilter filter = EventFilter.builder()
    .activeView(true)                                         // 视图而不是日志
    .messageTypes(Set.of(MessageType.USER, MessageType.ASSISTANT))
    .eventTypes(Set.of(EventType.MESSAGE))                   // 任何类型，包括您自己的
    .excludeSynthetic(true)                                   // 没有摘要事件
    .lastN(50)                                                // 窗口：最新 50 个匹配，完整轮次
    .build();

EventFilter again = filter.toBuilder().lastN(10).build();
```

| 字段 | 类型 | 描述 |
| --- | --- | --- |
| `activeView` | `boolean` | 当 `true` 时，过滤器应用于最新压缩边界定义的活动视图，首先是固定事件、摘要和保留事件，然后是此后追加的所有内容，而不是整个日志。`EventFilter.active()` 设置它。 |
| `messageTypes` | `Set<MessageType>` | 只保留携带这些类型消息的事件。空集合意味着没有限制。 |
| `eventTypes` | `Set<EventType>` | 只保留这些类型的事件，包括应用程序自己的（`EventType.of("MY_APP.PROGRESS")`）。空集合意味着每种类型。`EventFilter.active()` 设置 `MESSAGE`。 |
| `excludeSynthetic` | `boolean` | 当 `true` 时，压缩写入的合成事件被排除。 |
| `window` | `EventFilter.Window` | `Window.ALL`（默认），或 `Window.last(n)`，由构建器的 `lastN(n)` 设置；`n` 必须为正数。 |

条件首先应用，视图在它们之前，窗口最后，应用于匹配的事件。

![读取如何被响应](/spring/spring-ai/images/session/session-event-filter-activity.svg)

## 窗口保持轮次完整 {#session-event-filter-turns}

`lastN` 窗口是一个下限。
当其最旧的事件不是[轮次开始](/spring/spring-ai/api/session/concepts#session-concepts-turn)时，窗口向后扩展到它之前最近的轮次开始，所以结果永远不会以问题被切掉的助手回复、没有其工具调用的工具结果或没有其影子提示词的摘要开始。
因此，工具调用永远不会在没有其结果的情况下返回，从窗口构建的提示词是每个提供商都接受的。

```
日志:          U1 A1 U2 A2[tool call] T2[result] A2'
lastN(2):     U2 A2[tool call] T2[result] A2'      从 "T2 A2'" 扩展到轮次开始
lastN(5):     U1 A1 U2 A2[tool call] T2[result] A2'
```

扩展限于一个轮次，当它不能应用时跳过：落在第一个轮次之前的前言事件中的窗口，或隐藏用户消息的 `messageTypes` 过滤器，返回普通窗口。
大于日志的窗口返回日志。

`EventFilter.apply(events)` 是整个读取的参考实现，对于作为列表持有的日志；JDBC 存储库将条件和窗口下推到 SQL，当窗口落在轮次中间时用一个有界的额外查询扩展窗口。

## 合并过滤器 {#merging-filters}

`EventFilter.merge(other)` 组合两个过滤器：另一个过滤器的类型和窗口替换此过滤器的，除了 `Window.ALL` 保持窗口不变，两个标志被 OR 运算，所以任一侧都可以选择加入。
`SessionMemoryAdvisor` 以这种方式将[每请求过滤器](/spring/spring-ai/api/session/chat-client#session-chat-client-filter)合并到它自己的上面，并始终合并 `EventFilter.active()`，所以提示词永远不会看到压缩覆盖的事件。

```java
EventFilter merged = EventFilter.lastN(50).merge(EventFilter.lastN(5));
// merged.window() == Window.last(5)：请求级别的窗口获胜

EventFilter view = EventFilter.lastN(50).merge(EventFilter.active());
// 窗口保留，视图标志和 MESSAGE 类型进来
```

## 存储什么 {#what-is-stored}

`EventFilter` 决定读取返回什么。
首先存储什么由写入侧决定：`SessionMemoryAdvisor` 上的 `MessageFilter` 说哪些消息完全被持久化；参见[存储什么](/spring/spring-ai/api/session/chat-client#session-chat-client-stored)。
