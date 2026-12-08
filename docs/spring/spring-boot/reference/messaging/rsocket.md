# RSocket {#messaging.rsocket}

[RSocket](https://rsocket.io) 是一种用于字节流传输的二进制协议。
它通过单个连接上的异步消息传递实现对称交互模型。

Spring Framework 的 `spring-messaging` 模块在客户端和服务器端都为 RSocket 请求者和响应者提供支持。
请参阅 Spring Framework 参考文档的 [RSocket 章节](https://docs.spring.io/spring-framework/reference/7.0/rsocket.html#rsocket-spring) 了解更多详情，包括 RSocket 协议概述。

## RSocket 策略自动配置 {#messaging.rsocket.strategies-auto-configuration}

Spring Boot 自动配置一个 [`RSocketStrategies`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/messaging/rsocket/RSocketStrategies.html) Bean，提供编码和解码 RSocket 负载所需的所有基础设施。
默认情况下，自动配置将尝试按以下顺序配置：

1. 使用 Jackson 的 [CBOR](https://cbor.io/) 编解码器
2. 使用 Jackson 的 JSON 编解码器

`spring-boot-starter-rsocket` starter 提供了这两个依赖项。
请参阅 [Jackson 支持章节](/spring/spring-boot/reference/features/json#features.json.jackson) 了解更多自定义可能性。

开发人员可以通过创建实现 [`RSocketStrategiesCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/rsocket/messaging/RSocketStrategiesCustomizer.html) 接口的 Bean 来自定义 [`RSocketStrategies`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/messaging/rsocket/RSocketStrategies.html) 组件。
请注意，它们的 [`@Order`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/annotation/Order.html) 很重要，因为它决定了编解码器的顺序。

## RSocket 服务器自动配置 {#messaging.rsocket.server-auto-configuration}

Spring Boot 提供 RSocket 服务器自动配置。
`spring-boot-starter-rsocket` 提供了所需的依赖项。

Spring Boot 允许从 WebFlux 服务器通过 WebSocket 暴露 RSocket，或者建立一个独立的 RSocket 服务器。
这取决于应用程序的类型及其配置。

对于 WebFlux 应用程序（即 [`WebApplicationType.REACTIVE`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/WebApplicationType.html#REACTIVE) 类型），只有在以下属性匹配时，RSocket 服务器才会插入到 Web 服务器中：

::: code-group
```properties [Properties]
spring.rsocket.server.mapping-path=/rsocket
spring.rsocket.server.transport=websocket
```

```yaml [YAML]
spring:
  rsocket:
    server:
      mapping-path: "/rsocket"
      transport: "websocket"
```
:::

::: warning 警告
将 RSocket 插入 Web 服务器仅在 Reactor Netty 中受支持，因为 RSocket 本身就是使用该库构建的。
:::

或者，RSocket TCP 或 websocket 服务器会作为独立的嵌入式服务器启动。
除了依赖要求外，唯一需要的配置是为该服务器定义端口：

::: code-group
```properties [Properties]
spring.rsocket.server.port=9898
```

```yaml [YAML]
spring:
  rsocket:
    server:
      port: 9898
```
:::

## Spring Messaging RSocket 支持 {#messaging.rsocket.messaging}

Spring Boot 将自动配置 RSocket 的 Spring Messaging 基础设施。

这意味着 Spring Boot 将创建一个 [`RSocketMessageHandler`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/messaging/rsocket/annotation/support/RSocketMessageHandler.html) Bean，用于处理应用程序的 RSocket 请求。

::: tip 提示
你可以使用 [`@ControllerAdvice`](https://docs.spring.io/spring-framework/reference/7.0/web/webmvc/mvc-controller/ann-advice.html) 来处理异常。
:::

## 使用 RSocketRequester 调用 RSocket 服务 {#messaging.rsocket.requester}

一旦服务器和客户端之间建立了 [`RSocket`](https://javadoc.io/doc/io.rsocket/rsocket-core/1.1.5/io/rsocket/RSocket.html) 通道，任何一方都可以向另一方发送或接收请求。

作为服务器，你可以在 RSocket [`@Controller`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Controller.html) 的任何处理方法上注入 [`RSocketRequester`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/messaging/rsocket/RSocketRequester.html) 实例。
作为客户端，你需要先配置并建立 RSocket 连接。
Spring Boot 为此类情况自动配置了一个带有预期编解码器的 [`RSocketRequester$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/messaging/rsocket/RSocketRequester$Builder.html)，并应用任何 [`RSocketConnectorConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/messaging/rsocket/RSocketConnectorConfigurer.html) Bean。

[`RSocketRequester$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/messaging/rsocket/RSocketRequester$Builder.html) 实例是原型 Bean，意味着每个注入点都会为你提供一个新实例。
这是有意为之的，因为这个构建器是有状态的，你不应该使用同一个实例创建具有不同设置的请求者。

以下代码展示了一个典型示例：

::: code-group
```java [Java]
import reactor.core.publisher.Mono;

import org.springframework.messaging.rsocket.RSocketRequester;
import org.springframework.stereotype.Service;

@Service
public class MyService {

	private final RSocketRequester rsocketRequester;

	public MyService(RSocketRequester.Builder rsocketRequesterBuilder) {
		this.rsocketRequester = rsocketRequesterBuilder.tcp("example.org", 9898);
	}

	public Mono<User> someRSocketCall(String name) {
		return this.rsocketRequester.route("user").data(name).retrieveMono(User.class);
	}

}
```

```kotlin [Kotlin]
import org.springframework.messaging.rsocket.RSocketRequester
import org.springframework.stereotype.Service
import reactor.core.publisher.Mono

@Service
class MyService(rsocketRequesterBuilder: RSocketRequester.Builder) {

	private val rsocketRequester: RSocketRequester

	init {
		rsocketRequester = rsocketRequesterBuilder.tcp("example.org", 9898)
	}

	fun someRSocketCall(name: String): Mono<User> {
		return rsocketRequester.route("user").data(name).retrieveMono(
			User::class.java
		)
	}

}
```
:::
