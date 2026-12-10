# Spring 集成 {#messaging.spring-integration}

Spring Boot 为使用 [Spring Integration](https://spring.io/projects/spring-integration) 提供了多项便利，包括 `spring-boot-starter-integration` starter。
Spring Integration 提供了消息传递以及其他传输（如 HTTP、TCP 等）的抽象。
如果 Spring Integration 在你的 classpath 上可用，它会通过 [`@EnableIntegration`](https://docs.spring.io/spring-integration/docs/7.1.x/api/org/springframework/integration/config/EnableIntegration.html) 注解进行初始化。

Spring Integration 轮询逻辑依赖于[自动配置的 `TaskScheduler`](/spring/spring-boot/reference/features/task-execution-and-scheduling)。
默认的 [`PollerMetadata`](https://docs.spring.io/spring-integration/docs/7.1.x/api/org/springframework/integration/scheduling/PollerMetadata.html)（每秒轮询无限数量的消息）可以使用 `spring.integration.poller.*` 配置属性进行自定义。

Spring Boot 还配置了一些由额外 Spring Integration 模块存在触发的功能。
如果 `spring-integration-jmx` 也在 classpath 上，消息处理统计信息会通过 JMX 发布。
如果 `spring-integration-jdbc` 可用，可以在启动时创建默认数据库模式，如下行所示：

::: code-group
```properties [Properties]
spring.integration.jdbc.initialize-schema=always
```

```yaml [YAML]
spring:
  integration:
    jdbc:
      initialize-schema: "always"
```
:::

如果 `spring-integration-rsocket` 可用，开发人员可以使用 `spring.rsocket.server.*` 属性配置 RSocket 服务器，并让它使用 [`IntegrationRSocketEndpoint`](https://docs.spring.io/spring-integration/docs/7.1.x/api/org/springframework/integration/rsocket/IntegrationRSocketEndpoint.html) 或 [`RSocketOutboundGateway`](https://docs.spring.io/spring-integration/docs/7.1.x/api/org/springframework/integration/rsocket/outbound/RSocketOutboundGateway.html) 组件来处理传入的 RSocket 消息。
此基础设施可以处理 Spring Integration RSocket 通道适配器和 [`@MessageMapping`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/messaging/handler/annotation/MessageMapping.html) 处理器（需要配置 `spring.integration.rsocket.server.message-mapping-enabled`）。

Spring Boot 也可以使用配置属性自动配置 [`ClientRSocketConnector`](https://docs.spring.io/spring-integration/docs/7.1.x/api/org/springframework/integration/rsocket/ClientRSocketConnector.html)：

::: code-group
```properties [Properties]
spring.integration.rsocket.client.host=example.org
spring.integration.rsocket.client.port=9898
```

```yaml [YAML]
# 通过 TCP 连接到 RSocket 服务器
spring:
  integration:
    rsocket:
      client:
        host: "example.org"
        port: 9898
```
:::

::: code-group
```properties [Properties]
spring.integration.rsocket.client.uri=ws://example.org
```

```yaml [YAML]
# 通过 WebSocket 连接到 RSocket 服务器
spring:
  integration:
    rsocket:
      client:
        uri: "ws://example.org"
```
:::

请参阅 [`IntegrationAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-integration/src/main/java/org/springframework/boot/integration/autoconfigure/IntegrationAutoConfiguration.java) 和 [`IntegrationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/integration/autoconfigure/IntegrationProperties.html) 类了解更多详情。
