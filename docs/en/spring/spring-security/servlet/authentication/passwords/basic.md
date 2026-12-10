# Basic Authentication {#servlet-authentication-basic}

This section provides details on how Spring Security provides support for [Basic HTTP Authentication](https://tools.ietf.org/html/rfc7617) for servlet-based applications.

This section describes how HTTP Basic Authentication works within Spring Security.
First, we see the [WWW-Authenticate](https://tools.ietf.org/html/rfc7235#section-4.1) header is sent back to an unauthenticated client:

![basicauthenticationentrypoint](/spring/spring-security/images/servlet/authentication/unpwd/basicauthenticationentrypoint.png)

The preceding figure builds off our [`SecurityFilterChain`](/spring/spring-security/servlet/architecture#servlet-securityfilterchain) diagram.

![number 1](/spring/spring-security/images/icons/number_1.png) First, a user makes an unauthenticated request to the resource `/private` for which it is not authorized.

![number 2](/spring/spring-security/images/icons/number_2.png) Spring Security’s [`AuthorizationFilter`](/spring/spring-security/servlet/authorization/authorize-http-requests) indicates that the unauthenticated request is *Denied* by throwing an `AccessDeniedException`.

![number 3](/spring/spring-security/images/icons/number_3.png) Since the user is not authenticated, [`ExceptionTranslationFilter`](/spring/spring-security/servlet/architecture#servlet-exceptiontranslationfilter) initiates *Start Authentication*.
The configured [`AuthenticationEntryPoint`](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-authenticationentrypoint) is an instance of [`BasicAuthenticationEntryPoint`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/www/BasicAuthenticationEntryPoint.html), which sends a WWW-Authenticate header.
The `RequestCache` is typically a `NullRequestCache` that does not save the request since the client is capable of replaying the requests it originally requested.

::: info NOTE
The default HTTP Basic Auth Provider will suppress both Response body and `WWW-Authenticate` header in the 401 response when the request was made with a `X-Requested-With: XMLHttpRequest` header.
This allows frontends to implement their own authentication code, instead of triggering the browser login dialog.
To override, implement your own [`BasicAuthenticationEntryPoint`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/www/BasicAuthenticationEntryPoint.html).
:::

When a client receives the `WWW-Authenticate` header, it knows it should retry with a username and password.
The following image shows the flow for the username and password being processed:

![basicauthenticationfilter](/spring/spring-security/images/servlet/authentication/unpwd/basicauthenticationfilter.png)

The preceding figure builds off our [`SecurityFilterChain`](/spring/spring-security/servlet/architecture#servlet-securityfilterchain) diagram.

![number 1](/spring/spring-security/images/icons/number_1.png) When the user submits their username and password, the `BasicAuthenticationFilter` creates a `UsernamePasswordAuthenticationToken`, which is a type of [`Authentication`](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-authentication) by extracting the username and password from the `HttpServletRequest`.

![number 2](/spring/spring-security/images/icons/number_2.png) Next, the `UsernamePasswordAuthenticationToken` is passed into the `AuthenticationManager` to be authenticated.
The details of what `AuthenticationManager` looks like depend on how the [user information is stored](/spring/spring-security/servlet/authentication/passwords/#servlet-authentication-unpwd).

![number 3](/spring/spring-security/images/icons/number_3.png) If authentication fails, then *Failure*.

1. The [SecurityContextHolder](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-securitycontextholder) is cleared out.
2. `RememberMeServices.loginFail` is invoked.
   If remember me is not configured, this is a no-op.
   See the [`RememberMeServices`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/RememberMeServices.html) interface in the Javadoc.
3. `AuthenticationEntryPoint` is invoked to trigger the WWW-Authenticate to be sent again.
   See the [`AuthenticationEntryPoint`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/AuthenticationEntryPoint.html) interface in the Javadoc.

![number 4](/spring/spring-security/images/icons/number_4.png) If authentication is successful, then *Success*.

- Any already-authenticated `Authentication` in the [`SecurityContextHolder`](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-securitycontextholder) is loaded and its
  authorities are added to the returned [`Authentication`](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-authentication).

  1. The [Authentication](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-authentication) is set on the [SecurityContextHolder](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-securitycontextholder).
  2. `RememberMeServices.loginSuccess` is invoked.
     If remember me is not configured, this is a no-op.
     See the [`RememberMeServices`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/RememberMeServices.html) interface in the Javadoc.
  3. The `BasicAuthenticationFilter` invokes `FilterChain.doFilter(request,response)` to continue with the rest of the application logic.
     See the [`BasicAuthenticationFilter`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/www/BasicAuthenticationFilter.html) Class in the Javadoc

By default, Spring Security’s HTTP Basic Authentication support is enabled.
However, as soon as any servlet based configuration is provided, HTTP Basic must be explicitly provided.

The following example shows a minimal, explicit configuration:

::: code-group
```java [Java]
@Bean
public SecurityFilterChain filterChain(HttpSecurity http) {
	http
		// ...
		.httpBasic(withDefaults());
	return http.build();
}
```

```xml [XML]
<http>
	<!-- ... -->
	<http-basic />
</http>
```

```kotlin [Kotlin]
@Bean
open fun filterChain(http: HttpSecurity): SecurityFilterChain {
	http {
		// ...
		httpBasic { }
	}
	return http.build()
}
```
:::
