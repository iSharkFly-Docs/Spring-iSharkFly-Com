# JMS {#messaging.jms}

The [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html) interface provides a standard method of creating a [`Connection`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/Connection.html) for interacting with a JMS broker.
Although Spring needs a [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html) to work with JMS, you generally need not use it directly yourself and can instead rely on higher level messaging abstractions.
(See the [relevant section](https://docs.spring.io/spring-framework/reference/7.0/integration/jms.html) of the Spring Framework reference documentation for details.)
Spring Boot also auto-configures the necessary infrastructure to send and receive messages.

## ActiveQ支持 {#messaging.jms.activemq}

When [ActiveMQ "Classic"](https://activemq.apache.org/components/classic) is available on the classpath, Spring Boot can configure a [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html).
If the broker is present, an embedded broker is automatically started and configured (provided no broker URL is specified through configuration and the embedded broker is not disabled in the configuration).

::: info NOTE
If you use `spring-boot-starter-activemq`, the necessary dependencies to connect to an ActiveMQ "Classic" instance are provided, as is the Spring infrastructure to integrate with JMS.
Adding `org.apache.activemq:activemq-broker` to your application lets you use the embedded broker.
:::

ActiveMQ "Classic" configuration is controlled by external configuration properties in `0`.

If `activemq-broker` is on the classpath, ActiveMQ "Classic" is auto-configured to use the [VM transport](https://activemq.apache.org/vm-transport-reference.html), which starts a broker embedded in the same JVM instance.

You can disable the embedded broker by configuring the `spring.activemq.embedded.enabled` property, as shown in the following example:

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

The embedded broker will also be disabled if you configure the broker URL, as shown in the following example:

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

If you want to take full control over the embedded broker, see [the ActiveMQ "Classic" documentation](https://activemq.apache.org/how-do-i-embed-a-broker-inside-a-connection.html) for further information.

By default, a [`CachingConnectionFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/connection/CachingConnectionFactory.html) wraps the native [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html) with sensible settings that you can control by external configuration properties in `0`:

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

If you’d rather use native pooling, you can do so by adding a dependency to `org.messaginghub:pooled-jms` and configuring the [`JmsPoolConnectionFactory`](https://javadoc.io/doc/org.messaginghub/pooled-jms/3.2.6/org/messaginghub/pooled/jms/JmsPoolConnectionFactory.html) accordingly, as shown in the following example:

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

::: tip TIP
See [`ActiveMQProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/activemq/autoconfigure/ActiveMQProperties.html) for more of the supported options.
You can also register an arbitrary number of beans that implement [`ActiveMQConnectionFactoryCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/activemq/autoconfigure/ActiveMQConnectionFactoryCustomizer.html) for more advanced customizations.
:::

By default, ActiveMQ "Classic" creates a destination if it does not yet exist so that destinations are resolved against their provided names.

## Artemis支持 {#messaging.jms.artemis}

Spring Boot can auto-configure a [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html) when it detects that [ActiveMQ Artemis](https://activemq.apache.org/components/artemis/) is available on the classpath.
If the broker is present, an embedded broker is automatically started and configured (unless the mode property has been explicitly set).
The supported modes are `embedded` (to make explicit that an embedded broker is required and that an error should occur if the broker is not available on the classpath) and `native` (to connect to a broker using the `netty` transport protocol).
When the latter is configured, Spring Boot configures a [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html) that connects to a broker running on the local machine with the default settings.

::: info NOTE
If you use `spring-boot-starter-artemis`, the necessary dependencies to connect to an existing ActiveMQ Artemis instance are provided, as well as the Spring infrastructure to integrate with JMS.
Adding `org.apache.activemq:artemis-jakarta-server` to your application lets you use embedded mode.
:::

ActiveMQ Artemis configuration is controlled by external configuration properties in `0`.
For example, you might declare the following section in `application.properties`:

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

When embedding the broker, you can choose if you want to enable persistence and list the destinations that should be made available.
These can be specified as a comma-separated list to create them with the default options, or you can define bean(s) of type [`JMSQueueConfiguration`](https://javadoc.io/doc/org.apache.activemq/artemis-jms-server/2.53.0/org/apache/activemq/artemis/jms/server/config/JMSQueueConfiguration.html) or [`TopicConfiguration`](https://javadoc.io/doc/org.apache.activemq/artemis-jms-server/2.53.0/org/apache/activemq/artemis/jms/server/config/TopicConfiguration.html), for advanced queue and topic configurations, respectively.

By default, a [`CachingConnectionFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/connection/CachingConnectionFactory.html) wraps the native [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html) with sensible settings that you can control by external configuration properties in `0`:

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

If you’d rather use native pooling, you can do so by adding a dependency on `org.messaginghub:pooled-jms` and configuring the [`JmsPoolConnectionFactory`](https://javadoc.io/doc/org.messaginghub/pooled-jms/3.2.6/org/messaginghub/pooled/jms/JmsPoolConnectionFactory.html) accordingly, as shown in the following example:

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

See [`ArtemisProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/artemis/autoconfigure/ArtemisProperties.html) for more supported options.

No JNDI lookup is involved, and destinations are resolved against their names, using either the `name` attribute in the ActiveMQ Artemis configuration or the names provided through configuration.

## 使用JNDI ConnectionFactory {#messaging.jms.jndi}

If you are running your application in an application server, Spring Boot tries to locate a JMS [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html) by using JNDI.
By default, the `java:/JmsXA` and `java:/XAConnectionFactory` location are checked.
You can use the `spring.jms.jndi-name` property if you need to specify an alternative location, as shown in the following example:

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

Spring’s [`JmsClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/core/JmsClient.html) is auto-configured, and you can autowire it directly into your own beans, as shown in the following example:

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

::: info NOTE
[`JmsMessagingTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/core/JmsMessagingTemplate.html) can be injected in a similar manner, and both use the traditional [`JmsTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/core/JmsTemplate.html) that can be injected as well.
If a [`DestinationResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/support/destination/DestinationResolver.html) or a [`MessageConverter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/support/converter/MessageConverter.html) bean is defined, it is associated automatically to the auto-configured [`JmsTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/core/JmsTemplate.html).
:::

## 接收消息 {#messaging.jms.receiving}

When the JMS infrastructure is present, any bean can be annotated with [`@JmsListener`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/annotation/JmsListener.html) to create a listener endpoint.
If no [`JmsListenerContainerFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/config/JmsListenerContainerFactory.html) has been defined, a default one is configured automatically.
If a [`DestinationResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/support/destination/DestinationResolver.html), a [`MessageConverter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/support/converter/MessageConverter.html), or a [`ExceptionListener`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ExceptionListener.html) beans are defined, they are associated automatically with the default factory.

In most scenarios, message listener containers should be configured against the native [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html).
This way each listener container has its own connection and this gives full responsibility to it in terms of local recovery.
The auto-configuration uses [`ConnectionFactoryUnwrapper`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jms/ConnectionFactoryUnwrapper.html) to unwrap the native connection factory from the auto-configured one.

::: info NOTE
The auto-configuration only unwraps `CachedConnectionFactory`.
:::

默认factory是事务性的，如果运行的设施出现[`JtaTransactionManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/transaction/jta/JtaTransactionManager.html)，它默认将关联到监听器容器。如果没有，`sessionTransacted`标记将启用。在后一场景中，你可以通过在监听器方法上添加[`@Transactional`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/transaction/annotation/Transactional.html)，以本地数据存储事务处理接收的消息，这可以确保接收的消息在本地事务完成后只确认一次。

下面的组件创建了一个以`someQueue`为目标的监听器端点：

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

::: tip TIP
See the [`@EnableJms`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/annotation/EnableJms.html) API documentation for more details.
:::

如果想创建多个[`JmsListenerContainerFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/config/JmsListenerContainerFactory.html)实例或覆盖默认实例，你可以使用Spring Boot提供的[`DefaultJmsListenerContainerFactoryConfigurer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jms/autoconfigure/DefaultJmsListenerContainerFactoryConfigurer.html)，通过它可以使用跟自动配置的实例相同配置来初始化一个[`DefaultJmsListenerContainerFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/config/DefaultJmsListenerContainerFactory.html)。

例如，以下使用一个特殊的[`MessageConverter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/support/converter/MessageConverter.html)创建另一个factory：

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

::: info NOTE
In the example above, the customization uses [`ConnectionFactoryUnwrapper`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jms/ConnectionFactoryUnwrapper.html) to associate the native connection factory to the message listener container the same way the auto-configured factory does.
:::

然后，你可以像下面那样在任何[`@JmsListener`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/annotation/JmsListener.html)注解中使用：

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

Analogous to `DefaultJmsListenerContainerFactoryConfigurer`, Spring Boot also provides a [`SimpleJmsListenerContainerFactoryConfigurer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jms/autoconfigure/SimpleJmsListenerContainerFactoryConfigurer.html) that you can use to initialize a [`SimpleJmsListenerContainerFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/config/SimpleJmsListenerContainerFactory.html) and apply the related settings that auto-configuration provides.

::: tip TIP
In contrast to [`DefaultMessageListenerContainer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/listener/DefaultMessageListenerContainer.html) that uses a pull-based mechanism (polling) to process messages, [`SimpleMessageListenerContainer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/listener/SimpleMessageListenerContainer.html) uses a push-based mechanism that’s very close to the spirit of the standalone JMS specification.
To learn more about the differences between the two listener containers, consult their respective javadocs and [Spring Framework reference documentation](https://docs.spring.io/spring-framework/reference/7.0/integration/jms/using.html#jms-mdp).
:::
