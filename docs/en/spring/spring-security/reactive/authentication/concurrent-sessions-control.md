# Concurrent Sessions Control {#reactive-concurrent-sessions-control}

Similar to [Servlet’s Concurrent Sessions Control](/spring/spring-security/servlet/authentication/session-management#ns-concurrent-sessions), Spring Security also provides support to limit the number of concurrent sessions a user can have in a Reactive application.

When you set up Concurrent Sessions Control in Spring Security, it monitors authentications carried out through Form Login, [OAuth 2.0 Login](/spring/spring-security/reactive/oauth2/login/), and HTTP Basic authentication by hooking into the way those authentication mechanisms handle authentication success.
More specifically, the session management DSL will add the [`ConcurrentSessionControlServerAuthenticationSuccessHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/server/authentication/ConcurrentSessionControlServerAuthenticationSuccessHandler.html) and the [`RegisterSessionServerAuthenticationSuccessHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/server/authentication/RegisterSessionServerAuthenticationSuccessHandler.html) to the list of `ServerAuthenticationSuccessHandler` used by the authentication filter.

The following sections contains examples of how to configure Concurrent Sessions Control.

- [I want to limit the number of concurrent sessions a user can have](#reactive-concurrent-sessions-control-limit)
- [I want to customize the strategy used when the maximum number of sessions is exceeded](#concurrent-sessions-control-custom-strategy)
- [I want to know how to specify a `ReactiveSessionRegistry`](#reactive-concurrent-sessions-control-specify-session-registry)
- [I want to see a sample application that uses Concurrent Sessions Control](#concurrent-sessions-control-sample)
- [I want to know how to disable it for some authentication filter](#disabling-for-authentication-filters)

## Limiting Concurrent Sessions {#reactive-concurrent-sessions-control-limit}

By default, Spring Security will allow any number of concurrent sessions for a user.
To limit the number of concurrent sessions, you can use the `maximumSessions` DSL method:

::: code-group
```java [Java]
@Bean
SecurityWebFilterChain filterChain(ServerHttpSecurity http) {
    http
        // ...
        .sessionManagement((sessions) -> sessions
            .concurrentSessions((concurrency) -> concurrency
                .maximumSessions(SessionLimit.of(1))
            )
        );
    return http.build();
}

@Bean
ReactiveSessionRegistry reactiveSessionRegistry() {
    return new InMemoryReactiveSessionRegistry();
}
```

```kotlin [Kotlin]
@Bean
open fun springSecurity(http: ServerHttpSecurity): SecurityWebFilterChain {
    return http {
        // ...
        sessionManagement {
            sessionConcurrency {
                maximumSessions = SessionLimit.of(1)
            }
        }
    }
}
@Bean
open fun reactiveSessionRegistry(): ReactiveSessionRegistry {
    return InMemoryReactiveSessionRegistry()
}
```
:::

The above configuration allows one session for any user.
Similarly, you can also allow unlimited sessions by using the `SessionLimit#UNLIMITED` constant:

::: code-group
```java [Java]
@Bean
SecurityWebFilterChain filterChain(ServerHttpSecurity http) {
    http
        // ...
        .sessionManagement((sessions) -> sessions
            .concurrentSessions((concurrency) -> concurrency
                .maximumSessions(SessionLimit.UNLIMITED))
        );
    return http.build();
}

@Bean
ReactiveSessionRegistry reactiveSessionRegistry() {
    return new InMemoryReactiveSessionRegistry();
}
```

```kotlin [Kotlin]
@Bean
open fun springSecurity(http: ServerHttpSecurity): SecurityWebFilterChain {
    return http {
        // ...
        sessionManagement {
            sessionConcurrency {
                maximumSessions = SessionLimit.UNLIMITED
            }
        }
    }
}
@Bean
open fun reactiveSessionRegistry(webSessionManager: WebSessionManager): ReactiveSessionRegistry {
    return InMemoryReactiveSessionRegistry()
}
```
:::

Since the `maximumSessions` method accepts a `SessionLimit` interface, which in turn extends `Function<Authentication, Mono<Integer>>`, you can have a more complex logic to determine the maximum number of sessions based on the user’s authentication:

::: code-group
```java [Java]
@Bean
SecurityWebFilterChain filterChain(ServerHttpSecurity http) {
    http
        // ...
        .sessionManagement((sessions) -> sessions
            .concurrentSessions((concurrency) -> concurrency
                .maximumSessions(maxSessions()))
        );
    return http.build();
}

private SessionLimit maxSessions() {
    return (authentication) -> {
        if (authentication.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_UNLIMITED_SESSIONS"))) {
            return Mono.empty(); // allow unlimited sessions for users with ROLE_UNLIMITED_SESSIONS
        }
        if (authentication.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN"))) {
            return Mono.just(2); // allow two sessions for admins
        }
        return Mono.just(1); // allow one session for every other user
    };
}

@Bean
ReactiveSessionRegistry reactiveSessionRegistry() {
    return new InMemoryReactiveSessionRegistry();
}
```

```kotlin [Kotlin]
@Bean
open fun springSecurity(http: ServerHttpSecurity): SecurityWebFilterChain {
    return http {
        // ...
        sessionManagement {
            sessionConcurrency {
                maximumSessions = maxSessions()
            }
        }
    }
}

fun maxSessions(): SessionLimit {
    return { authentication ->
        if (authentication.authorities.contains(SimpleGrantedAuthority("ROLE_UNLIMITED_SESSIONS"))) Mono.empty
        if (authentication.authorities.contains(SimpleGrantedAuthority("ROLE_ADMIN"))) Mono.just(2)
        Mono.just(1)
    }
}

@Bean
open fun reactiveSessionRegistry(): ReactiveSessionRegistry {
    return InMemoryReactiveSessionRegistry()
}
```
:::

When the maximum number of sessions is exceeded, by default, the least recently used session(s) will be expired.
If you want to change that behavior, you can [customize the strategy used when the maximum number of sessions is exceeded](#concurrent-sessions-control-custom-strategy).

::: warning IMPORTANT
The Concurrent Session Management is not aware if there is another session in some Identity Provider that you might use via [OAuth 2 Login](/spring/spring-security/reactive/oauth2/login/) for example.
If you also need to invalidate the session against the Identity Provider you must [include your own implementation of `ServerMaximumSessionsExceededHandler`](#concurrent-sessions-control-custom-strategy).
:::

## Handling Maximum Number of Sessions Exceeded {#concurrent-sessions-control-custom-strategy}

By default, when the maximum number of sessions is exceeded, the least recently used session(s) will be expired by using the [`InvalidateLeastUsedServerMaximumSessionsExceededHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/server/authentication/InvalidateLeastUsedServerMaximumSessionsExceededHandler.html).
Spring Security also provides another implementation that prevents the user from creating new sessions by using the [`PreventLoginServerMaximumSessionsExceededHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/server/authentication/PreventLoginServerMaximumSessionsExceededHandler.html).
If you want to use your own strategy, you can provide a different implementation of [`ServerMaximumSessionsExceededHandler`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/web/server/authentication/ServerMaximumSessionsExceededHandler.html).

::: code-group
```java [Java]
@Bean
SecurityWebFilterChain filterChain(ServerHttpSecurity http) {
    http
        // ...
        .sessionManagement((sessions) -> sessions
            .concurrentSessions((concurrency) -> concurrency
                .maximumSessions(SessionLimit.of(1))
                .maximumSessionsExceededHandler(new PreventLoginMaximumSessionsExceededHandler())
            )
        );
    return http.build();
}

@Bean
ReactiveSessionRegistry reactiveSessionRegistry() {
    return new InMemoryReactiveSessionRegistry();
}
```

```kotlin [Kotlin]
@Bean
open fun springSecurity(http: ServerHttpSecurity): SecurityWebFilterChain {
    return http {
        // ...
        sessionManagement {
            sessionConcurrency {
                maximumSessions = SessionLimit.of(1)
                maximumSessionsExceededHandler = PreventLoginMaximumSessionsExceededHandler()
            }
        }
    }
}

@Bean
open fun reactiveSessionRegistry(): ReactiveSessionRegistry {
    return InMemoryReactiveSessionRegistry()
}
```
:::

## Specifying a `ReactiveSessionRegistry` {#reactive-concurrent-sessions-control-specify-session-registry}

In order to keep track of the user’s sessions, Spring Security uses a [`ReactiveSessionRegistry`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/core/session/ReactiveSessionRegistry.html), and, every time a user logs in, their session information is saved.

Spring Security ships with [`InMemoryReactiveSessionRegistry`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/core/session/InMemoryReactiveSessionRegistry.html) implementation of `ReactiveSessionRegistry`.

To specify a `ReactiveSessionRegistry` implementation you can either declare it as a bean:

::: code-group
```java [Java]
@Bean
SecurityWebFilterChain filterChain(ServerHttpSecurity http) {
    http
        // ...
        .sessionManagement((sessions) -> sessions
            .concurrentSessions((concurrency) -> concurrency
                .maximumSessions(SessionLimit.of(1))
            )
        );
    return http.build();
}

@Bean
ReactiveSessionRegistry reactiveSessionRegistry() {
    return new MyReactiveSessionRegistry();
}
```

```kotlin [Kotlin]
@Bean
open fun springSecurity(http: ServerHttpSecurity): SecurityWebFilterChain {
    return http {
        // ...
        sessionManagement {
            sessionConcurrency {
                maximumSessions = SessionLimit.of(1)
            }
        }
    }
}

@Bean
open fun reactiveSessionRegistry(): ReactiveSessionRegistry {
    return MyReactiveSessionRegistry()
}
```
:::

or you can use the `sessionRegistry` DSL method:

::: code-group
```java [Java]
@Bean
SecurityWebFilterChain filterChain(ServerHttpSecurity http) {
    http
        // ...
        .sessionManagement((sessions) -> sessions
            .concurrentSessions((concurrency) -> concurrency
                .maximumSessions(SessionLimit.of(1))
                .sessionRegistry(new MyReactiveSessionRegistry())
            )
        );
    return http.build();
}
```

```kotlin [Kotlin]
@Bean
open fun springSecurity(http: ServerHttpSecurity): SecurityWebFilterChain {
    return http {
        // ...
        sessionManagement {
            sessionConcurrency {
                maximumSessions = SessionLimit.of(1)
                sessionRegistry = MyReactiveSessionRegistry()
            }
        }
    }
}
```
:::

## Invalidating Registered User’s Sessions {#reactive-concurrent-sessions-control-manually-invalidating-sessions}

At times, it is handy to be able to invalidate all or some of a user’s sessions.
For example, when a user changes their password, you may want to invalidate all of their sessions so that they are forced to log in again.
To do that, you can use the `ReactiveSessionRegistry` bean to retrieve all the user’s sessions, invalidate them, and them remove them from the `WebSessionStore`:

::: code-group
```java [Java]
public class SessionControl {
    private final ReactiveSessionRegistry reactiveSessionRegistry;

    private final WebSessionStore webSessionStore;

    public Mono<Void> invalidateSessions(String username) {
        return this.reactiveSessionRegistry.getAllSessions(username)
            .flatMap((session) -> session.invalidate().thenReturn(session))
            .flatMap((session) -> this.webSessionStore.removeSession(session.getSessionId()))
            .then();
    }
}
```
:::

## Disabling It for Some Authentication Filters {#disabling-for-authentication-filters}

By default, Concurrent Sessions Control will be configured automatically for Form Login, OAuth 2.0 Login, and HTTP Basic authentication as long as they do not specify an `ServerAuthenticationSuccessHandler` themselves.
For example, the following configuration will disable Concurrent Sessions Control for Form Login:

::: code-group
```java [Java]
@Bean
SecurityWebFilterChain filterChain(ServerHttpSecurity http) {
    http
        // ...
        .formLogin((login) -> login
            .authenticationSuccessHandler(new RedirectServerAuthenticationSuccessHandler("/"))
        )
        .sessionManagement((sessions) -> sessions
            .concurrentSessions((concurrency) -> concurrency
                .maximumSessions(SessionLimit.of(1))
            )
        );
    return http.build();
}
```

```kotlin [Kotlin]
@Bean
open fun springSecurity(http: ServerHttpSecurity): SecurityWebFilterChain {
    return http {
        // ...
        formLogin {
            authenticationSuccessHandler = RedirectServerAuthenticationSuccessHandler("/")
        }
        sessionManagement {
            sessionConcurrency {
                maximumSessions = SessionLimit.of(1)
            }
        }
    }
}
```
:::

### Adding Additional Success Handlers Without Disabling Concurrent Sessions Control {#adding-additional-success-handlers-without-disabling-concurrent-sessions-control}

You can also include additional `ServerAuthenticationSuccessHandler` instances to the list of handlers used by the authentication filter without disabling Concurrent Sessions Control.
To do that you can use the `authenticationSuccessHandler(Consumer<List<ServerAuthenticationSuccessHandler>>)` method:

::: code-group
```java [Java]
@Bean
SecurityWebFilterChain filterChain(ServerHttpSecurity http) {
    http
        // ...
        .formLogin((login) -> login
            .authenticationSuccessHandler((handlers) -> handlers.add(new MyAuthenticationSuccessHandler()))
        )
        .sessionManagement((sessions) -> sessions
            .concurrentSessions((concurrency) -> concurrency
                .maximumSessions(SessionLimit.of(1))
            )
        );
    return http.build();
}
```
:::

## Checking a Sample Application {#concurrent-sessions-control-sample}

You can check the [sample application here](https://github.com/spring-projects/spring-security-samples/tree/main/reactive/webflux/java/session-management/maximum-sessions).
