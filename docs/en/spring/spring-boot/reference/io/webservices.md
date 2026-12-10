# Web Services {#io.webservices}

Spring Boot 提供了 Web Services 自动配置，因此您只需定义 [`@Endpoint`](https://docs.spring.io/spring-ws/docs/5.0.4/api/org/springframework/ws/server/endpoint/annotation/Endpoint.html) Bean。

可以通过 `spring-boot-starter-webservices` 模块轻松访问 [Spring Web Services 功能](https://docs.spring.io/spring-ws/docs/5.0.4/reference/html)。

[`SimpleWsdl11Definition`](https://docs.spring.io/spring-ws/docs/5.0.4/api/org/springframework/ws/wsdl/wsdl11/SimpleWsdl11Definition.html) 和 [`SimpleXsdSchema`](https://docs.spring.io/spring-ws/docs/5.0.4/api/org/springframework/xml/xsd/SimpleXsdSchema.html) Bean 可以分别为您的 WSDL 和 XSD 自动创建。
为此，请配置它们的位置，如下例所示：

::: code-group
```properties [Properties]
spring.webservices.wsdl-locations=classpath:/wsdl
```

```yaml [YAML]
spring:
  webservices:
    wsdl-locations: "classpath:/wsdl"
```
:::

## 使用 WebServiceTemplate 调用 Web Services {#io.webservices.template}

如果需要从应用程序调用远程 Web Services，可以使用 [`WebServiceTemplate`](https://docs.spring.io/spring-ws/docs/5.0.4/reference/html#client-web-service-template) 类。
由于 [`WebServiceTemplate`](https://docs.spring.io/spring-ws/docs/5.0.4/api/org/springframework/ws/client/core/WebServiceTemplate.html) 实例在使用前通常需要自定义，因此 Spring Boot 不提供任何单独的自动配置 [`WebServiceTemplate`](https://docs.spring.io/spring-ws/docs/5.0.4/api/org/springframework/ws/client/core/WebServiceTemplate.html) Bean。
但是，它会自动配置 [`WebServiceTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webservices/client/WebServiceTemplateBuilder.html)，可用于在需要时创建 [`WebServiceTemplate`](https://docs.spring.io/spring-ws/docs/5.0.4/api/org/springframework/ws/client/core/WebServiceTemplate.html) 实例。

以下代码显示了一个典型示例：

::: code-group
```java [Java]
import org.springframework.boot.webservices.client.WebServiceTemplateBuilder;
import org.springframework.stereotype.Service;
import org.springframework.ws.client.core.WebServiceTemplate;
import org.springframework.ws.soap.client.core.SoapActionCallback;

@Service
public class MyService {

	private final WebServiceTemplate webServiceTemplate;

	public MyService(WebServiceTemplateBuilder webServiceTemplateBuilder) {
		this.webServiceTemplate = webServiceTemplateBuilder.build();
	}

	public SomeResponse someWsCall(SomeRequest detailsReq) {
		return (SomeResponse) this.webServiceTemplate.marshalSendAndReceive(detailsReq,
				new SoapActionCallback("https://ws.example.com/action"));
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.webservices.client.WebServiceTemplateBuilder
import org.springframework.stereotype.Service
import org.springframework.ws.client.core.WebServiceTemplate
import org.springframework.ws.soap.client.core.SoapActionCallback

@Service
class MyService(webServiceTemplateBuilder: WebServiceTemplateBuilder) {

	private val webServiceTemplate: WebServiceTemplate

	init {
		webServiceTemplate = webServiceTemplateBuilder.build()
	}

	fun someWsCall(detailsReq: SomeRequest): SomeResponse {
		return webServiceTemplate.marshalSendAndReceive(
			detailsReq,
			SoapActionCallback("https://ws.example.com/action")
		) as SomeResponse
	}

}
```
:::

默认情况下，[`WebServiceTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webservices/client/WebServiceTemplateBuilder.html) 使用类路径上可用的 HTTP 客户端库检测合适的基于 HTTP 的 [`WebServiceMessageSender`](https://docs.spring.io/spring-ws/docs/5.0.4/api/org/springframework/ws/transport/WebServiceMessageSender.html)。
您还可以为单个构建器自定义读取和连接超时，如下所示：

::: code-group
```java [Java]
import java.time.Duration;

import org.springframework.boot.http.client.HttpClientSettings;
import org.springframework.boot.webservices.client.WebServiceMessageSenderFactory;
import org.springframework.boot.webservices.client.WebServiceTemplateBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.ws.client.core.WebServiceTemplate;

@Configuration(proxyBeanMethods = false)
public class MyWebServiceTemplateConfiguration {

	@Bean
	public WebServiceTemplate webServiceTemplate(WebServiceTemplateBuilder builder) {
		HttpClientSettings settings = HttpClientSettings.defaults()
			.withConnectTimeout(Duration.ofSeconds(2))
			.withReadTimeout(Duration.ofSeconds(2));
		builder.httpMessageSenderFactory(WebServiceMessageSenderFactory.http(settings));
		return builder.build();
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.http.client.HttpClientSettings
import org.springframework.boot.webservices.client.WebServiceMessageSenderFactory
import org.springframework.boot.webservices.client.WebServiceTemplateBuilder
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.ws.client.core.WebServiceTemplate
import java.time.Duration

@Configuration(proxyBeanMethods = false)
class MyWebServiceTemplateConfiguration {

	@Bean
	fun webServiceTemplate(builder: WebServiceTemplateBuilder): WebServiceTemplate {
		val settings = HttpClientSettings.defaults()
				.withConnectTimeout(Duration.ofSeconds(2))
				.withReadTimeout(Duration.ofSeconds(2))
		builder.httpMessageSenderFactory(WebServiceMessageSenderFactory.http(settings))
		return builder.build()
	}

}
```
:::

::: tip 提示
如果未应用特定的模板自定义代码，您还可以更改使用的[全局 HTTP 客户端配置](/spring/spring-boot/reference/io/rest-client#io.rest-client.clienthttprequestfactory.configuration)。
:::
