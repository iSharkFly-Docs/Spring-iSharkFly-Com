# Hazelcast {#io.hazelcast}

如果 [Hazelcast](https://hazelcast.com/) 在类路径上并且找到合适的配置，Spring Boot 会自动配置一个 [`HazelcastInstance`](https://docs.hazelcast.org/docs/5.5.0/javadoc/com/hazelcast/core/HazelcastInstance.html)，您可以在应用程序中注入它。

Spring Boot 首先尝试通过检查以下配置选项来创建客户端：

- 存在 [`ClientConfig`](https://docs.hazelcast.org/docs/5.5.0/javadoc/com/hazelcast/client/config/ClientConfig.html) Bean。
- 由 `spring.hazelcast.config` 属性定义的配置文件。
- 存在 `hazelcast.client.config` 系统属性。
- 工作目录或类路径根目录中的 `hazelcast-client.xml`。
- 工作目录或类路径根目录中的 `hazelcast-client.yaml`（或 `hazelcast-client.yml`）。

如果无法创建客户端，Spring Boot 会尝试配置嵌入式服务器。
如果您定义了 [`Config`](https://docs.hazelcast.org/docs/5.5.0/javadoc/com/hazelcast/config/Config.html) Bean，Spring Boot 将直接使用它。
如果您的配置定义了实例名称，Spring Boot 会尝试查找现有实例而不是创建新实例。

您还可以通过配置指定要使用的 Hazelcast 配置文件，如下例所示：

::: code-group
```properties [Properties]
spring.hazelcast.config=classpath:config/my-hazelcast.xml
```

```yaml [YAML]
spring:
  hazelcast:
    config: "classpath:config/my-hazelcast.xml"
```
:::

否则，Spring Boot 会尝试从默认位置查找 Hazelcast 配置：工作目录或类路径根目录中的 `hazelcast.xml`，或相同位置的 YAML 对应文件。
我们还会检查是否设置了 `hazelcast.config` 系统属性。
更多详情请参阅 [Hazelcast 文档](https://docs.hazelcast.org/docs/latest/manual/html-single/)。

::: tip 提示
默认情况下，支持 Hazelcast 组件上的 [`@SpringAware`](https://docs.hazelcast.org/docs/5.5.0/javadoc/com/hazelcast/spring/context/SpringAware.html)。
可以通过声明一个 [`@Order`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/annotation/Order.html) 大于零的 [`HazelcastConfigCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/hazelcast/autoconfigure/HazelcastConfigCustomizer.html) Bean 来覆盖 [`ManagedContext`](https://docs.hazelcast.org/docs/5.5.0/javadoc/com/hazelcast/core/ManagedContext.html)。
:::

::: info NOTE
Spring Boot为Hazelcast提供了缓存支持，如果开启缓存的话，[`HazelcastInstance`](https://docs.hazelcast.org/docs/5.5.0/javadoc/com/hazelcast/core/HazelcastInstance.html)实例将自动包装进一个[`CacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/CacheManager.html)实现中。
:::
