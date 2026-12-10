# `@RequestAttribute` {#mvc-ann-requestattrib}

[See equivalent in the Reactive stack](/spring/spring-framework/web/webflux/controller/ann-methods/requestattrib)

Similar to `@SessionAttribute`, you can use the `@RequestAttribute` annotations to
access pre-existing request attributes created earlier (for example, by a Servlet `Filter`
or `HandlerInterceptor`):

**Java**

```java
@GetMapping("/")
public String handle(@RequestAttribute Client client) { (1)
	// ...
}
```

1. Using the `@RequestAttribute` annotation.

**Kotlin**

```kotlin
@GetMapping("/")
fun handle(@RequestAttribute client: Client): String { (1)
	// ...
}
```

1. Using the `@RequestAttribute` annotation.
