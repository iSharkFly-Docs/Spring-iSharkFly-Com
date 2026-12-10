# HTTP Service Clients Integration

Spring Security’s OAuth Support can integrate with `RestClient` and `WebClient` [HTTP Service Clients](https://docs.spring.io/spring-framework/reference/7.0.11/integration/rest-clients.html#rest-http-service-client).

## Configuration {#configuration}

After [RestClient](/spring/spring-security/features/integrations/rest/http-service-client#configuration-restclient) or [WebClient](/spring/spring-security/features/integrations/rest/http-service-client#configuration-webclient) specific configuration, usage of [HTTP Service Clients Integration](/spring/spring-security/features/integrations/rest/http-service-client) only requires adding a [`@ClientRegistrationId`](/spring/spring-security/features/integrations/rest/http-service-client#client-registration-id) to methods that require OAuth or their declaring HTTP interface.

Since the presence of [`@ClientRegistrationId`](/spring/spring-security/features/integrations/rest/http-service-client#client-registration-id) determines if and how the OAuth token will be resolved, it is safe to add Spring Security’s OAuth support any configuration.

### RestClient Configuration {#configuration-restclient}

Spring Security’s OAuth Support can integrate with [HTTP Service Clients](https://docs.spring.io/spring-framework/reference/7.0.11/integration/rest-clients.html#rest-http-service-client) backed by `RestClient`.
The first step is to [create an `OAuthAuthorizedClientManager` Bean](/spring/spring-security/servlet/oauth2/client/core#oauth2Client-authorized-manager-provider).

Next you must configure `HttpServiceProxyFactory` and `RestClient` to be aware of [@ClientRegistrationId](/spring/spring-security/features/integrations/rest/http-service-client#client-registration-id)
To simplify this configuration, use [`OAuth2RestClientHttpServiceGroupConfigurer`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/oauth2/client/web/client/support/OAuth2RestClientHttpServiceGroupConfigurer.html).

::: code-group
```java [Java]
@Bean
OAuth2RestClientHttpServiceGroupConfigurer securityConfigurer(
		OAuth2AuthorizedClientManager manager) {
	return OAuth2RestClientHttpServiceGroupConfigurer.from(manager);
}
```

```kotlin [Kotlin]
@Bean
fun securityConfigurer(manager: OAuth2AuthorizedClientManager): OAuth2RestClientHttpServiceGroupConfigurer {
    return OAuth2RestClientHttpServiceGroupConfigurer.from(manager)
}
```
:::

The configuration:

- Adds [`ClientRegistrationIdProcessor`](/spring/spring-security/features/integrations/rest/http-service-client#client-registration-id-processor) to [`HttpServiceProxyFactory`](https://docs.spring.io/spring-framework/reference/7.0.11/integration/rest-clients.html#rest-http-service-client)
- Adds [`OAuth2ClientHttpRequestInterceptor`](/spring/spring-security/servlet/oauth2/client/authorized-clients#oauth2-client-rest-client) to the `RestClient`

### WebClient Configuration {#configuration-webclient}

Spring Security’s OAuth Support can integrate with [HTTP Service Clients](https://docs.spring.io/spring-framework/reference/7.0.11/integration/rest-clients.html#rest-http-service-client) backed by `WebClient`.
The first step is to [create an `ReactiveOAuthAuthorizedClientManager` Bean](/spring/spring-security/reactive/oauth2/client/core#oauth2Client-authorized-manager-provider).

Next you must configure `HttpServiceProxyFactory` and `WebRestClient` to be aware of [@ClientRegistrationId](/spring/spring-security/features/integrations/rest/http-service-client#client-registration-id)
To simplify this configuration, use [`OAuth2WebClientHttpServiceGroupConfigurer`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/oauth2/client/web/reactive/function/client/support/OAuth2WebClientHttpServiceGroupConfigurer.html).

::: code-group
```java [Java]
@Bean
OAuth2WebClientHttpServiceGroupConfigurer securityConfigurer(
		ReactiveOAuth2AuthorizedClientManager manager) {
	return OAuth2WebClientHttpServiceGroupConfigurer.from(manager);
}
```

```kotlin [Kotlin]
@Bean
fun securityConfigurer(
    manager: ReactiveOAuth2AuthorizedClientManager?
): OAuth2WebClientHttpServiceGroupConfigurer {
    return OAuth2WebClientHttpServiceGroupConfigurer.from(requireNotNull(manager))
}
```
:::

The configuration:

- Adds [`ClientRegistrationIdProcessor`](/spring/spring-security/features/integrations/rest/http-service-client#client-registration-id-processor) to [`HttpServiceProxyFactory`](https://docs.spring.io/spring-framework/reference/7.0.11//integration/rest-clients.html#rest-http-service-client)
- Adds [`ServerOAuth2AuthorizedClientExchangeFilterFunction`](/spring/spring-security/reactive/oauth2/client/authorized-clients#oauth2-client-web-client) to the `WebClient`

## @ClientRegistrationId {#client-registration-id}

You can add the [`ClientRegistrationId`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/oauth2/client/annotation/ClientRegistrationId.html) on the HTTP Service to specify which [`ClientRegistration`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/oauth2/client/registration/ClientRegistration.html) to use.

::: code-group
```java [Java]
@GetExchange("/user")
@ClientRegistrationId("github")
User getAuthenticatedUser();
```

```kotlin [Kotlin]
@GetExchange("/user")
@ClientRegistrationId("github")
fun getAuthenticatedUser() : User
```
:::

The [`@ClientRegistrationId`](/spring/spring-security/features/integrations/rest/http-service-client#client-registration-id) will be processed by [`ClientRegistrationIdProcessor`](/spring/spring-security/features/integrations/rest/http-service-client#client-registration-id-processor)

### Type Level Declarations {#type}

`@ClientRegistrationId` can also be added at the type level to avoid repeating the declaration on every method.

::: code-group
```java [Java]
@HttpExchange
@ClientRegistrationId("github")
public interface UserService {

	@GetExchange("/user")
	User getAuthenticatedUser();

	@GetExchange("/users/{username}/hovercard")
	Hovercard getHovercard(@PathVariable String username);

}
```

```kotlin [Kotlin]
@HttpExchange
@ClientRegistrationId("github")
interface UserService {
    @GetExchange("/user")
    fun getAuthenticatedUser(): User

    @GetExchange("/users/{username}/hovercard")
    fun getHovercard(@PathVariable username: String): Hovercard
}
```
:::

## `ClientRegistrationIdProcessor` {#client-registration-id-processor}

The [configured](/spring/spring-security/features/integrations/rest/http-service-client#configuration) [`ClientRegistrationIdProcessor`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/oauth2/client/web/client/ClientRegistrationIdProcessor.html) will:

- Automatically invoke [`ClientAttributes.clientRegistrationId(String)`](<https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/oauth2/client/web/ClientAttributes.html#clientRegistrationId(java.lang.String)>) for each [`@ClientRegistrationId`](/spring/spring-security/features/integrations/rest/http-service-client#client-registration-id).
- This adds the [`ClientRegistration.getId()`](<https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/oauth2/client/registration/ClientRegistration.html#getId()>) to the attributes

The `id` is then processed by:

- `OAuth2ClientHttpRequestInterceptor` for [RestClient Integration](/spring/spring-security/servlet/oauth2/client/authorized-clients#oauth2-client-rest-client)
- [`ServletOAuth2AuthorizedClientExchangeFilterFunction`](/spring/spring-security/servlet/oauth2/client/authorized-clients#oauth2-client-web-client) (servlets) or [`ServerOAuth2AuthorizedClientExchangeFilterFunction`](/spring/spring-security/servlet/oauth2/client/authorized-clients#oauth2-client-web-client) (reactive environments) for `WebClient`.
