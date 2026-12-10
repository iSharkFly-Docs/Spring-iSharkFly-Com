# Spring HATEOAS {#web.spring-hateoas}

如果你开发使用超媒体的 RESTful API，Spring Boot 为 Spring HATEOAS 提供了自动配置，可以很好地与大多数应用程序配合使用。
自动配置取代了使用 [`@EnableHypermediaSupport`](https://docs.spring.io/spring-hateoas/docs/3.1.x/api/org/springframework/hateoas/config/EnableHypermediaSupport.html) 的需要，并注册了许多 bean 以简化构建基于超媒体的应用程序，包括 [`LinkDiscoverers`](https://docs.spring.io/spring-hateoas/docs/3.1.x/api/org/springframework/hateoas/client/LinkDiscoverers.html)（用于客户端支持）和配置为正确将响应编组为所需表示形式的 [`JsonMapper`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper.html)。
[`JsonMapper`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper.html) 通过设置各种 `spring.jackson.*` 属性或（如果存在）[`JsonMapperBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/autoconfigure/JsonMapperBuilderCustomizer.html) bean 来自定义。

你可以使用 [`@EnableHypermediaSupport`](https://docs.spring.io/spring-hateoas/docs/3.1.x/api/org/springframework/hateoas/config/EnableHypermediaSupport.html) 来控制 Spring HATEOAS 的配置。
请注意，这样做会禁用前面描述的 [`JsonMapper`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper.html) 自定义。

::: warning 警告
`spring-boot-starter-hateoas` 特定于 Spring MVC，不应与 Spring WebFlux 结合使用。
要将 Spring HATEOAS 与 Spring WebFlux 一起使用，你可以添加对 `org.springframework.hateoas:spring-hateoas` 的直接依赖以及 `spring-boot-starter-webflux`。
:::

默认情况下，接受 `application/json` 的请求将收到 `application/hal+json` 响应。
要禁用此行为，请将 `spring.hateoas.use-hal-as-default-json-media-type` 设置为 `false`，并定义一个 [`HypermediaMappingInformation`](https://docs.spring.io/spring-hateoas/docs/3.1.x/api/org/springframework/hateoas/config/HypermediaMappingInformation.html) 或 [`HalConfiguration`](https://docs.spring.io/spring-hateoas/docs/3.1.x/api/org/springframework/hateoas/mediatype/hal/HalConfiguration.html) 来配置 Spring HATEOAS 以满足你的应用程序及其客户端的需求。
