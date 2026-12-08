# 自动配置 {#using.auto-configuration}

Spring Boot自动配置（auto-configuration）尝试根据添加的jar依赖自动配置你的Spring应用。例如，如果classpath下存在`HSQLDB`，并且你没有手动配置任何数据库连接的beans，那么Spring Boot将自动配置一个内存型（in-memory）数据库。

实现自动配置有两种可选方式，分别是将[`@EnableAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/EnableAutoConfiguration.html)或[`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html)注解到[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)类上。

::: tip 提示
你应该只添加一个 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) 或 [`@EnableAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/EnableAutoConfiguration.html) 注解。
我们通常建议你只将其中一个添加到主 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类上。
:::

## 逐步替换自动配置 {#using.auto-configuration.replacing}

自动配置（Auto-configuration）是非侵入性的，任何时候你都可以定义自己的配置类来替换自动配置的特定部分。例如，如果你添加自己的[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) bean，默认的内嵌数据库支持将不被考虑。

如果需要查看当前应用启动了哪些自动配置项，你可以在运行应用时打开`--debug`开关，这将为核心日志开启debug日志级别，并将自动配置相关的日志输出到控制台。

## 禁用特定的自动配置 {#using.auto-configuration.disabling-specific}

如果发现某些你不需要的特定自动配置类正在被应用，你可以使用 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) 的 exclude 属性来禁用它们，如下例所示：

::: code-group
```java [Java]
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration;

@SpringBootApplication(exclude = { DataSourceAutoConfiguration.class })
public class MyApplication {

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration

@SpringBootApplication(exclude = [DataSourceAutoConfiguration::class])
class MyApplication
```
:::

如果该类不在 classpath 上，你可以使用注解的 `excludeName` 属性并指定全限定名来代替。
如果你更喜欢使用 [`@EnableAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/EnableAutoConfiguration.html) 而不是 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html)，`exclude` 和 `excludeName` 同样可用。
最后，你也可以使用 `spring.autoconfigure.exclude` 属性来控制要排除的自动配置类列表。

::: tip 提示
你可以在注解级别和使用属性两种方式定义排除项。
:::

::: info 注意
尽管自动配置类是 `public` 的，但该类唯一被视为公共 API 的方面是可用于禁用自动配置的类名。
这些类的实际内容，如嵌套配置类或 bean 方法仅供内部使用，我们不建议直接使用它们。
:::

## 自动配置 {#using.auto-configuration.packages}

自动配置包是各种自动配置功能在扫描实体和 Spring Data 仓库等内容时默认查找的包。
[`@EnableAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/EnableAutoConfiguration.html) 注解（直接使用或通过 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) 中的存在）决定了默认的自动配置包。
可以使用 [`@AutoConfigurationPackage`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/AutoConfigurationPackage.html) 注解配置其他包。
