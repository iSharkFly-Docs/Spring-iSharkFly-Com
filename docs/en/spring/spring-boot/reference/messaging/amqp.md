# AMQP {#messaging.amqp}

高级消息队列协议（AMQP）是一个用于消息中间件的，平台无关的，线路级（wire-level）协议。Spring AMQP 项目使用 Spring 的核心概念开发基于 AMQP 的消息解决方案，Spring Boot 为通过 RabbitMQ 使用 AMQP 提供了一些便利，包括 `spring-boot-starter-amqp` 'Starter'。

## RabbitMQ 支持 {#messaging.amqp.rabbitmq}

[RabbitMQ](https://www.rabbitmq.com/) 是一个基于 AMQP 协议的轻量级、可靠、可扩展、可移植的消息代理。
Spring 使用 RabbitMQ 通过 AMQP 协议进行通信。

RabbitMQ 配置由 `0` 中的外部配置属性控制。
例如，你可以在 `application.properties` 中声明以下部分：

::: code-group
```properties [Properties]
spring.rabbitmq.host=localhost
spring.rabbitmq.port=5672
spring.rabbitmq.username=admin
spring.rabbitmq.password=secret
```

```yaml [YAML]
spring:
  rabbitmq:
    host: "localhost"
    port: 5672
    username: "admin"
    password: "secret"
```
:::

或者，你可以使用 `addresses` 属性配置相同的连接：

::: code-group
```properties [Properties]
spring.rabbitmq.addresses=amqp://admin:secret@localhost
```

```yaml [YAML]
spring:
  rabbitmq:
    addresses: "amqp://admin:secret@localhost"
```
:::

::: info 注意
以这种方式指定地址时，`host` 和 `port` 属性将被忽略。
如果地址使用 `amqps` 协议，SSL 支持将自动启用。
:::

请参阅 [`RabbitProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/autoconfigure/RabbitProperties.html) 了解更多支持的基于属性的配置选项。
要配置 Spring AMQP 使用的 RabbitMQ [`ConnectionFactory`](https://rabbitmq.github.io/rabbitmq-java-client/api/current/com/rabbitmq/client/ConnectionFactory.html) 的底层细节，请定义一个 [`ConnectionFactoryCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/autoconfigure/ConnectionFactoryCustomizer.html) Bean。

如果上下文中存在 [`ConnectionNameStrategy`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/connection/ConnectionNameStrategy.html) Bean，它将自动用于命名由自动配置的 [`CachingConnectionFactory`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/connection/CachingConnectionFactory.html) 创建的连接。

要对 [`RabbitTemplate`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/core/RabbitTemplate.html) 进行应用程序范围的附加自定义，请使用 [`RabbitTemplateCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/autoconfigure/RabbitTemplateCustomizer.html) Bean。

::: tip 提示
请参阅 [Understanding AMQP, the protocol used by RabbitMQ](https://spring.io/blog/2010/06/14/understanding-amqp-the-protocol-used-by-rabbitmq/) 了解更多详情。
:::

## 发送消息 {#messaging.amqp.sending}

Spring 的 [`AmqpTemplate`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/core/AmqpTemplate.html) 和 [`AmqpAdmin`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/core/AmqpAdmin.html) 会被自动配置，你可以将它们直接注入 Bean 中：

::: code-group
```java [Java]
import org.springframework.amqp.core.AmqpAdmin;
import org.springframework.amqp.core.AmqpTemplate;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	private final AmqpAdmin amqpAdmin;

	private final AmqpTemplate amqpTemplate;

	public MyBean(AmqpAdmin amqpAdmin, AmqpTemplate amqpTemplate) {
		this.amqpAdmin = amqpAdmin;
		this.amqpTemplate = amqpTemplate;
	}

	public void someMethod() {
		this.amqpAdmin.getQueueInfo("someQueue");
	}

	public void someOtherMethod() {
		this.amqpTemplate.convertAndSend("hello");
	}

}
```

```kotlin [Kotlin]
import org.springframework.amqp.core.AmqpAdmin
import org.springframework.amqp.core.AmqpTemplate
import org.springframework.stereotype.Component

@Component
class MyBean(private val amqpAdmin: AmqpAdmin, private val amqpTemplate: AmqpTemplate) {

	fun someMethod() {
		amqpAdmin.getQueueInfo("someQueue")
	}

	fun someOtherMethod() {
		amqpTemplate.convertAndSend("hello")
	}

}
```
:::

::: info 注意
可以使用相似方式注入 [`RabbitMessagingTemplate`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/core/RabbitMessagingTemplate.html)，如果定义 [`MessageConverter`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/support/converter/MessageConverter.html) Bean，它将自动关联到自动配置的 [`AmqpTemplate`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/core/AmqpTemplate.html)。
:::

如有必要，任何定义为 Bean 的 [`Queue`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/core/Queue.html) 都会自动用于在 RabbitMQ 实例上声明相应的队列。

要重试操作，你可以在 [`AmqpTemplate`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/core/AmqpTemplate.html) 上启用重试（例如，在代理连接丢失的情况下）：

::: code-group
```properties [Properties]
spring.rabbitmq.template.retry.enabled=true
spring.rabbitmq.template.retry.initial-interval=2s
```

```yaml [YAML]
spring:
  rabbitmq:
    template:
      retry:
        enabled: true
        initial-interval: "2s"
```
:::

默认情况下，重试是禁用的。
你也可以通过声明一个 [`RabbitTemplateRetrySettingsCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/autoconfigure/RabbitTemplateRetrySettingsCustomizer.html) Bean 以编程方式自定义 [`RetryTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/retry/RetryTemplate.html)。

如果需要创建更多 [`RabbitTemplate`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/core/RabbitTemplate.html) 实例或想要覆盖默认实例，Spring Boot 提供了一个 [`RabbitTemplateConfigurer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/autoconfigure/RabbitTemplateConfigurer.html) Bean，你可以使用它来初始化与自动配置使用的工厂具有相同设置的 [`RabbitTemplate`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/core/RabbitTemplate.html)。

