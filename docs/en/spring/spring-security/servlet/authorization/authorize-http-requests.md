# Authorize HttpServletRequests {#servlet-authorization-authorizationfilter}

Spring Security allows you to [model your authorization](/spring/spring-security/servlet/authorization/) at the request level.
For example, with Spring Security you can say that all pages under `/admin` require one authority while all other pages simply require authentication.

By default, Spring Security requires that every request be authenticated.
That said, any time you use [an `HttpSecurity` instance](/spring/spring-security/servlet/configuration/java#jc-httpsecurity), it’s necessary to declare your authorization rules.

<a id="activate-request-security"></a>

Whenever you have an `HttpSecurity` instance, you should at least do:

::: code-group
```java [Java]
http
    .authorizeHttpRequests((authorize) -> authorize
        .anyRequest().authenticated()
    )
```

```kotlin [Kotlin]
http {
    authorizeHttpRequests {
        authorize(anyRequest, authenticated)
    }
}
```

```xml [Xml]
<http>
    <intercept-url pattern="/**" access="authenticated"/>
</http>
```
:::

This tells Spring Security that any endpoint in your application requires that the security context at a minimum be authenticated in order to allow it.

In many cases, your authorization rules will be more sophisticated than that, so please consider the following use cases:

- I have an app that uses `authorizeRequests` and I want to [migrate it to `authorizeHttpRequests`](#migrate-authorize-requests)
- I want to [understand how the `AuthorizationFilter` components work](#request-authorization-architecture)
- I want to [match requests](#match-requests) based on a pattern; specifically [regex](#match-by-regex)
- I want to match request, and I map Spring MVC to [something other than the default servlet](#mvc-not-default-servlet)
- I want to [authorize requests](#authorize-requests)
- I want to [match a request programmatically](#match-by-custom)
- I want to [authorize a request programmatically](#authorize-requests)
- I want to [delegate request authorization](#remote-authorization-manager) to a policy agent
- I want to [customize how authorization managers are created](#customizing-authorization-managers)

## Understanding How Request Authorization Components Work {#request-authorization-architecture}

::: info NOTE
This section builds on [Servlet Architecture and Implementation](/spring/spring-security/servlet/architecture#servlet-architecture) by digging deeper into how [authorization](/spring/spring-security/servlet/authorization/#servlet-authorization) works at the request level in Servlet-based applications.
:::

![authorizationfilter](/spring/spring-security/images/servlet/authorization/authorizationfilter.png)

- ![number 1](/spring/spring-security/images/icons/number_1.png) First, the `AuthorizationFilter` constructs a `Supplier` that retrieves an  [Authentication](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-authentication) from the [SecurityContextHolder](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-securitycontextholder).

- ![number 2](/spring/spring-security/images/icons/number_2.png) Second, it passes the `Supplier<Authentication>` and the `HttpServletRequest` to the [`AuthorizationManager`](/spring/spring-security/servlet/architecture#authz-authorization-manager).
  The `AuthorizationManager` matches the request to the patterns in `authorizeHttpRequests`, and runs the corresponding rule.

  - ![number 3](/spring/spring-security/images/icons/number_3.png) If authorization is denied, [an `AuthorizationDeniedEvent` is published](/spring/spring-security/servlet/authorization/events), and an `AccessDeniedException` is thrown.
    In this case the [`ExceptionTranslationFilter`](/spring/spring-security/servlet/architecture#servlet-exceptiontranslationfilter) handles the `AccessDeniedException`.
  - ![number 4](/spring/spring-security/images/icons/number_4.png) If access is granted, [an `AuthorizationGrantedEvent` is published](/spring/spring-security/servlet/authorization/events) and `AuthorizationFilter` continues with the [FilterChain](/spring/spring-security/servlet/architecture#servlet-filters-review) which allows the application to process normally.

### undefined Is Last By Default {#242-is-last-by-default}

The `AuthorizationFilter` is last in [the Spring Security filter chain](/spring/spring-security/servlet/architecture#servlet-filterchain-figure) by default.
This means that Spring Security’s [authentication filters](/spring/spring-security/servlet/authentication/), [exploit protections](/spring/spring-security/servlet/exploits/), and other filter integrations do not require authorization.
If you add filters of your own before the `AuthorizationFilter`, they will also not require authorization; otherwise, they will.

A place where this typically becomes important is when you are adding [Spring MVC](https://docs.spring.io/spring-framework/reference/7.0.11/web.html#spring-web) endpoints.
Because they are executed by the [`DispatcherServlet`](https://docs.spring.io/spring-framework/reference/7.0.11/web.html#mvc-servlet) and this comes after the `AuthorizationFilter`, your endpoints need to be [included in `authorizeHttpRequests` to be permitted](#authorizing-endpoints).

### All Dispatches Are Authorized {#all-dispatches-are-authorized}

The `AuthorizationFilter` runs not just on every request, but on every dispatch.
This means that the `REQUEST` dispatch needs authorization, but also `FORWARD`s, `ERROR`s, and `INCLUDE`s.

For example, [Spring MVC](https://docs.spring.io/spring-framework/reference/7.0.11/web.html#spring-web) can `FORWARD` the request to a view resolver that renders a Thymeleaf template, like so:

::: code-group
```java [Java]
@Controller
public class MyController {
    @GetMapping("/endpoint")
    public String endpoint() {
        return "endpoint";
    }
}
```

```kotlin [Kotlin]
@Controller
class MyController {
    @GetMapping("/endpoint")
    fun endpoint(): String {
        return "endpoint"
    }
}
```
:::

In this case, authorization happens twice; once for authorizing `/endpoint` and once for forwarding to Thymeleaf to render the "endpoint" template.

For that reason, you may want to [permit all `FORWARD` dispatches](#match-by-dispatcher-type).

Another example of this principle is [how Spring Boot handles errors](https://docs.spring.io/spring-boot/4.1.0/reference/web/servlet.html#web.servlet.spring-mvc.error-handling).
If the container catches an exception, say like the following:

::: code-group
```java [Java]
@Controller
public class MyController {
    @GetMapping("/endpoint")
    public String endpoint() {
        throw new UnsupportedOperationException("unsupported");
    }
}
```

```kotlin [Kotlin]
@Controller
class MyController {
    @GetMapping("/endpoint")
    fun endpoint(): String {
        throw UnsupportedOperationException("unsupported")
    }
}
```
:::

then Boot will dispatch it to the `ERROR` dispatch.

In that case, authorization also happens twice; once for authorizing `/endpoint` and once for dispatching the error.

For that reason, you may want to [permit all `ERROR` dispatches](#match-by-dispatcher-type).

### undefined Lookup is Deferred {#243-lookup-is-deferred}

Remember that [the `AuthorizationManager` API uses a `Supplier<Authentication>`](/spring/spring-security/servlet/authorization/architecture#_the_authorizationmanager).

This matters with `authorizeHttpRequests` when requests are [always permitted or always denied](#authorize-requests).
In those cases, [the `Authentication`](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-authentication) is not queried, making for a faster request.

## Authorizing an Endpoint {#authorizing-endpoints}

You can configure Spring Security to have different rules by adding more rules in order of precedence.

If you want to require that `/endpoint` only be accessible by end users with the `USER` authority, then you can do:

::: code-group
```java [Java]
@Bean
public SecurityFilterChain web(HttpSecurity http) throws Exception {
    http
        .authorizeHttpRequests((authorize) -> authorize
	    .requestMatchers("/endpoint").hasAuthority("USER")
            .anyRequest().authenticated()
        );
        // ...

    return http.build();
}
```

```kotlin [Kotlin]
@Bean
fun web(http: HttpSecurity): SecurityFilterChain {
    http {
        authorizeHttpRequests {
            authorize("/endpoint", hasAuthority("USER"))
            authorize(anyRequest, authenticated)
        }
    }

    return http.build()
}
```

```xml [Xml]
<http>
    <intercept-url pattern="/endpoint" access="hasAuthority('USER')"/>
    <intercept-url pattern="/**" access="authenticated"/>
</http>
```
:::

As you can see, the declaration can be broken up in to pattern/rule pairs.

`AuthorizationFilter` processes these pairs in the order listed, applying only the first match to the request.
This means that even though `/**` would also match for `/endpoint` the above rules are not a problem.
The way to read the above rules is "if the request is `/endpoint`, then require the `USER` authority; else, only require authentication".

Spring Security supports several patterns and several rules; you can also programmatically create your own of each.

Once authorized, you can test it using [Security’s test support](/spring/spring-security/servlet/test/method#test-method-withmockuser) in the following way:

::: code-group
```java [Java]
@WithMockUser(authorities="USER")
@Test
void endpointWhenUserAuthorityThenAuthorized() {
    this.mvc.perform(get("/endpoint"))
        .andExpect(status().isOk());
}

@WithMockUser
@Test
void endpointWhenNotUserAuthorityThenForbidden() {
    this.mvc.perform(get("/endpoint"))
        .andExpect(status().isForbidden());
}

@Test
void anyWhenUnauthenticatedThenUnauthorized() {
    this.mvc.perform(get("/any"))
        .andExpect(status().isUnauthorized());
}
```
:::

## Matching Requests {#match-requests}

Above you’ve already seen [two ways to match requests](#authorizing-endpoints).

The first you saw was the simplest, which is to match any request.

The second is to match by a URI pattern.
Spring Security supports two languages for URI pattern-matching: [Ant](#match-by-ant) (as seen above) and [Regular Expressions](#match-by-regex).

### Matching Using Ant {#match-by-ant}

Ant is the default language that Spring Security uses to match requests.

You can use it to match a single endpoint or a directory, and you can even capture placeholders for later use.
You can also refine it to match a specific set of HTTP methods.

Let’s say that you instead of wanting to match the `/endpoint` endpoint, you want to match all endpoints under the `/resource` directory.
In that case, you can do something like the following:

::: code-group
```java [Java]
http
    .authorizeHttpRequests((authorize) -> authorize
        .requestMatchers("/resource/**").hasAuthority("USER")
        .anyRequest().authenticated()
    )
```

```kotlin [Kotlin]
http {
    authorizeHttpRequests {
        authorize("/resource/**", hasAuthority("USER"))
        authorize(anyRequest, authenticated)
    }
}
```

```xml [Xml]
<http>
    <intercept-url pattern="/resource/**" access="hasAuthority('USER')"/>
    <intercept-url pattern="/**" access="authenticated"/>
</http>
```
:::

The way to read this is "if the request is `/resource` or some subdirectory, require the `USER` authority; otherwise, only require authentication"

You can also extract path values from the request, as seen below:

::: code-group
```java [Java]
http
    .authorizeHttpRequests((authorize) -> authorize
        .requestMatchers("/resource/{name}").access(new WebExpressionAuthorizationManager("#name == authentication.name"))
        .anyRequest().authenticated()
    )
```

```kotlin [Kotlin]
http {
    authorizeHttpRequests {
        authorize("/resource/{name}", WebExpressionAuthorizationManager("#name == authentication.name"))
        authorize(anyRequest, authenticated)
    }
}
```

```xml [Xml]
<http>
    <intercept-url pattern="/resource/{name}" access="#name == authentication.name"/>
    <intercept-url pattern="/**" access="authenticated"/>
</http>
```
:::

Once authorized, you can test it using [Security’s test support](/spring/spring-security/servlet/test/method#test-method-withmockuser) in the following way:

::: code-group
```java [Java]
@WithMockUser(authorities="USER")
@Test
void endpointWhenUserAuthorityThenAuthorized() {
    this.mvc.perform(get("/resource/jon"))
        .andExpect(status().isOk());
}

@WithMockUser
@Test
void endpointWhenNotUserAuthorityThenForbidden() {
    this.mvc.perform(get("/resource/jon"))
        .andExpect(status().isForbidden());
}

@Test
void anyWhenUnauthenticatedThenUnauthorized() {
    this.mvc.perform(get("/any"))
        .andExpect(status().isUnauthorized());
}
```
:::

::: info NOTE
Spring Security only matches paths.
If you want to match query parameters, you will need a custom request matcher.
:::

### Matching Using Regular Expressions {#match-by-regex}

Spring Security supports matching requests against a regular expression.
This can come in handy if you want to apply more strict matching criteria than `**` on a subdirectory.

For example, consider a path that contains the username and the rule that all usernames must be alphanumeric.
You can use [`RegexRequestMatcher`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/util/matcher/RegexRequestMatcher.html) to respect this rule, like so:

::: code-group
```java [Java]
http
    .authorizeHttpRequests((authorize) -> authorize
        .requestMatchers(RegexRequestMatcher.regexMatcher("/resource/[A-Za-z0-9]+")).hasAuthority("USER")
        .anyRequest().denyAll()
    )
```

```kotlin [Kotlin]
http {
    authorizeHttpRequests {
        authorize(RegexRequestMatcher.regexMatcher("/resource/[A-Za-z0-9]+"), hasAuthority("USER"))
        authorize(anyRequest, denyAll)
    }
}
```

```xml [Xml]
<http>
    <intercept-url request-matcher="regex" pattern="/resource/[A-Za-z0-9]+" access="hasAuthority('USER')"/>
    <intercept-url pattern="/**" access="denyAll"/>
</http>
```
:::

### Matching By Http Method {#match-by-httpmethod}

You can also match rules by HTTP method.
One place where this is handy is when authorizing by permissions granted, like being granted a `read` or `write` privilege.

To require all `GET`s to have the `read` permission and all `POST`s to have the `write` permission, you can do something like this:

::: code-group
```java [Java]
http
    .authorizeHttpRequests((authorize) -> authorize
        .requestMatchers(HttpMethod.GET).hasAuthority("read")
        .requestMatchers(HttpMethod.POST).hasAuthority("write")
        .anyRequest().denyAll()
    )
```

```kotlin [Kotlin]
http {
    authorizeHttpRequests {
        authorize(HttpMethod.GET, hasAuthority("read"))
        authorize(HttpMethod.POST, hasAuthority("write"))
        authorize(anyRequest, denyAll)
    }
}
```

```xml [Xml]
<http>
    <intercept-url http-method="GET" pattern="/**" access="hasAuthority('read')"/>
    <intercept-url http-method="POST" pattern="/**" access="hasAuthority('write')"/>
    <intercept-url pattern="/**" access="denyAll"/>
</http>
```
:::

These authorization rules should read as: "if the request is a GET, then require `read` permission; else, if the request is a POST, then require `write` permission; else, deny the request"

::: tip TIP
Denying the request by default is a healthy security practice since it turns the set of rules into an allow list.
:::

Once authorized, you can test it using [Security’s test support](/spring/spring-security/servlet/test/method#test-method-withmockuser) in the following way:

::: code-group
```java [Java]
@WithMockUser(authorities="read")
@Test
void getWhenReadAuthorityThenAuthorized() {
    this.mvc.perform(get("/any"))
        .andExpect(status().isOk());
}

@WithMockUser
@Test
void getWhenNoReadAuthorityThenForbidden() {
    this.mvc.perform(get("/any"))
        .andExpect(status().isForbidden());
}

@WithMockUser(authorities="write")
@Test
void postWhenWriteAuthorityThenAuthorized() {
    this.mvc.perform(post("/any").with(csrf()))
        .andExpect(status().isOk());
}

@WithMockUser(authorities="read")
@Test
void postWhenNoWriteAuthorityThenForbidden() {
    this.mvc.perform(post("/any").with(csrf()))
        .andExpect(status().isForbidden());
}
```
:::

### Matching By Dispatcher Type {#match-by-dispatcher-type}

::: info NOTE
This feature is not currently supported in XML
:::

As stated earlier, Spring Security [authorizes all dispatcher types by default](#_all_dispatches_are_authorized).
And even though [the security context](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-securitycontext) established on the `REQUEST` dispatch carries over to subsequent dispatches, subtle mismatches can sometimes cause an unexpected `AccessDeniedException`.

To address that, you can configure Spring Security Java configuration to allow dispatcher types like `FORWARD` and `ERROR`, like so:

::: code-group
```java [Java]
http
    .authorizeHttpRequests((authorize) -> authorize
        .dispatcherTypeMatchers(DispatcherType.FORWARD, DispatcherType.ERROR).permitAll()
        .requestMatchers("/endpoint").permitAll()
        .anyRequest().denyAll()
    )
```

```kotlin [Kotlin]
http {
    authorizeHttpRequests {
        authorize(DispatcherTypeRequestMatcher(DispatcherType.FORWARD), permitAll)
        authorize(DispatcherTypeRequestMatcher(DispatcherType.ERROR), permitAll)
        authorize("/endpoint", permitAll)
        authorize(anyRequest, denyAll)
    }
}
```
:::

### Matching by Servlet Path {#match-by-mvc}

Generally speaking, you can use `requestMatchers(String)` as demonstrated above.

However, if you have authorization rules from multiple servlets, you need to specify those:

::: code-group
```java [Java]
import static org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher.withDefaults;

@Bean
SecurityFilterChain appEndpoints(HttpSecurity http) {
	PathPatternRequestMatcher.Builder mvc = withDefaults().basePath("/spring-mvc");
	http
        .authorizeHttpRequests((authorize) -> authorize
            .requestMatchers(mvc.matcher("/admin/**")).hasAuthority("admin")
            .requestMatchers(mvc.matcher("/my/controller/**")).hasAuthority("controller")
            .anyRequest().authenticated()
        );

	return http.build();
}
```

```kotlin [Kotlin]
@Bean
fun appEndpoints(http: HttpSecurity): SecurityFilterChain {
    http {
        authorizeHttpRequests {
            authorize("/spring-mvc", "/admin/**", hasAuthority("admin"))
            authorize("/spring-mvc", "/my/controller/**", hasAuthority("controller"))
            authorize(anyRequest, authenticated)
        }
    }
}
```

```xml [Xml]
<http>
    <intercept-url servlet-path="/spring-mvc" pattern="/admin/**" access="hasAuthority('admin')"/>
    <intercept-url servlet-path="/spring-mvc" pattern="/my/controller/**" access="hasAuthority('controller')"/>
    <intercept-url pattern="/**" access="authenticated"/>
</http>
```
:::

This is because Spring Security requires all URIs to be absolute (minus the context path).

::: tip TIP
There are several other components that create request matchers for you like [`PathRequest#toStaticResources#atCommonLocations`](https://docs.spring.io/spring-boot/4.1.0/api/java/org/springframework/boot/security/autoconfigure/web/servlet/PathRequest.html)
:::

If most of your authorization rules sit under the same servlet path, you can [publish a `PathPatternRequestMatcher.Builder` bean](/spring/spring-security/servlet/integrations/mvc#mvc-requestmatcher) with that base path; Spring Security then applies it to the string overloads of `authorizeHttpRequests((authorize) -> authorize.requestMatchers(...))`, `HttpSecurity#securityMatcher(...)` / `#securityMatchers(...)`, and `WebSecurityCustomizer#ignoring().requestMatchers(...)`.

### Using a Custom Matcher {#match-by-custom}

::: info NOTE
This feature is not currently supported in XML
:::

In Java configuration, you can create your own [`RequestMatcher`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/util/matcher/RequestMatcher.html) and supply it to the DSL like so:

::: code-group
```java [Java]
RequestMatcher printview = (request) -> request.getParameter("print") != null;
http
    .authorizeHttpRequests((authorize) -> authorize
        .requestMatchers(printview).hasAuthority("print")
        .anyRequest().authenticated()
    )
```

```kotlin [Kotlin]
val printview: RequestMatcher = { (request) -> request.getParameter("print") != null }
http {
    authorizeHttpRequests {
        authorize(printview, hasAuthority("print"))
        authorize(anyRequest, authenticated)
    }
}
```
:::

::: tip TIP
Because [`RequestMatcher`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/util/matcher/RequestMatcher.html) is a functional interface, you can supply it as a lambda in the DSL.
However, if you want to extract values from the request, you will need to have a concrete class since that requires overriding a `default` method.
:::

Once authorized, you can test it using [Security’s test support](/spring/spring-security/servlet/test/method#test-method-withmockuser) in the following way:

::: code-group
```java [Java]
@WithMockUser(authorities="print")
@Test
void printWhenPrintAuthorityThenAuthorized() {
    this.mvc.perform(get("/any?print"))
        .andExpect(status().isOk());
}

@WithMockUser
@Test
void printWhenNoPrintAuthorityThenForbidden() {
    this.mvc.perform(get("/any?print"))
        .andExpect(status().isForbidden());
}
```
:::

## Authorizing Requests {#authorize-requests}

Once a request is matched, you can authorize it in several ways [already seen](#match-requests) like `permitAll`, `denyAll`, and `hasAuthority`.

As a quick summary, here are the authorization rules built into the DSL:

- `permitAll` - The request requires no authorization and is a public endpoint; note that in this case, [the `Authentication`](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-authentication) is never retrieved from the session
- `denyAll` - The request is not allowed under any circumstances; note that in this case, the `Authentication` is never retrieved from the session
- `hasAuthority` - The request requires that the `Authentication` have [a `GrantedAuthority`](/spring/spring-security/servlet/authorization/architecture#authz-authorities) that matches the given value
- `hasRole` - A shortcut for `hasAuthority` that prefixes `ROLE_` or whatever is configured as the default prefix
- `hasAnyAuthority` - The request requires that the `Authentication` have a `GrantedAuthority` that matches any of the given values
- `hasAnyRole` - A shortcut for `hasAnyAuthority` that prefixes `ROLE_` or whatever is configured as the default prefix
- `hasAllRoles` - A shortcut for `hasAllAuthorities` that prefixes `ROLE_` or whatever is configured as the default prefix
- `hasAllAuthorities` - The request requires that the `Authentication` have a `GrantedAuthority` that matches all of the given values
- `access` - The request uses this custom `AuthorizationManager` to determine access

Having now learned the patterns, rules, and how they can be paired together, you should be able to understand what is going on in this more complex example:

::: code-group
```java [Java]
import static jakarta.servlet.DispatcherType.*;

import static org.springframework.security.authorization.AuthorizationManagers.allOf;
import static org.springframework.security.authorization.AuthorityAuthorizationManager.hasAuthority;
import static org.springframework.security.authorization.AuthorityAuthorizationManager.hasRole;

@Bean
SecurityFilterChain web(HttpSecurity http) throws Exception {
	http
		// ...
		.authorizeHttpRequests((authorize) -> authorize                                  (1)
            .dispatcherTypeMatchers(FORWARD, ERROR).permitAll() (2)
			.requestMatchers("/static/**", "/signup", "/about").permitAll()         (3)
			.requestMatchers("/admin/**").hasRole("ADMIN")                             (4)
			.requestMatchers("/db/**").hasAllAuthorities("db", "ROLE_ADMIN")   (5)
			.anyRequest().denyAll()                                                (6)
		);

	return http.build();
}
```
:::

1. There are multiple authorization rules specified.
   Each rule is considered in the order they were declared.
2. Dispatches `FORWARD` and `ERROR` are permitted to allow [Spring MVC](https://docs.spring.io/spring-framework/reference/7.0.11/web.html#spring-web) to render views and Spring Boot to render errors
3. We specified multiple URL patterns that any user can access.
   Specifically, any user can access a request if the URL starts with "/static/", equals "/signup", or equals "/about".
4. Any URL that starts with "/admin/" will be restricted to users who have the role "ROLE_ADMIN".
   You will notice that since we are invoking the `hasRole` method we do not need to specify the "ROLE\_" prefix.
5. Any URL that starts with "/db/" requires the user to have both been granted the "db" permission as well as be a "ROLE_ADMIN".
   You will notice that since we are using the `hasAllAuthorities` expression we must specify the "ROLE\_" prefix.
6. Any URL that has not already been matched on is denied access.
   This is a good strategy if you do not want to accidentally forget to update your authorization rules.

## Customizing Authorization Managers {#customizing-authorization-managers}

When you use the `authorizeHttpRequests` DSL, Spring Security takes care of creating the appropriate `AuthorizationManager` instances for you.
In certain cases, you may want to customize what is created in order to have complete control over how authorization decisions are made [at the framework level](/spring/spring-security/servlet/authorization/architecture#authz-delegate-authorization-manager).

In order to take control of creating instances of `AuthorizationManager` for authorizing HTTP requests, you can create a custom [`AuthorizationManagerFactory`](/spring/spring-security/servlet/authorization/architecture#authz-authorization-manager-factory).
For example, let’s say you want to create a convention that authenticated users must be authenticated *AND* have the `USER` role.
To do this, you can create a custom implementation for HTTP requests as in the following example:

::: code-group
```java [Java]
@Component
public class CustomHttpRequestsAuthorizationManagerFactory
		implements AuthorizationManagerFactory<RequestAuthorizationContext> {

	private final AuthorizationManagerFactory<RequestAuthorizationContext> delegate =
			new DefaultAuthorizationManagerFactory<>();

	@Override
	public AuthorizationManager<RequestAuthorizationContext> authenticated() {
		return AuthorizationManagers.allOf(
			this.delegate.authenticated(),
			this.delegate.hasRole("USER")
		);
	}

}
```

```kotlin [Kotlin]
@Component
class CustomHttpRequestsAuthorizationManagerFactory : AuthorizationManagerFactory<RequestAuthorizationContext> {
    private val delegate = DefaultAuthorizationManagerFactory<RequestAuthorizationContext>()

    override fun authenticated(): AuthorizationManager<RequestAuthorizationContext> {
        return AuthorizationManagers.allOf(
            delegate.authenticated(),
            delegate.hasRole("USER")
        )
    }
}
```
:::

Now, whenever you [require authentication](#activate-request-security), Spring Security will automatically invoke your custom factory to create an instance of `AuthorizationManager` that requires authentication *AND* the `USER` role.

::: tip TIP
We use this as a simple example of creating a custom `AuthorizationManagerFactory`, though it is also possible (and often simpler) to replace a specific `AuthorizationManager` only for a particular request.
See [remote-authorization-manager](#remote-authorization-manager) for an example.
:::

## Expressing Authorization with SpEL {#authorization-expressions}

While using a concrete `AuthorizationManager` is recommended, there are some cases where an expression is necessary, like with `<intercept-url>` or with JSP Taglibs.
For that reason, this section will focus on examples from those domains.

Given that, let’s cover Spring Security’s Web Security Authorization SpEL API a bit more in depth.

Spring Security encapsulates all of its authorization fields and methods in a set of root objects.
The most generic root object is called `SecurityExpressionRoot` and it forms the basis for `WebSecurityExpressionRoot`.
Spring Security supplies this root object to `StandardEvaluationContext` when preparing to evaluate an authorization expression.

### Using Authorization Expression Fields and Methods {#using-authorization-expression-fields-and-methods}

The first thing this provides is an enhanced set of authorization fields and methods to your SpEL expressions.
What follows is a quick overview of the most common methods:

- `permitAll` - The request requires no authorization to be invoked; note that in this case, [the `Authentication`](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-authentication) is never retrieved from the session
- `denyAll` - The request is not allowed under any circumstances; note that in this case, the `Authentication` is never retrieved from the session
- `hasAuthority` - The request requires that the `Authentication` have [a `GrantedAuthority`](/spring/spring-security/servlet/authorization/architecture#authz-authorities) that matches the given value
- `hasRole` - A shortcut for `hasAuthority` that prefixes `ROLE_` or whatever is configured as the default prefix
- `hasAnyAuthority` - The request requires that the `Authentication` have a `GrantedAuthority` that matches any of the given values
- `hasAnyRole` - A shortcut for `hasAnyAuthority` that prefixes `ROLE_` or whatever is configured as the default prefix
- `hasPermission` - A hook into your `PermissionEvaluator` instance for doing object-level authorization

And here is a brief look at the most common fields:

- `authentication` - The `Authentication` instance associated with this method invocation
- `principal` - The `Authentication#getPrincipal` associated with this method invocation

Having now learned the patterns, rules, and how they can be paired together, you should be able to understand what is going on in this more complex example:

::: code-group
```java [Xml]
<http>
    <intercept-url pattern="/static/**" access="permitAll"/> (1)
    <intercept-url pattern="/admin/**" access="hasRole('ADMIN')"/> (2)
    <intercept-url pattern="/db/**" access="hasAuthority('db') and hasRole('ADMIN')"/> (3)
    <intercept-url pattern="/**" access="denyAll"/> (4)
</http>
```
:::

1. We specified a URL pattern that any user can access.
   Specifically, any user can access a request if the URL starts with "/static/".
2. Any URL that starts with "/admin/" will be restricted to users who have the role "ROLE_ADMIN".
   You will notice that since we are invoking the `hasRole` method we do not need to specify the "ROLE\_" prefix.
3. Any URL that starts with "/db/" requires the user to have both been granted the "db" permission as well as be a "ROLE_ADMIN".
   You will notice that since we are using the `hasRole` expression we do not need to specify the "ROLE\_" prefix.
4. Any URL that has not already been matched on is denied access.
   This is a good strategy if you do not want to accidentally forget to update your authorization rules.

### Using Path Parameters {#using_path_parameters}

Additionally, Spring Security provides a mechanism for discovering path parameters so they can also be accessed in the SpEL expression as well.

For example, you can access a path parameter in your SpEL expression in the following way:

::: code-group
```xml [Xml]
<http>
    <intercept-url pattern="/resource/{name}" access="#name == authentication.name"/>
    <intercept-url pattern="/**" access="authenticated"/>
</http>
```
:::

This expression refers to the path variable after `/resource/` and requires that it is equal to `Authentication#getName`.

### Use an Authorization Database, Policy Agent, or Other Service {#remote-authorization-manager}

If you want to configure Spring Security to use a separate service for authorization, you can create your own `AuthorizationManager` and match it to `anyRequest`.

First, your `AuthorizationManager` may look something like this:

::: code-group
```java [Java]
@Component
public final class OpenPolicyAgentAuthorizationManager implements AuthorizationManager<RequestAuthorizationContext> {
    @Override
    public AuthorizationResult authorize(Supplier<Authentication> authentication, RequestAuthorizationContext context) {
        // make request to Open Policy Agent
    }
}
```
:::

Then, you can wire it into Spring Security in the following way:

::: code-group
```java [Java]
@Bean
SecurityFilterChain web(HttpSecurity http, AuthorizationManager<RequestAuthorizationContext> authz) throws Exception {
	http
		// ...
		.authorizeHttpRequests((authorize) -> authorize
            .anyRequest().access(authz)
		);

	return http.build();
}
```
:::

### Favor `permitAll` over `ignoring` {#favor-permitall}

When you have static resources it can be tempting to configure the filter chain to ignore these values.
A more secure approach is to permit them using `permitAll` like so:

::: code-group
```java [Java]
http
    .authorizeHttpRequests((authorize) -> authorize
        .requestMatchers("/css/**").permitAll()
        .anyRequest().authenticated()
    )
```

```kotlin [Kotlin]
http {
    authorizeHttpRequests {
        authorize("/css/**", permitAll)
        authorize(anyRequest, authenticated)
    }
}
```
:::

It’s more secure because even with static resources it’s important to write secure headers, which Spring Security cannot do if the request is ignored.

In this past, this came with a performance tradeoff since the session was consulted by Spring Security on every request.
As of Spring Security 6, however, the session is no longer pinged unless required by the authorization rule.
Because the performance impact is now addressed, Spring Security recommends using at least `permitAll` for all requests.

## Migrating from `authorizeRequests` {#migrate-authorize-requests}

::: info NOTE
`AuthorizationFilter` supersedes [`FilterSecurityInterceptor`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/access/intercept/FilterSecurityInterceptor.html).
To remain backward compatible, `FilterSecurityInterceptor` remains the default.
This section discusses how `AuthorizationFilter` works and how to override the default configuration.
:::

The [`AuthorizationFilter`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/access/intercept/AuthorizationFilter.html) provides [authorization](/spring/spring-security/servlet/authorization/#servlet-authorization) for `HttpServletRequest`s.
It is inserted into the [FilterChainProxy](/spring/spring-security/servlet/architecture#servlet-filterchainproxy) as one of the [Security Filters](/spring/spring-security/servlet/architecture#servlet-security-filters).

You can override the default when you declare a `SecurityFilterChain`.
Instead of using [`authorizeRequests`](<https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/config/annotation/web/builders/HttpSecurity.html#authorizeRequests()>), use `authorizeHttpRequests`, like so:

::: code-group
```java [Java]
@Bean
SecurityFilterChain web(HttpSecurity http) throws AuthenticationException {
    http
        .authorizeHttpRequests((authorize) -> authorize
            .anyRequest().authenticated();
        )
        // ...

    return http.build();
}
```
:::

This improves on `authorizeRequests` in a number of ways:

1. Uses the simplified `AuthorizationManager` API instead of metadata sources, config attributes, decision managers, and voters.
   This simplifies reuse and customization.
2. Delays `Authentication` lookup.
   Instead of the authentication needing to be looked up for every request, it will only look it up in requests where an authorization decision requires authentication.
3. Bean-based configuration support.

When `authorizeHttpRequests` is used instead of `authorizeRequests`, then [`AuthorizationFilter`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/access/intercept/AuthorizationFilter.html) is used instead of [`FilterSecurityInterceptor`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/access/intercept/FilterSecurityInterceptor.html).

### Migrating Expressions {#migrating-expressions}

Where possible, it is recommended that you use type-safe authorization managers instead of SpEL.
For Java configuration, [`WebExpressionAuthorizationManager`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/access/expression/WebExpressionAuthorizationManager.html) is available to help migrate legacy SpEL.

To use `WebExpressionAuthorizationManager`, you can construct one with the expression you are trying to migrate, like so:

::: code-group
```java [Java]
.requestMatchers("/test/**").access(new WebExpressionAuthorizationManager("hasRole('ADMIN') && hasRole('USER')"))
```

```kotlin [Kotlin]
.requestMatchers("/test/**").access(WebExpressionAuthorizationManager("hasRole('ADMIN') && hasRole('USER')"))
```
:::

To migrate several, you can use `WebExpressionAuthorizationManager#withDefaults`:

::: code-group
```java [Java]
WebExpressionAuthorizationManager.Builder authz = WebExpressionAuthorizationManager.withDefaults();
.requestMatchers("/test/**").access(authz.expression("hasRole('ADMIN') && hasRole('USER')"))
.requestMatchers("/test/**").access(authz.expression("permitAll"))
```

```kotlin [Kotlin]
var authz = WebExpressionAuthorizationManager.withDefaults()
.requestMatchers("/test/**").access(authz.expression("hasRole('ADMIN') && hasRole('USER')"))
.requestMatchers("/test/**").access(authz.expression("permitAll"))
```
:::

If you are referring to a bean in your expression like so: `@webSecurity.check(authentication, request)`, it’s recommended that you instead call the bean directly, which will look something like the following:

::: code-group
```java [Java]
.requestMatchers("/test/**").access((authentication, context) ->
    new AuthorizationDecision(webSecurity.check(authentication.get(), context.getRequest())))
```

```kotlin [Kotlin]
.requestMatchers("/test/**").access((authentication, context): AuthorizationManager<RequestAuthorizationContext> ->
    AuthorizationDecision(webSecurity.check(authentication.get(), context.getRequest())))
```
:::

For complex instructions that include bean references as well as other expressions, it is recommended that you change those to implement `AuthorizationManager` and refer to them by calling `.access(AuthorizationManager)`.

If you are not able to do that, you can publish [`WebExpressionAuthorizationManager$Builder`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/access/expression/WebExpressionAuthorizationManager$Builder.html) as a bean:

::: code-group
```java [Java]
@Bean
WebExpressionAuthorizationManager.Builder authz() {
	return WebExpressionAuthorizationManager.withDefaults();
}
```

```kotlin [Kotlin]
@Bean
fun authz(): WebExpressionAuthorizationManager.Builder {
	return WebExpressionAuthorizationManager.withDefaults()
}
```
:::

Then, expressions passed to that builder will be able to refer to beans.

## Security Matchers {#security-matchers}

The [`RequestMatcher`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/util/matcher/RequestMatcher.html) interface is used to determine if a request matches a given rule.
We use `securityMatchers` to determine if [a given `HttpSecurity`](/spring/spring-security/servlet/configuration/java#jc-httpsecurity) should be applied to a given request.
The same way, we can use `requestMatchers` to determine the authorization rules that we should apply to a given request.
Look at the following example:

::: code-group
```java [Java]
@Configuration
@EnableWebSecurity
public class SecurityConfig {

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
		http
			.securityMatcher("/api/**")                            (1)
			.authorizeHttpRequests((authorize) -> authorize
				.requestMatchers("/api/user/**").hasRole("USER")   (2)
				.requestMatchers("/api/admin/**").hasRole("ADMIN") (3)
				.anyRequest().authenticated()                      (4)
			)
			.formLogin(withDefaults());
		return http.build();
	}
}
```

```kotlin [Kotlin]
@Configuration
@EnableWebSecurity
open class SecurityConfig {

    @Bean
    open fun web(http: HttpSecurity): SecurityFilterChain {
        http {
            securityMatcher("/api/**")                                           (1)
            authorizeHttpRequests {
                authorize("/api/user/**", hasRole("USER"))                       (2)
                authorize("/api/admin/**", hasRole("ADMIN"))                     (3)
                authorize(anyRequest, authenticated)                             (4)
            }
        }
        return http.build()
    }

}
```
:::

1. Configure `HttpSecurity` to only be applied to URLs that start with `/api/`
2. Allow access to URLs that start with `/api/user/` to users with the `USER` role
3. Allow access to URLs that start with `/api/admin/` to users with the `ADMIN` role
4. Any other request that doesn’t match the rules above, will require authentication

The `securityMatcher(s)` and `requestMatcher(s)` methods will construct `RequestMatcher`s using a [`PathPatternRequestMatcher$Builder`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/servlet/util/matcher/PathPatternRequestMatcher$Builder.html) bean, if available.
You can read more about the Spring MVC integration [here](/spring/spring-security/servlet/integrations/mvc).

If you want to use a specific `RequestMatcher`, just pass an implementation to the `securityMatcher` and/or `requestMatcher` methods:

::: code-group
```java [Java]
import static org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher.withDefaults; (1)
import static org.springframework.security.web.util.matcher.RegexRequestMatcher.regexMatcher;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
		http
			.securityMatcher(antMatcher("/api/**"))                              (2)
			.authorizeHttpRequests((authorize) -> authorize
				.requestMatchers(withDefaults().matcher("/api/user/**")).hasRole("USER")     (3)
				.requestMatchers(regexMatcher("/api/admin/.*")).hasRole("ADMIN") (4)
				.requestMatchers(new MyCustomRequestMatcher()).hasRole("SUPERVISOR")     (5)
				.anyRequest().authenticated()
			)
			.formLogin(withDefaults());
		return http.build();
	}
}

public class MyCustomRequestMatcher implements RequestMatcher {

    @Override
    public boolean matches(HttpServletRequest request) {
        // ...
    }
}
```

```kotlin [Kotlin]
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher.withDefaults (1)
import org.springframework.security.web.util.matcher.RegexRequestMatcher.regexMatcher

@Configuration
@EnableWebSecurity
open class SecurityConfig {

    @Bean
    open fun web(http: HttpSecurity): SecurityFilterChain {
        http {
            securityMatcher(antMatcher("/api/**"))                               (2)
            authorizeHttpRequests {
                authorize(withDefaults().matcher("/api/user/**"), hasRole("USER"))           (3)
                authorize(regexMatcher("/api/admin/**"), hasRole("ADMIN"))       (4)
                authorize(MyCustomRequestMatcher(), hasRole("SUPERVISOR"))       (5)
                authorize(anyRequest, authenticated)
            }
        }
        return http.build()
    }

}
```
:::

1. Import the static factory methods from `PathPatternRequestMatcher` and `RegexRequestMatcher` to create `RequestMatcher` instances.
2. Configure `HttpSecurity` to only be applied to URLs that start with `/api/`, using `PathPatternRequestMatcher`
3. Allow access to URLs that start with `/api/user/` to users with the `USER` role, using `PathPatternRequestMatcher`
4. Allow access to URLs that start with `/api/admin/` to users with the `ADMIN` role, using `RegexRequestMatcher`
5. Allow access to URLs that match the `MyCustomRequestMatcher` to users with the `SUPERVISOR` role, using a custom `RequestMatcher`

## Further Reading {#further-reading}

Now that you have secured your application’s requests, consider [securing its methods](/spring/spring-security/servlet/authorization/method-security).
You can also read further on [testing your application](/spring/spring-security/servlet/test/) or on integrating Spring Security with other aspects of your application like [the data layer](/spring/spring-security/servlet/integrations/data) or [tracing and metrics](/spring/spring-security/servlet/integrations/observability).
