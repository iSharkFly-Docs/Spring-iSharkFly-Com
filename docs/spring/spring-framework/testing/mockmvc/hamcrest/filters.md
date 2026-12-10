# Filter Registrations {#mockmvc-server-filters}

When setting up a `MockMvc` instance, you can register one or more Servlet `Filter`
instances, as the following example shows:

::: code-group
```java [Java]
mockMvc = standaloneSetup(new PersonController()).addFilters(new CharacterEncodingFilter()).build();
```

```kotlin [Kotlin]
mockMvc = standaloneSetup(PersonController()).addFilters<StandaloneMockMvcBuilder>(CharacterEncodingFilter()).build()
```
:::

Registered filters are invoked through the `MockFilterChain` from `spring-test`, and the
last filter delegates to the `DispatcherServlet`.
