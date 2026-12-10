# Kotlin 支持 {#features.kotlin}

[Kotlin](https://kotlinlang.org) 是一种面向 JVM（以及其他平台）的静态类型语言，它允许编写简洁优雅的代码，同时提供与现有 Java 库的[互操作性](https://kotlinlang.org/docs/reference/java-interop.html)。

Spring Boot 通过利用 Spring Framework、Spring Data 和 Reactor 等其他 Spring 项目中的支持来提供 Kotlin 支持。
更多信息请参阅 [Spring Framework Kotlin 支持文档](https://docs.spring.io/spring-framework/reference/7.0/languages/kotlin.html)。

开始使用 Spring Boot 和 Kotlin 的最简单方法是遵循[这个综合教程](https://spring.io/guides/tutorials/spring-boot-kotlin/)。
你可以使用 [start.spring.io](https://start.spring.io/#!language=kotlin) 创建新的 Kotlin 项目。
如果你需要支持，可以加入 [Kotlin Slack](https://slack.kotlinlang.org/) 的 #spring 频道，或者在 [Stack Overflow](https://stackoverflow.com/questions/tagged/spring+kotlin) 上使用 `spring` 和 `kotlin` 标签提问。

## 要求 {#features.kotlin.requirements}

Spring Boot 至少需要 Kotlin 2.2.x，并通过依赖管理来管理合适的 Kotlin 版本。
要使用 Kotlin，`org.jetbrains.kotlin:kotlin-stdlib` 和 `org.jetbrains.kotlin:kotlin-reflect` 必须存在于 classpath 中。

Kotlin 2.2.x 引入了[将注解传播到参数、字段和属性的新默认规则](https://kotlinlang.org/docs/whatsnew22.html#new-defaulting-rules-for-use-site-annotation-targets)。为了避免相关警告并使用可能在未来版本中成为 Kotlin 默认行为的内容，建议配置 `-Xannotation-default-target=param-property` 编译器标志。

由于 [Kotlin 类默认是 final 的](https://discuss.kotlinlang.org/t/classes-final-by-default/166)，你可能需要配置 [kotlin-spring](https://kotlinlang.org/docs/reference/compiler-plugins.html#spring-support) 插件，以便自动打开 Spring 注解的类使其可以被代理。

在 Kotlin 中序列化/反序列化 JSON 数据需要 [Jackson 的 Kotlin 模块](https://github.com/FasterXML/jackson-module-kotlin)。
当在 classpath 中找到时，它会自动注册。

::: tip 提示
如果在 [start.spring.io](https://start.spring.io/#!language=kotlin) 上启动 Kotlin 项目，这些依赖和插件会默认提供。
:::

## 空安全 {#features.kotlin.null-safety}

Kotlin 的关键特性之一是[空安全](https://kotlinlang.org/docs/reference/null-safety.html)。
它在编译时处理 `null` 值，而不是将问题推迟到运行时并遇到 [`NullPointerException`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/NullPointerException.html)。
这有助于消除常见的 bug 来源，而无需付出像 [`Optional`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Optional.html) 这样的包装器的代价。
Kotlin 还允许对可空值使用函数式结构，如这篇 [Kotlin 空安全综合指南](https://www.baeldung.com/kotlin-null-safety)中所述。

虽然 Java 不允许在其类型系统中表达空安全，但大多数 Spring 项目通过 [JSpecify](https://jspecify.dev/) 注解提供[空安全](https://docs.spring.io/spring-framework/reference/7.0/core/null-safety.html)。

从 Kotlin 2.1 开始，Kotlin 对来自 `org.jspecify.annotations` 包的可空性注解强制执行严格处理。

## Kotlin API {#features.kotlin.api}

### runApplication {#features.kotlin.api.run-application}

Spring Boot 提供了一种惯用的方式来使用 `runApplication<MyApplication>(*args)` 运行应用程序，如下例所示：

```kotlin
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class MyApplication

fun main(args: Array<String>) {
	runApplication<MyApplication>(*args)
}
```

这是 `SpringApplication.run(MyApplication::class.java, *args)` 的直接替代。
它还允许自定义应用程序，如下例所示：

```kotlin
runApplication<MyApplication>(*args) {
	setBannerMode(OFF)
}
```

### 扩展 {#features.kotlin.api.extensions}

Kotlin [扩展](https://kotlinlang.org/docs/reference/extensions.html)提供了用额外功能扩展现有类的能力。
Spring Boot Kotlin API 利用这些扩展为现有 API 添加新的 Kotlin 特定便利功能。

提供了 [`TestRestTemplate`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/resttestclient/TestRestTemplate.html) 扩展，类似于 Spring Framework 为 [`RestOperations`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestOperations.html) 提供的扩展。
除其他功能外，这些扩展使得可以利用 Kotlin 具体化类型参数。

## 依赖管理 {#features.kotlin.dependency-management}

为了避免在 classpath 上混合不同版本的 Kotlin 依赖，Spring Boot 导入了 Kotlin BOM。

使用 Maven 时，可以通过设置 `kotlin.version` 属性来自定义 Kotlin 版本，并为 `kotlin-maven-plugin` 提供了插件管理。
使用 Gradle 时，Spring Boot 插件会自动将 `kotlin.version` 与 Kotlin 插件的版本对齐。

Spring Boot 还通过导入 Kotlin Coroutines BOM 来管理 Coroutines 依赖的版本。
可以通过设置 `kotlin-coroutines.version` 属性来自定义版本。

::: tip 提示
如果在 [start.spring.io](https://start.spring.io/#!language=kotlin) 上启动一个至少有一个响应式依赖的 Kotlin 项目，`org.jetbrains.kotlinx:kotlinx-coroutines-reactor` 依赖会默认提供。
:::

## @ConfigurationProperties {#features.kotlin.configuration-properties}

[`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 与[构造器绑定](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.constructor-binding)结合使用时，支持具有不可变 `val` 属性的 data class，如下例所示：

```kotlin
@ConfigurationProperties("example.kotlin")
data class KotlinExampleProperties(
		val name: String,
		val description: String,
		val myService: MyService
) {

	data class MyService(
			val apiToken: String,
			val uri: URI
	)
}
```

由于与 Java 互操作性的限制，对值类的支持是有限的。
特别是，依赖值类的默认值不能用于配置属性绑定。
在这种情况下，应该使用 data class 代替。

::: tip 提示
要使用注解处理器[生成你自己的元数据](/spring/spring-boot/specification/configuration-metadata/annotation-processor)，需要用 `spring-boot-configuration-processor` 依赖[配置 `kapt`](https://kotlinlang.org/docs/reference/kapt.html)。
注意，由于 kapt 提供的模型的限制，某些功能（如检测默认值或已弃用的项）不能工作。
:::

## 测试 {#features.kotlin.testing}

虽然可以使用 JUnit 4 来测试 Kotlin 代码，但默认提供 JUnit 6 且推荐使用。
JUnit 6 允许测试类只实例化一次并在该类的所有测试中重用。
这使得可以在非静态方法上使用 [`@BeforeAll`](https://docs.junit.org/6.0.3/api/org/junit/jupiter/api/BeforeAll.html) 和 [`@AfterAll`](https://docs.junit.org/6.0.3/api/org/junit/jupiter/api/AfterAll.html) 注解，这非常适合 Kotlin。

推荐使用 [MockK](https://mockk.io/) 来模拟 Kotlin 类。
如果你需要 Mockito 特定的 [Mocking and Spying Beans](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.mocking-beans) 注解的 `MockK` 等效项，可以使用 [SpringMockK](https://github.com/Ninja-Squad/springmockk)，它提供类似的 `@MockkBean` 和 `@SpykBean` 注解。

## 资源 {#features.kotlin.resources}

### 延伸阅读 {#features.kotlin.resources.further-reading}

- [Kotlin 语言参考](https://kotlinlang.org/docs/reference)
- [Kotlin Slack](https://kotlinlang.slack.com/)（有专门的 #spring 频道）
- [Stack Overflow 上的 `spring` 和 `kotlin` 标签](https://stackoverflow.com/questions/tagged/spring+kotlin)
- [在浏览器中尝试 Kotlin](https://try.kotlinlang.org/)
- [Kotlin 博客](https://blog.jetbrains.com/kotlin/)
- [Awesome Kotlin](https://kotlin.link/)
- [教程：使用 Spring Boot 和 Kotlin 构建 Web 应用程序](https://spring.io/guides/tutorials/spring-boot-kotlin/)
- [使用 Kotlin 开发 Spring Boot 应用程序](https://spring.io/blog/2016/02/15/developing-spring-boot-applications-with-kotlin)
- [使用 Kotlin、Spring Boot 和 PostgreSQL 的地理空间消息应用](https://spring.io/blog/2016/03/20/a-geospatial-messenger-with-kotlin-spring-boot-and-postgresql)
- [介绍 Spring Framework 5.0 中的 Kotlin 支持](https://spring.io/blog/2017/01/04/introducing-kotlin-support-in-spring-framework-5-0)
- [Spring Framework 5 Kotlin API，函数式方式](https://spring.io/blog/2017/08/01/spring-framework-5-kotlin-apis-the-functional-way)

### 示例 {#features.kotlin.resources.examples}

- [spring-boot-kotlin-demo](https://github.com/sdeleuze/spring-boot-kotlin-demo): regular Spring Boot + Spring Data JPA project
- [mixit](https://github.com/mixitconf/mixit): Spring Boot 2 + WebFlux + Reactive Spring Data MongoDB
- [spring-kotlin-fullstack](https://github.com/sdeleuze/spring-kotlin-fullstack): WebFlux Kotlin fullstack example with Kotlin2js for frontend instead of JavaScript or TypeScript
- [spring-petclinic-kotlin](https://github.com/spring-petclinic/spring-petclinic-kotlin): Kotlin version of the Spring PetClinic Sample Application
- [spring-kotlin-deepdive](https://github.com/sdeleuze/spring-kotlin-deepdive): a step by step migration for Boot 1.0 + Java to Boot 2.0 + Kotlin
- [spring-boot-coroutines-demo](https://github.com/sdeleuze/spring-boot-coroutines-demo): Coroutines sample project
