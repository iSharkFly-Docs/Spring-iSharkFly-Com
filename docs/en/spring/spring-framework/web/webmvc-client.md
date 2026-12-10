# REST Clients {#webmvc-client}

This section describes options for client-side access to REST endpoints.

## `RestClient` {#webmvc-restclient}

`RestClient` is a synchronous HTTP client that exposes a modern, fluent API.

See [`RestClient`](/spring/spring-framework/integration/rest-clients#rest-restclient) for more details.

## `WebClient` {#webmvc-webclient}

`WebClient` is a reactive client for making HTTP requests with a fluent API.

See [`WebClient`](/spring/spring-framework/web/webflux-webclient) for more details.

## `RestTemplate` {#webmvc-resttemplate}

`RestTemplate` is a synchronous client for making HTTP requests. It is the original
Spring REST client and exposes a simple, template-method API over underlying HTTP client
libraries.

See [`RestTemplate`](/spring/spring-framework/integration/rest-clients#rest-resttemplate) for details.

## HTTP Service Client {#webmvc-http-service-client}

The Spring Framework lets you define an HTTP service as a Java interface with HTTP
exchange methods. You can then generate a proxy that implements this interface and
performs the exchanges. This helps to simplify HTTP remote access and provides additional
flexibility for choosing an API style such as synchronous or reactive.

See [HTTP Service Client](/spring/spring-framework/integration/rest-clients#rest-http-service-client) for details.
