# 使用@SpringBootApplication注解 {#using.using-the-springbootapplication-annotation}

许多 Spring Boot 开发者喜欢让他们的应用程序使用自动配置、组件扫描，并能够在"应用程序类"上定义额外的配置。
一个 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) 注解可用于启用这三个功能，即：

- [`@EnableAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/EnableAutoConfiguration.html)：启用 [Spring Boot 的自动配置机制](/spring/spring-boot/reference/using/auto-configuration)
- [`@ComponentScan`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/ComponentScan.html)：在应用程序所在的包上启用 [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) 扫描（参见[最佳实践](/spring/spring-boot/reference/using/structuring-your-code)）
- [`@SpringBootConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringBootConfiguration.html)：允许在上下文中注册额外的 beans 或导入其他配置类。
  这是 Spring 标准 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 的替代方案，有助于在集成测试中进行[配置检测](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.detecting-configuration)。

::: code-group
```java [Java]
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

// Same as @SpringBootConfiguration @EnableAutoConfiguration @ComponentScan
@SpringBootApplication
public class MyApplication {

	public static void main(String[] args) {
		SpringApplication.run(MyApplication.class, args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

// Same as @SpringBootConfiguration @EnableAutoConfiguration @ComponentScan
@SpringBootApplication
class MyApplication

fun main(args: Array<String>) {
	runApplication<MyApplication>(*args)
}
```
:::

::: info NOTE
[`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html)注解也提供了用于自定义[`@EnableAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/EnableAutoConfiguration.html)和[`@ComponentScan`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/ComponentScan.html)属性的别名（aliases）。
:::

:::: info 注意
这些功能都不是强制性的，你可以选择用它启用的任何功能来替换这个单一注解。
例如，你可能不想在应用程序中使用组件扫描或配置属性扫描：

::: code-group
```java [Java]
import org.springframework.boot.SpringApplication;
import org.springframework.boot.SpringBootConfiguration;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.context.annotation.Import;

@SpringBootConfiguration(proxyBeanMethods = false)
@EnableAutoConfiguration
@Import({ SomeConfiguration.class, AnotherConfiguration.class })
public class MyApplication {

	public static void main(String[] args) {
		SpringApplication.run(MyApplication.class, args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.SpringBootConfiguration
import org.springframework.boot.autoconfigure.EnableAutoConfiguration
import org.springframework.boot.docs.using.structuringyourcode.locatingthemainclass.MyApplication
import org.springframework.boot.runApplication
import org.springframework.context.annotation.Import

@SpringBootConfiguration(proxyBeanMethods = false)
@EnableAutoConfiguration
@Import(SomeConfiguration::class, AnotherConfiguration::class)
class MyApplication

fun main(args: Array<String>) {
	runApplication<MyApplication>(*args)
}
```
:::

在这个例子中，`MyApplication` 与任何其他 Spring Boot 应用程序一样，只是带有 [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) 注解的类和带有 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 注解的类不会被自动检测，用户定义的 beans 是显式导入的（参见 [`@Import`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Import.html)）。
::::
