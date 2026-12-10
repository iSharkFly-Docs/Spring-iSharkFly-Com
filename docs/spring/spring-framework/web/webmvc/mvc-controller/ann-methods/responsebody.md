# `@ResponseBody` {#mvc-ann-responsebody}

[See equivalent in the Reactive stack](/spring/spring-framework/web/webflux/controller/ann-methods/responsebody)

You can use the `@ResponseBody` annotation on a method to have the return serialized
to the response body through an
[HttpMessageConverter](/spring/spring-framework/integration/rest-clients#rest-message-conversion).
The following listing shows an example:

::: code-group
```java [Java]
@GetMapping("/accounts/{id}")
@ResponseBody
public Account handle() {
	// ...
}
```

```kotlin [Kotlin]
@GetMapping("/accounts/{id}")
@ResponseBody
fun handle(): Account {
	// ...
}
```
:::

`@ResponseBody` is also supported at the class level, in which case it is inherited by
all controller methods. This is the effect of `@RestController`, which is nothing more
than a meta-annotation marked with `@Controller` and `@ResponseBody`.

A `Resource` object can be returned for file content, copying the `InputStream`
content of the provided resource to the response `OutputStream`. Note that the
`InputStream` should be lazily retrieved by the `Resource` handle in order to reliably
close it after it has been copied to the response. If you are using `InputStreamResource`
for such a purpose, make sure to construct it with an on-demand `InputStreamSource`
(for example, through a lambda expression that retrieves the actual `InputStream`).

You can use `@ResponseBody` with reactive types.
See [Asynchronous Requests](/spring/spring-framework/web/webmvc/mvc-ann-async) and
[Reactive Types](/spring/spring-framework/web/webmvc/mvc-ann-async#mvc-ann-async-reactive-types) for more details.

You can use the [Message Converters](/spring/spring-framework/web/webmvc/mvc-config/message-converters) option
of the [MVC Config](/spring/spring-framework/web/webmvc/mvc-config) to configure or customize message conversion.

You can combine `@ResponseBody` methods with JSON serialization views.
See [Jackson JSON](/spring/spring-framework/web/webmvc/mvc-controller/ann-methods/jackson) for details.
