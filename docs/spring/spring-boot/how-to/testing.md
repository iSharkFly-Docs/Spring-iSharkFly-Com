# 测试 {#howto.testing}

Spring Boot 包含许多测试工具和支持类，以及一个提供常见测试依赖的专用 starter。
本节回答关于测试的常见问题。

## 使用 Spring Security 进行测试 {#howto.testing.with-spring-security}

Spring Security 提供以特定用户身份运行测试的支持。
例如，下面代码片段中的测试将以具有 `ADMIN` 角色的已认证用户身份运行。

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

import static org.assertj.core.api.Assertions.assertThat;

@WebMvcTest(UserController.class)
class MySecurityTests {

	@Autowired
	private MockMvcTester mvc;

	@Test
	@WithMockUser(roles = "ADMIN")
	void requestProtectedUrlWithUser() {
		assertThat(this.mvc.get().uri("/")).doesNotHaveFailed();
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest
import org.springframework.security.test.context.support.WithMockUser
import org.springframework.test.web.servlet.assertj.MockMvcTester

@WebMvcTest(UserController::class)
class MySecurityTests(@Autowired val mvc: MockMvcTester) {

	@Test
	@WithMockUser(roles = ["ADMIN"])
	fun requestProtectedUrlWithUser() {
		assertThat(mvc.get().uri("/"))
				.doesNotHaveFailed()
	}

}
```
:::

Spring Security 提供了与 Spring MVC Test 的全面集成，这也可以在使用 [`@WebMvcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/test/autoconfigure/WebMvcTest.html) 切片和 [`MockMvc`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/web/servlet/MockMvc.html) 测试控制器时使用。

有关 Spring Security 测试支持的更多详情，请参阅 Spring Security 的[参考文档](https://docs.spring.io/spring-security/reference/7.1/servlet/test/index.html)。

## 为切片测试构建 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类 {#howto.testing.slice-tests}

切片测试通过根据类型将 Spring Framework 的组件扫描限制为有限的一组组件来工作。
对于不是通过组件扫描创建的任何 bean，例如使用 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 注解创建的 bean，切片测试将无法从应用程序上下文中包含/排除它们。
考虑这个例子：

```java
import com.zaxxer.hikari.HikariDataSource;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration(proxyBeanMethods = false)
public class MyConfiguration {

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) {
		http.authorizeHttpRequests((requests) -> requests.anyRequest().authenticated());
		return http.build();
	}

	@Bean
	@ConfigurationProperties("app.datasource.second")
	public HikariDataSource secondDataSource() {
		return DataSourceBuilder.create().type(HikariDataSource.class).build();
	}

}
```

对于具有上述 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类的应用程序的 [`@WebMvcTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/test/autoconfigure/WebMvcTest.html)，你可能期望在应用程序上下文中有 [`SecurityFilterChain`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/SecurityFilterChain.html) bean，以便你可以测试控制器端点是否正确保护。
然而，`MyConfiguration` 不会被 @WebMvcTest 的组件扫描过滤器拾取，因为它不匹配过滤器指定的任何类型。
你可以通过使用 `@Import(MyConfiguration.class)` 注解测试类来显式包含配置。
这将加载 `MyConfiguration` 中的所有 bean，包括在测试 Web 层时不需要的 [`HikariDataSource`](https://javadoc.io/doc/com.zaxxer/HikariCP/7.0.2/com.zaxxer.hikari/com/zaxxer/hikari/HikariDataSource.html) bean。
将配置类拆分为两个将允许仅导入安全配置。

```java
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration(proxyBeanMethods = false)
public class MySecurityConfiguration {

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) {
		http.authorizeHttpRequests((requests) -> requests.anyRequest().authenticated());
		return http.build();
	}

}
```

```java
import com.zaxxer.hikari.HikariDataSource;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyDatasourceConfiguration {

	@Bean
	@ConfigurationProperties("app.datasource.second")
	public HikariDataSource secondDataSource() {
		return DataSourceBuilder.create().type(HikariDataSource.class).build();
	}

}
```

当需要在切片测试中包含某个领域的 bean 时，使用单个配置类可能效率低下。
相反，将应用程序的配置构建为多个粒度类，每个类包含特定领域的 bean，可以使它们只在特定的切片测试中导入。
