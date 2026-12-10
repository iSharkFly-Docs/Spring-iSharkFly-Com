# Getting Started {#oauth2AuthorizationServer-getting-started}

If you are just getting started with Spring Security Authorization Server, the following sections walk you through creating your first application.

## System Requirements {#oauth2AuthorizationServer-system-requirements}

Spring Security Authorization Server requires a Java 17 or higher Runtime Environment.

## Installing Spring Security Authorization Server {#oauth2AuthorizationServer-installing-spring-security-authorization-server}

The easiest way to begin using Spring Security Authorization Server is by creating a [Spring Boot](https://spring.io/projects/spring-boot)-based application.
You can use [start.spring.io](https://start.spring.io) to generate a basic project or use the [default authorization server sample](https://github.com/spring-projects/spring-authorization-server/tree/main/samples/default-authorizationserver) as a guide.
Then add Spring Boot’s starter for Spring Security Authorization Server as a dependency:

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-oauth2-authorization-server</artifactId>
</dependency>
```

```gradle [Gradle]
implementation "org.springframework.boot:spring-boot-starter-oauth2-authorization-server"
```
:::

::: tip TIP
See [Installing Spring Boot](https://docs.spring.io/spring-boot/4.1.0/installing.html) for more information on using Spring Boot with Maven or Gradle.
:::

Alternatively, you can add Spring Security Authorization Server without Spring Boot using the following example:

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.security</groupId>
    <artifactId>spring-security-oauth2-authorization-server</artifactId>
    <version>7.1.3</version>
</dependency>
```

```gradle [Gradle]
implementation "org.springframework.security:spring-security-oauth2-authorization-server:7.1.3"
```
:::

## Developing Your First Application {#oauth2AuthorizationServer-developing-your-first-application}

To get started, you need the minimum required components defined as a `@Bean`. When using the `spring-boot-starter-oauth2-authorization-server` dependency, define the following properties and Spring Boot will provide the necessary `@Bean` definitions for you:

<a id="oauth2AuthorizationServer-application-yml"></a>

**application.yml**

```yaml
server:
  port: 9000

logging:
  level:
    org.springframework.security: trace

spring:
  security:
    user:
      name: user
      password: password
    oauth2:
      authorizationserver:
        client:
          oidc-client:
            registration:
              client-id: "oidc-client"
              client-secret: "{noop}secret"
              client-authentication-methods:
                - "client_secret_basic"
              authorization-grant-types:
                - "authorization_code"
                - "refresh_token"
              redirect-uris:
                - "http://127.0.0.1:8080/login/oauth2/code/oidc-client"
              post-logout-redirect-uris:
                - "http://127.0.0.1:8080/"
              scopes:
                - "openid"
                - "profile"
            require-authorization-consent: true
```

If you want to customize the default `HttpSecurity` configuration, you may override Spring Boot’s auto-configuration with the following example:

<a id="oauth2AuthorizationServer-minimal-sample-gettingstarted"></a>

**SecurityConfig.java**

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) {
		http
			.authorizeHttpRequests((authorize) ->
				authorize
					.anyRequest().authenticated()
			)
			.formLogin(Customizer.withDefaults())
			.oauth2AuthorizationServer((authorizationServer) ->
				authorizationServer
					.oidc(Customizer.withDefaults())	// Enable OpenID Connect 1.0
			);
		return http.build();
	}

}
```

::: tip TIP
Beyond the Getting Started experience, most users will want to customize the default configuration. The [next section](/spring/spring-security/servlet/oauth2/authorization-server/getting-started#oauth2AuthorizationServer-defining-required-components) demonstrates providing all of the necessary beans yourself.
:::

## Defining Required Components {#oauth2AuthorizationServer-defining-required-components}

If you want to customize the default configuration (regardless of whether you’re using Spring Boot), you can define the minimum required components as a `@Bean` in a Spring `@Configuration`.

These components can be defined as follows:

<a id="oauth2AuthorizationServer-sample-gettingstarted"></a>

**SecurityConfig.java**

```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {

	@Bean (1)
	@Order(1)
	public SecurityFilterChain authorizationServerSecurityFilterChain(HttpSecurity http)
			throws Exception {

		// @formatter:off
		http
			.oauth2AuthorizationServer((authorizationServer) -> {
				http.securityMatcher(authorizationServer.getEndpointsMatcher());
				authorizationServer
					.oidc(Customizer.withDefaults());	// Enable OpenID Connect 1.0
			})
			.authorizeHttpRequests((authorize) ->
				authorize
					.anyRequest().authenticated()
			)
			// Redirect to the login page when not authenticated from the
			// authorization endpoint
			.exceptionHandling((exceptions) -> exceptions
				.defaultAuthenticationEntryPointFor(
					new LoginUrlAuthenticationEntryPoint("/login"),
					new MediaTypeRequestMatcher(MediaType.TEXT_HTML)
				)
			);
		// @formatter:on

		return http.build();
	}

	@Bean (2)
	@Order(2)
	public SecurityFilterChain defaultSecurityFilterChain(HttpSecurity http)
			throws Exception {
		// @formatter:off
		http
			.authorizeHttpRequests((authorize) -> authorize
				.anyRequest().authenticated()
			)
			// Form login handles the redirect to the login page from the
			// authorization server filter chain
			.formLogin(Customizer.withDefaults());
		// @formatter:on

		return http.build();
	}

	@Bean (3)
	public UserDetailsService userDetailsService() {
		// @formatter:off
		UserDetails userDetails = User.withDefaultPasswordEncoder()
				.username("user")
				.password("password")
				.roles("USER")
				.build();
		// @formatter:on

		return new InMemoryUserDetailsManager(userDetails);
	}

	@Bean (4)
	public RegisteredClientRepository registeredClientRepository() {
		// @formatter:off
		RegisteredClient oidcClient = RegisteredClient.withId(UUID.randomUUID().toString())
				.clientId("oidc-client")
				.clientSecret("{noop}secret")
				.clientAuthenticationMethod(ClientAuthenticationMethod.CLIENT_SECRET_BASIC)
				.authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
				.authorizationGrantType(AuthorizationGrantType.REFRESH_TOKEN)
				.redirectUri("http://127.0.0.1:8080/login/oauth2/code/oidc-client")
				.postLogoutRedirectUri("http://127.0.0.1:8080/")
				.scope(OidcScopes.OPENID)
				.scope(OidcScopes.PROFILE)
				.clientSettings(ClientSettings.builder().requireAuthorizationConsent(true).build())
				.build();
		// @formatter:on

		return new InMemoryRegisteredClientRepository(oidcClient);
	}

	@Bean (5)
	public JWKSource<SecurityContext> jwkSource() {
		KeyPair keyPair = generateRsaKey();
		RSAPublicKey publicKey = (RSAPublicKey) keyPair.getPublic();
		RSAPrivateKey privateKey = (RSAPrivateKey) keyPair.getPrivate();
		// @formatter:off
		RSAKey rsaKey = new RSAKey.Builder(publicKey)
				.privateKey(privateKey)
				.keyID(UUID.randomUUID().toString())
				.build();
		// @formatter:on
		JWKSet jwkSet = new JWKSet(rsaKey);
		return new ImmutableJWKSet<>(jwkSet);
	}

	private static KeyPair generateRsaKey() { (6)
		KeyPair keyPair;
		try {
			KeyPairGenerator keyPairGenerator = KeyPairGenerator.getInstance("RSA");
			keyPairGenerator.initialize(2048);
			keyPair = keyPairGenerator.generateKeyPair();
		}
		catch (Exception ex) {
			throw new IllegalStateException(ex);
		}
		return keyPair;
	}

	@Bean (7)
	public JwtDecoder jwtDecoder(JWKSource<SecurityContext> jwkSource) {
		return OAuth2AuthorizationServerConfiguration.jwtDecoder(jwkSource);
	}

	@Bean (8)
	public AuthorizationServerSettings authorizationServerSettings() {
		return AuthorizationServerSettings.builder().build();
	}

}
```

This is a minimal configuration for getting started quickly. To understand what each component is used for, see the following descriptions:

1. A Spring Security filter chain for the [Protocol Endpoints](/spring/spring-security/servlet/oauth2/authorization-server/protocol-endpoints).
2. A Spring Security filter chain for [authentication](/spring/spring-security/servlet/authentication/#servlet-authentication).
3. An instance of [`UserDetailsService`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/core/userdetails/UserDetailsService.html) for retrieving users to authenticate.
4. An instance of [`RegisteredClientRepository`](/spring/spring-security/servlet/oauth2/authorization-server/core-model-components#oauth2AuthorizationServer-registered-client-repository) for managing clients.
5. An instance of `com.nimbusds.jose.jwk.source.JWKSource` for signing access tokens.
6. An instance of `java.security.KeyPair` with keys generated on startup used to create the `JWKSource` above.
7. An instance of [`JwtDecoder`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/oauth2/jwt/JwtDecoder.html) for decoding signed access tokens.
8. An instance of [`AuthorizationServerSettings`](/spring/spring-security/servlet/oauth2/authorization-server/configuration-model#oauth2AuthorizationServer-configuring-authorization-server-settings) to configure Spring Security Authorization Server.
