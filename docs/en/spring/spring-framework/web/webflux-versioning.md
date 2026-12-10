# API Versioning {#webflux-versioning}

[See equivalent in the Servlet stack](/spring/spring-framework/web/webmvc-versioning)

Spring WebFlux supports API versioning. This section provides an overview of the support
and underlying strategies.

Please, see also related content in:

- Configure [API versioning](/spring/spring-framework/web/webflux/config#webflux-config-api-version)
  in the WebFlux Config
- [Map requests](/spring/spring-framework/web/webflux/controller/ann-requestmapping#webflux-ann-requestmapping-version)
  to annotated controller methods with an API version
- [Route requests](/spring/spring-framework/web/webflux-functional#api-version)
  to functional endpoints with an API version

Client support for API versioning is available also in `RestClient`, `WebClient`, and
[HTTP Service](/spring/spring-framework/integration/rest-clients#rest-http-service-client) clients, as well as
for testing in `WebTestClient`.

## ApiVersionStrategy {#webflux-versioning-strategy}

[See equivalent in the Servlet stack](/spring/spring-framework/web/webmvc-versioning#mvc-versioning-strategy)

This is the central strategy for API versioning that holds all configured preferences
related to versioning. It does the following:

- Resolves versions from the requests via [ApiVersionResolver](#webflux-versioning-resolver)
- Parses raw version values into `Comparable<?>` with [ApiVersionParser](#webflux-versioning-parser)
- [Validates](#webflux-versioning-validation) request versions

`ApiVersionStrategy` helps to map requests to `@RequestMapping` controller methods,
and is initialized by the WebFlux config. Typically, applications do not interact
directly with it.

## ApiVersionResolver {#webflux-versioning-resolver}

[See equivalent in the Servlet stack](/spring/spring-framework/web/webmvc-versioning#mvc-versioning-resolver)

This strategy resolves the API version from a request. The WebFlux config provides built-in
options to resolve from a header, query parameter, media type parameter,
or from the URL path. You can also use a custom `ApiVersionResolver`.

The path resolver selects the version from a path segment specified by index, or
raises `InvalidApiVersionException`, and therefore never results in `null` (no version)
unless it is configured with a `Predicate<RequestPath>` to determine if a path is versioned.

## ApiVersionParser {#webflux-versioning-parser}

[See equivalent in the Servlet stack](/spring/spring-framework/web/webmvc-versioning#mvc-versioning-parser)

This strategy helps to parse raw version values into `Comparable<?>`, which helps to
compare, sort, and select versions. By default, the built-in `SemanticApiVersionParser`
parses a version into `major`, `minor`, and `patWebFluxch` integer values. Minor and patch
values are set to 0 if not present.

## Validation {#webflux-versioning-validation}

[See equivalent in the Servlet stack](/spring/spring-framework/web/webmvc-versioning#mvc-versioning-validation)

If a request version is not supported, `InvalidApiVersionException` is raised resulting
in a 400 response. By default, the list of supported versions is initialized from declared
versions in annotated controller mappings, but you can turn that off through a flag in the
WebFlux config, and use only the versions configured explicitly in the config.

By default, a version is required when API versioning is enabled, and
`MissingApiVersionException` is raised resulting in a 400 response if not present.
You can make it optional in which case the most recent version is used.
You can also specify a default version to use.

## ApiVersionDeprecationHandler {#webflux-versioning-deprecation-handler}

[See equivalent in the Reactive stack](/spring/spring-framework/web/webmvc-versioning#mvc-versioning-deprecation-handler)

This strategy can be configured to send hints and information about deprecated versions to
clients via response headers. The built-in `StandardApiVersionDeprecationHandler`
can set the "Deprecation" "Sunset" headers and "Link" headers as defined in
[RFC 9745](https://datatracker.ietf.org/doc/html/rfc9745) and
[RFC 8594](https://datatracker.ietf.org/doc/html/rfc8594). You can also configure a custom
handler for different headers.

## Request Mapping {#webflux-versioning-mapping}

[See equivalent in the Servlet stack](/spring/spring-framework/web/webmvc-versioning#mvc-versioning-mapping)

`ApiVersionStrategy` supports the mapping of requests to annotated controller methods.
See [API Versions](/spring/spring-framework/web/webflux/controller/ann-requestmapping#webflux-ann-requestmapping-version)
for more details.
