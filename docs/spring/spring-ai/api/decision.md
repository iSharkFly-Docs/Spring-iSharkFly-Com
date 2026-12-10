# 决策模型 {#decision-models}

应用程序中的许多决策都有一组小而已知的可能结果：是或否、几个类别之一或量表上的级别。
您可以询问聊天模型，但它用自由文本回答，您必须自己将该文本转换为可靠的是或否。
决策模型专为这些决策而设计。
您描述可能的结果，模型选择一个并告诉您每个结果的可能性有多大。

这使得决策模型非常适合分类，例如按主题对客户消息进行排序并将每条消息发送到正确的团队。
它们也非常适合作为护栏，例如，在提示注入到达聊天模型之前阻止它，或者找到检索到的文档不支持的聊天答案。
它们还有助于日常业务逻辑，例如找出客户是否报告了损坏的产品，或者客户的满意度如何。

决策模型通常比您问同样问题的聊天模型更快、更便宜。
它报告每个结果的可能性有多大，因此您的应用程序决定模型必须多确定才能根据答案采取行动。

决策模型仍然是机器学习模型，不是规则引擎：它的答案不是确定性的，可能是错误的。
对于每个决策，考虑如果答案错误会发生什么。
当错误代价高昂时，让人检查答案或使用安全默认值。

## 快速入门 {#quick-start}

选择一个 [可用实现](#available-implementations) 并添加其 Spring Boot starter。
尝试决策模型的最快方法是 Ollama。
它在您的机器上运行，不需要 API 密钥。
安装 Ollama 0.40.4 或更高版本，启动它，并将 Spring AI Ollama starter 添加到您的项目：

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-ollama</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-ollama'
}
```
:::

::: tip 提示
参考 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 章节将 Spring AI BOM 添加到您的构建文件中。
:::

然后拉取 `d1-omni:600m`，Ollama 集成的默认决策模型：

```shellscript
ollama pull d1-omni:600m
```

Spring AI 也可以在启动时为您拉取模型，使用 `spring.ai.ollama.init.pull-model-strategy=when_missing`。
详情请参见 [自动拉取模型](/spring/spring-ai/api/decision/ollama-decision#auto-pulling-models)。

starter 创建一个 `DecisionModel` bean。
注入它，并向它提问：

```java
@Service
class SupportTriage {

    private final DecisionModel decisionModel;

    SupportTriage(DecisionModel decisionModel) {
        this.decisionModel = decisionModel;
    }

    void triage() {
        DecisionResponse response = decisionModel.call(DecisionPrompt.builder()
            .text("My new headphones arrived yesterday, but the left side doesn't work. Can I get my money back?")
            .question("defect", YesNoQuestion.builder()
                .text("Does the customer report a defect?")
                .whenYes("Part of the item does not work as it should")
                .whenNo("The item works, and the message is about something else")
                .build())
            .question("topic", ChoiceQuestion.builder()
                .text("What is the message about?")
                .option("delivery", "Where an order is, or when it will arrive")
                .option("product", "A problem with an item the customer received")
                .option("account", "Login, address or payment details")
                .option("other", "None of the above")
                .build())
            .question("satisfaction", ScoreQuestion.of("How satisfied is the customer?", "unhappy", "neutral", "happy"))

            .build());

        boolean defect = response.getYesNo("defect").isYes();
        String topic = response.getChoice("topic").getValue();
        int satisfaction = response.getScore("satisfaction").getNearestLevel();

    }

}
```

提示针对客户消息提出三个命名问题，每种类型一个。
响应对每个问题有一个答案。
本页其余部分解释每个部分，提供商页面使用相同的示例。

## 提问 {#asking-questions}

`DecisionPrompt` 保存输入、要询问的问题以及可选的调用设置。

![The prompt](/spring/spring-ai/images/decision/decision-request-classes.svg)

当您只有文本和一两个问题时，`call(String, Map)` 更短，因为您不需要构建提示：

```java
DecisionResponse response = decisionModel.call("Where is my order? I ordered it two weeks ago.",
        Map.of("topic", ChoiceQuestion.of("What is the message about?",
                "delivery", "product", "account", "other")));
