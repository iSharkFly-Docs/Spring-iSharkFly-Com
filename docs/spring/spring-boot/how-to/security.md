# 安全 {#howto.security}

本节解答使用 Spring Boot 时关于安全的问题，包括在 Spring Boot 中使用 Spring Security 时出现的问题。

有关 Spring Security 的更多信息，请参阅 [Spring Security 项目页面](https://spring.io/projects/spring-security)。

## 关闭 Spring Boot 安全配置 {#howto.security.switch-off-spring-boot-configuration}

如果你在应用程序中定义了一个带有 [`SecurityFilterChain`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/SecurityFilterChain.html) bean 的 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)，此操作将关闭 Spring Boot 中的默认 Web 应用安全设置。

## 更改 UserDetailsService 并添加用户账户 {#howto.security.change-user-details-service-and-add-user-accounts}

如果你提供了类型为 [`AuthenticationManager`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/authentication/AuthenticationManager.html)、[`AuthenticationProvider`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/authentication/AuthenticationProvider.html) 或 [`UserDetailsService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/core/userdetails/UserDetailsService.html) 的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)，则不会创建 [`InMemoryUserDetailsManager`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/provisioning/InMemoryUserDetailsManager.html) 的默认 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)。
这意味着你可以使用 Spring Security 的全部功能集（例如[各种认证选项](https://docs.spring.io/spring-security/reference/7.1/servlet/authentication/index.html)）。

添加用户账户的最简单方式是提供你自己的 [`UserDetailsService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/core/userdetails/UserDetailsService.html) bean。

## 启用 HTTPS {#howto.security.enable-https}

确保所有主要端点仅通过 HTTPS 可用是任何应用程序的重要任务。
如果你使用 Tomcat 作为 Servlet 容器，当 Spring Boot 检测到某些环境设置时，会自动添加 Tomcat 自己的 [`RemoteIpValve`](https://tomcat.apache.org/tomcat-11.0-doc/api/org/apache/catalina/valves/RemoteIpValve.html)，允许你依赖 [`HttpServletRequest`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/http/HttpServletRequest.html) 来报告连接是否安全（即使在处理实际 SSL 终止的代理服务器下游）。
标准行为由某些请求头（`x-forwarded-for` 和 `x-forwarded-proto`）的存在与否决定，它们的名称是约定俗成的，所以应该适用于大多数前端代理。
你可以通过在 `application.properties` 中添加一些条目来启用该阀门，如以下示例所示：

::: code-group
```properties [Properties]
server.tomcat.remoteip.remote-ip-header=x-forwarded-for
server.tomcat.remoteip.protocol-header=x-forwarded-proto
```

```yaml [YAML]
server:
  tomcat:
    remoteip:
      remote-ip-header: "x-forwarded-for"
      protocol-header: "x-forwarded-proto"
```
:::

（存在这些属性中的任何一个都会启用该阀门。
或者，你可以通过使用 [`WebServerFactoryCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/WebServerFactoryCustomizer.html) bean 自定义 [`TomcatServletWebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/tomcat/servlet/TomcatServletWebServerFactory.html) 来添加 [`RemoteIpValve`](https://tomcat.apache.org/tomcat-11.0-doc/api/org/apache/catalina/valves/RemoteIpValve.html)。）

要配置 Spring Security 以要求所有（或部分）请求使用安全通道，请考虑添加你自己的 [`SecurityFilterChain`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/SecurityFilterChain.html) bean，并添加以下 [`HttpSecurity`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/config/annotation/web/builders/HttpSecurity.html) 配置：

::: code-group
```java [Java]
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class MySecurityConfig {

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) {
		// Customize the application security ...
		http.redirectToHttps(Customizer.withDefaults());
		return http.build();
	}

}
```

```kotlin [Kotlin]
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.web.SecurityFilterChain

@Configuration
class MySecurityConfig {

	@Bean
	fun securityFilterChain(http: HttpSecurity): SecurityFilterChain {
		// Customize the application security ...
		http.redirectToHttps { }
		return http.build()
	}

}
```
:::
