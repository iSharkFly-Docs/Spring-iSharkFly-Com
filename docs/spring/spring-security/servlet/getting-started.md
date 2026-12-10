# Hello Spring Security {#servlet-hello}

This section covers the minimum setup for how to use Spring Security with [Spring Boot](https://docs.spring.io/spring-boot/4.1.0/) and then points you to next steps after that.

::: info NOTE
The completed starter application can be found [in our samples repository](https://github.com/spring-projects/spring-security-samples/tree/main/servlet/spring-boot/java/hello-security).
For your convenience, you can download a minimal Spring Boot + Spring Security application [prepared by Spring Initializr](https://start.spring.io/starter.zip?type=maven-project&amp;language=java&amp;packaging=jar&amp;jvmVersion=1.8&amp;groupId=example&amp;artifactId=hello-security&amp;name=hello-security&amp;description=Hello%20Security&amp;packageName=example.hello-security&amp;dependencies=web,security).
:::

## Updating Dependencies {#servlet-hello-dependencies}

You first need to add Spring Security to your application’s classpath; two ways to do this are to [use Maven](/spring/spring-security/getting-spring-security#getting-maven-boot) or [Gradle](/spring/spring-security/getting-spring-security#getting-gradle-boot).

## Starting Hello Spring Security Boot {#servlet-hello-starting}

With Spring Security [on the classpath](#servlet-hello-dependencies), you can now [run the Spring Boot application](https://docs.spring.io/spring-boot/4.1.0/reference/using/running-your-application.html).
The following snippet shows some of the output that indicates that Spring Security is enabled in your application:

::: code-group
```bash [Maven]
$ ./mvnw spring-boot:run
...
INFO 23689 --- [  restartedMain] .s.s.UserDetailsServiceAutoConfiguration :

Using generated security password: 8e557245-73e2-4286-969a-ff57fe326336

...
```

```bash [Gradle]
$ ./gradlew :bootRun
...
INFO 23689 --- [  restartedMain] .s.s.UserDetailsServiceAutoConfiguration :

Using generated security password: 8e557245-73e2-4286-969a-ff57fe326336

...
```

```bash [Jar]
$ java -jar target/myapplication-0.0.1.jar
...
INFO 23689 --- [  restartedMain] .s.s.UserDetailsServiceAutoConfiguration :

Using generated security password: 8e557245-73e2-4286-969a-ff57fe326336

...
```
:::

Now that you have it running, you might try hitting an endpoint to see what happens.
If you hit an endpoint without credentials like so:

**Querying a Secured Boot Application**

```bash
$ curl -i http://localhost:8080/some/path
HTTP/1.1 401
...
```

then Spring Security denies access with a `401 Unauthorized`.

::: tip TIP
If you provide the same URL in a browser, it will redirect to a default login page.
:::

And if you hit an endpoint with credentials (found in the console output) as follows:

**Querying with Credentials**

```bash
$ curl -i -u user:8e557245-73e2-4286-969a-ff57fe326336 http://localhost:8080/some/path
HTTP/1.1 404
...
```

then Spring Boot will service the request, returning a `404 Not Found` in this case since `/some/path` doesn’t exist.

From here, you can:

- Better understand [what Spring Boot enables in Spring Security by default](#servlet-hello-auto-configuration)
- Read about [common use cases](#security-use-cases) that Spring Security helps with
- Start configuring [authentication](/spring/spring-security/servlet/authentication/)

## Runtime Expectations {#servlet-hello-auto-configuration}

The default arrangement of Spring Boot and Spring Security affords the following behaviors at runtime:

- Requires an authenticated user [for any endpoint](/spring/spring-security/servlet/authorization/authorize-http-requests) (including Boot’s `/error` endpoint)
- [Registers a default user](/spring/spring-security/servlet/authentication/passwords/user-details-service) with a generated password at startup (the password is logged to the console; in the preceding example, the password is `8e557245-73e2-4286-969a-ff57fe326336`)
- Protects [password storage with BCrypt](/spring/spring-security/servlet/authentication/passwords/password-encoder) as well as others
- Provides form-based [login](/spring/spring-security/servlet/authentication/passwords/form) and [logout](/spring/spring-security/servlet/authentication/logout) flows
- Authenticates [form-based login](/spring/spring-security/servlet/authentication/passwords/form) as well as [HTTP Basic](/spring/spring-security/servlet/authentication/passwords/basic)
- Provides content negotiation; for web requests, redirects to the login page; for service requests, returns a `401 Unauthorized`
- [Mitigates CSRF](/spring/spring-security/servlet/exploits/csrf) attacks
- [Mitigates Session Fixation](/spring/spring-security/servlet/authentication/session-management#ns-session-fixation) attacks
- Writes [Strict-Transport-Security](/spring/spring-security/servlet/exploits/headers#servlet-headers-hsts) to [ensure HTTPS](https://en.wikipedia.org/wiki/HTTP_Strict_Transport_Security)
- Writes [X-Content-Type-Options](/spring/spring-security/servlet/exploits/headers#servlet-headers-content-type-options) to mitigate [sniffing attacks](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#x-content-type-options)
- Writes [Cache Control headers](/spring/spring-security/servlet/exploits/headers#servlet-headers-cache-control) that protect authenticated resources
- Writes [X-Frame-Options](/spring/spring-security/servlet/exploits/headers#servlet-headers-frame-options) to mitigate [Clickjacking](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html#x-frame-options)
- Integrates with [`HttpServletRequest`'s authentication methods](/spring/spring-security/servlet/integrations/servlet-api)
- Publishes [authentication success and failure events](/spring/spring-security/servlet/authentication/events)

It can be helpful to understand how Spring Boot is coordinating with Spring Security to achieve this.
Taking a look at [Boot’s security auto configuration](https://docs.spring.io/spring-boot/4.1.0/api/java/org/springframework/boot/security/autoconfigure/SecurityAutoConfiguration.html), it does the following (simplified for illustration):

**Spring Boot Security Auto Configuration**

```java
@EnableWebSecurity (1)
@Configuration
public class DefaultSecurityConfig {
    @Bean
    @ConditionalOnMissingBean(UserDetailsService.class)
    InMemoryUserDetailsManager inMemoryUserDetailsManager() { (2)
        String generatedPassword = // ...;
        return new InMemoryUserDetailsManager(User.withUsername("user")
                .password(generatedPassword).roles("USER").build());
    }

    @Bean
    @ConditionalOnMissingBean(AuthenticationEventPublisher.class)
    DefaultAuthenticationEventPublisher defaultAuthenticationEventPublisher(ApplicationEventPublisher delegate) { (3)
        return new DefaultAuthenticationEventPublisher(delegate);
    }
}
```

1. Adds the `@EnableWebSecurity` annotation. (Among other things, this publishes [Spring Security’s default `Filter` chain](/spring/spring-security/servlet/architecture#servlet-securityfilterchain) as a `@Bean`)
2. Publishes a [`UserDetailsService`](/spring/spring-security/servlet/authentication/passwords/user-details-service) `@Bean` with a username of `user` and a randomly generated password that is logged to the console
3. Publishes an [`AuthenticationEventPublisher`](/spring/spring-security/servlet/authentication/events) `@Bean` for publishing authentication events

::: info NOTE
Spring Boot adds any `Filter` published as a `@Bean` to the application’s filter chain.
This means that using `@EnableWebSecurity` in conjunction with Spring Boot automatically registers Spring Security’s filter chain for every request.
:::

## Security Use Cases {#security-use-cases}

There are a number of places that you may want to go from here.
To figure out what’s next for you and your application, consider these common use cases that Spring Security is built to address:

- I am building a REST API, and I need to [authenticate a JWT](/spring/spring-security/servlet/oauth2/resource-server/jwt) or [other bearer token](/spring/spring-security/servlet/oauth2/resource-server/opaque-token)

- I am building a Web Application, API Gateway, or BFF and

  - I need to [login using OAuth 2.0 or OIDC](/spring/spring-security/servlet/oauth2/login/core)
  - I need to [login using SAML 2.0](/spring/spring-security/servlet/saml2/login/)
  - I need to [login using CAS](/spring/spring-security/servlet/authentication/cas)

- I need to manage

  - Users in [LDAP](/spring/spring-security/servlet/authentication/passwords/ldap) or [Active Directory](/spring/spring-security/servlet/authentication/passwords/ldap#_active_directory), with [Spring Data](/spring/spring-security/servlet/integrations/data), or with [JDBC](/spring/spring-security/servlet/authentication/passwords/jdbc)
  - [Passwords](/spring/spring-security/servlet/authentication/passwords/storage)

In case none of those match what you are looking for, consider thinking about your application in the following order:

1. **Protocol**: First, consider the protocol your application will use to communicate.
   For servlet-based applications, Spring Security supports HTTP as well as [Websockets](/spring/spring-security/servlet/integrations/websocket).
2. **Authentication**: Next, consider how users will [authenticate](/spring/spring-security/servlet/authentication/) and if that authentication will be stateful or stateless
3. **Authorization**: Then, consider how you will determine [what a user is authorized to do](/spring/spring-security/servlet/authorization/)
4. **Defense**: Finally, [integrate with Spring Security’s default protections](/spring/spring-security/servlet/exploits/csrf#csrf-considerations) and consider [which additional protections you need](/spring/spring-security/servlet/exploits/headers)
