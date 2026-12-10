# RestTestClient {#resttestclient}

`RestTestClient` is an HTTP client designed for testing server applications. It wraps
Spring’s [`RestClient`](/spring/spring-framework/integration/rest-clients#rest-restclient) and uses it to perform requests,
but exposes a testing facade for verifying responses. `RestTestClient` can be used to
perform end-to-end HTTP tests. It can also be used to test Spring MVC
applications without a running server via MockMvc.

## Setup {#resttestclient.setup}

To set up a `RestTestClient` you need to choose a server setup to bind to. This can be one
of several MockMvc setup choices, or a connection to a live server.

### Bind to Controller {#resttestclient.controller-config}

This setup allows you to test specific controller(s) via mock request and response objects,
without a running server.

::: code-group
```java [Java]
RestTestClient client =
		RestTestClient.bindToController(new TestController()).build();
```

```kotlin [Kotlin]
val client = RestTestClient.bindToController(TestController()).build()
```
:::

### Bind to `ApplicationContext` {#resttestclient.context-config}

This setup allows you to load Spring configuration with Spring MVC
infrastructure and controller declarations and use it to handle requests via mock request
and response objects, without a running server.

::: code-group
```java [Java]
import org.junit.jupiter.api.BeforeEach;

import org.springframework.test.context.junit.jupiter.SpringJUnitConfig;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.springframework.web.context.WebApplicationContext;

@SpringJUnitConfig(WebConfig.class) // Specify the configuration to load
public class RestClientContextTests {

	RestTestClient client;

	@BeforeEach
	void setUp(WebApplicationContext context) {  // Inject the configuration
		// Create the `RestTestClient`
		client = RestTestClient.bindToApplicationContext(context).build();
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.BeforeEach
import org.springframework.test.context.junit.jupiter.SpringJUnitConfig
import org.springframework.test.web.servlet.client.RestTestClient
import org.springframework.web.context.WebApplicationContext

@SpringJUnitConfig(WebConfig::class) // Specify the configuration to load
class RestClientContextTests {

	lateinit var client: RestTestClient

	@BeforeEach
	fun setUp(context: WebApplicationContext) {  // Inject the configuration
		// Create the `RestTestClient`
		client = RestTestClient.bindToApplicationContext(context).build()
	}
}
```
:::

### Bind to Router Function {#resttestclient.fn-config}

This setup allows you to test [functional endpoints](/spring/spring-framework/web/webmvc-functional) via
mock request and response objects, without a running server.

::: code-group
```java [Java]
RouterFunction<?> route = ...
client = RestTestClient.bindToRouterFunction(route).build();
```

```kotlin [Kotlin]
val route: RouterFunction<*> = ...
val client = RestTestClient.bindToRouterFunction(route).build()
```
:::

### Bind to Server {#resttestclient.server-config}

This setup connects to a running server to perform full, end-to-end HTTP tests:

::: code-group
```java [Java]
client = RestTestClient.bindToServer().baseUrl("http://localhost:8080").build();
```

```kotlin [Kotlin]
client = RestTestClient.bindToServer().baseUrl("http://localhost:8080").build()
```
:::

### Client Config {#resttestclient.client-config}

In addition to the server setup options described earlier, you can also configure client
options, including base URL, default headers, client filters, and others. These options
are readily available following the initial `bindTo` call, as follows:

::: code-group
```java [Java]
client = RestTestClient.bindToController(new TestController())
		.baseUrl("/test")
		.build();
```

```kotlin [Kotlin]
client = RestTestClient.bindToController(TestController())
		.baseUrl("/test")
		.build()
```
:::

## Writing Tests {#resttestclient.tests}

[`RestClient`](/spring/spring-framework/integration/rest-clients#rest-restclient) and `RestTestClient` have
the same API up to the point of the call to `exchange()`. After that, `RestTestClient`
provides two alternative ways to verify the response:

1. [Built-in Assertions](#resttestclient.workflow) extend the request workflow with a chain of expectations
2. [AssertJ Integration](#resttestclient.assertj) to verify the response via `assertThat()` statements

### Built-in Assertions {#resttestclient.workflow}

To use the built-in assertions, remain in the workflow after the call to `exchange()`, and
use one of the expectation methods. For example:

::: code-group
```java [Java]
client.get().uri("/persons/1")
		.accept(MediaType.APPLICATION_JSON)
		.exchange()
		.expectStatus().isOk()
		.expectHeader().contentType(MediaType.APPLICATION_JSON)
		.expectBody();
```

```kotlin [Kotlin]
client.get().uri("/persons/1")
	.accept(MediaType.APPLICATION_JSON)
	.exchange()
	.expectStatus().isOk()
	.expectHeader().contentType(MediaType.APPLICATION_JSON)
	.expectBody()
```
:::

If you would like for all expectations to be asserted even if one of them fails, you can
use `expectAll(..)` instead of multiple chained `expect*(..)` calls. This feature is
similar to the *soft assertions* support in AssertJ and the `assertAll()` support in
JUnit Jupiter.

::: code-group
```java [Java]
client.get().uri("/persons/1")
		.accept(MediaType.APPLICATION_JSON)
		.exchange()
		.expectAll(
				spec -> spec.expectStatus().isOk(),
				spec -> spec.expectHeader().contentType(MediaType.APPLICATION_JSON)
		);
```

```kotlin [Kotlin]
client.get().uri("/persons/1")
	.accept(MediaType.APPLICATION_JSON)
	.exchange()
	.expectAll(
		{ spec -> spec.expectStatus().isOk() },
		{ spec -> spec.expectHeader().contentType(MediaType.APPLICATION_JSON) }
	)
```
:::

You can then choose to decode the response body through one of the following:

- `expectBody(Class<T>)`: Decode to single object.
- `expectBody()`: Decode to `byte[]` for [JSON Content](#resttestclient.json) or an empty body.

If the built-in assertions are insufficient, you can consume the object instead and
perform any other assertions:

::: code-group
```java [Java]
client.get().uri("/persons/1")
		.exchange()
		.expectStatus().isOk()
		.expectBody(Person.class)
		.consumeWith(result -> {
			// custom assertions (for example, AssertJ)...
		});
```

```kotlin [Kotlin]
client.get().uri("/persons/1")
	.exchange()
	.expectStatus().isOk()
	.expectBody<Person>()
	.consumeWith {
		// custom assertions (for example, AssertJ)...
	}
```
:::

Or you can exit the workflow and obtain a `EntityExchangeResult`:

::: code-group
```java [Java]
EntityExchangeResult<Person> result = client.get().uri("/persons/1")
		.exchange()
		.expectStatus().isOk()
		.expectBody(Person.class)
		.returnResult();

Person person = result.getResponseBody();
HttpHeaders requestHeaders = result.getRequestHeaders();
```

```kotlin [Kotlin]
val result = client.get().uri("/persons/1")
	.exchange()
	.expectStatus().isOk
	.expectBody<Person>()
	.returnResult()

val person: Person? = result.responseBody
val requestHeaders = result.responseHeaders
```
:::

::: tip TIP
When you need to decode to a target type with generics, look for the overloaded methods
that accept [`ParameterizedTypeReference`](https://docs.spring.io/spring-framework/docs/7.0.11/javadoc-api/org/springframework/core/ParameterizedTypeReference.html)
instead of `Class<T>`.
:::

#### No Content {#resttestclient.no-content}

If the response is not expected to have content, you can assert that as follows:

::: code-group
```java [Java]
client.post().uri("/persons")
		.body(person)
		.exchange()
		.expectStatus().isCreated()
		.expectBody().isEmpty();
```

```kotlin [Kotlin]
client.post().uri("/persons")
	.body(person)
	.exchange()
	.expectStatus().isCreated()
	.expectBody().isEmpty()
```
:::

If you want to ignore the response content, the following releases the content without any assertions:

::: code-group
```java [Java]
client.post().uri("/persons")
		.body(person)
		.exchange()
		.expectStatus().isCreated()
		.expectBody(Void.class);
```

```kotlin [Kotlin]
client.get().uri("/persons/123")
	.exchange()
	.expectStatus().isNotFound
	.expectBody<Unit>()
```
:::

::: info NOTE
Consuming the response body (for example, with `expectBody`) is required if your tests are running with
leak detection for pooled buffers. Without that, the tool will report buffers being leaked.
:::

#### JSON Content {#resttestclient.json}

You can use `expectBody()` without a target type to perform assertions on the raw
content rather than through higher level Object(s).

To verify the full JSON content with [JSONAssert](https://jsonassert.skyscreamer.org):

::: code-group
```java [Java]
client.get().uri("/persons/1")
		.exchange()
		.expectStatus().isOk()
		.expectBody()
		.json("{\"name\":\"Jane\"}");
```

```kotlin [Kotlin]
client.get().uri("/persons/1")
	.exchange()
	.expectStatus().isOk()
	.expectBody()
	.json("{\"name\":\"Jane\"}")
```
:::

To verify JSON content with [JSONPath](https://github.com/jayway/JsonPath):

::: code-group
```java [Java]
client.get().uri("/persons")
		.exchange()
		.expectStatus().isOk()
		.expectBody()
		.jsonPath("$[0].name").isEqualTo("Jane")
		.jsonPath("$[1].name").isEqualTo("Jason");
```

```kotlin [Kotlin]
client.get().uri("/persons")
	.exchange()
	.expectStatus().isOk()
	.expectBody()
	.jsonPath("$[0].name").isEqualTo("Jane")
	.jsonPath("$[1].name").isEqualTo("Jason")
```
:::

### AssertJ Integration {#resttestclient.assertj}

`RestTestClientResponse` is the main entry point for the AssertJ integration.
It is an `AssertProvider` that wraps the `ResponseSpec` of an exchange in order to enable
use of `assertThat()` statements. For example:

::: code-group
```java [Java]
RestTestClient.ResponseSpec spec = client.get().uri("/persons").exchange();

RestTestClientResponse response = RestTestClientResponse.from(spec);
assertThat(response).hasStatusOk();
assertThat(response).hasContentTypeCompatibleWith(MediaType.TEXT_PLAIN);
```

```kotlin [Kotlin]
val spec = client.get().uri("/persons").exchange()

val response = RestTestClientResponse.from(spec)
Assertions.assertThat(response).hasStatusOk()
Assertions.assertThat(response).hasContentTypeCompatibleWith(MediaType.TEXT_PLAIN)
```
:::

You can also use the built-in workflow first, and then obtain an `ExchangeResult` to wrap
and continue with AssertJ. For example:

::: code-group
```java [Java]
ExchangeResult result = client.get().uri("/persons").exchange().returnResult();

RestTestClientResponse response = RestTestClientResponse.from(result);
assertThat(response).hasStatusOk();
assertThat(response).hasContentTypeCompatibleWith(MediaType.TEXT_PLAIN);
```

```kotlin [Kotlin]
val result = client.get().uri("/persons").exchange().returnResult()

val response = RestTestClientResponse.from(result)
Assertions.assertThat(response).hasStatusOk()
Assertions.assertThat(response).hasContentTypeCompatibleWith(MediaType.TEXT_PLAIN)
```
:::
