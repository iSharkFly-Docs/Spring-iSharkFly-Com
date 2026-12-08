# 审计 {#actuator.auditing}

一旦 Spring Security 生效，Spring Boot Actuator 就会拥有一个灵活的审计框架来发布事件（默认情况下，包括”认证成功”、”失败”和”访问被拒绝”异常）。
此功能对于报告和基于认证失败实现锁定策略非常有用。

你可以通过在应用程序配置中提供一个 [`AuditEventRepository`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/audit/AuditEventRepository.html) 类型的 Bean 来启用审计。
为方便起见，Spring Boot 提供了 [`InMemoryAuditEventRepository`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/audit/InMemoryAuditEventRepository.html)。
[`InMemoryAuditEventRepository`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/audit/InMemoryAuditEventRepository.html) 功能有限，我们建议仅在开发环境中使用它。
对于生产环境，请考虑创建你自己的 [`AuditEventRepository`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/audit/AuditEventRepository.html) 实现。

## 自定义审计 {#actuator.auditing.custom}

要自定义发布的安全事件，你可以提供自己的 [`AbstractAuthenticationAuditListener`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/security/AbstractAuthenticationAuditListener.html) 和 [`AbstractAuthorizationAuditListener`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/security/AbstractAuthorizationAuditListener.html) 实现。

你也可以将审计服务用于自己的业务事件。
为此，可以将 [`AuditEventRepository`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/audit/AuditEventRepository.html) Bean 注入到你的组件中直接使用，或者通过 Spring [`ApplicationEventPublisher`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationEventPublisher.html)（通过实现 [`ApplicationEventPublisherAware`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationEventPublisherAware.html)）发布 [`AuditApplicationEvent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/audit/listener/AuditApplicationEvent.html)。
