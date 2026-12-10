# `HttpEntity` {#webflux-ann-httpentity}

[See equivalent in the Servlet stack](/spring/spring-framework/web/webmvc/mvc-controller/ann-methods/httpentity)

`HttpEntity` is more or less identical to using [`@RequestBody`](/spring/spring-framework/web/webflux/controller/ann-methods/requestbody) but is based on a
container object that exposes request headers and the body. The following example uses an
`HttpEntity`:

::: code-group
```java [Java]
@PostMapping("/accounts")
public void handle(HttpEntity<Account> entity) {
	// ...
}
```

```kotlin [Kotlin]
@PostMapping("/accounts")
fun handle(entity: HttpEntity<Account>) {
	// ...
}
```
:::
