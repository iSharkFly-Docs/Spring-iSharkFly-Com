# Apache Kafka 支持 {#messaging.kafka}

[Apache Kafka](https://kafka.apache.org/) 通过 `spring-kafka` 项目的自动配置得到支持。

Kafka 配置由 `spring.kafka.*` 中的外部配置属性控制。
例如，你可以在 `application.properties` 中声明以下部分：

::: code-group
```properties [Properties]
spring.kafka.bootstrap-servers=localhost:9092
spring.kafka.consumer.group-id=myGroup
```

```yaml [YAML]
spring:
  kafka:
    bootstrap-servers: "localhost:9092"
    consumer:
      group-id: "myGroup"
```
:::

::: tip 提示
要在启动时创建主题，请添加一个 [`NewTopic`](https://kafka.apache.org/42/javadoc/org/apache/kafka/clients/admin/NewTopic.html) 类型的 Bean。
如果主题已存在，则该 Bean 会被忽略。
:::

请参阅 [`KafkaProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/kafka/autoconfigure/KafkaProperties.html) 了解更多支持的选项。

## 发送消息 {#messaging.kafka.sending}

Spring 的 [`KafkaTemplate`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/core/KafkaTemplate.html) 会被自动配置，你可以直接在自己的 Bean 中自动注入它，如下例所示：

::: code-group
```java [Java]
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	private final KafkaTemplate<String, String> kafkaTemplate;

	public MyBean(KafkaTemplate<String, String> kafkaTemplate) {
		this.kafkaTemplate = kafkaTemplate;
	}

	public void someMethod() {
		this.kafkaTemplate.send("someTopic", "Hello");
	}

}
```

```kotlin [Kotlin]
import org.springframework.kafka.core.KafkaTemplate
import org.springframework.stereotype.Component

@Component
class MyBean(private val kafkaTemplate: KafkaTemplate<String, String>) {

	fun someMethod() {
		kafkaTemplate.send("someTopic", "Hello")
	}

}
```
:::

::: info 注意
如果定义了属性 `spring.kafka.producer.transaction-id-prefix`，会自动配置 [`KafkaTransactionManager`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/transaction/KafkaTransactionManager.html)。
此外，如果定义了 [`RecordMessageConverter`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/support/converter/RecordMessageConverter.html) Bean，它会自动关联到自动配置的 [`KafkaTemplate`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/core/KafkaTemplate.html)。
:::

如果上下文中存在 `KafkaTemplateObservationConvention` 类型的 Bean，它会自动注册到 `KafkaTemplate` 上。

## 接收消息 {#messaging.kafka.receiving}

当 Apache Kafka 基础设施存在时，任何 Bean 都可以使用 [`@KafkaListener`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/annotation/KafkaListener.html) 注解来创建监听器端点。
如果没有定义 [`KafkaListenerContainerFactory`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/config/KafkaListenerContainerFactory.html)，会自动配置一个默认的，其键在 `spring.kafka.listener.*` 中定义。

以下组件在 `someTopic` 主题上创建一个监听器端点：

::: code-group
```java [Java]
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	@KafkaListener(topics = "someTopic")
	public void processMessage(String content) {
		// ...
	}

}
```

```kotlin [Kotlin]
import org.springframework.kafka.annotation.KafkaListener
import org.springframework.stereotype.Component

@Suppress("UNUSED_PARAMETER")
@Component
class MyBean {

	@KafkaListener(topics = ["someTopic"])
	fun processMessage(content: String?) {
		// ...
	}

}
```
:::

如果定义了 [`KafkaTransactionManager`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/transaction/KafkaTransactionManager.html) Bean，它会自动关联到容器工厂。
同样，如果定义了 [`RecordFilterStrategy`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/listener/adapter/RecordFilterStrategy.html)、[`CommonErrorHandler`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/listener/CommonErrorHandler.html)、[`AfterRollbackProcessor`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/listener/AfterRollbackProcessor.html) 或 [`ConsumerAwareRebalanceListener`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/listener/ConsumerAwareRebalanceListener.html) Bean，它会自动关联到默认工厂。

根据监听器类型，[`RecordMessageConverter`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/support/converter/RecordMessageConverter.html) 或 [`BatchMessageConverter`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/support/converter/BatchMessageConverter.html) Bean 会关联到默认工厂。
如果批量监听器只存在 [`RecordMessageConverter`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/support/converter/RecordMessageConverter.html) Bean，它会被包装在 [`BatchMessageConverter`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/support/converter/BatchMessageConverter.html) 中。

::: tip 提示
自定义 [`ChainedKafkaTransactionManager`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/transaction/ChainedKafkaTransactionManager.html) 必须标记为 [`@Primary`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Primary.html)，因为它通常引用自动配置的 [`KafkaTransactionManager`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/transaction/KafkaTransactionManager.html) Bean。
:::

如果上下文中存在 `KafkaListenerObservationConvention` 类型的 Bean，它会自动注册到容器工厂上。

## Kafka Streams {#messaging.kafka.streams}

Spring for Apache Kafka 提供了一个工厂 Bean 来创建 [`StreamsBuilder`](https://kafka.apache.org/42/javadoc/org/apache/kafka/streams/StreamsBuilder.html) 对象并管理其流的生命周期。
只要 `kafka-streams` 在 classpath 上并且通过 [`@EnableKafkaStreams`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/annotation/EnableKafkaStreams.html) 注解启用了 Kafka Streams，Spring Boot 就会自动配置所需的 [`KafkaStreamsConfiguration`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/config/KafkaStreamsConfiguration.html) Bean。

启用 Kafka Streams 意味着必须设置应用程序 ID 和引导服务器。
前者可以使用 `spring.kafka.streams.application-id` 配置，如果未设置则默认为 `spring.application.name`。
后者可以全局设置或仅针对 streams 进行特定覆盖。

使用专用属性可以获得几个额外的属性；其他任意 Kafka 属性可以使用 `spring.kafka.streams.properties` 命名空间设置。
另请参阅[额外的 Kafka 属性](/spring/spring-boot/reference/messaging/kafka#messaging.kafka.additional-properties)了解更多信息。

要使用工厂 Bean，请将 [`StreamsBuilder`](https://kafka.apache.org/42/javadoc/org/apache/kafka/streams/StreamsBuilder.html) 注入到你的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 中，如下例所示：

::: code-group
```java [Java]
import java.util.Locale;

import org.apache.kafka.common.serialization.Serdes;
import org.apache.kafka.streams.KeyValue;
import org.apache.kafka.streams.StreamsBuilder;
import org.apache.kafka.streams.kstream.KStream;
import org.apache.kafka.streams.kstream.Produced;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.annotation.EnableKafkaStreams;
import org.springframework.kafka.support.serializer.JacksonJsonSerde;

@Configuration(proxyBeanMethods = false)
@EnableKafkaStreams
public class MyKafkaStreamsConfiguration {

	@Bean
	public KStream<Integer, String> kStream(StreamsBuilder streamsBuilder) {
		KStream<Integer, String> stream = streamsBuilder.stream("ks1In");
		stream.map(this::uppercaseValue).to("ks1Out", Produced.with(Serdes.Integer(), new JacksonJsonSerde<>()));
		return stream;
	}

	private KeyValue<Integer, String> uppercaseValue(Integer key, String value) {
		return new KeyValue<>(key, value.toUpperCase(Locale.ROOT));
	}

}
```

```kotlin [Kotlin]
import org.apache.kafka.common.serialization.Serdes
import org.apache.kafka.streams.KeyValue
import org.apache.kafka.streams.StreamsBuilder
import org.apache.kafka.streams.kstream.KStream
import org.apache.kafka.streams.kstream.Produced
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.kafka.annotation.EnableKafkaStreams
import org.springframework.kafka.support.serializer.JacksonJsonSerde

@Suppress("UNUSED_PARAMETER")
@Configuration(proxyBeanMethods = false)
@EnableKafkaStreams
class MyKafkaStreamsConfiguration {

	@Bean
	fun kStream(streamsBuilder: StreamsBuilder): KStream<Int, String> {
		val stream = streamsBuilder.stream<Int, String>("ks1In")
		stream.map(this::uppercaseValue).to("ks1Out", Produced.with(Serdes.Integer(), JacksonJsonSerde()))
		return stream
	}

	private fun uppercaseValue(key: Int, value: String): KeyValue<Int, String> {
		return KeyValue(key, value.uppercase())
	}

}
```
:::

默认情况下，由 [`StreamsBuilder`](https://kafka.apache.org/42/javadoc/org/apache/kafka/streams/StreamsBuilder.html) 对象管理的流会自动启动。
你可以使用 `spring.kafka.streams.auto-startup` 属性自定义此行为。

::: tip 提示
你还可以注册任意数量的实现 [`StreamsBuilderFactoryBeanConfigurer`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/config/StreamsBuilderFactoryBeanConfigurer.html) 的 Bean 进行更高级的自定义。
:::

## 额外的 Kafka 属性 {#messaging.kafka.additional-properties}

自动配置支持的属性显示在附录的[集成属性](/spring/spring-boot/appendix/application-properties/#appendix.application-properties.integration)部分。
请注意，在大多数情况下，这些属性（连字符或驼峰式）直接映射到 Apache Kafka 的点分隔属性。
有关详细信息，请参阅 Apache Kafka 文档。

名称中不包含客户端类型（`producer`、`consumer`、`admin` 或 `streams`）的属性被视为通用属性，适用于所有客户端。
如果需要，大多数这些通用属性可以针对一种或多种客户端类型进行覆盖。

Apache Kafka 将属性指定为 HIGH、MEDIUM 或 LOW 重要性。
Spring Boot 自动配置支持所有 HIGH 重要性的属性、一些选定的 MEDIUM 和 LOW 属性，以及任何没有默认值的属性。

只有 Kafka 支持的属性的一部分可以直接通过 [`KafkaProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/kafka/autoconfigure/KafkaProperties.html) 类使用。
如果你希望使用不直接支持的其他属性配置各个客户端类型，请使用以下属性：

