# 响应式 Web 应用程序 {#web.reactive}

Spring Boot 通过为 Spring WebFlux 提供自动配置来简化响应式 Web 应用程序的开发。

## “Spring WebFlux 框架” {#web.reactive.webflux}

Spring WebFlux 是 Spring Framework 5.0 中引入的新响应式 Web 框架。
与 Spring MVC 不同，它不需要 servlet API，是完全异步和非阻塞的，并通过 [Reactor 项目](https://projectreactor.io/)实现 [Reactive Streams](https://www.reactive-streams.org/) 规范。

Spring WebFlux 有两种风格：函数式和基于注解。
基于注解的风格与 Spring MVC 模型非常接近，如以下示例所示：

::: code-group
```java [Java]
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/users")
public class MyRestController {

	private final UserRepository userRepository;

	private final CustomerRepository customerRepository;

	public MyRestController(UserRepository userRepository, CustomerRepository customerRepository) {
		this.userRepository = userRepository;
		this.customerRepository = customerRepository;
	}

	@GetMapping("/{userId}")
	public Mono<User> getUser(@PathVariable Long userId) {
		return this.userRepository.findById(userId);
	}

	@GetMapping("/{userId}/customers")
	public Flux<Customer> getUserCustomers(@PathVariable Long userId) {
		return this.userRepository.findById(userId).flatMapMany(this.customerRepository::findByUser);
	}

	@DeleteMapping("/{userId}")
	public Mono<Void> deleteUser(@PathVariable Long userId) {
		return this.userRepository.deleteById(userId);
	}

}
```

```kotlin [Kotlin]
import org.springframework.web.bind.annotation.DeleteMapping
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PathVariable
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import reactor.core.publisher.Flux
import reactor.core.publisher.Mono

@RestController
@RequestMapping("/users")
class MyRestController(private val userRepository: UserRepository, private val customerRepository: CustomerRepository) {

	@GetMapping("/{userId}")
	fun getUser(@PathVariable userId: Long): Mono<User> {
		return userRepository.findById(userId)
	}

	@GetMapping("/{userId}/customers")
	fun getUserCustomers(@PathVariable userId: Long): Flux<Customer> {
		return userRepository.findById(userId).flatMapMany { user: User ->
			customerRepository.findByUser(user)
		}
	}

	@DeleteMapping("/{userId}")
	fun deleteUser(@PathVariable userId: Long): Mono<Void> {
		return userRepository.deleteById(userId)
	}

}
```
:::

WebFlux 是 Spring Framework 的一部分，详细信息请参阅其[参考文档](https://docs.spring.io/spring-framework/reference/7.0/web/webflux.html)。

“WebFlux.fn” 是函数式变体，将路由配置与请求的实际处理分离，如以下示例所示：

::: code-group
```java [Java]
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.MediaType;
import org.springframework.web.reactive.function.server.RequestPredicate;
import org.springframework.web.reactive.function.server.RouterFunction;
import org.springframework.web.reactive.function.server.ServerResponse;

import static org.springframework.web.reactive.function.server.RequestPredicates.accept;
import static org.springframework.web.reactive.function.server.RouterFunctions.route;

@Configuration(proxyBeanMethods = false)
public class MyRoutingConfiguration {

	private static final RequestPredicate ACCEPT_JSON = accept(MediaType.APPLICATION_JSON);

	@Bean
	public RouterFunction<ServerResponse> monoRouterFunction(MyUserHandler userHandler) {
		return route()
				.GET("/{user}", ACCEPT_JSON, userHandler::getUser)
				.GET("/{user}/customers", ACCEPT_JSON, userHandler::getUserCustomers)
				.DELETE("/{user}", ACCEPT_JSON, userHandler::deleteUser)
				.build();
	}

}
```

```kotlin [Kotlin]
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.http.MediaType
import org.springframework.web.reactive.function.server.RequestPredicates.DELETE
import org.springframework.web.reactive.function.server.RequestPredicates.GET
import org.springframework.web.reactive.function.server.RequestPredicates.accept
import org.springframework.web.reactive.function.server.RouterFunction
import org.springframework.web.reactive.function.server.RouterFunctions
import org.springframework.web.reactive.function.server.ServerResponse

@Configuration(proxyBeanMethods = false)
class MyRoutingConfiguration {

	@Bean
	fun monoRouterFunction(userHandler: MyUserHandler): RouterFunction<ServerResponse> {
		return RouterFunctions.route(
			GET("/{user}").and(ACCEPT_JSON), userHandler::getUser).andRoute(
			GET("/{user}/customers").and(ACCEPT_JSON), userHandler::getUserCustomers).andRoute(
			DELETE("/{user}").and(ACCEPT_JSON), userHandler::deleteUser)
	}

	companion object {
		private val ACCEPT_JSON = accept(MediaType.APPLICATION_JSON)
	}

}
```
:::

::: code-group
```java [Java]
import reactor.core.publisher.Mono;

import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.server.ServerRequest;
import org.springframework.web.reactive.function.server.ServerResponse;

@Component
public class MyUserHandler {

	public Mono<ServerResponse> getUser(ServerRequest request) {
		/**/ return ServerResponse.ok().build();
	}

	public Mono<ServerResponse> getUserCustomers(ServerRequest request) {
		/**/ return ServerResponse.ok().build();
	}

	public Mono<ServerResponse> deleteUser(ServerRequest request) {
		/**/ return ServerResponse.ok().build();
	}

}
```

```kotlin [Kotlin]
import org.springframework.stereotype.Component
import org.springframework.web.reactive.function.server.ServerRequest
import org.springframework.web.reactive.function.server.ServerResponse
import reactor.core.publisher.Mono

@Suppress("UNUSED_PARAMETER")
@Component
class MyUserHandler {

	fun getUser(request: ServerRequest?): Mono<ServerResponse> {
		/**/ return ServerResponse.ok().build()
	}

	fun getUserCustomers(request: ServerRequest?): Mono<ServerResponse> {
		/**/ return ServerResponse.ok().build()
	}

	fun deleteUser(request: ServerRequest?): Mono<ServerResponse> {
		/**/ return ServerResponse.ok().build()
	}

}
```
:::

“WebFlux.fn” 是 Spring Framework 的一部分，详细信息请参阅其[参考文档](https://docs.spring.io/spring-framework/reference/7.0/web/webflux-functional.html)。

::: tip 提示
你可以定义任意多个 [`RouterFunction`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/server/RouterFunction.html) bean 来模块化路由器的定义。
如果需要应用优先级，可以对 Beans 进行排序。
:::

要开始使用，请将 `spring-boot-starter-webflux` 模块添加到你的应用程序中。

::: info 注意
在应用程序中同时添加 `spring-boot-starter-web` 和 `spring-boot-starter-webflux` 模块会导致 Spring Boot 自动配置 Spring MVC，而不是 WebFlux。
选择这种行为是因为许多 Spring 开发人员将 `spring-boot-starter-webflux` 添加到他们的 Spring MVC 应用程序中以使用响应式 [`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html)。
你仍然可以通过将应用程序类型设置为 `SpringApplication.setWebApplicationType(WebApplicationType.REACTIVE)` 来强制执行你的选择。
:::

### Spring WebFlux 自动配置 {#web.reactive.webflux.auto-configuration}

Spring Boot 为 Spring WebFlux 提供了自动配置，适用于大多数应用程序。

自动配置在 Spring 的默认设置之上添加了以下功能：

- 配置 [`HttpMessageReader`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/codec/HttpMessageReader.html) 和 [`HttpMessageWriter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/codec/HttpMessageWriter.html) 实例的编解码器（[本文档后面](/spring/spring-boot/reference/web/reactive#web.reactive.webflux.httpcodecs)会详细描述）。
- 支持提供静态资源，包括对 WebJars 的支持（[本文档后面](/spring/spring-boot/reference/web/servlet#web.servlet.spring-mvc.static-content)会详细描述）。

如果你想保留 Spring Boot WebFlux 功能并添加额外的 [WebFlux 配置](https://docs.spring.io/spring-framework/reference/7.0/web/webflux/config.html)，可以添加自己的类型为 [`WebFluxConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/config/WebFluxConfigurer.html) 的 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类，但**不要**添加 [`@EnableWebFlux`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/config/EnableWebFlux.html)。

如果你想对自动配置的 [`HttpHandler`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/server/reactive/HttpHandler.html) 进行额外的自定义，可以定义类型为 [`WebHttpHandlerBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/autoconfigure/WebHttpHandlerBuilderCustomizer.html) 的 beans，并使用它们来修改 [`WebHttpHandlerBuilder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/server/adapter/WebHttpHandlerBuilder.html)。

如果你想完全控制 Spring WebFlux，可以添加自己带有 [`@EnableWebFlux`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/config/EnableWebFlux.html) 注解的 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)。

### Spring WebFlux 转换服务 {#web.reactive.webflux.conversion-service}

如果你想自定义 Spring WebFlux 使用的 [`ConversionService`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/convert/ConversionService.html)，可以提供一个带有 `addFormatters` 方法的 [`WebFluxConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/config/WebFluxConfigurer.html) bean。

也可以使用 `spring.webflux.format.*` 配置属性来自定义转换。
如果未配置，将使用以下默认值：

| Property | `DateTimeFormatter` | Formats |
| --- | --- | --- |
| `spring.webflux.format.date` | `ofLocalizedDate(FormatStyle.SHORT)` | `java.util.Date` and [`LocalDate`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/time/LocalDate.html) |
| `spring.webflux.format.time` | `ofLocalizedTime(FormatStyle.SHORT)` | java.time’s [`LocalTime`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/time/LocalTime.html) and [`OffsetTime`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/time/OffsetTime.html) |
| `spring.webflux.format.date-time` | `ofLocalizedDateTime(FormatStyle.SHORT)` | java.time’s [`LocalDateTime`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/time/LocalDateTime.html), [`OffsetDateTime`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/time/OffsetDateTime.html), and [`ZonedDateTime`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/time/ZonedDateTime.html) |

### 使用 HttpMessageReaders 和 HttpMessageWriters 的 HTTP 编解码器 {#web.reactive.webflux.httpcodecs}

Spring WebFlux 使用 [`HttpMessageReader`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/codec/HttpMessageReader.html) 和 [`HttpMessageWriter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/codec/HttpMessageWriter.html) 接口来转换 HTTP 请求和响应。
它们通过 [`CodecConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/codec/CodecConfigurer.html) 进行配置，通过查看 classpath 中可用的库来提供合理的默认值。

Spring Boot 为编解码器提供专用的配置属性 `spring.http.codecs.*`。
它还通过使用 [`CodecCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/codec/CodecCustomizer.html) 实例应用进一步的自定义。
例如，`spring.jackson.*` 配置键应用于 Jackson 编解码器。

如果你需要添加或自定义编解码器，可以创建自定义的 [`CodecCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/codec/CodecCustomizer.html) 组件，如以下示例所示：

::: code-group
```java [Java]
import org.springframework.boot.http.codec.CodecCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.codec.ServerSentEventHttpMessageReader;

@Configuration(proxyBeanMethods = false)
public class MyCodecsConfiguration {

	@Bean
	public CodecCustomizer myCodecCustomizer() {
		return (configurer) -> {
			configurer.registerDefaults(false);
			configurer.customCodecs().register(new ServerSentEventHttpMessageReader());
			// ...
		};
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.http.codec.CodecCustomizer
import org.springframework.context.annotation.Bean
import org.springframework.http.codec.CodecConfigurer
import org.springframework.http.codec.ServerSentEventHttpMessageReader

class MyCodecsConfiguration {

	@Bean
	fun myCodecCustomizer(): CodecCustomizer {
		return CodecCustomizer { configurer: CodecConfigurer ->
			configurer.registerDefaults(false)
			configurer.customCodecs().register(ServerSentEventHttpMessageReader())
		}
	}

}
```
:::

你也可以利用 [Boot 的自定义 JSON 序列化器和反序列化器](/spring/spring-boot/reference/features/json#features.json.jackson.custom-serializers-and-deserializers)。

### 静态内容 {#web.reactive.webflux.static-content}

默认情况下，Spring Boot 从 classpath 中名为 `/static`（或 `/public` 或 `/resources` 或 `/META-INF/resources`）的目录提供静态内容。
它使用 Spring WebFlux 的 [`ResourceWebHandler`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/resource/ResourceWebHandler.html)，因此你可以通过添加自己的 [`WebFluxConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/config/WebFluxConfigurer.html) 并重写 `addResourceHandlers` 方法来修改该行为。

默认情况下，资源映射在 `/**` 上，但你可以通过设置 `spring.webflux.static-path-pattern` 属性来调整。
例如，将所有资源重新定位到 `/resources/**` 可以通过以下方式实现：

::: code-group
```properties [Properties]
spring.webflux.static-path-pattern=/resources/**
```

```yaml [YAML]
spring:
  webflux:
    static-path-pattern: "/resources/**"
```
:::

你也可以使用 `spring.web.resources.static-locations` 自定义静态资源位置。
这样做会用目录位置列表替换默认值。
如果这样做，默认的欢迎页面检测会切换到你的自定义位置。
因此，如果在启动时你的任何位置中有 `index.html`，它将是应用程序的主页。

除了前面列出的”标准”静态资源位置外，[Webjars 内容](https://www.webjars.org/)是一个特例。
默认情况下，路径在 `/webjars/**` 中的任何资源都从 jar 文件提供，前提是它们以 Webjars 格式打包。
可以使用 `spring.webflux.webjars-path-pattern` 属性自定义路径。

::: tip 提示
Spring WebFlux 应用程序不严格依赖 servlet API，因此它们不能部署为 war 文件，也不使用 `src/main/webapp` 目录。
:::

### 欢迎页面 {#web.reactive.webflux.welcome-page}

Spring Boot 支持静态和模板化的欢迎页面。
它首先在配置的静态内容位置中查找 `index.html` 文件。
如果找不到，则查找 `index` 模板。
如果找到其中任何一个，它将自动用作应用程序的欢迎页面。

这只作为应用程序定义的实际索引路由的后备。
顺序由 [`HandlerMapping`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/HandlerMapping.html) beans 的顺序定义，默认如下：

|   |   |
| --- | --- |
| `org.springframework.web.reactive.function.server.support.RouterFunctionMapping` | 使用 [`RouterFunction`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/server/RouterFunction.html) beans 声明的端点 |
| `org.springframework.web.reactive.result.method.annotation.RequestMappingHandlerMapping` | 在 [`@Controller`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Controller.html) beans 中声明的端点 |
| 用于欢迎页面的 `RouterFunctionMapping` | 欢迎页面支持 |

### 模板引擎 {#web.reactive.webflux.template-engines}

除了 REST Web 服务之外，你还可以使用 Spring WebFlux 提供动态 HTML 内容。
Spring WebFlux 支持多种模板技术，包括 Thymeleaf、FreeMarker 和 Mustache。

Spring Boot 包含对以下模板引擎的自动配置支持：

- [FreeMarker](https://freemarker.apache.org/docs/)
- [Thymeleaf](https://www.thymeleaf.org)
- [Mustache](https://mustache.github.io/)

::: info 注意
并非所有 FreeMarker 功能都受 WebFlux 支持。
有关更多详细信息，请查看每个属性的描述。
:::

当你使用这些模板引擎之一的默认配置时，你的模板会自动从 `src/main/resources/templates` 中获取。

### 错误处理 {#web.reactive.webflux.error-handling}

Spring Boot 提供了一个 [`WebExceptionHandler`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/server/WebExceptionHandler.html)，以合理的方式处理所有错误。
它在处理顺序中的位置紧接在 WebFlux 提供的处理器之前，这些处理器被认为是最后的。
对于机器客户端，它会生成一个 JSON 响应，其中包含错误详细信息、HTTP 状态和异常消息。
对于浏览器客户端，有一个”whitelabel”错误处理器，以 HTML 格式呈现相同的数据。
你也可以提供自己的 HTML 模板来显示错误（请参阅[下一节](/spring/spring-boot/reference/web/reactive#web.reactive.webflux.error-handling.error-pages)）。

在直接自定义 Spring Boot 中的错误处理之前，你可以利用 Spring WebFlux 中的 [RFC 9457 Problem Details](https://docs.spring.io/spring-framework/reference/7.0/web/webflux/ann-rest-exceptions.html) 支持。
Spring WebFlux 可以使用 `application/problem+json` 媒体类型生成自定义错误消息，例如：

```json
{
	"type": "https://example.org/problems/unknown-project",
	"title": "Unknown project",
	"status": 404,
	"detail": "No project found for id 'spring-unknown'",
	"instance": "/projects/spring-unknown"
}
```

可以通过将 `spring.webflux.problemdetails.enabled` 设置为 `true` 来启用此支持。

自定义此功能的第一步通常涉及使用现有机制但替换或增强错误内容。
为此，你可以添加类型为 [`ErrorAttributes`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/error/ErrorAttributes.html) 的 bean。

要更改错误处理行为，你可以实现 [`ErrorWebExceptionHandler`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/error/ErrorWebExceptionHandler.html) 并注册该类型的 bean 定义。
由于 [`ErrorWebExceptionHandler`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/error/ErrorWebExceptionHandler.html) 是相当底层的，Spring Boot 还提供了一个便捷的 [`AbstractErrorWebExceptionHandler`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/autoconfigure/error/AbstractErrorWebExceptionHandler.html)，让你以 WebFlux 函数式方式处理错误，如以下示例所示：

::: code-group
```java [Java]
import reactor.core.publisher.Mono;

import org.springframework.boot.autoconfigure.web.WebProperties;
import org.springframework.boot.webflux.autoconfigure.error.AbstractErrorWebExceptionHandler;
import org.springframework.boot.webflux.error.ErrorAttributes;
import org.springframework.context.ApplicationContext;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.codec.ServerCodecConfigurer;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.server.RouterFunction;
import org.springframework.web.reactive.function.server.RouterFunctions;
import org.springframework.web.reactive.function.server.ServerRequest;
import org.springframework.web.reactive.function.server.ServerResponse;
import org.springframework.web.reactive.function.server.ServerResponse.BodyBuilder;

@Component
public class MyErrorWebExceptionHandler extends AbstractErrorWebExceptionHandler {

	public MyErrorWebExceptionHandler(ErrorAttributes errorAttributes, WebProperties webProperties,
			ApplicationContext applicationContext, ServerCodecConfigurer serverCodecConfigurer) {
		super(errorAttributes, webProperties.getResources(), applicationContext);
		setMessageReaders(serverCodecConfigurer.getReaders());
		setMessageWriters(serverCodecConfigurer.getWriters());
	}

	@Override
	protected RouterFunction<ServerResponse> getRoutingFunction(ErrorAttributes errorAttributes) {
		return RouterFunctions.route(this::acceptsXml, this::handleErrorAsXml);
	}

	private boolean acceptsXml(ServerRequest request) {
		return request.headers().accept().contains(MediaType.APPLICATION_XML);
	}

	public Mono<ServerResponse> handleErrorAsXml(ServerRequest request) {
		BodyBuilder builder = ServerResponse.status(HttpStatus.INTERNAL_SERVER_ERROR);
		// ... additional builder calls
		return builder.build();
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.web.WebProperties
import org.springframework.boot.webflux.error.ErrorAttributes
import org.springframework.boot.webflux.autoconfigure.error.AbstractErrorWebExceptionHandler
import org.springframework.context.ApplicationContext
import org.springframework.http.HttpStatus
import org.springframework.http.MediaType
import org.springframework.http.codec.ServerCodecConfigurer
import org.springframework.stereotype.Component
import org.springframework.web.reactive.function.server.RouterFunction
import org.springframework.web.reactive.function.server.RouterFunctions
import org.springframework.web.reactive.function.server.ServerRequest
import org.springframework.web.reactive.function.server.ServerResponse
import reactor.core.publisher.Mono

@Suppress("UNUSED_PARAMETER")
@Component
class MyErrorWebExceptionHandler(
		errorAttributes: ErrorAttributes, webProperties: WebProperties,
		applicationContext: ApplicationContext, serverCodecConfigurer: ServerCodecConfigurer
) : AbstractErrorWebExceptionHandler(errorAttributes, webProperties.resources, applicationContext) {

	init {
		setMessageReaders(serverCodecConfigurer.readers)
		setMessageWriters(serverCodecConfigurer.writers)
	}

	override fun getRoutingFunction(errorAttributes: ErrorAttributes): RouterFunction<ServerResponse> {
		return RouterFunctions.route(this::acceptsXml, this::handleErrorAsXml)
	}

	private fun acceptsXml(request: ServerRequest): Boolean {
		return request.headers().accept().contains(MediaType.APPLICATION_XML)
	}

	fun handleErrorAsXml(request: ServerRequest): Mono<ServerResponse> {
		val builder = ServerResponse.status(HttpStatus.INTERNAL_SERVER_ERROR)
		// ... additional builder calls
		return builder.build()
	}

}
```
:::

要获得更完整的图片，你也可以直接继承 [`DefaultErrorWebExceptionHandler`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/autoconfigure/error/DefaultErrorWebExceptionHandler.html) 并重写特定方法。

在某些情况下，在控制器级别处理的错误不会被 Web 观察或[指标基础设施](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.supported.spring-webflux)记录。
应用程序可以通过[在观察上下文上设置已处理的异常](https://docs.spring.io/spring-framework/reference/7.0/integration/observability.html#observability.http-server.reactive)来确保此类异常被观察记录。

#### 自定义错误页面 {#web.reactive.webflux.error-handling.error-pages}

如果你想为给定的状态代码显示自定义 HTML 错误页面，可以添加从 `error/*` 解析的视图，例如通过将文件添加到 `/error` 目录。
错误页面可以是静态 HTML（即添加在任何静态资源目录下）或使用模板构建。
文件名应该是确切的状态代码、状态代码系列掩码，或者如果没有其他匹配则为 `error` 作为默认值。
请注意，默认错误视图的路径是 `error/error`，而 Spring MVC 的默认错误视图是 `error`。

例如，要将 `404` 映射到静态 HTML 文件，你的目录结构如下：

```
src/
 +- main/
     +- java/
     |   + <source code>
     +- resources/
         +- public/
             +- error/
             |   +- 404.html
             +- <other public assets>
```

要使用 Mustache 模板映射所有 `5xx` 错误，你的目录结构如下：

```
src/
 +- main/
     +- java/
     |   + <source code>
     +- resources/
         +- templates/
             +- error/
             |   +- 5xx.mustache
             +- <other templates>
```

### Web 过滤器 {#web.reactive.webflux.web-filters}

Spring WebFlux 提供了一个 [`WebFilter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/server/WebFilter.html) 接口，可以实现该接口来过滤 HTTP 请求-响应交换。
在应用上下文中找到的 [`WebFilter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/server/WebFilter.html) beans 将自动用于过滤每个交换。

在过滤器顺序很重要的情况下，它们可以实现 [`Ordered`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/Ordered.html) 或使用 [`@Order`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/annotation/Order.html) 注解。
Spring Boot 自动配置可能会为你配置 Web 过滤器。
当它这样做时，将使用下表中显示的顺序：

| Web Filter | Order |
| --- | --- |
| [`WebFilterChainProxy`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/server/WebFilterChainProxy.html) (Spring Security) | `-100` |
| [`HttpExchangesWebFilter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webflux/actuate/web/exchanges/HttpExchangesWebFilter.html) | `Ordered.LOWEST_PRECEDENCE - 10` |

### API 版本控制 {#web.reactive.webflux.api-versioning}

Spring WebFlux 支持 API 版本控制，可用于随时间演进 HTTP API。
相同的 `@Controller` 路径可以多次映射以支持不同版本的 API。

有关更多详细信息，请参阅 [Spring Framework 的参考文档](https://docs.spring.io/spring-framework/reference/7.0/web/webflux/controller/ann-requestmapping.html#webflux-ann-requestmapping-version)。

添加映射后，你还需要配置 Spring WebFlux，使其能够使用随请求发送的任何版本信息。
通常，版本作为 HTTP 头、查询参数、媒体类型参数或路径的一部分发送。

要配置 Spring WebFlux，你可以使用 [`WebFluxConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/config/WebFluxConfigurer.html) bean 并重写 `configureApiVersioning(...)` 方法，或者使用属性。

例如，以下配置将使用 `X-Version` HTTP 头获取版本信息，当没有发送头时默认为 `1.0.0`。

::: code-group
```properties [Properties]
spring.webflux.apiversion.default=1.0.0
spring.webflux.apiversion.use.header=X-Version
```

```yaml [YAML]
spring:
  webflux:
    apiversion:
      default: 1.0.0
      use:
        header: X-Version
```
:::

::: info 注意
如果你的设置需要多种策略（如头和查询参数），请考虑通过重写 `configureApiVersioning` 方法以编程方式声明顺序。
:::

要获得更完整的控制，你还可以定义 [`ApiVersionResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/accept/ApiVersionResolver.html)、[`ApiVersionParser`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/accept/ApiVersionParser.html) 和 [`ApiVersionDeprecationHandler`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/accept/ApiVersionDeprecationHandler.html) beans，它们将被注入到自动配置的 Spring WebFlux 配置中。

::: tip 提示
API 版本控制在客户端也受支持，可与 `WebClient` 和 `RestClient` 一起使用。
有关详细信息，请参阅 [API 版本控制](/spring/spring-boot/reference/io/rest-client#io.rest-client.apiversioning)。
:::

## 嵌入式响应式服务器支持 {#web.reactive.reactive-server}

Spring Boot 支持以下嵌入式响应式 Web 服务器：Reactor Netty、Tomcat 和 Jetty。
大多数开发人员使用适当的 starter 来获取完全配置的实例。
默认情况下，嵌入式服务器在端口 8080 上监听 HTTP 请求。

### 自定义响应式服务器 {#web.reactive.reactive-server.customizing}

可以使用 Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 属性配置常见的响应式 Web 服务器设置。
通常，你会在 `application.properties` 或 `application.yaml` 文件中定义属性。

常见的服务器设置包括：

- 网络设置：传入 HTTP 请求的监听端口（`server.port`）、要绑定的接口地址（`server.address`）等。
- 错误管理：错误页面的位置（`spring.web.error.path`）等。
- [SSL](/spring/spring-boot/how-to/webserver#howto.webserver.configure-ssl)
- [HTTP 压缩](/spring/spring-boot/how-to/webserver#howto.webserver.enable-response-compression)

Spring Boot 尽可能地暴露常见设置，但这并不总是可能的。
对于这些情况，专用命名空间（如 `server.netty.*`）提供服务器特定的自定义。

::: tip TIP
具体参考ServerProperties。
:::

#### 编程式自定义 {#web.reactive.reactive-server.customizing.programmatic}

如果你需要以编程方式配置响应式 Web 服务器，可以注册一个实现 [`WebServerFactoryCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/WebServerFactoryCustomizer.html) 接口的 Spring bean。
[`WebServerFactoryCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/WebServerFactoryCustomizer.html) 提供对 [`ConfigurableReactiveWebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/reactive/ConfigurableReactiveWebServerFactory.html) 的访问，它包含大量自定义 setter 方法。
以下示例展示了以编程方式设置端口：

::: code-group
```java [Java]
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.boot.web.server.reactive.ConfigurableReactiveWebServerFactory;
import org.springframework.stereotype.Component;

@Component
public class MyWebServerFactoryCustomizer implements WebServerFactoryCustomizer<ConfigurableReactiveWebServerFactory> {

	@Override
	public void customize(ConfigurableReactiveWebServerFactory server) {
		server.setPort(9000);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.web.server.WebServerFactoryCustomizer
import org.springframework.boot.web.server.reactive.ConfigurableReactiveWebServerFactory
import org.springframework.stereotype.Component

@Component
class MyWebServerFactoryCustomizer : WebServerFactoryCustomizer<ConfigurableReactiveWebServerFactory> {

	override fun customize(server: ConfigurableReactiveWebServerFactory) {
		server.setPort(9000)
	}

}
```
:::

[`JettyReactiveWebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jetty/reactive/JettyReactiveWebServerFactory.html)、[`NettyReactiveWebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/reactor/netty/NettyReactiveWebServerFactory.html) 和 [`TomcatReactiveWebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/tomcat/reactive/TomcatReactiveWebServerFactory.html) 是 [`ConfigurableReactiveWebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/reactive/ConfigurableReactiveWebServerFactory.html) 的专用变体，分别为 Jetty、Reactor Netty 和 Tomcat 提供了额外的自定义 setter 方法。
以下示例展示了如何自定义 [`NettyReactiveWebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/reactor/netty/NettyReactiveWebServerFactory.html)，它提供对 Reactor Netty 特定配置选项的访问：

::: code-group
```java [Java]
import java.time.Duration;

import org.springframework.boot.reactor.netty.NettyReactiveWebServerFactory;
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.stereotype.Component;

@Component
public class MyNettyWebServerFactoryCustomizer implements WebServerFactoryCustomizer<NettyReactiveWebServerFactory> {

	@Override
	public void customize(NettyReactiveWebServerFactory factory) {
		factory.addServerCustomizers((server) -> server.idleTimeout(Duration.ofSeconds(20)));
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.web.server.WebServerFactoryCustomizer
import org.springframework.boot.reactor.netty.NettyReactiveWebServerFactory
import org.springframework.stereotype.Component
import java.time.Duration

@Component
class MyNettyWebServerFactoryCustomizer : WebServerFactoryCustomizer<NettyReactiveWebServerFactory> {

	override fun customize(factory: NettyReactiveWebServerFactory) {
		factory.addServerCustomizers({ server -> server.idleTimeout(Duration.ofSeconds(20)) })
	}

}
```
:::

#### 直接自定义 ConfigurableReactiveWebServerFactory {#web.reactive.reactive-server.customizing.direct}

对于需要从 [`ReactiveWebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/reactive/ReactiveWebServerFactory.html) 扩展的更高级用例，你可以自己暴露一个这种类型的 bean。

为许多配置选项提供了 setter。
如果你需要做一些更特殊的事情，还提供了几个受保护的方法”钩子”。
有关详细信息，请参阅 [`ConfigurableReactiveWebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/reactive/ConfigurableReactiveWebServerFactory.html) API 文档。

::: info 注意
自动配置的自定义器仍然会应用于你的自定义工厂，因此请谨慎使用该选项。
:::

## 响应式服务器资源配置 {#web.reactive.reactive-server-resources-configuration}

当自动配置 Reactor Netty 或 Jetty 服务器时，Spring Boot 将创建特定的 beans，为服务器实例提供 HTTP 资源：[`ReactorResourceFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/client/ReactorResourceFactory.html) 或 [`JettyResourceFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/client/reactive/JettyResourceFactory.html)。

默认情况下，这些资源也会与 Reactor Netty 和 Jetty 客户端共享以获得最佳性能，前提是：

- 服务器和客户端使用相同的技术
- 客户端实例是使用 Spring Boot 自动配置的 [`WebClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient$Builder.html) bean 构建的

开发人员可以通过提供自定义的 [`ReactorResourceFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/client/ReactorResourceFactory.html) 或 [`JettyResourceFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/client/reactive/JettyResourceFactory.html) bean 来覆盖 Jetty 和 Reactor Netty 的资源配置 - 这将应用于客户端和服务器。

你可以在 [WebClient 运行时](/spring/spring-boot/reference/io/rest-client#io.rest-client.webclient.runtime)部分了解更多关于客户端资源配置的信息。
