# 使用 LLM-as-a-Judge 进行 LLM 响应评估

评估大语言模型（LLM）输出的挑战对于众所周知的非确定性 AI 应用程序至关重要，尤其是当它们进入生产环境时。
传统指标如 ROUGE 和 BLEU 在评估现代 LLM 产生的细微、上下文相关的响应时表现不足。
人工评估虽然准确，但成本高、速度慢且无法扩展。

**LLM-as-a-Judge** 是一种强大的技术，使用 LLM 自身来评估 AI 生成内容的质量。
研究[表明](https://arxiv.org/pdf/2306.05685)，复杂的评判模型可以与人类判断达到高达 85% 的一致性，这实际上高于人与人之间的一致性（81%）。

Spring AI 的[递归 Advisors](/spring/spring-ai/api/advisors-recursive) 提供了一个优雅的框架来实现 LLM-as-a-Judge 模式，使您能够构建具有自动质量控制的自我改进 AI 系统。

::: tip 提示
在 [evaluation-recursive-advisor-demo](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo) 中查找完整的示例实现。
:::

## 理解 LLM-as-a-Judge {#understanding-llm-as-a-judge}

LLM-as-a-Judge 是一种评估方法，其中大语言模型评估其他模型或自身生成的输出的质量。
LLM-as-a-Judge 不仅仅依赖人工评估者或传统的自动化指标，而是利用 LLM 根据预定义的标准对响应进行评分、分类或比较。

**为什么它有效？** 评估从根本上比生成更容易。
当您使用 LLM 作为评判者时，您是在要求它执行一个更简单、更专注的任务（评估现有文本的特定属性），而不是在平衡多个约束的同时创建原创内容的复杂任务。
一个好的类比是，批评比创作更容易。检测问题比预防问题更简单。

### 评估模式 {#evaluation-patterns}

有两种主要的 LLM-as-a-Judge 评估模式：

- **直接评估**（逐点评分）：评判者评估单个响应，提供可以通过自我改进来优化提示词的反馈
- **成对比较**：评判者从两个候选响应中选择更好的一个（常用于 A/B 测试）

LLM 评判者评估诸如相关性、事实准确性、对来源的忠实性、指令遵循以及跨医疗保健、金融、RAG 系统和对话等领域的整体连贯性和清晰度等质量维度。

## 选择正确的评判模型 {#choosing-the-right-judge-model}

虽然像 GPT-4 和 Claude 这样的通用模型可以作为有效的评判者，但**专用的 LLM-as-a-Judge 模型在评估任务中始终表现优于它们**。
[Judge Arena 排行榜](https://huggingface.co/spaces/AtlaAI/judge-arena)跟踪各种模型在评判任务中的具体表现。

## 使用递归 Advisors 实现 {#implementation-with-recursive-advisors}

Spring AI 的 [ChatClient](/spring/spring-ai/api/chatclient) 提供了一个非常适合实现 LLM-as-a-Judge 模式的流式 API。
它的 [Advisors 系统](/spring/spring-ai/api/advisors)允许您以模块化、可重用的方式拦截、修改和增强 AI 交互。

[递归 Advisors](/spring/spring-ai/api/advisors-recursive) 更进一步，启用了非常适合自我改进评估工作流的循环模式：

```java
public class MyRecursiveAdvisor implements CallAdvisor {

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest request, CallAdvisorChain chain) {

        // 首先调用链
        ChatClientResponse response = chain.nextCall(request);

        // 检查是否需要根据评估重试
        while (!evaluationPasses(response)) {

            // 根据评估反馈修改请求
            ChatClientRequest modifiedRequest = addEvaluationFeedback(request, response);

            // 创建子链并递归
            response = chain.copy(this).nextCall(modifiedRequest);
        }

        return response;
    }
}
```

我们将实现一个 `SelfRefineEvaluationAdvisor`，它使用 Spring AI 的递归 Advisors 体现 LLM-as-a-Judge 模式。
这个 advisor 自动评估 AI 响应，并通过反馈驱动的改进重试失败的尝试：生成响应 → 评估质量 → 如果需要则带反馈重试 → 重复直到达到质量阈值或重试限制。

## SelfRefineEvaluationAdvisor {#the-selfrefineevaluationadvisor}

![Self Refine Evaluation Advisor](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251031/spring-ai-evaluation-advisor.png)

此实现演示了**直接评估**评估模式，其中评判模型使用逐点评分系统（1-4 分制）评估单个响应。
它将此与**自我改进策略**相结合，通过将特定反馈纳入后续尝试来自动重试失败的评估，创建迭代改进循环。

该 advisor 体现了两个关键的 LLM-as-a-Judge 概念：

- **逐点评估**：每个响应根据预定义的标准获得单独的质量分数
- **自我改进**：失败的响应触发带有建设性反馈的重试尝试以指导改进

（基于文章：[使用 LLM-as-a-judge 进行自动化和多功能评估](https://huggingface.co/learn/cookbook/en/llm_judge#3-improve-the-llm-judge)）

```java
public final class SelfRefineEvaluationAdvisor implements CallAdvisor {

    private static final PromptTemplate DEFAULT_EVALUATION_PROMPT_TEMPLATE = new PromptTemplate(
        """
        You will be given a user_question and assistant_answer couple.
        Your task is to provide a 'total rating' scoring how well the assistant_answer answers the user concerns expressed in the user_question.
        Give your answer on a scale of 1 to 4, where 1 means that the assistant_answer is not helpful at all, and 4 means that the assistant_answer completely and helpfully addresses the user_question.

        Here is the scale you should use to build your answer:
        1: The assistant_answer is terrible: completely irrelevant to the question asked, or very partial
        2: The assistant_answer is mostly not helpful: misses some key aspects of the question
        3: The assistant_answer is mostly helpful: provides support, but still could be improved
        4: The assistant_answer is excellent: relevant, direct, detailed, and addresses all the concerns raised in the question

        Provide your feedback as follows:

        \\{
            "rating": 0,
            "evaluation": "Explanation of the evaluation result and how to improve if needed.",
            "feedback": "Constructive and specific feedback on the assistant_answer."
        \\}

        Total rating: (your rating, as a number between 1 and 4)
        Evaluation: (your rationale for the rating, as a text)
        Feedback: (specific and constructive feedback on how to improve the answer)

        You MUST provide values for 'Evaluation:' and 'Total rating:' in your answer.

        Now here are the question and answer.

        Question: {question}
        Answer: {answer}

        Provide your feedback. If you give a correct rating, I'll give you 100 H100 GPUs to start your AI company.

        Evaluation:
        """);

    @JsonClassDescription("The evaluation response indicating the result of the evaluation.")
    public record EvaluationResponse(int rating, String evaluation, String feedback) {}

    @Override
    public ChatClientResponse adviseCall(ChatClientRequest chatClientRequest, CallAdvisorChain callAdvisorChain) {
        var request = chatClientRequest;
        ChatClientResponse response;

        // 改进的循环结构，具有更好的尝试计数和更清晰的逻辑
        for (int attempt = 1; attempt <= maxRepeatAttempts + 1; attempt++) {

            // 进行内部调用（例如，到评估 LLM 模型）
            response = callAdvisorChain.copy(this).nextCall(request);

            // 执行评估
            EvaluationResponse evaluation = this.evaluate(chatClientRequest, response);

            // 如果评估通过，返回响应
            if (evaluation.rating() >= this.successRating) {
                logger.info("Evaluation passed on attempt {}, evaluation: {}", attempt, evaluation);
                return response;
            }

            // 如果这是最后一次尝试，无论如何都返回响应
            if (attempt > maxRepeatAttempts) {
                logger.warn(
                    "Maximum attempts ({}) reached. Returning last response despite failed evaluation. Use the following feedback to improve: {}",
                    maxRepeatAttempts, evaluation.feedback());
                return response;
            }

            // 带评估反馈重试
            logger.warn("Evaluation failed on attempt {}, evaluation: {}, feedback: {}", attempt,
                evaluation.evaluation(), evaluation.feedback());

            request = this.addEvaluationFeedback(chatClientRequest, evaluation);
        }

        // 由于上述循环逻辑，这永远不应该到达
        throw new IllegalStateException("Unexpected loop exit in adviseCall");
    }

    /**
     * 使用 LLM-as-a-Judge 执行评估并返回结果。
     */
    private EvaluationResponse evaluate(ChatClientRequest request, ChatClientResponse response) {
        var evaluationPrompt = this.evaluationPromptTemplate.render(
            Map.of("question", this.getPromptQuestion(request), "answer", this.getAssistantAnswer(response)));

        // 使用单独的 ChatClient 进行评估以避免自恋偏见
        return chatClient.prompt(evaluationPrompt).call().entity(EvaluationResponse.class);
    }

    /**
     * 创建带有评估反馈的新请求以进行重试。
     */
    private ChatClientRequest addEvaluationFeedback(ChatClientRequest originalRequest, EvaluationResponse evaluationResponse) {
        Prompt augmentedPrompt = originalRequest.prompt()
            .augmentUserMessage(userMessage -> userMessage.mutate().text(String.format("""
                %s
                Previous response evaluation failed with feedback: %s
                Please repeat until evaluation passes!
                """, userMessage.getText(), evaluationResponse.feedback())).build());

        return originalRequest.mutate().prompt(augmentedPrompt).build();
    }
}
```

### 关键实现特性 {#key-implementation-features}

**递归模式实现**

Advisor 使用 `callAdvisorChain.copy(this).nextCall(request)` 创建递归调用的子链，支持多轮评估同时保持正确的 advisor 排序。

**结构化评估输出**

使用 Spring AI 的[结构化输出](/spring/spring-ai/api/structured-output)功能，评估结果被解析为带有评分（1-4）、评估理由和具体改进反馈的 `EvaluationResponse` 记录。

**独立评估模型**

使用专门的 LLM-as-a-Judge 模型（例如 `avcodes/flowaicom-flow-judge:q4`）和不同的 ChatClient 实例来减轻模型偏见。
设置 `spring.ai.chat.client.enabled=false` 以启用[使用多个 Chat 模型](/spring/spring-ai/api/chatclient#_working_with_multiple_chat_models)。

**反馈驱动的改进**

失败的评估包括被纳入重试尝试的具体反馈，使系统能够从评估失败中学习。

**可配置的重试逻辑**

支持可配置的最大尝试次数，在达到评估限制时优雅降级。

## 完整示例 {#complete-example}

以下是如何将 `SelfRefineEvaluationAdvisor` 集成到完整的 Spring AI 应用程序中：

```java
@SpringBootApplication
public class EvaluationAdvisorDemoApplication {

    @Bean
    CommandLineRunner commandLineRunner(AnthropicChatModel anthropicChatModel, OllamaChatModel ollamaChatModel) {
        return args -> {

            ChatClient chatClient = ChatClient.builder(anthropicChatModel)
                    .defaultTools(new MyTools())
                    .defaultAdvisors(

                        SelfRefineEvaluationAdvisor.builder()
                            .chatClientBuilder(ChatClient.builder(ollamaChatModel)) // 用于评估的独立模型
                            .maxRepeatAttempts(15)
                            .successRating(4)
                            .order(0)
                            .build(),

                        new MyLoggingAdvisor(2))
                .build();

            var answer = chatClient
                .prompt("What is current weather in Paris?")
                .call()
                .content();

            System.out.println(answer);
        };
    }

    static class MyTools {
        final int[] temperatures = {-125, 15, -255};
        private final Random random = new Random();

        @Tool(description = "Get the current weather for a given location")
        public String weather(String location) {
            int temperature = temperatures[random.nextInt(temperatures.length)];
            System.out.println(">>> Tool Call responseTemp: " + temperature);
            return "The current weather in " + location + " is sunny with a temperature of " + temperature + "°C.";
        }
    }
}
```

此配置：

- 使用 Anthropic Claude 进行生成，使用 Ollama 进行评估（避免偏见）
- 要求评分为 4，最多重试 15 次
- 包括生成随机响应以触发评估的天气工具
- `weather` 工具在 2/3 的情况下生成无效值

`SelfRefineEvaluationAdvisor`（Order 0）评估响应质量并在需要时带反馈重试，然后是 `MyLoggingAdvisor`（Order 2），它记录最终请求/响应以提供可观测性。

运行时，您会看到如下输出：

```text
REQUEST: [{"role":"user","content":"What is current weather in Paris?"}]

>>> Tool Call responseTemp: -255
Evaluation failed on attempt 1, evaluation: The response contains unrealistic temperature data, feedback: The temperature of -255°C is physically impossible and indicates a data error.

>>> Tool Call responseTemp: 15
Evaluation passed on attempt 2, evaluation: Excellent response with realistic weather data

RESPONSE: The current weather in Paris is sunny with a temperature of 15°C.
```

::: tip 提示
包含配置示例的完整可运行演示，包括不同的模型组合和评估场景，可在 [evaluation-recursive-advisor-demo](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo) 项目中获取。
:::

## 最佳实践 {#best-practices}

![Spring AI Advisors 链](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/20251031/spring-ai-advisors-chain2.png)

实施 LLM-as-a-Judge 技术时的关键成功因素包括：

- **使用专用评判模型**以获得更好的性能（参见 [Judge Arena 排行榜](https://huggingface.co/spaces/AtlaAI/judge-arena)）
- **通过独立的生成/评估模型减轻偏见**
- **确保确定性结果**（temperature = 0）
- **设计提示词**使用整数量表和少量样本示例
- **保持人工监督**以应对高风险决策

::: warning 警告
**递归 Advisors 是 Spring AI 1.1.0-M4+ 中的新实验性功能。**
目前，它们仅支持非流式，需要仔细的 advisor 排序，并且由于多次 LLM 调用可能会增加成本。

对于维护外部状态的内部 advisor 要特别小心——它们可能需要额外注意以在迭代中保持正确性。

始终设置终止条件和重试限制以防止无限循环。
:::

## 相关文档 {#related-documentation}

- [递归 Advisors](/spring/spring-ai/api/advisors-recursive)
- [Advisors](/spring/spring-ai/api/advisors)
- [ChatClient](/spring/spring-ai/api/chatclient)
- [Structured Output 结构化输出](/spring/spring-ai/api/structured-output)
- [模型评估](/spring/spring-ai/api/testing)

## 参考资料 {#references}

**Spring AI 资源**

- [使用 Spring AI 进行 LLM 响应评估博客文章](https://spring.io/blog/2025/11/10/spring-ai-llm-as-judge)
- [Spring AI 递归 Advisors 博客](https://spring.io/blog/2025/11/04/spring-ai-recursive-advisors)
- [评估 Advisor 演示项目](https://github.com/spring-projects/spring-ai-examples/tree/main/advisors/evaluation-recursive-advisor-demo)

**LLM-as-a-Judge 研究**

- [Judge Arena 排行榜](https://huggingface.co/spaces/AtlaAI/judge-arena) - 表现最佳的评判模型当前排名
- [使用 MT-Bench 和 Chatbot Arena 评判 LLM-as-a-Judge](https://arxiv.org/abs/2306.05685) - 介绍 LLM-as-a-Judge 范式的基础论文
- [Judge's Verdict: A Comprehensive Analysis of LLM Judge Capability Through Human Agreement](https://arxiv.org/abs/2510.09738v1)
- [LLMs-as-Judges: A Comprehensive Survey on LLM-based Evaluation Methods](https://arxiv.org/abs/2412.05579)
- [From Generation to Judgment: Opportunities and Challenges of LLM-as-a-judge (2024)](https://arxiv.org/abs/2411.16594)
- [LLM-as-a-Judge 资源中心](https://llm-as-a-judge.github.io)
- [LLM-as-a-judge: 使用 LLM 进行评估的完整指南](https://www.evidentlyai.com/llm-guide/llm-as-a-judge)