```

### 问题 {#questions}

有三种问题，每个提供商都支持所有三种。

| 问题 | 询问什么 | 答案 |
| --- | --- | --- |
| `YesNoQuestion` | 某事是否为真。可选的 `whenYes` 和 `whenNo` 标准说明什么算是是，什么算是否。 | `YesNoAnswer`，包含是的概率。 |
| `ChoiceQuestion` | 提供的选项中哪个适合输入。每个选项都有名称和可选的描述。 | `ChoiceAnswer`，包含选定的选项，以及当提供商报告时每个选项的概率。 |
| `ScoreQuestion` | 有序量表的哪个级别适合输入，例如 `unhappy`、`neutral`、`happy`。每个级别都有标签和可选的描述。 | `ScoreAnswer`，包含预期级别，以及当提供商报告时每个级别的概率。 |

`DecisionQuestion` 和 `DecisionAnswer` 是密封接口。
对问题或答案的 `switch` 可以涵盖每种类型，编译器会检查是否遗漏了任何类型。

这些提示可帮助您获得更可靠的答案：

- 根据您的代码接下来要做什么来选择问题类型。
  当代码采用两条路径之一时使用 `YesNoQuestion`，当采用几条路径之一时使用 `ChoiceQuestion`，当需要级别（如优先级）时使用 `ScoreQuestion`。
- 当仅凭名称可能有多种解读方式时，添加描述。
  在示例中，仅 `product` 选项可能意味着关于产品的任何问题，因此其描述说明这是关于客户收到的商品的问题。
  `whenYes` 和 `whenNo` 标准对是/否问题做同样的事情。
- 提出几个狭窄的问题而不是一个宽泛的问题。
  提供商针对相同输入回答调用的每个问题，因此第三个问题的成本远低于第三次调用，每个答案都保持自己的阈值。
- 只发送决策需要的内容。
  简短的消息或几个相关字段比整个客户记录或长对话给出更清晰的答案。
- 在依赖问题之前，在真实输入上尝试您的问题，包括难以决定的输入。
  如果概率保持接近 `0.5`，或分布在几个选项上，请更改措辞并重试。

答案按照与问题相同的顺序返回。
`Map.of(...)` 没有顺序，因此当顺序对您重要时，请逐个将问题添加到构建器，或使用 `LinkedHashMap`。

### 输入 {#inputs}

输入是问题所针对的内容。
`DecisionInput` 提供三种输入，`DecisionPrompt` 构建器为每种输入都有一个方法。

| 输入 | 用于 |
| --- | --- |
| `text(String)` | 纯文本，例如客户消息。对于带图像的文本，使用 `content(MessagePart...)`。它采用与聊天消息相同的内容部分，例如 `TextPart` 后跟 `MediaPart`。 |
| `fields(Map)` | 由命名字段组成的输入，例如客户消息以及关于客户订单的数字。模型获取每个值及其名称，因此它知道每个值的含义。值可以是字符串、数字、布尔值、null、映射和列表。顶级字段也可以包含内容部分，例如图像。使用 `LinkedHashMap` 保持字段顺序。 |
| `conversation(List<Message>)` | 对话，由 `ChatModel` 采用的相同 `Message` 类型组成。用于检查交换，例如，最后一个助手答案是否正确。 |

对于任何类型的输入，`call(DecisionInput, Map)` 的工作方式与 `call(String, Map)` 相同：

```java
Map<String, Object> customer = new LinkedHashMap<>();
customer.put("message", "This is the third time my order arrives late.");
customer.put("orders", 12);
customer.put("late_deliveries", 3);

DecisionResponse repeated = decisionModel.call(DecisionInput.fields(customer),
        Map.of("repeated", YesNoQuestion.of("Does the customer say that the problem happened before?")));

// 预期：否，因为助手谈论的是交货日期，而不是退货
DecisionResponse answered = decisionModel.call(
        DecisionInput.conversation(List.of(
            new UserMessage("Can I return the headphones?"),
            new AssistantMessage("Your order will arrive on Friday."))),
        Map.of("answered", YesNoQuestion.of("Does the last assistant message answer the user's question?")));
```

并非每个提供商都支持每种输入或内容部分，例如图像。
详情请参见提供商页面。

### 选项 {#options}

`DecisionOptions` 保存调用的设置，例如要使用的模型。
在提示上设置它以更改模型对一次调用的默认设置。
例如，使用 Ollama，您可以为一次调用使用更大的模型：

```java
DecisionPrompt prompt = DecisionPrompt.builder()
    .text("Where is my order? I ordered it two weeks ago.")
    .question("topic", ChoiceQuestion.of("What is the message about?",
            "delivery", "product", "account", "other"))
    .options(DecisionOptions.builder().model("d1-omni:2b").build())
    .build();
