# 测试作用域依赖 {#testing.test-scope-dependencies}

如果使用`spring-boot-starter-test` ‘Starter’（在```test``scope```内），你将发现下列被提供的库：

- [JUnit](https://junit.org): The de-facto standard for unit testing Java applications.
- [Spring Test](https://docs.spring.io/spring-framework/reference/7.0/testing/integration.html) &amp; Spring Boot Test: Utilities and integration test support for Spring Boot applications.
- [AssertJ](https://assertj.github.io/doc/): A fluent assertion library.
- [Hamcrest](https://github.com/hamcrest/JavaHamcrest): A library of matcher objects (also known as constraints or predicates).
- [Mockito](https://site.mockito.org/): A Java mocking framework.
- [JSONassert](https://github.com/skyscreamer/JSONassert): An assertion library for JSON.
- [JsonPath](https://github.com/jayway/JsonPath): XPath for JSON.
- [Awaitility](https://github.com/awaitility/awaitility): A library for testing asynchronous systems.

We generally find these common libraries to be useful when writing tests.
If these libraries do not suit your needs, you can add additional test dependencies of your own.
