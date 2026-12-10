# Range Requests {#webflux-range}

[See equivalent in the Servlet stack](/spring/spring-framework/web/webmvc/mvc-range)

Spring WebFlux supports [RFC 9110](https://datatracker.ietf.org/doc/html/rfc9110#section-14)
range requests. For an overview, see the
[Ranger Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Range_requests)
Mozilla guide.

The `Range` header is parsed and handled transparently in WebFlux when an annotated
controller returns a `Resource` or `ResponseEntity<Resource>`, or a functional endpoint
[serves a `Resource`](/spring/spring-framework/web/webflux-functional#webflux-fn-resources). `Range` header
support is also transparently handled when serving
[static resources](/spring/spring-framework/web/webflux/config#webflux-config-static-resources).

::: tip TIP
The `Resource` must not be an `InputStreamResource` and with `ResponseEntity<Resource>`,
the status of the response must be 200.
:::

The underlying support is in the `HttpRange` class, which exposes methods to parse
`Range` headers and split a `Resource` into a `List<ResourceRegion>` that in turn can be
then written to the response via `ResourceRegionEncoder` and `ResourceHttpMessageWriter`.
