# Annotated Controllers {#webflux-controller}

[See equivalent in the Servlet stack](/spring/spring-framework/web/webmvc/mvc-controller)

Spring WebFlux provides an annotation-based programming model, where `@Controller` and
`@RestController` components use annotations to express request mappings, request input,
handle exceptions, and more. Annotated controllers have flexible method signatures and
do not have to extend base classes nor implement specific interfaces.

The following listing shows a basic example:

::: code-group
```java [Java]
@RestController
public class HelloController {

	@GetMapping("/hello")
	public String handle() {
		return "Hello WebFlux";
	}
}
```

```kotlin [Kotlin]
@RestController
class HelloController {

	@GetMapping("/hello")
	fun handle() = "Hello WebFlux"
}
```
:::

In the preceding example, the method returns a `String` to be written to the response body.
