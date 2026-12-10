# SecurityMockMvcRequestBuilders

Spring MVC Test also provides a `RequestBuilder` interface that can be used to create the `MockHttpServletRequest` used in your test.
Spring Security provides a few `RequestBuilder` implementations that can be used to make testing easier.
In order to use Spring Security’s `RequestBuilder` implementations ensure the following static import is used:

::: code-group
```java [Java]
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestBuilders.*;
```

```kotlin [Kotlin]
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestBuilders.*
```
:::
