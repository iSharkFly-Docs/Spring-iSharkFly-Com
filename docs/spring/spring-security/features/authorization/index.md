# Authorization {#authorization}

Spring Security provides comprehensive support for [authorization](https://en.wikipedia.org/wiki/Authorization).
Authorization is determining who is allowed to access a particular resource.
Spring Security provides [defense in depth](<https://en.wikipedia.org/wiki/Defense_in_depth_(computing)>) by allowing for request based authorization and method based authorization.

## Request Based Authorization {#authorization-request}

Spring Security provides authorization based upon the request for both [Servlet](/spring/spring-security/servlet/authorization/authorize-http-requests) and [WebFlux](/spring/spring-security/reactive/authorization/authorize-http-requests) environments.

## Method Based Authorization {#authorization-method}

Spring Security provides authorization based on the method invocation for both [Servlet](/spring/spring-security/servlet/authorization/method-security) and [WebFlux](/spring/spring-security/reactive/authorization/method) environments.
