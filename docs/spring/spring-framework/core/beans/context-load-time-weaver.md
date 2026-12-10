# Registering a `LoadTimeWeaver` {#context-load-time-weaver}

The `LoadTimeWeaver` is used by Spring to dynamically transform classes as they are
loaded into the Java virtual machine (JVM).

To enable load-time weaving, you can add the `@EnableLoadTimeWeaving` to one of your
`@Configuration` classes, as the following example shows:

::: code-group
```java [Java]
@Configuration
@EnableLoadTimeWeaving
public class AppConfig {
}
```

```kotlin [Kotlin]
@Configuration
@EnableLoadTimeWeaving
class AppConfig
```
:::

Alternatively, for XML configuration, you can use the `context:load-time-weaver` element:

```xml
<beans>
	<context:load-time-weaver/>
</beans>
```

Once configured for the `ApplicationContext`, any bean within that `ApplicationContext`
may implement `LoadTimeWeaverAware`, thereby receiving a reference to the load-time
weaver instance. This is particularly useful in combination with
[Spring’s JPA support](/spring/spring-framework/data-access/orm/jpa) where load-time weaving may be
necessary for JPA class transformation.
Consult the
[`LocalContainerEntityManagerFactoryBean`](https://docs.spring.io/spring-framework/docs/7.0.11/javadoc-api/org/springframework/orm/jpa/LocalContainerEntityManagerFactoryBean.html)
javadoc for more detail. For more on AspectJ load-time weaving, see
[Load-time Weaving with AspectJ in the Spring Framework](/spring/spring-framework/core/aop/using-aspectj#aop-aj-ltw).
