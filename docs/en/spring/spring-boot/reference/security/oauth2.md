# OAuth2 {#security.oauth2}

[OAuth2](https://oauth.net/2/) 是一个广泛使用的授权框架。

## 客户端 {#security.oauth2.client}

如果你的类路径上有 `spring-security-oauth2-client`，你可以利用一些自动配置来设置 OAuth2/Open ID Connect 客户端。
此配置使用 [`OAuth2ClientProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/security/oauth2/client/autoconfigure/OAuth2ClientProperties.html) 下的属性。
相同的属性适用于 servlet 和响应式 Web 应用程序。

每个注册必须指定一个 OAuth 2 提供者。
设置后，`spring.security.oauth2.client.registration.<registration-id>.provider` 属性的值用于指定注册的提供者。
如果未设置 `provider` 属性，则使用注册的 ID。
以下示例展示了两种方法：

::: code-group
```properties [Properties]
spring.security.oauth2.client.registration.my-client.client-id=abcd
spring.security.oauth2.client.registration.my-client.client-secret=password
spring.security.oauth2.client.registration.my-client.provider=example
spring.security.oauth2.client.registration.example.client-id=abcd
spring.security.oauth2.client.registration.example.client-secret=password
```

```yaml [YAML]
spring:
  security:
    oauth2:
      client:
        registration:
          my-client:
            client-id: "abcd"
            client-secret: "password"
            provider: "example"
          example:
            client-id: "abcd"
            client-secret: "password"
```
:::

注册 `my-client` 和 `example` 都将使用 ID 为 `example` 的提供者。
前者将由于 `spring.security.oauth2.client.registration.my-client.provider` 属性的值而这样做。
后者将由于其 ID 为 `example` 且未为注册配置 `provider` 属性而这样做。

指定的提供者可以是使用 `spring.security.oauth2.client.provider.<provider-id>.*` 属性配置的提供者的引用，也可以是[已知常见提供者](/spring/spring-boot/reference/security/oauth2#security.oauth2.client.common-providers)之一。

你可以在 `spring.security.oauth2.client` 前缀下注册多个 OAuth2 客户端和提供者，如以下示例所示：

::: code-group
```properties [Properties]
spring.security.oauth2.client.registration.my-login-client.client-id=abcd
spring.security.oauth2.client.registration.my-login-client.client-secret=password
spring.security.oauth2.client.registration.my-login-client.client-name=Client for OpenID Connect
spring.security.oauth2.client.registration.my-login-client.provider=my-oauth-provider
spring.security.oauth2.client.registration.my-login-client.scope=openid,profile,email,phone,address
spring.security.oauth2.client.registration.my-login-client.redirect-uri={baseUrl}/login/oauth2/code/{registrationId}
spring.security.oauth2.client.registration.my-login-client.client-authentication-method=client_secret_basic
spring.security.oauth2.client.registration.my-login-client.authorization-grant-type=authorization_code
spring.security.oauth2.client.registration.my-client-1.client-id=abcd
spring.security.oauth2.client.registration.my-client-1.client-secret=password
spring.security.oauth2.client.registration.my-client-1.client-name=Client for user scope
spring.security.oauth2.client.registration.my-client-1.provider=my-oauth-provider
spring.security.oauth2.client.registration.my-client-1.scope=user
spring.security.oauth2.client.registration.my-client-1.redirect-uri={baseUrl}/authorized/user
spring.security.oauth2.client.registration.my-client-1.client-authentication-method=client_secret_basic
spring.security.oauth2.client.registration.my-client-1.authorization-grant-type=authorization_code
spring.security.oauth2.client.registration.my-client-2.client-id=abcd
spring.security.oauth2.client.registration.my-client-2.client-secret=password
spring.security.oauth2.client.registration.my-client-2.client-name=Client for email scope
spring.security.oauth2.client.registration.my-client-2.provider=my-oauth-provider
spring.security.oauth2.client.registration.my-client-2.scope=email
spring.security.oauth2.client.registration.my-client-2.redirect-uri={baseUrl}/authorized/email
spring.security.oauth2.client.registration.my-client-2.client-authentication-method=client_secret_basic
spring.security.oauth2.client.registration.my-client-2.authorization-grant-type=authorization_code
spring.security.oauth2.client.provider.my-oauth-provider.authorization-uri=https://my-auth-server.com/oauth2/authorize
spring.security.oauth2.client.provider.my-oauth-provider.token-uri=https://my-auth-server.com/oauth2/token
spring.security.oauth2.client.provider.my-oauth-provider.user-info-uri=https://my-auth-server.com/userinfo
spring.security.oauth2.client.provider.my-oauth-provider.user-info-authentication-method=header
spring.security.oauth2.client.provider.my-oauth-provider.jwk-set-uri=https://my-auth-server.com/oauth2/jwks
spring.security.oauth2.client.provider.my-oauth-provider.user-name-attribute=name
```

```yaml [YAML]
spring:
  security:
    oauth2:
      client:
        registration:
          my-login-client:
            client-id: "abcd"
            client-secret: "password"
            client-name: "Client for OpenID Connect"
            provider: "my-oauth-provider"
            scope: "openid,profile,email,phone,address"
            redirect-uri: "{baseUrl}/login/oauth2/code/{registrationId}"
            client-authentication-method: "client_secret_basic"
            authorization-grant-type: "authorization_code"

          my-client-1:
            client-id: "abcd"
            client-secret: "password"
            client-name: "Client for user scope"
            provider: "my-oauth-provider"
            scope: "user"
            redirect-uri: "{baseUrl}/authorized/user"
            client-authentication-method: "client_secret_basic"
            authorization-grant-type: "authorization_code"

          my-client-2:
            client-id: "abcd"
            client-secret: "password"
            client-name: "Client for email scope"
            provider: "my-oauth-provider"
            scope: "email"
            redirect-uri: "{baseUrl}/authorized/email"
            client-authentication-method: "client_secret_basic"
            authorization-grant-type: "authorization_code"

        provider:
          my-oauth-provider:
            authorization-uri: "https://my-auth-server.com/oauth2/authorize"
            token-uri: "https://my-auth-server.com/oauth2/token"
            user-info-uri: "https://my-auth-server.com/userinfo"
            user-info-authentication-method: "header"
            jwk-set-uri: "https://my-auth-server.com/oauth2/jwks"
            user-name-attribute: "name"
```
:::

在此示例中，有三个注册。
按声明顺序，它们的 ID 分别是 `my-login-client`、`my-client-1` 和 `my-client-2`。
还有一个 ID 为 `my-oauth-provider` 的提供者。

对于支持 [OpenID Connect 发现](https://openid.net/specs/openid-connect-discovery-1_0.html)的 OpenID Connect 提供者，配置可以进一步简化。
提供者需要配置一个 `issuer-uri`，它是提供者声称作为其颁发者标识符的 URI。
例如，如果提供的 `issuer-uri` 是 `https://example.com`，那么将向 `https://example.com/.well-known/openid-configuration` 发出”OpenID 提供者配置请求”。
预期结果是”OpenID 提供者配置响应”。
以下示例展示了如何使用 `issuer-uri` 配置 OpenID Connect 提供者：

::: code-group
```properties [Properties]
spring.security.oauth2.client.provider.oidc-provider.issuer-uri=https://dev-123456.oktapreview.com/oauth2/default/
```

```yaml [YAML]
spring:
  security:
    oauth2:
      client:
        provider:
          oidc-provider:
            issuer-uri: "https://dev-123456.oktapreview.com/oauth2/default/"
```
:::

默认情况下，Spring Security 的 [`OAuth2LoginAuthenticationFilter`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/client/web/OAuth2LoginAuthenticationFilter.html) 仅处理匹配 `/login/oauth2/code/*` 的 URL。
如果你想自定义 `redirect-uri` 以使用不同的模式，你需要提供配置来处理该自定义模式。
例如，对于 servlet 应用程序，你可以添加自己的 [`SecurityFilterChain`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/SecurityFilterChain.html)，如下所示：

::: code-group
```java [Java]
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration(proxyBeanMethods = false)
@EnableWebSecurity
public class MyOAuthClientConfiguration {

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) {
		http.authorizeHttpRequests((requests) ->
			requests.anyRequest().authenticated()
		);
		http.oauth2Login((login) ->
			login.redirectionEndpoint((endpoint) ->
				endpoint.baseUri("/login/oauth2/callback/*")
			)
		);
		return http.build();
	}

}
```

```kotlin [Kotlin]
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
import org.springframework.security.config.annotation.web.invoke
import org.springframework.security.web.SecurityFilterChain

@Configuration(proxyBeanMethods = false)
@EnableWebSecurity
open class MyOAuthClientConfiguration {

	@Bean
	open fun securityFilterChain(http: HttpSecurity): SecurityFilterChain {
		http {
			authorizeHttpRequests {
				authorize(anyRequest, authenticated)
			}
			oauth2Login {
				redirectionEndpoint {
					baseUri = "/login/oauth2/callback/*"
				}
			}
		}
		return http.build()
	}

}
```
:::

::: tip 提示
Spring Boot 自动配置一个 [`InMemoryOAuth2AuthorizedClientService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/client/InMemoryOAuth2AuthorizedClientService.html)，Spring Security 使用它来管理客户端注册。
[`InMemoryOAuth2AuthorizedClientService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/client/InMemoryOAuth2AuthorizedClientService.html) 功能有限，我们建议仅在开发环境中使用它。
对于生产环境，请考虑使用 [`JdbcOAuth2AuthorizedClientService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/client/JdbcOAuth2AuthorizedClientService.html) 或创建你自己的 [`OAuth2AuthorizedClientService`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/client/OAuth2AuthorizedClientService.html) 实现。
:::

### 常见提供者的 OAuth2 客户端注册 {#security.oauth2.client.common-providers}

对于常见的 OAuth2 和 OpenID 提供者（Google、Github、Facebook、X 和 Okta），我们提供了一组提供者默认值。
这些常见提供者的 ID 分别是 `google`、`github`、`facebook`、`x` 和 `okta`。

如果你不需要自定义这些提供者，请将注册的 `provider` 属性设置为常见提供者之一的 ID。
或者，你可以[使用与提供者 ID 匹配的注册 ID](/spring/spring-boot/reference/security/oauth2#security.oauth2.client)。
以下示例中的两个配置都使用常见的 `google` 提供者：

::: code-group
```properties [Properties]
spring.security.oauth2.client.registration.my-client.client-id=abcd
spring.security.oauth2.client.registration.my-client.client-secret=password
spring.security.oauth2.client.registration.my-client.provider=google
spring.security.oauth2.client.registration.google.client-id=abcd
spring.security.oauth2.client.registration.google.client-secret=password
```

```yaml [YAML]
spring:
  security:
    oauth2:
      client:
        registration:
          my-client:
            client-id: "abcd"
            client-secret: "password"
            provider: "google"
          google:
            client-id: "abcd"
            client-secret: "password"
```
:::

## 资源服务器 {#security.oauth2.server}

如果你的类路径上有 `spring-security-oauth2-resource-server`，Spring Boot 可以设置 OAuth2 资源服务器。
对于 JWT 配置，需要指定 JWK Set URI 或 OIDC Issuer URI，如以下示例所示：

::: code-group
```properties [Properties]
spring.security.oauth2.resourceserver.jwt.jwk-set-uri=https://example.com/oauth2/default/v1/keys
```

```yaml [YAML]
spring:
  security:
    oauth2:
      resourceserver:
        jwt:
          jwk-set-uri: "https://example.com/oauth2/default/v1/keys"
```
:::

::: code-group
```properties [Properties]
spring.security.oauth2.resourceserver.jwt.issuer-uri=https://dev-123456.oktapreview.com/oauth2/default/
```

```yaml [YAML]
spring:
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: "https://dev-123456.oktapreview.com/oauth2/default/"
```
:::

::: info 注意
如果授权服务器不支持 JWK Set URI，你可以使用用于验证 JWT 签名的公钥配置资源服务器。
这可以使用 `spring.security.oauth2.resourceserver.jwt.public-key-location` 属性完成，该值需要指向包含 PEM 编码 x509 格式公钥的文件。
:::

`spring.security.oauth2.resourceserver.jwt.audiences` 属性可用于指定 JWT 中 aud 声明的预期值。
例如，要求 JWT 包含值为 `my-audience` 的 aud 声明：

::: code-group
```properties [Properties]
spring.security.oauth2.resourceserver.jwt.audiences[0]=my-audience
```

```yaml [YAML]
spring:
  security:
    oauth2:
      resourceserver:
        jwt:
          audiences:
            - "my-audience"
```
:::

相同的属性适用于 servlet 和响应式应用程序。
或者，你可以为 servlet 应用程序定义自己的 [`JwtDecoder`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/jwt/JwtDecoder.html) bean，或为响应式应用程序定义 [`ReactiveJwtDecoder`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/jwt/ReactiveJwtDecoder.html)。

在使用不透明令牌而不是 JWT 的情况下，你可以配置以下属性通过内省验证令牌：

::: code-group
```properties [Properties]
spring.security.oauth2.resourceserver.opaquetoken.introspection-uri=https://example.com/check-token
spring.security.oauth2.resourceserver.opaquetoken.client-id=my-client-id
spring.security.oauth2.resourceserver.opaquetoken.client-secret=my-client-secret
```

```yaml [YAML]
spring:
  security:
    oauth2:
      resourceserver:
        opaquetoken:
          introspection-uri: "https://example.com/check-token"
          client-id: "my-client-id"
          client-secret: "my-client-secret"
```
:::

同样，相同的属性适用于 servlet 和响应式应用程序。

结果是一个自动配置的内省器。要么是 [`SpringOpaqueTokenIntrospector`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/server/resource/introspection/SpringOpaqueTokenIntrospector.html)，要么在响应式应用程序中是 [`SpringReactiveOpaqueTokenIntrospector`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/server/resource/introspection/SpringReactiveOpaqueTokenIntrospector.html)。
这些自动配置的内省器可以分别使用 [`SpringOpaqueTokenIntrospectorBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/security/oauth2/server/resource/autoconfigure/SpringOpaqueTokenIntrospectorBuilderCustomizer.html) 和 [`SpringReactiveOpaqueTokenIntrospectorBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/security/oauth2/server/resource/autoconfigure/reactive/SpringReactiveOpaqueTokenIntrospectorBuilderCustomizer.html) bean 进行自定义。

要完全控制内省，请定义你自己的 [`OpaqueTokenIntrospector`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/server/resource/introspection/OpaqueTokenIntrospector.html) 或 [`ReactiveOpaqueTokenIntrospector`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/server/resource/introspection/ReactiveOpaqueTokenIntrospector.html) bean。

## 授权服务器 {#security.oauth2.authorization-server}

如果你的类路径上有 `spring-security-oauth2-authorization-server`，你可以利用一些自动配置来设置基于 Servlet 的 OAuth2 授权服务器。

你可以在 `spring.security.oauth2.authorizationserver.client` 前缀下注册多个 OAuth2 客户端，如以下示例所示：

::: code-group
```properties [Properties]
spring.security.oauth2.authorizationserver.client.my-client-1.registration.client-id=abcd
spring.security.oauth2.authorizationserver.client.my-client-1.registration.client-secret={noop}secret1
spring.security.oauth2.authorizationserver.client.my-client-1.registration.client-authentication-methods[0]=client_secret_basic
spring.security.oauth2.authorizationserver.client.my-client-1.registration.authorization-grant-types[0]=authorization_code
spring.security.oauth2.authorizationserver.client.my-client-1.registration.authorization-grant-types[1]=refresh_token
spring.security.oauth2.authorizationserver.client.my-client-1.registration.redirect-uris[0]=https://my-client-1.com/login/oauth2/code/abcd
spring.security.oauth2.authorizationserver.client.my-client-1.registration.redirect-uris[1]=https://my-client-1.com/authorized
spring.security.oauth2.authorizationserver.client.my-client-1.registration.scopes[0]=openid
spring.security.oauth2.authorizationserver.client.my-client-1.registration.scopes[1]=profile
spring.security.oauth2.authorizationserver.client.my-client-1.registration.scopes[2]=email
spring.security.oauth2.authorizationserver.client.my-client-1.registration.scopes[3]=phone
spring.security.oauth2.authorizationserver.client.my-client-1.registration.scopes[4]=address
spring.security.oauth2.authorizationserver.client.my-client-1.require-authorization-consent=true
spring.security.oauth2.authorizationserver.client.my-client-1.token.authorization-code-time-to-live=5m
spring.security.oauth2.authorizationserver.client.my-client-1.token.access-token-time-to-live=10m
spring.security.oauth2.authorizationserver.client.my-client-1.token.access-token-format=reference
spring.security.oauth2.authorizationserver.client.my-client-1.token.reuse-refresh-tokens=false
spring.security.oauth2.authorizationserver.client.my-client-1.token.refresh-token-time-to-live=30m
spring.security.oauth2.authorizationserver.client.my-client-2.registration.client-id=efgh
spring.security.oauth2.authorizationserver.client.my-client-2.registration.client-secret={noop}secret2
spring.security.oauth2.authorizationserver.client.my-client-2.registration.client-authentication-methods[0]=client_secret_jwt
spring.security.oauth2.authorizationserver.client.my-client-2.registration.authorization-grant-types[0]=client_credentials
spring.security.oauth2.authorizationserver.client.my-client-2.registration.scopes[0]=user.read
spring.security.oauth2.authorizationserver.client.my-client-2.registration.scopes[1]=user.write
spring.security.oauth2.authorizationserver.client.my-client-2.jwk-set-uri=https://my-client-2.com/jwks
spring.security.oauth2.authorizationserver.client.token-endpoint-authentication-signing-algorithm=RS256
```

```yaml [YAML]
spring:
  security:
    oauth2:
      authorizationserver:
        client:
          my-client-1:
            registration:
              client-id: "abcd"
              client-secret: "{noop}secret1"
              client-authentication-methods:
                - "client_secret_basic"
              authorization-grant-types:
                - "authorization_code"
                - "refresh_token"
              redirect-uris:
                - "https://my-client-1.com/login/oauth2/code/abcd"
                - "https://my-client-1.com/authorized"
              scopes:
                - "openid"
                - "profile"
                - "email"
                - "phone"
                - "address"
            require-authorization-consent: true
            token:
              authorization-code-time-to-live: 5m
              access-token-time-to-live: 10m
              access-token-format: "reference"
              reuse-refresh-tokens: false
              refresh-token-time-to-live: 30m
          my-client-2:
            registration:
              client-id: "efgh"
              client-secret: "{noop}secret2"
              client-authentication-methods:
                - "client_secret_jwt"
              authorization-grant-types:
                - "client_credentials"
              scopes:
                - "user.read"
                - "user.write"
            jwk-set-uri: "https://my-client-2.com/jwks"
          token-endpoint-authentication-signing-algorithm: "RS256"
```
:::

::: info 注意
`client-secret` 属性必须是配置的 [`PasswordEncoder`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/crypto/password/PasswordEncoder.html) 可以匹配的格式。
[`PasswordEncoder`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/crypto/password/PasswordEncoder.html) 的默认实例是通过 `PasswordEncoderFactories.createDelegatingPasswordEncoder()` 创建的。
:::

Spring Boot 为 Spring Authorization Server 提供的自动配置旨在快速入门。
大多数应用程序需要自定义，并希望定义多个 bean 来覆盖自动配置。

以下组件可以定义为 bean 来覆盖特定于 Spring Authorization Server 的自动配置：

- [`RegisteredClientRepository`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/server/authorization/client/RegisteredClientRepository.html)
- [`AuthorizationServerSettings`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/server/authorization/settings/AuthorizationServerSettings.html)
- [`SecurityFilterChain`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/SecurityFilterChain.html)
- `com.nimbusds.jose.jwk.source.JWKSource<com.nimbusds.jose.proc.SecurityContext>`
- [`JwtDecoder`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/jwt/JwtDecoder.html)

::: tip 提示
Spring Boot 自动配置一个 [`InMemoryRegisteredClientRepository`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/server/authorization/client/InMemoryRegisteredClientRepository.html)，Spring Authorization Server 使用它来管理已注册的客户端。
[`InMemoryRegisteredClientRepository`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/server/authorization/client/InMemoryRegisteredClientRepository.html) 功能有限，我们建议仅在开发环境中使用它。
对于生产环境，请考虑使用 [`JdbcRegisteredClientRepository`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/server/authorization/client/JdbcRegisteredClientRepository.html) 或创建你自己的 [`RegisteredClientRepository`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/oauth2/server/authorization/client/RegisteredClientRepository.html) 实现。
:::

更多信息可以在 Spring Security 参考文档的[入门](https://docs.spring.io/spring-security/reference/7.1/servlet/oauth2/authorization-server/getting-started.html)章节中找到。
