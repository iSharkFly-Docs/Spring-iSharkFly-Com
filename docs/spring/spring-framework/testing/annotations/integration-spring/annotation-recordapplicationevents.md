# `@RecordApplicationEvents` {#spring-testing-annotation-recordapplicationevents}

`@RecordApplicationEvents` is an annotation that can be applied to a test class to
instruct the *Spring TestContext Framework* to record all application events that are
published in the `ApplicationContext` during the execution of a single test.

The recorded events can be accessed via the `ApplicationEvents` API within tests.

See [Application Events](/spring/spring-framework/testing/testcontext-framework/application-events) and the
[`@RecordApplicationEvents`
javadoc](https://docs.spring.io/spring-framework/docs/7.0.11/javadoc-api/org/springframework/test/context/event/RecordApplicationEvents.html) for an example and further details.
