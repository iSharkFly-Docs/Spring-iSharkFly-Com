# JMS {#messaging.jms}

[`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html) 接口提供了创建 [`Connection`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/Connection.html) 以与 JMS broker 交互的标准方法。
虽然 Spring 需要 [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html) 来使用 JMS，但通常你不需要直接使用它，而是可以依赖更高级别的消息抽象。
（详情请参阅 Spring Framework 参考文档的[相关章节](https://docs.spring.io/spring-framework/reference/7.0/integration/jms.html)。）
Spring Boot 还自动配置发送和接收消息所需的基础设施。

## ActiveMQ 支持 {#messaging.jms.activemq}

当 [ActiveMQ "Classic"](https://activemq.apache.org/components/classic) 在 classpath 上可用时，Spring Boot 可以配置一个 [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html)。
如果 broker 存在，将自动启动并配置一个嵌入式 broker（前提是没有通过配置指定 broker URL，且配置中没有禁用嵌入式 broker）。

::: info 注意
如果使用 `spring-boot-starter-activemq`，将提供连接到 ActiveMQ "Classic" 实例所需的依赖项，以及与 JMS 集成的 Spring 基础设施。
将 `org.apache.activemq:activemq-broker` 添加到应用程序可以让你使用嵌入式 broker。
:::

ActiveMQ "Classic" 配置由 `0` 中的外部配置属性控制。

如果 `activemq-broker` 在 classpath 上，ActiveMQ "Classic" 将自动配置使用 [VM 传输](https://activemq.apache.org/vm-transport-reference.html)，这会在同一个 JVM 实例中启动一个嵌入式 broker。

你可以通过配置 `spring.activemq.embedded.enabled` 属性来禁用嵌入式 broker，如下例所示：

::: code-group
```properties [Properties]
spring.activemq.embedded.enabled=false
```

```yaml [YAML]
spring:
  activemq:
    embedded:
      enabled: false
```
:::

如果配置了 broker URL，嵌入式 broker 也会被禁用，如下例所示：

::: code-group
```properties [Properties]
spring.activemq.broker-url=tcp://192.168.1.210:9876
spring.activemq.user=admin
spring.activemq.password=secret
```

```yaml [YAML]
spring:
  activemq:
    broker-url: "tcp://192.168.1.210:9876"
    user: "admin"
    password: "secret"
```
:::

如果想完全控制嵌入式 broker，请参阅 [ActiveMQ "Classic" 文档](https://activemq.apache.org/how-do-i-embed-a-broker-inside-a-connection.html) 获取更多信息。

默认情况下，[`CachingConnectionFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/connection/CachingConnectionFactory.html) 使用合理的设置包装原生 [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html)，你可以通过 `0` 中的外部配置属性来控制：

::: code-group
```properties [Properties]
spring.jms.cache.session-cache-size=5
```

```yaml [YAML]
spring:
  jms:
    cache:
      session-cache-size: 5
```
:::

