# `@ContextCustomizerFactories` {#spring-testing-annotation-contextcustomizerfactories}

`@ContextCustomizerFactories` is an annotation that can be applied to a test class to
register `ContextCustomizerFactory` implementations for the particular test class, its
subclasses, and its nested classes. If you wish to register a factory globally, you
should register it via the automatic discovery mechanism described in
[`ContextCustomizerFactory` Configuration](/spring/spring-framework/testing/testcontext-framework/ctx-management/context-customizers).

The following example shows how to register two `ContextCustomizerFactory` implementations:

**Java**

```java
@ContextConfiguration
@ContextCustomizerFactories({CustomContextCustomizerFactory.class, AnotherContextCustomizerFactory.class}) (1)
class CustomContextCustomizerFactoryTests {
	// class body...
}
```

1. Register two `ContextCustomizerFactory` implementations.

**Kotlin**

```kotlin
@ContextConfiguration
@ContextCustomizerFactories([CustomContextCustomizerFactory::class, AnotherContextCustomizerFactory::class]) (1)
class CustomContextCustomizerFactoryTests {
	// class body...
}
```

1. Register two `ContextCustomizerFactory` implementations.

By default, `@ContextCustomizerFactories` provides support for inheriting factories from
superclasses or enclosing classes. See
[`@Nested` test class configuration](/spring/spring-framework/testing/testcontext-framework/support-classes#testcontext-junit-jupiter-nested-test-configuration)
and the [`@ContextCustomizerFactories` javadoc](https://docs.spring.io/spring-framework/docs/7.0.11/javadoc-api/org/springframework/test/context/ContextCustomizerFactories.html)
for an example and further details.
