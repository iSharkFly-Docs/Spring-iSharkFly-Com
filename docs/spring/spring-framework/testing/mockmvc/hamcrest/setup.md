# Configuring MockMvc {#mockmvc-setup}

MockMvc can be setup in one of two ways. One is to point directly to the controllers you
want to test and programmatically configure Spring MVC infrastructure. The second is to
point to Spring configuration with Spring MVC and controller infrastructure in it.

::: tip TIP
For a comparison of those two modes, check [Setup Options](/spring/spring-framework/testing/mockmvc/setup-options).
:::

To set up MockMvc for testing a specific controller, use the following:

::: code-group
```java [Java]
class MyWebTests {

	MockMvc mockMvc;

	@BeforeEach
	void setup() {
		this.mockMvc = MockMvcBuilders.standaloneSetup(new AccountController()).build();
	}

	// ...

}
```

```kotlin [Kotlin]
class MyWebTests {

	lateinit var mockMvc : MockMvc

	@BeforeEach
	fun setup() {
		mockMvc = MockMvcBuilders.standaloneSetup(AccountController()).build()
	}

	// ...

}
```
:::

Or you can also use this setup when testing through the
[WebTestClient](/spring/spring-framework/testing/webtestclient#webtestclient-controller-config) which delegates to the same builder
as shown above.

To set up MockMvc through Spring configuration, use the following:

::: code-group
```java [Java]
@SpringJUnitWebConfig(locations = "my-servlet-context.xml")
class MyWebTests {

	MockMvc mockMvc;

	@BeforeEach
	void setup(WebApplicationContext wac) {
		this.mockMvc = MockMvcBuilders.webAppContextSetup(wac).build();
	}

	// ...

}
```

```kotlin [Kotlin]
@SpringJUnitWebConfig(locations = ["my-servlet-context.xml"])
class MyWebTests {

	lateinit var mockMvc: MockMvc

	@BeforeEach
	fun setup(wac: WebApplicationContext) {
		mockMvc = MockMvcBuilders.webAppContextSetup(wac).build()
	}

	// ...

}
```
:::

Or you can also use this setup when testing through the
[WebTestClient](/spring/spring-framework/testing/webtestclient#webtestclient-context-config)
which delegates to the same builder as shown above.
