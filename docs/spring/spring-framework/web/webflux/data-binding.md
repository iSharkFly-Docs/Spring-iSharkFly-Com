# Data Binding {#webflux-data-binding}

[See equivalent in the Servlet stack](/spring/spring-framework/web/webmvc/mvc-data-binding)

Data binding is a mechanism that binds string parameters onto an object graph with type conversion.
It is a core mechanism of the Spring Framework that helps with application configuration.
In web applications it makes it easy to access query parameters and form data through richly typed objects rather than through maps of string values.

To learn more about the data binding mechanism, including constructor and setter binding, property name syntax, type conversion,
and more, see [Data binding](/spring/spring-framework/core/validation/data-binding) in the Core Technologies section.

For annotated controllers, data binding applies to a
[@ModelAttribute](/spring/spring-framework/web/webflux/controller/ann-methods/modelattrib-method-args) method argument.
For functional endpoints, use the `bind` method of [ServerRequest](/spring/spring-framework/web/webflux-functional#webflux-fn-request).

::: tip TIP
For browser applications with annotated controllers, you can use
[@ModelAttribute methods](/spring/spring-framework/web/webflux/controller/ann-modelattrib-methods)
to initialize additional model attributes for use in rendered views.
:::

Each request uses a separate `WebDataBinder` instance.
For annotated controllers, this instance can be customized through
[@InitBinder methods](/spring/spring-framework/web/webflux/controller/ann-initbinder) within a controller, or
across controllers through [Controller Advice](/spring/spring-framework/web/webmvc/mvc-controller/ann-advice).
For functional endpoints, use overloaded `ServerRequest.bind` methods.

## Model Design {#webflux-data-binding-design}

[See equivalent in the Servlet stack](/spring/spring-framework/web/webmvc/mvc-data-binding#mvc-data-binding-design)

Data binding involves binding untrusted input onto application objects.
For security reasons, it’s crucial to ensure that input is properly constrained to expected fields only.
This section provides guidance for safe binding.

First, prefer **immutable object design** for web binding purposes.
It is safe because a constructor naturally constrains binding to expected inputs.
You can use a Java record or a class with a primary constructor, and either can have further nested objects.
See [Constructor Binding](/spring/spring-framework/core/validation/data-binding#data-binding-constructor-binding) for details.

Another option for safe binding is to use **dedicated objects** designed for the expected input.
Such objects, even if mutable, are safe because they constrain binding to the expected inputs.

Domain objects such as JPA or Hibernate entities are generally not safe for web binding
as they likely contain more properties than the expected inputs.
For such cases, it’s crucial to declare the properties to expose for binding.
For example:

```java
@Controller
public class PersonController {

	@InitBinder
	void initBinder(WebDataBinder binder) {
		// See Javadoc for supported pattern syntax
		binder.setAllowedFields("firstName", "lastName", "*Address");
	}
}
```

::: info NOTE
It is also possible to configure `disallowedFields`, but that’s fragile, and
due to be [deprecated](https://github.com/spring-projects/spring-framework/issues/36802) in Spring Framework 7.1.
It is easy to overlook fields or introduce additional fields over time that should also be excluded.
:::

The patterns given to `allowedFields` and `disallowedFields` are not limited to top-level
field names. They are property paths, using the same syntax supported for reading and
writing bean properties elsewhere in the Framework. They also support `*` as a
wildcard; this means you can constrain binding more precisely:

- `"address"` matches the `address` property.
- `"person.address.city"` matches the `city` property of the nested `address` property of `person`.
- `"addresses[0].city"` matches the `city` property of the element at index `0` in the `addresses` array or `List`.
- `"map[key]"` matches the entry associated with `key` in the `map` property.
- `"map*"` matches every entry in the `map` property, such as `"map[key1]"` and `"map[key2]"`.
  The same wildcard syntax also applies to indexed elements in an array or `List`.

See the [`DataBinder#setAllowedFields`](<https://docs.spring.io/spring-framework/docs/7.0.11/javadoc-api/org/springframework/validation/DataBinder.html#setAllowedFields(java.lang.String&#8230;&#8203;)>)
javadoc for further details on the supported pattern syntax.

By default, `DataBinder` applies both constructor and setter binding.
This is fine with immutable objects and dedicated objects, but for domain objects, you must
remember to set `allowedFields`. To ensure data binding is only used in declarative style where
expected inputs are explicitly declared, you can set  `declarativeBinding` on `DataBinder`.
That applies constructor binding always, and setter binding conditionally if `allowedFields` is set.
The following shows how to set this flag globally, or
you can also narrow it through attributes on `ControllerAdvice`:

```java
@ControllerAdvice
public class ControllerConfig {

	@InitBinder
	void initBinder(WebDataBinder binder) {
		binder.setDeclarativeBinding(true);
	}
}
```
