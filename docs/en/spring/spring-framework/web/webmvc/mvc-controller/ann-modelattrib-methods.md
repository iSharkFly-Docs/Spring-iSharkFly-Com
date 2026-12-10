# Model {#mvc-ann-modelattrib-methods}

[See equivalent in the Reactive stack](/spring/spring-framework/web/webflux/controller/ann-modelattrib-methods)

You can use the `@ModelAttribute` annotation:

- On a [method argument](/spring/spring-framework/web/webmvc/mvc-controller/ann-methods/modelattrib-method-args) in `@RequestMapping` methods
  to create or access an `Object` from the model and to bind it to the request through a
  `WebDataBinder`.
- As a method-level annotation in `@Controller` or `@ControllerAdvice` classes that help
  to initialize the model prior to any `@RequestMapping` method invocation.
- On a `@RequestMapping` method to mark its return value is a model attribute.

This section discusses `@ModelAttribute` methods — the second item in the preceding list.
A controller can have any number of `@ModelAttribute` methods. All such methods are
invoked before `@RequestMapping` methods in the same controller. A `@ModelAttribute`
method can also be shared across controllers through `@ControllerAdvice`. See the section on
[Controller Advice](/spring/spring-framework/web/webmvc/mvc-controller/ann-advice) for more details.

`@ModelAttribute` methods have flexible method signatures. They support many of the same
arguments as `@RequestMapping` methods, except for `@ModelAttribute` itself or anything
related to the request body.

The following example shows a `@ModelAttribute` method:

::: code-group
```java [Java]
@ModelAttribute
public void populateModel(@RequestParam String number, Model model) {
	model.addAttribute(accountRepository.findAccount(number));
	// add more ...
}
```

```kotlin [Kotlin]
@ModelAttribute
fun populateModel(@RequestParam number: String, model: Model) {
	model.addAttribute(accountRepository.findAccount(number))
	// add more ...
}
```
:::

The following example adds only one attribute:

::: code-group
```java [Java]
@ModelAttribute
public Account addAccount(@RequestParam String number) {
	return accountRepository.findAccount(number);
}
```

```kotlin [Kotlin]
@ModelAttribute
fun addAccount(@RequestParam number: String): Account {
	return accountRepository.findAccount(number)
}
```
:::

::: info NOTE
When a name is not explicitly specified, a default name is chosen based on the `Object`
type, as explained in the javadoc for [`Conventions`](https://docs.spring.io/spring-framework/docs/7.0.11/javadoc-api/org/springframework/core/Conventions.html).
You can always assign an explicit name by using the overloaded `addAttribute` method or
through the `name` attribute on `@ModelAttribute` (for a return value).
:::

You can also use `@ModelAttribute` as a method-level annotation on `@RequestMapping` methods,
in which case the return value of the `@RequestMapping` method is interpreted as a model
attribute. This is typically not required, as it is the default behavior in HTML controllers,
unless the return value is a `String` that would otherwise be interpreted as a view name.
`@ModelAttribute` can also customize the model attribute name, as the following example shows:

::: code-group
```java [Java]
@GetMapping("/accounts/{id}")
@ModelAttribute("myAccount")
public Account handle() {
	// ...
	return account;
}
```

```kotlin [Kotlin]
@GetMapping("/accounts/{id}")
@ModelAttribute("myAccount")
fun handle(): Account {
	// ...
	return account
}
```
:::
