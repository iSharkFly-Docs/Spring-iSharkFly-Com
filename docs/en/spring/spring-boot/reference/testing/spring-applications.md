# 测试Spring应用 {#testing.spring-applications}

依赖注入主要优势之一就是它能够让你的代码更容易进行单元测试。你只需简单的通过`new`操作符实例化对象，甚至不需要涉及Spring，也可以使用模拟对象替换真正的依赖。

通常，你需要超越单元测试并开始集成测试（使用 Spring [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)）。
能够执行集成测试而不需要部署应用程序或连接其他基础设施是非常有用的。

Spring 框架包含一个专门用于此类集成测试的测试模块。
你可以直接声明对 `org.springframework:spring-test` 的依赖，或使用 `spring-boot-starter-test` 启动器来传递性地引入它。

如果以前没有使用过`spring-test`模块，可以查看Spring框架参考文档中的[相关章节](https://docs.spring.io/spring-framework/reference/7.0/testing.html)。