::: code-group
```properties [Properties]
spring.kafka.properties[prop.one]=first
spring.kafka.admin.properties[prop.two]=second
spring.kafka.consumer.properties[prop.three]=third
spring.kafka.producer.properties[prop.four]=fourth
spring.kafka.streams.properties[prop.five]=fifth
```

```yaml [YAML]
spring:
  kafka:
    properties:
      "[prop.one]": "first"
    admin:
      properties:
        "[prop.two]": "second"
    consumer:
      properties:
        "[prop.three]": "third"
    producer:
      properties:
        "[prop.four]": "fourth"
    streams:
      properties:
        "[prop.five]": "fifth"
```
:::

这将通用 `prop.one` Kafka 属性设置为 `first`（适用于生产者、消费者、管理员和 streams），`prop.two` 管理员属性设置为 `second`，`prop.three` 消费者属性设置为 `third`，`prop.four` 生产者属性设置为 `fourth`，`prop.five` streams 属性设置为 `fifth`。

你还可以按如下方式配置 Spring Kafka [`JacksonJsonDeserializer`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/support/serializer/JacksonJsonDeserializer.html)：

::: code-group
```properties [Properties]
spring.kafka.consumer.value-deserializer=org.springframework.kafka.support.serializer.JacksonJsonDeserializer
spring.kafka.consumer.properties[spring.json.value.default.type]=com.example.Invoice
spring.kafka.consumer.properties[spring.json.trusted.packages]=com.example.main,com.example.another
```

