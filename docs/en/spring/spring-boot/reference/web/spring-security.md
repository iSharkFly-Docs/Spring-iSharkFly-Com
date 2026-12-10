# Spring Security {#web.security}

如果 [Spring Security](https://spring.io/projects/spring-security) 在类路径上，那么 Web 应用程序默认是安全的。
这包括保护 Spring Boot 的 `/error` 端点。
Spring Boot 依赖 Spring Security 的内容协商策略来确定是使用 `httpBasic` 还是 `formLogin`。
要向 Web 应用程序添加方法级安全性，你还可以使用所需的设置添加 [`@EnableMethodSecurity`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/config/annotation/method/configuration/EnableMethodSecurity.html)。
更多信息可以在 [Spring Security 参考指南](https://docs.spring.io/spring-security/reference/7.1/servlet/authorization/method-security.html)中找到。

默认的 [`UserDetailsService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/core/userdetails/UserDetailsService.html) 有一个用户。
用户名是 `user`，密码是随机的，在应用程序启动时以 WARN 级别打印，如以下示例所示：

```
Using generated security password: 78fa095d-3f4c-48b1-ad50-e24c31d5cf35

This generated password is for development use only. Your security configuration must be updated before running your application in production.
```

::: info 注意
如果你调整日志配置，请确保 `org.springframework.boot.security.autoconfigure` 类别设置为记录 `WARN` 级别的消息。
否则，默认密码不会打印。
:::

你可以通过提供 `spring.security.user.name` 和 `spring.security.user.password` 来更改用户名和密码。

Web 应用程序中默认获得的基本功能有：

- 一个 [`UserDetailsService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/core/userdetails/UserDetailsService.html)（或 WebFlux 应用程序的 [`ReactiveUserDetailsService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/core/userdetails/ReactiveUserDetailsService.html)）bean，具有内存存储和一个生成密码的单个用户（有关用户属性，请参阅 [`SecurityProperties$User`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/security/autoconfigure/SecurityProperties$User.html)）。
- 整个应用程序的基于表单的登录或 HTTP Basic 安全性（取决于请求中的 `Accept` 头）（如果 actuator 在类路径上，则包括 actuator 端点）。
- 用于发布认证事件的 [`DefaultAuthenticationEventPublisher`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/authentication/DefaultAuthenticationEventPublisher.html)。

你可以通过为其添加 bean 来提供不同的 [`AuthenticationEventPublisher`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/authentication/AuthenticationEventPublisher.html)。

## MVC 安全 {#web.security.spring-mvc}

默认安全配置在 [`ServletWebSecurityAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/security/autoconfigure/web/servlet/ServletWebSecurityAutoConfiguration.html) 和 [`UserDetailsServiceAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/security/autoconfigure/UserDetailsServiceAutoConfiguration.html) 中实现。

要完全关闭默认的 Web 应用程序安全配置（包括 Actuator 安全），或组合多个 Spring Security 组件（如 OAuth2 Client 和 Resource Server），请添加一个 [`SecurityFilterChain`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/SecurityFilterChain.html) 类型的 bean（这样做不会禁用 [`UserDetailsService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/core/userdetails/UserDetailsService.html) 配置）。
要同时关闭 [`UserDetailsService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/core/userdetails/UserDetailsService.html) 配置，请添加一个 [`UserDetailsService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/core/userdetails/UserDetailsService.html)、[`AuthenticationProvider`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/authentication/AuthenticationProvider.html) 或 [`AuthenticationManager`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/authentication/AuthenticationManager.html) 类型的 bean。

当以下任何 Spring Security 模块在类路径上时，[`UserDetailsService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/core/userdetails/UserDetailsService.html) 的自动配置也会退出：

- `spring-security-oauth2-client`
- `spring-security-oauth2-resource-server`
- `spring-security-saml2-service-provider`

要在使用这些依赖项中的一个或多个的同时使用 [`UserDetailsService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/core/userdetails/UserDetailsService.html)，请定义你自己的 [`InMemoryUserDetailsManager`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/provisioning/InMemoryUserDetailsManager.html) bean。

可以通过添加自定义 [`SecurityFilterChain`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/SecurityFilterChain.html) bean 来覆盖访问规则。
Spring Boot 提供了便捷方法，可用于覆盖 actuator 端点和静态资源的访问规则。
[`EndpointRequest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/security/autoconfigure/actuate/web/servlet/EndpointRequest.html) 可用于创建基于 `management.endpoints.web.base-path` 属性的 [`RequestMatcher`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/util/matcher/RequestMatcher.html)。
[`PathRequest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/security/autoconfigure/web/servlet/PathRequest.html) 可用于为常用位置的资源创建 [`RequestMatcher`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/util/matcher/RequestMatcher.html)。

## WebFlux 安全 {#web.security.spring-webflux}

与 Spring MVC 应用程序类似，你可以通过添加 `spring-boot-starter-security` 依赖来保护你的 WebFlux 应用程序。
默认安全配置在 [`ReactiveWebSecurityAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/security/autoconfigure/web/reactive/ReactiveWebSecurityAutoConfiguration.html) 和 [`ReactiveUserDetailsServiceAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/security/autoconfigure/ReactiveUserDetailsServiceAutoConfiguration.html) 中实现。
除了响应式 Web 应用程序之外，后者在使用 RSocket 时也会自动配置。
[`ReactiveWebSecurityAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/security/autoconfigure/web/reactive/ReactiveWebSecurityAutoConfiguration.html) 为 Web 安全导入 `WebFluxSecurityConfiguration`。
[`ReactiveUserDetailsServiceAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/security/autoconfigure/ReactiveUserDetailsServiceAutoConfiguration.html) 自动配置认证。

To completely switch off the default web application security configuration, including Actuator security, add a bean of type [`WebFilterChainProxy`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/server/WebFilterChainProxy.html) (doing so does not disable the [`ReactiveUserDetailsService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/core/userdetails/ReactiveUserDetailsService.html) configuration).
To also switch off the [`ReactiveUserDetailsService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/core/userdetails/ReactiveUserDetailsService.html) configuration, add a bean of type [`ReactiveUserDetailsService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/core/userdetails/ReactiveUserDetailsService.html) or [`ReactiveAuthenticationManager`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/authentication/ReactiveAuthenticationManager.html).

The auto-configuration of a [`ReactiveUserDetailsService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/core/userdetails/ReactiveUserDetailsService.html) will also back off when any of the following Spring Security modules is on the classpath:

- `spring-security-oauth2-client`
- `spring-security-oauth2-resource-server`
- `spring-security-saml2-service-provider`

To use [`ReactiveUserDetailsService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/core/userdetails/ReactiveUserDetailsService.html) in addition to one or more of these dependencies, define your own [`MapReactiveUserDetailsService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/core/userdetails/MapReactiveUserDetailsService.html) bean.

Access rules and the use of multiple Spring Security components such as OAuth 2 Client and Resource Server can be configured by adding a custom [`SecurityWebFilterChain`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/server/SecurityWebFilterChain.html) bean.
Spring Boot provides convenience methods that can be used to override access rules for actuator endpoints and static resources.
[`EndpointRequest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/security/autoconfigure/actuate/web/reactive/EndpointRequest.html) can be used to create a [`ServerWebExchangeMatcher`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/server/util/matcher/ServerWebExchangeMatcher.html) that is based on the `management.endpoints.web.base-path` property.

[`PathRequest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/security/autoconfigure/web/reactive/PathRequest.html) can be used to create a [`ServerWebExchangeMatcher`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/server/util/matcher/ServerWebExchangeMatcher.html) for resources in commonly used locations.

For example, you can customize your security configuration by adding something like:

```java
import org.springframework.boot.security.autoconfigure.web.reactive.PathRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;

import static org.springframework.security.config.Customizer.withDefaults;

@Configuration(proxyBeanMethods = false)
public class MyWebFluxSecurityConfiguration {

	@Bean
	public SecurityWebFilterChain springSecurityFilterChain(ServerHttpSecurity http) {
		http.authorizeExchange((exchange) -> {
			exchange.matchers(PathRequest.toStaticResources().atCommonLocations()).permitAll();
			exchange.pathMatchers("/foo", "/bar").authenticated();
		});
		http.formLogin(withDefaults());
		return http.build();
	}

}
```

## <a id="web.security.oauth2.client"></a><a id="web.security.oauth2.client.common-providers"></a><a id="web.security.oauth2.server"></a><a id="web.security.oauth2.authorization-server"></a>OAuth2 {#web.security.oauth2}

[OAuth2](https://oauth.net/2/) is a widely used authorization framework.
For details of how to configure and use OAuth2 with your web applications, see the [“OAuth2” section](/spring/spring-boot/reference/security/oauth2#security.oauth2) of under “Security”.

## <a id="web.security.saml2.build"></a><a id="web.security.saml2.build.maven"></a><a id="web.security.saml2.build.gradle"></a><a id="web.security.saml2.relying-party"></a>SAML 2.0 {#web.security.saml2}

[SAML v2.0](https://docs.oasis-open.org/security/saml/Post2.0/sstc-saml-tech-overview-2.0.html) is a widely adopted framework for exchanging security information between online business partners.
For details of how to configure and use SAML 2.0 with your web applications, see the [“SAML 2.0” section](/spring/spring-boot/reference/security/saml2#security.saml2) under “Security”.
