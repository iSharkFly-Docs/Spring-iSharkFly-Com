# Spring Session {#web.spring-session}

Spring Boot 为一系列数据存储提供了 [Spring Session](https://spring.io/projects/spring-session) 自动配置。
每个数据存储都提供了特定的 Spring Boot starter。

构建 servlet Web 应用程序时，可以自动配置以下存储：

- Redis（`spring-boot-starter-session-data-redis`）
- JDBC（`spring-boot-starter-session-jdbc`）

servlet 自动配置取代了使用 `@Enable*HttpSession` 的需要。

构建响应式 Web 应用程序时，可以通过依赖 `spring-boot-starter-session-data-redis` 来自动配置 Redis 存储。
这取代了使用 `@EnableRedisWebSession` 的需要。

每个存储都有特殊设置，例如，对于jdbc存储可自定义表名：

::: code-group
```properties [Properties]
spring.session.jdbc.table-name=SESSIONS
```

```yaml [YAML]
spring:
  session:
    jdbc:
      table-name: "SESSIONS"
```
:::

要设置会话超时，你可以使用 `spring.session.timeout` 属性。
如果在 servlet Web 应用程序中未设置该属性，自动配置将回退到 `server.servlet.session.timeout` 的值。
要以编程方式提供超时，请定义一个 [`SessionTimeout`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/session/autoconfigure/SessionTimeout.html) bean。

你可以使用 `@Enable*HttpSession`（servlet）或 `@EnableRedisWebSession`（响应式）来控制 Spring Session 的配置。
这将导致自动配置退出。
或者，直接依赖相关的 Spring Session 模块，而不是使用 Spring Boot 的 Spring Session starter 之一。
无论采用哪种方法，都可以使用注解的属性而不是前面描述的配置属性来配置 Spring Session。
