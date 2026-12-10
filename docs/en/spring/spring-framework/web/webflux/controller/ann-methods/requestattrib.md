# `@RequestAttribute` {#webflux-ann-requestattrib}

[See equivalent in the Servlet stack](/spring/spring-framework/web/webmvc/mvc-controller/ann-methods/requestattrib)

Similarly to `@SessionAttribute`, you can use the `@RequestAttribute` annotation to
access pre-existing request attributes created earlier (for example, by a `WebFilter`),
as the following example shows:

**Java**

```java
@GetMapping("/")
public String handle(@RequestAttribute Client client) { (1)
	// ...
}
```

1. Using `@RequestAttribute`.

**Kotlin**

```kotlin
@GetMapping("/")
fun handle(@RequestAttribute client: Client): String { (1)
	// ...
}
```

1. Using `@RequestAttribute`.
