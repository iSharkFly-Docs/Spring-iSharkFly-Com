# 面向切面编程 {#features.aop}

Spring Boot 为面向切面编程（AOP）提供自动配置。
您可以在 [Spring Framework 参考文档](https://docs.spring.io/spring-framework/reference/7.0/core/aop-api.html)中了解更多关于 Spring AOP 的信息。

默认情况下，Spring Boot 的自动配置将 Spring AOP 配置为使用 CGLib 代理。
要改用 JDK 代理，请将 `spring.aop.proxy-target-class` 设置为 `false`。

如果 AspectJ 在 classpath 上，Spring Boot 的自动配置将自动启用 AspectJ 自动代理，因此不需要 [`@EnableAspectJAutoProxy`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/EnableAspectJAutoProxy.html)。
