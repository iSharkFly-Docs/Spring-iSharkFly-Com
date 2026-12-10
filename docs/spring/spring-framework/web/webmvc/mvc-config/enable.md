# Enable MVC Configuration {#mvc-config-enable}

[See equivalent in the Reactive stack](/spring/spring-framework/web/webflux/config#webflux-config-enable)

You can use the `@EnableWebMvc` annotation to enable MVC configuration with programmatic configuration, or `<mvc:annotation-driven>` with XML configuration, as the following example shows:

::: code-group
```java [Java]
@Configuration
@EnableWebMvc
public class WebConfiguration {
}
```

```kotlin [Kotlin]
@Configuration
@EnableWebMvc
class WebConfiguration {
}
```

```xml [XML]
<beans xmlns="http://www.springframework.org/schema/beans"
	   xmlns:mvc="http://www.springframework.org/schema/mvc"
	   xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
	   xsi:schemaLocation="
			http://www.springframework.org/schema/beans
			https://www.springframework.org/schema/beans/spring-beans.xsd
			http://www.springframework.org/schema/mvc
			https://www.springframework.org/schema/mvc/spring-mvc.xsd">

	<mvc:annotation-driven/>

</beans>
```
:::

::: warning WARNING
As of 7.0, support for the XML configuration namespace for Spring MVC has been deprecated.
There are no plans yet for removing it completely but XML configuration will not be updated to follow
the Java configuration model.
:::

::: info NOTE
When using Spring Boot, you may want to use `@Configuration` classes of type `WebMvcConfigurer` but without `@EnableWebMvc` to keep Spring Boot MVC customizations. See more details in [the MVC Config API section](/spring/spring-framework/web/webmvc/mvc-config/customize) and in [the dedicated Spring Boot documentation](https://docs.spring.io/spring-boot/reference/web/servlet.html#web.servlet.spring-mvc.auto-configuration).
:::

The preceding example registers a number of Spring MVC
[infrastructure beans](/spring/spring-framework/web/webmvc/mvc-servlet/special-bean-types) and adapts to dependencies
available on the classpath (for example, payload converters for JSON, XML, and others).
