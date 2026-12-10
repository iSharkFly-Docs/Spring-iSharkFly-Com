# Context Management {#testcontext-ctx-management}

Each `TestContext` provides context management and caching support for the test instance
for which it is responsible. Test instances do not automatically receive access to the
configured `ApplicationContext`. However, if a test class implements the
`ApplicationContextAware` interface, a reference to the `ApplicationContext` is supplied
to the test instance. Note that `AbstractJUnit4SpringContextTests` and
`AbstractTestNGSpringContextTests` implement `ApplicationContextAware` and, therefore,
provide access to the `ApplicationContext` automatically.

::: tip @Autowired ApplicationContext
As an alternative to implementing the `ApplicationContextAware` interface, you can inject
the application context for your test class through the `@Autowired` annotation on either
a field or setter method, as the following example shows:

**Java**

```java
@SpringJUnitConfig
class MyTest {

	@Autowired (1)
	ApplicationContext applicationContext;

	// class body...
}
```

1. Injecting the `ApplicationContext`.

**Kotlin**

```kotlin
@SpringJUnitConfig
class MyTest {

	@Autowired (1)
	lateinit var applicationContext: ApplicationContext

	// class body...
}
```

1. Injecting the `ApplicationContext`.

Similarly, if your test is configured to load a `WebApplicationContext`, you can inject
the web application context into your test, as follows:

**Java**

```java
@SpringJUnitWebConfig (1)
class MyWebAppTest {

	@Autowired (2)
	WebApplicationContext wac;

	// class body...
}
```

1. Configuring the `WebApplicationContext`.
2. Injecting the `WebApplicationContext`.

**Kotlin**

```kotlin
@SpringJUnitWebConfig (1)
class MyWebAppTest {

	@Autowired (2)
	lateinit var wac: WebApplicationContext
	// class body...
}
```

1. Configuring the `WebApplicationContext`.
2. Injecting the `WebApplicationContext`.

Dependency injection by using `@Autowired` is provided by the
`DependencyInjectionTestExecutionListener`, which is configured by default
(see [Dependency Injection of Test Fixtures](/spring/spring-framework/testing/testcontext-framework/fixture-di)).
:::

Test classes that use the TestContext framework do not need to extend any particular
class or implement a specific interface to configure their application context. Instead,
configuration is achieved by declaring the `@ContextConfiguration` annotation at the
class level. If your test class does not explicitly declare component classes or resource
locations, the configured `ContextLoader` determines how to load a context from *default*
configuration classes or a *default* location. In addition to component classes and
context resource locations, an application context can also be configured through
[context customizers](/spring/spring-framework/testing/testcontext-framework/ctx-management/context-customizers)
or [context initializers](/spring/spring-framework/testing/testcontext-framework/ctx-management/initializers).

The following sections explain how to use `@ContextConfiguration` and related annotations
to configure a test `ApplicationContext` by using component classes (typically
`@Configuration` classes), XML configuration files, Groovy scripts, context customizers,
or context initializers. Alternatively, you can implement and configure your own custom
`SmartContextLoader` for advanced use cases.

- [Context Configuration with Component Classes](/spring/spring-framework/testing/testcontext-framework/ctx-management/javaconfig)
- [Context Configuration with XML Resources](/spring/spring-framework/testing/testcontext-framework/ctx-management/xml)
- [Context Configuration with Groovy Scripts](/spring/spring-framework/testing/testcontext-framework/ctx-management/groovy)
- [Default Context Configuration](/spring/spring-framework/testing/testcontext-framework/ctx-management/default-config)
- [Mixing Component Classes](/spring/spring-framework/testing/testcontext-framework/ctx-management/mixed-config)
- [Context Configuration with Context Customizers](/spring/spring-framework/testing/testcontext-framework/ctx-management/context-customizers)
- [Context Configuration with Context Initializers](/spring/spring-framework/testing/testcontext-framework/ctx-management/initializers)
- [Context Configuration Inheritance](/spring/spring-framework/testing/testcontext-framework/ctx-management/inheritance)
- [Context Configuration with Environment Profiles](/spring/spring-framework/testing/testcontext-framework/ctx-management/env-profiles)
- [Context Configuration with Test Property Sources](/spring/spring-framework/testing/testcontext-framework/ctx-management/property-sources)
- [Context Configuration with Dynamic Property Sources](/spring/spring-framework/testing/testcontext-framework/ctx-management/dynamic-property-sources)
- [Loading a `WebApplicationContext`](/spring/spring-framework/testing/testcontext-framework/ctx-management/web)
- [Context Caching](/spring/spring-framework/testing/testcontext-framework/ctx-management/caching)
- [Context Failure Threshold](/spring/spring-framework/testing/testcontext-framework/ctx-management/failure-threshold)
- [Context Hierarchies](/spring/spring-framework/testing/testcontext-framework/ctx-management/hierarchies)