```

选项是不可变的。
`mutate()` 返回一个从其值开始的构建器，`combineWith(...)` 在构建器上设置另一个构建器设置的值。
这就是模型如何将其默认设置与提示的设置结合起来：提示的设置只更改它们设置的内容，模型的默认设置适用于其余部分。
每个提供商都有自己的选项类，其页面上有更多设置。

## 读取答案 {#reading-answers}

`DecisionResponse` 为每个问题保存一个答案，以及调用的元数据。

![The response](/spring/spring-ai/images/decision/decision-response-classes.svg)

通过名称获取问题的答案，使用其类型的方法：`getYesNo(name)`、`getChoice(name)` 或 `getScore(name)`。
`getAnswer(name, Class)` 对任何类型的答案执行相同的操作。
`hasAnswer(name)` 告知响应是否有问题的答案，包括拒绝。

### 是/否答案 {#yesno-answers}

`YesNoAnswer` 有是的概率，作为 `getProbability()`。
当该概率至少为 `0.5` 时，`isYes()` 回答是。
使用 `isYes(double)`，您可以选择阈值：

```java
// 只有当模型非常确定时才自动打开维修工单
boolean defect = response.getYesNo("defect").isYes(0.9);
```

### 选择答案 {#choice-answers}

`ChoiceAnswer` 有选定的选项，作为 `getValue()`。
当提供商报告时，它还有每个选项的概率：

- `getProbability()` 用于选定的选项；
- `getProbability(option)` 用于任何选项；
- `getRankedOptions()` 用于所有选项，从最可能到最不可能。

如果选定的选项只是比第二个稍微可能一点，消息就不清楚。
在这种情况下，人可能处理得更好。

`ChoiceAnswer` 总是命名一个选项，即使没有一个适合。
当"以上都不是"是真实结果时，将其作为 `YesNoQuestion` 与选择一起询问。

### 分数答案 {#score-answers}

`ScoreAnswer` 有三种读取结果的方式：

- `getNearestLevel()`：最可能级别的位置，从 `0` 开始。
  使用这个来采取行动。
  如果两个级别同样可能，它返回更接近预期级别的那个。
- `getValue()`：预期级别，即按概率加权的平均级别。
  它是 `0` 和级别数减一之间的十进制数。
  例如，`1.5` 表示模型在第二和第三级别之间分裂。
- `getRoundedLevel()`：预期级别，四舍五入到最近的级别。

当提供商报告时，`getProbabilities()` 还有每个级别的概率。
没有它们，或者当它们都不高于零时，`getNearestLevel()` 返回与 `getRoundedLevel()` 相同的级别。

预期级别可能是模型认为不可能的级别：

```java
// 级别 unhappy、neutral、happy 的概率 0.5、0、0.5
ScoreAnswer satisfaction = response.getScore("satisfaction");
satisfaction.getNearestLevel();  // 0，unhappy：与 happy 一样可能且一样接近 1.0，所以第一个获胜
satisfaction.getValue();         // 1.0，按概率加权的平均级别
satisfaction.getRoundedLevel();  // 1，neutral，根本没有概率
```

### 概率和置信度 {#probabilities-and-confidence}

概率是模型为每个可能结果给出的值。
它们不保证答案是正确的。
您也不能跨模型或跨措辞不同的问题进行比较。
通过在应用程序的真实示例上测试模型来选择阈值，并在更改模型时再次测试。

`ChoiceAnswer` 和 `ScoreAnswer` 还有 `getConfidence()`。
它是提供商对整个答案有多确定的自己的估计，在 `0` 和 `1` 之间。
当提供商不报告时为 `null`。

### 拒绝 {#refusals}

提供商可以拒绝回答一个问题，同时仍然回答其他问题。
该问题获得一个 `RefusalAnswer`，`response.isRefused(name)` 对它返回 `true`。
每种类型的方法，如 `getYesNo(name)`，对被拒绝的问题抛出 `IllegalStateException`。
拒绝不会使调用失败。

### 元数据 {#metadata}

`response.getMetadata()` 有调用的 token 使用量。
当提供商报告时，它还有响应 ID 和回答的模型。

## 可用实现 {#available-implementations}

- [Ollama Decision Models](/spring/spring-ai/api/decision/ollama-decision)
- [OpenAI Decision Models](/spring/spring-ai/api/decision/openai-decision)
- [System One Decision Models](/spring/spring-ai/api/decision/systemone-decision)，用于 TypeSafe、Laya、llmman 和 Ollama

## 可观测性 {#observability}

Spring AI 以与其他模型调用相同的方式观察决策模型调用。
它使用 `gen_ai.client.operation` 观察，操作名称为 `decision`。
参见 [决策模型可观测性](/spring/spring-ai/observability/#_decision_model)。

## 在 Spring AI 中的用法 {#usage-in-spring-ai}

其他 Spring AI 功能也使用决策模型。

- 在 [RAG 管道](/spring/spring-ai/api/retrieval-augmented-generation) 中，[`DecisionDocumentReranker`](/spring/spring-ai/api/retrieval-augmented-generation#_decisiondocumentreranker) 通过询问每个文档是否回答查询来对检索到的文档进行排序。
  [`DecisionDocumentFilter`](/spring/spring-ai/api/retrieval-augmented-generation#_decisiondocumentfilter) 在它们到达提示之前检查它们的提示注入、矛盾和相关性。
- 在 [工具搜索](/spring/spring-ai/api/tools/tool-search-tool) 中，[`DecisionToolIndex`](/spring/spring-ai/api/tools/tool-search-tool#decision-tool-index) 选择可以处理请求的工具，或报告没有工具可以。
