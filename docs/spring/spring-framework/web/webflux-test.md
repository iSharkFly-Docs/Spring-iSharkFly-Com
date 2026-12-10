# Testing {#webflux-test}

The `spring-test` module provides mock implementations of `ServerHttpRequest`,
`ServerHttpResponse`, and `ServerWebExchange`.
See [Spring Web Reactive](/spring/spring-framework/testing/unit#mock-objects-web-reactive) for a
discussion of mock objects.

[`WebTestClient`](/spring/spring-framework/testing/webtestclient) builds on these mock request and
response objects to provide support for testing WebFlux applications without an HTTP
server. You can use the `WebTestClient` for end-to-end integration tests, too.
