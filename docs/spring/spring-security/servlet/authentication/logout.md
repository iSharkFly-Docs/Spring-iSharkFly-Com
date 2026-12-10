# Handling Logouts {#jc-logout}

In an application where end users can [login](/spring/spring-security/servlet/authentication/), they should also be able to logout.

By default, Spring Security stands up a `/logout` endpoint, so no additional code is necessary.

The rest of this section covers a number of use cases for you to consider:

- I want to [understand logout’s architecture](#logout-java-configuration)
- I want to [customize the logout or logout success URI](#customizing-logout-uris)
- I want to know when I need to [explicitly permit the `/logout` endpoint](#permit-logout-endpoints)
- I want to [clear cookies, storage, and/or cache](#clear-all-site-data) when the user logs out
- I am using OAuth 2.0 and I want to [coordinate logout with an Authorization Server](/spring/spring-security/servlet/oauth2/login/advanced#oauth2login-advanced-oidc-logout)
- I am using SAML 2.0 and I want to [coordinate logout with an Identity Provider](/spring/spring-security/servlet/saml2/logout)
- I am using CAS and I want to [coordinate logout with an Identity Provider](/spring/spring-security/servlet/authentication/cas#cas-singlelogout)

## Understanding Logout’s Architecture {#logout-java-configuration}

When you include [the `spring-boot-starter-security` dependency](https://docs.spring.io/spring-boot/4.1.0/reference/using/build-systems.html#using.build-systems.starters) or use the `@EnableWebSecurity` annotation, Spring Security will add its logout support and by default respond both to `GET /logout` and `POST /logout`.

If you request `GET /logout`, then Spring Security displays a logout confirmation page.
Aside from providing a valuable double-checking mechanism for the user, it also provides a simple way to provide [the needed CSRF token](/spring/spring-security/servlet/exploits/csrf) to `POST /logout`.

Please note that if [CSRF protection](/spring/spring-security/servlet/exploits/csrf) is disabled in configuration, no logout confirmation page is shown to the user and the logout is performed directly.

::: tip TIP
In your application it is not necessary to use `GET /logout` to perform a logout.
So long as [the needed CSRF token](/spring/spring-security/servlet/exploits/csrf) is present in the request, your application can simply `POST /logout` to induce a logout.
:::

If you request `POST /logout`, then it will perform the following default operations using a series of [`LogoutHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/logout/LogoutHandler.html) instances:

- Invalidate the HTTP session ([`SecurityContextLogoutHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/logout/SecurityContextLogoutHandler.html))
- Clear the [`SecurityContextHolderStrategy`](/spring/spring-security/servlet/authentication/session-management#use-securitycontextholderstrategy) ([`SecurityContextLogoutHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/logout/SecurityContextLogoutHandler.html))
- Clear the [`SecurityContextRepository`](/spring/spring-security/servlet/authentication/persistence#securitycontextrepository) ([`SecurityContextLogoutHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/logout/SecurityContextLogoutHandler.html))
- Clean up any [RememberMe authentication](/spring/spring-security/servlet/authentication/rememberme) (`TokenRememberMeServices` / `PersistentTokenRememberMeServices`)
- Clear out any saved [CSRF token](/spring/spring-security/servlet/exploits/csrf) ([`CsrfLogoutHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/csrf/CsrfLogoutHandler.html))
- [Fire](/spring/spring-security/servlet/authentication/events) a `LogoutSuccessEvent` ([`LogoutSuccessEventPublishingLogoutHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/logout/LogoutSuccessEventPublishingLogoutHandler.html))

Once completed, then it will exercise its default [`LogoutSuccessHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/logout/LogoutSuccessHandler.html) which redirects to `/login?logout`.

## Customizing Logout URIs {#customizing-logout-uris}

Since the `LogoutFilter` appears before [the `AuthorizationFilter`](/spring/spring-security/servlet/authorization/authorize-http-requests) in [the filter chain](/spring/spring-security/servlet/architecture#servlet-filterchain-figure), it is not necessary by default to explicitly permit the `/logout` endpoint.
Thus, only [custom logout endpoints](#permit-logout-endpoints) that you create yourself generally require a `permitAll` configuration to be reachable.

For example, if you want to simply change the URI that Spring Security is matching, you can do so in the `logout` DSL in following way:

::: code-group
```java [Java]
http
    .logout((logout) -> logout.logoutUrl("/my/logout/uri"))
```

```kotlin [Kotlin]
http {
    logout {
        logoutUrl = "/my/logout/uri"
    }
}
```

```xml [Xml]
<logout logout-url="/my/logout/uri"/>
```
:::

and no authorization changes are necessary since it simply adjusts the `LogoutFilter`.

::: info NOTE
The URI passed to `logoutUrl` (and to `logoutSuccessUrl`) is matched and redirected to literally.
If you want either URI to live under your application servlet’s base path, include that prefix explicitly — for example, `logoutUrl("/api/logout")`.
:::

<a id="permit-logout-endpoints"></a>

However, if you stand up your own logout success endpoint (or in a rare case, [your own logout endpoint](#creating-custom-logout-endpoint)), say using [Spring MVC](https://docs.spring.io/spring-framework/reference/7.0.11/web.html#spring-web), you will need to permit it in Spring Security.
This is because Spring MVC processes your request after Spring Security does.

You can do this using `authorizeHttpRequests` or `<intercept-url>` like so:

::: code-group
```java [Java]
http
    .authorizeHttpRequests((authorize) -> authorize
        .requestMatchers("/my/success/endpoint").permitAll()
        // ...
    )
    .logout((logout) -> logout.logoutSuccessUrl("/my/success/endpoint"))
```

```kotlin [Kotlin]
http {
    authorizeHttpRequests {
        authorize("/my/success/endpoint", permitAll)
    }
    logout {
        logoutSuccessUrl = "/my/success/endpoint"
    }
}
```

```xml [Xml]
<http>
    <filter-url pattern="/my/success/endpoint" access="permitAll"/>
    <logout logout-success-url="/my/success/endpoint"/>
</http>
```
:::

In this example, you tell the `LogoutFilter` to redirect to `/my/success/endpoint` when it is done.
And, you explicitly permit the `/my/success/endpoint` endpoint in [the `AuthorizationFilter`](/spring/spring-security/servlet/authorization/authorize-http-requests).

Specifying it twice can be cumbersome, though.
If you are using Java configuration, you can instead set the `permitAll` property in the logout DSL like so:

::: code-group
```java [Java]
http
    .authorizeHttpRequests((authorize) -> authorize
        // ...
    )
    .logout((logout) -> logout
        .logoutSuccessUrl("/my/success/endpoint")
        .permitAll()
    )
```

```kotlin [Kotlin]
http
    authorizeHttpRequests {
        // ...
    }
    logout {
        logoutSuccessUrl = "/my/success/endpoint"
        permitAll = true
    }
```
:::

which will add all logout URIs to the permit list for you.

## Adding Clean-up Actions {#add-logout-handler}

If you are using Java configuration, you can add clean up actions of your own by calling the `addLogoutHandler` method in the `logout` DSL, like so:

::: code-group
```java [Java]
CookieClearingLogoutHandler cookies = new CookieClearingLogoutHandler("our-custom-cookie");
http
    .logout((logout) -> logout.addLogoutHandler(cookies))
```

```kotlin [Kotlin]
http {
    logout {
        addLogoutHandler(CookieClearingLogoutHandler("our-custom-cookie"))
    }
}
```
:::

::: info NOTE
Because [`LogoutHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/logout/LogoutHandler.html) instances are for the purposes of cleanup, they should not throw exceptions.
:::

::: tip TIP
Since [`LogoutHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/logout/LogoutHandler.html) is a functional interface, you can provide a custom one as a lambda.
:::

Some logout handler configurations are common enough that they are exposed directly in the `logout` DSL and `<logout>` element.
One example is configuring session invalidation and another is which additional cookies should be deleted.

For example, you can configure the [`CookieClearingLogoutHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/logout/CookieClearingLogoutHandler.html) as seen above.

<a id="delete-cookies"></a>

Or you can instead set the appropriate configuration value like so:

::: code-group
```java [Java]
http
    .logout((logout) -> logout.deleteCookies("our-custom-cookie"))
```

```kotlin [Kotlin]
http {
    logout {
        deleteCookies("our-custom-cookie")
    }
}
```

```kotlin [Xml]
<http>
    <logout delete-cookies="our-custom-cookie"/>
</http>
```
:::

::: info NOTE
Specifying that the `JSESSIONID` cookie is not necessary since [`SecurityContextLogoutHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/logout/SecurityContextLogoutHandler.html) removes it by virtue of invalidating the session.
:::

### Using Clear-Site-Data to Log Out the User {#clear-all-site-data}

The `Clear-Site-Data` HTTP header is one that browsers support as an instruction to clear cookies, storage, and cache that belong to the owning website.
This is a handy and secure way to ensure that everything, including the session cookie, is cleaned up on logout.

You can add configure Spring Security to write the `Clear-Site-Data` header on logout like so:

::: code-group
```java [Java]
HeaderWriterLogoutHandler clearSiteData = new HeaderWriterLogoutHandler(new ClearSiteDataHeaderWriter(Directive.ALL));
http
    .logout((logout) -> logout.addLogoutHandler(clearSiteData))
```

```kotlin [Kotlin]
val clearSiteData = HeaderWriterLogoutHandler(ClearSiteDataHeaderWriter(Directive.ALL))
http {
    logout {
        addLogoutHandler(clearSiteData)
    }
}
```
:::

You give the `ClearSiteDataHeaderWriter` constructor the list of things that you want to be cleared out.

The above configuration clears out all site data, but you can also configure it to remove just cookies like so:

::: code-group
```java [Java]
HeaderWriterLogoutHandler clearSiteData = new HeaderWriterLogoutHandler(new ClearSiteDataHeaderWriter(Directive.COOKIES));
http
    .logout((logout) -> logout.addLogoutHandler(clearSiteData))
```

```kotlin [Kotlin]
val clearSiteData = HeaderWriterLogoutHandler(ClearSiteDataHeaderWriter(Directive.COOKIES))
http {
    logout {
        addLogoutHandler(clearSiteData)
    }
}
```
:::

## Customizing Logout Success {#customizing-logout-success}

While using `logoutSuccessUrl` will suffice for most cases, you may need to do something different from redirecting to a URL once logout is complete.
[`LogoutSuccessHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/logout/LogoutSuccessHandler.html) is the Spring Security component for customizing logout success actions.

For example, instead of redirecting, you may want to only return a status code.
In this case, you can provide a success handler instance, like so:

::: code-group
```java [Java]
http
    .logout((logout) -> logout.logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler()))
```

```kotlin [Kotlin]
http {
    logout {
        logoutSuccessHandler = HttpStatusReturningLogoutSuccessHandler()
    }
}
```

```xml [Xml]
<bean name="mySuccessHandlerBean" class="org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler"/>
<http>
    <logout success-handler-ref="mySuccessHandlerBean"/>
</http>
```
:::

::: tip TIP
Since [`LogoutSuccessHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/logout/LogoutSuccessHandler.html) is a functional interface, you can provide a custom one as a lambda.
:::

## Creating a Custom Logout Endpoint {#creating-custom-logout-endpoint}

It is strongly recommended that you use the provided `logout` DSL to configure logout.
One reason is that its easy to forget to call the needed Spring Security components to ensure a proper and complete logout.

In fact, it is often simpler to [register a custom `LogoutHandler`](#add-logout-handler) than create a [Spring MVC](https://docs.spring.io/spring-framework/reference/7.0.11/web.html#spring-web) endpoint for performing logout.

That said, if you find yourself in a circumstance where a custom logout endpoint is needed, like the following one:

::: code-group
```java [Java]
@PostMapping("/my/logout")
public String performLogout() {
    // .. perform logout
    return "redirect:/home";
}
```

```kotlin [Kotlin]
@PostMapping("/my/logout")
fun performLogout(): String {
    // .. perform logout
    return "redirect:/home"
}
```
:::

then you will need to have that endpoint invoke Spring Security’s [`SecurityContextLogoutHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/logout/SecurityContextLogoutHandler.html) to ensure a secure and complete logout.
Something like the following is needed at a minimum:

::: code-group
```java [Java]
SecurityContextLogoutHandler logoutHandler = new SecurityContextLogoutHandler();

@PostMapping("/my/logout")
public String performLogout(Authentication authentication, HttpServletRequest request, HttpServletResponse response) {
    // .. perform logout
    this.logoutHandler.logout(request, response, authentication);
    return "redirect:/home";
}
```

```kotlin [Kotlin]
val logoutHandler = SecurityContextLogoutHandler()

@PostMapping("/my/logout")
fun performLogout(val authentication: Authentication, val request: HttpServletRequest, val response: HttpServletResponse): String {
    // .. perform logout
    this.logoutHandler.logout(request, response, authentication)
    return "redirect:/home"
}
```
:::

Such will clear out the [`SecurityContextHolderStrategy`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/core/context/SecurityContextHolderStrategy.html) and [`SecurityContextRepository`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/context/SecurityContextRepository.html) as needed.

Also, you’ll need to [explicitly permit the endpoint](#permit-logout-endpoints).

::: warning WARNING
Failing to call [`SecurityContextLogoutHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/authentication/logout/SecurityContextLogoutHandler.html) means that [the `SecurityContext`](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-securitycontext) could still be available on subsequent requests, meaning that the user is not actually logged out.
:::

## Testing Logout {#testing-logout}

Once you have logout configured you can test it using [Spring Security’s MockMvc support](/spring/spring-security/servlet/test/mockmvc/logout).

## Further Logout-Related References {#jc-logout-references}

- [Testing Logout](/spring/spring-security/servlet/test/mockmvc/logout#test-logout)
- [HttpServletRequest.logout()](/spring/spring-security/servlet/integrations/servlet-api#servletapi-logout)
- [Remember-Me Interfaces and Implementations](/spring/spring-security/servlet/authentication/rememberme#remember-me-impls)
- [Logging Out](/spring/spring-security/servlet/exploits/csrf#csrf-considerations-logout) in section CSRF Caveats
- Section [Single Logout](/spring/spring-security/servlet/authentication/cas#cas-singlelogout) (CAS protocol)
- Documentation for the [logout element](/spring/spring-security/servlet/appendix/namespace/http#nsa-logout) in the Spring Security XML Namespace section
