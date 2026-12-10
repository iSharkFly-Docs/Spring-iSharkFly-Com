# DaoAuthenticationProvider {#servlet-authentication-daoauthenticationprovider}

[`DaoAuthenticationProvider`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/authentication/dao/DaoAuthenticationProvider.html) is an [`AuthenticationProvider`](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-authenticationprovider) implementation that uses a [`UserDetailsService`](/spring/spring-security/servlet/authentication/passwords/user-details-service#servlet-authentication-userdetailsservice) and [`PasswordEncoder`](/spring/spring-security/servlet/authentication/passwords/password-encoder#servlet-authentication-password-storage) to authenticate a username and password.

This section examines how `DaoAuthenticationProvider` works within Spring Security.
The following figure explains the workings of the [`AuthenticationManager`](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-authenticationmanager) in figures from the [Reading the Username &amp; Password](/spring/spring-security/servlet/authentication/passwords/#servlet-authentication-unpwd-input) section.

![daoauthenticationprovider](/spring/spring-security/images/servlet/authentication/unpwd/daoauthenticationprovider.png)

![number 1](/spring/spring-security/images/icons/number_1.png) The authentication `Filter` from the [Reading the Username &amp; Password](/spring/spring-security/servlet/authentication/passwords/#servlet-authentication-unpwd-input) section passes a `UsernamePasswordAuthenticationToken` to the `AuthenticationManager`, which is implemented by [`ProviderManager`](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-providermanager).

![number 2](/spring/spring-security/images/icons/number_2.png) The `ProviderManager` is configured to use an [AuthenticationProvider](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-authenticationprovider) of type `DaoAuthenticationProvider`.

![number 3](/spring/spring-security/images/icons/number_3.png) `DaoAuthenticationProvider` looks up the `UserDetails` from the `UserDetailsService`.

![number 4](/spring/spring-security/images/icons/number_4.png) `DaoAuthenticationProvider` uses the [`PasswordEncoder`](/spring/spring-security/servlet/authentication/passwords/password-encoder#servlet-authentication-password-storage) to validate the password on the `UserDetails` returned in the previous step.

![number 5](/spring/spring-security/images/icons/number_5.png) When authentication is successful, the [`Authentication`](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-authentication) that is returned is of type `UsernamePasswordAuthenticationToken` and has a principal that is the `UserDetails` returned by the configured `UserDetailsService` and a set of authorities containing at least `FACTOR_PASSWORD`.
Ultimately, the returned `UsernamePasswordAuthenticationToken` is set on the [`SecurityContextHolder`](/spring/spring-security/servlet/authentication/architecture#servlet-authentication-securitycontextholder) by the authentication `Filter`.
