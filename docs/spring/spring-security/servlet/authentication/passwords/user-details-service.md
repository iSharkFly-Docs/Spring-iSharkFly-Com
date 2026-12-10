# UserDetailsService {#servlet-authentication-userdetailsservice}

[`UserDetailsService`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/core/userdetails/UserDetailsService.html) is used by [`DaoAuthenticationProvider`](/spring/spring-security/servlet/authentication/passwords/dao-authentication-provider#servlet-authentication-daoauthenticationprovider) for retrieving a username, a password, and other attributes for authenticating with a username and password.
Spring Security provides [in-memory](/spring/spring-security/servlet/authentication/passwords/in-memory#servlet-authentication-inmemory), [JDBC](/spring/spring-security/servlet/authentication/passwords/jdbc#servlet-authentication-jdbc), and [caching](/spring/spring-security/servlet/authentication/passwords/caching#servlet-authentication-caching-user-details) implementations of `UserDetailsService`.

You can define custom authentication by exposing a custom `UserDetailsService` as a bean.
For example, the following listing customizes authentication, assuming that `CustomUserDetailsService` implements `UserDetailsService`:

::: info NOTE
This is only used if the `AuthenticationManagerBuilder` has not been populated and no `AuthenticationProviderBean` is defined.
:::

::: code-group
```java [Java]
@Bean
CustomUserDetailsService customUserDetailsService() {
	return new CustomUserDetailsService();
}
```

```java [XML]
<b:bean class="example.CustomUserDetailsService"/>
```

```kotlin [Kotlin]
@Bean
fun customUserDetailsService() = CustomUserDetailsService()
```
:::
