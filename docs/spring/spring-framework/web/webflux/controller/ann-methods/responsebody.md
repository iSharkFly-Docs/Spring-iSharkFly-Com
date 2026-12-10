# `@ResponseBody` {#webflux-ann-responsebody}

[See equivalent in the Servlet stack](/spring/spring-framework/web/webmvc/mvc-controller/ann-methods/responsebody)

You can use the `@ResponseBody` annotation on a method to have the return serialized
to the response body through an [HttpMessageWriter](/spring/spring-framework/web/webflux/reactive-spring#webflux-codecs). The following
example shows how to do so:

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

`@ResponseBody` supports reactive types, which means you can return Reactor or RxJava
types and have the asynchronous values they produce rendered to the response.
For additional details, see [Streaming](/spring/spring-framework/web/webflux/reactive-spring#webflux-codecs-streaming)
and [JSON rendering](/spring/spring-framework/web/webflux/reactive-spring#webflux-codecs-jackson).

You can combine `@ResponseBody` methods with JSON serialization views.
See [Jackson JSON](/spring/spring-framework/web/webflux/controller/ann-methods/jackson) for details.

You can use the [HTTP message codecs](/spring/spring-framework/web/webflux/config#webflux-config-message-codecs)
option of the [WebFlux Config](/spring/spring-framework/web/webflux/dispatcher-handler#webflux-framework-config)
to configure or customize message writing.