如果你更愿意使用原生连接池，可以通过添加 `org.messaginghub:pooled-jms` 依赖并相应地配置 [`JmsPoolConnectionFactory`](https://javadoc.io/doc/org.messaginghub/pooled-jms/3.2.6/org/messaginghub/pooled/jms/JmsPoolConnectionFactory.html) 来实现，如下例所示：

::: code-group
```properties [Properties]
spring.activemq.pool.enabled=true
spring.activemq.pool.max-connections=50
```

```yaml [YAML]
spring:
  activemq:
    pool:
      enabled: true
      max-connections: 50
```
:::

::: tip 提示
请参阅 [`ActiveMQProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/activemq/autoconfigure/ActiveMQProperties.html) 了解更多支持的选项。
你还可以注册任意数量的实现 [`ActiveMQConnectionFactoryCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/activemq/autoconfigure/ActiveMQConnectionFactoryCustomizer.html) 的 Bean 进行更高级的自定义。
:::

默认情况下，如果目标不存在，ActiveMQ "Classic" 会创建目标，以便根据提供的名称解析目标。

## Artemis 支持 {#messaging.jms.artemis}

当 Spring Boot 检测到 [ActiveMQ Artemis](https://activemq.apache.org/components/artemis/) 在 classpath 上可用时，可以自动配置一个 [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html)。
如果 broker 存在，将自动启动并配置一个嵌入式 broker（除非显式设置了 mode 属性）。
支持的模式有 `embedded`（明确要求嵌入式 broker，如果 broker 在 classpath 上不可用则应发生错误）和 `native`（使用 `netty` 传输协议连接到 broker）。
当配置为后者时，Spring Boot 将配置一个 [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html)，使用默认设置连接到本地机器上运行的 broker。

::: info 注意
如果使用 `spring-boot-starter-artemis`，将提供连接到现有 ActiveMQ Artemis 实例所需的依赖项，以及与 JMS 集成的 Spring 基础设施。
将 `org.apache.activemq:artemis-jakarta-server` 添加到应用程序可以让你使用嵌入式模式。
:::

ActiveMQ Artemis 配置由 `0` 中的外部配置属性控制。
例如，你可以在 `application.properties` 中声明以下部分：

::: code-group
```properties [Properties]
spring.artemis.mode=native
spring.artemis.broker-url=tcp://192.168.1.210:9876
spring.artemis.user=admin
spring.artemis.password=secret
```

```yaml [YAML]
spring:
  artemis:
    mode: native
    broker-url: "tcp://192.168.1.210:9876"
    user: "admin"
    password: "secret"
```
:::

嵌入 broker 时，你可以选择是否启用持久化并列出应该可用的目标。
这些可以指定为逗号分隔的列表以使用默认选项创建它们，或者你可以分别定义 [`JMSQueueConfiguration`](https://javadoc.io/doc/org.apache.activemq/artemis-jms-server/2.53.0/org/apache/activemq/artemis/jms/server/config/JMSQueueConfiguration.html) 或 [`TopicConfiguration`](https://javadoc.io/doc/org.apache.activemq/artemis-jms-server/2.53.0/org/apache/activemq/artemis/jms/server/config/TopicConfiguration.html) 类型的 Bean 进行高级队列和主题配置。

默认情况下，[`CachingConnectionFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/connection/CachingConnectionFactory.html) 使用合理的设置包装原生 [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html)，你可以通过 `0` 中的外部配置属性来控制：

::: code-group
```properties [Properties]
spring.jms.cache.session-cache-size=5
```

```yaml [YAML]
spring:
  jms:
    cache:
      session-cache-size: 5
```
:::

如果你更愿意使用原生连接池，可以通过添加 `org.messaginghub:pooled-jms` 依赖并相应地配置 [`JmsPoolConnectionFactory`](https://javadoc.io/doc/org.messaginghub/pooled-jms/3.2.6/org/messaginghub/pooled/jms/JmsPoolConnectionFactory.html) 来实现，如下例所示：

::: code-group
```properties [Properties]
spring.artemis.pool.enabled=true
spring.artemis.pool.max-connections=50
```

```yaml [YAML]
spring:
  artemis:
    pool:
      enabled: true
      max-connections: 50
```
:::

请参阅 [`ArtemisProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/artemis/autoconfigure/ArtemisProperties.html) 了解更多支持的选项。

不涉及 JNDI 查找，目标根据其名称解析，使用 ActiveMQ Artemis 配置中的 `name` 属性或通过配置提供的名称。

## 使用 JNDI ConnectionFactory {#messaging.jms.jndi}

如果你在应用服务器中运行应用程序，Spring Boot 会尝试使用 JNDI 定位 JMS [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html)。
默认情况下，会检查 `java:/JmsXA` 和 `java:/XAConnectionFactory` 位置。
如果需要指定其他位置，可以使用 `spring.jms.jndi-name` 属性，如下例所示：

::: code-group
```properties [Properties]
spring.jms.jndi-name=java:/MyConnectionFactory
```

```yaml [YAML]
spring:
  jms:
    jndi-name: "java:/MyConnectionFactory"
```
:::

## 发送消息 {#messaging.jms.sending}

Spring 的 [`JmsClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/core/JmsClient.html) 会被自动配置，你可以直接将其自动注入到你自己的 Bean 中，如下例所示：

::: code-group
```java [Java]
import org.springframework.jms.core.JmsClient;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	private final JmsClient jmsClient;

	public MyBean(JmsClient jmsClient) {
		this.jmsClient = jmsClient;
	}

	public void someMethod() {
		this.jmsClient.destination("myQueue").send("hello");
	}

}
```

```kotlin [Kotlin]
import org.springframework.jms.core.JmsClient
import org.springframework.stereotype.Component

@Component
class MyBean(private val jmsClient: JmsClient) {

	fun someMethod() {
		jmsClient.destination("myQueue").send("hello")
	}

}
```
:::

::: info 注意
[`JmsMessagingTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/core/JmsMessagingTemplate.html) 可以以类似的方式注入，两者都使用传统的 [`JmsTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/core/JmsTemplate.html)，该模板也可以注入。
如果定义了 [`DestinationResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/support/destination/DestinationResolver.html) 或 [`MessageConverter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/support/converter/MessageConverter.html) Bean，它会自动关联到自动配置的 [`JmsTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/core/JmsTemplate.html)。
:::

## 接收消息 {#messaging.jms.receiving}

当 JMS 基础设施存在时，任何 Bean 都可以使用 [`@JmsListener`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/annotation/JmsListener.html) 注解来创建监听器端点。
如果没有定义 [`JmsListenerContainerFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/config/JmsListenerContainerFactory.html)，会自动配置一个默认的。
如果定义了 [`DestinationResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/support/destination/DestinationResolver.html)、[`MessageConverter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/support/converter/MessageConverter.html) 或 [`ExceptionListener`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ExceptionListener.html) Bean，它们会自动关联到默认工厂。

在大多数场景中，消息监听器容器应该针对原生 [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html) 配置。
这样每个监听器容器都有自己的连接，在本地恢复方面完全由它负责。
自动配置使用 [`ConnectionFactoryUnwrapper`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jms/ConnectionFactoryUnwrapper.html) 从自动配置的连接工厂中解包原生连接工厂。

::: info 注意
自动配置只解包 `CachedConnectionFactory`。
:::

默认 factory 是事务性的，如果运行的设施出现 [`JtaTransactionManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/transaction/jta/JtaTransactionManager.html)，它默认将关联到监听器容器。如果没有，`sessionTransacted` 标记将启用。在后一场景中，你可以通过在监听器方法上添加 [`@Transactional`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/transaction/annotation/Transactional.html)，以本地数据存储事务处理接收的消息，这可以确保接收的消息在本地事务完成后只确认一次。

下面的组件创建了一个以 `someQueue` 为目标的监听器端点：

::: code-group
```java [Java]
import org.springframework.jms.annotation.JmsListener;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	@JmsListener(destination = "someQueue")
	public void processMessage(String content) {
		// ...
	}

}
```

```kotlin [Kotlin]
import org.springframework.jms.annotation.JmsListener
import org.springframework.stereotype.Component

@Suppress("UNUSED_PARAMETER")
@Component
class MyBean {

	@JmsListener(destination = "someQueue")
	fun processMessage(content: String?) {
		// ...
	}

}
```
:::

::: tip 提示
请参阅 [`@EnableJms`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/annotation/EnableJms.html) API 文档了解更多详情。
:::

如果想创建多个 [`JmsListenerContainerFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/config/JmsListenerContainerFactory.html) 实例或覆盖默认实例，你可以使用 Spring Boot 提供的 [`DefaultJmsListenerContainerFactoryConfigurer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jms/autoconfigure/DefaultJmsListenerContainerFactoryConfigurer.html)，通过它可以使用跟自动配置的实例相同配置来初始化一个 [`DefaultJmsListenerContainerFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/config/DefaultJmsListenerContainerFactory.html)。

例如，以下使用一个特殊的 [`MessageConverter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/support/converter/MessageConverter.html) 创建另一个 factory：

::: code-group
```java [Java]
import jakarta.jms.ConnectionFactory;

import org.springframework.boot.jms.ConnectionFactoryUnwrapper;
import org.springframework.boot.jms.autoconfigure.DefaultJmsListenerContainerFactoryConfigurer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jms.config.DefaultJmsListenerContainerFactory;

@Configuration(proxyBeanMethods = false)
public class MyJmsConfiguration {

	@Bean
	public DefaultJmsListenerContainerFactory myFactory(DefaultJmsListenerContainerFactoryConfigurer configurer,
			ConnectionFactory connectionFactory) {
		DefaultJmsListenerContainerFactory factory = new DefaultJmsListenerContainerFactory();
		configurer.configure(factory, ConnectionFactoryUnwrapper.unwrapCaching(connectionFactory));
		factory.setMessageConverter(new MyMessageConverter());
		return factory;
	}

}
```

```kotlin [Kotlin]
import jakarta.jms.ConnectionFactory
import org.springframework.boot.jms.ConnectionFactoryUnwrapper
import org.springframework.boot.jms.autoconfigure.DefaultJmsListenerContainerFactoryConfigurer
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.jms.config.DefaultJmsListenerContainerFactory

@Configuration(proxyBeanMethods = false)
class MyJmsConfiguration {

	@Bean
	fun myFactory(configurer: DefaultJmsListenerContainerFactoryConfigurer,
				  connectionFactory: ConnectionFactory): DefaultJmsListenerContainerFactory {
		val factory = DefaultJmsListenerContainerFactory()
		configurer.configure(factory, ConnectionFactoryUnwrapper.unwrapCaching(connectionFactory))
		factory.setMessageConverter(MyMessageConverter())
		return factory
	}

}
```
:::

::: info 注意
在上面的示例中，自定义使用 [`ConnectionFactoryUnwrapper`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jms/ConnectionFactoryUnwrapper.html) 将原生连接工厂关联到消息监听器容器，方式与自动配置的工厂相同。
:::

然后，你可以像下面那样在任何 [`@JmsListener`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/annotation/JmsListener.html) 注解中使用：

::: code-group
```java [Java]
import org.springframework.jms.annotation.JmsListener;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	@JmsListener(destination = "someQueue", containerFactory = "myFactory")
	public void processMessage(String content) {
		// ...
	}

}
```

```kotlin [Kotlin]
import org.springframework.jms.annotation.JmsListener
import org.springframework.stereotype.Component

@Suppress("UNUSED_PARAMETER")
@Component
class MyBean {

	@JmsListener(destination = "someQueue", containerFactory = "myFactory")
	fun processMessage(content: String?) {
		// ...
	}

}
```
:::

类似于 `DefaultJmsListenerContainerFactoryConfigurer`，Spring Boot 还提供了 [`SimpleJmsListenerContainerFactoryConfigurer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jms/autoconfigure/SimpleJmsListenerContainerFactoryConfigurer.html)，你可以使用它来初始化 [`SimpleJmsListenerContainerFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/config/SimpleJmsListenerContainerFactory.html) 并应用自动配置提供的相关设置。

::: tip 提示
与使用基于拉取机制（轮询）处理消息的 [`DefaultMessageListenerContainer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/listener/DefaultMessageListenerContainer.html) 相比，[`SimpleMessageListenerContainer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/listener/SimpleMessageListenerContainer.html) 使用基于推送的机制，这与独立 JMS 规范的精神非常接近。
要了解两个监听器容器之间的更多差异，请参阅它们各自的 javadoc 和 [Spring Framework 参考文档](https://docs.spring.io/spring-framework/reference/7.0/integration/jms/using.html#jms-mdp)。
:::
