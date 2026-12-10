# Apache Pulsar 支持 {#messaging.pulsar}

[Apache Pulsar](https://pulsar.apache.org/) 通过 [Spring for Apache Pulsar](https://spring.io/projects/spring-pulsar) 项目的自动配置得到支持。

当 `org.springframework.pulsar:spring-pulsar` 在 classpath 上时，Spring Boot 将自动配置并注册 Spring for Apache Pulsar 组件。

有 `spring-boot-starter-pulsar` starter 可以方便地收集使用所需的依赖项。

## 连接到 Pulsar {#messaging.pulsar.connecting}

当你使用 Pulsar starter 时，Spring Boot 将自动配置并注册一个 [`PulsarClient`](https://javadoc.io/doc/org.apache.pulsar/pulsar-client-api/4.2.5/org/apache/pulsar/client/api/PulsarClient.html) Bean。

默认情况下，应用程序尝试连接到 `pulsar://localhost:6650` 上的本地 Pulsar 实例。
这可以通过将 `spring.pulsar.client.service-url` 属性设置为不同的值来调整。

::: info 注意
该值必须是有效的 [Pulsar 协议](https://pulsar.apache.org/docs/client-libraries-java/#connection-urls) URL
:::

你可以通过指定任何 `spring.pulsar.client.*` 前缀的应用程序属性来配置客户端。

如果你需要对配置进行更多控制，请考虑注册一个或多个 [`PulsarClientBuilderCustomizer`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/core/PulsarClientBuilderCustomizer.html) Bean。

### 认证 {#messaging.pulsar.connecting.auth}

要连接到需要认证的 Pulsar 集群，你需要通过设置 `pluginClassName` 和插件所需的任何参数来指定要使用的认证插件。
你可以将参数设置为参数名到参数值的映射。
以下示例展示了如何配置 `AuthenticationOAuth2` 插件。

::: code-group
```properties [Properties]
spring.pulsar.client.authentication.plugin-class-name=org.apache.pulsar.client.impl.auth.oauth2.AuthenticationOAuth2
spring.pulsar.client.authentication.param.issuerUrl=https://auth.server.cloud/
spring.pulsar.client.authentication.param.privateKey=file:///Users/some-key.json
spring.pulsar.client.authentication.param.audience=urn:sn:acme:dev:my-instance
```

```yaml [YAML]
spring:
  pulsar:
    client:
      authentication:
        plugin-class-name: org.apache.pulsar.client.impl.auth.oauth2.AuthenticationOAuth2
        param:
          issuerUrl: https://auth.server.cloud/
          privateKey: file:///Users/some-key.json
          audience: urn:sn:acme:dev:my-instance
```
:::

::: info 注意
你需要确保 `0` 下定义的名称与你的认证插件期望的名称完全匹配（通常是驼峰式）。
Spring Boot 不会对这些条目尝试任何类型的宽松绑定。

例如，如果你想为 `AuthenticationOAuth2` 认证插件配置 issuer url，你必须使用 `0`。
如果你使用其他形式，如 `issuerurl` 或 `issuer-url`，该设置将不会应用到插件。

这种缺乏宽松绑定也使得使用环境变量进行认证参数变得有问题，因为在转换过程中大小写敏感性会丢失。
如果你使用环境变量作为参数，则需要按照 Spring for Apache Pulsar 参考文档中的[这些步骤](https://docs.spring.io/spring-pulsar/docs/2.0.x/reference/reference/pulsar/pulsar-client.html#client-authentication-env-vars)才能正常工作。
:::

### SSL {#messaging.pulsar.connecting.ssl}

默认情况下，Pulsar 客户端以明文方式与 Pulsar 服务通信。
你可以按照 Spring for Apache Pulsar 参考文档中的[这些步骤](https://docs.spring.io/spring-pulsar/docs/2.0.x/reference/reference/pulsar/pulsar-client.html#tls-encryption)来启用 TLS 加密。

有关客户端和认证的完整详细信息，请参阅 Spring for Apache Pulsar [参考文档](https://docs.spring.io/spring-pulsar/docs/2.0.x/reference/reference/pulsar/pulsar-client.html)。

## 连接到 Pulsar 管理 {#messaging.pulsar.admin}

Spring for Apache Pulsar 的 [`PulsarAdministration`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/core/PulsarAdministration.html) 客户端也会被自动配置。

默认情况下，应用程序尝试连接到 `\http://localhost:8080` 上的本地 Pulsar 实例。
这可以通过将 `spring.pulsar.admin.service-url` 属性设置为 `(http|https)://<host>:<port>` 形式的不同值来调整。

如果你需要对配置进行更多控制，请考虑注册一个或多个 [`PulsarAdminBuilderCustomizer`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/core/PulsarAdminBuilderCustomizer.html) Bean。

### 认证 {#messaging.pulsar.admin.auth}

当访问需要认证的 Pulsar 集群时，管理客户端需要与常规 Pulsar 客户端相同的安全配置。
你可以使用前面提到的[认证配置](/spring/spring-boot/reference/messaging/pulsar#messaging.pulsar.connecting.auth)，将 `spring.pulsar.client.authentication` 替换为 `spring.pulsar.admin.authentication`。

::: tip 提示
要在启动时创建主题，请添加一个 [`PulsarTopic`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/core/PulsarTopic.html) 类型的 Bean。
如果主题已存在，则该 Bean 会被忽略。
:::

## 发送消息 {#messaging.pulsar.sending}

Spring 的 [`PulsarTemplate`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/core/PulsarTemplate.html) 会被自动配置，你可以使用它来发送消息，如下例所示：

::: code-group
```java [Java]
import org.springframework.pulsar.core.PulsarTemplate;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	private final PulsarTemplate<String> pulsarTemplate;

	public MyBean(PulsarTemplate<String> pulsarTemplate) {
		this.pulsarTemplate = pulsarTemplate;
	}

	public void someMethod() {
		this.pulsarTemplate.send("someTopic", "Hello");
	}

}
```

```kotlin [Kotlin]
import org.apache.pulsar.client.api.PulsarClientException
import org.springframework.pulsar.core.PulsarTemplate
import org.springframework.stereotype.Component

@Component
class MyBean(private val pulsarTemplate: PulsarTemplate<String>) {

	@Throws(PulsarClientException::class)
	fun someMethod() {
		pulsarTemplate.send("someTopic", "Hello")
	}

}
```
:::

[`PulsarTemplate`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/core/PulsarTemplate.html) 依赖 [`PulsarProducerFactory`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/core/PulsarProducerFactory.html) 来创建底层 Pulsar 生产者。
Spring Boot 自动配置也提供了这个生产者工厂，默认情况下会缓存它创建的生产者。
你可以通过指定任何 `spring.pulsar.producer.*` 和 `spring.pulsar.producer.cache.*` 前缀的应用程序属性来配置生产者工厂和缓存设置。

如果你需要对生产者工厂配置进行更多控制，请考虑注册一个或多个 [`ProducerBuilderCustomizer`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/core/ProducerBuilderCustomizer.html) Bean。
这些自定义器会应用于所有创建的生产者。
你也可以在发送消息时传入 [`ProducerBuilderCustomizer`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/core/ProducerBuilderCustomizer.html) 以仅影响当前生产者。

如果你需要对正在发送的消息进行更多控制，可以在发送消息时传入 [`TypedMessageBuilderCustomizer`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/core/TypedMessageBuilderCustomizer.html)。

## 接收消息 {#messaging.pulsar.receiving}

当 Apache Pulsar 基础设施存在时，任何 Bean 都可以使用 [`@PulsarListener`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/annotation/PulsarListener.html) 注解来创建监听器端点。
以下组件在 `someTopic` 主题上创建一个监听器端点：

::: code-group
```java [Java]
import org.springframework.pulsar.annotation.PulsarListener;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	@PulsarListener(topics = "someTopic")
	public void processMessage(String content) {
		// ...
	}

}
```

```kotlin [Kotlin]
import org.springframework.pulsar.annotation.PulsarListener
import org.springframework.stereotype.Component

@Suppress("UNUSED_PARAMETER")
@Component
class MyBean {

	@PulsarListener(topics = ["someTopic"])
	fun processMessage(content: String?) {
		// ...
	}

}
```
:::

Spring Boot 自动配置提供了 [`PulsarListener`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/annotation/PulsarListener.html) 所需的所有组件，例如 [`PulsarListenerContainerFactory`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/config/PulsarListenerContainerFactory.html) 及其用于构造底层 Pulsar 消费者的消费者工厂。
你可以通过指定任何 `spring.pulsar.listener.*` 和 `spring.pulsar.consumer.*` 前缀的应用程序属性来配置这些组件。

如果你需要对消费者工厂配置进行更多控制，请考虑注册一个或多个 [`ConsumerBuilderCustomizer`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/core/ConsumerBuilderCustomizer.html) Bean。
这些自定义器会应用于工厂创建的所有消费者，因此适用于所有 [`@PulsarListener`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/annotation/PulsarListener.html) 实例。
你也可以通过设置 [`@PulsarListener`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/annotation/PulsarListener.html) 注解的 `consumerCustomizer` 属性来自定义单个监听器。

如果你需要对实际容器工厂配置进行更多控制，请考虑注册一个或多个 `PulsarContainerFactoryCustomizer<ConcurrentPulsarListenerContainerFactory<?>>` Bean。

## 读取消息 {#messaging.pulsar.reading}

Pulsar reader 接口使应用程序能够手动管理游标。
当你使用 reader 连接到主题时，你需要指定 reader 在连接到主题时从哪条消息开始读取。

当 Apache Pulsar 基础设施存在时，任何 Bean 都可以使用 [`@PulsarReader`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/annotation/PulsarReader.html) 注解来使用 reader 消费消息。
以下组件创建一个 reader 端点，从 `someTopic` 主题的开头开始读取消息：

::: code-group
```java [Java]
import org.springframework.pulsar.annotation.PulsarReader;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	@PulsarReader(topics = "someTopic", startMessageId = "earliest")
	public void processMessage(String content) {
		// ...
	}

}
```

```kotlin [Kotlin]
import org.springframework.pulsar.annotation.PulsarReader
import org.springframework.stereotype.Component

@Suppress("UNUSED_PARAMETER")
@Component
class MyBean {

	@PulsarReader(topics = ["someTopic"], startMessageId = "earliest")
	fun processMessage(content: String?) {
		// ...
	}

}
```
:::

[`@PulsarReader`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/annotation/PulsarReader.html) 依赖 [`PulsarReaderFactory`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/core/PulsarReaderFactory.html) 来创建底层 Pulsar reader。
Spring Boot 自动配置提供了这个 reader 工厂，可以通过设置任何 `spring.pulsar.reader.*` 前缀的应用程序属性来自定义。

如果你需要对 reader 工厂配置进行更多控制，请考虑注册一个或多个 [`ReaderBuilderCustomizer`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/core/ReaderBuilderCustomizer.html) Bean。
这些自定义器会应用于工厂创建的所有 reader，因此适用于所有 [`@PulsarReader`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/annotation/PulsarReader.html) 实例。
你也可以通过设置 [`@PulsarReader`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/annotation/PulsarReader.html) 注解的 `readerCustomizer` 属性来自定义单个监听器。

如果你需要对实际容器工厂配置进行更多控制，请考虑注册一个或多个 `PulsarContainerFactoryCustomizer<DefaultPulsarReaderContainerFactory<?>>` Bean。

::: tip 提示
有关上述任何组件的更多详细信息以及了解其他可用功能，请参阅 Spring for Apache Pulsar [参考文档](https://docs.spring.io/spring-pulsar/docs/2.0.x/reference)。
:::

## 事务支持 {#messaging.pulsar.transactions}

Spring for Apache Pulsar 在使用 [`PulsarTemplate`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/core/PulsarTemplate.html) 和 [`@PulsarListener`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/annotation/PulsarListener.html) 时支持事务。

将 `spring.pulsar.transaction.enabled` 属性设置为 `true` 将：

- 配置一个 [`PulsarTransactionManager`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/transaction/PulsarTransactionManager.html) Bean
- 为 [`PulsarTemplate`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/core/PulsarTemplate.html) 启用事务支持
- 为 [`@PulsarListener`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/annotation/PulsarListener.html) 方法启用事务支持

[`@PulsarListener`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/annotation/PulsarListener.html) 的 `transactional` 属性可用于微调何时应该在监听器中使用事务。

要更好地控制 Spring for Apache Pulsar 事务功能，你应该定义自己的 [`PulsarTemplate`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/core/PulsarTemplate.html) 和/或 [`ConcurrentPulsarListenerContainerFactory`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/config/ConcurrentPulsarListenerContainerFactory.html) Bean。
如果默认自动配置的 [`PulsarTransactionManager`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/transaction/PulsarTransactionManager.html) 不适用，你也可以定义一个 [`PulsarAwareTransactionManager`](https://docs.spring.io/spring-pulsar/docs/2.0.x/api/org/springframework/pulsar/transaction/PulsarAwareTransactionManager.html) Bean。

## 额外的 Pulsar 属性 {#messaging.pulsar.additional-properties}

自动配置支持的属性显示在附录的[集成属性](/spring/spring-boot/appendix/application-properties/#appendix.application-properties.integration)部分。
请注意，在大多数情况下，这些属性（连字符或驼峰式）直接映射到 Apache Pulsar 配置属性。
有关详细信息，请参阅 Apache Pulsar 文档。

只有 Pulsar 支持的属性的一部分可以直接通过 [`PulsarProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/pulsar/autoconfigure/PulsarProperties.html) 类使用。
如果你希望使用不直接支持的其他属性调整自动配置的组件，可以使用每个上述组件支持的自定义器。
