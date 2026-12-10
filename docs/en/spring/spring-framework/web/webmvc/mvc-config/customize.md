# MVC Config API {#mvc-config-customize}

[See equivalent in the Reactive stack](/spring/spring-framework/web/webflux/config#webflux-config-customize)

In Java configuration, you can implement the `WebMvcConfigurer` interface, as the
following example shows:

::: code-group
```java [Java]
@Configuration
public class WebConfiguration implements WebMvcConfigurer {

	// Implement configuration methods...
}
```

```kotlin [Kotlin]
@Configuration
class WebConfiguration : WebMvcConfigurer {

	// Implement configuration methods...
}
```
:::

In XML, you can check attributes and sub-elements of `<mvc:annotation-driven/>`. You can
view the [Spring MVC XML schema](https://schema.spring.io/mvc/spring-mvc.xsd) or use
the code completion feature of your IDE to discover what attributes and
sub-elements are available.
