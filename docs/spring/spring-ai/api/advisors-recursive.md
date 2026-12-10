# 递归 Advisors {#Advisors-Recursive}

## 什么是递归 Advisor？ {#what-is-a-recursive-advisor}

![Advisors Recursive](/spring/spring-ai/images/advisors-recursive.png)
递归 advisors 是一种特殊类型的 advisor，可以多次循环遍历下游 advisor 链。
当您需要重复调用 LLM 直到满足某个条件时，这种模式很有用，例如：

- 在循环中执行工具调用，直到不再需要调用工具
- 验证结构化输出，如果验证失败则重试
- 实现带有请求修改的评估逻辑
- 实现带有请求修改的重试逻辑

`CallAdvisorChain.copy(CallAdvisor after)` 方法是启用递归 advisor 模式的关键实用程序。
它创建一个新的 advisor 链，仅包含原始链中指定 advisor 之后的 advisors，并允许递归 advisor 根据需要调用此子链。
这种方法确保：

- 递归 advisor 可以循环遍历链中剩余的 advisors
- 链中的其他 advisors 可以观察和拦截每次迭代
- advisor 链保持正确的排序和可观察性
- 递归 advisor 不会重新执行它之前的 advisors

## 内置递归 Advisors {#built-in-recursive-advisors}

Spring AI 提供了两个内置递归 advisors 来演示此模式。

### `ToolCallingAdvisor` {#toolcallingadvisor}

`ToolCallingAdvisor` 将工具调用循环作为 advisor 链的一部分实现，而不是依赖于每个 `ChatModel` 的内部执行。它由 `DefaultChatClient` 在存在工具时自动注册，是 `ChatClient` 驱动工具增强对话的默认机制。

亮点：

- 循环遍历 advisor 链，直到 `ToolExecutionEligibilityChecker` 报告没有更多工具调用。
- 使用 `callAdvisorChain.copy(this)` 创建用于递归调用的子链 - 其他 advisors 可以观察和拦截每次迭代。
- 支持直接返回：当工具的结果具有 `returnDirect = true` 时，advisor 会中断循环并将工具结果返回给调用者，而不将其发送回 LLM。
- 实现 `ToolAdvisor` 标记接口，`DefaultChatClient` 使用它来强制执行单工具 advisor 不变量 - 自定义子类可以透明地注册为替换项。
- 累积循环每次迭代的 token 使用量，因此最终的 `ChatResponse` 报告所有模型调用的累积使用量，而不仅仅是最后一次（参见 [多步骤流程中的累积使用量](/spring/spring-ai/api/usage-handling#_cumulative_usage_across_multi_step_flows)）。

简短示例：

```java
var toolCallingAdvisor = ToolCallingAdvisor.builder()
    .toolCallingManager(toolCallingManager)
    .advisorOrder(BaseAdvisor.HIGHEST_PRECEDENCE + 300)
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(toolCallingAdvisor)
    .build();
```

有关完整的构建器 API、钩子方法、配置选项、内存 advisor 排序交互、用户控制的执行模式和自定义子类扩展模式，请参见 [`ToolCallingAdvisor`](/spring/spring-ai/api/tools/tool-calling-advisor)。

有关工具循环如何适应更广泛的工具调用架构的概念概述，请参见 [Tool Calling: The Tool Calling Loop](/spring/spring-ai/api/tools#the-tool-calling-loop)。

有关使用 `ToolCallingAdvisor` 扩展钩子实现渐进式工具披露的具体子类，请参见 [Tool Search Tool](/spring/spring-ai/api/tools/tool-search-tool)。

### `StructuredOutputValidationAdvisor` {#structured-output-validation-advisor}

`StructuredOutputValidationAdvisor` 根据 JSON schema 验证结构化 JSON 输出，如果验证失败则重试调用，最多可配置的尝试次数。

主要特性：

- 从预期输出类型派生 JSON schema，或接受预先提供的 schema 字符串。
- 根据 schema 验证 LLM 响应。
- 验证失败时重试调用（默认：最多 3 次尝试）。
- 在重试尝试时使用验证错误消息增强提示，以帮助模型自我纠正。
- 使用 `callAdvisorChain.copy(this)` 创建用于递归调用的子链。
- 累积每次验证尝试的 token 使用量，因此返回的 `ChatResponse` 报告所有重试的累积使用量，而不仅仅是最终尝试（参见 [多步骤流程中的累积使用量](/spring/spring-ai/api/usage-handling#_cumulative_usage_across_multi_step_flows)）。
- 可选支持自定义 `JsonMapper`。

advisor 可以通过 `outputType`（自动派生 schema）或 `outputJsonSchema`（预先提供的 schema 字符串）配置；这两个选项是互斥的。

使用 `outputType` 的示例：

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputType(MyResponseType.class)
    .maxRepeatAttempts(3)
    .build();

var chatClient = ChatClient.builder(chatModel)
    .defaultAdvisors(validationAdvisor)
    .build();
```

使用预先提供的 JSON schema 的示例：

```java
var validationAdvisor = StructuredOutputValidationAdvisor.builder()
    .outputJsonSchema(myConverter.getJsonSchema())
    .build();
```

或者，直接在 `entity()` 调用上启用 schema 验证，无需手动配置 advisor，通过 `EntityParamSpec` consumer：

```java
ActorFilms actorFilms = chatClient.prompt()
    .user("Generate the filmography for a random actor.")
    .call()
    .entity(ActorFilms.class, spec -> spec.validateSchema());
```

参见 [Schema 验证和自我纠正](/spring/spring-ai/api/structured-output/validation) 了解高级用法。

## 在自定义递归 Advisors 中累积 Token 使用量 {#accumulating-token-usage-in-custom-recursive-advisors}

递归 advisor 每次调用执行多个模型调用，因此它必须累积每次调用的 token 使用量以报告正确的累积总数；否则只有最后一次调用的使用量对调用者可见。
Spring AI 提供 `org.springframework.ai.chat.client.advisor.UsageAccumulator` 使这变得简单。
为每个 `adviseCall` 调用创建一个实例（或者对于流，在 `Flux.defer` 内为每个订阅创建一个实例，以保持其订阅本地性），使用 `addRoundResponse(...)` 折叠每轮的响应，并使用 `applyAccumulatedUsage(...)` 将累积总数标记到最终响应上：

```java
UsageAccumulator usage = new UsageAccumulator();
ChatClientResponse response;
do {
    response = callAdvisorChain.copy(this).nextCall(request);
    usage.addRoundResponse(response.chatResponse());
    // ... 决定是否再次循环 ...
}
while (loopAgain);
return usage.applyAccumulatedUsage(response);
```

底层的 token 数学运算位于 `org.springframework.ai.support.UsageCalculator`（`accumulateResponseUsage` 和 `withUsage`），`UsageAccumulator` 对其进行了封装。
