# 组织你的代码 {#using.structuring-your-code}

Spring Boot不要求使用任何特殊的代码结构，不过，遵循以下的一些最佳实践还是挺有帮助的。

::: tip 提示
如果您想要强制执行基于领域的结构，请查看 [Spring Modulith](https://spring.io/projects/spring-modulith#overview)。
:::

## 使用"default"包 {#using.structuring-your-code.using-the-default-package}

当一个类没有包含 `package` 声明时，它被认为是在”默认包”中。
通常不建议使用”默认包”，应该避免使用。
对于使用 [`@ComponentScan`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/ComponentScan.html)、[`@ConfigurationPropertiesScan`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationPropertiesScan.html)、[`@EntityScan`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/persistence/autoconfigure/EntityScan.html) 或 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) 注解的 Spring Boot 应用程序，这可能会导致特定问题，因为每个 jar 中的每个类都会被读取。

::: tip TIP
我们建议你遵循Java推荐的包命名规范，使用一个反转的域名（例如`com.example.project`）。
:::

## 放置应用的main类 {#using.structuring-your-code.locating-the-main-class}

我们通常建议将主应用程序类放在其他类之上的根包中。
[`@SpringBootApplication` 注解](/spring/spring-boot/reference/using/using-the-springbootapplication-annotation)通常放在主类上，它隐式地为某些项目定义了一个基础”搜索包”。
例如，如果您正在编写一个 JPA 应用程序，带有 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) 注解的类所在的包将用于搜索 [`@Entity`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/Entity.html) 项目。
使用根包还允许组件扫描仅应用于您的项目。

::: tip 提示
如果您不想使用 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html)，它导入的 [`@EnableAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/EnableAutoConfiguration.html) 和 [`@ComponentScan`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/ComponentScan.html) 注解定义了相同的行为，因此您也可以使用这些注解来代替。
:::

以下是一个典型的目录结构：

```
com
 +- example
     +- myapplication
         +- MyApplication.java
         |
         +- customer
         |   +- Customer.java
         |   +- CustomerController.java
         |   +- CustomerService.java
         |   +- CustomerRepository.java
         |
         +- order
             +- Order.java
             +- OrderController.java
             +- OrderService.java
             +- OrderRepository.java
```

`MyApplication.java` 文件将声明 `main` 方法，以及基本的 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html)，如下所示：

::: code-group
```java [Java]
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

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

@SpringBootApplication
class MyApplication

fun main(args: Array<String>) {
	runApplication<MyApplication>(*args)
}
```
:::
