# 使用NoSQL技术 {#data.nosql}

Spring Data 提供了额外的项目来帮助你访问各种 NoSQL 技术，包括：

- [Cassandra](https://spring.io/projects/spring-data-cassandra)
- [Couchbase](https://spring.io/projects/spring-data-couchbase)
- [Elasticsearch](https://spring.io/projects/spring-data-elasticsearch)
- [LDAP](https://spring.io/projects/spring-data-ldap)
- [MongoDB](https://spring.io/projects/spring-data-mongodb)
- [Neo4J](https://spring.io/projects/spring-data-neo4j)
- [Redis](https://spring.io/projects/spring-data-redis)

其中，Spring Boot 为 Cassandra、Couchbase、Elasticsearch、LDAP、MongoDB、Neo4J 和 Redis 提供自动配置。
你可以使用其他项目，但必须自己配置它们。
请参阅 <https://spring.io/projects/spring-data> 上的相应参考文档。

## Redis {#data.nosql.redis}

[Redis](https://redis.io/) 是一个缓存、消息代理和功能丰富的键值存储。
Spring Boot 为 [Lettuce](https://github.com/redis/lettuce/) 和 [Jedis](https://github.com/redis/jedis/) 客户端库以及 [Spring Data Redis](https://github.com/spring-projects/spring-data-redis) 在它们之上提供的抽象提供基本的自动配置。

有一个 `spring-boot-starter-data-redis` starter 用于方便地收集依赖项。
默认情况下，它使用 [Lettuce](https://github.com/redis/lettuce/)。
该 starter 同时处理传统和响应式应用程序。

::: tip 提示
我们还提供了一个 `spring-boot-starter-data-redis-reactive` starter，以与其他具有响应式支持的存储保持一致。
:::

### 连接Redis {#data.nosql.redis.connecting}

你可以像注入任何其他 Spring Bean 一样注入自动配置的 [`RedisConnectionFactory`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/connection/RedisConnectionFactory.html)、[`StringRedisTemplate`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/core/StringRedisTemplate.html) 或普通的 [`RedisTemplate`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/core/RedisTemplate.html) 实例。
以下清单展示了这样一个 bean 的示例：

::: code-group
```java [Java]
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	private final StringRedisTemplate template;

	public MyBean(StringRedisTemplate template) {
		this.template = template;
	}

	public Boolean someMethod() {
		return this.template.hasKey("spring");
	}

}
```

```kotlin [Kotlin]
import org.springframework.data.redis.core.StringRedisTemplate
import org.springframework.stereotype.Component

@Component
class MyBean(private val template: StringRedisTemplate) {

	fun someMethod(): Boolean {
		return template.hasKey("spring")
	}

}
```
:::

默认情况下，该实例尝试连接到 `localhost:6379` 上的 Redis 服务器。
你可以使用 `spring.data.redis.*` 属性指定自定义连接详细信息，如以下示例所示：

::: code-group
```properties [Properties]
spring.data.redis.host=localhost
spring.data.redis.port=6379
spring.data.redis.database=0
spring.data.redis.username=user
spring.data.redis.password=secret
```

```yaml [YAML]
spring:
  data:
    redis:
      host: "localhost"
      port: 6379
      database: 0
      username: "user"
      password: "secret"
```
:::

你也可以直接指定 Redis 服务器的 URL。
设置 URL 时，host、port、username 和 password 属性将被忽略。
如以下示例所示：

::: code-group
```properties [Properties]
spring.data.redis.url=redis://user:secret@localhost:6379
spring.data.redis.database=0
```

```yaml [YAML]
spring:
  data:
    redis:
      url: "redis://user:secret@localhost:6379"
      database: 0
```
:::

::: tip 提示
你还可以注册任意数量的实现 [`LettuceClientConfigurationBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/redis/autoconfigure/LettuceClientConfigurationBuilderCustomizer.html) 的 bean 进行更高级的自定义。
还可以使用 [`ClientResourcesBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/redis/autoconfigure/ClientResourcesBuilderCustomizer.html) 自定义 [`ClientResources`](https://javadoc.io/doc/io.lettuce/lettuce-core/7.5.2.RELEASE/io/lettuce/core/resource/ClientResources.html)。
如果你使用 Jedis，还可以使用 [`JedisClientConfigurationBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/redis/autoconfigure/JedisClientConfigurationBuilderCustomizer.html)。
:::

或者，你可以注册类型为 [`RedisStandaloneConfiguration`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/connection/RedisStandaloneConfiguration.html)、[`RedisSentinelConfiguration`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/connection/RedisSentinelConfiguration.html)、[`RedisClusterConfiguration`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/connection/RedisClusterConfiguration.html) 或 [`RedisStaticMasterReplicaConfiguration`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/connection/RedisStaticMasterReplicaConfiguration.html) 的 bean 来完全控制配置。

::: info 注意
Jedis 不支持 master/replica。
:::

如果你添加自己的任何自动配置类型的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)，它会替换默认值（除了 [`RedisTemplate`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/core/RedisTemplate.html) 的情况，此时排除基于 bean 名称 `redisTemplate`，而不是其类型）。

默认情况下，如果 `commons-pool2` 在类路径上，则会自动配置池化连接工厂。

可以通过设置属性来配置自动配置的 [`RedisConnectionFactory`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/connection/RedisConnectionFactory.html) 使用 SSL 与服务器通信，如以下示例所示：

::: code-group
```properties [Properties]
spring.data.redis.ssl.enabled=true
```

```yaml [YAML]
spring:
  data:
    redis:
      ssl:
        enabled: true
```
:::

可以在 [SSL bundle](/spring/spring-boot/reference/features/ssl) 中配置自定义 SSL 信任材料并应用于 [`RedisConnectionFactory`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/connection/RedisConnectionFactory.html)，如以下示例所示：

::: code-group
```properties [Properties]
spring.data.redis.ssl.bundle=example
```

```yaml [YAML]
spring:
  data:
    redis:
      ssl:
        bundle: "example"
```
:::

### 接收消息 {#data.nosql.redis.receiving}

当存在 Redis 基础设施时，任何 bean 都可以使用 [`@RedisListener`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/annotation/RedisListener.html) 注解来创建监听器端点。
如果没有定义 [`RedisMessageListenerContainer`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/listener/RedisMessageListenerContainer.html)，则会自动配置一个默认的。

以下组件在 `someChannel` 通道上创建一个监听器端点：

::: code-group
```java [Java]
import org.springframework.data.redis.annotation.RedisListener;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	@RedisListener("someChannel")
	public void processMessage(String content) {
		// ...
	}

}
```

```kotlin [Kotlin]
import org.springframework.data.redis.annotation.RedisListener
import org.springframework.stereotype.Component

@Component
class MyBean {

	@RedisListener("someChannel")
	fun processMessage(content: String) {
		// ...
	}

}
```
:::

::: tip 提示
有关更多详细信息，请参阅 [`@EnableRedisListeners`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/annotation/EnableRedisListeners.html) API 文档。
:::

如果你需要创建更多 [`RedisMessageListenerContainer`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/listener/RedisMessageListenerContainer.html) 实例或者想要覆盖默认值，Spring Boot 提供了一个 [`RedisMessageListenerContainerConfigurer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/redis/autoconfigure/RedisMessageListenerContainerConfigurer.html)，你可以使用它来初始化一个具有与自动配置相同设置的 [`RedisMessageListenerContainer`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/listener/RedisMessageListenerContainer.html)。

例如，以下示例暴露了另一个使用特定 [`RedisConnectionFactory`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/connection/RedisConnectionFactory.html) 的容器：

::: code-group
```java [Java]
import org.springframework.boot.data.redis.autoconfigure.RedisMessageListenerContainerConfigurer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;

@Configuration(proxyBeanMethods = false)
public class MyRedisConfiguration {

	@Bean
	public RedisMessageListenerContainer myRedisMessageListenerContainer(
			RedisMessageListenerContainerConfigurer configurer, RedisConnectionFactory connectionFactory) {
		RedisMessageListenerContainer container = new RedisMessageListenerContainer();
		configurer.configure(container, connectionFactory);
		// ... custom configuration
		return container;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.data.redis.autoconfigure.RedisMessageListenerContainerConfigurer
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.data.redis.connection.RedisConnectionFactory
import org.springframework.data.redis.listener.RedisMessageListenerContainer

@Configuration(proxyBeanMethods = false)
class MyRedisConfiguration {

	@Bean
	fun myRedisMessageListenerContainer(
		configurer: RedisMessageListenerContainerConfigurer,
		connectionFactory: RedisConnectionFactory
	): RedisMessageListenerContainer {
		val container = RedisMessageListenerContainer()
		configurer.configure(container, connectionFactory)
		// ... custom configuration
		return container
	}

}
```
:::

然后你可以在任何带有 [`@RedisListener`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/annotation/RedisListener.html) 注解的方法中使用该容器，如下所示：

::: code-group
```java [Java]
import org.springframework.data.redis.annotation.RedisListener;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	@RedisListener(topic = "someChannel", container = "myRedisMessageListenerContainer")
	public void processMessage(String content) {
		// ...
	}

}
```

```kotlin [Kotlin]
import org.springframework.data.redis.annotation.RedisListener
import org.springframework.stereotype.Component

@Component
class MyBean {

	@RedisListener(topic = "someChannel", container = "myRedisMessageListenerContainer")
	fun processMessage(content: String) {
		// ...
	}

}
```
:::

## MongoDB {#data.nosql.mongodb}

[MongoDB](https://www.mongodb.com/) 是一个开源的 NoSQL 文档数据库，使用类似 JSON 的架构而不是传统的基于表的关系数据。
Spring Boot 提供了几个方便使用 MongoDB 的功能，包括 `spring-boot-starter-data-mongodb` 和 `spring-boot-starter-data-mongodb-reactive` starters。

### 连接MongoDB数据库 {#data.nosql.mongodb.connecting}

要访问 MongoDB 数据库，你可以注入一个自动配置的 [`MongoDatabaseFactory`](https://docs.spring.io/spring-data/mongodb/reference/2026.0.3/api/java/org/springframework/data/mongodb/MongoDatabaseFactory.html)。
默认情况下，该实例尝试连接到 `mongodb://localhost/test` 上的 MongoDB 服务器。
以下示例展示了如何连接到 MongoDB 数据库：

::: code-group
```java [Java]
import com.mongodb.client.MongoCollection;
import com.mongodb.client.MongoDatabase;
import org.bson.Document;

import org.springframework.data.mongodb.MongoDatabaseFactory;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	private final MongoDatabaseFactory mongo;

	public MyBean(MongoDatabaseFactory mongo) {
		this.mongo = mongo;
	}

	public MongoCollection<Document> someMethod() {
		MongoDatabase db = this.mongo.getMongoDatabase();
		return db.getCollection("users");
	}

}
```

```kotlin [Kotlin]
import com.mongodb.client.MongoCollection
import org.bson.Document
import org.springframework.data.mongodb.MongoDatabaseFactory
import org.springframework.stereotype.Component

@Component
class MyBean(private val mongo: MongoDatabaseFactory) {

	fun someMethod(): MongoCollection<Document> {
		val db = mongo.mongoDatabase
		return db.getCollection("users")
	}

}
```
:::

如果你定义了自己的 `MongoClient`，它将用于自动配置适当的 [`MongoDatabaseFactory`](https://docs.spring.io/spring-data/mongodb/reference/2026.0.3/api/java/org/springframework/data/mongodb/MongoDatabaseFactory.html)。

自动配置的 `MongoClient` 是使用 `MongoClientSettings` bean 创建的。
如果你定义了自己的 `MongoClientSettings`，它将在不修改的情况下使用，并且 `spring.data.mongodb` 属性将被忽略。
否则，`MongoClientSettings` 将被自动配置，并将 `spring.data.mongodb` 属性应用于它。
无论哪种情况，你都可以声明一个或多个 [`MongoClientSettingsBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/mongodb/autoconfigure/MongoClientSettingsBuilderCustomizer.html) bean 来微调 `MongoClientSettings` 配置。
每个都将按顺序使用用于构建 `MongoClientSettings` 的 `MongoClientSettings$Builder` 调用。

你可以设置 `spring.mongodb.uri` 属性来更改 URL 并配置其他设置，如 *副本集*，如以下示例所示：

::: code-group
```properties [Properties]
spring.mongodb.uri=mongodb://user:secret@mongoserver1.example.com:27017,mongoserver2.example.com:23456/test
```

```yaml [YAML]
spring:
  mongodb:
    uri: "mongodb://user:secret@mongoserver1.example.com:27017,mongoserver2.example.com:23456/test"
```
:::

或者，你可以使用离散属性指定连接详细信息。
例如，你可以在 `application.properties` 中声明以下设置：

::: code-group
```properties [Properties]
spring.mongodb.host=mongoserver1.example.com
spring.mongodb.port=27017
spring.mongodb.additional-hosts[0]=mongoserver2.example.com:23456
spring.mongodb.database=test
spring.mongodb.username=user
spring.mongodb.password=secret
```

```yaml [YAML]
spring:
  mongodb:
    host: "mongoserver1.example.com"
    port: 27017
    additional-hosts:
    - "mongoserver2.example.com:23456"
    database: "test"
    username: "user"
    password: "secret"
```
:::

可以通过设置属性来配置自动配置的 `MongoClient` 使用 SSL 与服务器通信，如以下示例所示：

::: code-group
```properties [Properties]
spring.mongodb.uri=mongodb://user:secret@mongoserver1.example.com:27017,mongoserver2.example.com:23456/test
spring.mongodb.ssl.enabled=true
```

```yaml [YAML]
spring:
  mongodb:
    uri: "mongodb://user:secret@mongoserver1.example.com:27017,mongoserver2.example.com:23456/test"
    ssl:
      enabled: true
```
:::

可以在 [SSL bundle](/spring/spring-boot/reference/features/ssl) 中配置自定义 SSL 信任材料并应用于 `MongoClient`，如以下示例所示：

::: code-group
```properties [Properties]
spring.mongodb.uri=mongodb://user:secret@mongoserver1.example.com:27017,mongoserver2.example.com:23456/test
spring.mongodb.ssl.bundle=example
```

```yaml [YAML]
spring:
  mongodb:
    uri: "mongodb://user:secret@mongoserver1.example.com:27017,mongoserver2.example.com:23456/test"
    ssl:
      bundle: "example"
```
:::

::: tip 提示
如果未指定 `spring.mongodb.port`，则使用默认值 `27017`。
你可以从前面显示的示例中删除此行。

你还可以使用 `host:port` 语法将端口指定为主机地址的一部分。
如果你需要更改 `additional-hosts` 条目的端口，则应使用此格式。
:::

::: tip 提示
如果你不使用 Spring Data MongoDB，你可以注入 `MongoClient` bean 而不是使用 [`MongoDatabaseFactory`](https://docs.spring.io/spring-data/mongodb/reference/2026.0.3/api/java/org/springframework/data/mongodb/MongoDatabaseFactory.html)。
如果你想完全控制 MongoDB 连接的建立，你也可以声明自己的 [`MongoDatabaseFactory`](https://docs.spring.io/spring-data/mongodb/reference/2026.0.3/api/java/org/springframework/data/mongodb/MongoDatabaseFactory.html) 或 `MongoClient` bean。
:::

::: info 注意
如果你使用响应式驱动程序，SSL 需要 Netty。
如果 Netty 可用且要使用的工厂尚未自定义，自动配置会自动配置此工厂。
:::

### MongoTemplate {#data.nosql.mongodb.template}

[Spring Data MongoDB](https://spring.io/projects/spring-data-mongodb) 提供了一个 [`MongoTemplate`](https://docs.spring.io/spring-data/mongodb/reference/2026.0.3/api/java/org/springframework/data/mongodb/core/MongoTemplate.html) 类，其设计与 Spring 的 [`JdbcTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/JdbcTemplate.html) 非常相似。
与 [`JdbcTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/JdbcTemplate.html) 一样，Spring Boot 自动配置一个 bean 供你注入模板，如下所示：

::: code-group
```java [Java]
import com.mongodb.client.MongoCollection;
import org.bson.Document;

import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	private final MongoTemplate mongoTemplate;

	public MyBean(MongoTemplate mongoTemplate) {
		this.mongoTemplate = mongoTemplate;
	}

	public MongoCollection<Document> someMethod() {
		return this.mongoTemplate.getCollection("users");
	}

}
```

```kotlin [Kotlin]
import com.mongodb.client.MongoCollection
import org.bson.Document
import org.springframework.data.mongodb.core.MongoTemplate
import org.springframework.stereotype.Component

@Component
class MyBean(private val mongoTemplate: MongoTemplate) {

	fun someMethod(): MongoCollection<Document> {
		return mongoTemplate.getCollection("users")
	}

}
```
:::

有关完整详细信息，请参阅 [`MongoOperations`](https://docs.spring.io/spring-data/mongodb/reference/2026.0.3/api/java/org/springframework/data/mongodb/core/MongoOperations.html) API 文档。

### Spring Data MongoDB仓库 {#data.nosql.mongodb.repositories}

Spring Data包含的仓库也支持MongoDB，正如上面讨论的JPA仓库，基于方法名自动创建查询是基本的原则。

事实上，Spring Data JPA 和 Spring Data MongoDB 共享相同的公共基础设施。
你可以使用之前的 JPA 示例，假设 `City` 现在是 MongoDB 数据类而不是 JPA [`@Entity`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/Entity.html)，它的工作方式相同，如以下示例所示：

::: code-group
```java [Java]
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.Repository;

public interface CityRepository extends Repository<City, Long> {

	Page<City> findAll(Pageable pageable);

	City findByNameAndStateAllIgnoringCase(String name, String state);

}
```

```kotlin [Kotlin]
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.repository.Repository

interface CityRepository :
	Repository<City, Long> {
	fun findAll(pageable: Pageable?): Page<City>
	fun findByNameAndStateAllIgnoringCase(name: String, state: String): City?
}
```
:::

仓库和文档通过扫描发现。
默认情况下，会扫描[自动配置包](/spring/spring-boot/reference/using/auto-configuration#using.auto-configuration.packages)。
你可以分别使用 [`@EnableMongoRepositories`](https://docs.spring.io/spring-data/mongodb/reference/2026.0.3/api/java/org/springframework/data/mongodb/repository/config/EnableMongoRepositories.html) 和 [`@EntityScan`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/persistence/autoconfigure/EntityScan.html) 自定义查找仓库和文档的位置。

::: tip TIP
想详细了解Spring Data MongoDB，包括它丰富的对象映射技术，可以查看它的[参考文档](https://docs.spring.io/spring-data/mongodb/reference/2026.0)。
:::

## Neo4j {#data.nosql.neo4j}

[Neo4j](https://neo4j.com/)是一个开源的NoSQL图数据库，它使用图（graph\)相关的概念来描述数据模型，把数据保存为图中的节点以及节点之间的关系。相比传统rdbms（关系管理系统）的方式，Neo4j更适合大数据关系分析。Spring Boot为使用Neo4j提供很多便利，包括`spring-boot-starter-data-neo4j`‘Starter’。

### 连接Neo4j数据库 {#data.nosql.neo4j.connecting}

要访问 Neo4j 服务器，你可以注入一个自动配置的 [`Driver`](https://javadoc.io/doc/org.neo4j.driver/neo4j-java-driver/6.1.0/org/neo4j/driver/Driver.html)。
默认情况下，该实例尝试使用 Bolt 协议连接到 `localhost:7687` 上的 Neo4j 服务器。
以下示例展示了如何注入 Neo4j [`Driver`](https://javadoc.io/doc/org.neo4j.driver/neo4j-java-driver/6.1.0/org/neo4j/driver/Driver.html)，它可以让你访问 [`Session`](https://javadoc.io/doc/org.neo4j.driver/neo4j-java-driver/6.1.0/org/neo4j/driver/Session.html) 等：

::: code-group
```java [Java]
import org.neo4j.driver.Driver;
import org.neo4j.driver.Session;
import org.neo4j.driver.Values;

import org.springframework.stereotype.Component;

@Component
public class MyBean {

	private final Driver driver;

	public MyBean(Driver driver) {
		this.driver = driver;
	}

	public String someMethod(String message) {
		try (Session session = this.driver.session()) {
			return session.executeWrite(
					(transaction) -> transaction
						.run("CREATE (a:Greeting) SET a.message = $message RETURN a.message + ', from node ' + id(a)",
								Values.parameters("message", message))
						.single()
						.get(0)
						.asString());
		}
	}

}
```

```kotlin [Kotlin]
import org.neo4j.driver.Driver
import org.neo4j.driver.TransactionContext
import org.neo4j.driver.Values
import org.springframework.stereotype.Component

@Component
class MyBean(private val driver: Driver) {
	fun someMethod(message: String?): String {
		driver.session().use { session ->
			return@someMethod session.executeWrite { transaction: TransactionContext ->
				transaction
					.run(
						"CREATE (a:Greeting) SET a.message = \$message RETURN a.message + ', from node ' + id(a)",
						Values.parameters("message", message)
					)
					.single()[0].asString()
			}
		}
	}
}
```
:::

你可以使用 `spring.neo4j.*` 属性配置驱动程序的各个方面。
以下示例展示了如何配置要使用的 URI 和凭据：

::: code-group
```properties [Properties]
spring.neo4j.uri=bolt://my-server:7687
spring.neo4j.authentication.username=neo4j
spring.neo4j.authentication.password=secret
```

```yaml [YAML]
spring:
  neo4j:
    uri: "bolt://my-server:7687"
    authentication:
      username: "neo4j"
      password: "secret"
```
:::

自动配置的 [`Driver`](https://javadoc.io/doc/org.neo4j.driver/neo4j-java-driver/6.1.0/org/neo4j/driver/Driver.html) 是使用 `org.neo4j.driver.Config$ConfigBuilder` 创建的。
要微调其配置，请声明一个或多个 [`ConfigBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/neo4j/autoconfigure/ConfigBuilderCustomizer.html) bean。
每个都将按顺序使用用于构建 [`Driver`](https://javadoc.io/doc/org.neo4j.driver/neo4j-java-driver/6.1.0/org/neo4j/driver/Driver.html) 的 `org.neo4j.driver.Config$ConfigBuilder` 调用。

### Spring Data Neo4j仓库 {#data.nosql.neo4j.repositories}

Spring Data 包含对 Neo4j 的仓库支持。
有关 Spring Data Neo4j 的完整详细信息，请参阅[参考文档](https://docs.spring.io/spring-data/neo4j/reference/2026.0)。

Spring Data Neo4j 与许多其他 Spring Data 模块一样，与 Spring Data JPA 共享公共基础设施。
你可以使用之前的 JPA 示例，将 `City` 定义为 Spring Data Neo4j [`@Node`](https://docs.spring.io/spring-data/neo4j/reference/2026.0.3/api/java/org/springframework/data/neo4j/core/schema/Node.html) 而不是 JPA [`@Entity`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/Entity.html)，仓库抽象的工作方式相同，如以下示例所示：

::: code-group
```java [Java]
import org.springframework.data.neo4j.repository.Neo4jRepository;

public interface CityRepository extends Neo4jRepository<City, Long> {

	City findOneByNameAndState(String name, String state);

}
```

```kotlin [Kotlin]
import org.springframework.data.neo4j.repository.Neo4jRepository

interface CityRepository : Neo4jRepository<City, Long> {

	fun findOneByNameAndState(name: String?, state: String?): City?

}
```
:::

`spring-boot-starter-data-neo4j` starter 启用仓库支持以及事务管理。
Spring Boot 支持经典和响应式 Neo4j 仓库，使用 [`Neo4jTemplate`](https://docs.spring.io/spring-data/neo4j/reference/2026.0.3/api/java/org/springframework/data/neo4j/core/Neo4jTemplate.html) 或 [`ReactiveNeo4jTemplate`](https://docs.spring.io/spring-data/neo4j/reference/2026.0.3/api/java/org/springframework/data/neo4j/core/ReactiveNeo4jTemplate.html) bean。
当 Project Reactor 在类路径上可用时，响应式风格也会被自动配置。

仓库和实体通过扫描发现。
默认情况下，会扫描[自动配置包](/spring/spring-boot/reference/using/auto-configuration#using.auto-configuration.packages)。
你可以分别使用 [`@EnableNeo4jRepositories`](https://docs.spring.io/spring-data/neo4j/reference/2026.0.3/api/java/org/springframework/data/neo4j/repository/config/EnableNeo4jRepositories.html) 和 [`@EntityScan`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/persistence/autoconfigure/EntityScan.html) 自定义查找仓库和实体的位置。

:::: info 注意
在使用响应式风格的应用程序中，[`ReactiveTransactionManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/transaction/ReactiveTransactionManager.html) 不会被自动配置。
要启用事务管理，必须在你的配置中定义以下 bean：

::: code-group
```java [Java]
import org.neo4j.driver.Driver;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.neo4j.core.ReactiveDatabaseSelectionProvider;
import org.springframework.data.neo4j.core.transaction.ReactiveNeo4jTransactionManager;

@Configuration(proxyBeanMethods = false)
public class MyNeo4jConfiguration {

	@Bean
	public ReactiveNeo4jTransactionManager reactiveTransactionManager(Driver driver,
			ReactiveDatabaseSelectionProvider databaseNameProvider) {
		return new ReactiveNeo4jTransactionManager(driver, databaseNameProvider);
	}

}
```

```kotlin [Kotlin]
import org.neo4j.driver.Driver
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.data.neo4j.core.ReactiveDatabaseSelectionProvider
import org.springframework.data.neo4j.core.transaction.ReactiveNeo4jTransactionManager

@Configuration(proxyBeanMethods = false)
class MyNeo4jConfiguration {

	@Bean
	fun reactiveTransactionManager(driver: Driver,
			databaseNameProvider: ReactiveDatabaseSelectionProvider): ReactiveNeo4jTransactionManager {
		return ReactiveNeo4jTransactionManager(driver, databaseNameProvider)
	}
}
```
:::
::::

## Elasticsearch {#data.nosql.elasticsearch}

[Elasticsearch](https://www.elastic.co/products/elasticsearch) 是一个开源的、分布式的、RESTful 搜索和分析引擎。
Spring Boot 为 Elasticsearch 客户端提供基本的自动配置。

Spring Boot 支持几种客户端：

- 官方低级 REST 客户端
- 官方 Java API 客户端
- Spring Data Elasticsearch 提供的 [`ReactiveElasticsearchClient`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/client/elc/ReactiveElasticsearchClient.html)

Spring Boot 提供了专用的 starter：`spring-boot-starter-data-elasticsearch`。

### 使用 REST 客户端连接 Elasticsearch {#data.nosql.elasticsearch.connecting-using-rest}

Elasticsearch 提供两种不同的 REST 客户端，你可以使用它们来查询集群：[低级客户端](https://www.elastic.co/docs/reference/elasticsearch/clients/java/transport/rest5-client/)和 [Java API 客户端](https://www.elastic.co/docs/reference/elasticsearch/clients/java)。
Java API 客户端由 `co.elastic.clients:elasticsearch-java` 模块提供，
低级客户端由 `co.elastic.clients:elasticsearch-rest5-client` 模块提供。
此外，Spring Boot 还支持来自 `org.springframework.data:spring-data-elasticsearch` 模块的响应式客户端。
默认情况下，客户端将目标定为 `http://localhost:9200`。
你可以使用 `spring.elasticsearch.*` 属性进一步调整客户端的配置方式，如以下示例所示：

::: code-group
```properties [Properties]
spring.elasticsearch.uris=https://search.example.com:9200
spring.elasticsearch.socket-timeout=10s
spring.elasticsearch.username=user
spring.elasticsearch.password=secret
```

```yaml [YAML]
spring:
  elasticsearch:
    uris: "https://search.example.com:9200"
    socket-timeout: "10s"
    username: "user"
    password: "secret"
```
:::

#### Rest5Client {#data.nosql.elasticsearch.connecting-using-rest.restclient}

如果你的类路径上有 `co.elastic.clients:elasticsearch-rest5-client`，Spring Boot 将自动配置并注册一个 [`Rest5Client`](https://javadoc.io/doc/co.elastic.clients/elasticsearch-java/9.4.9/co/elastic/clients/transport/rest5_client/low_level/Rest5Client.html) bean。
除了前面描述的属性外，要微调 [`Rest5Client`](https://javadoc.io/doc/co.elastic.clients/elasticsearch-java/9.4.9/co/elastic/clients/transport/rest5_client/low_level/Rest5Client.html)，你可以注册任意数量的实现 [`Rest5ClientBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/elasticsearch/autoconfigure/Rest5ClientBuilderCustomizer.html) 的 bean 进行更高级的自定义。
要完全控制客户端的配置，请定义一个 [`Rest5ClientBuilder`](https://javadoc.io/doc/co.elastic.clients/elasticsearch-java/9.4.9/co/elastic/clients/transport/rest5_client/low_level/Rest5ClientBuilder.html) bean。

此外，可以自动配置 [`Sniffer`](https://javadoc.io/doc/co.elastic.clients/elasticsearch-java/9.4.9/co/elastic/clients/transport/rest5_client/low_level/sniffer/Sniffer.html) 以自动发现运行中的 Elasticsearch 集群的节点并将它们设置到 [`Rest5Client`](https://javadoc.io/doc/co.elastic.clients/elasticsearch-java/9.4.9/co/elastic/clients/transport/rest5_client/low_level/Rest5Client.html) bean 上。
你可以进一步调整 [`Sniffer`](https://javadoc.io/doc/co.elastic.clients/elasticsearch-java/9.4.9/co/elastic/clients/transport/rest5_client/low_level/sniffer/Sniffer.html) 的配置方式，如以下示例所示：

::: code-group
```properties [Properties]
spring.elasticsearch.restclient.sniffer.enabled=true
spring.elasticsearch.restclient.sniffer.interval=10m
spring.elasticsearch.restclient.sniffer.delay-after-failure=30s
```

```yaml [YAML]
spring:
  elasticsearch:
    restclient:
      sniffer:
        enabled: true
        interval: "10m"
        delay-after-failure: "30s"
```
:::

#### Java API 客户端 {#data.nosql.elasticsearch.connecting-using-rest.javaapiclient}

如果你使用 `spring-boot-starter-elasticsearch` 或已将 `co.elastic.clients:elasticsearch-java` 添加到类路径，Spring Boot 将自动配置并注册一个 [`ElasticsearchClient`](https://javadoc.io/doc/co.elastic.clients/elasticsearch-java/9.4.9/co/elastic/clients/elasticsearch/ElasticsearchClient.html) bean。

[`ElasticsearchClient`](https://javadoc.io/doc/co.elastic.clients/elasticsearch-java/9.4.9/co/elastic/clients/elasticsearch/ElasticsearchClient.html) 使用依赖于前面描述的 [`Rest5Client`](https://javadoc.io/doc/co.elastic.clients/elasticsearch-java/9.4.9/co/elastic/clients/transport/rest5_client/low_level/Rest5Client.html) 的传输。
因此，前面描述的属性可用于配置 [`ElasticsearchClient`](https://javadoc.io/doc/co.elastic.clients/elasticsearch-java/9.4.9/co/elastic/clients/elasticsearch/ElasticsearchClient.html)。
此外，你可以定义一个 [`Rest5ClientOptions`](https://javadoc.io/doc/co.elastic.clients/elasticsearch-java/9.4.9/co/elastic/clients/transport/rest5_client/Rest5ClientOptions.html) bean 来进一步控制传输的行为。

#### 响应式客户端 {#data.nosql.elasticsearch.connecting-using-rest.reactiveclient}

[Spring Data Elasticsearch](https://spring.io/projects/spring-data-elasticsearch) 提供了 [`ReactiveElasticsearchClient`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/client/elc/ReactiveElasticsearchClient.html) 用于以响应式方式查询 Elasticsearch 实例。
如果你的类路径上有 Spring Data Elasticsearch 和 Reactor，Spring Boot 将自动配置并注册一个 [`ReactiveElasticsearchClient`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/client/elc/ReactiveElasticsearchClient.html)。

[`ReactiveElasticsearchClient`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/client/elc/ReactiveElasticsearchClient.html) 使用依赖于前面描述的 [`Rest5Client`](https://javadoc.io/doc/co.elastic.clients/elasticsearch-java/9.4.9/co/elastic/clients/transport/rest5_client/low_level/Rest5Client.html) 的传输。
因此，前面描述的属性可用于配置 [`ReactiveElasticsearchClient`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/client/elc/ReactiveElasticsearchClient.html)。
此外，你可以定义一个 [`Rest5ClientOptions`](https://javadoc.io/doc/co.elastic.clients/elasticsearch-java/9.4.9/co/elastic/clients/transport/rest5_client/Rest5ClientOptions.html) bean 来进一步控制传输的行为。

### 使用Spring Data连接Elasticsearch {#data.nosql.elasticsearch.connecting-using-spring-data}

要连接到 Elasticsearch，必须定义一个 [`ElasticsearchClient`](https://javadoc.io/doc/co.elastic.clients/elasticsearch-java/9.4.9/co/elastic/clients/elasticsearch/ElasticsearchClient.html) bean，
由 Spring Boot 自动配置或由应用程序手动提供（参见前面的部分）。
有了这个配置，
可以像注入任何其他 Spring bean 一样注入 [`ElasticsearchTemplate`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/client/elc/ElasticsearchTemplate.html)，
如以下示例所示：

::: code-group
```java [Java]
import org.springframework.data.elasticsearch.client.elc.ElasticsearchTemplate;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	private final ElasticsearchTemplate template;

	public MyBean(ElasticsearchTemplate template) {
		this.template = template;
	}

	public boolean someMethod(String id) {
		return this.template.exists(id, User.class);
	}

}
```

```kotlin [Kotlin]
import org.springframework.stereotype.Component

@Component
class MyBean(private val template: org.springframework.data.elasticsearch.client.elc.ElasticsearchTemplate ) {

	fun someMethod(id: String): Boolean {
		return template.exists(id, User::class.java)
	}

}
```
:::

在存在 `spring-data-elasticsearch` 和 Reactor 的情况下，Spring Boot 还可以自动配置 [`ReactiveElasticsearchClient`](/spring/spring-boot/reference/data/nosql#data.nosql.elasticsearch.connecting-using-rest.reactiveclient) 和 [`ReactiveElasticsearchTemplate`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/client/elc/ReactiveElasticsearchTemplate.html) 作为 bean。
它们是其他 REST 客户端的响应式等效物。

### Spring Data Elasticseach仓库 {#data.nosql.elasticsearch.repositories}

Spring Data包含的仓库也支持Elasticsearch，正如前面讨论的JPA仓库，基于方法名自动创建查询是基本的原则。

实际上，不管是Spring Data JPA还是Spring Data Elasticsearch都共享相同的基础设施。所以你可以使用前面的JPA示例，并假设那个`City`现在是一个Elasticsearch [`@Document`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/annotations/Document.html)类而不是JPA [`@Entity`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/Entity.html)，它将以同样的方式工作。

仓库和文档通过扫描发现。
默认情况下，会扫描[自动配置包](/spring/spring-boot/reference/using/auto-configuration#using.auto-configuration.packages)。
你可以分别使用 [`@EnableElasticsearchRepositories`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/repository/config/EnableElasticsearchRepositories.html) 和 [`@EntityScan`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/persistence/autoconfigure/EntityScan.html) 自定义查找仓库和文档的位置。

::: tip 提示
有关 Spring Data Elasticsearch 的完整详细信息，请参阅[参考文档](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0)。
:::

Spring Boot 支持经典和响应式 Elasticsearch 仓库，使用 [`ElasticsearchTemplate`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/client/elc/ElasticsearchTemplate.html) 或 [`ReactiveElasticsearchTemplate`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/client/elc/ReactiveElasticsearchTemplate.html) bean。
如果存在所需的依赖项，这些 bean 很可能由 Spring Boot 自动配置。

如果你希望使用自己的模板来支持 Elasticsearch 仓库，你可以添加自己的 [`ElasticsearchTemplate`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/client/elc/ElasticsearchTemplate.html) 或 [`ElasticsearchOperations`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/core/ElasticsearchOperations.html) [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)，只要它的名称是 `"elasticsearchTemplate"`。
同样适用于 [`ReactiveElasticsearchTemplate`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/client/elc/ReactiveElasticsearchTemplate.html) 和 [`ReactiveElasticsearchOperations`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/core/ReactiveElasticsearchOperations.html)，bean 名称为 `"reactiveElasticsearchTemplate"`。

你可以使用以下属性选择禁用仓库支持：

::: code-group
```properties [Properties]
spring.data.elasticsearch.repositories.enabled=false
```

```yaml [YAML]
    spring:
      data:
        elasticsearch:
          repositories:
            enabled: false
```
:::

## Cassandra {#data.nosql.cassandra}

[Cassandra](https://cassandra.apache.org/)是一个开源，分布式数据库管理系统，设计用于处理跨很多商品服务器的大数据。Spring Boot为Cassandra提供自动配置，[Spring Data Cassandra](https://spring.io/projects/spring-data-cassandra)提供在它之上的抽象，还有收集依赖的`spring-boot-starter-data-cassandra`‘Starter’。

### 连接Cassandra {#data.nosql.cassandra.connecting}

你可以像注入任何其他 Spring Bean 一样注入自动配置的 [`CqlTemplate`](https://docs.spring.io/spring-data/cassandra/reference/2026.0.3/api/java/org/springframework/data/cassandra/core/cql/CqlTemplate.html)、[`CassandraTemplate`](https://docs.spring.io/spring-data/cassandra/reference/2026.0.3/api/java/org/springframework/data/cassandra/core/CassandraTemplate.html) 或 Cassandra `CqlSession` 实例。
`spring.cassandra.*` 属性可用于自定义连接。
通常，你提供 `keyspace-name` 和 `contact-points` 以及本地数据中心名称，如以下示例所示：

::: code-group
```properties [Properties]
spring.cassandra.keyspace-name=mykeyspace
spring.cassandra.contact-points=cassandrahost1:9042,cassandrahost2:9042
spring.cassandra.local-datacenter=datacenter1
```

```yaml [YAML]
spring:
  cassandra:
    keyspace-name: "mykeyspace"
    contact-points: "cassandrahost1:9042,cassandrahost2:9042"
    local-datacenter: "datacenter1"
```
:::

如果所有联系点的端口相同，你可以使用快捷方式并仅指定主机名，如以下示例所示：

::: code-group
```properties [Properties]
spring.cassandra.keyspace-name=mykeyspace
spring.cassandra.contact-points=cassandrahost1,cassandrahost2
spring.cassandra.local-datacenter=datacenter1
```

```yaml [YAML]
spring:
  cassandra:
    keyspace-name: "mykeyspace"
    contact-points: "cassandrahost1,cassandrahost2"
    local-datacenter: "datacenter1"
```
:::

::: tip 提示
这两个示例是相同的，因为端口默认为 `9042`。
如果你需要配置端口，请使用 `spring.cassandra.port`。
:::

可以通过设置属性来配置自动配置的 `CqlSession` 使用 SSL 与服务器通信，如以下示例所示：

::: code-group
```properties [Properties]
spring.cassandra.keyspace-name=mykeyspace
spring.cassandra.contact-points=cassandrahost1,cassandrahost2
spring.cassandra.local-datacenter=datacenter1
spring.cassandra.ssl.enabled=true
```

```yaml [YAML]
spring:
  cassandra:
    keyspace-name: "mykeyspace"
    contact-points: "cassandrahost1,cassandrahost2"
    local-datacenter: "datacenter1"
    ssl:
      enabled: true
```
:::

可以在 [SSL bundle](/spring/spring-boot/reference/features/ssl) 中配置自定义 SSL 信任材料并应用于 `CqlSession`，如以下示例所示：

::: code-group
```properties [Properties]
spring.cassandra.keyspace-name=mykeyspace
spring.cassandra.contact-points=cassandrahost1,cassandrahost2
spring.cassandra.local-datacenter=datacenter1
spring.cassandra.ssl.bundle=example
```

```yaml [YAML]
spring:
  cassandra:
    keyspace-name: "mykeyspace"
    contact-points: "cassandrahost1,cassandrahost2"
    local-datacenter: "datacenter1"
    ssl:
      bundle: "example"
```
:::

::: info NOTE
The Cassandra driver has its own configuration infrastructure that loads an `application.conf` at the root of the classpath.

Spring Boot does not look for such a file by default but can load one using `spring.cassandra.config`.
If a property is both present in `spring.cassandra.*` and the configuration file, the value in `spring.cassandra.*` takes precedence.

For more advanced driver customizations, you can register an arbitrary number of beans that implement [`DriverConfigLoaderBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/cassandra/autoconfigure/DriverConfigLoaderBuilderCustomizer.html).
The `CqlSession` can be customized with a bean of type [`CqlSessionBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/cassandra/autoconfigure/CqlSessionBuilderCustomizer.html).
:::

::: info NOTE
If you use `CqlSessionBuilder` to create multiple `CqlSession` beans, keep in mind the builder is mutable so make sure to inject a fresh copy for each session.
:::

The following code listing shows how to inject a Cassandra bean:

::: code-group
```java [Java]
import org.springframework.data.cassandra.core.CassandraTemplate;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	private final CassandraTemplate template;

	public MyBean(CassandraTemplate template) {
		this.template = template;
	}

	public long someMethod() {
		return this.template.count(User.class);
	}

}
```

```kotlin [Kotlin]
import org.springframework.data.cassandra.core.CassandraTemplate
import org.springframework.stereotype.Component

@Component
class MyBean(private val template: CassandraTemplate) {

	fun someMethod(): Long {
		return template.count(User::class.java)
	}

}
```
:::

如果你添加自己的类型为 [`CassandraTemplate`](https://docs.spring.io/spring-data/cassandra/reference/2026.0.3/api/java/org/springframework/data/cassandra/core/CassandraTemplate.html) 的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)，它会替换默认值。

### Spring Data Cassandra仓库 {#data.nosql.cassandra.repositories}

Spring Data包含的仓库对Cassandra提供基本支持，目前受到的限制比先前讨论的JPA仓库要多，并且需要使用[`@Query`](https://docs.spring.io/spring-data/cassandra/reference/2026.0.3/api/java/org/springframework/data/cassandra/repository/Query.html)注解相应的查找方法。

仓库和实体通过扫描发现。
默认情况下，会扫描[自动配置包](/spring/spring-boot/reference/using/auto-configuration#using.auto-configuration.packages)。
你可以分别使用 [`@EnableCassandraRepositories`](https://docs.spring.io/spring-data/cassandra/reference/2026.0.3/api/java/org/springframework/data/cassandra/repository/config/EnableCassandraRepositories.html) 和 [`@EntityScan`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/persistence/autoconfigure/EntityScan.html) 自定义查找仓库和实体的位置。

::: tip 提示
有关 Spring Data Cassandra 的完整详细信息，请参阅[参考文档](https://docs.spring.io/spring-data/cassandra/reference/2026.0)。
:::

## Couchbase {#data.nosql.couchbase}

[Couchbase](https://www.couchbase.com/) 是一个开源的、分布式的、多模型 NoSQL 面向文档的数据库，针对交互式应用程序进行了优化。
Spring Boot 为 Couchbase 和 [Spring Data Couchbase](https://github.com/spring-projects/spring-data-couchbase) 提供的抽象提供自动配置。
有 `spring-boot-starter-data-couchbase` 和 `spring-boot-starter-data-couchbase-reactive` starters 用于方便地收集依赖项。

### 连接Couchbase {#data.nosql.couchbase.connecting}

你可以通过添加 Couchbase SDK 和一些配置来获取 [`Cluster`](https://javadoc.io/doc/com.couchbase.client/java-client/3.11.4/com/couchbase/client/java/Cluster.html)。
`spring.couchbase.*` 属性可用于自定义连接。
通常，你提供[连接字符串](https://docs.couchbase.com/dotnet-sdk/current/howtos/managing-connections.html)和认证凭据。使用用户名和密码的基本认证可以如以下示例所示进行配置：

::: code-group
```properties [Properties]
spring.couchbase.connection-string=couchbase://192.168.1.123
spring.couchbase.username=user
spring.couchbase.password=secret
```

```yaml [YAML]
spring:
  couchbase:
    connection-string: "couchbase://192.168.1.123"
    username: "user"
    password: "secret"
```
:::

[客户端证书](https://docs.couchbase.com/server/current/manage/manage-security/configure-client-certificates.html)可以用于认证，而不是用户名和密码。
包含客户端证书的 Java KeyStore 的位置和密码可以如以下示例所示进行配置：

::: code-group
```properties [Properties]
spring.couchbase.connection-string=couchbase://192.168.1.123
spring.couchbase.env.ssl.enabled=true
spring.couchbase.authentication.jks.location=classpath:client.p12
spring.couchbase.authentication.jks.password=secret
```

```yaml [YAML]
spring:
  couchbase:
    connection-string: "couchbase://192.168.1.123"
    env:
      ssl:
        enabled: true
    authentication:
      jks:
        location: "classpath:client.p12"
        password: "secret"
```
:::

PEM 编码的证书和私钥可以如以下示例所示进行配置：

::: code-group
```properties [Properties]
spring.couchbase.connection-string=couchbase://192.168.1.123
spring.couchbase.env.ssl.enabled=true
spring.couchbase.authentication.pem.certificates=classpath:client.crt
spring.couchbase.authentication.pem.private-key=classpath:client.key
```

```yaml [YAML]
spring:
  couchbase:
    connection-string: "couchbase://192.168.1.123"
    env:
      ssl:
        enabled: true
    authentication:
      pem:
        certificates: "classpath:client.crt"
        private-key: "classpath:client.key"
```
:::

也可以自定义一些 [`ClusterEnvironment`](https://javadoc.io/doc/com.couchbase.client/java-client/3.11.4/com/couchbase/client/java/env/ClusterEnvironment.html) 设置。
例如，以下配置更改打开新 [`Bucket`](https://javadoc.io/doc/com.couchbase.client/java-client/3.11.4/com/couchbase/client/java/Bucket.html) 的超时，并通过引用配置的 [SSL bundle](/spring/spring-boot/reference/features/ssl) 启用 SSL 支持：

::: code-group
```properties [Properties]
spring.couchbase.env.timeouts.connect=3s
spring.couchbase.env.ssl.bundle=example
```

```yaml [YAML]
spring:
  couchbase:
    env:
      timeouts:
        connect: "3s"
      ssl:
        bundle: "example"
```
:::

::: tip 提示
查看 `spring.couchbase.env.*` 属性了解更多详细信息。
要获取更多控制，可以使用一个或多个 [`ClusterEnvironmentBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/couchbase/autoconfigure/ClusterEnvironmentBuilderCustomizer.html) bean。
:::

### Spring Data Couchbase仓库 {#data.nosql.couchbase.repositories}

Spring Data 包含对 Couchbase 的仓库支持。

仓库和文档通过扫描发现。
默认情况下，会扫描[自动配置包](/spring/spring-boot/reference/using/auto-configuration#using.auto-configuration.packages)。
你可以分别使用 [`@EnableCouchbaseRepositories`](https://docs.spring.io/spring-data/couchbase/reference/2026.0.3/api/java/org/springframework/data/couchbase/repository/config/EnableCouchbaseRepositories.html) 和 [`@EntityScan`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/persistence/autoconfigure/EntityScan.html) 自定义查找仓库和文档的位置。

有关 Spring Data Couchbase 的完整详细信息，请参阅[参考文档](https://docs.spring.io/spring-data/couchbase/reference/2026.0)。

你可以像注入任何其他 Spring Bean 一样注入自动配置的 [`CouchbaseTemplate`](https://docs.spring.io/spring-data/couchbase/reference/2026.0.3/api/java/org/springframework/data/couchbase/core/CouchbaseTemplate.html) 实例，前提是 [`CouchbaseClientFactory`](https://docs.spring.io/spring-data/couchbase/reference/2026.0.3/api/java/org/springframework/data/couchbase/CouchbaseClientFactory.html) bean 可用。
这发生在如上所述 [`Cluster`](https://javadoc.io/doc/com.couchbase.client/java-client/3.11.4/com/couchbase/client/java/Cluster.html) 可用且已指定 bucket 名称时：

::: code-group
```properties [Properties]
spring.data.couchbase.bucket-name=my-bucket
```

```yaml [YAML]
spring:
  data:
    couchbase:
      bucket-name: "my-bucket"
```
:::

以下示例展示了如何注入 [`CouchbaseTemplate`](https://docs.spring.io/spring-data/couchbase/reference/2026.0.3/api/java/org/springframework/data/couchbase/core/CouchbaseTemplate.html) bean：

::: code-group
```java [Java]
import org.springframework.data.couchbase.core.CouchbaseTemplate;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	private final CouchbaseTemplate template;

	public MyBean(CouchbaseTemplate template) {
		this.template = template;
	}

	public String someMethod() {
		return this.template.getBucketName();
	}

}
```

```kotlin [Kotlin]
import org.springframework.data.couchbase.core.CouchbaseTemplate
import org.springframework.stereotype.Component

@Component
class MyBean(private val template: CouchbaseTemplate) {

	fun someMethod(): String {
		return template.bucketName
	}

}
```
:::

你可以在自己的配置中定义一些 bean 来覆盖自动配置提供的 bean：

- 名称为 `couchbaseMappingContext` 的 [`CouchbaseMappingContext`](https://docs.spring.io/spring-data/couchbase/reference/2026.0.3/api/java/org/springframework/data/couchbase/core/mapping/CouchbaseMappingContext.html) [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)。
- 名称为 `couchbaseCustomConversions` 的 [`CustomConversions`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/convert/CustomConversions.html) [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)。
- 名称为 `couchbaseTemplate` 的 [`CouchbaseTemplate`](https://docs.spring.io/spring-data/couchbase/reference/2026.0.3/api/java/org/springframework/data/couchbase/core/CouchbaseTemplate.html) [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)。

为了避免在你自己的配置中硬编码这些名称，你可以重用 Spring Data Couchbase 提供的 [`BeanNames`](https://docs.spring.io/spring-data/couchbase/reference/2026.0.3/api/java/org/springframework/data/couchbase/config/BeanNames.html)。
例如，你可以自定义要使用的转换器，如下所示：

::: code-group
```java [Java]
import org.assertj.core.util.Arrays;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.couchbase.config.BeanNames;
import org.springframework.data.couchbase.core.convert.CouchbaseCustomConversions;

@Configuration(proxyBeanMethods = false)
public class MyCouchbaseConfiguration {

	@Bean(BeanNames.COUCHBASE_CUSTOM_CONVERSIONS)
	public CouchbaseCustomConversions myCustomConversions() {
		return new CouchbaseCustomConversions(Arrays.asList(new MyConverter()));
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.util.Arrays
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.data.couchbase.config.BeanNames
import org.springframework.data.couchbase.core.convert.CouchbaseCustomConversions

@Configuration(proxyBeanMethods = false)
class MyCouchbaseConfiguration {

	@Bean(BeanNames.COUCHBASE_CUSTOM_CONVERSIONS)
	fun myCustomConversions(): CouchbaseCustomConversions {
		return CouchbaseCustomConversions(Arrays.asList(MyConverter()))
	}

}
```
:::

## LDAP {#data.nosql.ldap}

[LDAP](https://en.wikipedia.org/wiki/Lightweight_Directory_Access_Protocol)（轻量级目录访问协议）是一种开放的、供应商中立的、行业标准的应用程序协议，用于通过 IP 网络访问和维护分布式目录信息服务。
Spring Boot 为任何兼容的 LDAP 服务器提供自动配置，以及对来自 [UnboundID](https://ldap.com/unboundid-ldap-sdk-for-java/) 的嵌入式内存 LDAP 服务器的支持。

LDAP 抽象由 [Spring Data LDAP](https://github.com/spring-projects/spring-data-ldap) 提供。
有一个 `spring-boot-starter-data-ldap` starter 用于方便地收集依赖项。

### 连接 LDAP 服务器 {#data.nosql.ldap.connecting}

要连接到 LDAP 服务器，请确保声明对 `spring-boot-starter-data-ldap` starter 或 `spring-ldap-core` 的依赖，然后在 application.properties 中声明服务器的 URL，如以下示例所示：

::: code-group
```properties [Properties]
spring.ldap.urls=ldap://myserver:1235
spring.ldap.username=admin
spring.ldap.password=secret
```

```yaml [YAML]
spring:
  ldap:
    urls: "ldap://myserver:1235"
    username: "admin"
    password: "secret"
```
:::

如果你需要自定义连接设置，可以使用 `spring.ldap.base` 和 `spring.ldap.base-environment` 属性。

[`LdapContextSource`](https://docs.spring.io/spring-ldap/docs/4.1.x/api/org/springframework/ldap/core/support/LdapContextSource.html) 是根据这些设置自动配置的。
如果 [`DirContextAuthenticationStrategy`](https://docs.spring.io/spring-ldap/docs/4.1.x/api/org/springframework/ldap/core/support/DirContextAuthenticationStrategy.html) bean 可用，它会关联到自动配置的 [`LdapContextSource`](https://docs.spring.io/spring-ldap/docs/4.1.x/api/org/springframework/ldap/core/support/LdapContextSource.html)。
如果你需要自定义它，例如使用 [`PooledContextSource`](https://docs.spring.io/spring-ldap/docs/4.1.x/api/org/springframework/ldap/pool2/factory/PooledContextSource.html)，你仍然可以注入自动配置的 [`LdapContextSource`](https://docs.spring.io/spring-ldap/docs/4.1.x/api/org/springframework/ldap/core/support/LdapContextSource.html)。
确保将你自定义的 [`ContextSource`](https://docs.spring.io/spring-ldap/docs/4.1.x/api/org/springframework/ldap/core/ContextSource.html) 标记为 [`@Primary`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Primary.html)，以便自动配置的 [`LdapTemplate`](https://docs.spring.io/spring-ldap/docs/4.1.x/api/org/springframework/ldap/core/LdapTemplate.html) 使用它。

### Spring Data LDAP 仓库 {#data.nosql.ldap.repositories}

Spring Data 包含对 LDAP 的仓库支持。

仓库和文档通过扫描发现。
默认情况下，会扫描[自动配置包](/spring/spring-boot/reference/using/auto-configuration#using.auto-configuration.packages)。
你可以分别使用 [`@EnableLdapRepositories`](https://docs.spring.io/spring-data/ldap/reference/2026.0.3/api/java/org/springframework/data/ldap/repository/config/EnableLdapRepositories.html) 和 [`@EntityScan`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/persistence/autoconfigure/EntityScan.html) 自定义查找仓库和文档的位置。

::: tip 提示
有关 Spring Data LDAP 的完整详细信息，请参阅[参考文档](https://docs.spring.io/spring-data/ldap/reference/2026.0)。
:::

你还可以像注入任何其他 Spring Bean 一样注入自动配置的 [`LdapTemplate`](https://docs.spring.io/spring-ldap/docs/4.1.x/api/org/springframework/ldap/core/LdapTemplate.html) 实例，如以下示例所示：

::: code-group
```java [Java]
import java.util.List;

import org.springframework.ldap.core.LdapTemplate;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	private final LdapTemplate template;

	public MyBean(LdapTemplate template) {
		this.template = template;
	}

	public List<User> someMethod() {
		return this.template.findAll(User.class);
	}

}
```

```kotlin [Kotlin]
import org.springframework.ldap.core.LdapTemplate
import org.springframework.stereotype.Component

@Component
class MyBean(private val template: LdapTemplate) {

	fun someMethod(): List<User> {
		return template.findAll(User::class.java)
	}

}
```
:::

### 嵌入式内存 LDAP 服务器 {#data.nosql.ldap.embedded}

出于测试目的，Spring Boot 支持来自 [UnboundID](https://ldap.com/unboundid-ldap-sdk-for-java/) 的内存 LDAP 服务器的自动配置。
要配置服务器，请添加对 `com.unboundid:unboundid-ldapsdk` 的依赖并声明 `spring.ldap.embedded.base-dn` 属性，如下所示：

::: code-group
```properties [Properties]
spring.ldap.embedded.base-dn=dc=spring,dc=io
```

```yaml [YAML]
spring:
  ldap:
    embedded:
      base-dn: "dc=spring,dc=io"
```
:::

:::: info 注意
可以定义多个 base-dn 值，但是由于可分辨名称通常包含逗号，因此必须使用正确的表示法定义它们。

在 yaml 文件中，你可以使用 yaml 列表表示法。在 properties 文件中，你必须将索引作为属性名称的一部分：

::: code-group
```properties [Properties]
spring.ldap.embedded.base-dn[0]=dc=spring,dc=io
spring.ldap.embedded.base-dn[1]=dc=vmware,dc=com
```

```yaml [YAML]
spring.ldap.embedded.base-dn:
- "dc=spring,dc=io"
- "dc=vmware,dc=com"
```
:::
::::

默认情况下，服务器在随机端口上启动并触发常规 LDAP 支持。
不需要指定 `spring.ldap.urls` 属性。

如果类路径上有 `schema.ldif` 文件，它将用于初始化服务器。
如果你想从不同的资源加载初始化脚本，也可以使用 `spring.ldap.embedded.ldif` 属性。

默认情况下，使用标准架构验证 `LDIF` 文件。
你可以通过设置 `spring.ldap.embedded.validation.enabled` 属性完全关闭验证。
如果你有自定义属性，可以使用 `spring.ldap.embedded.validation.schema` 来定义你的自定义属性类型或对象类。

#### SSL {#data.nosql.ldap.embedded.ssl}

内存 LDAP 服务器支持 SSL（LDAPS）。
要启用 SSL，请通过设置 `spring.ldap.embedded.ssl.bundle` 属性来配置要使用的 [SSL bundle](/spring/spring-boot/reference/features/ssl)，如以下示例所示：

::: code-group
```properties [Properties]
spring.ldap.embedded.ssl.bundle=example
```

```yaml [YAML]
spring:
  ldap:
    embedded:
      ssl:
        bundle: "example"
```
:::
