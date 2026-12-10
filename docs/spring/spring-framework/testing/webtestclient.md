# WebTestClient {#webtestclient}

`WebTestClient` is an HTTP client designed for testing server applications. It wraps
Spring’s [WebClient](/spring/spring-framework/web/webflux-webclient) and uses it to perform requests
but exposes a testing facade for verifying responses. `WebTestClient` can be used to
perform end-to-end HTTP tests. It can also be used to test Spring MVC and Spring WebFlux
applications without a running server via mock server request and response objects.

## Setup {#webtestclient-setup}

To set up a `WebTestClient` you need to choose a server setup to bind to. This can be one
of several mock server setup choices or a connection to a live server.

### Bind to Controller {#webtestclient-controller-config}

This setup allows you to test specific controller(s) via mock request and response objects,
without a running server.

For WebFlux applications, use the following which loads infrastructure equivalent to the
[WebFlux Java config](/spring/spring-framework/web/webflux/dispatcher-handler#webflux-framework-config), registers the given
controller(s), and creates a [WebHandler chain](/spring/spring-framework/web/webflux/reactive-spring#webflux-web-handler-api)
to handle requests:

::: code-group
```java [Java]
WebTestClient client =
		WebTestClient.bindToController(new TestController()).build();
```

```kotlin [Kotlin]
val client = WebTestClient.bindToController(TestController()).build()
```
:::

For Spring MVC, use the following which delegates to the
[StandaloneMockMvcBuilder](https://docs.spring.io/spring-framework/docs/7.0.11/javadoc-api/org/springframework/test/web/servlet/setup/StandaloneMockMvcBuilder.html)
to load infrastructure equivalent to the [WebMvc Java config](/spring/spring-framework/web/webmvc/mvc-config),
registers the given controller(s), and creates an instance of
[MockMvc](/spring/spring-framework/testing/mockmvc) to handle requests:

::: code-group
```java [Java]
WebTestClient client =
		MockMvcWebTestClient.bindToController(new TestController()).build();
```

```kotlin [Kotlin]
val client = MockMvcWebTestClient.bindToController(TestController()).build()
```
:::

### Bind to `ApplicationContext` {#webtestclient-context-config}

This setup allows you to load Spring configuration with Spring MVC or Spring WebFlux
infrastructure and controller declarations and use it to handle requests via mock request
and response objects, without a running server.

For WebFlux, use the following where the Spring `ApplicationContext` is passed to
[WebHttpHandlerBuilder](<https://docs.spring.io/spring-framework/docs/7.0.11/javadoc-api/org/springframework/web/server/adapter/WebHttpHandlerBuilder.html#applicationContext(org.springframework.context.ApplicationContext)>)
to create the [WebHandler chain](/spring/spring-framework/web/webflux/reactive-spring#webflux-web-handler-api) to handle
requests:

**Java**

```java
@SpringJUnitConfig(WebConfig.class) (1)
class MyTests {

	WebTestClient client;

	@BeforeEach
	void setUp(ApplicationContext context) {  (2)
		client = WebTestClient.bindToApplicationContext(context).build(); (3)
	}
}
```

1. Specify the configuration to load
2. Inject the configuration
3. Create the `WebTestClient`

**Kotlin**

```kotlin
@SpringJUnitConfig(WebConfig::class) (1)
class MyTests {

	lateinit var client: WebTestClient

	@BeforeEach
	fun setUp(context: ApplicationContext) { (2)
		client = WebTestClient.bindToApplicationContext(context).build() (3)
	}
}
```

1. Specify the configuration to load
2. Inject the configuration
3. Create the `WebTestClient`

For Spring MVC, use the following where the Spring `ApplicationContext` is passed to
[MockMvcBuilders.webAppContextSetup](<https://docs.spring.io/spring-framework/docs/7.0.11/javadoc-api/org/springframework/test/web/servlet/setup/MockMvcBuilders.html#webAppContextSetup(org.springframework.web.context.WebApplicationContext)>)
to create a [MockMvc](/spring/spring-framework/testing/mockmvc) instance to handle
requests:

**Java**

```java
@ExtendWith(SpringExtension.class)
@WebAppConfiguration("classpath:META-INF/web-resources") (1)
@ContextHierarchy({
	@ContextConfiguration(classes = RootConfig.class),
	@ContextConfiguration(classes = WebConfig.class)
})
class MyTests {

	@Autowired
	WebApplicationContext wac; (2)

	WebTestClient client;

	@BeforeEach
	void setUp() {
		client = MockMvcWebTestClient.bindToApplicationContext(this.wac).build(); (3)
	}
}
```

1. Specify the configuration to load
2. Inject the configuration
3. Create the `WebTestClient`

**Kotlin**

```kotlin
@ExtendWith(SpringExtension::class)
@WebAppConfiguration("classpath:META-INF/web-resources") (1)
@ContextHierarchy(
	ContextConfiguration(classes = [RootConfig::class]),
	ContextConfiguration(classes = [WebConfig::class])
)
class MyTests {

	@Autowired
	lateinit var wac: WebApplicationContext (2)

	lateinit var client: WebTestClient

	@BeforeEach
	fun setUp() { (2)
		client = MockMvcWebTestClient.bindToApplicationContext(wac).build() (3)
	}
}
```

1. Specify the configuration to load
2. Inject the configuration
3. Create the `WebTestClient`

### Bind to Router Function {#webtestclient-fn-config}

This setup allows you to test [functional endpoints](/spring/spring-framework/web/webflux-functional) via
mock request and response objects, without a running server.

For WebFlux, use the following which delegates to `RouterFunctions.toWebHandler` to
create a server setup to handle requests:

::: code-group
```java [Java]
RouterFunction<?> route = ...
client = WebTestClient.bindToRouterFunction(route).build();
```

```kotlin [Kotlin]
val route: RouterFunction<*> = ...
val client = WebTestClient.bindToRouterFunction(route).build()
```
:::

For Spring MVC there are currently no options to test
[WebMvc functional endpoints](/spring/spring-framework/web/webmvc-functional).

### Bind to Server {#webtestclient-server-config}

This setup connects to a running server to perform full, end-to-end HTTP tests:

::: code-group
```java [Java]
client = WebTestClient.bindToServer().baseUrl("http://localhost:8080").build();
```

```kotlin [Kotlin]
client = WebTestClient.bindToServer().baseUrl("http://localhost:8080").build()
```
:::

### Client Config {#webtestclient-client-config}

In addition to the server setup options described earlier, you can also configure client
options, including base URL, default headers, client filters, and others. These options
are readily available following `bindToServer()`. For all other configuration options,
you need to use `configureClient()` to transition from server to client configuration, as
follows:

::: code-group
```java [Java]
client = WebTestClient.bindToController(new TestController())
		.configureClient()
		.baseUrl("/test")
		.apiVersionInserter(ApiVersionInserter.fromHeader("API-Version").build())
		.build();
```

```kotlin [Kotlin]
client = WebTestClient.bindToController(TestController())
		.configureClient()
		.baseUrl("/test")
		.apiVersionInserter(ApiVersionInserter.fromHeader("API-Version").build())
		.build()
```
:::

## Writing Tests {#webtestclient-tests}

[WebClient](/spring/spring-framework/web/webflux-webclient) and `WebTestClient` have
the same API up to the point of the call to `exchange()`. After that, `WebTestClient`
provides two alternative ways to verify the response:

1. [Built-in Assertions](#webtestclient-workflow) extend the request workflow with a chain of expectations
2. [AssertJ Integration](#webtestclient-assertj) to verify the response via `assertThat()` statements

::: tip TIP
See the [WebClient](/spring/spring-framework/web/webflux-webclient/client-body) documentation for
examples on how to prepare a request with any content including form data,
multipart data, and more.
:::

### Built-in Assertions {#webtestclient-workflow}

To assert the response status and headers, use the following:

::: code-group
```java [Java]
client.get().uri("/persons/1")
	.accept(MediaType.APPLICATION_JSON)
	.exchange()
	.expectStatus().isOk()
	.expectHeader().contentType(MediaType.APPLICATION_JSON);
```

```kotlin [Kotlin]
client.get().uri("/persons/1")
	.accept(MediaType.APPLICATION_JSON)
	.exchange()
	.expectStatus().isOk()
	.expectHeader().contentType(MediaType.APPLICATION_JSON)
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
- `expectBodyList(Class<T>)`: Decode and collect objects to `List<T>`.
- `expectBody()`: Decode to `byte[]` for [JSON Content](#webtestclient-json) or an empty body.

And perform assertions on the resulting higher level Object(s):

::: code-group
```java [Java]
client.get().uri("/persons")
		.exchange()
		.expectStatus().isOk()
		.expectBodyList(Person.class).hasSize(3).contains(person);
```

```kotlin [Kotlin]
import org.springframework.test.web.reactive.server.expectBodyList

client.get().uri("/persons")
		.exchange()
		.expectStatus().isOk()
		.expectBodyList<Person>().hasSize(3).contains(person)
```
:::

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
import org.springframework.test.web.reactive.server.expectBody

client.get().uri("/persons/1")
		.exchange()
		.expectStatus().isOk()
		.expectBody<Person>()
		.consumeWith {
			// custom assertions (for example, AssertJ)...
		}
```
:::

Or you can exit the workflow and obtain an `EntityExchangeResult`:

::: code-group
```java [Java]
EntityExchangeResult<Person> result = client.get().uri("/persons/1")
		.exchange()
		.expectStatus().isOk()
		.expectBody(Person.class)
		.returnResult();
```

```kotlin [Kotlin]
import org.springframework.test.web.reactive.server.expectBody

val result = client.get().uri("/persons/1")
		.exchange()
		.expectStatus().isOk
		.expectBody<Person>()
		.returnResult()
```
:::

::: tip TIP
When you need to decode to a target type with generics, look for the overloaded methods
that accept
[`ParameterizedTypeReference`](https://docs.spring.io/spring-framework/docs/7.0.11/javadoc-api/org/springframework/core/ParameterizedTypeReference.html)
instead of `Class<T>`.
:::

#### No Content {#webtestclient-no-content}

If the response is not expected to have content, you can assert that as follows:

::: code-group
```java [Java]
client.post().uri("/persons")
		.body(personMono, Person.class)
		.exchange()
		.expectStatus().isCreated()
		.expectBody().isEmpty();
```

```kotlin [Kotlin]
client.post().uri("/persons")
		.bodyValue(person)
		.exchange()
		.expectStatus().isCreated()
		.expectBody().isEmpty()
```
:::

If you want to ignore the response content, the following releases the content without
any assertions:

::: code-group
```java [Java]
client.get().uri("/persons/123")
		.exchange()
		.expectStatus().isNotFound()
		.expectBody(Void.class);
```

```kotlin [Kotlin]
client.get().uri("/persons/123")
		.exchange()
		.expectStatus().isNotFound
		.expectBody<Unit>()
```
:::

#### JSON Content {#webtestclient-json}

You can use `expectBody()` without a target type to perform assertions on the raw
content rather than through higher level Object(s).

To verify the full JSON content with [JSONAssert](https://jsonassert.skyscreamer.org):

::: code-group
```java [Java]
client.get().uri("/persons/1")
		.exchange()
		.expectStatus().isOk()
		.expectBody()
		.json("{\"name\":\"Jane\"}")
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

#### Streaming Responses {#webtestclient-stream}

To test potentially infinite streams such as `"text/event-stream"` or
`"application/x-ndjson"`, start by verifying the response status and headers, and then
obtain a `FluxExchangeResult`:

::: code-group
```java [Java]
FluxExchangeResult<MyEvent> result = client.get().uri("/events")
		.accept(TEXT_EVENT_STREAM)
		.exchange()
		.expectStatus().isOk()
		.returnResult(MyEvent.class);
```

```kotlin [Kotlin]
import org.springframework.test.web.reactive.server.returnResult

val result = client.get().uri("/events")
		.accept(TEXT_EVENT_STREAM)
		.exchange()
		.expectStatus().isOk()
		.returnResult<MyEvent>()
```
:::

Now you’re ready to consume the response stream with `StepVerifier` from `reactor-test`:

::: code-group
```java [Java]
Flux<Event> eventFlux = result.getResponseBody();

StepVerifier.create(eventFlux)
		.expectNext(person)
		.expectNextCount(4)
		.consumeNextWith(p -> ...)
		.thenCancel()
		.verify();
```

```kotlin [Kotlin]
val eventFlux = result.getResponseBody()

StepVerifier.create(eventFlux)
		.expectNext(person)
		.expectNextCount(4)
		.consumeNextWith { p -> ... }
		.thenCancel()
		.verify()
```
:::

### AssertJ Integration {#webtestclient-assertj}

`WebTestClientResponse` is the main entry point for the AssertJ integration.
It is an `AssertProvider` that wraps the `ResponseSpec` of an exchange in order to enable
use of `assertThat()` statements. For example:

::: code-group
```java [Java]
ResponseSpec spec = client.get().uri("/persons").exchange();

WebTestClientResponse response = WebTestClientResponse.from(spec);
assertThat(response).hasStatusOk();
assertThat(response).hasContentTypeCompatibleWith(MediaType.TEXT_PLAIN);
// ...
```

```kotlin [Kotlin]
val spec = client.get().uri("/persons").exchange()

val response = WebTestClientResponse.from(spec)
assertThat(response).hasStatusOk()
assertThat(response).hasContentTypeCompatibleWith(MediaType.TEXT_PLAIN)
// ...
```
:::

You can also use the built-in workflow first, and then obtain an `ExchangeResult` to wrap
and continue with AssertJ. For example:

::: code-group
```java [Java]
ExchangeResult result = client.get().uri("/persons").exchange()
		. // ...
		.returnResult();

WebTestClientResponse response = WebTestClientResponse.from(result);
assertThat(response).hasStatusOk();
assertThat(response).hasContentTypeCompatibleWith(MediaType.TEXT_PLAIN);
// ...
```

```kotlin [Kotlin]
val result = client.get().uri("/persons").exchange()
		. // ...
		.returnResult()

val response = WebTestClientResponse.from(spec)
assertThat(response).hasStatusOk()
assertThat(response).hasContentTypeCompatibleWith(MediaType.TEXT_PLAIN)
// ...
```
:::

### MockMvc Assertions {#webtestclient-mockmvc}

`WebTestClient` is an HTTP client and as such it can only verify what is in the client
response including status, headers, and body.

When testing a Spring MVC application with a MockMvc server setup, you have the extra
choice to perform further assertions on the server response. To do that start by
obtaining an `ExchangeResult` after asserting the body:

::: code-group
```java [Java]
// For a response with a body
EntityExchangeResult<Person> result = client.get().uri("/persons/1")
		.exchange()
		.expectStatus().isOk()
		.expectBody(Person.class)
		.returnResult();

// For a response without a body
EntityExchangeResult<Void> result = client.get().uri("/path")
		.exchange()
		.expectBody().isEmpty();
```

```kotlin [Kotlin]
// For a response with a body
val result = client.get().uri("/persons/1")
		.exchange()
		.expectStatus().isOk()
		.expectBody<Person>()
		.returnResult()

// For a response without a body
val result = client.get().uri("/path")
		.exchange()
		.expectBody().isEmpty()
```
:::

Then switch to MockMvc server response assertions:

::: code-group
```java [Java]
MockMvcWebTestClient.resultActionsFor(result)
		.andExpect(model().attribute("integer", 3))
		.andExpect(model().attribute("string", "a string value"));
```

```kotlin [Kotlin]
MockMvcWebTestClient.resultActionsFor(result)
		.andExpect(model().attribute("integer", 3))
		.andExpect(model().attribute("string", "a string value"));
```
:::
