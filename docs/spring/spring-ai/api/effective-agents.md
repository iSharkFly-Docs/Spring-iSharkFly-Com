# 构建有效的 Agents {#effective-agents}

在最近的研究出版物 [Building Effective Agents](https://www.anthropic.com/research/building-effective-agents) 中，Anthropic 分享了关于构建有效大型语言模型（LLM）agents 的宝贵见解。这项研究特别有趣的是它强调了简单性和可组合性，而不是复杂的框架。让我们探索如何使用 [Spring AI](https://docs.spring.io/spring-ai/reference/index.html) 将这些原则转化为实际实现。

![Agent Systems](https://raw.githubusercontent.com/spring-io/spring-io-static/refs/heads/main/blog/tzolov/spring-ai-agentic-systems.jpg)

虽然模式描述和图表来自 Anthropic 的原始出版物，但我们将重点关注如何使用 Spring AI 的模型可移植性和结构化输出功能来实现这些模式。我们建议首先阅读原始论文。

spring-ai-examples 仓库中的 [agentic-patterns](https://github.com/spring-projects/spring-ai-examples/tree/main/agentic-patterns) 目录包含以下示例的所有代码。

## Agentic 系统 {#agentic-systems}

研究出版物在两种 agentic 系统类型之间做出了重要的架构区分：

1. **工作流（Workflows）**：通过预定义的代码路径编排 LLM 和工具的系统（例如，规定性系统）
2. **Agents**：LLM 动态指导其自身流程和工具使用的系统

关键见解是，虽然完全自主的 agents 可能看起来很有吸引力，但工作流通常为定义明确的任务提供更好的可预测性和一致性。这与企业对可靠性和可维护性至关重要的要求完美契合。

让我们检查 Spring AI 如何通过五种基本模式实现这些概念，每种模式服务于特定的用例：

### 1. 链式工作流 {#1-28chain-workflow29}

链式工作流模式体现了将复杂任务分解为更简单、更易管理步骤的原则。

![Prompt Chaining Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F7418719e3dab222dccb379b8879e1dc08ad34c78-2401x1000.png&w=3840&q=75)

**何时使用：**
- 具有明确顺序步骤的任务
- 当您想以延迟换取更高准确性时
- 当每个步骤都建立在前一步输出之上时

以下是 Spring AI 实现的实际示例：

```java
public class ChainWorkflow {
    private final ChatClient chatClient;
    private final String[] systemPrompts;

    public String chain(String userInput) {
        String response = userInput;
        for (String prompt : systemPrompts) {
            String input = String.format("{%s}\n {%s}", prompt, response);
            response = chatClient.prompt(input).call().content();
        }
        return response;
    }
}
```

此实现展示了几个关键原则：

- 每个步骤都有明确的职责
- 一个步骤的输出成为下一步的输入
- 链易于扩展和维护

### 2. 并行化工作流 {#2-30parallelization-workflow31}

LLM 可以同时处理任务，并以编程方式聚合其输出。

![Parallelization Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F406bb032ca007fd1624f261af717d70e6ca86286-2401x1000.png&w=3840&q=75)

**何时使用：**
- 处理大量类似但独立的项目
- 需要多个独立视角的任务
- 当处理时间关键且任务可并行化时

```java
List<String> parallelResponse = new ParallelizationWorkflow(chatClient)
    .parallel(
        "Analyze how market changes will impact this stakeholder group.",
        List.of(
            "Customers: ...",
            "Employees: ...",
            "Investors: ...",
            "Suppliers: ..."
        ),
        4
    );
```

### 3. 路由工作流 {#3-32routing-workflow33}

路由模式实现智能任务分发，为不同类型的输入启用专门处理。

![Routing Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F5c0c0e9fe4def0b584c04d37849941da55e5e71c-2401x1000.png&w=3840&q=75)

**何时使用：**
- 具有不同输入类别的复杂任务
- 当不同输入需要专门处理时
- 当分类可以准确处理时

```java
@Autowired
private ChatClient chatClient;

RoutingWorkflow workflow = new RoutingWorkflow(chatClient);

Map<String, String> routes = Map.of(
    "billing", "You are a billing specialist. Help resolve billing issues...",
    "technical", "You are a technical support engineer. Help solve technical problems...",
    "general", "You are a customer service representative. Help with general inquiries..."
);

String input = "My account was charged twice last week";
String response = workflow.route(input, routes);
```

### 4. 编排器-工作者 {#4-34orchestrator-workers35}

![Orchestration Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F8985fc683fae4780fb34eab1365ab78c7e51bc8e-2401x1000.png&w=3840&q=75)

**何时使用：**
- 子任务无法预先预测的复杂任务
- 需要不同方法或视角的任务
- 需要自适应问题解决的情况

```java
public class OrchestratorWorkersWorkflow {
    public WorkerResponse process(String taskDescription) {
        // 1. 编排器分析任务并确定子任务
        OrchestratorResponse orchestratorResponse = // ...

        // 2. 工作者并行处理子任务
        List<String> workerResponses = // ...

        // 3. 结果合并为最终响应
        return new WorkerResponse(/*...*/);
    }
}
```

使用示例：

```java
ChatClient chatClient = // ... 初始化聊天客户端
OrchestratorWorkersWorkflow workflow = new OrchestratorWorkersWorkflow(chatClient);

WorkerResponse response = workflow.process(
    "Generate both technical and user-friendly documentation for a REST API endpoint"
);

System.out.println("Analysis: " + response.analysis());
System.out.println("Worker Outputs: " + response.workerResponses());
```

### 5. 评估器-优化器 {#5-36evaluator-optimizer37}

![Evaluator-Optimizer Workflow](https://www.anthropic.com/_next/image?url=https%3A%2F%2Fwww-cdn.anthropic.com%2Fimages%2F4zrzovbb%2Fwebsite%2F14f51e6406ccb29e695da48b17017e899a6119c7-2401x1000.png&w=3840&q=75)

**何时使用：**
- 存在明确的评估标准
- 迭代优化提供可衡量的价值
- 任务受益于多轮批评

```java
public class EvaluatorOptimizerWorkflow {
    public RefinedResponse loop(String task) {
        Generation generation = generate(task, context);
        EvaluationResponse evaluation = evaluate(generation.response(), task);
        return new RefinedResponse(finalSolution, chainOfThought);
    }
}
```

使用示例：

```java
ChatClient chatClient = // ... 初始化聊天客户端
EvaluatorOptimizerWorkflow workflow = new EvaluatorOptimizerWorkflow(chatClient);

RefinedResponse response = workflow.loop(
    "Create a Java class implementing a thread-safe counter"
);

System.out.println("Final Solution: " + response.solution());
System.out.println("Evolution: " + response.chainOfThought());
```

## Spring AI 的实现优势 {#spring-ais-implementation-advantages}

Spring AI 对这些模式的实现提供了几个与 Anthropic 建议一致的优势：

### 模型可移植性 {#38model-portability39}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

### 结构化输出 {#40structured-output41}

```java
EvaluationResponse response = chatClient.prompt(prompt)
    .call()
    .entity(EvaluationResponse.class);
```

### 一致的 API {#42consistent-api43}

- 跨不同 LLM 提供商的统一接口
- 内置错误处理和重试
- 灵活的提示管理

## 最佳实践和建议 {#best-practices-and-recommendations}

- **从简单开始**
- 在增加复杂性之前从基本工作流开始
- 使用满足您要求的最简单模式
- 仅在需要时添加复杂性
- **为可靠性设计**
- 实现清晰的错误处理
- 尽可能使用类型安全的响应
- 在每个步骤构建验证
- **考虑权衡**
- 平衡延迟与准确性
- 评估何时使用并行处理
- 在固定工作流和动态 agents 之间做出选择

## 未来工作 {#future-work}

这些指南将更新以探索如何构建更高级的 Agents，将这些基础模式与复杂功能相结合：

**模式组合**
- 组合多个模式以创建更强大的工作流
- 构建利用每种模式优势的混合系统
- 创建可适应不断变化需求的灵活架构

**高级 Agent 内存管理**
- 实现跨对话的持久内存
- 高效管理上下文窗口
- 开发长期知识保留策略

**工具和 Model-Context Protocol (MCP) 集成**
- 通过标准化接口利用外部工具
- 实现 MCP 以增强模型交互
- 构建可扩展的 agent 架构

## 结论 {#conclusion}

Anthropic 研究见解与 Spring AI 实际实现的结合为构建有效的基于 LLM 的系统提供了强大的框架。

通过遵循这些模式和原则，开发人员可以创建健壮、可维护且有效的 AI 应用程序，这些应用程序提供真正的价值，同时避免不必要的复杂性。

关键是要记住，有时最简单的解决方案是最有效的。从基本模式开始，彻底了解您的用例，只有在明显改善系统性能或能力时才添加复杂性。
