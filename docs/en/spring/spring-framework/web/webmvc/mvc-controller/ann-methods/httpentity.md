# HttpEntity {#mvc-ann-httpentity}

[See equivalent in the Reactive stack](/spring/spring-framework/web/webflux/controller/ann-methods/httpentity)

`HttpEntity` is more or less identical to using [`@RequestBody`](/spring/spring-framework/web/webmvc/mvc-controller/ann-methods/requestbody) but is based on a
container object that exposes request headers and body. The following listing shows an example:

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
