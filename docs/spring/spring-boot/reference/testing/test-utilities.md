# 测试工具类 {#testing.utilities}

一些在测试应用程序时通常有用的测试工具类被打包在 `spring-boot` 中。

## ConfigDataApplicationContextInitializer {#testing.utilities.config-data-application-context-initializer}

[`ConfigDataApplicationContextInitializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/ConfigDataApplicationContextInitializer.html) 是一个 [`ApplicationContextInitializer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContextInitializer.html)，你可以将其应用于测试以加载 Spring Boot `application.properties` 文件。
当你不需要 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 提供的全部功能时可以使用它，如下例所示：

::: code-group
```java [Java]
import org.springframework.boot.test.context.ConfigDataApplicationContextInitializer;
import org.springframework.test.context.ContextConfiguration;

@ContextConfiguration(classes = Config.class, initializers = ConfigDataApplicationContextInitializer.class)
class MyConfigFileTests {

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.boot.test.context.ConfigDataApplicationContextInitializer
import org.springframework.test.context.ContextConfiguration

@ContextConfiguration(classes = [Config::class], initializers = [ConfigDataApplicationContextInitializer::class])
class MyConfigFileTests {

	// ...

}
```
:::

::: info 注意
单独使用 [`ConfigDataApplicationContextInitializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/ConfigDataApplicationContextInitializer.html) 不支持 `@Value("${...}")` 注入。
它的唯一作用是确保 `application.properties` 文件被加载到 Spring 的 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 中。
对于 [`@Value`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Value.html) 支持，你需要额外配置 [`PropertySourcesPlaceholderConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/support/PropertySourcesPlaceholderConfigurer.html) 或使用 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html)，它会自动为你配置一个。
:::

## TestPropertyValues {#testing.utilities.test-property-values}

[`TestPropertyValues`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/util/TestPropertyValues.html) 允许你快速向 [`ConfigurableEnvironment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/ConfigurableEnvironment.html) 或 [`ConfigurableApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ConfigurableApplicationContext.html) 添加属性。
你可以使用 `key=value` 字符串调用它，如下所示：

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.boot.test.util.TestPropertyValues;
import org.springframework.mock.env.MockEnvironment;

import static org.assertj.core.api.Assertions.assertThat;

class MyEnvironmentTests {

