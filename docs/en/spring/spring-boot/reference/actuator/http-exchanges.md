# 记录 HTTP 交换 {#actuator.http-exchanges}

你可以通过在应用程序配置中提供一个 [`HttpExchangeRepository`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/web/exchanges/HttpExchangeRepository.html) 类型的 Bean 来启用 HTTP 交换记录。
为方便起见，Spring Boot 提供了 [`InMemoryHttpExchangeRepository`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/web/exchanges/InMemoryHttpExchangeRepository.html)，默认存储最近 100 个请求-响应交换。
与追踪解决方案相比，[`InMemoryHttpExchangeRepository`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/web/exchanges/InMemoryHttpExchangeRepository.html) 功能有限，我们建议仅在开发环境中使用它。
对于生产环境，我们建议使用生产就绪的追踪或可观测性解决方案，例如 Zipkin 或 OpenTelemetry。
或者，你可以创建自己的 [`HttpExchangeRepository`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/web/exchanges/HttpExchangeRepository.html)。

你可以使用 `httpexchanges` 端点获取存储在 [`HttpExchangeRepository`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/web/exchanges/HttpExchangeRepository.html) 中的请求-响应交换信息。

## 自定义 HTTP 交换记录 {#actuator.http-exchanges.custom}

要自定义每个记录的交换中包含的项目，请使用 `management.httpexchanges.recording.include` 配置属性。

要完全禁用记录，请将 `management.httpexchanges.recording.enabled` 设置为 `false`。
