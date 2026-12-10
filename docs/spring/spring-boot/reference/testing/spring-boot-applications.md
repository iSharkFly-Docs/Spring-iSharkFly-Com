# 测试Spring Boot应用 {#testing.spring-boot-applications}

Spring Boot 应用程序就是一个 Spring [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)，因此测试它不需要做任何特别的事情，只需像测试普通 Spring 上下文一样即可。

::: info 注意
只有当你使用 [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 创建上下文时，外部属性、日志记录和 Spring Boot 的其他特性才会默认安装到上下文中。
:::

Spring Boot 提供了 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 注解，当你需要 Spring Boot 功能时，可以作为标准 `spring-test` 中 [`@ContextConfiguration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/context/ContextConfiguration.html) 注解的替代方案使用。
该注解通过 [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) [创建用于测试的 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.detecting-configuration) 来工作。
除了 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 之外，还提供了许多其他注解用于[测试应用程序的更具体切片](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.autoconfigured-tests)。

::: tip 提示
如果你使用 JUnit 4，不要忘记在测试中添加 `@RunWith(SpringRunner.class)`，否则注解将被忽略。
如果你使用 JUnit 6，则不需要添加等效的 `@ExtendWith(SpringExtension.class)`，因为 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 和其他 `@...Test` 注解已经包含了它。
:::

默认情况下，[`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 不会启动服务器。
你可以使用 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 的 `webEnvironment` 属性来进一步细化测试的运行方式：

- `MOCK`（默认）：加载 web [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 并提供模拟 web 环境。
  使用此注解时不会启动嵌入式服务器。
  如果类路径上没有可用的 web 环境，此模式会透明地回退到创建常规的非 web [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)。
  它可以与 [`@AutoConfigureMockMvc`](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.with-mock-environment)、[`@AutoConfigureRestTestClient`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/resttestclient/autoconfigure/AutoConfigureRestTestClient.html) 或 [`@AutoConfigureWebTestClient`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webtestclient/autoconfigure/AutoConfigureWebTestClient.html) 一起使用，对 web 应用程序进行基于模拟的测试。
- `RANDOM_PORT`：加载 [`WebServerApplicationContext`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/context/WebServerApplicationContext.html) 并提供真实的 web 环境。
  嵌入式服务器启动并监听随机端口。
- `DEFINED_PORT`：加载 [`WebServerApplicationContext`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/context/WebServerApplicationContext.html) 并提供真实的 web 环境。
  嵌入式服务器启动并监听定义的端口（来自 `application.properties`）或默认端口 `8080`。
- `NONE`：使用 [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 加载 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)，但不提供*任何* web 环境（无论是模拟的还是其他的）。

::: info 注意
如果你的测试带有 [`@Transactional`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/transaction/annotation/Transactional.html)，默认情况下会在每个测试方法结束时回滚事务。
但是，由于使用 `RANDOM_PORT` 或 `DEFINED_PORT` 隐式提供了真实的 servlet 环境，HTTP 客户端和服务器在不同的线程中运行，因此在不同的事务中运行。
在这种情况下，服务器上发起的任何事务都不会回滚。
:::

::: info 注意
如果你的应用程序使用不同的端口作为管理服务器，带有 `webEnvironment = WebEnvironment.RANDOM_PORT` 的 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 也会在单独的随机端口上启动管理服务器。
:::

## 检测 Web 应用类型 {#testing.spring-boot-applications.detecting-web-app-type}

如果 Spring MVC 可用，会配置一个常规的基于 MVC 的应用上下文。
如果你只有 Spring WebFlux，我们会检测到并配置一个基于 WebFlux 的应用上下文。

如果两者都存在，Spring MVC 优先。
如果你想在这种情况下测试响应式 web 应用程序，你必须设置 `spring.main.web-application-type` 属性：

::: code-group
```java [Java]
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = "spring.main.web-application-type=reactive")
class MyWebFluxTests {

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.boot.test.context.SpringBootTest

@SpringBootTest(properties = ["spring.main.web-application-type=reactive"])
class MyWebFluxTests {

	// ...

}
```
:::

## 发现测试配置 {#testing.spring-boot-applications.detecting-configuration}

如果你熟悉 Spring Test 框架，可能习惯使用 `@ContextConfiguration(classes=...)` 来指定要加载哪个 Spring [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)。
或者，你可能经常在测试中使用嵌套的 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类。

测试 Spring Boot 应用程序时，这通常是不需要的。
当你没有显式定义配置时，Spring Boot 的 `@*Test` 注解会自动搜索你的主配置。

搜索算法是从包含测试类的package开始搜索，直到发现[`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html)或[`@SpringBootConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringBootConfiguration.html)注解的类，只要按[恰当的方式组织代码](/spring/spring-boot/reference/using/structuring-your-code#using.structuring-your-code)，通常都会发现主配置类。

::: info 注意
如果你使用[测试注解来测试应用程序的更具体切片](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.autoconfigured-tests)，应该避免在[主方法的应用类](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.user-configuration-and-slicing)上添加特定于某个区域的配置设置。

[`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) 的底层组件扫描配置定义了排除过滤器，用于确保切片按预期工作。
如果你在 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) 注解的类上使用了显式的 [`@ComponentScan`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/ComponentScan.html) 指令，请注意这些过滤器将被禁用。
如果你正在使用切片，应该重新定义它们。
:::

如果想自定义主配置类，你可以使用一个内嵌的[`@TestConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/TestConfiguration.html)类。不像内嵌的[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)类（会替换应用主配置类），内嵌的[`@TestConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/TestConfiguration.html)类是可以跟应用主配置类一块使用的。

::: info NOTE
Spring测试框架在测试过程中会缓存应用上下文，因此，只要你的测试共享相同的配置（不管是怎么发现的），加载上下文的潜在时间消耗都只会发生一次。
:::

## 使用测试配置的 Main 方法 {#testing.spring-boot-applications.using-main}

通常，[`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 发现的测试配置将是你的主 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html)。
在大多数结构良好的应用程序中，这个配置类还将包含用于启动应用程序的 `main` 方法。

例如，以下是典型 Spring Boot 应用程序的非常常见的代码模式：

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
import org.springframework.boot.docs.using.structuringyourcode.locatingthemainclass.MyApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class MyApplication

fun main(args: Array<String>) {
	runApplication<MyApplication>(*args)
}
```
:::

在上面的例子中，`main` 方法除了委托给 [`SpringApplication.run(Class, String...)`](<https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html#run(java.lang.Class,java.lang.String...)>) 之外什么都不做。
然而，也可以有一个更复杂的 `main` 方法，在调用 [`SpringApplication.run(Class, String...)`](<https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html#run(java.lang.Class,java.lang.String...)>) 之前应用自定义。

例如，这是一个更改 banner 模式并设置额外 profiles 的应用程序：

::: code-group
```java [Java]
import org.springframework.boot.Banner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class MyApplication {

	public static void main(String[] args) {
		SpringApplication application = new SpringApplication(MyApplication.class);
		application.setBannerMode(Banner.Mode.OFF);
		application.setAdditionalProfiles("myprofile");
		application.run(args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.Banner
import org.springframework.boot.runApplication
import org.springframework.boot.autoconfigure.SpringBootApplication

@SpringBootApplication
class MyApplication

fun main(args: Array<String>) {
	runApplication<MyApplication>(*args) {
		setBannerMode(Banner.Mode.OFF)
		setAdditionalProfiles("myprofile")
	}
}
```
:::

由于 `main` 方法中的自定义可能会影响生成的 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)，你可能也希望使用 `main` 方法来创建测试中使用的 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)。
默认情况下，[`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 不会调用你的 `main` 方法，而是直接使用类本身来创建 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)。

如果你想改变这种行为，可以将 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 的 `useMainMethod` 属性更改为 [`SpringBootTest$UseMainMethod.ALWAYS`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest$UseMainMethod.html#ALWAYS) 或 [`SpringBootTest$UseMainMethod.WHEN_AVAILABLE`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest$UseMainMethod.html#WHEN_AVAILABLE)。
当设置为 `ALWAYS` 时，如果找不到 `main` 方法，测试将失败。
当设置为 `WHEN_AVAILABLE` 时，如果 `main` 方法可用则使用它，否则将使用标准加载机制。

例如，以下测试将调用 `MyApplication` 的 `main` 方法来创建 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)。
如果 main 方法设置了额外的 profiles，那么当 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 启动时，这些 profiles 将处于激活状态。

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.UseMainMethod;

@SpringBootTest(useMainMethod = UseMainMethod.ALWAYS)
class MyApplicationTests {

	@Test
	void exampleTest() {
		// ...
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.context.SpringBootTest.UseMainMethod

@SpringBootTest(useMainMethod = UseMainMethod.ALWAYS)
class MyApplicationTests {

	@Test
	fun exampleTest() {
		// ...
	}

}
```
:::

## 排除测试配置 {#testing.spring-boot-applications.excluding-configuration}

如果你的应用程序使用组件扫描（例如，如果你使用 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) 或 [`@ComponentScan`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/ComponentScan.html)），你可能会发现你只为特定测试创建的顶级配置类意外地被到处扫描到。

正如我们[之前看到的](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.detecting-configuration)，[`@TestConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/TestConfiguration.html) 可以用于测试的内部类来自定义主配置。
[`@TestConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/TestConfiguration.html) 也可以用于顶级类。这样做表示该类不应该被扫描拾取。
然后你可以在需要的地方显式导入该类，如下例所示：

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

@SpringBootTest
@Import(MyTestsConfiguration.class)
class MyTests {

	@Test
	void exampleTest() {
		// ...
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.context.annotation.Import

@SpringBootTest
@Import(MyTestsConfiguration::class)
class MyTests {

	@Test
	fun exampleTest() {
		// ...
	}

}
```
:::

::: info 注意
如果你直接使用 [`@ComponentScan`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/ComponentScan.html)（即不通过 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html)），你需要向它注册 [`TypeExcludeFilter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/TypeExcludeFilter.html)。
有关详细信息，请参阅 [`TypeExcludeFilter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/TypeExcludeFilter.html) API 文档。
:::

::: info 注意
导入的 [`@TestConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/TestConfiguration.html) 比内部类的 [`@TestConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/TestConfiguration.html) 更早处理，导入的 [`@TestConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/TestConfiguration.html) 将在通过组件扫描找到的任何配置之前处理。
一般来说，这种顺序差异没有明显的影响，但如果你依赖于 bean 覆盖，这是需要注意的事情。
:::

## 使用应用程序参数 {#testing.spring-boot-applications.using-application-arguments}

如果你的应用程序需要[参数](/spring/spring-boot/reference/features/spring-application#features.spring-application.application-arguments)，你可以让 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 使用 `args` 属性来注入它们。

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.test.context.SpringBootTest;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(args = "--app.test=one")
class MyApplicationArgumentTests {

	@Test
	void applicationArgumentsPopulated(@Autowired ApplicationArguments args) {
		assertThat(args.getOptionNames()).containsOnly("app.test");
		assertThat(args.getOptionValues("app.test")).containsOnly("one");
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.ApplicationArguments
import org.springframework.boot.test.context.SpringBootTest

@SpringBootTest(args = ["--app.test=one"])
class MyApplicationArgumentTests {

	@Test
	fun applicationArgumentsPopulated(@Autowired args: ApplicationArguments) {
		assertThat(args.optionNames).containsOnly("app.test")
		assertThat(args.getOptionValues("app.test")).containsOnly("one")
	}

}
```
:::

## 使用模拟环境测试 {#testing.spring-boot-applications.with-mock-environment}

默认情况下，[`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 不会启动服务器，而是设置一个模拟环境来测试 web 端点。

使用 Spring MVC，我们可以使用 [`MockMvc`](https://docs.spring.io/spring-framework/reference/7.0/testing/mockmvc.html) 查询 web 端点。
以下集成可用：

- 使用 Hamcrest 的常规 [`MockMvc`](https://docs.spring.io/spring-framework/reference/7.0/testing/mockmvc/hamcrest.html)。
- 包装 [`MockMvc`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/MockMvc.html) 并使用 AssertJ 的 [`MockMvcTester`](https://docs.spring.io/spring-framework/reference/7.0/testing/mockmvc/assertj.html)。
- [`RestTestClient`](https://docs.spring.io/spring-framework/reference/7.0/testing/resttestclient.html)，其中 [`MockMvc`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/MockMvc.html) 作为服务器来处理请求。
- [`WebTestClient`](https://docs.spring.io/spring-framework/reference/7.0/testing/webtestclient.html)，其中 [`MockMvc`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/MockMvc.html) 作为服务器来处理请求。

以下示例展示了可用的集成：

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureRestTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webtestclient.autoconfigure.AutoConfigureWebTestClient;
import org.springframework.test.web.reactive.server.WebTestClient;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;
import org.springframework.test.web.servlet.client.assertj.RestTestClientResponse;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureRestTestClient
@AutoConfigureWebTestClient
class MyMockMvcTests {

	@Test
	void testWithMockMvc(@Autowired MockMvc mvc) throws Exception {
		mvc.perform(get("/"))
				.andExpect(status().isOk())
				.andExpect(content().string("Hello World"));
	}

	@Test // If AssertJ is on the classpath, you can use MockMvcTester
	void testWithMockMvcTester(@Autowired MockMvcTester mvc) {
		assertThat(mvc.get().uri("/"))
				.hasStatusOk()
				.hasBodyTextEqualTo("Hello World");
	}

	@Test
	void testWithRestTestClient(@Autowired RestTestClient restClient) {
		restClient
				.get().uri("/")
				.exchange()
				.expectStatus().isOk()
				.expectBody(String.class).isEqualTo("Hello World");
	}

	@Test // If you prefer AssertJ, dedicated assertions are available
	void testWithRestTestClientAssertJ(@Autowired RestTestClient restClient) {
		ResponseSpec spec = restClient.get().uri("/").exchange();
		RestTestClientResponse response = RestTestClientResponse.from(spec);
		assertThat(response).hasStatusOk()
				.bodyText().isEqualTo("Hello World");
	}

	@Test // If Spring WebFlux is on the classpath
	void testWithWebTestClient(@Autowired WebTestClient webClient) {
		webClient
				.get().uri("/")
				.exchange()
				.expectStatus().isOk()
				.expectBody(String.class).isEqualTo("Hello World");
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureRestTestClient
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc
import org.springframework.boot.webtestclient.autoconfigure.AutoConfigureWebTestClient
import org.springframework.test.web.reactive.server.WebTestClient
import org.springframework.test.web.reactive.server.expectBody
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.assertj.MockMvcTester
import org.springframework.test.web.servlet.client.RestTestClient
import org.springframework.test.web.servlet.client.assertj.RestTestClientResponse
import org.springframework.test.web.servlet.client.expectBody
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.content
import org.springframework.test.web.servlet.result.MockMvcResultMatchers.status

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureRestTestClient
@AutoConfigureWebTestClient
class MyMockMvcTests {

	@Test
	fun testWithMockMvc(@Autowired mvc: MockMvc) {
		mvc.perform(get("/"))
			.andExpect(status().isOk())
			.andExpect(content().string("Hello World"))
	}

	@Test // If AssertJ is on the classpath, you can use MockMvcTester
	fun testWithMockMvcTester(@Autowired mvc: MockMvcTester) {
		assertThat(mvc.get().uri("/")).hasStatusOk()
			.hasBodyTextEqualTo("Hello World")
	}

	@Test
	fun testWithRestTestClient(@Autowired webClient: RestTestClient) {
		webClient
			.get().uri("/")
			.exchange()
			.expectStatus().isOk
			.expectBody<String>().isEqualTo("Hello World")
	}

	@Test // If you prefer AssertJ, dedicated assertions are available
	fun testWithRestTestClientAssertJ(@Autowired webClient: RestTestClient) {
		val spec = webClient.get().uri("/").exchange()
		val response = RestTestClientResponse.from(spec)
		assertThat(response).hasStatusOk().bodyText().isEqualTo("Hello World")
	}

	@Test // If Spring WebFlux is on the classpath
	fun testWithWebTestClient(@Autowired webClient: WebTestClient) {
		webClient
			.get().uri("/")
			.exchange()
			.expectStatus().isOk
			.expectBody<String>().isEqualTo("Hello World")
	}

}
```
:::

::: tip 提示
如果你只想关注 web 层而不启动完整的 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)，请考虑使用[自动配置的 Spring MVC 测试](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.spring-mvc-tests)。
:::

对于 Spring WebFlux 端点，你可以使用 [`WebTestClient`](https://docs.spring.io/spring-framework/reference/7.0/testing/webtestclient.html)，如下例所示：

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webtestclient.autoconfigure.AutoConfigureWebTestClient;
import org.springframework.test.web.reactive.server.WebTestClient;

@SpringBootTest
@AutoConfigureWebTestClient
class MyMockWebTestClientTests {

	@Test
	void exampleTest(@Autowired WebTestClient webClient) {
		webClient
			.get().uri("/")
			.exchange()
			.expectStatus().isOk()
			.expectBody(String.class).isEqualTo("Hello World");
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.webtestclient.autoconfigure.AutoConfigureWebTestClient
import org.springframework.test.web.reactive.server.WebTestClient
import org.springframework.test.web.reactive.server.expectBody

@SpringBootTest
@AutoConfigureWebTestClient
class MyMockWebTestClientTests {

	@Test
	fun exampleTest(@Autowired webClient: WebTestClient) {
		webClient
			.get().uri("/")
			.exchange()
			.expectStatus().isOk
			.expectBody<String>().isEqualTo("Hello World")
	}

}
```
:::

::: tip 提示
在模拟环境中测试通常比使用完整的 servlet 容器运行要快。
但是，由于模拟发生在 Spring MVC 层，依赖于底层 servlet 容器行为的代码无法直接使用 MockMvc 进行测试。

例如，Spring Boot 的错误处理基于 servlet 容器提供的”错误页面”支持。
这意味着，虽然你可以测试 MVC 层按预期抛出和处理异常，但你无法直接测试特定的[自定义错误页面](/spring/spring-boot/reference/web/servlet#web.servlet.spring-mvc.error-handling.error-pages)是否被渲染。
如果你需要测试这些底层问题，可以启动一个完整运行的服务器，如下一节所述。
:::

## 使用运行中的服务器测试 {#testing.spring-boot-applications.with-running-server}

如果你需要为测试启动一个完整运行的服务器，我们建议你使用随机端口。如果你使用`@SpringBootTest(webEnvironment=WebEnvironment.RANDOM_PORT)`，每次运行测试都会为你分配一个可用的随机端口。

[`@LocalServerPort`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/web/server/LocalServerPort.html) 注解可用于将[实际使用的端口注入](/spring/spring-boot/how-to/webserver#howto.webserver.discover-port)到你的测试中。

需要对已启动服务器进行 REST 调用的测试可以通过在测试类上添加 [`@AutoConfigureRestTestClient`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/resttestclient/autoconfigure/AutoConfigureRestTestClient.html) 注解来自动注入 [`RestTestClient`](https://docs.spring.io/spring-framework/reference/7.0/testing/resttestclient.html)。

配置的客户端会将相对链接解析到运行中的服务器，并提供专用的 API 来验证响应，如下例所示：

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureRestTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.test.web.servlet.client.RestTestClient;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureRestTestClient
class MyRandomPortRestTestClientTests {

	@Test
	void exampleTest(@Autowired RestTestClient restClient) {
		restClient
			.get().uri("/")
			.exchange()
			.expectStatus().isOk()
			.expectBody(String.class).isEqualTo("Hello World");
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureRestTestClient
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment
import org.springframework.test.web.servlet.client.RestTestClient
import org.springframework.test.web.servlet.client.expectBody

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureRestTestClient
class MyRandomPortRestTestClientTests {

	@Test
	fun exampleTest(@Autowired webClient: RestTestClient) {
		webClient
			.get().uri("/")
			.exchange()
			.expectStatus().isOk
			.expectBody<String>().isEqualTo("Hello World")
	}

}
```
:::

如果你更喜欢使用 AssertJ，可以从 [`RestTestClientResponse`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/client/assertj/RestTestClientResponse.html) 获得专用断言，如下例所示：

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureRestTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;
import org.springframework.test.web.servlet.client.assertj.RestTestClientResponse;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureRestTestClient
class MyRandomPortRestTestClientAssertJTests {

	@Test
	void exampleTest(@Autowired RestTestClient restClient) {
		ResponseSpec spec = restClient.get().uri("/").exchange();
		RestTestClientResponse response = RestTestClientResponse.from(spec);
		assertThat(response).hasStatusOk().bodyText().isEqualTo("Hello World");
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureRestTestClient
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment
import org.springframework.test.web.servlet.client.RestTestClient
import org.springframework.test.web.servlet.client.assertj.RestTestClientResponse

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureRestTestClient
class MyRandomPortRestTestClientAssertJTests {

	@Test
	fun exampleTest(@Autowired webClient: RestTestClient) {
		val exchange = webClient.get().uri("/").exchange()
		val response = RestTestClientResponse.from(exchange)
		assertThat(response).hasStatusOk()
			.bodyText().isEqualTo("Hello World")
	}

}
```
:::

如果类路径上有 `spring-webflux`，你也可以通过在测试类上添加 [`@AutoConfigureWebTestClient`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webtestclient/autoconfigure/AutoConfigureWebTestClient.html) 注解来自动注入 [`WebTestClient`](https://docs.spring.io/spring-framework/reference/7.0/testing/webtestclient.html)。

`WebTestClient` 提供类似的 API，如下例所示：

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.webtestclient.autoconfigure.AutoConfigureWebTestClient;
import org.springframework.test.web.reactive.server.WebTestClient;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureWebTestClient
class MyRandomPortWebTestClientTests {

	@Test
	void exampleTest(@Autowired WebTestClient webClient) {
		webClient
			.get().uri("/")
			.exchange()
			.expectStatus().isOk()
			.expectBody(String.class).isEqualTo("Hello World");
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment
import org.springframework.boot.webtestclient.autoconfigure.AutoConfigureWebTestClient
import org.springframework.test.web.reactive.server.WebTestClient
import org.springframework.test.web.reactive.server.expectBody

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureWebTestClient
class MyRandomPortWebTestClientTests {

	@Test
	fun exampleTest(@Autowired webClient: WebTestClient) {
		webClient
			.get().uri("/")
			.exchange()
			.expectStatus().isOk
			.expectBody<String>().isEqualTo("Hello World")
	}

}
```
:::

::: tip 提示
[`WebTestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/reactive/server/WebTestClient.html) 也可以与[模拟环境](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.with-mock-environment)一起使用，无需运行服务器，只需在测试类上添加来自 `spring-boot-webflux-test` 的 [`@AutoConfigureWebTestClient`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webtestclient/autoconfigure/AutoConfigureWebTestClient.html) 注解。
:::

::: info 注意
对于某些[切片测试](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.autoconfigured-tests)，你可能需要使用 [`@AutoConfigureWebServer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/test/AutoConfigureWebServer.html) 注解来自动配置嵌入式 web 服务器。
:::

`spring-boot-resttestclient` 模块还提供了 [`TestRestTemplate`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/resttestclient/TestRestTemplate.html) 功能：

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.resttestclient.TestRestTemplate;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureTestRestTemplate;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureTestRestTemplate
class MyRandomPortTestRestTemplateTests {

	@Test
	void exampleTest(@Autowired TestRestTemplate restTemplate) {
		String body = restTemplate.getForObject("/", String.class);
		assertThat(body).isEqualTo("Hello World");
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment
import org.springframework.boot.resttestclient.TestRestTemplate
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureTestRestTemplate

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureTestRestTemplate
class MyRandomPortTestRestTemplateTests {

	@Test
	fun exampleTest(@Autowired restTemplate: TestRestTemplate) {
		val body = restTemplate.getForObject("/", String::class.java)
		assertThat(body).isEqualTo("Hello World")
	}

}
```
:::

要使用 `TestRestTemplate`，还需要依赖 `spring-boot-restclient`。
添加此依赖时要小心，因为它会启用 `RestClient.Builder` 的自动配置。
如果你的主代码使用 `RestClient.Builder`，请声明 `spring-boot-restclient` 依赖，使其位于应用程序的主类路径上，而不仅仅是测试类路径上。

## 自定义 RestTestClient {#testing.spring-boot-applications.customizing-rest-test-client}

要自定义 [`RestTestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/client/RestTestClient.html) bean，请配置 [`RestTestClientBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/resttestclient/autoconfigure/RestTestClientBuilderCustomizer.html) bean。
任何此类 bean 都会使用用于创建 [`RestTestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/client/RestTestClient.html) 的 [`RestTestClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/client/RestTestClient$Builder.html) 来调用。

## 自定义 WebTestClient {#testing.spring-boot-applications.customizing-web-test-client}

要自定义 [`WebTestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/reactive/server/WebTestClient.html) bean，请配置 [`WebTestClientBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webtestclient/autoconfigure/WebTestClientBuilderCustomizer.html) bean。
任何此类 bean 都会使用用于创建 [`WebTestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/reactive/server/WebTestClient.html) 的 [`WebTestClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/reactive/server/WebTestClient$Builder.html) 来调用。

## 使用 JMX {#testing.spring-boot-applications.jmx}

由于测试上下文框架会缓存上下文，JMX 默认被禁用以防止相同的组件注册到同一域。
如果此类测试需要访问 [`MBeanServer`](https://docs.oracle.com/en/java/javase/17/docs/api/java.management/javax/management/MBeanServer.html)，请考虑将其标记为脏：

::: code-group
```java [Java]
import javax.management.MBeanServer;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.annotation.DirtiesContext;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties = "spring.jmx.enabled=true")
@DirtiesContext
class MyJmxTests {

	@Autowired
	private MBeanServer mBeanServer;

	@Test
	void exampleTest() {
		assertThat(this.mBeanServer.getDomains()).contains("java.lang");
		// ...
	}

}
```

```kotlin [Kotlin]
import javax.management.MBeanServer

import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.test.annotation.DirtiesContext

@SpringBootTest(properties = ["spring.jmx.enabled=true"])
@DirtiesContext
class MyJmxTests(@Autowired val mBeanServer: MBeanServer) {

	@Test
	fun exampleTest() {
		assertThat(mBeanServer.domains).contains("java.lang")
		// ...
	}

}
```
:::

## 使用观测 {#testing.spring-boot-applications.observations}

如果你使用来自 `spring-boot-micrometer-tracing-test` 的 [`@AutoConfigureTracing`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/tracing/test/autoconfigure/AutoConfigureTracing.html) 或来自 `spring-boot-micrometer-metrics-test` 的 [`@AutoConfigureMetrics`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/metrics/test/autoconfigure/AutoConfigureMetrics.html) 注解[切片测试](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.autoconfigured-tests)，它会自动配置 [`ObservationRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-observation/1.17.3/io/micrometer/observation/ObservationRegistry.html)。

::: info 注意
为测试注入而自动配置的 [`RestTestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/client/RestTestClient.html) 和 [`WebTestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/reactive/server/WebTestClient.html) 是测试工具的一部分，不会被检测。
只记录应用程序本身的观测：测试请求不会出现在客户端指标中，也不会成为追踪的根。
要测试应用程序如何处理传入的追踪，请使用已知的追踪上下文发送请求，例如 [W3C `traceparent` 头](https://www.w3.org/TR/trace-context/#traceparent-header)。
应用程序接受的传播格式通过 `management.tracing.propagation.consume` 配置。
:::

## 使用指标 {#testing.spring-boot-applications.metrics}

无论你的类路径如何，使用 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 时，除内存支持的之外，指标注册表不会自动配置。

如果你需要在集成测试中将指标导出到不同的后端，请使用 [`@AutoConfigureMetrics`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/metrics/test/autoconfigure/AutoConfigureMetrics.html) 注解。

如果你使用 [`@AutoConfigureMetrics`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/metrics/test/autoconfigure/AutoConfigureMetrics.html) 注解[切片测试](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.autoconfigured-tests)，它会自动配置内存中的 [`MeterRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/MeterRegistry.html)。
[`@AutoConfigureMetrics`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/metrics/test/autoconfigure/AutoConfigureMetrics.html) 注解不支持切片测试中的数据导出。

## 使用追踪 {#testing.spring-boot-applications.tracing}

无论你的类路径如何，使用 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 时，报告数据的追踪组件不会自动配置。

如果你需要这些组件作为集成测试的一部分，请使用 [`@AutoConfigureTracing`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/tracing/test/autoconfigure/AutoConfigureTracing.html) 注解测试。

如果你创建了自己的报告组件（例如自定义的 [`SpanExporter`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk-trace/1.62.0/io/opentelemetry/sdk/trace/export/SpanExporter.html) 或 `brave.handler.SpanHandler`）并且不希望它们在测试中处于活动状态，你可以使用 [`@ConditionalOnEnabledTracingExport`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/tracing/autoconfigure/ConditionalOnEnabledTracingExport.html) 注解来禁用它们。

如果你使用 [`@AutoConfigureTracing`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/tracing/test/autoconfigure/AutoConfigureTracing.html) 注解[切片测试](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.autoconfigured-tests)，它会自动配置一个空操作的 [`Tracer`](https://javadoc.io/doc/io.micrometer/micrometer-tracing/1.7.3/io/micrometer/tracing/Tracer.html)。
[`@AutoConfigureTracing`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/tracing/test/autoconfigure/AutoConfigureTracing.html) 注解不支持切片测试中的数据导出。

## 模拟和监视beans {#testing.spring-boot-applications.mocking-beans}

有时候需要在运行测试用例时mock一些组件，例如，你可能需要一些远程服务的门面，但在开发期间不可用。Mocking在模拟真实环境很难复现的失败情况时非常有用。

Spring 框架包含 [`@MockitoBean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/context/bean/override/mockito/MockitoBean.html) 注解，可用于在 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 中为 bean 定义 Mockito mock。
此外，[`@MockitoSpyBean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/context/bean/override/mockito/MockitoSpyBean.html) 可用于定义 Mockito spy。
在 [Spring 框架文档](https://docs.spring.io/spring-framework/reference/7.0/testing/annotations/integration-spring/annotation-mockitobean.html)中了解更多关于这些特性的信息。

## 自动配置测试 {#testing.spring-boot-applications.autoconfigured-tests}

Spring Boot的自动配置系统对应用来说很合适，但用于测试就有点杀鸡用牛刀了，测试时只加载需要的应用片段（slice）通常是有好处的。例如，你可能想测试Spring MVC控制器映射URLs是否正确，且不想在这些测试中涉及到数据库调用；或者你想测试JPA实体，那测试运行时你可能对web层不感兴趣。

结合 `spring-boot-test-autoconfigure` 使用时，Spring Boot 的[测试模块](/spring/spring-boot/reference/testing/test-modules)包含许多注解，可用于自动配置此类”切片”。
它们中的每一个都以类似的方式工作，提供一个加载 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 的 `@...Test` 注解和一个或多个可用于自定义自动配置设置的 `@AutoConfigure...` 注解。

::: info 注意
每个切片将组件扫描限制为适当的组件，并加载一组非常有限的自动配置类。
如果你需要排除其中一个，大多数 `@...Test` 注解提供 `excludeAutoConfiguration` 属性。
或者，你可以使用 `@ImportAutoConfiguration#exclude`。
:::

::: info 注意
不支持在一个测试中使用多个 `@...Test` 注解来包含多个”切片”。
如果你需要多个”切片”，请选择其中一个 `@...Test` 注解，并手动包含其他”切片”的 `@AutoConfigure...` 注解。
:::

::: tip 提示
也可以将 `@AutoConfigure...` 注解与标准的 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 注解一起使用。
如果你对”切片”应用程序不感兴趣但想要一些自动配置的测试 bean，可以使用这种组合。
:::

## 自动配置的JSON测试 {#testing.spring-boot-applications.json-tests}

要测试对象 JSON 序列化和反序列化是否按预期工作，你可以使用 `spring-boot-test-autoconfigure` 模块中的 [`@JsonTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/autoconfigure/json/JsonTest.html) 注解。
[`@JsonTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/autoconfigure/json/JsonTest.html) 自动配置可用的受支持 JSON 映射器，可以是以下库之一：

- Jackson [`JsonMapper`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper.html), any [`@JacksonComponent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/JacksonComponent.html) beans and any Jackson [`JacksonModule`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/JacksonModule.html)
- Jackson 2 (deprecated) [`ObjectMapper`](https://javadoc.io/doc/com.fasterxml.jackson.core/jackson-databind/2.21.8/com/fasterxml/jackson/databind/ObjectMapper.html), any [`@JsonComponent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson2/JsonComponent.html) beans and any Jackson [`Module`](https://javadoc.io/doc/com.fasterxml.jackson.core/jackson-databind/2.21.8/com/fasterxml/jackson/databind/Module.html)
- `Gson`
- `Jsonb`

::: tip TIP
在[附录](/spring/spring-boot/appendix/test-auto-configuration/#appendix.test-auto-configuration)中可以查看[`@JsonTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/autoconfigure/json/JsonTest.html)开启的自动配置列表。
:::

如果你需要配置自动配置的元素，可以使用 [`@AutoConfigureJsonTesters`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/autoconfigure/json/AutoConfigureJsonTesters.html) 注解。

Spring Boot 包含基于 AssertJ 的帮助类，与 JSONAssert 和 JsonPath 库配合使用来检查 JSON 是否符合预期。
[`JacksonTester`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/json/JacksonTester.html)、[`GsonTester`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/json/GsonTester.html)、[`JsonbTester`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/json/JsonbTester.html) 和 [`BasicJsonTester`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/json/BasicJsonTester.html) 类分别可用于 Jackson、Gson、Jsonb 和字符串。
使用 [`@JsonTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/autoconfigure/json/JsonTest.html) 时，测试类上的任何帮助字段都可以使用 [`@Autowired`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Autowired.html) 注入。
以下示例展示了 Jackson 的测试类：

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.json.JsonTest;
import org.springframework.boot.test.json.JacksonTester;

import static org.assertj.core.api.Assertions.assertThat;

@JsonTest
class MyJsonTests {

	@Autowired
	private JacksonTester<VehicleDetails> json;

	@Test
	void serialize() throws Exception {
		VehicleDetails details = new VehicleDetails("Honda", "Civic");
		// Assert against a `.json` file in the same package as the test
		assertThat(this.json.write(details)).isEqualToJson("expected.json");
		// Or use JSON path based assertions
		assertThat(this.json.write(details)).hasJsonPathStringValue("@.make");
		assertThat(this.json.write(details)).extractingJsonPathStringValue("@.make").isEqualTo("Honda");
	}

	@Test
	void deserialize() throws Exception {
		String content = "{\"make\":\"Ford\",\"model\":\"Focus\"}";
		assertThat(this.json.parse(content)).isEqualTo(new VehicleDetails("Ford", "Focus"));
		assertThat(this.json.parseObject(content).getMake()).isEqualTo("Ford");
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.autoconfigure.json.JsonTest
import org.springframework.boot.test.json.JacksonTester

@JsonTest
class MyJsonTests(@Autowired val json: JacksonTester<VehicleDetails>) {

	@Test
	fun serialize() {
		val details = VehicleDetails("Honda", "Civic")
		// Assert against a `.json` file in the same package as the test
		assertThat(json.write(details)).isEqualToJson("expected.json")
		// Or use JSON path based assertions
		assertThat(json.write(details)).hasJsonPathStringValue("@.make")
		assertThat(json.write(details)).extractingJsonPathStringValue("@.make").isEqualTo("Honda")
	}

	@Test
	fun deserialize() {
		val content = "{\"make\":\"Ford\",\"model\":\"Focus\"}"
		assertThat(json.parse(content)).isEqualTo(VehicleDetails("Ford", "Focus"))
		assertThat(json.parseObject(content).make).isEqualTo("Ford")
	}

}
```
:::

::: info 注意
JSON 帮助类也可以直接在标准单元测试中使用。
如果不使用 [`@JsonTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/autoconfigure/json/JsonTest.html)，可以在 [`@BeforeEach`](https://docs.junit.org/6.0.3/api/org/junit/jupiter/api/BeforeEach.html) 方法中调用帮助类的 `initFields` 方法来实现。
:::

如果你使用 Spring Boot 基于 AssertJ 的帮助类在给定 JSON 路径上断言数字值，根据类型的不同，你可能无法使用 `isEqualTo`。
作为替代，你可以使用 AssertJ 的 `satisfies` 来断言值匹配给定条件。
例如，以下示例断言实际数字是一个在 `0.01` 偏移范围内接近 `0.15` 的浮点值。

::: code-group
```java [Java]
@Test
void someTest() throws Exception {
	SomeObject value = new SomeObject(0.152f);
	assertThat(this.json.write(value)).extractingJsonPathNumberValue("@.test.numberValue")
		.satisfies((number) -> assertThat(number.floatValue()).isCloseTo(0.15f, within(0.01f)));
}
```

```kotlin [Kotlin]
@Test
fun someTest() {
	val value = SomeObject(0.152f)
	assertThat(json.write(value)).extractingJsonPathNumberValue("@.test.numberValue")
		.satisfies(ThrowingConsumer { number ->
			assertThat(number.toFloat()).isCloseTo(0.15f, within(0.01f))
		})
}
```
:::

## 自动配置的Spring MVC测试 {#testing.spring-boot-applications.spring-mvc-tests}

To test whether Spring MVC controllers are working as expected, use the [`@WebMvcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/test/autoconfigure/WebMvcTest.html) annotation from the `spring-boot-webmvc-test` module.
[`@WebMvcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/test/autoconfigure/WebMvcTest.html) auto-configures the Spring MVC infrastructure and limits scanned beans to [`@Controller`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Controller.html),  [`@ControllerAdvice`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/ControllerAdvice.html), [`@JacksonComponent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/JacksonComponent.html), [`@JsonComponent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson2/JsonComponent.html) (deprecated), [`Converter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/convert/converter/Converter.html), [`GenericConverter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/convert/converter/GenericConverter.html), [`Filter`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/Filter.html), [`HandlerInterceptor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/HandlerInterceptor.html), [`WebMvcConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/config/annotation/WebMvcConfigurer.html), [`WebMvcRegistrations`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/autoconfigure/WebMvcRegistrations.html), and [`HandlerMethodArgumentResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/method/support/HandlerMethodArgumentResolver.html).
Regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned when the [`@WebMvcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/test/autoconfigure/WebMvcTest.html) annotation is used.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.

::: tip TIP
在[附录](/spring/spring-boot/appendix/test-auto-configuration/#appendix.test-auto-configuration)中可以查看[`@WebMvcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/test/autoconfigure/WebMvcTest.html)开启的自动配置列表。
:::

::: tip TIP
If you need to register extra components, such as a [`JacksonModule`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/JacksonModule.html), you can import additional configuration classes by using [`@Import`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Import.html) on your test.
:::

Often, [`@WebMvcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/test/autoconfigure/WebMvcTest.html) is limited to a single controller and is used in combination with [`@MockitoBean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/context/bean/override/mockito/MockitoBean.html) to provide mock implementations for required collaborators.

[`@WebMvcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/test/autoconfigure/WebMvcTest.html) also auto-configures [`MockMvc`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/MockMvc.html).
Mock MVC offers a powerful way to quickly test MVC controllers without needing to start a full HTTP server.
If AssertJ is available, the AssertJ support provided by [`MockMvcTester`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/assertj/MockMvcTester.html) is auto-configured as well.
If you’d like to use [`RestTestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/client/RestTestClient.html) in your tests, annotate your test class with [`@AutoConfigureRestTestClient`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/resttestclient/autoconfigure/AutoConfigureRestTestClient.html).
A `RestTestClient` that uses the Mock MVC infrastructure will then be auto-configured.

::: tip TIP
You can also auto-configure [`MockMvc`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/MockMvc.html) and [`MockMvcTester`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/assertj/MockMvcTester.html) in a non-`@WebMvcTest` (such as [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html)) by annotating it with [`@AutoConfigureMockMvc`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/test/autoconfigure/AutoConfigureMockMvc.html).
The following example uses [`MockMvcTester`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/assertj/MockMvcTester.html):
:::

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

@WebMvcTest(UserVehicleController.class)
class MyControllerTests {

	@Autowired
	private MockMvcTester mvc;

	@MockitoBean
	private UserVehicleService userVehicleService;

	@Test
	void testExample() {
		given(this.userVehicleService.getVehicleDetails("sboot"))
			.willReturn(new VehicleDetails("Honda", "Civic"));
		assertThat(this.mvc.get().uri("/sboot/vehicle").accept(MediaType.TEXT_PLAIN))
			.hasStatusOk()
			.hasBodyTextEqualTo("Honda Civic");
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.mockito.BDDMockito.given
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest
import org.springframework.http.MediaType
import org.springframework.test.context.bean.override.mockito.MockitoBean
import org.springframework.test.web.servlet.assertj.MockMvcTester

@WebMvcTest(UserVehicleController::class)
class MyControllerTests(@Autowired val mvc: MockMvcTester) {

	@MockitoBean
	lateinit var userVehicleService: UserVehicleService

	@Test
	fun testExample() {
		given(userVehicleService.getVehicleDetails("sboot"))
				.willReturn(VehicleDetails("Honda", "Civic"))
		assertThat(mvc.get().uri("/sboot/vehicle").accept(MediaType.TEXT_PLAIN))
				.hasStatusOk().hasBodyTextEqualTo("Honda Civic")
	}

}
```
:::

::: tip TIP
如果需要定义自定配置（auto-configuration）的元素（比如什么时候使用servlet filters），你可以使用[`@AutoConfigureMockMvc`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/test/autoconfigure/AutoConfigureMockMvc.html)的属性。
:::

If you use HtmlUnit and Selenium, auto-configuration also provides an HtmlUnit [`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html) bean and/or a Selenium [`WebDriver`](https://www.selenium.dev/selenium/docs/api/java/org/openqa/selenium/WebDriver.html) bean.
The following example uses HtmlUnit:

::: code-group
```java [Java]
import org.htmlunit.WebClient;
import org.htmlunit.html.HtmlPage;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

@WebMvcTest(UserVehicleController.class)
class MyHtmlUnitTests {

	@Autowired
	private WebClient webClient;

	@MockitoBean
	private UserVehicleService userVehicleService;

	@Test
	void testExample() throws Exception {
		given(this.userVehicleService.getVehicleDetails("sboot")).willReturn(new VehicleDetails("Honda", "Civic"));
		HtmlPage page = this.webClient.getPage("/sboot/vehicle.html");
		assertThat(page.getBody().getTextContent()).isEqualTo("Honda Civic");
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.htmlunit.WebClient
import org.htmlunit.html.HtmlPage
import org.junit.jupiter.api.Test
import org.mockito.BDDMockito.given
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest
import org.springframework.test.context.bean.override.mockito.MockitoBean

@WebMvcTest(UserVehicleController::class)
class MyHtmlUnitTests(@Autowired val webClient: WebClient) {

	@MockitoBean
	lateinit var userVehicleService: UserVehicleService

	@Test
	fun testExample() {
		given(userVehicleService.getVehicleDetails("sboot")).willReturn(VehicleDetails("Honda", "Civic"))
		val page = webClient.getPage<HtmlPage>("/sboot/vehicle.html")
		assertThat(page.body.textContent).isEqualTo("Honda Civic")
	}

}
```
:::

::: info NOTE
By default, Spring Boot puts [`WebDriver`](https://www.selenium.dev/selenium/docs/api/java/org/openqa/selenium/WebDriver.html) beans in a special “scope” to ensure that the driver exits after each test and that a new instance is injected.
If you do not want this behavior, you can add `@Scope(ConfigurableBeanFactory.SCOPE_SINGLETON)` to your [`WebDriver`](https://www.selenium.dev/selenium/docs/api/java/org/openqa/selenium/WebDriver.html) [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) definition.
:::

::: warning WARNING
The `webDriver` scope created by Spring Boot will replace any user defined scope of the same name.
If you define your own `webDriver` scope you may find it stops working when you use [`@WebMvcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/test/autoconfigure/WebMvcTest.html).
:::

If you have Spring Security on the classpath, [`@WebMvcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/test/autoconfigure/WebMvcTest.html) will also scan [`WebSecurityConfigurer`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/config/annotation/web/WebSecurityConfigurer.html) beans.
Instead of disabling security completely for such tests, you can use Spring Security’s test support.
More details on how to use Spring Security’s [`MockMvc`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/MockMvc.html) support can be found in this [Testing With Spring Security](/spring/spring-boot/how-to/testing#howto.testing.with-spring-security) “How-to Guides” section.

::: tip TIP
Sometimes writing Spring MVC tests is not enough; Spring Boot can help you run [full end-to-end tests with an actual server](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.with-running-server).
:::

## 自动配置的Spring MVC测试 {#testing.spring-boot-applications.spring-webflux-tests}

To test that [Spring WebFlux](https://docs.spring.io/spring-framework/reference/7.0/web-reactive.html) controllers are working as expected, you can use the [`@WebFluxTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/test/autoconfigure/WebFluxTest.html) annotation from the `spring-boot-webflux-test` module.
[`@WebFluxTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/test/autoconfigure/WebFluxTest.html) auto-configures the Spring WebFlux infrastructure and limits scanned beans to [`@Controller`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Controller.html), [`@ControllerAdvice`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/ControllerAdvice.html), [`@JacksonComponent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/JacksonComponent.html), [`@JsonComponent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson2/JsonComponent.html) (deprecated), [`Converter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/convert/converter/Converter.html), [`GenericConverter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/convert/converter/GenericConverter.html) and [`WebFluxConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/config/WebFluxConfigurer.html).
Regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned when the [`@WebFluxTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/test/autoconfigure/WebFluxTest.html) annotation is used.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.

::: tip TIP
A list of the auto-configurations that are enabled by [`@WebFluxTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/test/autoconfigure/WebFluxTest.html) can be [found in the appendix](/spring/spring-boot/appendix/test-auto-configuration/).
:::

::: tip TIP
If you need to register extra components, such as a [`JacksonModule`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/JacksonModule.html), you can import additional configuration classes using [`@Import`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Import.html) on your test.
:::

Often, [`@WebFluxTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/test/autoconfigure/WebFluxTest.html) is limited to a single controller and used in combination with the [`@MockitoBean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/context/bean/override/mockito/MockitoBean.html) annotation to provide mock implementations for required collaborators.

[`@WebFluxTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/test/autoconfigure/WebFluxTest.html) also auto-configures [`WebTestClient`](https://docs.spring.io/spring-framework/reference/7.0/testing/webtestclient.html), which offers a powerful way to quickly test WebFlux controllers without needing to start a full HTTP server.

::: tip TIP
You can also auto-configure [`WebTestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/reactive/server/WebTestClient.html) in a non-`@WebFluxTest` (such as [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html)) by annotating it with [`@AutoConfigureWebTestClient`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webtestclient/autoconfigure/AutoConfigureWebTestClient.html).
:::

The following example shows a class that uses both [`@WebFluxTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/test/autoconfigure/WebFluxTest.html) and a [`WebTestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/reactive/server/WebTestClient.html):

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webflux.test.autoconfigure.WebFluxTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.reactive.server.WebTestClient;

import static org.mockito.BDDMockito.given;

@WebFluxTest(UserVehicleController.class)
class MyControllerTests {

	@Autowired
	private WebTestClient webClient;

	@MockitoBean
	private UserVehicleService userVehicleService;

	@Test
	void testExample() {
		given(this.userVehicleService.getVehicleDetails("sboot"))
			.willReturn(new VehicleDetails("Honda", "Civic"));
		this.webClient.get().uri("/sboot/vehicle").accept(MediaType.TEXT_PLAIN).exchange()
			.expectStatus().isOk()
			.expectBody(String.class).isEqualTo("Honda Civic");
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test
import org.mockito.BDDMockito.given
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.webflux.test.autoconfigure.WebFluxTest
import org.springframework.http.MediaType
import org.springframework.test.context.bean.override.mockito.MockitoBean
import org.springframework.test.web.reactive.server.WebTestClient
import org.springframework.test.web.reactive.server.expectBody

@WebFluxTest(UserVehicleController::class)
class MyControllerTests(@Autowired val webClient: WebTestClient) {

	@MockitoBean
	lateinit var userVehicleService: UserVehicleService

	@Test
	fun testExample() {
		given(userVehicleService.getVehicleDetails("sboot"))
			.willReturn(VehicleDetails("Honda", "Civic"))
		webClient.get().uri("/sboot/vehicle").accept(MediaType.TEXT_PLAIN).exchange()
			.expectStatus().isOk
			.expectBody<String>().isEqualTo("Honda Civic")
	}

}
```
:::

::: tip TIP
This setup is only supported by WebFlux applications as using [`WebTestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/reactive/server/WebTestClient.html) in a mocked web application only works with WebFlux at the moment.
:::

::: info NOTE
[`@WebFluxTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/test/autoconfigure/WebFluxTest.html) cannot detect routes registered through the functional web framework.
For testing [`RouterFunction`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/server/RouterFunction.html) beans in the context, consider importing your [`RouterFunction`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/server/RouterFunction.html) yourself by using [`@Import`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Import.html) or by using [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html).
:::

::: info NOTE
[`@WebFluxTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/test/autoconfigure/WebFluxTest.html) cannot detect custom security configuration registered as a [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) of type [`SecurityWebFilterChain`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/server/SecurityWebFilterChain.html).
To include that in your test, you will need to import the configuration that registers the bean by using [`@Import`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Import.html) or by using [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html).
:::

::: tip TIP
Sometimes writing Spring WebFlux tests is not enough; Spring Boot can help you run [full end-to-end tests with an actual server](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.with-running-server).
:::

## 自动配置的Spring MVC测试 {#testing.spring-boot-applications.spring-graphql-tests}

Spring GraphQL offers a dedicated testing support module; you’ll need to add it to your project:

**Maven**

```xml
<dependencies>
	<dependency>
		<groupId>org.springframework.graphql</groupId>
		<artifactId>spring-graphql-test</artifactId>
		<scope>test</scope>
	</dependency>
	<!-- Unless already present in the compile scope -->
	<dependency>
		<groupId>org.springframework.boot</groupId>
		<artifactId>spring-boot-starter-webflux</artifactId>
		<scope>test</scope>
	</dependency>
</dependencies>
```

**Gradle**

```gradle
dependencies {
	testImplementation("org.springframework.graphql:spring-graphql-test")
	// Unless already present in the implementation configuration
	testImplementation("org.springframework.boot:spring-boot-starter-webflux")
}
```

This testing module ships the [GraphQlTester](https://docs.spring.io/spring-graphql/reference/2.0/testing.html#testing.graphqltester).
The tester is heavily used in test, so be sure to become familiar with using it.
There are [`GraphQlTester`](https://docs.spring.io/spring-graphql/docs/2.0.x/api/org/springframework/graphql/test/tester/GraphQlTester.html) variants and Spring Boot will auto-configure them depending on the type of tests:

- the [`ExecutionGraphQlServiceTester`](https://docs.spring.io/spring-graphql/docs/2.0.x/api/org/springframework/graphql/test/tester/ExecutionGraphQlServiceTester.html) performs tests on the server side, without a client nor a transport
- the [`HttpGraphQlTester`](https://docs.spring.io/spring-graphql/docs/2.0.x/api/org/springframework/graphql/test/tester/HttpGraphQlTester.html) performs tests with a client that connects to a server, with or without a live server

Spring Boot helps you to test your [Spring GraphQL Controllers](https://docs.spring.io/spring-graphql/reference/2.0/controllers.html) with the [`@GraphQlTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/graphql/test/autoconfigure/GraphQlTest.html) annotation from the `spring-boot-graphql-test` module.
[`@GraphQlTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/graphql/test/autoconfigure/GraphQlTest.html) auto-configures the Spring GraphQL infrastructure, without any transport nor server being involved.
This limits scanned beans to [`@Controller`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Controller.html), [`@ControllerAdvice`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/ControllerAdvice.html), [`RuntimeWiringConfigurer`](https://docs.spring.io/spring-graphql/docs/2.0.x/api/org/springframework/graphql/execution/RuntimeWiringConfigurer.html), [`JacksonComponent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/JacksonComponent.html), [`@JsonComponent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson2/JsonComponent.html) (deprecated), [`Converter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/convert/converter/Converter.html), [`GenericConverter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/convert/converter/GenericConverter.html), [`DataFetcherExceptionResolver`](https://docs.spring.io/spring-graphql/docs/2.0.x/api/org/springframework/graphql/execution/DataFetcherExceptionResolver.html), [`Instrumentation`](https://javadoc.io/doc/com.graphql-java/graphql-java/25.1/graphql/execution/instrumentation/Instrumentation.html) and [`GraphQlSourceBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/graphql/autoconfigure/GraphQlSourceBuilderCustomizer.html).
Regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned when the [`@GraphQlTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/graphql/test/autoconfigure/GraphQlTest.html) annotation is used.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.

::: tip TIP
A list of the auto-configurations that are enabled by [`@GraphQlTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/graphql/test/autoconfigure/GraphQlTest.html) can be [found in the appendix](/spring/spring-boot/appendix/test-auto-configuration/).
:::

Often, [`@GraphQlTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/graphql/test/autoconfigure/GraphQlTest.html) is limited to a set of controllers and used in combination with the [`@MockitoBean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/context/bean/override/mockito/MockitoBean.html) annotation to provide mock implementations for required collaborators.

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.docs.web.graphql.runtimewiring.GreetingController;
import org.springframework.boot.graphql.test.autoconfigure.GraphQlTest;
import org.springframework.graphql.test.tester.GraphQlTester;

@GraphQlTest(GreetingController.class)
class GreetingControllerTests {

	@Autowired
	private GraphQlTester graphQlTester;

	@Test
	void shouldGreetWithSpecificName() {
		this.graphQlTester.document("{ greeting(name: \"Alice\") } ")
			.execute()
			.path("greeting")
			.entity(String.class)
			.isEqualTo("Hello, Alice!");
	}

	@Test
	void shouldGreetWithDefaultName() {
		this.graphQlTester.document("{ greeting } ")
			.execute()
			.path("greeting")
			.entity(String.class)
			.isEqualTo("Hello, Spring!");
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.docs.web.graphql.runtimewiring.GreetingController
import org.springframework.boot.graphql.test.autoconfigure.GraphQlTest
import org.springframework.graphql.test.tester.GraphQlTester

@GraphQlTest(GreetingController::class)
internal class GreetingControllerTests {

	@Autowired
	lateinit var graphQlTester: GraphQlTester

	@Test
	fun shouldGreetWithSpecificName() {
		graphQlTester.document("{ greeting(name: \"Alice\") } ").execute().path("greeting").entity(String::class.java)
				.isEqualTo("Hello, Alice!")
	}

	@Test
	fun shouldGreetWithDefaultName() {
		graphQlTester.document("{ greeting } ").execute().path("greeting").entity(String::class.java)
				.isEqualTo("Hello, Spring!")
	}

}
```
:::

[`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) tests are full integration tests and involve the entire application.
A [`HttpGraphQlTester`](https://docs.spring.io/spring-graphql/docs/2.0.x/api/org/springframework/graphql/test/tester/HttpGraphQlTester.html) bean can be added by annotating your test class with [`@AutoConfigureHttpGraphQlTester`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/graphql/test/autoconfigure/tester/AutoConfigureHttpGraphQlTester.html) from the `spring-boot-graphql-test` module:

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.graphql.test.autoconfigure.tester.AutoConfigureHttpGraphQlTester;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.graphql.test.tester.HttpGraphQlTester;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureHttpGraphQlTester
class GraphQlIntegrationTests {

	@Test
	void shouldGreetWithSpecificName(@Autowired HttpGraphQlTester graphQlTester) {
		HttpGraphQlTester authenticatedTester = graphQlTester.mutate()
			.webTestClient((client) -> client.defaultHeaders((headers) -> headers.setBasicAuth("admin", "ilovespring")))
			.build();
		authenticatedTester.document("{ greeting(name: \"Alice\") } ")
			.execute()
			.path("greeting")
			.entity(String.class)
			.isEqualTo("Hello, Alice!");
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.graphql.test.autoconfigure.tester.AutoConfigureHttpGraphQlTester
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment
import org.springframework.graphql.test.tester.HttpGraphQlTester
import org.springframework.http.HttpHeaders
import org.springframework.test.web.reactive.server.WebTestClient

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureHttpGraphQlTester
class GraphQlIntegrationTests {

	@Test
	fun shouldGreetWithSpecificName(@Autowired graphQlTester: HttpGraphQlTester) {
		val authenticatedTester = graphQlTester.mutate()
			.webTestClient { client: WebTestClient.Builder ->
				client.defaultHeaders { headers: HttpHeaders ->
					headers.setBasicAuth("admin", "ilovespring")
				}
			}.build()
		authenticatedTester.document("{ greeting(name: \"Alice\") } ").execute()
			.path("greeting").entity(String::class.java).isEqualTo("Hello, Alice!")
	}
}
```
:::

The [`HttpGraphQlTester`](https://docs.spring.io/spring-graphql/docs/2.0.x/api/org/springframework/graphql/test/tester/HttpGraphQlTester.html) bean uses the relevant transport of the integration test.
When using a random or defined port, the tester is configured against the live server.
To bind the tester to `MockMvc`, make sure to annotate your test class with [`@AutoConfigureMockMvc`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/test/autoconfigure/AutoConfigureMockMvc.html).

## 自动配置的Data JPA测试 {#testing.spring-boot-applications.autoconfigured-spring-data-cassandra}

You can use [`@DataCassandraTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/cassandra/test/autoconfigure/DataCassandraTest.html) from the `spring-boot-data-cassandra-test` module to test Data Cassandra applications.
By default, it configures a [`CassandraTemplate`](https://docs.spring.io/spring-data/cassandra/reference/2026.0.3/api/java/org/springframework/data/cassandra/core/CassandraTemplate.html), scans for [`@Table`](https://docs.spring.io/spring-data/cassandra/reference/2026.0.3/api/java/org/springframework/data/cassandra/core/mapping/Table.html) classes, and configures Spring Data Cassandra repositories.
Regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned when the [`@DataCassandraTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/cassandra/test/autoconfigure/DataCassandraTest.html) annotation is used.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.
(For more about using Cassandra with Spring Boot, see [Cassandra](/spring/spring-boot/reference/data/nosql#data.nosql.cassandra).)

::: tip TIP
A list of the auto-configuration settings that are enabled by [`@DataCassandraTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/cassandra/test/autoconfigure/DataCassandraTest.html) can be [found in the appendix](/spring/spring-boot/appendix/test-auto-configuration/).
:::

The following example shows a typical setup for using Cassandra tests in Spring Boot:

::: code-group
```java [Java]
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.cassandra.test.autoconfigure.DataCassandraTest;

@DataCassandraTest
class MyDataCassandraTests {

	@Autowired
	@SuppressWarnings("unused")
	private SomeRepository repository;

}
```

```kotlin [Kotlin]
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.data.cassandra.test.autoconfigure.DataCassandraTest

@DataCassandraTest
class MyDataCassandraTests(@Autowired val repository: SomeRepository)
```
:::

## 自动配置的Data JPA测试 {#testing.spring-boot-applications.autoconfigured-spring-data-couchbase}

You can use [`@DataCouchbaseTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/couchbase/test/autoconfigure/DataCouchbaseTest.html) from the `spring-boot-data-couchbase-test` module to test Data Couchbase applications.
By default, it configures a [`CouchbaseTemplate`](https://docs.spring.io/spring-data/couchbase/reference/2026.0.3/api/java/org/springframework/data/couchbase/core/CouchbaseTemplate.html) or [`ReactiveCouchbaseTemplate`](https://docs.spring.io/spring-data/couchbase/reference/2026.0.3/api/java/org/springframework/data/couchbase/core/ReactiveCouchbaseTemplate.html), scans for [`@Document`](https://docs.spring.io/spring-data/couchbase/reference/2026.0.3/api/java/org/springframework/data/couchbase/core/mapping/Document.html) classes, and configures Spring Data Couchbase repositories.
Regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned when the [`@DataCouchbaseTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/couchbase/test/autoconfigure/DataCouchbaseTest.html) annotation is used.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.
(For more about using Couchbase with Spring Boot, see [Couchbase](/spring/spring-boot/reference/data/nosql#data.nosql.couchbase), earlier in this chapter.)

::: tip TIP
A list of the auto-configuration settings that are enabled by [`@DataCouchbaseTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/couchbase/test/autoconfigure/DataCouchbaseTest.html) can be [found in the appendix](/spring/spring-boot/appendix/test-auto-configuration/).
:::

The following example shows a typical setup for using Couchbase tests in Spring Boot:

::: code-group
```java [Java]
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.couchbase.test.autoconfigure.DataCouchbaseTest;

@DataCouchbaseTest
class MyDataCouchbaseTests {

	@Autowired
	@SuppressWarnings("unused")
	private SomeRepository repository;

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.data.couchbase.test.autoconfigure.DataCouchbaseTest

@DataCouchbaseTest
class MyDataCouchbaseTests(@Autowired val repository: SomeRepository) {

	// ...

}
```
:::

## 自动配置的Data JPA测试 {#testing.spring-boot-applications.autoconfigured-spring-data-elasticsearch}

You can use [`@DataElasticsearchTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/elasticsearch/test/autoconfigure/DataElasticsearchTest.html) from the `spring-boot-data-elasticsearch-test` module to test Data Elasticsearch applications.
By default, it configures an [`ElasticsearchTemplate`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/client/elc/ElasticsearchTemplate.html), scans for [`@Document`](https://docs.spring.io/spring-data/elasticsearch/reference/2026.0.3/api/java/org/springframework/data/elasticsearch/annotations/Document.html) classes, and configures Spring Data Elasticsearch repositories.
Regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned when the [`@DataElasticsearchTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/elasticsearch/test/autoconfigure/DataElasticsearchTest.html) annotation is used.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.
(For more about using Elasticsearch with Spring Boot, see [Elasticsearch](/spring/spring-boot/reference/data/nosql#data.nosql.elasticsearch), earlier in this chapter.)

::: tip TIP
A list of the auto-configuration settings that are enabled by [`@DataElasticsearchTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/elasticsearch/test/autoconfigure/DataElasticsearchTest.html) can be [found in the appendix](/spring/spring-boot/appendix/test-auto-configuration/).
:::

The following example shows a typical setup for using Elasticsearch tests in Spring Boot:

::: code-group
```java [Java]
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.elasticsearch.test.autoconfigure.DataElasticsearchTest;

@DataElasticsearchTest
class MyDataElasticsearchTests {

	@Autowired
	@SuppressWarnings("unused")
	private SomeRepository repository;

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.data.elasticsearch.test.autoconfigure.DataElasticsearchTest

@DataElasticsearchTest
class MyDataElasticsearchTests(@Autowired val repository: SomeRepository) {

	// ...

}
```
:::

## 自动配置的Data JPA测试 {#testing.spring-boot-applications.autoconfigured-spring-data-jpa}

You can use the [`@DataJpaTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/jpa/test/autoconfigure/DataJpaTest.html) annotation from the `spring-boot-data-jpa-test` module to test Data JPA applications.
By default, it scans for [`@Entity`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/Entity.html) classes and configures Spring Data JPA repositories.
If an embedded database is available on the classpath, it configures one as well.
SQL queries are logged by default by setting the `spring.jpa.show-sql` property to `true`.
This can be disabled using the `showSql` attribute of the annotation.

Regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned when the [`@DataJpaTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/jpa/test/autoconfigure/DataJpaTest.html) annotation is used.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.

::: tip TIP
在[附录](/spring/spring-boot/appendix/test-auto-configuration/#appendix.test-auto-configuration)中可以查看[`@DataJpaTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/jpa/test/autoconfigure/DataJpaTest.html)开启的自动配置列表。
:::

By default, data JPA tests are transactional and roll back at the end of each test.
See the [relevant section](https://docs.spring.io/spring-framework/reference/7.0/testing/testcontext-framework/tx.html#testcontext-tx-enabling-transactions) in the Spring Framework Reference Documentation for more details.
If that is not what you want, you can disable transaction management for a test or for the whole class as follows:

::: code-group
```java [Java]
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@DataJpaTest
@Transactional(propagation = Propagation.NOT_SUPPORTED)
class MyNonTransactionalTests {

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest
import org.springframework.transaction.annotation.Propagation
import org.springframework.transaction.annotation.Transactional

@DataJpaTest
@Transactional(propagation = Propagation.NOT_SUPPORTED)
class MyNonTransactionalTests {

	// ...

}
```
:::

Data JPA tests may also inject a [`TestEntityManager`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jpa/test/autoconfigure/TestEntityManager.html) bean, which provides an alternative to the standard JPA [`EntityManager`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManager.html) that is specifically designed for tests.

::: tip TIP
[`TestEntityManager`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jpa/test/autoconfigure/TestEntityManager.html) can also be auto-configured to any of your Spring-based test class by adding [`@AutoConfigureTestEntityManager`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jpa/test/autoconfigure/AutoConfigureTestEntityManager.html).
When doing so, make sure that your test is running in a transaction, for instance by adding  [`@Transactional`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/transaction/annotation/Transactional.html) on your test class or method.
:::

A [`JdbcTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/JdbcTemplate.html) is also available if you need that.
The following example shows the [`@DataJpaTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/jpa/test/autoconfigure/DataJpaTest.html) annotation in use:

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class MyRepositoryTests {

	@Autowired
	private TestEntityManager entityManager;

	@Autowired
	private UserRepository repository;

	@Test
	void testExample() {
		this.entityManager.persist(new User("sboot", "1234"));
		User user = this.repository.findByUsername("sboot");
		assertThat(user.getUsername()).isEqualTo("sboot");
		assertThat(user.getEmployeeNumber()).isEqualTo("1234");
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager

@DataJpaTest
class MyRepositoryTests(@Autowired val entityManager: TestEntityManager, @Autowired val repository: UserRepository) {

	@Test
	fun testExample() {
		entityManager.persist(User("sboot", "1234"))
		val user = repository.findByUsername("sboot")
		assertThat(user?.username).isEqualTo("sboot")
		assertThat(user?.employeeNumber).isEqualTo("1234")
	}

}
```
:::

对于测试来说，内存型的内嵌数据库通常是足够的，因为它们既快又不需要任何安装。如果比较喜欢在真实数据库上运行测试，你可以使用[`@AutoConfigureTestDatabase`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/test/autoconfigure/AutoConfigureTestDatabase.html)注解：

::: code-group
```java [Java]
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase.Replace;

@DataJpaTest
@AutoConfigureTestDatabase(replace = Replace.NONE)
class MyRepositoryTests {

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
class MyRepositoryTests {

	// ...

}
```
:::

## 自动配置测试 {#testing.spring-boot-applications.autoconfigured-jdbc}

[`@JdbcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/test/autoconfigure/JdbcTest.html) from the `spring-boot-jdbc-test` module is similar to [`@DataJdbcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/jdbc/test/autoconfigure/DataJdbcTest.html) but is for tests that only require a [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) and do not use Spring Data JDBC.
By default, it configures an in-memory embedded database and a [`JdbcTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/JdbcTemplate.html).
Regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned when the [`@JdbcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/test/autoconfigure/JdbcTest.html) annotation is used.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.

::: tip TIP
A list of the auto-configurations that are enabled by [`@JdbcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/test/autoconfigure/JdbcTest.html) can be [found in the appendix](/spring/spring-boot/appendix/test-auto-configuration/).
:::

By default, JDBC tests are transactional and roll back at the end of each test.
See the [relevant section](https://docs.spring.io/spring-framework/reference/7.0/testing/testcontext-framework/tx.html#testcontext-tx-enabling-transactions) in the Spring Framework Reference Documentation for more details.
If that is not what you want, you can disable transaction management for a test or for the whole class, as follows:

::: code-group
```java [Java]
import org.springframework.boot.jdbc.test.autoconfigure.JdbcTest;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@JdbcTest
@Transactional(propagation = Propagation.NOT_SUPPORTED)
class MyTransactionalTests {

}
```

```kotlin [Kotlin]
import org.springframework.boot.jdbc.test.autoconfigure.JdbcTest
import org.springframework.transaction.annotation.Propagation
import org.springframework.transaction.annotation.Transactional

@JdbcTest
@Transactional(propagation = Propagation.NOT_SUPPORTED)
class MyTransactionalTests
```
:::

If you prefer your test to run against a real database, you can use the [`@AutoConfigureTestDatabase`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/test/autoconfigure/AutoConfigureTestDatabase.html) annotation in the same way as for [`@DataJpaTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/jpa/test/autoconfigure/DataJpaTest.html).
(See [Auto-configured Data JPA Tests](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.autoconfigured-spring-data-jpa).)

## 自动配置的Data JPA测试 {#testing.spring-boot-applications.autoconfigured-spring-data-jdbc}

[`@DataJdbcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/jdbc/test/autoconfigure/DataJdbcTest.html) from the `spring-boot-data-jdbc-test` module is similar to [`@JdbcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/test/autoconfigure/JdbcTest.html) but is for tests that use Spring Data JDBC repositories.
By default, it configures an in-memory embedded database, a [`JdbcTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/JdbcTemplate.html), and Spring Data JDBC repositories.
Only [`AbstractJdbcConfiguration`](https://docs.spring.io/spring-data/relational/reference/2026.0.3/api/java/org/springframework/data/jdbc/repository/config/AbstractJdbcConfiguration.html) subclasses are scanned when the [`@DataJdbcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/jdbc/test/autoconfigure/DataJdbcTest.html) annotation is used, regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.

::: tip TIP
A list of the auto-configurations that are enabled by [`@DataJdbcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/jdbc/test/autoconfigure/DataJdbcTest.html) can be [found in the appendix](/spring/spring-boot/appendix/test-auto-configuration/).
:::

By default, Data JDBC tests are transactional and roll back at the end of each test.
See the [relevant section](https://docs.spring.io/spring-framework/reference/7.0/testing/testcontext-framework/tx.html#testcontext-tx-enabling-transactions) in the Spring Framework Reference Documentation for more details.
If that is not what you want, you can disable transaction management for a test or for the whole test class as [shown in the JDBC example](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.autoconfigured-jdbc).

If you prefer your test to run against a real database, you can use the [`@AutoConfigureTestDatabase`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/test/autoconfigure/AutoConfigureTestDatabase.html) annotation in the same way as for [`@DataJpaTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/jpa/test/autoconfigure/DataJpaTest.html).
(See [Auto-configured Data JPA Tests](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.autoconfigured-spring-data-jpa).)

## 自动配置的Data JPA测试 {#testing.spring-boot-applications.autoconfigured-spring-data-r2dbc}

[`@DataR2dbcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/r2dbc/test/autoconfigure/DataR2dbcTest.html) from the `spring-boot-data-r2dbc-test` module is similar to [`@DataJdbcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/jdbc/test/autoconfigure/DataJdbcTest.html) but is for tests that use Spring Data R2DBC repositories.
By default, it configures an in-memory embedded database, an [`R2dbcEntityTemplate`](https://docs.spring.io/spring-data/relational/reference/2026.0.3/api/java/org/springframework/data/r2dbc/core/R2dbcEntityTemplate.html), and Spring Data R2DBC repositories.
Regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned when the [`@DataR2dbcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/r2dbc/test/autoconfigure/DataR2dbcTest.html) annotation is used.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.

::: tip TIP
A list of the auto-configurations that are enabled by [`@DataR2dbcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/r2dbc/test/autoconfigure/DataR2dbcTest.html) can be [found in the appendix](/spring/spring-boot/appendix/test-auto-configuration/).
:::

By default, Data R2DBC tests are not transactional.

If you prefer your test to run against a real database, you can use the [`@AutoConfigureTestDatabase`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/test/autoconfigure/AutoConfigureTestDatabase.html) annotation in the same way as for [`@DataJpaTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/jpa/test/autoconfigure/DataJpaTest.html).
(See [Auto-configured Data JPA Tests](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.autoconfigured-spring-data-jpa).)

## 自动配置测试 {#testing.spring-boot-applications.autoconfigured-jooq}

You can use [`@JooqTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jooq/test/autoconfigure/JooqTest.html) from `spring-boot-jooq-test` in a similar fashion as [`@JdbcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/test/autoconfigure/JdbcTest.html) but for jOOQ-related tests.
As jOOQ relies heavily on a Java-based schema that corresponds with the database schema, the existing [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) is used.
If you want to replace it with an in-memory database, you can use [`@AutoConfigureTestDatabase`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/test/autoconfigure/AutoConfigureTestDatabase.html) to override those settings.
(For more about using jOOQ with Spring Boot, see [Using jOOQ](/spring/spring-boot/reference/data/sql#data.sql.jooq).)
Regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned when the [`@JooqTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jooq/test/autoconfigure/JooqTest.html) annotation is used.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.

::: tip TIP
A list of the auto-configurations that are enabled by [`@JooqTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jooq/test/autoconfigure/JooqTest.html) can be [found in the appendix](/spring/spring-boot/appendix/test-auto-configuration/).
:::

[`@JooqTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jooq/test/autoconfigure/JooqTest.html) configures a [`DSLContext`](https://www.jooq.org/javadoc/3.21.9/org/jooq/DSLContext.html).
The following example shows the [`@JooqTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jooq/test/autoconfigure/JooqTest.html) annotation in use:

::: code-group
```java [Java]
import org.jooq.DSLContext;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.jooq.test.autoconfigure.JooqTest;

@JooqTest
class MyJooqTests {

	@Autowired
	@SuppressWarnings("unused")
	private DSLContext dslContext;

	// ...

}
```

```kotlin [Kotlin]
import org.jooq.DSLContext
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.jooq.test.autoconfigure.JooqTest

@JooqTest
class MyJooqTests(@Autowired val dslContext: DSLContext) {

	// ...

}
```
:::

JOOQ tests are transactional and roll back at the end of each test by default.
If that is not what you want, you can disable transaction management for a test or for the whole test class as [shown in the JDBC example](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.autoconfigured-jdbc).

## 自动配置的Data JPA测试 {#testing.spring-boot-applications.autoconfigured-spring-data-mongodb}

You can use [`@DataMongoTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/mongodb/test/autoconfigure/DataMongoTest.html) from the `spring-boot-data-mongodb-test` module to test MongoDB applications.
By default, it configures a [`MongoTemplate`](https://docs.spring.io/spring-data/mongodb/reference/2026.0.3/api/java/org/springframework/data/mongodb/core/MongoTemplate.html), scans for [`@Document`](https://docs.spring.io/spring-data/mongodb/reference/2026.0.3/api/java/org/springframework/data/mongodb/core/mapping/Document.html) classes, and configures Spring Data MongoDB repositories.
Regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned when the [`@DataMongoTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/mongodb/test/autoconfigure/DataMongoTest.html) annotation is used.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.
(For more about using MongoDB with Spring Boot, see [MongoDB](/spring/spring-boot/reference/data/nosql#data.nosql.mongodb).)

::: tip TIP
A list of the auto-configuration settings that are enabled by [`@DataMongoTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/mongodb/test/autoconfigure/DataMongoTest.html) can be [found in the appendix](/spring/spring-boot/appendix/test-auto-configuration/).
:::

The following class shows the [`@DataMongoTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/mongodb/test/autoconfigure/DataMongoTest.html) annotation in use:

::: code-group
```java [Java]
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.mongodb.test.autoconfigure.DataMongoTest;
import org.springframework.data.mongodb.core.MongoTemplate;

@DataMongoTest
class MyDataMongoDbTests {

	@Autowired
	@SuppressWarnings("unused")
	private MongoTemplate mongoTemplate;

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.data.mongodb.test.autoconfigure.DataMongoTest
import org.springframework.data.mongodb.core.MongoTemplate

@DataMongoTest
class MyDataMongoDbTests(@Autowired val mongoTemplate: MongoTemplate) {

	// ...

}
```
:::

## 自动配置的Data JPA测试 {#testing.spring-boot-applications.autoconfigured-spring-data-neo4j}

You can use [`@DataNeo4jTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/neo4j/test/autoconfigure/DataNeo4jTest.html) from the `spring-boot-data-neo4j-test` module to test Neo4j applications.
By default, it scans for [`@Node`](https://docs.spring.io/spring-data/neo4j/reference/2026.0.3/api/java/org/springframework/data/neo4j/core/schema/Node.html) classes, and configures Spring Data Neo4j repositories.
Regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned when the [`@DataNeo4jTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/neo4j/test/autoconfigure/DataNeo4jTest.html) annotation is used.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.
(For more about using Neo4J with Spring Boot, see [Neo4j](/spring/spring-boot/reference/data/nosql#data.nosql.neo4j).)

::: tip TIP
A list of the auto-configuration settings that are enabled by [`@DataNeo4jTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/neo4j/test/autoconfigure/DataNeo4jTest.html) can be [found in the appendix](/spring/spring-boot/appendix/test-auto-configuration/).
:::

The following example shows a typical setup for using Neo4J tests in Spring Boot:

::: code-group
```java [Java]
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.neo4j.test.autoconfigure.DataNeo4jTest;

@DataNeo4jTest
class MyDataNeo4jTests {

	@Autowired
	@SuppressWarnings("unused")
	private SomeRepository repository;

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.data.neo4j.test.autoconfigure.DataNeo4jTest

@DataNeo4jTest
class MyDataNeo4jTests(@Autowired val repository: SomeRepository) {

	// ...

}
```
:::

By default, Data Neo4j tests are transactional and roll back at the end of each test.
See the [relevant section](https://docs.spring.io/spring-framework/reference/7.0/testing/testcontext-framework/tx.html#testcontext-tx-enabling-transactions) in the Spring Framework Reference Documentation for more details.
If that is not what you want, you can disable transaction management for a test or for the whole class, as follows:

::: code-group
```java [Java]
import org.springframework.boot.data.neo4j.test.autoconfigure.DataNeo4jTest;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@DataNeo4jTest
@Transactional(propagation = Propagation.NOT_SUPPORTED)
class MyDataNeo4jTests {

}
```

```kotlin [Kotlin]
import org.springframework.boot.data.neo4j.test.autoconfigure.DataNeo4jTest
import org.springframework.transaction.annotation.Propagation
import org.springframework.transaction.annotation.Transactional

@DataNeo4jTest
@Transactional(propagation = Propagation.NOT_SUPPORTED)
class MyDataNeo4jTests
```
:::

::: info NOTE
Transactional tests are not supported with reactive access.
If you are using this style, you must configure [`@DataNeo4jTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/neo4j/test/autoconfigure/DataNeo4jTest.html) tests as described above.
:::

## 自动配置的Data JPA测试 {#testing.spring-boot-applications.autoconfigured-spring-data-redis}

You can use [`@DataRedisTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/redis/test/autoconfigure/DataRedisTest.html) from the `spring-boot-data-redis-test` module to test Data Redis applications.
By default, it scans for [`@RedisHash`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/core/RedisHash.html) classes and configures Spring Data Redis repositories.
Regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned when the [`@DataRedisTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/redis/test/autoconfigure/DataRedisTest.html) annotation is used.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.
(For more about using Redis with Spring Boot, see [Redis](/spring/spring-boot/reference/data/nosql#data.nosql.redis).)

::: tip TIP
A list of the auto-configuration settings that are enabled by [`@DataRedisTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/redis/test/autoconfigure/DataRedisTest.html) can be [found in the appendix](/spring/spring-boot/appendix/test-auto-configuration/).
:::

The following example shows the [`@DataRedisTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/redis/test/autoconfigure/DataRedisTest.html) annotation in use:

::: code-group
```java [Java]
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.redis.test.autoconfigure.DataRedisTest;

@DataRedisTest
class MyDataRedisTests {

	@Autowired
	@SuppressWarnings("unused")
	private SomeRepository repository;

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.data.redis.test.autoconfigure.DataRedisTest

@DataRedisTest
class MyDataRedisTests(@Autowired val repository: SomeRepository) {

	// ...

}
```
:::

## 自动配置的Data JPA测试 {#testing.spring-boot-applications.autoconfigured-spring-data-ldap}

You can use [`@DataLdapTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/ldap/test/autoconfigure/DataLdapTest.html) to test Data LDAP applications.
By default, it configures an in-memory embedded LDAP (if available), configures an [`LdapTemplate`](https://docs.spring.io/spring-ldap/docs/4.1.x/api/org/springframework/ldap/core/LdapTemplate.html), scans for [`@Entry`](https://docs.spring.io/spring-ldap/docs/4.1.x/api/org/springframework/ldap/odm/annotations/Entry.html) classes, and configures Spring Data LDAP repositories.
Regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned when the [`@DataLdapTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/ldap/test/autoconfigure/DataLdapTest.html) annotation is used.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.
(For more about using LDAP with Spring Boot, see [LDAP](/spring/spring-boot/reference/data/nosql#data.nosql.ldap).)

::: tip TIP
A list of the auto-configuration settings that are enabled by [`@DataLdapTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/ldap/test/autoconfigure/DataLdapTest.html) can be [found in the appendix](/spring/spring-boot/appendix/test-auto-configuration/).
:::

The following example shows the [`@DataLdapTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/ldap/test/autoconfigure/DataLdapTest.html) annotation in use:

::: code-group
```java [Java]
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.ldap.test.autoconfigure.DataLdapTest;
import org.springframework.ldap.core.LdapTemplate;

@DataLdapTest
class MyDataLdapTests {

	@Autowired
	@SuppressWarnings("unused")
	private LdapTemplate ldapTemplate;

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.data.ldap.test.autoconfigure.DataLdapTest
import org.springframework.ldap.core.LdapTemplate

@DataLdapTest
class MyDataLdapTests(@Autowired val ldapTemplate: LdapTemplate) {

	// ...

}
```
:::

In-memory embedded LDAP generally works well for tests, since it is fast and does not require any developer installation.
If, however, you prefer to run tests against a real LDAP server, you should exclude the embedded LDAP auto-configuration, as shown in the following example:

::: code-group
```java [Java]
import org.springframework.boot.data.ldap.test.autoconfigure.DataLdapTest;
import org.springframework.boot.ldap.autoconfigure.embedded.EmbeddedLdapAutoConfiguration;

@DataLdapTest(excludeAutoConfiguration = EmbeddedLdapAutoConfiguration.class)
class MyDataLdapTests {

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.boot.ldap.autoconfigure.embedded.EmbeddedLdapAutoConfiguration
import org.springframework.boot.data.ldap.test.autoconfigure.DataLdapTest

@DataLdapTest(excludeAutoConfiguration = [EmbeddedLdapAutoConfiguration::class])
class MyDataLdapTests {

	// ...

}
```
:::

## 自动配置的REST客户端 {#testing.spring-boot-applications.autoconfigured-rest-client}

You can use the [`@RestClientTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/test/autoconfigure/RestClientTest.html) annotation from the `spring-boot-restclient-test` module to test REST clients.
By default, it auto-configures Jackson, GSON, and Jsonb support, configures a [`RestTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateBuilder.html) and a [`RestClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient$Builder.html), and adds support for [`MockRestServiceServer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/client/MockRestServiceServer.html).
Regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned when the [`@RestClientTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/test/autoconfigure/RestClientTest.html) annotation is used.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.

::: tip TIP
在[附录](/spring/spring-boot/appendix/test-auto-configuration/#appendix.test-auto-configuration)中可以查看[`@RestClientTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/test/autoconfigure/RestClientTest.html)启用的自动配置列表。
:::

The specific beans that you want to test should be specified by using the `value` or `components` attribute of [`@RestClientTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/test/autoconfigure/RestClientTest.html).

When using a [`RestTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateBuilder.html) in the beans under test and `RestTemplateBuilder.baseUri(String baseUri)` has been called when building the [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html), then the base URI should be omitted from the [`MockRestServiceServer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/client/MockRestServiceServer.html) expectations as shown in the following example:

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.restclient.test.autoconfigure.RestClientTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

@RestClientTest(org.springframework.boot.docs.testing.springbootapplications.autoconfiguredrestclient.RemoteVehicleDetailsService.class)
class MyRestTemplateServiceTests {

	@Autowired
	private RemoteVehicleDetailsService service;

	@Autowired
	private MockRestServiceServer server;

	@Test
	void getVehicleDetailsWhenResultIsSuccessShouldReturnDetails() {
		this.server.expect(requestTo("/greet/details")).andRespond(withSuccess("hello", MediaType.TEXT_PLAIN));
		String greeting = this.service.callRestService();
		assertThat(greeting).isEqualTo("hello");
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.restclient.test.autoconfigure.RestClientTest
import org.springframework.http.MediaType
import org.springframework.test.web.client.MockRestServiceServer
import org.springframework.test.web.client.match.MockRestRequestMatchers
import org.springframework.test.web.client.response.MockRestResponseCreators

@RestClientTest(RemoteVehicleDetailsService::class)
class MyRestTemplateServiceTests(
	@Autowired val service: RemoteVehicleDetailsService,
	@Autowired val server: MockRestServiceServer) {

	@Test
	fun getVehicleDetailsWhenResultIsSuccessShouldReturnDetails() {
		server.expect(MockRestRequestMatchers.requestTo("/greet/details"))
			.andRespond(MockRestResponseCreators.withSuccess("hello", MediaType.TEXT_PLAIN))
		val greeting = service.callRestService()
		assertThat(greeting).isEqualTo("hello")
	}

}
```
:::

When using a [`RestClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient$Builder.html) in the beans under test, or when using a [`RestTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateBuilder.html) without calling `baseUri(String baseUri)`, the full URI must be used in the [`MockRestServiceServer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/client/MockRestServiceServer.html) expectations as shown in the following example:

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.restclient.test.autoconfigure.RestClientTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

@RestClientTest(RemoteVehicleDetailsService.class)
class MyRestClientServiceTests {

	@Autowired
	private RemoteVehicleDetailsService service;

	@Autowired
	private MockRestServiceServer server;

	@Test
	void getVehicleDetailsWhenResultIsSuccessShouldReturnDetails() {
		this.server.expect(requestTo("https://example.com/greet/details"))
			.andRespond(withSuccess("hello", MediaType.TEXT_PLAIN));
		String greeting = this.service.callRestService();
		assertThat(greeting).isEqualTo("hello");
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.restclient.test.autoconfigure.RestClientTest
import org.springframework.http.MediaType
import org.springframework.test.web.client.MockRestServiceServer
import org.springframework.test.web.client.match.MockRestRequestMatchers
import org.springframework.test.web.client.response.MockRestResponseCreators

@RestClientTest(RemoteVehicleDetailsService::class)
class MyRestClientServiceTests(
	@Autowired val service: RemoteVehicleDetailsService,
	@Autowired val server: MockRestServiceServer) {

	@Test
	fun getVehicleDetailsWhenResultIsSuccessShouldReturnDetails() {
		server.expect(MockRestRequestMatchers.requestTo("https://example.com/greet/details"))
			.andRespond(MockRestResponseCreators.withSuccess("hello", MediaType.TEXT_PLAIN))
		val greeting = service.callRestService()
		assertThat(greeting).isEqualTo("hello")
	}

}
```
:::

## 自动配置的REST客户端 {#testing.spring-boot-applications.autoconfigured-web-client}

You can use the [`@WebClientTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webclient/test/autoconfigure/WebClientTest.html) annotation from the `spring-boot-webclient-test` module to test code that uses `WebClient`.
By default, it auto-configures Jackson, GSON, and Jsonb support, and configures a [`WebClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient$Builder.html).
Regular [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) and [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans are not scanned when the [`@WebClientTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webclient/test/autoconfigure/WebClientTest.html) annotation is used.
[`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) can be used to include [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans.

::: tip TIP
A list of the auto-configuration settings that are enabled by [`@WebClientTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webclient/test/autoconfigure/WebClientTest.html) can be [found in the appendix](/spring/spring-boot/appendix/test-auto-configuration/).
:::

The specific beans that you want to test should be specified by using the `value` or `components` attribute of [`@WebClientTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webclient/test/autoconfigure/WebClientTest.html).

## 自动配置的Spring REST Docs测试 {#testing.spring-boot-applications.autoconfigured-spring-restdocs}

You can use the [`@AutoConfigureRestDocs`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restdocs/test/autoconfigure/AutoConfigureRestDocs.html) annotation from the \`spring-boot-restdocs- module to use [Spring REST Docs](https://spring.io/projects/spring-restdocs) in your tests with Mock MVC or WebTestClient.
It removes the need for the JUnit extension in Spring REST Docs.

[`@AutoConfigureRestDocs`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restdocs/test/autoconfigure/AutoConfigureRestDocs.html) can be used to override the default output directory (`target/generated-snippets` if you are using Maven or `build/generated-snippets` if you are using Gradle).
It can also be used to configure the host, scheme, and port that appears in any documented URIs.

### 自动配置的Spring REST Docs测试 {#testing.spring-boot-applications.autoconfigured-spring-restdocs.with-mock-mvc}

[`@AutoConfigureRestDocs`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restdocs/test/autoconfigure/AutoConfigureRestDocs.html) customizes the [`MockMvc`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/MockMvc.html) bean to use Spring REST Docs when testing servlet-based web applications.
You can inject it by using [`@Autowired`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Autowired.html) and use it in your tests as you normally would when using Mock MVC and Spring REST Docs, as shown in the following example:

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.restdocs.test.autoconfigure.AutoConfigureRestDocs;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.restdocs.mockmvc.MockMvcRestDocumentation.document;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(UserController.class)
@AutoConfigureRestDocs
class MyUserDocumentationTests {

	@Autowired
	private MockMvc mvc;

	@Test
	void listUsers() throws Exception {
		this.mvc.perform(get("/users").accept(MediaType.TEXT_PLAIN))
			.andExpect(status().isOk())
			.andDo(document("list-users"));
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.docs.testing.springbootapplications.autoconfiguredspringrestdocs.withmockmvc.UserController
import org.springframework.boot.restdocs.test.autoconfigure.AutoConfigureRestDocs
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest
import org.springframework.http.MediaType
import org.springframework.restdocs.mockmvc.MockMvcRestDocumentation
import org.springframework.test.web.servlet.MockMvc
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders
import org.springframework.test.web.servlet.result.MockMvcResultMatchers

@WebMvcTest(UserController::class)
@AutoConfigureRestDocs
class MyUserDocumentationTests(@Autowired val mvc: MockMvc) {

	@Test
	fun listUsers() {
		mvc.perform(MockMvcRequestBuilders.get("/users").accept(MediaType.TEXT_PLAIN))
			.andExpect(MockMvcResultMatchers.status().isOk)
			.andDo(MockMvcRestDocumentation.document("list-users"))
	}

}
```
:::

If you prefer to use the AssertJ integration, [`MockMvcTester`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/assertj/MockMvcTester.html) is available as well, as shown in the following example:

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.restdocs.test.autoconfigure.AutoConfigureRestDocs;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.restdocs.mockmvc.MockMvcRestDocumentation.document;

@WebMvcTest(UserController.class)
@AutoConfigureRestDocs
class MyUserDocumentationTests {

	@Autowired
	private MockMvcTester mvc;

	@Test
	void listUsers() {
		assertThat(this.mvc.get().uri("/users").accept(MediaType.TEXT_PLAIN)).hasStatusOk()
			.apply(document("list-users"));
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.docs.testing.springbootapplications.autoconfiguredspringrestdocs.withmockmvc.UserController
import org.springframework.boot.restdocs.test.autoconfigure.AutoConfigureRestDocs
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest
import org.springframework.http.MediaType
import org.springframework.restdocs.mockmvc.MockMvcRestDocumentation
import org.springframework.test.web.servlet.assertj.MockMvcTester

@WebMvcTest(UserController::class)
@AutoConfigureRestDocs
class MyUserDocumentationTests(@Autowired val mvc: MockMvcTester) {

	@Test
	fun listUsers() {
		assertThat(mvc.get().uri("/users").accept(MediaType.TEXT_PLAIN))
				.hasStatusOk().apply(MockMvcRestDocumentation.document("list-users"))
	}

}
```
:::

Both reuses the same [`MockMvc`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/MockMvc.html) instance behind the scenes so any configuration to it applies to both.

If you require more control over Spring REST Docs configuration than offered by the attributes of [`@AutoConfigureRestDocs`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restdocs/test/autoconfigure/AutoConfigureRestDocs.html), you can use a [`RestDocsMockMvcConfigurationCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restdocs/test/autoconfigure/RestDocsMockMvcConfigurationCustomizer.html) bean, as shown in the following example:

::: code-group
```java [Java]
import org.springframework.boot.restdocs.test.autoconfigure.RestDocsMockMvcConfigurationCustomizer;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.restdocs.mockmvc.MockMvcRestDocumentationConfigurer;
import org.springframework.restdocs.templates.TemplateFormats;

@TestConfiguration(proxyBeanMethods = false)
public class MyRestDocsConfiguration implements RestDocsMockMvcConfigurationCustomizer {

	@Override
	public void customize(MockMvcRestDocumentationConfigurer configurer) {
		configurer.snippets().withTemplateFormat(TemplateFormats.markdown());
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.restdocs.test.autoconfigure.RestDocsMockMvcConfigurationCustomizer
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.restdocs.mockmvc.MockMvcRestDocumentationConfigurer
import org.springframework.restdocs.templates.TemplateFormats

@TestConfiguration(proxyBeanMethods = false)
class MyRestDocsConfiguration : RestDocsMockMvcConfigurationCustomizer {

	override fun customize(configurer: MockMvcRestDocumentationConfigurer) {
		configurer.snippets().withTemplateFormat(TemplateFormats.markdown())
	}

}
```
:::

如果想充分利用Spring REST Docs对参数化输出目录的支持，你可以创建一个[`RestDocumentationResultHandler`](https://docs.spring.io/spring-restdocs/docs/4.0.x/api/org/springframework/restdocs/mockmvc/RestDocumentationResultHandler.html) bean，自动配置将使用它调用`alwaysDo`方法，进而促使每个[`MockMvc`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/MockMvc.html)调用都会自动产生默认片段：

::: code-group
```java [Java]
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.restdocs.mockmvc.MockMvcRestDocumentation;
import org.springframework.restdocs.mockmvc.RestDocumentationResultHandler;

@TestConfiguration(proxyBeanMethods = false)
public class MyResultHandlerConfiguration {

	@Bean
	public RestDocumentationResultHandler restDocumentation() {
		return MockMvcRestDocumentation.document("{method-name}");
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.context.annotation.Bean
import org.springframework.restdocs.mockmvc.MockMvcRestDocumentation
import org.springframework.restdocs.mockmvc.RestDocumentationResultHandler

@TestConfiguration(proxyBeanMethods = false)
class MyResultHandlerConfiguration {

	@Bean
	fun restDocumentation(): RestDocumentationResultHandler {
		return MockMvcRestDocumentation.document("{method-name}")
	}

}
```
:::

### 自动配置的Spring REST Docs测试 {#testing.spring-boot-applications.autoconfigured-spring-restdocs.with-web-test-client}

[`@AutoConfigureRestDocs`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restdocs/test/autoconfigure/AutoConfigureRestDocs.html) can also be used with [`WebTestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/reactive/server/WebTestClient.html) when testing reactive web applications.
You can inject it by using [`@Autowired`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Autowired.html) and use it in your tests as you normally would when using [`@WebFluxTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/test/autoconfigure/WebFluxTest.html) and Spring REST Docs, as shown in the following example:

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.restdocs.test.autoconfigure.AutoConfigureRestDocs;
import org.springframework.boot.webflux.test.autoconfigure.WebFluxTest;
import org.springframework.test.web.reactive.server.WebTestClient;

import static org.springframework.restdocs.webtestclient.WebTestClientRestDocumentation.document;

@WebFluxTest
@AutoConfigureRestDocs
class MyUsersDocumentationTests {

	@Autowired
	private WebTestClient webTestClient;

	@Test
	void listUsers() {
		this.webTestClient
			.get().uri("/")
		.exchange()
		.expectStatus()
			.isOk()
		.expectBody()
			.consumeWith(document("list-users"));
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.restdocs.test.autoconfigure.AutoConfigureRestDocs
import org.springframework.boot.webflux.test.autoconfigure.WebFluxTest
import org.springframework.restdocs.webtestclient.WebTestClientRestDocumentation
import org.springframework.test.web.reactive.server.WebTestClient

@WebFluxTest
@AutoConfigureRestDocs
class MyUsersDocumentationTests(@Autowired val webTestClient: WebTestClient) {

	@Test
	fun listUsers() {
		webTestClient
			.get().uri("/")
			.exchange()
			.expectStatus()
			.isOk
			.expectBody()
			.consumeWith(WebTestClientRestDocumentation.document("list-users"))
	}

}
```
:::

If you require more control over Spring REST Docs configuration than offered by the attributes of [`@AutoConfigureRestDocs`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restdocs/test/autoconfigure/AutoConfigureRestDocs.html), you can use a [`RestDocsWebTestClientConfigurationCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restdocs/test/autoconfigure/RestDocsWebTestClientConfigurationCustomizer.html) bean, as shown in the following example:

::: code-group
```java [Java]
import org.springframework.boot.restdocs.test.autoconfigure.RestDocsWebTestClientConfigurationCustomizer;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.restdocs.webtestclient.WebTestClientRestDocumentationConfigurer;

@TestConfiguration(proxyBeanMethods = false)
public class MyRestDocsConfiguration implements RestDocsWebTestClientConfigurationCustomizer {

	@Override
	public void customize(WebTestClientRestDocumentationConfigurer configurer) {
		configurer.snippets().withEncoding("UTF-8");
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.restdocs.test.autoconfigure.RestDocsWebTestClientConfigurationCustomizer
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.restdocs.webtestclient.WebTestClientRestDocumentationConfigurer

@TestConfiguration(proxyBeanMethods = false)
class MyRestDocsConfiguration : RestDocsWebTestClientConfigurationCustomizer {

	override fun customize(configurer: WebTestClientRestDocumentationConfigurer) {
		configurer.snippets().withEncoding("UTF-8")
	}

}
```
:::

If you want to make use of Spring REST Docs support for a parameterized output directory, you can use a [`WebTestClientBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webtestclient/autoconfigure/WebTestClientBuilderCustomizer.html) to configure a consumer for every entity exchange result.
The following example shows such a [`WebTestClientBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webtestclient/autoconfigure/WebTestClientBuilderCustomizer.html) being defined:

::: code-group
```java [Java]
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webtestclient.autoconfigure.WebTestClientBuilderCustomizer;
import org.springframework.context.annotation.Bean;

import static org.springframework.restdocs.webtestclient.WebTestClientRestDocumentation.document;

@TestConfiguration(proxyBeanMethods = false)
public class MyWebTestClientBuilderCustomizerConfiguration {

	@Bean
	public WebTestClientBuilderCustomizer restDocumentation() {
		return (builder) -> builder.entityExchangeResultConsumer(document("{method-name}"));
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.boot.webtestclient.autoconfigure.WebTestClientBuilderCustomizer
import org.springframework.context.annotation.Bean
import org.springframework.restdocs.webtestclient.WebTestClientRestDocumentation
import org.springframework.test.web.reactive.server.WebTestClient

@TestConfiguration(proxyBeanMethods = false)
class MyWebTestClientBuilderCustomizerConfiguration {

	@Bean
	fun restDocumentation(): WebTestClientBuilderCustomizer {
		return WebTestClientBuilderCustomizer { builder: WebTestClient.Builder ->
			builder.entityExchangeResultConsumer(
				WebTestClientRestDocumentation.document("{method-name}")
			)
		}
	}

}
```
:::

## Auto-configured Spring Web Services Tests {#testing.spring-boot-applications.autoconfigured-webservices}

### Auto-configured Spring Web Services Client Tests {#testing.spring-boot-applications.autoconfigured-webservices.client}

You can use [`@WebServiceClientTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webservices/test/autoconfigure/client/WebServiceClientTest.html) from the `spring-boot-webservices-test` module to test applications that call web services using the Spring Web Services project.
By default, it configures a [`MockWebServiceServer`](https://docs.spring.io/spring-ws/docs/5.0.4/api/org/springframework/ws/test/client/MockWebServiceServer.html) bean and automatically customizes your [`WebServiceTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webservices/client/WebServiceTemplateBuilder.html).
(For more about using Web Services with Spring Boot, see [Web Services](/spring/spring-boot/reference/io/webservices).)

::: tip TIP
A list of the auto-configuration settings that are enabled by [`@WebServiceClientTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webservices/test/autoconfigure/client/WebServiceClientTest.html) can be [found in the appendix](/spring/spring-boot/appendix/test-auto-configuration/).
:::

The following example shows the [`@WebServiceClientTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webservices/test/autoconfigure/client/WebServiceClientTest.html) annotation in use:

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webservices.test.autoconfigure.client.WebServiceClientTest;
import org.springframework.ws.test.client.MockWebServiceServer;
import org.springframework.xml.transform.StringSource;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.ws.test.client.RequestMatchers.payload;
import static org.springframework.ws.test.client.ResponseCreators.withPayload;

@WebServiceClientTest(SomeWebService.class)
class MyWebServiceClientTests {

	@Autowired
	private MockWebServiceServer server;

	@Autowired
	private SomeWebService someWebService;

	@Test
	void mockServerCall() {
		this.server
			.expect(payload(new StringSource("<request/>")))
			.andRespond(withPayload(new StringSource("<response><status>200</status></response>")));
		assertThat(this.someWebService.test())
			.extracting(Response::getStatus)
			.isEqualTo(200);
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.webservices.test.autoconfigure.client.WebServiceClientTest
import org.springframework.ws.test.client.MockWebServiceServer
import org.springframework.ws.test.client.RequestMatchers
import org.springframework.ws.test.client.ResponseCreators
import org.springframework.xml.transform.StringSource

@WebServiceClientTest(SomeWebService::class)
class MyWebServiceClientTests(
		@Autowired val server: MockWebServiceServer, @Autowired val someWebService: SomeWebService) {

	@Test
	fun mockServerCall() {
		server
			.expect(RequestMatchers.payload(StringSource("<request/>")))
			.andRespond(ResponseCreators.withPayload(StringSource("<response><status>200</status></response>")))
		assertThat(this.someWebService.test()).extracting(Response::status).isEqualTo(200)
	}

}
```
:::

### Auto-configured Spring Web Services Server Tests {#testing.spring-boot-applications.autoconfigured-webservices.server}

You can use [`@WebServiceServerTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webservices/test/autoconfigure/server/WebServiceServerTest.html) from the `spring-boot-webservices-test` module to test applications that implement web services using the Spring Web Services project.
By default, it configures a [`MockWebServiceClient`](https://docs.spring.io/spring-ws/docs/5.0.4/api/org/springframework/ws/test/server/MockWebServiceClient.html) bean that can be used to call your web service endpoints.
(For more about using Web Services with Spring Boot, see [Web Services](/spring/spring-boot/reference/io/webservices).)

::: tip TIP
A list of the auto-configuration settings that are enabled by [`@WebServiceServerTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webservices/test/autoconfigure/server/WebServiceServerTest.html) can be [found in the appendix](/spring/spring-boot/appendix/test-auto-configuration/).
:::

The following example shows the [`@WebServiceServerTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webservices/test/autoconfigure/server/WebServiceServerTest.html) annotation in use:

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webservices.test.autoconfigure.server.WebServiceServerTest;
import org.springframework.ws.test.server.MockWebServiceClient;
import org.springframework.ws.test.server.RequestCreators;
import org.springframework.ws.test.server.ResponseMatchers;
import org.springframework.xml.transform.StringSource;

@WebServiceServerTest(ExampleEndpoint.class)
class MyWebServiceServerTests {

	@Autowired
	private MockWebServiceClient client;

	@Test
	void mockServerCall() {
		this.client
			.sendRequest(RequestCreators.withPayload(new StringSource("<ExampleRequest/>")))
			.andExpect(ResponseMatchers.payload(new StringSource("<ExampleResponse>42</ExampleResponse>")));
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.webservices.test.autoconfigure.server.WebServiceServerTest
import org.springframework.ws.test.server.MockWebServiceClient
import org.springframework.ws.test.server.RequestCreators
import org.springframework.ws.test.server.ResponseMatchers
import org.springframework.xml.transform.StringSource

@WebServiceServerTest(ExampleEndpoint::class)
class MyWebServiceServerTests(@Autowired val client: MockWebServiceClient) {

	@Test
	fun mockServerCall() {
		client
			.sendRequest(RequestCreators.withPayload(StringSource("<ExampleRequest/>")))
			.andExpect(ResponseMatchers.payload(StringSource("<ExampleResponse>42</ExampleResponse>")))
	}

}
```
:::

## Additional Auto-configuration and Slicing {#testing.spring-boot-applications.additional-autoconfiguration-and-slicing}

Each slice provides one or more `@AutoConfigure...` annotations that namely defines the auto-configurations that should be included as part of a slice.
Additional auto-configurations can be added on a test-by-test basis by creating a custom `@AutoConfigure...` annotation or by adding [`@ImportAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/ImportAutoConfiguration.html) to the test as shown in the following example:

::: code-group
```java [Java]
import org.springframework.boot.autoconfigure.ImportAutoConfiguration;
import org.springframework.boot.integration.autoconfigure.IntegrationAutoConfiguration;
import org.springframework.boot.jdbc.test.autoconfigure.JdbcTest;

@JdbcTest
@ImportAutoConfiguration(IntegrationAutoConfiguration.class)
class MyJdbcTests {

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.ImportAutoConfiguration
import org.springframework.boot.integration.autoconfigure.IntegrationAutoConfiguration
import org.springframework.boot.jdbc.test.autoconfigure.JdbcTest

@JdbcTest
@ImportAutoConfiguration(IntegrationAutoConfiguration::class)
class MyJdbcTests
```
:::

::: info NOTE
Make sure to not use the regular [`@Import`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Import.html) annotation to import auto-configurations as they are handled in a specific way by Spring Boot.
:::

Alternatively, additional auto-configurations can be added for any use of a slice annotation by registering them in a file stored in `META-INF/spring` as shown in the following example:

**META-INF/spring/org.springframework.boot.jdbc.test.autoconfigure.JdbcTest.imports**

```
com.example.IntegrationAutoConfiguration
```

In this example, the `com.example.IntegrationAutoConfiguration` is enabled on every test annotated with [`@JdbcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/test/autoconfigure/JdbcTest.html).

::: tip TIP
You can use comments with `#` in this file.
:::

::: tip TIP
A slice or `@AutoConfigure...` annotation can be customized this way as long as it is meta-annotated with [`@ImportAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/ImportAutoConfiguration.html).
:::

## User Configuration and Slicing {#testing.spring-boot-applications.user-configuration-and-slicing}

If you [structure your code](/spring/spring-boot/reference/using/structuring-your-code) in a sensible way, your [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) class is [used by default](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.detecting-configuration) as the configuration of your tests.

It then becomes important not to litter the application’s main class with configuration settings that are specific to a particular area of its functionality.

Assume that you are using Spring Data MongoDB, you rely on the auto-configuration for it, and you have enabled auditing.
You could define your [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) as follows:

::: code-group
```java [Java]
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.config.EnableMongoAuditing;

@SpringBootApplication
@EnableMongoAuditing
public class MyApplication {

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.data.mongodb.config.EnableMongoAuditing

@SpringBootApplication
@EnableMongoAuditing
class MyApplication {

	// ...

}
```
:::

Because this class is the source configuration for the test, any slice test actually tries to enable Mongo auditing, which is definitely not what you want to do.
A recommended approach is to move that area-specific configuration to a separate [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) class at the same level as your application, as shown in the following example:

::: code-group
```java [Java]
import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.config.EnableMongoAuditing;

@Configuration(proxyBeanMethods = false)
@EnableMongoAuditing
public class MyMongoConfiguration {

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.context.annotation.Configuration
import org.springframework.data.mongodb.config.EnableMongoAuditing

@Configuration(proxyBeanMethods = false)
@EnableMongoAuditing
class MyMongoConfiguration {

	// ...

}
```
:::

::: info NOTE
Depending on the complexity of your application, you may either have a single [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) class for your customizations or one class per domain area.
The latter approach lets you enable it in one of your tests, if necessary, with the [`@Import`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Import.html) annotation.
See [this how-to section](/spring/spring-boot/how-to/testing#howto.testing.slice-tests) for more details on when you might want to enable specific [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) classes for slice tests.
:::

Test slices exclude [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) classes from scanning.
For example, for a [`@WebMvcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/test/autoconfigure/WebMvcTest.html), the following configuration will not include the given [`WebMvcConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/config/annotation/WebMvcConfigurer.html) bean in the application context loaded by the test slice:

::: code-group
```java [Java]
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration(proxyBeanMethods = false)
public class MyWebConfiguration {

	@Bean
	public WebMvcConfigurer testConfigurer() {
		return new WebMvcConfigurer() {
			// ...
		};
	}

}
```

```kotlin [Kotlin]
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer

@Configuration(proxyBeanMethods = false)
class MyWebConfiguration {

	@Bean
	fun testConfigurer(): WebMvcConfigurer {
		return object : WebMvcConfigurer {
			// ...
		}
	}

}
```
:::

The configuration below will, however, cause the custom [`WebMvcConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/config/annotation/WebMvcConfigurer.html) to be loaded by the test slice.

::: code-group
```java [Java]
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Component
public class MyWebMvcConfigurer implements WebMvcConfigurer {

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.stereotype.Component
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer

@Component
class MyWebMvcConfigurer : WebMvcConfigurer {

	// ...

}
```
:::

Another source of confusion is classpath scanning.
Assume that, while you structured your code in a sensible way, you need to scan an additional package.
Your application may resemble the following code:

::: code-group
```java [Java]
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan({ "com.example.app", "com.example.another" })
public class MyApplication {

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.context.annotation.ComponentScan

@SpringBootApplication
@ComponentScan("com.example.app", "com.example.another")
class MyApplication {

	// ...

}
```
:::

Doing so effectively overrides the default component scan directive with the side effect of scanning those two packages regardless of the slice that you chose.
For instance, a [`@DataJpaTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/jpa/test/autoconfigure/DataJpaTest.html) seems to suddenly scan components and user configurations of your application.
Again, moving the custom directive to a separate class is a good way to fix this issue.

::: tip TIP
If this is not an option for you, you can create a [`@SpringBootConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringBootConfiguration.html) somewhere in the hierarchy of your test so that it is used instead.
Alternatively, you can specify a source for your test, which disables the behavior of finding a default one.
:::

## 使用Spock测试Spring Boot应用 {#testing.spring-boot-applications.spock}

Spock 2.4 or later can be used to test a Spring Boot application.
To do so, add a dependency on a `-groovy-5.0` version of Spock’s `spock-spring` module to your application’s build.
`spock-spring` integrates Spring’s test framework into Spock.
See [the documentation for Spock’s Spring module](https://spockframework.org/spock/docs/2.4/modules.html#spring-module) for further details.