```yaml [YAML]
spring:
  kafka:
    consumer:
      value-deserializer: "org.springframework.kafka.support.serializer.JacksonJsonDeserializer"
      properties:
        "[spring.json.value.default.type]": "com.example.Invoice"
        "[spring.json.trusted.packages]": "com.example.main,com.example.another"
```
:::

类似地，你可以禁用 [`JacksonJsonSerializer`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/support/serializer/JacksonJsonSerializer.html) 在标头中发送类型信息的默认行为：

::: code-group
```properties [Properties]
spring.kafka.producer.value-serializer=org.springframework.kafka.support.serializer.JacksonJsonSerializer
spring.kafka.producer.properties[spring.json.add.type.headers]=false
```

```yaml [YAML]
spring:
  kafka:
    producer:
      value-serializer: "org.springframework.kafka.support.serializer.JacksonJsonSerializer"
      properties:
        "[spring.json.add.type.headers]": false
```
:::

::: warning 重要
以这种方式设置的属性会覆盖 Spring Boot 明确支持的任何配置项。
:::

## 使用嵌入式 Kafka 进行测试 {#messaging.kafka.embedded}

Spring for Apache Kafka 提供了一种使用嵌入式 Apache Kafka broker 测试项目的便捷方式。
要使用此功能，请使用 `spring-kafka-test` 模块中的 [`@EmbeddedKafka`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/test/context/EmbeddedKafka.html) 注解测试类。
有关更多信息，请参阅 Spring for Apache Kafka [参考手册](https://docs.spring.io/spring-kafka/reference/4.1/testing.html#ekb)。

要使 Spring Boot 自动配置与上述嵌入式 Apache Kafka broker 配合工作，你需要将嵌入式 broker 地址的系统属性（由 [`EmbeddedKafkaBroker`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/test/EmbeddedKafkaBroker.html) 填充）重新映射到 Apache Kafka 的 Spring Boot 配置属性中。
有几种方法可以做到这一点：

- 在测试类中提供一个系统属性，将嵌入式 broker 地址映射到 `spring.kafka.bootstrap-servers`：

::: code-group
```java [Java]
static {
	System.setProperty(EmbeddedKafkaBroker.BROKER_LIST_PROPERTY, "spring.kafka.bootstrap-servers");
}
```

```kotlin [Kotlin]
init {
	System.setProperty(EmbeddedKafkaBroker.BROKER_LIST_PROPERTY, "spring.kafka.bootstrap-servers")
}
```
:::

- 在 [`@EmbeddedKafka`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/test/context/EmbeddedKafka.html) 注解上配置属性名：

::: code-group
```java [Java]
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.kafka.test.context.EmbeddedKafka;

@SpringBootTest
@EmbeddedKafka(topics = "someTopic", bootstrapServersProperty = "spring.kafka.bootstrap-servers")
class MyTest {

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.kafka.test.context.EmbeddedKafka

@SpringBootTest
@EmbeddedKafka(topics = ["someTopic"], bootstrapServersProperty = "spring.kafka.bootstrap-servers")
class MyTest {

	// ...

}
```
:::

- 在配置属性中使用占位符：

::: code-group
```properties [Properties]
spring.kafka.bootstrap-servers=${spring.embedded.kafka.brokers}
```

```yaml [YAML]
spring:
  kafka:
    bootstrap-servers: "${spring.embedded.kafka.brokers}"
```
:::
