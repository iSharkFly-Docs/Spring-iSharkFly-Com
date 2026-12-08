# Spring Session {#web.spring-session}

Spring Boot provides [Spring Session](https://spring.io/projects/spring-session) auto-configuration for a range of data stores.
For each data store, a specific Spring Boot starter is provided.

When building a servlet web application, the following stores can be auto-configured:

- Redis (`spring-boot-starter-session-data-redis`)
- JDBC (`spring-boot-starter-session-jdbc`)

The servlet auto-configuration replaces the need to use `@Enable*HttpSession`.

When building a reactive web application, the Redis store can be auto-configured by depending on `spring-boot-starter-session-data-redis`.
This replaces the need to use `@EnableRedisWebSession`.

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

For setting the timeout of the session you can use the `spring.session.timeout` property.
If that property is not set with a servlet web application, the auto-configuration falls back to the value of `server.servlet.session.timeout`.
To provide the timeout programmatically, define a [`SessionTimeout`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/session/autoconfigure/SessionTimeout.html) bean.

You can take control over Spring Session’s configuration using `@Enable*HttpSession` (servlet) or `@EnableRedisWebSession` (reactive).
This will cause the auto-configuration to back off.
Alternatively, depend on the relevant Spring Session module directly rather than using one of Spring Boot’s starters for Spring Session.
With either approach, Spring Session can then be configured using the annotation’s attributes rather than the previously described configuration properties.
