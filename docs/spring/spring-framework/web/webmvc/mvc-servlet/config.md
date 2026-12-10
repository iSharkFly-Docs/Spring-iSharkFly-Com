# Web MVC Config {#mvc-servlet-config}

[See equivalent in the Reactive stack](/spring/spring-framework/web/webflux/dispatcher-handler#webflux-framework-config)

Applications can declare the infrastructure beans listed in [Special Bean Types](/spring/spring-framework/web/webmvc/mvc-servlet/special-bean-types)
that are required to process requests. The `DispatcherServlet` checks the
`WebApplicationContext` for each special bean. If there are no matching bean types,
it falls back on the default types listed in
[`DispatcherServlet.properties`](https://github.com/spring-projects/spring-framework/tree/7.0.x/spring-webmvc/src/main/resources/org/springframework/web/servlet/DispatcherServlet.properties).

In most cases, the [MVC Config](/spring/spring-framework/web/webmvc/mvc-config) is the best starting point. It declares the required
beans in either Java or XML and provides a higher-level configuration callback API to
customize it.

::: info NOTE
Spring Boot relies on the MVC Java configuration to configure Spring MVC and
provides many extra convenient options.
:::
