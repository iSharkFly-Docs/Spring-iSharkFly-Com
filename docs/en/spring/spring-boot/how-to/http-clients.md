# HTTP 客户端 {#howto.http-clients}

Spring Boot 提供了许多与 HTTP 客户端配合使用的 starter。
本节回答与使用它们相关的问题。

## 配置 RestTemplate 使用代理 {#howto.http-clients.rest-template-proxy-configuration}

如 [RestTemplate 自定义](/spring/spring-boot/reference/io/rest-client#io.rest-client.resttemplate.customization)中所述，你可以使用 [`RestTemplateCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateCustomizer.html) 与 [`RestTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateBuilder.html) 来构建自定义的 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html)。
这是创建配置为使用代理的 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html) 的推荐方法。

代理配置的确切细节取决于所使用的底层客户端请求工厂。

## 配置 Reactor Netty WebClient 使用的 TcpClient {#howto.http-clients.webclient-reactor-netty-customization}

当 Reactor Netty 在类路径上时，会自动配置基于 Reactor Netty 的 [`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html)。
要自定义客户端的网络连接处理，请提供一个 [`ClientHttpConnector`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/client/reactive/ClientHttpConnector.html) bean。
以下示例配置了 60 秒连接超时并添加了 [`ReadTimeoutHandler`](https://netty.io/4.2/api/io/netty/handler/timeout/ReadTimeoutHandler.html)：

::: code-group
```java [Java]
import io.netty.channel.ChannelOption;
import io.netty.handler.timeout.ReadTimeoutHandler;
import reactor.netty.http.client.HttpClient;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.ReactorResourceFactory;
import org.springframework.http.client.reactive.ClientHttpConnector;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;

@Configuration(proxyBeanMethods = false)
public class MyReactorNettyClientConfiguration {

	@Bean
	ClientHttpConnector clientHttpConnector(ReactorResourceFactory resourceFactory) {
		HttpClient httpClient = HttpClient.create(resourceFactory.getConnectionProvider())
				.runOn(resourceFactory.getLoopResources())
				.option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 60000)
				.doOnConnected((connection) -> connection.addHandlerLast(new ReadTimeoutHandler(60)));
		return new ReactorClientHttpConnector(httpClient);
	}

}
```

```kotlin [Kotlin]
import io.netty.channel.ChannelOption
import io.netty.handler.timeout.ReadTimeoutHandler
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.http.client.reactive.ClientHttpConnector
import org.springframework.http.client.reactive.ReactorClientHttpConnector
import org.springframework.http.client.ReactorResourceFactory
import reactor.netty.http.client.HttpClient

@Configuration(proxyBeanMethods = false)
class MyReactorNettyClientConfiguration {

	@Bean
	fun clientHttpConnector(resourceFactory: ReactorResourceFactory): ClientHttpConnector {
		val httpClient = HttpClient.create(resourceFactory.connectionProvider)
			.runOn(resourceFactory.loopResources)
			.option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 60000)
			.doOnConnected { connection ->
				connection.addHandlerLast(ReadTimeoutHandler(60))
			}
		return ReactorClientHttpConnector(httpClient)
	}

}
```
:::

::: tip 提示
注意使用 [`ReactorResourceFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/client/ReactorResourceFactory.html) 来获取连接提供者和事件循环资源。
这确保了接收请求的服务器和发出请求的客户端之间高效地共享资源。
:::
