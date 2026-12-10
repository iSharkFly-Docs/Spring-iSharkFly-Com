# `@TestExecutionListeners` {#spring-testing-annotation-testexecutionlisteners}

`@TestExecutionListeners` is used to register listeners for the annotated test class, its
subclasses, and its nested classes. If you wish to register a listener globally, you
should register it via the automatic discovery mechanism described in
[`TestExecutionListener` Configuration](/spring/spring-framework/testing/testcontext-framework/tel-config).

The following example shows how to register two `TestExecutionListener` implementations:

**Java**

```java
@ContextConfiguration
@TestExecutionListeners({CustomTestExecutionListener.class, AnotherTestExecutionListener.class}) (1)
class CustomTestExecutionListenerTests {
	// class body...
}
```

1. Register two `TestExecutionListener` implementations.

**Kotlin**

```kotlin
@ContextConfiguration
@TestExecutionListeners(CustomTestExecutionListener::class, AnotherTestExecutionListener::class) (1)
class CustomTestExecutionListenerTests {
	// class body...
}
```

1. Register two `TestExecutionListener` implementations.

By default, `@TestExecutionListeners` provides support for inheriting listeners from
superclasses or enclosing classes. See
[`@Nested` test class configuration](/spring/spring-framework/testing/testcontext-framework/support-classes#testcontext-junit-jupiter-nested-test-configuration)
and the [`@TestExecutionListeners` javadoc](https://docs.spring.io/spring-framework/docs/7.0.11/javadoc-api/org/springframework/test/context/TestExecutionListeners.html)
for an example and further details. If you discover that you need to switch
back to using the default `TestExecutionListener` implementations, see the note in
[Registering `TestExecutionListener` Implementations](/spring/spring-framework/testing/testcontext-framework/tel-config#testcontext-tel-config-registering-tels).
