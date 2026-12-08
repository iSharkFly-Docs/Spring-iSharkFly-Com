# NoSQL {#howto.nosql}

Spring Boot 提供了许多支持 NoSQL 技术的 starter。
本节回答在 Spring Boot 中使用 NoSQL 时出现的问题。

## 使用 Jedis 代替 Lettuce {#howto.nosql.jedis-instead-of-lettuce}

默认情况下，Spring Boot starter（`spring-boot-starter-data-redis`）使用 [Lettuce](https://github.com/redis/lettuce/)。
你需要排除该依赖并改为包含 [Jedis](https://github.com/redis/jedis/)。
Spring Boot 管理这两个依赖，允许你切换到 Jedis 而无需指定版本。

以下示例展示了如何在 Maven 中完成此操作：

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-data-redis</artifactId>
	<exclusions>
		<exclusion>
			<groupId>io.lettuce</groupId>
			<artifactId>lettuce-core</artifactId>
		</exclusion>
	</exclusions>
</dependency>
<dependency>
	<groupId>redis.clients</groupId>
	<artifactId>jedis</artifactId>
</dependency>
```

以下示例展示了如何在 Gradle 中完成此操作：

```gradle
dependencies {
	implementation('org.springframework.boot:spring-boot-starter-data-redis') {
	    exclude group: 'io.lettuce', module: 'lettuce-core'
	}
	implementation 'redis.clients:jedis'
	// ...
}
```
