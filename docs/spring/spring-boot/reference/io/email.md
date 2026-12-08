# 发送邮件 {#io.email}

Spring框架通过[`JavaMailSender`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/mail/javamail/JavaMailSender.html)接口为发送邮件提供了一个简单的抽象，并且Spring Boot也为它提供了自动配置和一个starter模块。 具体查看JavaMailSender参考文档。

::: tip 提示
有关如何使用 [`JavaMailSender`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/mail/javamail/JavaMailSender.html) 的详细说明，请参阅[参考文档](https://docs.spring.io/spring-framework/reference/7.0/integration/email.html)。
:::

如果`spring.mail.host`和相关的libraries（通过`spring-boot-starter-mail`定义的）都可用，Spring Boot将创建一个默认的[`JavaMailSender`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/mail/javamail/JavaMailSender.html)，该sender可以通过`spring.mail`命名空间下的配置项进一步自定义，具体参考[MailProperties](http://github.com/spring-projects/spring-boot/tree/master/spring-boot-autoconfigure/src/main/java/org/springframework/boot/autoconfigure/mail/MailProperties.java)。

特别是，某些默认超时值是无限的，你可能想要更改它以避免线程被无响应的邮件服务器阻塞，如以下示例所示：

::: code-group
```properties [Properties]
spring.mail.properties[mail.smtp.connectiontimeout]=5000
spring.mail.properties[mail.smtp.timeout]=3000
spring.mail.properties[mail.smtp.writetimeout]=5000
```

```yaml [YAML]
spring:
  mail:
    properties:
      "[mail.smtp.connectiontimeout]": 5000
      "[mail.smtp.timeout]": 3000
      "[mail.smtp.writetimeout]": 5000
```
:::

也可以使用 JNDI 中的现有 [`Session`](https://jakarta.ee/specifications/mail/2.1/apidocs/jakarta.mail/jakarta/mail/Session.html) 来配置 [`JavaMailSender`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/mail/javamail/JavaMailSender.html)：

::: code-group
```properties [Properties]
spring.mail.jndi-name=mail/Session
```

```yaml [YAML]
spring:
  mail:
    jndi-name: "mail/Session"
```
:::

当设置了 `jndi-name` 时，它优先于所有其他与 Session 相关的设置。