	@Test
	void testPropertySources() {
		MockEnvironment environment = new MockEnvironment();
		TestPropertyValues.of("org=Spring", "name=Boot").applyTo(environment);
		assertThat(environment.getProperty("name")).isEqualTo("Boot");
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.boot.test.util.TestPropertyValues
import org.springframework.mock.env.MockEnvironment

class MyEnvironmentTests {

	@Test
	fun testPropertySources() {
		val environment = MockEnvironment()
		TestPropertyValues.of("org=Spring", "name=Boot").applyTo(environment)
		assertThat(environment.getProperty("name")).isEqualTo("Boot")
	}

}
```
:::

## OutputCaptureExtension {#testing.utilities.output-capture}

[`OutputCaptureExtension`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/system/OutputCaptureExtension.html) 是一个 JUnit [`Extension`](https://docs.junit.org/6.0.3/api/org/junit/jupiter/api/extension/Extension.html)，你可以用它来捕获 [`System.out`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/System.html#out) 和 [`System.err`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/System.html#err) 输出。
要使用它，添加 `@ExtendWith(OutputCaptureExtension.class)` 并将 [`CapturedOutput`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/system/CapturedOutput.html) 作为参数注入到测试类构造函数或测试方法中，如下所示：

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;

import static org.assertj.core.api.Assertions.assertThat;

@ExtendWith(OutputCaptureExtension.class)
class MyOutputCaptureTests {

	@Test
	void testName(CapturedOutput output) {
		System.out.println("Hello World!");
		assertThat(output).contains("World");
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.extension.ExtendWith
import org.springframework.boot.test.system.CapturedOutput
import org.springframework.boot.test.system.OutputCaptureExtension

@ExtendWith(OutputCaptureExtension::class)
class MyOutputCaptureTests {

	@Test
	fun testName(output: CapturedOutput?) {
		println("Hello World!")
		assertThat(output).contains("World")
	}

}
```
:::

## TestRestTemplate {#testing.utilities.test-rest-template}

[`TestRestTemplate`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/resttestclient/TestRestTemplate.html) 是 Spring [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html) 的便捷替代方案，在集成测试中非常有用。
它由 `spring-boot-resttestclient` 模块提供。
还需要依赖 `spring-boot-restclient`。
添加此依赖时要小心，因为它会启用 `RestClient.Builder` 的自动配置。
如果你的主代码使用 `RestClient.Builder`，请声明 `spring-boot-restclient` 依赖，使其位于应用程序的主类路径上，而不仅仅是测试类路径上。

你可以获取一个普通模板或一个发送基本 HTTP 身份验证（带用户名和密码）的模板。
无论哪种情况，模板都是容错的。
这意味着它以测试友好的方式运行，不会在 4xx 和 5xx 错误时抛出异常。
相反，可以通过返回的 [`ResponseEntity`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/ResponseEntity.html) 及其状态码来检测此类错误。

如果你需要流式 API 进行断言，请考虑使用 [`RestTestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/client/RestTestClient.html)，它可与[模拟环境](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.with-mock-environment)和[端到端测试](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.with-running-server)配合使用。

如果你使用 Spring WebFlux，请考虑 [`WebTestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/reactive/server/WebTestClient.html)，它提供类似的 API 并可与[模拟环境](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.with-mock-environment)、[WebFlux 集成测试](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.spring-webflux-tests)和[端到端测试](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.with-running-server)配合使用。

建议（但非强制）使用 Apache HTTP Client（5.1 或更高版本）。
如果你的类路径上有它，[`TestRestTemplate`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/resttestclient/TestRestTemplate.html) 会通过适当配置客户端来响应。

[`TestRestTemplate`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/resttestclient/TestRestTemplate.html) 可以直接在集成测试中实例化，如下例所示：

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.boot.resttestclient.TestRestTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.assertj.core.api.Assertions.assertThat;

class MyTests {

	private final TestRestTemplate template = new TestRestTemplate();

	@Test
	void testRequest() {
		ResponseEntity<String> response = this.template.getForEntity("https://myhost.example.com/example",
				String.class);
		assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
		// Other assertions to verify the response
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.boot.resttestclient.TestRestTemplate
import org.springframework.http.HttpStatus

class MyTests {

	private val template = TestRestTemplate()

	@Test
	fun testRequest() {
		val response = template.getForEntity("https://myhost.example.com/example", String::class.java)
		assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
		// Other assertions to verify the response
	}

}
```
:::

或者，如果你将 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 注解与 `WebEnvironment.RANDOM_PORT` 或 `WebEnvironment.DEFINED_PORT` 一起使用，可以通过在测试类上添加 [`@AutoConfigureTestRestTemplate`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/resttestclient/autoconfigure/AutoConfigureTestRestTemplate.html) 注解来注入完全配置的 [`TestRestTemplate`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/resttestclient/TestRestTemplate.html)。
如有必要，可以通过 [`RestTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateBuilder.html) bean 应用额外的自定义。

任何未指定主机和端口的 URL 都会自动连接到嵌入式服务器，如下例所示：

::: code-group
```java [Java]
import java.time.Duration;

import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.restclient.RestTemplateBuilder;
import org.springframework.boot.resttestclient.TestRestTemplate;
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureTestRestTemplate;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureTestRestTemplate
class MySpringBootTests {

	@Autowired
	private TestRestTemplate template;

	@Test
	void testRequest() {
		ResponseEntity<String> response = this.template.getForEntity("/example", String.class);
		assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
		// Other assertions to verify the response
	}

	@TestConfiguration(proxyBeanMethods = false)
	static class RestTemplateBuilderConfiguration {

		@Bean
		RestTemplateBuilder restTemplateBuilder() {
			return new RestTemplateBuilder().connectTimeout(Duration.ofSeconds(1)).readTimeout(Duration.ofSeconds(1));
		}

	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.boot.restclient.RestTemplateBuilder
import org.springframework.boot.resttestclient.TestRestTemplate
import org.springframework.boot.resttestclient.autoconfigure.AutoConfigureTestRestTemplate
import org.springframework.context.annotation.Bean
import org.springframework.http.HttpStatus
import java.time.Duration

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
@AutoConfigureTestRestTemplate
class MySpringBootTests(@Autowired val template: TestRestTemplate) {

	@Test
	fun testRequest() {
		val response = template.getForEntity("/example", String::class.java)
		assertThat(response.statusCode).isEqualTo(HttpStatus.OK)
		// Other assertions to verify the response
	}

	@TestConfiguration(proxyBeanMethods = false)
	internal class RestTemplateBuilderConfiguration {

		@Bean
		fun restTemplateBuilder(): RestTemplateBuilder {
			return RestTemplateBuilder().connectTimeout(Duration.ofSeconds(1))
				.readTimeout(Duration.ofSeconds(1))
		}

	}

}
```
:::
