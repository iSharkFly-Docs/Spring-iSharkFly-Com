# 调用REST服务 {#io.rest-client}

Spring Boot 提供了多种便捷方式来调用远程 REST 服务。
如果你正在开发非阻塞响应式应用程序并使用 Spring WebFlux，那么可以使用 [`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html)。
如果你更喜欢命令式 API，那么可以使用 [`RestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient.html) 或 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html)。

## WebClient {#io.rest-client.webclient}

如果你的类路径上有 Spring WebFlux，我们建议你使用 [`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html) 来调用远程 REST 服务。
[`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html) 接口提供函数式风格的 API，并且是完全响应式的。
你可以在 [Spring Framework 文档的专用部分](https://docs.spring.io/spring-framework/reference/7.0/web/webflux-webclient.html)中了解更多关于 [`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html) 的信息。

::: tip 提示
如果你不是在编写响应式 Spring WebFlux 应用程序，你可以使用 [`RestClient`](/spring/spring-boot/reference/io/rest-client#io.rest-client.restclient) 代替 [`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html)。
它提供类似的函数式 API，但是是命令式的而不是响应式的。
:::

Spring Boot 为你创建并预配置了一个原型 [`WebClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient$Builder.html) bean。
强烈建议将其注入到你的组件中并使用它来创建 [`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html) 实例。
Spring Boot 配置该 builder 以共享 HTTP 资源并以与服务器相同的方式反映 codec 设置（参见 [WebFlux HTTP codec 自动配置](/spring/spring-boot/reference/web/reactive#web.reactive.webflux.httpcodecs)）等。

以下代码展示了一个典型示例：

::: code-group
```java [Java]
import reactor.core.publisher.Mono;

import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Service
public class MyService {

	private final WebClient webClient;

	public MyService(WebClient.Builder webClientBuilder) {
		this.webClient = webClientBuilder.baseUrl("https://example.org").build();
	}

	public Mono<Details> someRestCall(String name) {
		return this.webClient.get().uri("/{name}/details", name).retrieve().bodyToMono(Details.class);
	}

}
```

```kotlin [Kotlin]
import org.springframework.stereotype.Service
import org.springframework.web.reactive.function.client.WebClient
import reactor.core.publisher.Mono

@Service
class MyService(webClientBuilder: WebClient.Builder) {

	private val webClient: WebClient

	init {
		webClient = webClientBuilder.baseUrl("https://example.org").build()
	}

	fun someRestCall(name: String): Mono<Details> {
		return webClient.get().uri("/{name}/details", name)
				.retrieve().bodyToMono(Details::class.java)
	}

}
```
:::

### WebClient 运行时 {#io.rest-client.webclient.runtime}

Spring Boot 将根据应用程序类路径上可用的库自动检测使用哪个 [`ClientHttpConnector`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/client/reactive/ClientHttpConnector.html) 来驱动 [`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html)。
按优先级顺序，支持以下客户端：

1. Reactor Netty
2. Jetty RS client
3. Apache HttpClient
4. JDK HttpClient

如果类路径上有多个客户端可用，则使用最优先的客户端。

`spring-boot-starter-webflux` starter 默认依赖于 `io.projectreactor.netty:reactor-netty`，它同时带来了服务器和客户端实现。
如果你选择使用 Jetty 作为响应式服务器，你应该添加对 Jetty Reactive HTTP 客户端库 `org.eclipse.jetty:jetty-reactive-httpclient` 的依赖。
对服务器和客户端使用相同的技术有其优势，因为它会自动在客户端和服务器之间共享 HTTP 资源。

开发人员可以通过提供自定义的 [`ReactorResourceFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/client/ReactorResourceFactory.html) 或 [`JettyResourceFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/client/reactive/JettyResourceFactory.html) bean 来覆盖 Jetty 和 Reactor Netty 的资源配置 - 这将应用于客户端和服务器。

如果你希望为客户端覆盖该选择，你可以定义自己的 [`ClientHttpConnector`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/client/reactive/ClientHttpConnector.html) bean 并完全控制客户端配置。

你可以在 [Spring Framework 参考文档的 `WebClient` 配置选项](https://docs.spring.io/spring-framework/reference/7.0/web/webflux-webclient/client-builder.html)中了解更多信息。

### 全局 HTTP 连接器配置 {#io.rest-client.webclient.configuration}

如果自动检测的 [`ClientHttpConnector`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/client/reactive/ClientHttpConnector.html) 不能满足你的需求，你可以使用 `spring.http.clients.reactive.connector` 属性来选择特定的连接器。
例如，如果你的类路径上有 Reactor Netty，但你更喜欢 Jetty 的 [`HttpClient`](https://javadoc.jetty.org/jetty-12/org/eclipse/jetty/client/HttpClient.html)，你可以添加以下配置：

::: code-group
```properties [Properties]
spring.http.clients.reactive.connector=jetty
```

```yaml [YAML]
spring:
  http:
    clients:
      reactive:
        connector: jetty
```
:::

::: tip 提示
你还可以使用适用于所有 HTTP 客户端的[全局配置属性](/spring/spring-boot/reference/io/rest-client#io.rest-client.global-configuration)。
:::

对于更复杂的自定义，你可以使用 [`ClientHttpConnectorBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/client/autoconfigure/reactive/ClientHttpConnectorBuilderCustomizer.html) 或声明你自己的 [`ClientHttpConnectorBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/client/reactive/ClientHttpConnectorBuilder.html) bean，这将导致自动配置退出。
当你需要自定义底层 HTTP 库的一些内部细节时，这会很有用。

例如，以下将使用配置了特定 [`ProxySelector`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/net/ProxySelector.html) 的 JDK 客户端：

::: code-group
```java [Java]
import java.net.ProxySelector;

import org.springframework.boot.http.client.reactive.ClientHttpConnectorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyConnectorHttpConfiguration {

	@Bean
	ClientHttpConnectorBuilder<?> clientHttpConnectorBuilder(ProxySelector proxySelector) {
		return ClientHttpConnectorBuilder.jdk().withHttpClientCustomizer((builder) -> builder.proxy(proxySelector));
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.http.client.reactive.ClientHttpConnectorBuilder
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import java.net.ProxySelector

@Configuration(proxyBeanMethods = false)
class MyConnectorHttpConfiguration {

	@Bean
	fun clientHttpConnectorBuilder(proxySelector: ProxySelector): ClientHttpConnectorBuilder<*> {
		return ClientHttpConnectorBuilder.jdk().withHttpClientCustomizer { builder -> builder.proxy(proxySelector) }
	}

}
```
:::

### WebClient 自定义 {#io.rest-client.webclient.customization}

[`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html) 自定义有三种主要方法，取决于你希望自定义应用的范围有多广。

为了使任何自定义的范围尽可能窄，注入自动配置的 [`WebClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient$Builder.html)，然后根据需要调用其方法。
[`WebClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient$Builder.html) 实例是有状态的：构建器上的任何更改都会反映在随后使用它创建的所有客户端中。
如果你想使用同一个构建器创建多个客户端，你也可以考虑使用 `WebClient.Builder other = builder.clone();` 克隆构建器。

要对所有 [`WebClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient$Builder.html) 实例进行应用程序范围的附加自定义，你可以声明 [`WebClientCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webclient/WebClientCustomizer.html) bean 并在注入点本地更改 [`WebClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient$Builder.html)。

最后，你可以回退到原始 API 并使用 `WebClient.create()`。
在这种情况下，不会应用自动配置或 [`WebClientCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webclient/WebClientCustomizer.html)。

### WebClient SSL 支持 {#io.rest-client.webclient.ssl}

如果你需要在 [`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html) 使用的 [`ClientHttpConnector`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/client/reactive/ClientHttpConnector.html) 上进行自定义 SSL 配置，你可以注入一个 [`WebClientSsl`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webclient/autoconfigure/WebClientSsl.html) 实例，可以与构建器的 `apply` 方法一起使用。

[`WebClientSsl`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webclient/autoconfigure/WebClientSsl.html) 接口提供对你在 `application.properties` 或 `application.yaml` 文件中定义的任何 [SSL bundles](/spring/spring-boot/reference/features/ssl#features.ssl.bundles) 的访问。

以下代码展示了一个典型示例：

::: code-group
```java [Java]
import reactor.core.publisher.Mono;

import org.springframework.boot.webclient.autoconfigure.WebClientSsl;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Service
public class MyService {

	private final WebClient webClient;

	public MyService(WebClient.Builder webClientBuilder, WebClientSsl ssl) {
		this.webClient = webClientBuilder.baseUrl("https://example.org").apply(ssl.fromBundle("mybundle")).build();
	}

	public Mono<Details> someRestCall(String name) {
		return this.webClient.get().uri("/{name}/details", name).retrieve().bodyToMono(Details.class);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.webclient.autoconfigure.WebClientSsl
import org.springframework.stereotype.Service
import org.springframework.web.reactive.function.client.WebClient
import reactor.core.publisher.Mono

@Service
class MyService(webClientBuilder: WebClient.Builder, ssl: WebClientSsl) {

	private val webClient: WebClient

	init {
		webClient = webClientBuilder.baseUrl("https://example.org")
				.apply(ssl.fromBundle("mybundle")).build()
	}

	fun someRestCall(name: String): Mono<Details> {
		return webClient.get().uri("/{name}/details", name)
				.retrieve().bodyToMono(Details::class.java)
	}

}
```
:::

## RestClient {#io.rest-client.restclient}

如果你的应用程序中没有使用 Spring WebFlux 或 Project Reactor，我们建议你使用 [`RestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient.html) 来调用远程 REST 服务。

[`RestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient.html) 接口提供函数式风格的命令式 API。

Spring Boot 为你创建并预配置了一个原型 [`RestClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient$Builder.html) bean。
强烈建议将其注入到你的组件中并使用它来创建 [`RestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient.html) 实例。
Spring Boot 使用 [`HttpMessageConverters`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/converter/HttpMessageConverters.html) 和适当的 [`ClientHttpRequestFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/client/ClientHttpRequestFactory.html) 配置该构建器。

以下代码展示了一个典型示例：

::: code-group
```java [Java]
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class MyService {

	private final RestClient restClient;

	public MyService(RestClient.Builder restClientBuilder) {
		this.restClient = restClientBuilder.baseUrl("https://example.org").build();
	}

	public Details someRestCall(String name) {
		return this.restClient.get().uri("/{name}/details", name).retrieve().body(Details.class);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.docs.io.restclient.restclient.ssl.Details
import org.springframework.stereotype.Service
import org.springframework.web.client.RestClient

@Service
class MyService(restClientBuilder: RestClient.Builder) {

	private val restClient: RestClient

	init {
		restClient = restClientBuilder.baseUrl("https://example.org").build()
	}

	fun someRestCall(name: String): Details {
		return restClient.get().uri("/{name}/details", name)
				.retrieve().body(Details::class.java)!!
	}

}
```
:::

### RestClient 自定义 {#io.rest-client.restclient.customization}

[`RestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient.html) 自定义有三种主要方法，取决于你希望自定义应用的范围有多广。

为了使任何自定义的范围尽可能窄，注入自动配置的 [`RestClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient$Builder.html)，然后根据需要调用其方法。
[`RestClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient$Builder.html) 实例是有状态的：构建器上的任何更改都会反映在随后使用它创建的所有客户端中。
如果你想使用同一个构建器创建多个客户端，你也可以考虑使用 `RestClient.Builder other = builder.clone();` 克隆构建器。

要对所有 [`RestClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient$Builder.html) 实例进行应用程序范围的附加自定义，你可以声明 [`RestClientCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestClientCustomizer.html) bean 并在注入点本地更改 [`RestClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient$Builder.html)。

最后，你可以回退到原始 API 并使用 `RestClient.create()`。
在这种情况下，不会应用自动配置或 [`RestClientCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestClientCustomizer.html)。

::: tip 提示
你还可以更改[全局 HTTP 客户端配置](/spring/spring-boot/reference/io/rest-client#io.rest-client.clienthttprequestfactory.configuration)。
:::

### RestClient SSL 支持 {#io.rest-client.restclient.ssl}

如果你需要在 [`RestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient.html) 使用的 [`ClientHttpRequestFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/client/ClientHttpRequestFactory.html) 上进行自定义 SSL 配置，你可以注入一个 [`RestClientSsl`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/autoconfigure/RestClientSsl.html) 实例，可以与构建器的 `apply` 方法一起使用。

[`RestClientSsl`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/autoconfigure/RestClientSsl.html) 接口提供对你在 `application.properties` 或 `application.yaml` 文件中定义的任何 [SSL bundles](/spring/spring-boot/reference/features/ssl#features.ssl.bundles) 的访问。

以下代码展示了一个典型示例：

::: code-group
```java [Java]
import org.springframework.boot.restclient.autoconfigure.RestClientSsl;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class MyService {

	private final RestClient restClient;

	public MyService(RestClient.Builder restClientBuilder, RestClientSsl ssl) {
		this.restClient = restClientBuilder.baseUrl("https://example.org").apply(ssl.fromBundle("mybundle")).build();
	}

	public Details someRestCall(String name) {
		return this.restClient.get().uri("/{name}/details", name).retrieve().body(Details.class);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.docs.io.restclient.restclient.ssl.settings.Details
import org.springframework.boot.restclient.autoconfigure.RestClientSsl
import org.springframework.stereotype.Service
import org.springframework.web.client.RestClient

@Service
class MyService(restClientBuilder: RestClient.Builder, ssl: RestClientSsl) {

	private val restClient: RestClient

	init {
		restClient = restClientBuilder.baseUrl("https://example.org")
				.apply(ssl.fromBundle("mybundle")).build()
	}

	fun someRestCall(name: String): Details {
		return restClient.get().uri("/{name}/details", name)
				.retrieve().body(Details::class.java)!!
	}

}
```
:::

如果你需要在 SSL bundle 之外应用其他自定义，你可以将 [`HttpClientSettings`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/client/HttpClientSettings.html) 类与 [`ClientHttpRequestFactoryBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/client/ClientHttpRequestFactoryBuilder.html) 一起使用：

::: code-group
```java [Java]
import java.time.Duration;

import org.springframework.boot.http.client.ClientHttpRequestFactoryBuilder;
import org.springframework.boot.http.client.HttpClientSettings;
import org.springframework.boot.ssl.SslBundles;
import org.springframework.http.client.ClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class MyService {

	private final RestClient restClient;

	public MyService(RestClient.Builder restClientBuilder, SslBundles sslBundles) {
		HttpClientSettings settings = HttpClientSettings.ofSslBundle(sslBundles.getBundle("mybundle"))
			.withReadTimeout(Duration.ofMinutes(2));
		ClientHttpRequestFactory requestFactory = ClientHttpRequestFactoryBuilder.detect().build(settings);
		this.restClient = restClientBuilder.baseUrl("https://example.org").requestFactory(requestFactory).build();
	}

	public Details someRestCall(String name) {
		return this.restClient.get().uri("/{name}/details", name).retrieve().body(Details.class);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.http.client.ClientHttpRequestFactoryBuilder;
import org.springframework.boot.http.client.HttpClientSettings
import org.springframework.boot.ssl.SslBundles
import org.springframework.stereotype.Service
import org.springframework.web.client.RestClient
import java.time.Duration

@Service
class MyService(restClientBuilder: RestClient.Builder, sslBundles: SslBundles) {

	private val restClient: RestClient

	init {
		val settings = HttpClientSettings.defaults()
				.withReadTimeout(Duration.ofMinutes(2))
				.withSslBundle(sslBundles.getBundle("mybundle"))
		val requestFactory = ClientHttpRequestFactoryBuilder.detect().build(settings);
		restClient = restClientBuilder
				.baseUrl("https://example.org")
				.requestFactory(requestFactory).build()
	}

	fun someRestCall(name: String): Details {
		return restClient.get().uri("/{name}/details", name).retrieve().body(Details::class.java)!!
	}

}
```
:::

## RestTemplate {#io.rest-client.resttemplate}

Spring Framework 的 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html) 类早于 [`RestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient.html)，是许多应用程序调用远程 REST 服务的经典方式。
当你有不想迁移到 [`RestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient.html) 的现有代码，或者因为你已经熟悉 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html) API 时，你可能会选择使用 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html)。

由于 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html) 实例在使用前通常需要自定义，Spring Boot 不提供任何单独的自动配置 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html) bean。
但是，它会自动配置一个 [`RestTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateBuilder.html)，可用于在需要时创建 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html) 实例。
自动配置的 [`RestTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateBuilder.html) 确保将合理的 [`HttpMessageConverters`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/converter/autoconfigure/HttpMessageConverters.html) 和适当的 [`ClientHttpRequestFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/client/ClientHttpRequestFactory.html) 应用于 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html) 实例。

以下代码展示了一个典型示例：

::: code-group
```java [Java]
import org.springframework.boot.restclient.RestTemplateBuilder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class MyService {

	private final RestTemplate restTemplate;

	public MyService(RestTemplateBuilder restTemplateBuilder) {
		this.restTemplate = restTemplateBuilder.build();
	}

	public Details someRestCall(String name) {
		return this.restTemplate.getForObject("/{name}/details", Details.class, name);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.restclient.RestTemplateBuilder
import org.springframework.stereotype.Service
import org.springframework.web.client.RestTemplate

@Service
class MyService(restTemplateBuilder: RestTemplateBuilder) {

	private val restTemplate: RestTemplate

	init {
		restTemplate = restTemplateBuilder.build()
	}

	fun someRestCall(name: String): Details {
		return restTemplate.getForObject("/{name}/details", Details::class.java, name)!!
	}

}
```
:::

[`RestTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateBuilder.html) 包含许多有用的方法，可用于快速配置 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html)。
例如，要添加 BASIC 认证支持，你可以使用 `builder.basicAuthentication("user", "password").build()`。

### 自定义RestTemplate {#io.rest-client.resttemplate.customization}

[`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html) 自定义有三种主要方法，取决于你希望自定义应用的范围有多广。

为了使任何自定义的范围尽可能窄，注入自动配置的 [`RestTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateBuilder.html)，然后根据需要调用其方法。
每个方法调用都返回一个新的 [`RestTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateBuilder.html) 实例，因此自定义只影响此构建器的使用。

要进行应用程序范围的附加自定义，请使用 [`RestTemplateCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateCustomizer.html) bean。
所有此类 bean 都会自动注册到自动配置的 [`RestTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateBuilder.html)，并应用于使用它构建的任何模板。

以下示例演示使用自定义器（customizer）配置所有hosts使用代理，除了`192.168.0.5`：

::: code-group
```java [Java]
import org.apache.hc.client5.http.classic.HttpClient;
import org.apache.hc.client5.http.impl.classic.HttpClientBuilder;
import org.apache.hc.client5.http.impl.routing.DefaultProxyRoutePlanner;
import org.apache.hc.client5.http.routing.HttpRoutePlanner;
import org.apache.hc.core5.http.HttpException;
import org.apache.hc.core5.http.HttpHost;
import org.apache.hc.core5.http.protocol.HttpContext;

import org.springframework.boot.restclient.RestTemplateCustomizer;
import org.springframework.http.client.HttpComponentsClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;

public class MyRestTemplateCustomizer implements RestTemplateCustomizer {

	@Override
	public void customize(RestTemplate restTemplate) {
		HttpRoutePlanner routePlanner = new CustomRoutePlanner(new HttpHost("proxy.example.com"));
		HttpClient httpClient = HttpClientBuilder.create().setRoutePlanner(routePlanner).build();
		restTemplate.setRequestFactory(new HttpComponentsClientHttpRequestFactory(httpClient));
	}

	static class CustomRoutePlanner extends DefaultProxyRoutePlanner {

		CustomRoutePlanner(HttpHost proxy) {
			super(proxy);
		}

		@Override
		protected HttpHost determineProxy(HttpHost target, HttpContext context) throws HttpException {
			if (target.getHostName().equals("192.168.0.5")) {
				return null;
			}
			return super.determineProxy(target, context);
		}

	}

}
```

```kotlin [Kotlin]
import org.apache.hc.client5.http.classic.HttpClient
import org.apache.hc.client5.http.impl.classic.HttpClientBuilder
import org.apache.hc.client5.http.impl.routing.DefaultProxyRoutePlanner
import org.apache.hc.client5.http.routing.HttpRoutePlanner
import org.apache.hc.core5.http.HttpException
import org.apache.hc.core5.http.HttpHost
import org.apache.hc.core5.http.protocol.HttpContext
import org.springframework.boot.restclient.RestTemplateCustomizer
import org.springframework.http.client.HttpComponentsClientHttpRequestFactory
import org.springframework.web.client.RestTemplate

class MyRestTemplateCustomizer : RestTemplateCustomizer {

	override fun customize(restTemplate: RestTemplate) {
		val routePlanner: HttpRoutePlanner = CustomRoutePlanner(HttpHost("proxy.example.com"))
		val httpClient: HttpClient = HttpClientBuilder.create().setRoutePlanner(routePlanner).build()
		restTemplate.requestFactory = HttpComponentsClientHttpRequestFactory(httpClient)
	}

	internal class CustomRoutePlanner(proxy: HttpHost?) : DefaultProxyRoutePlanner(proxy) {

		@Throws(HttpException::class)
		public override fun determineProxy(target: HttpHost, context: HttpContext): HttpHost? {
			if (target.hostName == "192.168.0.5") {
				return null
			}
			return  super.determineProxy(target, context)
		}

	}

}
```
:::

最后，你可以定义自己的 [`RestTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateBuilder.html) bean。
这样做将替换自动配置的构建器。
如果你希望任何 [`RestTemplateCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateCustomizer.html) bean 应用于你的自定义构建器（如自动配置所做的那样），请使用 [`RestTemplateBuilderConfigurer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/autoconfigure/RestTemplateBuilderConfigurer.html) 进行配置。
以下示例暴露了一个与 Spring Boot 的自动配置相匹配的 [`RestTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateBuilder.html)，但还指定了自定义的连接和读取超时：

::: code-group
```java [Java]
import java.time.Duration;

import org.springframework.boot.restclient.RestTemplateBuilder;
import org.springframework.boot.restclient.autoconfigure.RestTemplateBuilderConfigurer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyRestTemplateBuilderConfiguration {

	@Bean
	public RestTemplateBuilder restTemplateBuilder(RestTemplateBuilderConfigurer configurer) {
		return configurer.configure(new RestTemplateBuilder())
			.connectTimeout(Duration.ofSeconds(5))
			.readTimeout(Duration.ofSeconds(2));
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.restclient.autoconfigure.RestTemplateBuilderConfigurer
import org.springframework.boot.restclient.RestTemplateBuilder
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import java.time.Duration

@Configuration(proxyBeanMethods = false)
class MyRestTemplateBuilderConfiguration {

	@Bean
	fun restTemplateBuilder(configurer: RestTemplateBuilderConfigurer): RestTemplateBuilder {
		return configurer.configure(RestTemplateBuilder()).connectTimeout(Duration.ofSeconds(5))
			.readTimeout(Duration.ofSeconds(2))
	}

}
```
:::

最极端（且很少使用）的选项是在不使用配置器的情况下创建自己的 [`RestTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateBuilder.html) bean。
除了替换自动配置的构建器外，这还会阻止使用任何 [`RestTemplateCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateCustomizer.html) bean。

::: tip 提示
你还可以更改[全局 HTTP 客户端配置](/spring/spring-boot/reference/io/rest-client#io.rest-client.clienthttprequestfactory.configuration)。
:::

### RestTemplate SSL 支持 {#io.rest-client.resttemplate.ssl}

如果你需要在 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html) 上进行自定义 SSL 配置，你可以将 [SSL bundle](/spring/spring-boot/reference/features/ssl#features.ssl.bundles) 应用于 [`RestTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateBuilder.html)，如以下示例所示：

::: code-group
```java [Java]
import org.springframework.boot.docs.io.restclient.resttemplate.Details;
import org.springframework.boot.restclient.RestTemplateBuilder;
import org.springframework.boot.ssl.SslBundles;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class MyService {

	private final RestTemplate restTemplate;

	public MyService(RestTemplateBuilder restTemplateBuilder, SslBundles sslBundles) {
		this.restTemplate = restTemplateBuilder.sslBundle(sslBundles.getBundle("mybundle")).build();
	}

	public Details someRestCall(String name) {
		return this.restTemplate.getForObject("/{name}/details", Details.class, name);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.docs.io.restclient.resttemplate.Details
import org.springframework.boot.ssl.SslBundles
import org.springframework.boot.restclient.RestTemplateBuilder
import org.springframework.stereotype.Service
import org.springframework.web.client.RestTemplate

@Service
class MyService(restTemplateBuilder: RestTemplateBuilder, sslBundles: SslBundles) {

    private val restTemplate: RestTemplate

    init {
        restTemplate = restTemplateBuilder.sslBundle(sslBundles.getBundle("mybundle")).build()
    }

    fun someRestCall(name: String): Details {
        return restTemplate.getForObject("/{name}/details", Details::class.java, name)!!
    }

}
```
:::

## RestClient 和 RestTemplate 的 HTTP 客户端检测 {#io.rest-client.clienthttprequestfactory}

Spring Boot 将根据应用程序类路径上可用的库自动检测要与 [`RestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient.html) 和 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html) 一起使用的 HTTP 客户端。
按优先级顺序，支持以下客户端：

1. Apache HttpClient
2. Jetty HttpClient
3. Reactor Netty HttpClient
4. JDK client (`java.net.http.HttpClient`)
5. Simple JDK client (`java.net.HttpURLConnection`)

如果类路径上有多个客户端可用且未提供全局配置，则使用最优先的客户端。

### 全局 HTTP 客户端配置 {#io.rest-client.clienthttprequestfactory.configuration}

如果自动检测的 HTTP 客户端不能满足你的需求，你可以使用 `spring.http.clients.imperative.factory` 属性来选择特定的工厂。
例如，如果你的类路径上有 Apache HttpClient，但你更喜欢 Jetty 的 [`HttpClient`](https://javadoc.jetty.org/jetty-12/org/eclipse/jetty/client/HttpClient.html)，你可以添加以下配置：

::: code-group
```properties [Properties]
spring.http.clients.imperative.factory=jetty
```

```yaml [YAML]
spring:
  http:
    clients:
      imperative:
        factory: jetty
```
:::

::: tip TIP
You can also use [global configuration properties](/spring/spring-boot/reference/io/rest-client#io.rest-client.global-configuration) which apply to all HTTP clients.
:::

For more complex customizations, you can use [`ClientHttpRequestFactoryBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/client/autoconfigure/ClientHttpRequestFactoryBuilderCustomizer.html) or declare your own [`ClientHttpRequestFactoryBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/client/ClientHttpRequestFactoryBuilder.html) bean which will cause auto-configuration to back off.
This can be useful when you need to customize some of the internals of the underlying HTTP library.

For example, the following will use a JDK client configured with a specific [`ProxySelector`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/net/ProxySelector.html):

::: code-group
```java [Java]
import java.net.ProxySelector;

import org.springframework.boot.http.client.ClientHttpRequestFactoryBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyClientHttpConfiguration {

	@Bean
	ClientHttpRequestFactoryBuilder<?> clientHttpRequestFactoryBuilder(ProxySelector proxySelector) {
		return ClientHttpRequestFactoryBuilder.jdk()
			.withHttpClientCustomizer((builder) -> builder.proxy(proxySelector));
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.http.client.ClientHttpRequestFactoryBuilder
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import java.net.ProxySelector

@Configuration(proxyBeanMethods = false)
class MyClientHttpConfiguration {

	@Bean
	fun clientHttpRequestFactoryBuilder(proxySelector: ProxySelector): ClientHttpRequestFactoryBuilder<*> {
		return ClientHttpRequestFactoryBuilder.jdk()
				.withHttpClientCustomizer { builder -> builder.proxy(proxySelector) }
	}

}
```
:::

## API 版本控制 {#io.rest-client.apiversioning}

`WebClient` 和 `RestClient` 都支持进行版本化的远程 HTTP 调用，以便 API 可以随时间演进。
通常这涉及发送 HTTP 头、查询参数或 URL 路径片段来指示应使用的 API 版本。

你可以使用 `WebClient.Builder` 或 `RestClient.Builder` 上的方法来配置 API 版本控制。

::: tip 提示
API 版本控制在服务器端也受支持。
有关详细信息，请参阅 [Spring MVC](/spring/spring-boot/reference/web/servlet#web.servlet.spring-mvc.api-versioning) 和 [Spring WebFlux](/spring/spring-boot/reference/web/reactive#web.reactive.webflux.api-versioning) 部分。
:::

::: info 注意
服务器端的 API 版本控制配置不会被考虑用于自动配置客户端。
需要使用 API 版本控制策略的客户端（通常用于测试）需要显式配置它。
:::

## HTTP Service 接口客户端 {#io.rest-client.httpservice}

除了直接使用 [`RestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient.html) 或 [`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html) 来调用 HTTP 服务外，还可以使用带注解的 Java 接口来调用它们。

HTTP Service 接口通过使用带有 [`@HttpExchange`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/service/annotation/HttpExchange.html) 注解的方法来定义服务契约，或者更常见的是使用特定于方法的变体（[`@GetExchange`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/service/annotation/GetExchange.html)、[`@PostExchange`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/service/annotation/PostExchange.html)、[`@DeleteExchange`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/service/annotation/DeleteExchange.html) 等）。

例如，以下代码定义了一个 “echo” API 的 HTTP Service，它将返回一个包含请求回显的 JSON 对象。

::: code-group
```java [Java]
import java.util.Map;

import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.service.annotation.HttpExchange;
import org.springframework.web.service.annotation.PostExchange;

@HttpExchange(url = "https://echo.zuplo.io")
public interface EchoService {

	@PostExchange
	Map<?, ?> echo(@RequestBody Map<String, String> message);

}
```

```kotlin [Kotlin]
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.service.annotation.HttpExchange
import org.springframework.web.service.annotation.PostExchange

@HttpExchange(url = "https://echo.zuplo.io")
interface EchoService {

	@PostExchange
	fun echo(@RequestBody message: Map<String, String>): Map<*, *>

}
```
:::

有关如何开发 HTTP Service 接口客户端的更多详细信息，请参阅 [Spring Framework 参考文档](https://docs.spring.io/spring-framework/reference/7.0/integration/rest-clients.html#rest-http-service-client)。

### 导入 HTTP Services {#io.rest-client.httpservice.importing}

要将 HTTP Service 接口用作客户端，你需要导入它。
实现此目的的一种方法是使用 [`@ImportHttpServices`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/service/registry/ImportHttpServices.html) 注解，通常在你的主应用程序类上。
你可以使用该注解来导入特定的类，或扫描特定包中要导入的类。

例如，以下配置将扫描 `com.example.myclients` 包中的 HTTP Service 接口：

::: code-group
```java [Java]
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.service.registry.ImportHttpServices;

@SpringBootApplication
@ImportHttpServices(basePackages = "com.example.myclients")
public class MyApplication {

	public static void main(String[] args) {
		SpringApplication.run(MyApplication.class, args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.web.service.registry.ImportHttpServices

@SpringBootApplication
@ImportHttpServices(basePackages = ["com.example.myclients"])
class MyApplication

fun main(args: Array<String>) {
	runApplication<MyApplication>(*args)
}
```
:::

### 服务客户端分组 {#io.rest-client.httpservice.groups}

在 [`@HttpExchange`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/service/annotation/HttpExchange.html) 注解中硬编码绝对 URL 通常在生产应用程序中并不理想。
相反，你通常希望在代码中为 HTTP Service 客户端提供一个逻辑名称，然后根据该名称从属性中查找 URL。

HTTP Service 客户端允许你通过将它们注册到命名分组中来实现这一点。
HTTP Service 分组是一组共享通用特性的 HTTP Service 接口的集合。

例如，我们可能想要定义一个 “echo” 分组，用于调用 `\https://echo.zuplo.io` 的 HTTP Service 客户端。

::: info 注意
HTTP Service 分组不仅可以用于定义 URL。
例如，你的分组可以定义连接超时和 SSL 设置。
你还可以将客户端自定义逻辑关联到分组，例如添加代码来插入所需的授权头。
:::

当使用 [`@ImportHttpServices`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/service/registry/ImportHttpServices.html) 时，你可以使用 `group` 属性将 HTTP Service 接口与分组关联。

例如，假设我们上面的示例以这样的方式组织，使得 `com.example.myclients` 包中的所有 HTTP Service 接口都属于 `echo` 分组。
我们首先从服务接口中删除硬编码的 URL：

::: code-group
```java [Java]
import java.util.Map;

import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.service.annotation.PostExchange;

public interface EchoService {

	@PostExchange
	Map<?, ?> echo(@RequestBody Map<String, String> message);

}
```

```kotlin [Kotlin]
import org.springframework.web.bind.annotation.RequestBody
import org.springframework.web.service.annotation.HttpExchange
import org.springframework.web.service.annotation.PostExchange

interface EchoService {

	@PostExchange
	fun echo(@RequestBody message: Map<String, String>): Map<*, *>

}
```
:::

然后我们可以这样写：

::: code-group
```java [Java]
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.service.registry.ImportHttpServices;

@SpringBootApplication
@ImportHttpServices(group = "echo", basePackages = "com.example.myclients")
public class MyApplication {

	public static void main(String[] args) {
		SpringApplication.run(MyApplication.class, args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.web.service.registry.ImportHttpServices

@SpringBootApplication
@ImportHttpServices(group = "echo", basePackages = ["com.example.myclients"])
class MyApplication

fun main(args: Array<String>) {
	runApplication<MyApplication>(*args)
}
```
:::

最后，我们可以使用 `base-url` 属性将 `echo` 分组链接到实际的 URL：

::: code-group
```properties [Properties]
spring.http.serviceclient.echo.base-url=https://echo.zuplo.io
```

```yaml [YAML]
spring:
  http:
    serviceclient:
      echo:
        base-url: "https://echo.zuplo.io"
```
:::

::: tip 提示
如果你不指定分组，HTTP Service 客户端将与名为 “default” 的分组关联。
:::

:::: info 注意
如果你在同一个包中有多个需要关联到不同分组的 HTTP Service 接口，你可以单独列出它们。
[`@ImportHttpServices`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/service/registry/ImportHttpServices.html) 是可重复的，`types` 属性允许你导入单独的类。

例如：

::: code-group
```java [Java]
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.service.registry.ImportHttpServices;

@SpringBootApplication
@ImportHttpServices(group = "echo", types = EchoService.class)
@ImportHttpServices(group = "other", types = OtherService.class)
public class MyApplication {

	public static void main(String[] args) {
		SpringApplication.run(MyApplication.class, args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.web.service.registry.ImportHttpServices

@SpringBootApplication
@ImportHttpServices(group = "echo", types = [EchoService::class])
@ImportHttpServices(group = "other", types = [OtherService::class])
class MyApplication

fun main(args: Array<String>) {
	runApplication<MyApplication>(*args)
}
```
:::
::::

### 配置属性 {#io.rest-client.httpservice.properties}

HTTP Services 的配置属性可以在 `spring.http.serviceclient.<group-name>` 下指定：

你可以使用属性来配置以下方面：

- 基础 URL。
- 应发送的任何默认头。
- API 版本控制配置。
- 重定向设置。
- Cookie 处理设置。
- 连接和读取超时。
- 要使用的 SSL bundle。

::: tip 提示
你还可以使用适用于所有 HTTP 客户端的[全局配置属性](/spring/spring-boot/reference/io/rest-client#io.rest-client.global-configuration)。
:::

例如，以下属性将：

- 配置所有 HTTP 客户端使用一秒的连接超时（除非另有覆盖）。

- 配置 “echo” 分组中的 HTTP Service 客户端：

  - 使用特定的基础 URL。
  - 具有一秒的连接超时。
  - 具有两秒的读取超时。

::: code-group
```properties [Properties]
spring.http.clients.connect-timeout=1s
spring.http.serviceclient.echo.base-url=https://echo.zuplo.io
spring.http.serviceclient.echo.connect-timeout=2s
spring.http.serviceclient.echo.read-timeout=2s
```

```yaml [YAML]
spring:
  http:
    clients:
      connect-timeout: 1s
    serviceclient:
      echo:
        base-url: "https://echo.zuplo.io"
        connect-timeout: 2s
        read-timeout: 2s
```
:::

### 自定义 {#io.rest-client.httpservice.customization}

如果你需要在基本属性之外自定义 HTTP Service 客户端，你可以使用 HTTP Service 分组配置器。
对于由 `RestClient` 支持的 HTTP Service 客户端，你可以声明一个实现 [`RestClientHttpServiceGroupConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/support/RestClientHttpServiceGroupConfigurer.html) 的 bean。
对于由 `WebClient` 支持的 HTTP Service 客户端，你可以声明一个实现 [`WebClientHttpServiceGroupConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/support/WebClientHttpServiceGroupConfigurer.html) 的 bean。

两者的工作方式相同，并且将由 Spring Boot 的自动配置自动应用。

例如，以下配置将添加一个分组自定义器，该自定义器向每个传出请求添加一个包含分组名称的 HTTP 头：

::: code-group
```java [Java]
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.support.RestClientHttpServiceGroupConfigurer;

@Configuration(proxyBeanMethods = false)
public class MyHttpServiceGroupConfiguration {

	@Bean
	RestClientHttpServiceGroupConfigurer myHttpServiceGroupConfigurer() {
		return (groups) -> groups.forEachClient((group, clientBuilder) -> {
			String groupName = group.name();
			clientBuilder.defaultHeader("service-group", groupName);
		});
	}

}
```

```kotlin [Kotlin]
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.web.client.support.RestClientHttpServiceGroupConfigurer

@Configuration(proxyBeanMethods = false)
class MyHttpServiceGroupConfiguration {

	@Bean
	fun myHttpServiceGroupConfigurer(): RestClientHttpServiceGroupConfigurer {
		return RestClientHttpServiceGroupConfigurer { groups ->
			groups.forEachClient { group, clientBuilder ->
				val groupName = group.name()
				clientBuilder.defaultHeader("service-group", groupName)
			}
		}
	}

}
```
:::

### 高级配置 {#io.rest-client.httpservice.advanced-configuration}

除了 [`@ImportHttpServices`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/service/registry/ImportHttpServices.html) 注解之外，Spring Framework 还提供了一个 [`AbstractHttpServiceRegistrar`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/service/registry/AbstractHttpServiceRegistrar.html) 类。
你可以 [`@Import`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Import.html) 此类的你自己的扩展来执行编程配置。
有关更多详细信息，请参阅 [Spring Framework 参考文档](https://docs.spring.io/spring-framework/reference/7.0/integration/rest-clients.html#rest-http-service-client-group-config)。

无论你使用哪种方法来注册 HTTP Service 客户端，Spring Boot 的支持都保持不变。

## 将全局配置应用于所有 HTTP 客户端 {#io.rest-client.global-configuration}

无论使用的底层技术是什么，所有 HTTP 客户端都有可以配置的通用设置。

这些包括：

- 连接超时。
- 读取超时。
- 如何处理 HTTP 重定向。
- 如何处理 HTTP cookie。
- 连接时应使用哪个 SSL bundle。

这些通用设置由 [`HttpClientSettings`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/client/HttpClientSettings.html) 类表示，该类可以传递给 [`ClientHttpConnectorBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/client/reactive/ClientHttpConnectorBuilder.html) 和 [`ClientHttpRequestFactoryBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/client/ClientHttpRequestFactoryBuilder.html) 的 `build(...)` 方法。

如果你想将相同的配置应用于所有自动配置的客户端，你可以使用 `spring.http.clients` 属性来实现：

::: code-group
```properties [Properties]
spring.http.clients.connect-timeout=2s
spring.http.clients.read-timeout=1s
spring.http.clients.redirects=dont-follow
spring.http.clients.cookie-handling=disable
```

```yaml [YAML]
spring:
  http:
    clients:
      connect-timeout: 2s
      read-timeout: 1s
      redirects: dont-follow
      cookie-handling: disable
```
:::

当未设置 `spring.http.clients.cookie-handling` 时，将使用底层 HTTP 客户端库的默认 cookie 处理方式。
这些默认值各不相同：例如，Apache HttpComponents 和 Jetty 客户端会存储 cookie 并在后续请求中发送它们，而 JDK 客户端会忽略它们。
当启用 cookie 处理时，每个底层 HTTP 客户端实例都使用自己的 cookie 存储。
Reactor Netty 和 `simple` 请求工厂不支持 cookie 处理，因此 `enable` 将在这些客户端上失败，而 `enable-when-possible` 将保持它们不变。

### InetAddress 过滤和 SSRF 防护 {#io.rest-client.global-configuration.inetaddress-filtering}

有时限制 HTTP 客户端允许调用的远程地址是有用的。
这种技术在加固你的应用程序以防止服务器端请求伪造（SSRF）攻击时特别有用。

要限制客户端可以调用的地址，你可以使用 [`InetAddressFilter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/client/InetAddressFilter.html)，它只允许对匹配过滤器的地址进行传出调用。
该过滤器是一个函数式接口，你可以创建自己的实现，或者使用便捷的工厂方法之一。

过滤器可以应用于你在构建客户端时使用的 [`HttpClientSettings`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/client/HttpClientSettings.html)：

::: code-group
```java [Java]
import org.springframework.boot.http.client.ClientHttpRequestFactoryBuilder;
import org.springframework.boot.http.client.HttpClientSettings;
import org.springframework.boot.http.client.InetAddressFilter;
import org.springframework.http.client.ClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class MyService {

	private final RestClient restClient;

	public MyService() {
		InetAddressFilter onlyExternalAddresses = InetAddressFilter.externalAddresses();
		HttpClientSettings settings = HttpClientSettings.defaults().withInetAddressFilter(onlyExternalAddresses);
		ClientHttpRequestFactory requestFactory = ClientHttpRequestFactoryBuilder.jdk().build(settings);
		this.restClient = RestClient.builder().requestFactory(requestFactory).baseUrl("https://example.org").build();
	}

	public Details someRestCall(String name) {
		return this.restClient.get().uri("/{name}/details", name).retrieve().body(Details.class);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.http.client.ClientHttpRequestFactoryBuilder
import org.springframework.boot.http.client.HttpClientSettings
import org.springframework.boot.http.client.InetAddressFilter
import org.springframework.http.client.ClientHttpRequestFactory
import org.springframework.stereotype.Service
import org.springframework.web.client.RestClient

@Service
class MyService {

	private val restClient: RestClient

	init {
		val onlyExternalAddresses = InetAddressFilter.externalAddresses()
		val settings = HttpClientSettings.defaults().withInetAddressFilter(onlyExternalAddresses)
		val requestFactory: ClientHttpRequestFactory = ClientHttpRequestFactoryBuilder.jdk().build(settings)
		restClient = RestClient.builder().requestFactory(requestFactory).baseUrl("https://example.org").build()
	}

	fun someRestCall(name: String?): Details {
		return restClient.get().uri("/{name}/details", name)
			.retrieve().body(Details::class.java)!!
	}

}
```
:::

或者，如果你想将其应用于所有自动配置的 HTTP 客户端构建器，你也可以将其定义为 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)：

::: code-group
```java [Java]
import org.springframework.boot.http.client.InetAddressFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyHttpClientConfiguration {

	@Bean
	public InetAddressFilter httpClientInetAddressFilter() {
		return InetAddressFilter.of("192.168.1.0/24").andNot("192.168.1.1", "192.168.1.10");
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.http.client.InetAddressFilter
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyHttpClientConfiguration {

	@Bean
	fun httpClientInetAddressFilter(): InetAddressFilter {
		return InetAddressFilter.of("192.168.1.0/24").andNot("192.168.1.1", "192.168.1.10")
	}

}
```
:::

::: info 注意
[`InetAddressFilter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/client/InetAddressFilter.html) 只能用于过滤源自你的 Spring Boot 应用程序的请求。
如果你的 HTTP 客户端配置为使用代理，例如如果你使用 Jetty HTTP Client 并配置了 [`HttpProxy`](https://javadoc.jetty.org/jetty-12/org/eclipse/jetty/client/HttpProxy.html)，该过滤器将不会限制代理代表你发出的调用。

这是因为 `InetAddressFilter` 只过滤 IP 地址。
当使用代理服务器时，请求的主机作为 HTTP 头发送，代理服务器执行 IP 解析。
如果使用负载均衡 DNS，Spring Boot 应用程序可能无法解析主机，或者可能获得与代理服务器不同的 IP 地址。

如果你使用代理，你应该在代理服务器本身上添加所需的限制。
在你的 Spring Boot 应用程序中，你可以使用 [`InetAddressFilter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/client/InetAddressFilter.html) 来确保只能访问代理服务器。
:::
