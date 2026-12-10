# 系统消息 {#session-system-messages}

系统消息告诉模型如何表现：它的角色、规则、输出格式。
会话将其视为**配置**而不是对话的一部分，本页说明哪部分工作属于谁。

简而言之：

- **将系统消息排除在会话之外。**
  从您的代码在每个请求上提供系统提示词，并在 `Session.metadata` 中保留每会话设置。
  然后会话只保存对话。
- **库默认强制执行此规则。**
  `DefaultSessionService` 拒绝存储的 `SystemMessage`，除非启用 `allowSystemMessages`。
  如果启用了，**最新存储的系统消息获胜**：它是会话的系统提示词，较早的被取代，当后来的压缩切割时离开视图。
- **集成**只使用最新存储的系统消息，将系统消息放在最前面，删除精确重复，不在工具循环内重新发送历史。
  `SessionMemoryAdvisor` 为 `ChatClient` 做这些；任何其他集成必须自己做。

## 对话还是配置？ {#conversation-or-configuration}

对话是参与者之间交流的记录：用户、助手和助手调用的工具。
每个条目是参与者在某个时间点说的或做的事情，它的位置很重要。
该记录是会话存储、过滤和压缩的内容。

系统消息通常由其他人编写：部署代理的开发人员。
几件事将其标记为配置：

- **不同的作者。**没有参与者说它；它来自代码或模板。
- **不同的生命周期。**它与应用程序一起版本化和部署，并一次应用于每个会话；对话条目属于一个会话且永不更改。
- **没有有意义的位置。**"总是用法语回答"在第 1 轮和第 50 轮含义相同。
- **模型 API 将其视为单独的输入。**Anthropic 的 `system` 参数、Gemini 的 `system_instruction` 和 OpenAI 的 `instructions` 位于消息列表之外。

将配置存储为对话会导致记忆框架中众所周知的问题：应用程序更改后提示词变得过时，当它也按请求发送时会重复，它被修剪或摘要掉，在历史中重写它会破坏提示词缓存。
因此，大多数对话记忆框架在每个请求上重新发送系统提示词并将其排除在存储的历史之外，会话是为相同方法设计的。

然而，并非每个指令都是配置。
有些发生在某个时间点，它们的位置很重要："用户刚刚升级到高级"，"您现在被交接给计费代理"。
那些是对话：作为用户消息发送它们，或作为应用程序自己的事件，让它们与它们的轮次一起压缩。

## 库做什么 {#what-the-library-does}

这些规则适用于每个集成，因为 `SessionService`、存储库和压缩策略实现它们。

**它只存储您追加的内容，默认不存储系统消息。**
库永远不会创建或注入系统消息：日志恰好保存集成传递给 `appendEvent` 或 `appendMessage` 的消息。
`DefaultSessionService` 拒绝包装 `SystemMessage` 的事件，抛出 `IllegalArgumentException` 解释替代方案。
这捕获了自定义集成中的常见错误：在每个轮次追加整个提示词，包括系统提示词。
只有 `DefaultSessionService` 强制执行规则；自定义 `SessionService` 或直接 `SessionRepository` 访问不检查。

**它返回视图，不是日志。**
`getActiveMessages(id)` 和 `getEvents(id, EventFilter.active())` 在第一次压缩之前按日志顺序返回视图；之后，视图从固定的最新系统消息开始，然后是摘要，然后是保留的和后来的事件。
读取不去重系统消息；那留给集成。

**压缩：最新存储的系统消息获胜。**
如果存储了系统消息，最新的是会话的系统提示词；存储新的替换前一个，所以它必须携带完整的预期内容。
压缩将其固定在视图最前面，永不覆盖或摘要它，不给它事件或轮次窗口的槽位；token 预算扣除它的 token，因为它与对话一起发送。
较早的被取代：下一次切割的压缩覆盖它们无论它们位于何处，即使在保留的窗口内，永不摘要它们。
最多一个存储的系统消息曾经是活动的，所以每轮存储一个的集成不能增长视图。

## 集成做什么 {#what-the-integration-does}

无论什么构建发送给模型的提示词，拥有这些步骤：

1. **在每个请求上提供系统提示词**，从代码或从 `Session.metadata` 渲染；不要追加到会话。
2. **只加载活动视图**：`getActiveMessages(id)` 或 `getEvents(id, EventFilter.active())`。
3. **只使用加载历史中的最新存储系统消息**，将系统消息放在最前面：许多模型拒绝或忽略不在开头的系统消息。
4. **删除精确重复**，例如也随请求提供的存储系统消息；不要合并或重写文本，这样提示词对于提示词缓存保持字节稳定。
5. **只持久化对话**：用户消息、模型的回复，以及工具调用和结果。
6. **在工具调用循环中**，不要将存储的历史添加到已经携带它的提示词。
7. 当触发器触发时在轮次后**压缩**。

`SessionMemoryAdvisor` 为 `ChatClient` 实现所有这些。

![memory advisor 如何构建提示词](/spring/spring-ai/images/session/session-prompt-assembly-activity.svg)

系统提示词来自 `defaultSystem` 或 `.system(...)`，永不持久化；存储的系统消息中 advisor 只发送最新的一个，将每个 `SystemMessage` 放在最前面，精确重复只发送一次，在工具循环内只前置回合的提示词尚未携带的历史。

```java
ChatClient chatClient = ChatClient.builder(chatModel)
    .defaultSystem("You are a helpful travel assistant. Answer concisely in {language}.")
    .defaultAdvisors(SessionAdvisors.builder(sessionService).build())
    .build();

// 每个请求从 Session.metadata 渲染的会话设置；每请求的
// .system(s -> s.text(...)) 会替换默认系统文本，所以只传递参数
String answer = chatClient.prompt()
    .system(s -> s.param("language", session.metadata().get("language")))
    .user(question)
    .advisors(SessionAdvisors.session(session.id()))
    .call()
    .content();
```

直接构建在会话服务上的代理，使用它自己的循环或另一个框架，自己实现步骤：读取 `getEvents(id, EventFilter.active())`，如果有则取最新的非合成 `SYSTEM` 事件作为存储的提示词，将系统消息放在最前面并按文本去重，追加对话消息，调用模型，只持久化用户消息和回复。

## 何时存储系统消息是可接受的 {#when-storing-a-system-message-is-acceptable}

存储被支持用于指令不能在每个请求上从代码来的情况，例如当会话由一个服务创建并由另一个不知道其设置的服务继续时。
首先启用它，因为默认禁用：

```java
SessionService sessionService = DefaultSessionService.builder()
    .sessionRepository(sessionRepository)
    .allowSystemMessages(true)
    .build();
```

或者，使用自动配置，`spring.ai.session.allow-system-messages=true`。
然后存储会话的系统提示词；它保持活动并受保护免于压缩，直到存储新的：

```java
sessionService.appendMessage(session.id(), new SystemMessage("Answer in French."));
// 后来：最新的获胜，前一个被取代
sessionService.appendMessage(session.id(), new SystemMessage("Answer in German."));
```

记住权衡：当您的代码更改时它不更改，它的 token 在每个请求上发送并计入 token 预算，自定义循环仍然必须选择最新的，放在最前面并删除重复。
