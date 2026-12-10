# Testing with CSRF Protection {#test-mockmvc-csrf}

When testing any non-safe HTTP methods and using Spring Security’s CSRF protection, you must include a valid CSRF Token in the request.
To specify a valid CSRF token as a request parameter use the CSRF [`RequestPostProcessor`](/spring/spring-security/servlet/test/mockmvc/request-post-processors) like so:

::: code-group
```java [Java]
mvc
	.perform(post("/").with(csrf()))
```

```kotlin [Kotlin]
mvc.post("/") {
    with(csrf())
}
```
:::

If you like, you can include CSRF token in the header instead:

::: code-group
```java [Java]
mvc
	.perform(post("/").with(csrf().asHeader()))
```

```kotlin [Kotlin]
mvc.post("/") {
    with(csrf().asHeader())
}
```
:::

You can also test providing an invalid CSRF token by using the following:

::: code-group
```java [Java]
mvc
	.perform(post("/").with(csrf().useInvalidToken()))
```

```kotlin [Kotlin]
mvc.post("/") {
    with(csrf().useInvalidToken())
}
```
:::
