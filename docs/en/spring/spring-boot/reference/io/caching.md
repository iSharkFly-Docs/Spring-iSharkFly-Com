# 缓存 {#io.caching}

Spring Framework 提供了透明地向应用程序添加缓存的支持。
其核心是将缓存应用于方法，从而根据缓存中可用的信息减少执行次数。
缓存逻辑透明地应用，不会对调用者产生任何干扰。
有关更多详情，请查看 Spring Framework 参考文档的[相关部分](https://docs.spring.io/spring-framework/reference/7.0/integration/cache.html)。

只要使用 [`@EnableCaching`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/annotation/EnableCaching.html) 注解启用缓存支持，Spring Boot 就会自动配置缓存基础设施。

::: tip 提示
避免将 [`@EnableCaching`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/annotation/EnableCaching.html) 添加到 main 方法的应用程序类。
这样做会使缓存成为强制功能，包括[运行测试套件时](/spring/spring-boot/reference/io/caching#io.caching.testing)。
:::

要为服务的操作添加缓存，请向其方法添加相关注解，如以下示例所示：

::: code-group
```java [Java]
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Component;

@Component
public class MyMathService {

	@Cacheable("piDecimals")
	public int computePiDecimal(int precision) {
		/**/ return 0;
	}

}
```

```kotlin [Kotlin]
import org.springframework.cache.annotation.Cacheable
import org.springframework.stereotype.Component

@Suppress("UNUSED_PARAMETER")
@Component
class MyMathService {

	@Cacheable("piDecimals")
	fun computePiDecimal(precision: Int): Int {
		/**/ return 0
	}

}
```
:::

此示例演示了在可能代价高昂的操作上使用缓存。
在调用 `computePiDecimal` 之前，抽象层会在 `piDecimals` 缓存中查找与 `precision` 参数匹配的条目。
如果找到条目，缓存中的内容会立即返回给调用者，并且不会调用该方法。
否则，调用该方法，并在返回值之前更新缓存。

::: danger 注意
你也可以透明地使用标准 JSR-107（JCache）注解（如 [`@CacheResult`](https://javadoc.io/doc/javax.cache/cache-api/1.1.1/javax/cache/annotation/CacheResult.html)）。
但是，我们强烈建议你不要混合使用 Spring Cache 和 JCache 注解。
:::

如果你没有添加任何特定的缓存库，Spring Boot 会自动配置一个使用内存中并发映射的[简单提供者](/spring/spring-boot/reference/io/caching#io.caching.provider.simple)。
当需要缓存时（如前面示例中的 `piDecimals`），此提供者会为你创建它。
简单提供者不太推荐用于生产环境，但它非常适合入门并确保你理解这些功能。
当你决定使用哪个缓存提供者后，请务必阅读其文档以了解如何配置应用程序使用的缓存。
几乎所有提供者都要求你显式配置应用程序中使用的每个缓存。
有些提供了一种方法来自定义由 `spring.cache.cache-names` 属性定义的默认缓存。

::: tip 提示
也可以透明地从缓存中[更新](https://docs.spring.io/spring-framework/reference/7.0/integration/cache/annotations.html#cache-annotations-put)或[驱逐](https://docs.spring.io/spring-framework/reference/7.0/integration/cache/annotations.html#cache-annotations-evict)数据。
:::

## 支持的缓存提供商 {#io.caching.provider}

缓存抽象不提供实际存储，而是依赖于由 [`Cache`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/Cache.html) 和 [`CacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/CacheManager.html) 接口具体化的抽象。

如果你还没有定义一个[`CacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/CacheManager.html)类型的bean，或一个名为`cacheResolver`的[`CacheResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/interceptor/CacheResolver.html)（查看[`CachingConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/annotation/CachingConfigurer.html)），Spring Boot将尝试以下提供商（按这个顺序\)：

1. [Generic](/spring/spring-boot/reference/io/caching#io.caching.provider.generic)
2. [JCache (JSR-107)](/spring/spring-boot/reference/io/caching#io.caching.provider.jcache) (EhCache 3, Hazelcast, Infinispan, and others)
3. [Hazelcast](/spring/spring-boot/reference/io/caching#io.caching.provider.hazelcast)
4. [Infinispan](/spring/spring-boot/reference/io/caching#io.caching.provider.infinispan)
5. [Couchbase](/spring/spring-boot/reference/io/caching#io.caching.provider.couchbase)
6. [Redis](/spring/spring-boot/reference/io/caching#io.caching.provider.redis)
7. [Caffeine](/spring/spring-boot/reference/io/caching#io.caching.provider.caffeine)
8. [Cache2k](/spring/spring-boot/reference/io/caching#io.caching.provider.cache2k)
9. [Simple](/spring/spring-boot/reference/io/caching#io.caching.provider.simple)

::: tip 提示
如果 [`CacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/CacheManager.html) 是由 Spring Boot 自动配置的，可以通过设置 `spring.cache.type` 属性来*强制*使用特定的缓存提供者。
:::

::: tip 提示
使用 `spring-boot-starter-cache` starter 可以快速添加基本的缓存依赖。
该 starter 引入了 `spring-context-support`。
如果你手动添加依赖，必须包含 `spring-context-support` 才能使用 JCache 或 Caffeine 支持。
:::

如果[`CacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/CacheManager.html)是Spring Boot自动配置的，你可以在它完全初始化前，通过实现[`CacheManagerCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/cache/autoconfigure/CacheManagerCustomizer.html)接口进一步配置，以下设置使用的缓存name：

::: code-group
```java [Java]
import org.springframework.boot.cache.autoconfigure.CacheManagerCustomizer;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyCacheManagerConfiguration {

	@Bean
	public CacheManagerCustomizer<ConcurrentMapCacheManager> cacheManagerCustomizer() {
		return (cacheManager) -> cacheManager.setAllowNullValues(false);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.cache.autoconfigure.CacheManagerCustomizer
import org.springframework.cache.concurrent.ConcurrentMapCacheManager
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyCacheManagerConfiguration {

	@Bean
	fun cacheManagerCustomizer(): CacheManagerCustomizer<ConcurrentMapCacheManager> {
		return CacheManagerCustomizer { cacheManager ->
			cacheManager.isAllowNullValues = false
		}
	}

}
```
:::

::: info NOTE
**注** 在以上示例中，需要配置一个[`ConcurrentMapCacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/concurrent/ConcurrentMapCacheManager.html)，如果没有配置，则自定义器（customizer）将不会被调用。自定义器你添加多少都可以，并可以使用[`@Order`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/annotation/Order.html)或[`Ordered`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/Ordered.html)对它们进行排序。
:::

### Generic {#io.caching.provider.generic}

如果上下文定义了*至少*一个 [`Cache`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/Cache.html) bean，则使用 Generic 缓存。
会创建一个包装该类型所有 bean 的 [`CacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/CacheManager.html)。

### JCache (JSR-107) {#io.caching.provider.jcache}

[JCache](https://jcp.org/en/jsr/detail?id=107) 通过类路径上存在 [`CachingProvider`](https://javadoc.io/doc/javax.cache/cache-api/1.1.1/javax/cache/spi/CachingProvider.html)（即类路径上存在符合 JSR-107 的缓存库）来引导，[`JCacheCacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/jcache/JCacheCacheManager.html) 由 `spring-boot-starter-cache` starter 提供。
有多种符合标准的库可用，Spring Boot 为 Ehcache 3、Hazelcast 和 Infinispan 提供依赖管理。
也可以添加任何其他符合标准的库。

可能会出现存在多个提供者的情况，在这种情况下必须显式指定提供者。
即使 JSR-107 标准没有强制规定定义配置文件位置的标准化方式，Spring Boot 也会尽力适应使用实现细节设置缓存，如以下示例所示：

::: code-group
```properties [Properties]
spring.cache.jcache.provider=com.example.MyCachingProvider
spring.cache.jcache.config=classpath:example.xml
```

```yaml [YAML]
    # Only necessary if more than one provider is present
  spring:
    cache:
      jcache:
        provider: "com.example.MyCachingProvider"
        config: "classpath:example.xml"
```
:::

::: info 注意
当缓存库同时提供原生实现和 JSR-107 支持时，Spring Boot 更喜欢 JSR-107 支持，这样如果你切换到不同的 JSR-107 实现，同样的功能仍然可用。
:::

::: tip 提示
Spring Boot 对 [Hazelcast 有通用支持](/spring/spring-boot/reference/io/hazelcast)。
如果有单个 [`HazelcastInstance`](https://docs.hazelcast.org/docs/5.5.0/javadoc/com/hazelcast/core/HazelcastInstance.html) 可用，它也会自动重用于 [`CacheManager`](https://javadoc.io/doc/javax.cache/cache-api/1.1.1/javax/cache/CacheManager.html)，除非指定了 `spring.cache.jcache.config` 属性。
:::

有两种方式自定义底层 [`CacheManager`](https://javadoc.io/doc/javax.cache/cache-api/1.1.1/javax/cache/CacheManager.html)：

- 可以通过设置 `spring.cache.cache-names` 属性在启动时创建缓存。
  如果定义了自定义 [`Configuration`](https://javadoc.io/doc/javax.cache/cache-api/1.1.1/javax/cache/configuration/Configuration.html) bean，它将用于自定义这些缓存。
- [`CacheManagerCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/cache/autoconfigure/CacheManagerCustomizer.html) bean 会使用 [`CacheManager`](https://javadoc.io/doc/javax.cache/cache-api/1.1.1/javax/cache/CacheManager.html) 的引用被调用以进行完全自定义。

::: tip 提示
如果定义了标准 [`CacheManager`](https://javadoc.io/doc/javax.cache/cache-api/1.1.1/javax/cache/CacheManager.html) bean，它会自动包装在抽象期望的 [`CacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/CacheManager.html) 实现中。
不会对其应用进一步的自定义。
:::

### Hazelcast {#io.caching.provider.hazelcast}

Spring Boot 对 [Hazelcast 有通用支持](/spring/spring-boot/reference/io/hazelcast)。
如果 [`HazelcastInstance`](https://docs.hazelcast.org/docs/5.5.0/javadoc/com/hazelcast/core/HazelcastInstance.html) 已被自动配置且 `com.hazelcast:hazelcast-spring` 在类路径上，它会自动包装在 [`CacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/CacheManager.html) 中。

::: info 注意
Hazelcast 可以用作符合 JCache 的缓存或符合 Spring [`CacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/CacheManager.html) 的缓存。
当将 `spring.cache.type` 设置为 `hazelcast` 时，Spring Boot 将使用基于 [`CacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/CacheManager.html) 的实现。
如果你想使用 Hazelcast 作为符合 JCache 的缓存，请将 `spring.cache.type` 设置为 `jcache`。
如果你有多个符合 JCache 的缓存提供者并想强制使用 Hazelcast，你必须[显式设置 JCache 提供者](/spring/spring-boot/reference/io/caching#io.caching.provider.jcache)。
:::

### Infinispan {#io.caching.provider.infinispan}

Infinispan没有默认的配置文件位置，所以需要显式指定：

::: code-group
```properties [Properties]
spring.cache.infinispan.config=infinispan.xml
```

```yaml [YAML]
spring:
  cache:
    infinispan:
      config: "infinispan.xml"
```
:::

通过设置`spring.cache.cache-names`属性可以让缓存在启动时就被创建，如果定义了[`ConfigurationBuilder`](https://javadoc.io/doc/org.infinispan/infinispan-core/16.1.4/org/infinispan/configuration/cache/ConfigurationBuilder.html) bean，它将用来定义该实例。

有关更多详情，请参阅[文档](https://infinispan.org/docs/stable/titles/spring/spring.html)。

### Couchbase {#io.caching.provider.couchbase}

如果 Spring Data Couchbase 可用且 Couchbase 已[配置](/spring/spring-boot/reference/data/nosql#data.nosql.couchbase)，则会自动配置 [`CouchbaseCacheManager`](https://docs.spring.io/spring-data/couchbase/reference/2026.0.3/api/java/org/springframework/data/couchbase/cache/CouchbaseCacheManager.html)。
可以通过设置 `spring.cache.cache-names` 属性在启动时创建额外的缓存，并可以使用 `spring.cache.couchbase.*` 属性配置缓存默认值。
例如，以下配置创建 `cache1` 和 `cache2` 缓存，条目*过期时间*为 10 分钟：

::: code-group
```properties [Properties]
spring.cache.cache-names=cache1,cache2
spring.cache.couchbase.expiration=10m
```

```yaml [YAML]
spring:
  cache:
    cache-names: "cache1,cache2"
    couchbase:
      expiration: "10m"
```
:::

如果需要更多控制配置，请考虑注册一个 [`CouchbaseCacheManagerBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/cache/autoconfigure/CouchbaseCacheManagerBuilderCustomizer.html) bean。
以下示例展示了一个为 `cache1` 和 `cache2` 配置特定条目过期时间的自定义器：

::: code-group
```java [Java]
import java.time.Duration;

import org.springframework.boot.cache.autoconfigure.CouchbaseCacheManagerBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.couchbase.cache.CouchbaseCacheConfiguration;

@Configuration(proxyBeanMethods = false)
public class MyCouchbaseCacheManagerConfiguration {

	@Bean
	public CouchbaseCacheManagerBuilderCustomizer myCouchbaseCacheManagerBuilderCustomizer() {
		return (builder) -> builder
				.withCacheConfiguration("cache1", CouchbaseCacheConfiguration
						.defaultCacheConfig().entryExpiry(Duration.ofSeconds(10)))
				.withCacheConfiguration("cache2", CouchbaseCacheConfiguration
						.defaultCacheConfig().entryExpiry(Duration.ofMinutes(1)));

	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.cache.autoconfigure.CouchbaseCacheManagerBuilderCustomizer
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.data.couchbase.cache.CouchbaseCacheConfiguration
import java.time.Duration

@Configuration(proxyBeanMethods = false)
class MyCouchbaseCacheManagerConfiguration {

	@Bean
	fun myCouchbaseCacheManagerBuilderCustomizer(): CouchbaseCacheManagerBuilderCustomizer {
		return CouchbaseCacheManagerBuilderCustomizer { builder ->
			builder
				.withCacheConfiguration(
					"cache1", CouchbaseCacheConfiguration
						.defaultCacheConfig().entryExpiry(Duration.ofSeconds(10))
				)
				.withCacheConfiguration(
					"cache2", CouchbaseCacheConfiguration
						.defaultCacheConfig().entryExpiry(Duration.ofMinutes(1))
				)
		}
	}

}
```
:::

### Redis {#io.caching.provider.redis}

如果 [Redis](https://redis.io/) 可用且已配置，则会自动配置 [`RedisCacheManager`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/cache/RedisCacheManager.html)。
可以通过设置 `spring.cache.cache-names` 属性在启动时创建额外的缓存，并可以使用 `spring.cache.redis.*` 属性配置缓存默认值。
例如，以下配置创建 `cache1` 和 `cache2` 缓存，*存活时间*为 10 分钟：

::: code-group
```properties [Properties]
spring.cache.cache-names=cache1,cache2
spring.cache.redis.time-to-live=10m
```

```yaml [YAML]
spring:
  cache:
    cache-names: "cache1,cache2"
    redis:
      time-to-live: "10m"
```
:::

::: info NOTE
默认会添加key前缀以防止两个单独的缓存使用相同的key，否则Redis将存在重复的key，有可能返回不可用的值。如果创建自己的[`RedisCacheManager`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/cache/RedisCacheManager.html)，强烈建议你保留该配置处于启用状态。
:::

::: tip 提示
你可以通过添加自己的 [`RedisCacheConfiguration`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/cache/RedisCacheConfiguration.html) [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 来完全控制默认配置。
如果需要自定义默认序列化策略，这会很有用。
:::

如果需要更多控制配置，请考虑注册一个 [`RedisCacheManagerBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/cache/autoconfigure/RedisCacheManagerBuilderCustomizer.html) bean。
以下示例展示了一个为 `cache1` 和 `cache2` 配置特定存活时间的自定义器：

::: code-group
```java [Java]
import java.time.Duration;

import org.springframework.boot.cache.autoconfigure.RedisCacheManagerBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.cache.RedisCacheConfiguration;

@Configuration(proxyBeanMethods = false)
public class MyRedisCacheManagerConfiguration {

	@Bean
	public RedisCacheManagerBuilderCustomizer myRedisCacheManagerBuilderCustomizer() {
		return (builder) -> builder
				.withCacheConfiguration("cache1", RedisCacheConfiguration
						.defaultCacheConfig().entryTtl(Duration.ofSeconds(10)))
				.withCacheConfiguration("cache2", RedisCacheConfiguration
						.defaultCacheConfig().entryTtl(Duration.ofMinutes(1)));

	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.cache.autoconfigure.RedisCacheManagerBuilderCustomizer
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.data.redis.cache.RedisCacheConfiguration
import java.time.Duration

@Configuration(proxyBeanMethods = false)
class MyRedisCacheManagerConfiguration {

	@Bean
	fun myRedisCacheManagerBuilderCustomizer(): RedisCacheManagerBuilderCustomizer {
		return RedisCacheManagerBuilderCustomizer { builder ->
			builder
				.withCacheConfiguration(
					"cache1", RedisCacheConfiguration
						.defaultCacheConfig().entryTtl(Duration.ofSeconds(10))
				)
				.withCacheConfiguration(
					"cache2", RedisCacheConfiguration
						.defaultCacheConfig().entryTtl(Duration.ofMinutes(1))
				)
		}
	}

}
```
:::

### Caffeine {#io.caching.provider.caffeine}

[Caffeine](https://github.com/ben-manes/caffeine) 是 Guava 缓存的 Java 8 重写版本，取代了对 Guava 的支持。
如果存在 Caffeine，会自动配置 [`CaffeineCacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/caffeine/CaffeineCacheManager.html)（由 `spring-boot-starter-cache` starter 提供）。
可以通过设置 `spring.cache.cache-names` 属性在启动时创建缓存，并可以通过以下方式之一（按指示的顺序）进行自定义：

1. 由 `spring.cache.caffeine.spec` 定义的缓存规范
2. 定义了 [`CaffeineSpec`](https://javadoc.io/doc/com.github.ben-manes.caffeine/caffeine/3.2.4/com/github/benmanes/caffeine/cache/CaffeineSpec.html) bean
3. 定义了 [`Caffeine`](https://javadoc.io/doc/com.github.ben-manes.caffeine/caffeine/3.2.4/com/github/benmanes/caffeine/cache/Caffeine.html) bean

例如，以下配置创建 `cache1` 和 `cache2` 缓存，最大大小为 500，*存活时间*为 10 分钟

::: code-group
```properties [Properties]
spring.cache.cache-names=cache1,cache2
spring.cache.caffeine.spec=maximumSize=500,expireAfterAccess=600s
```

```yaml [YAML]
spring:
  cache:
    cache-names: "cache1,cache2"
    caffeine:
      spec: "maximumSize=500,expireAfterAccess=600s"
```
:::

如果定义了 [`CacheLoader`](https://javadoc.io/doc/com.github.ben-manes.caffeine/caffeine/3.2.4/com/github/benmanes/caffeine/cache/CacheLoader.html) bean，它会自动关联到 [`CaffeineCacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/caffeine/CaffeineCacheManager.html)。
由于 [`CacheLoader`](https://javadoc.io/doc/com.github.ben-manes.caffeine/caffeine/3.2.4/com/github/benmanes/caffeine/cache/CacheLoader.html) 将关联到缓存管理器管理的*所有*缓存，它必须定义为 `CacheLoader<Object, Object>`。
自动配置会忽略任何其他泛型类型。

### Cache2k {#io.caching.provider.cache2k}

[Cache2k](https://cache2k.org/) 是一个内存缓存。
如果存在 Cache2k spring 集成，会自动配置 `SpringCache2kCacheManager`。

可以通过设置 `spring.cache.cache-names` 属性在启动时创建缓存。
可以使用 [`Cache2kBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/cache/autoconfigure/Cache2kBuilderCustomizer.html) bean 自定义缓存默认值。
以下示例展示了一个将缓存容量配置为 200 条目、过期时间为 5 分钟的自定义器：

::: code-group
```java [Java]
import java.util.concurrent.TimeUnit;

import org.springframework.boot.cache.autoconfigure.Cache2kBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyCache2kDefaultsConfiguration {

	@Bean
	public Cache2kBuilderCustomizer myCache2kDefaultsCustomizer() {
		return (builder) -> builder.entryCapacity(200)
				.expireAfterWrite(5, TimeUnit.MINUTES);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.cache.autoconfigure.Cache2kBuilderCustomizer
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import java.util.concurrent.TimeUnit

@Configuration(proxyBeanMethods = false)
class MyCache2kDefaultsConfiguration {

	@Bean
	fun myCache2kDefaultsCustomizer(): Cache2kBuilderCustomizer {
		return Cache2kBuilderCustomizer { builder ->
			builder.entryCapacity(200)
				.expireAfterWrite(5, TimeUnit.MINUTES)
		}
	}
}
```
:::

### Simple {#io.caching.provider.simple}

如果找不到其他提供者，则配置一个使用 [`ConcurrentHashMap`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/ConcurrentHashMap.html) 作为缓存存储的简单实现。
如果应用程序中没有缓存库，这是默认值。
默认情况下，缓存按需创建，但你可以通过设置 `cache-names` 属性限制可用缓存列表。
例如，如果你只想要 `cache1` 和 `cache2` 缓存，请按如下方式设置 `cache-names` 属性：

::: code-group
```properties [Properties]
spring.cache.cache-names=cache1,cache2
```

```yaml [YAML]
spring:
  cache:
    cache-names: "cache1,cache2"
```
:::

如果你这样做且应用程序使用了未列出的缓存，那么它会在需要缓存时在运行时失败，而不是在启动时失败。
这类似于"真实"缓存提供者在你使用未声明缓存时的行为。

### None {#io.caching.provider.none}

如果你需要在某些环境中使用无操作缓存而不是自动配置的缓存管理器，请将缓存类型设置为 `none`，如以下示例所示：

::: code-group
```properties [Properties]
spring.cache.type=none
```

```yaml [YAML]
spring:
  cache:
    type: "none"
```
:::

## 测试 {#io.caching.testing}

在运行测试套件时使用无操作实现通常很有用。
本节列出了一些对测试有用的策略。

当定义了自定义 [`CacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/CacheManager.html) 时，最佳选择是确保缓存配置定义在隔离的 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类中。
这样做可以确保切片测试不需要缓存。
对于启用完整上下文的测试，如 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html)，需要显式配置来覆盖常规配置。

如果缓存是自动配置的，则有更多选项可用。
测试可以使用 [`@AutoConfigureCache`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/cache/test/autoconfigure/AutoConfigureCache.html) 注解来用无操作实现替换自动配置的 [`CacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/CacheManager.html)。

::: code-group
```java [Java]
import org.springframework.boot.cache.test.autoconfigure.AutoConfigureCache;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
@AutoConfigureCache
public class MyIntegrationTests {

	// Tests use a no-op cache manager

}
```

```kotlin [Kotlin]
import org.springframework.boot.cache.test.autoconfigure.AutoConfigureCache
import org.springframework.boot.test.context.SpringBootTest

@SpringBootTest
@AutoConfigureCache
class MyIntegrationTests {

	// Tests use a no-op cache manager

}
```
:::

另一个选项是为自动配置的 [`CacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/CacheManager.html) 强制使用无操作实现：

::: code-group
```properties [Properties]
spring.cache.type=none
```

```yaml [YAML]
spring:
  cache:
    type: "none"
```
:::