如果上下文中存在 [`RabbitTemplateObservationConvention`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/support/micrometer/RabbitTemplateObservationConvention.html) 类型的 Bean，它将自动配置到 [`RabbitTemplate`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/core/RabbitTemplate.html) 上。

## 向 Stream 发送消息 {#messaging.amqp.sending-stream}

要向特定 stream 发送消息，请指定 stream 的名称，如下例所示：

::: code-group
```properties [Properties]
spring.rabbitmq.stream.name=my-stream
```

```yaml [YAML]
spring:
  rabbitmq:
    stream:
      name: "my-stream"
```
:::

如果定义了 [`MessageConverter`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/support/converter/MessageConverter.html)、[`StreamMessageConverter`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/rabbit/stream/support/converter/StreamMessageConverter.html)、[`ProducerCustomizer`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/rabbit/stream/producer/ProducerCustomizer.html) 或 [`RabbitStreamTemplateObservationConvention`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/rabbit/stream/micrometer/RabbitStreamTemplateObservationConvention.html) Bean，它会自动关联到自动配置的 [`RabbitStreamTemplate`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/rabbit/stream/producer/RabbitStreamTemplate.html)。

如果需要创建更多 [`RabbitStreamTemplate`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/rabbit/stream/producer/RabbitStreamTemplate.html) 实例或想要覆盖默认实例，Spring Boot 提供了一个 [`RabbitStreamTemplateConfigurer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/autoconfigure/RabbitStreamTemplateConfigurer.html) Bean，你可以使用它来初始化与自动配置使用的工厂具有相同设置的 [`RabbitStreamTemplate`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/rabbit/stream/producer/RabbitStreamTemplate.html)。

### SSL {#messaging.amqp.sending-stream.ssl}

要在 RabbitMQ Streams 中使用 SSL，请将 `spring.rabbitmq.stream.ssl.enabled` 设置为 `true` 或设置 `spring.rabbitmq.stream.ssl.bundle` 来配置要使用的 [SSL bundle](/spring/spring-boot/reference/features/ssl#features.ssl.bundles)。

## 接收消息 {#messaging.amqp.receiving}

当 Rabbit 基础设施存在时，任何 Bean 都可以使用 [`@RabbitListener`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/annotation/RabbitListener.html) 注解来创建监听器端点。
如果没有定义 [`RabbitListenerContainerFactory`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/listener/RabbitListenerContainerFactory.html)，会自动配置一个默认的 [`SimpleRabbitListenerContainerFactory`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/config/SimpleRabbitListenerContainerFactory.html)，你可以使用 `spring.rabbitmq.listener.type` 属性切换到 direct 容器。
如果定义了 [`MessageConverter`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/support/converter/MessageConverter.html)、[`MessageRecoverer`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/retry/MessageRecoverer.html) 或 [`RabbitListenerObservationConvention`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/support/micrometer/RabbitListenerObservationConvention.html) Bean，它会自动关联到默认工厂。

下面的组件创建一个 `someQueue` 队列上的监听器端点：

::: code-group
```java [Java]
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	@RabbitListener(queues = "someQueue")
	public void processMessage(String content) {
		// ...
	}

}
```

```kotlin [Kotlin]
import org.springframework.amqp.rabbit.annotation.RabbitListener
import org.springframework.stereotype.Component

@Suppress("UNUSED_PARAMETER")
@Component
class MyBean {

