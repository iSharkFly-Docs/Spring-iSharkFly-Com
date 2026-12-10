# `@RequestBody` {#mvc-ann-requestbody}

[See equivalent in the Reactive stack](/spring/spring-framework/web/webflux/controller/ann-methods/requestbody)

You can use the `@RequestBody` annotation to have the request body read and deserialized into an
`Object` through an [`HttpMessageConverter`](/spring/spring-framework/integration/rest-clients#rest-message-conversion).
The following example uses a `@RequestBody` argument:

::: code-group
```java [Java]
@PostMapping("/accounts")
public void handle(@RequestBody Account account) {
	// ...
}
```

```kotlin [Kotlin]
@PostMapping("/accounts")
fun handle(@RequestBody account: Account) {
	// ...
}
```
:::

You can use the
[Message Converters](/spring/spring-framework/web/webmvc/mvc-config/message-converters) option of the [MVC Config](/spring/spring-framework/web/webmvc/mvc-config)
to configure or customize message conversion.

::: info NOTE
Form data should be read using [`@RequestParam`](/spring/spring-framework/web/webmvc/mvc-controller/ann-methods/requestparam),
not with `@RequestBody` which can’t always be used reliably since in the Servlet API, request parameter
access causes the request body to be parsed, and it can’t be read again.
:::

You can use `@RequestBody` in combination with `jakarta.validation.Valid` or Spring’s
`@Validated` annotation, both of which cause Standard Bean Validation to be applied.
By default, validation errors cause a `MethodArgumentNotValidException`, which is turned
into a 400 (BAD_REQUEST) response. Alternatively, you can handle validation errors locally
within the controller through an `Errors` or `BindingResult` argument,
as the following example shows:

::: code-group
```java [Java]
@PostMapping("/accounts")
public void handle(@Valid @RequestBody Account account, Errors errors) {
	// ...
}
```

```kotlin [Kotlin]
@PostMapping("/accounts")
fun handle(@Valid @RequestBody account: Account, errors: Errors) {
	// ...
}
```
:::

If method validation applies because other parameters have `@Constraint` annotations,
then `HandlerMethodValidationException` is raised instead. For more details, see the
section on [Validation](/spring/spring-framework/web/webmvc/mvc-controller/ann-validation).
