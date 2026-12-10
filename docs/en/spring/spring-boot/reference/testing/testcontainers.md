# Testcontainers {#testing.testcontainers}

[Testcontainers](https://www.testcontainers.com/) 库提供了一种管理在 Docker 容器内运行的服务的方式。
它与 JUnit 集成，允许你编写一个测试类，可以在任何测试运行之前启动容器。
Testcontainers 对于编写与真实后端服务（如 MySQL、MongoDB、Cassandra 等）通信的集成测试特别有用。

在以下部分，我们将描述一些可用于将 Testcontainers 与测试集成的方法。

## 使用 Spring Beans {#testing.testcontainers.spring-beans}

Testcontainers 提供的容器可以由 Spring Boot 作为 bean 管理。

要将容器声明为 bean，请在测试配置中添加 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法：

::: code-group
```java [Java]
import org.testcontainers.mongodb.MongoDBContainer;
import org.testcontainers.utility.DockerImageName;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;

@TestConfiguration(proxyBeanMethods = false)
class MyTestConfiguration {

	@Bean
	MongoDBContainer mongoDbContainer() {
		return new MongoDBContainer(DockerImageName.parse("mongo:5.0"));
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.context.annotation.Bean
import org.testcontainers.mongodb.MongoDBContainer
import org.testcontainers.utility.DockerImageName

@TestConfiguration(proxyBeanMethods = false)
class MyTestConfiguration {

	@Bean
	fun mongoDbContainer(): MongoDBContainer {
		return MongoDBContainer(DockerImageName.parse("mongo:5.0"))
	}

}
```
:::

然后你可以通过在测试类中导入配置类来注入和使用容器：

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;
import org.testcontainers.mongodb.MongoDBContainer;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

@SpringBootTest
@Import(MyTestConfiguration.class)
class MyIntegrationTests {

	@Autowired
	private MongoDBContainer mongo;

	@Test
	void myTest() {
		/**/ System.out.println(this.mongo);
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.context.annotation.Import
import org.testcontainers.mongodb.MongoDBContainer

@SpringBootTest
@Import(MyTestConfiguration::class)
class MyIntegrationTests {

	@Autowired
	private val mongo: MongoDBContainer? = null

	@Test
	fun myTest() {
		/**/ println()
	}

}
```
:::

::: tip 提示
这种管理容器的方法通常与[服务连接注解](/spring/spring-boot/reference/testing/testcontainers#testing.testcontainers.service-connections)结合使用。
:::

## 使用 JUnit 扩展 {#testing.testcontainers.junit-extension}

Testcontainers 提供了一个 JUnit 扩展，可用于在测试中管理容器。
通过在测试类上应用 Testcontainers 的 [`@Testcontainers`](https://javadoc.io/doc/org.testcontainers/testcontainers-junit-jupiter/2.0.5/org/testcontainers/junit/jupiter/Testcontainers.html) 注解来激活该扩展。

然后你可以在静态容器字段上使用 [`@Container`](https://javadoc.io/doc/org.testcontainers/testcontainers-junit-jupiter/2.0.5/org/testcontainers/junit/jupiter/Container.html) 注解。

[`@Testcontainers`](https://javadoc.io/doc/org.testcontainers/testcontainers-junit-jupiter/2.0.5/org/testcontainers/junit/jupiter/Testcontainers.html) 注解可以用于普通的 JUnit 测试，或与 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 结合使用：

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.neo4j.Neo4jContainer;

import org.springframework.boot.test.context.SpringBootTest;

@Testcontainers
@SpringBootTest
class MyIntegrationTests {

	@Container
	static Neo4jContainer neo4j = new Neo4jContainer("neo4j:5");

	@Test
	void myTest() {
		/**/ System.out.println(neo4j);
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.neo4j.Neo4jContainer;

import org.springframework.boot.test.context.SpringBootTest;

@Testcontainers
@SpringBootTest
class MyIntegrationTests {

	@Test
	fun myTest() {
		/**/ println()
	}

	companion object {

		@Container
		@JvmStatic
		val neo4j = Neo4jContainer("neo4j:5");

	}
}
```
:::

上面的示例将在任何测试运行之前启动一个 Neo4j 容器。
容器实例的生命周期由 Testcontainers 管理，如[其官方文档](https://java.testcontainers.org/test_framework_integration/junit_5/#extension)所述。

使用 JUnit 扩展时，容器实例在测试类运行后（对于静态字段）或每个测试方法后（对于非静态字段）停止。
当与 Spring Boot 测试一起使用时，这可能会导致问题，因为 Spring 的 TestContext 框架可能会在此之后缓存 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 并为具有相同配置的另一个测试类或方法重用它。
如果缓存的应用上下文包含依赖于已停止容器的 bean，则后续测试或 bean 销毁回调可能会失败。
因此，当应用上下文应该在被缓存期间保持可用时，你应该首选[将容器作为 Spring bean 管理](/spring/spring-boot/reference/testing/testcontainers#testing.testcontainers.spring-beans)或[导入容器声明](/spring/spring-boot/reference/testing/testcontainers#testing.testcontainers.importing-configuration-interfaces)。

::: info 注意
在大多数情况下，你还需要配置应用程序以连接到容器中运行的服务。
:::

## 导入容器配置接口 {#testing.testcontainers.importing-configuration-interfaces}

Testcontainers 的常见模式是将容器实例声明为接口中的静态字段。

例如，以下接口声明了两个容器，一个名为 `mongo` 的 `MongoDBContainer` 类型容器和另一个名为 `neo4j` 的 `Neo4jContainer` 类型容器：

::: code-group
```java [Java]
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.mongodb.MongoDBContainer;
import org.testcontainers.neo4j.Neo4jContainer;

interface MyContainers {

	@Container
	MongoDBContainer mongoContainer = new MongoDBContainer("mongo:5.0");

	@Container
	Neo4jContainer neo4jContainer = new Neo4jContainer("neo4j:5");

}
```

```kotlin [Kotlin]
import org.testcontainers.junit.jupiter.Container
import org.testcontainers.mongodb.MongoDBContainer
import org.testcontainers.neo4j.Neo4jContainer

interface MyContainers {

	companion object {

		@Container
		val mongoContainer: MongoDBContainer = MongoDBContainer("mongo:5.0")

		@Container
		val neo4jContainer: Neo4jContainer = Neo4jContainer("neo4j:5")

	}

}
```
:::

当你以这种方式声明容器时，可以通过让测试类实现该接口来在多个测试中重用其配置。

也可以在 Spring Boot 测试中使用相同的接口配置。
为此，请在测试配置类上添加 [`@ImportTestcontainers`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/context/ImportTestcontainers.html)：

::: code-group
```java [Java]
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.context.ImportTestcontainers;

@TestConfiguration(proxyBeanMethods = false)
@ImportTestcontainers(MyContainers.class)
class MyTestConfiguration {

}
```

```kotlin [Kotlin]
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.boot.testcontainers.context.ImportTestcontainers

@TestConfiguration(proxyBeanMethods = false)
@ImportTestcontainers(MyContainers::class)
class MyTestConfiguration {

}
```
:::

## 受管容器的生命周期 {#testing.testcontainers.lifecycle}

如果你使用了 Testcontainers 提供的注解和扩展，那么容器实例的生命周期完全由 Testcontainers 管理。
有关信息，请参阅[官方 Testcontainers 文档](https://java.testcontainers.org)。

当容器由 Spring 作为 bean 管理时，其生命周期由 Spring 管理：

- 容器 bean 在所有其他 bean 之前创建和启动。
- 容器 bean 在所有其他 bean 销毁后停止。

此过程确保依赖于容器提供功能的任何 bean 都可以使用这些功能。
它还确保在容器仍然可用时清理它们。

::: tip 提示
当你的应用程序 bean 依赖于容器的功能时，首选将容器配置为 Spring bean 以确保正确的生命周期行为。
:::

::: info 注意
让容器由 Testcontainers 管理而不是作为 Spring bean 管理不能保证 bean 和容器关闭的顺序。
可能会发生容器在依赖容器功能的 bean 被清理之前关闭的情况。
这可能导致客户端 bean 抛出异常，例如由于连接丢失。
当应用上下文应该在被缓存期间保持可用时，首选将容器作为 Spring bean 管理或使用 [`@ImportTestcontainers`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/context/ImportTestcontainers.html) 导入容器声明。
:::

容器 bean 在 Spring TestContext 框架管理的每个应用上下文中创建和启动一次。
有关 TestContext 框架如何管理底层应用上下文及其中 bean 的详细信息，请参阅 [Spring 框架文档](https://docs.spring.io/spring-framework/reference/7.0)。

容器 bean 作为 TestContext 框架标准应用上下文关闭过程的一部分停止。
当应用上下文关闭时，容器也会关闭。
这通常发生在使用该特定缓存应用上下文的所有测试执行完毕之后。
根据 TestContext 框架中配置的缓存行为，也可能更早发生。

::: info 注意
单个测试容器实例可以并且经常在多个测试类的测试执行中保留。
:::

## 服务连接 {#testing.testcontainers.service-connections}

服务连接是与任何远程服务的连接。
Spring Boot 的自动配置可以使用服务连接的详细信息并使用它们建立与远程服务的连接。
这样做时，连接详细信息优先于任何与连接相关的配置属性。

使用 Testcontainers 时，可以通过在测试类中注解容器字段来自动为容器中运行的服务创建连接详细信息。

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.neo4j.Neo4jContainer;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;

@Testcontainers
@SpringBootTest
class MyIntegrationTests {

	@Container
	@ServiceConnection
	static Neo4jContainer neo4j = new Neo4jContainer("neo4j:5");

	@Test
	void myTest() {
		/**/ System.out.println(neo4j);
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.neo4j.Neo4jContainer;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;

@Testcontainers
@SpringBootTest
class MyIntegrationTests {

	@Test
	fun myTest() {
		/**/ println()
	}

	companion object {

		@Container
		@ServiceConnection
		@JvmStatic
		val neo4j = Neo4jContainer("neo4j:5");

	}

}
```
:::

借助 [`@ServiceConnection`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/ServiceConnection.html)，上述配置允许应用程序中的 Neo4j 相关 bean 与在 Testcontainers 管理的 Docker 容器中运行的 Neo4j 通信。
这是通过自动定义 [`Neo4jConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/neo4j/autoconfigure/Neo4jConnectionDetails.html) bean 来完成的，然后 Neo4j 自动配置使用该 bean，覆盖任何与连接相关的配置属性。

::: info 注意
你需要将 `spring-boot-testcontainers` 模块添加为测试依赖，以便与 Testcontainers 一起使用服务连接。
:::

服务连接注解由在 `spring.factories` 中注册的 [`ContainerConnectionDetailsFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/ContainerConnectionDetailsFactory.html) 类处理。
[`ContainerConnectionDetailsFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/ContainerConnectionDetailsFactory.html) 可以基于特定的 [`Container`](https://javadoc.io/doc/org.testcontainers/testcontainers/2.0.5/org/testcontainers/containers/Container.html) 子类或 Docker 镜像名称创建 [`ConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/service/connection/ConnectionDetails.html) bean。

以下服务连接工厂在 `spring-boot-testcontainers` jar 中提供：

| Connection Details | Matched on |
| --- | --- |
| [`ActiveMQConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/activemq/autoconfigure/ActiveMQConnectionDetails.html) | Containers named "symptoma/activemq" or [`ActiveMQContainer`](https://javadoc.io/doc/org.testcontainers/testcontainers-activemq/2.0.5/org/testcontainers/activemq/ActiveMQContainer.html) |
| [`ArtemisConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/artemis/autoconfigure/ArtemisConnectionDetails.html) | Containers of type [`ArtemisContainer`](https://javadoc.io/doc/org.testcontainers/testcontainers-activemq/2.0.5/org/testcontainers/activemq/ArtemisContainer.html) |
| [`CassandraConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/cassandra/autoconfigure/CassandraConnectionDetails.html) | Containers of type [`CassandraContainer`](https://javadoc.io/doc/org.testcontainers/testcontainers-cassandra/2.0.5/org/testcontainers/cassandra/CassandraContainer.html) |
| [`CouchbaseConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/couchbase/autoconfigure/CouchbaseConnectionDetails.html) | Containers of type [`CouchbaseContainer`](https://javadoc.io/doc/org.testcontainers/testcontainers-couchbase/2.0.5/org/testcontainers/couchbase/CouchbaseContainer.html) |
| [`ElasticsearchConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/elasticsearch/autoconfigure/ElasticsearchConnectionDetails.html) | Containers of type [`ElasticsearchContainer`](https://javadoc.io/doc/org.testcontainers/testcontainers-elasticsearch/2.0.5/org/testcontainers/elasticsearch/ElasticsearchContainer.html) |
| [`FlywayConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/flyway/autoconfigure/FlywayConnectionDetails.html) | Containers of type `JdbcDatabaseContainer` |
| [`JdbcConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/autoconfigure/JdbcConnectionDetails.html) | Containers of type `JdbcDatabaseContainer` |
| [`KafkaConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/kafka/autoconfigure/KafkaConnectionDetails.html) | Containers of type [`KafkaContainer`](https://javadoc.io/doc/org.testcontainers/testcontainers-kafka/2.0.5/org/testcontainers/kafka/KafkaContainer.html), [`ConfluentKafkaContainer`](https://javadoc.io/doc/org.testcontainers/testcontainers-kafka/2.0.5/org/testcontainers/kafka/ConfluentKafkaContainer.html) or [`RedpandaContainer`](https://javadoc.io/doc/org.testcontainers/testcontainers-redpanda/2.0.5/org/testcontainers/redpanda/RedpandaContainer.html) |
| [`LdapConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ldap/autoconfigure/LdapConnectionDetails.html) | Containers named "osixia/openldap" or of type [`LLdapContainer`](https://javadoc.io/doc/org.testcontainers/testcontainers-ldap/2.0.5/org/testcontainers/ldap/LLdapContainer.html) |
| [`LiquibaseConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/liquibase/autoconfigure/LiquibaseConnectionDetails.html) | Containers of type `JdbcDatabaseContainer` |
| [`MongoConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/mongodb/autoconfigure/MongoConnectionDetails.html) | Containers of type `MongoDBContainer` or `MongoDBAtlasLocalContainer` |
| [`Neo4jConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/neo4j/autoconfigure/Neo4jConnectionDetails.html) | Containers of type `Neo4jContainer` |
| [`OtlpLoggingConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/opentelemetry/autoconfigure/logging/otlp/OtlpLoggingConnectionDetails.html) | Containers named "otel/opentelemetry-collector-contrib" or of type [`LgtmStackContainer`](https://javadoc.io/doc/org.testcontainers/testcontainers-grafana/2.0.5/org/testcontainers/grafana/LgtmStackContainer.html) |
| [`OtlpMetricsConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/metrics/autoconfigure/export/otlp/OtlpMetricsConnectionDetails.html) | Containers named "otel/opentelemetry-collector-contrib" or of type [`LgtmStackContainer`](https://javadoc.io/doc/org.testcontainers/testcontainers-grafana/2.0.5/org/testcontainers/grafana/LgtmStackContainer.html) |
| [`OtlpTracingConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/tracing/opentelemetry/autoconfigure/otlp/OtlpTracingConnectionDetails.html) | Containers named "otel/opentelemetry-collector-contrib" or of type [`LgtmStackContainer`](https://javadoc.io/doc/org.testcontainers/testcontainers-grafana/2.0.5/org/testcontainers/grafana/LgtmStackContainer.html) |
| [`PulsarConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/pulsar/autoconfigure/PulsarConnectionDetails.html) | Containers of type `PulsarContainer` |
| [`R2dbcConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/r2dbc/autoconfigure/R2dbcConnectionDetails.html) | Containers of type [`ClickHouseContainer`](https://javadoc.io/doc/org.testcontainers/testcontainers-clickhouse/2.0.5/org/testcontainers/clickhouse/ClickHouseContainer.html), `MariaDBContainer`, `MSSQLServerContainer`, `MySQLContainer`, [`OracleContainer (free)`](https://javadoc.io/doc/org.testcontainers/testcontainers-oracle-free/2.0.5/org/testcontainers/oracle/OracleContainer.html), `OracleContainer (XE)` or `PostgreSQLContainer` |
| [`RabbitConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/autoconfigure/RabbitConnectionDetails.html) | Containers of type `RabbitMQContainer` |
| [`RabbitStreamConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/autoconfigure/RabbitStreamConnectionDetails.html) | Containers of type `RabbitMQContainer` when the `@ServiceConnection` `type` attribute includes [`RabbitStreamConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/autoconfigure/RabbitStreamConnectionDetails.html) |
| [`DataRedisConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/redis/autoconfigure/DataRedisConnectionDetails.html) | Containers of type [`RedisContainer`](https://javadoc.io/doc/com.redis/testcontainers-redis/2.2.4/com/redis/testcontainers/RedisContainer.html) or [`RedisStackContainer`](https://javadoc.io/doc/com.redis/testcontainers-redis/2.2.4/com/redis/testcontainers/RedisStackContainer.html), or containers named "redis", "redis/redis-stack" or "redis/redis-stack-server" |
| [`ZipkinConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/zipkin/autoconfigure/ZipkinConnectionDetails.html) | Containers named "openzipkin/zipkin" |

::: tip 提示
默认情况下，除 [`RabbitStreamConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/autoconfigure/RabbitStreamConnectionDetails.html) 外，将为给定的 [`Container`](https://javadoc.io/doc/org.testcontainers/testcontainers/2.0.5/org/testcontainers/containers/Container.html) 创建所有适用的连接详细信息 bean。
例如，`PostgreSQLContainer` 将同时创建 [`JdbcConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/autoconfigure/JdbcConnectionDetails.html) 和 [`R2dbcConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/r2dbc/autoconfigure/R2dbcConnectionDetails.html)。

如果你只想创建适用类型的子集，可以使用 [`@ServiceConnection`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/ServiceConnection.html) 的 `type` 属性。

要从 `RabbitMQContainer` 创建 [`RabbitStreamConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/autoconfigure/RabbitStreamConnectionDetails.html) bean，你必须使用 [`@ServiceConnection`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/ServiceConnection.html) 的 `type` 属性选择加入。
容器还必须为 RabbitMQ Streams 暴露端口 5552，或在配置 SSL 时暴露端口 5551。
:::

默认情况下，使用 `Container.getDockerImageName().getRepository()` 获取用于查找连接详细信息的名称。
Docker 镜像名称的仓库部分忽略任何注册表和版本。
只要 Spring Boot 能够获取 [`Container`](https://javadoc.io/doc/org.testcontainers/testcontainers/2.0.5/org/testcontainers/containers/Container.html) 的实例，这就有效，就像上面示例中使用 `static` 字段一样。

如果你使用 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法，Spring Boot 不会调用 bean 方法来获取 Docker 镜像名称，因为这会导致急切初始化问题。
相反，bean 方法的返回类型用于确定应使用哪个连接详细信息。
只要你使用类型化容器（如 `Neo4jContainer` 或 `RabbitMQContainer`），这就有效。
如果你使用 [`GenericContainer`](https://javadoc.io/doc/org.testcontainers/testcontainers/2.0.5/org/testcontainers/containers/GenericContainer.html)，例如使用 Redis，这将不起作用，如下例所示：

::: code-group
```java [Java]
import org.testcontainers.containers.GenericContainer;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;

@TestConfiguration(proxyBeanMethods = false)
public class MyRedisConfiguration {

	@Bean
	@ServiceConnection(name = "redis")
	public GenericContainer<?> redisContainer() {
		return new GenericContainer<>("redis:7");
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.boot.testcontainers.service.connection.ServiceConnection
import org.springframework.context.annotation.Bean
import org.testcontainers.containers.GenericContainer

@TestConfiguration(proxyBeanMethods = false)
class MyRedisConfiguration {

	@Bean
	@ServiceConnection(name = "redis")
	fun redisContainer(): GenericContainer<*> {
		return GenericContainer("redis:7")
	}

}
```
:::

Spring Boot 无法从 [`GenericContainer`](https://javadoc.io/doc/org.testcontainers/testcontainers/2.0.5/org/testcontainers/containers/GenericContainer.html) 判断使用了哪个容器镜像，因此必须使用 [`@ServiceConnection`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/ServiceConnection.html) 的 `name` 属性来提供该提示。

你也可以使用 [`@ServiceConnection`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/ServiceConnection.html) 的 `name` 属性来覆盖将使用哪个连接详细信息，例如在使用自定义镜像时。
如果你使用 Docker 镜像 `registry.mycompany.com/mirror/myredis`，你可以使用 `@ServiceConnection(name="redis")` 来确保创建 [`DataRedisConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/redis/autoconfigure/DataRedisConnectionDetails.html)。

### 服务连接的 SSL {#testing.testcontainers.service-connections.ssl}

你可以在受支持的容器上使用 [`@Ssl`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/Ssl.html)、[`@JksKeyStore`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/JksKeyStore.html)、[`@JksTrustStore`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/JksTrustStore.html)、[`@PemKeyStore`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/PemKeyStore.html) 和 [`@PemTrustStore`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/PemTrustStore.html) 注解来为该服务连接启用 SSL 支持。
请注意，你仍然需要自己在 Testcontainer 内运行的服务上启用 SSL，这些注解只在应用程序的客户端配置 SSL。

```java
import com.redis.testcontainers.RedisContainer;
import org.junit.jupiter.api.Test;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.PemKeyStore;
import org.springframework.boot.testcontainers.service.connection.PemTrustStore;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.data.redis.core.RedisOperations;

@Testcontainers
@SpringBootTest
class MyRedisWithSslIntegrationTests {

	@Container
	@ServiceConnection
	@PemKeyStore(certificate = "classpath:client.crt", privateKey = "classpath:client.key")
	@PemTrustStore("classpath:ca.crt")
	static RedisContainer redis = new SecureRedisContainer("redis:latest");

	@Autowired
	@SuppressWarnings("unused")
	private RedisOperations<Object, Object> operations;

	@Test
	void testRedis() {
		// ...
	}

}
```

上述代码使用 [`@PemKeyStore`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/PemKeyStore.html) 注解将客户端证书和密钥加载到密钥库中，使用 [`@PemTrustStore`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/PemTrustStore.html) 注解将 CA 证书加载到信任库中。
这将对服务器进行客户端身份验证，信任库中的 CA 证书确保服务器证书有效且受信任。

此示例中的 `SecureRedisContainer` 是 `RedisContainer` 的自定义子类，它将证书复制到正确的位置并使用启用 SSL 的命令行参数调用 `redis-server`。

以下服务连接支持 SSL 注解：

- Cassandra
- Couchbase
- Elasticsearch
- Kafka
- MongoDB
- OpenTelemetry (OTLP logging, metrics, and tracing)
- RabbitMQ
- RabbitMQ Streams
- Redis

`ElasticsearchContainer` 还支持自动检测服务器端 SSL。
要使用此功能，请使用 [`@Ssl`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/Ssl.html) 注解容器，如下例所示，Spring Boot 会为你处理客户端 SSL 配置：

```java
import org.junit.jupiter.api.Test;
import org.testcontainers.elasticsearch.ElasticsearchContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.elasticsearch.test.autoconfigure.DataElasticsearchTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.testcontainers.service.connection.Ssl;
import org.springframework.data.elasticsearch.client.elc.ElasticsearchTemplate;

@Testcontainers
@DataElasticsearchTest
class MyElasticsearchWithSslIntegrationTests {

	@Ssl
	@Container
	@ServiceConnection
	static ElasticsearchContainer elasticsearch = new ElasticsearchContainer(
			"docker.elastic.co/elasticsearch/elasticsearch:8.17.2");

	@Autowired
	@SuppressWarnings("unused")
	private ElasticsearchTemplate elasticsearchTemplate;

	@Test
	void testElasticsearch() {
		// ...
	}

}
```

## 动态属性 {#testing.testcontainers.dynamic-properties}

服务连接的稍微冗长但也更灵活的替代方案是 [`@DynamicPropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/context/DynamicPropertySource.html)。
静态的 [`@DynamicPropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/context/DynamicPropertySource.html) 方法允许向 Spring Environment 添加动态属性值。

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.neo4j.Neo4jContainer;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;

@Testcontainers
@SpringBootTest
class MyIntegrationTests {

	@Container
	static Neo4jContainer neo4j = new Neo4jContainer("neo4j:5");

	@Test
	void myTest() {
		// ...
	}

	@DynamicPropertySource
	static void neo4jProperties(DynamicPropertyRegistry registry) {
		registry.add("spring.neo4j.uri", neo4j::getBoltUrl);
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.test.context.DynamicPropertyRegistry
import org.springframework.test.context.DynamicPropertySource
import org.testcontainers.junit.jupiter.Container
import org.testcontainers.junit.jupiter.Testcontainers
import org.testcontainers.neo4j.Neo4jContainer

@Testcontainers
@SpringBootTest
class MyIntegrationTests {

	@Test
	fun myTest() {
		/**/ println()
	}

	companion object {
		@Container
		@JvmStatic
		val neo4j = Neo4jContainer("neo4j:5");

		@DynamicPropertySource
		@JvmStatic
		fun neo4jProperties(registry: DynamicPropertyRegistry) {
			registry.add("spring.neo4j.uri") { neo4j.boltUrl }
		}
	}
}
```
:::

上述配置允许应用程序中的 Neo4j 相关 bean 与在 Testcontainers 管理的 Docker 容器中运行的 Neo4j 通信。