	@RabbitListener(queues = ["someQueue"])
	fun processMessage(content: String?) {
		// ...
	}

}
```
:::

::: tip 提示
请参阅 [`@EnableRabbit`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/annotation/EnableRabbit.html) 了解更多详情。
:::

如果需要创建更多 [`RabbitListenerContainerFactory`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/listener/RabbitListenerContainerFactory.html) 实例或想要覆盖默认实例，Spring Boot 提供了 [`SimpleRabbitListenerContainerFactoryConfigurer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/autoconfigure/SimpleRabbitListenerContainerFactoryConfigurer.html) 和 [`DirectRabbitListenerContainerFactoryConfigurer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/autoconfigure/DirectRabbitListenerContainerFactoryConfigurer.html)，你可以使用它们来初始化与自动配置使用的工厂具有相同设置的 [`SimpleRabbitListenerContainerFactory`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/config/SimpleRabbitListenerContainerFactory.html) 和 [`DirectRabbitListenerContainerFactory`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/config/DirectRabbitListenerContainerFactory.html)。

::: tip 提示
你选择哪种容器类型并不重要。
这两个 Bean 都由自动配置暴露。
:::

例如，下面使用一个特殊的 [`MessageConverter`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/support/converter/MessageConverter.html) 创建了另一个 factory：

::: code-group
```java [Java]
import org.springframework.amqp.rabbit.config.SimpleRabbitListenerContainerFactory;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.boot.amqp.autoconfigure.SimpleRabbitListenerContainerFactoryConfigurer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyRabbitConfiguration {

	@Bean
	public SimpleRabbitListenerContainerFactory myFactory(SimpleRabbitListenerContainerFactoryConfigurer configurer) {
		SimpleRabbitListenerContainerFactory factory = new SimpleRabbitListenerContainerFactory();
		ConnectionFactory connectionFactory = getCustomConnectionFactory();
		configurer.configure(factory, connectionFactory);
		factory.setMessageConverter(new MyMessageConverter());
		return factory;
	}

	private ConnectionFactory getCustomConnectionFactory() {
		return /**/ null;
	}

}
```

```kotlin [Kotlin]
import org.springframework.amqp.rabbit.config.SimpleRabbitListenerContainerFactory
import org.springframework.amqp.rabbit.connection.CachingConnectionFactory
import org.springframework.amqp.rabbit.connection.ConnectionFactory
import org.springframework.boot.amqp.autoconfigure.SimpleRabbitListenerContainerFactoryConfigurer
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyRabbitConfiguration {

	@Bean
	fun myFactory(configurer: SimpleRabbitListenerContainerFactoryConfigurer): SimpleRabbitListenerContainerFactory {
		val factory = SimpleRabbitListenerContainerFactory()
		val connectionFactory = getCustomConnectionFactory()
		configurer.configure(factory, connectionFactory)
		factory.setMessageConverter(MyMessageConverter())
		return factory
	}

	fun getCustomConnectionFactory() : ConnectionFactory {
		return /**/ CachingConnectionFactory()
	}

}
```
:::

然后，你可以像下面那样在所有 [`@RabbitListener`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/annotation/RabbitListener.html) 注解方法中使用：

::: code-group
```java [Java]
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	@RabbitListener(queues = "someQueue", containerFactory = "myFactory")
	public void processMessage(String content) {
		// ...
	}

}
```

```kotlin [Kotlin]
import org.springframework.amqp.rabbit.annotation.RabbitListener
import org.springframework.stereotype.Component

@Suppress("UNUSED_PARAMETER")
@Component
class MyBean {

	@RabbitListener(queues = ["someQueue"], containerFactory = "myFactory")
	fun processMessage(content: String?) {
		// ...
	}

}
```
:::

你可以启用重试来处理监听器抛出异常的情况。
默认情况下，使用 [`RejectAndDontRequeueRecoverer`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/retry/RejectAndDontRequeueRecoverer.html)，但你可以定义自己的 [`MessageRecoverer`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/retry/MessageRecoverer.html)。
当重试耗尽时，消息会被拒绝并丢弃，或者如果代理配置为这样做，则路由到死信交换器。
默认情况下，重试是禁用的。
你也可以通过声明一个 [`RabbitListenerRetrySettingsCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/autoconfigure/RabbitListenerRetrySettingsCustomizer.html) Bean 以编程方式自定义 [`RetryPolicy`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/retry/RetryPolicy.html)。

::: warning 重要
默认情况下，如果禁用重试且监听器抛出异常，则会无限期地重试投递。
你可以通过两种方式修改此行为：将 `defaultRequeueRejected` 属性设置为 `false` 以尝试零次重新投递，或抛出 [`AmqpRejectAndDontRequeueException`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/AmqpRejectAndDontRequeueException.html) 以表示消息应被拒绝。
后者是启用重试且达到最大投递尝试次数时使用的机制。
:::
