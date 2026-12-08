# 测试Spring应用 {#testing.spring-applications}

依赖注入主要优势之一就是它能够让你的代码更容易进行单元测试。你只需简单的通过`new`操作符实例化对象，甚至不需要涉及Spring，也可以使用模拟对象替换真正的依赖。

Often, you need to move beyond unit testing and start integration testing (with a Spring [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)).
It is useful to be able to perform integration testing without requiring deployment of your application or needing to connect to other infrastructure.

The Spring Framework includes a dedicated test module for such integration testing.
You can declare a dependency directly to `org.springframework:spring-test` or use the `spring-boot-starter-test` starter to pull it in transitively.

如果以前没有使用过`spring-test`模块，可以查看Spring框架参考文档中的[相关章节](https://docs.spring.io/spring-framework/reference/7.0/testing.html)。
