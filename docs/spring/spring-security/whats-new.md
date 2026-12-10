# What’s New in Spring Security 7.1 {#new}

## Core {#core}

- [gh-18634](https://github.com/spring-projects/spring-security/pull/18634) - Added [`InetAddressMatcher`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/util/matcher/InetAddressMatcher.html)
- [gh-18960](https://github.com/spring-projects/spring-security/issues/18960) - Added [AllRequiredFactorsAuthorizationManager.anyOf](/spring/spring-security/servlet/authentication/mfa#all-factors-anyof)

## Web {#web}

- [gh-18755](https://github.com/spring-projects/spring-security/issues/18755) - Include `charset` in `WWW-Authenticate` header
- Added [ConditionalAuthorizationManager](/spring/spring-security/servlet/authorization/architecture#authz-conditional-authorization-manager)
- Added `when` and `withWhen` conditions to `AuthorizationManagerFactories.multiFactor()` for [Programmatic MFA](/spring/spring-security/servlet/authentication/mfa#programmatic-mfa)
- Added `MultiFactorCondition.WEBAUTHN_REGISTERED` to `@EnableMultiFactorAuthentication(when = ...)` for [conditionally requiring MFA for WebAuthn Users](/spring/spring-security/servlet/authentication/mfa#mfa-when-webauthn-registered)
- [gh-18926](https://github.com/spring-projects/spring-security/issues/18926) - [Add `PreFlightRequestFilter` Support](/spring/spring-security/servlet/integrations/cors)

## OAuth 2.0 {#oauth-2-0}

- [gh-18745](https://github.com/spring-projects/spring-security/issues/18745) - Add RestClientOpaqueTokenIntrospector

## WebAuthn {#webauthn}

- [gh-18113](https://github.com/spring-projects/spring-security/issues/18113) - Publish Authentication Events in WebAuthn
