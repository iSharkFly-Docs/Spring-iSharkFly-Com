# 嵌入式 Web 服务器 {#howto.webserver}

每个 Spring Boot Web 应用程序都包含一个嵌入式 Web 服务器。
这个特性引出了许多操作指南问题，包括如何更换嵌入式服务器以及如何配置嵌入式服务器。
本节回答这些问题。

## 使用其他 Web 服务器 {#howto.webserver.use-another}

许多 Spring Boot starters 包含默认的嵌入式容器。

- 对于 Servlet 技术栈应用程序，`spring-boot-starter-web` 通过包含 `spring-boot-starter-tomcat` 来包含 Tomcat，但你可以使用 `spring-boot-starter-jetty` 代替。
- 对于响应式技术栈应用程序，`spring-boot-starter-webflux` 通过包含 `spring-boot-starter-reactor-netty` 来包含 Reactor Netty，但你可以使用 `spring-boot-starter-tomcat` 或 `spring-boot-starter-jetty` 代替。

当切换到不同的 HTTP 服务器时，你需要将默认依赖替换为你需要的依赖。
为了帮助这个过程，Spring Boot 为每个支持的 HTTP 服务器提供了一个单独的 starter。

以下示例展示了如何为 Spring MVC 排除 Tomcat 并包含 Jetty：

::: code-group
```xml [Maven]
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-webmvc</artifactId>
	<exclusions>
		<!-- Exclude the Tomcat dependency -->
		<exclusion>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-starter-tomcat</artifactId>
		</exclusion>
	</exclusions>
</dependency>
<!-- Use Jetty instead -->
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-jetty</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
	implementation('org.springframework.boot:spring-boot-starter-webmvc') {
		// Exclude the Tomcat dependency
		exclude group: 'org.springframework.boot', module: 'spring-boot-starter-tomcat'
	}
	// Use Jetty instead
	implementation "org.springframework.boot:spring-boot-starter-jetty"
}
```
:::

如果你正在创建 war 文件，你可以使用类似的方法，但你必须指明 provided 依赖：

::: code-group
```xml [Maven]
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-webmvc</artifactId>
	<exclusions>
		<!-- Exclude the Tomcat dependency -->
		<exclusion>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-starter-tomcat</artifactId>
		</exclusion>
	</exclusions>
</dependency>
<!-- Use Jetty instead -->
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-jetty</artifactId>
	<scope>provided</scope>
</dependency>
```

```gradle [Gradle]
dependencies {
	implementation('org.springframework.boot:spring-boot-starter-webmvc') {
		// Exclude the Tomcat dependency
		exclude group: 'org.springframework.boot', module: 'spring-boot-starter-tomcat'
	}
	// Use Jetty instead
	implementation "org.springframework.boot:spring-boot-starter-jetty"
	providedRuntime "org.springframework.boot:spring-boot-starter-jetty-runtime"
}
```
:::

## 禁用 Web 服务器 {#howto.webserver.disable}

如果你的类路径包含启动 Web 服务器所需的部分，Spring Boot 将自动启动它。
要禁用此行为，请在 `application.properties` 中配置 [`WebApplicationType`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/WebApplicationType.html)，如以下示例所示：

::: code-group
```properties [Properties]
spring.main.web-application-type=none
```

```yaml [YAML]
spring:
  main:
    web-application-type: "none"
```
:::

## 改变HTTP端口 {#howto.webserver.change-port}

在一个单独的应用中，主HTTP端口默认为`8080`，不过可以使用`server.port`设置（比如，在`application.properties`中或作为系统属性）。由于[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)值的宽松绑定，你也可以使用`SERVER_PORT`（比如，作为OS环境变量）。

要完全关闭 HTTP 端点但仍创建 [`WebApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/context/WebApplicationContext.html)，请使用 `server.port=-1`（这样做有时对测试很有用）。

更多详情，请参阅"Spring Boot 特性"部分的 [自定义嵌入式 Servlet 容器](/spring/spring-boot/reference/web/servlet#web.servlet.embedded-container.customizing)，或 [`ServerProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/autoconfigure/ServerProperties.html) 类。

## 使用随机未分配的HTTP端口 {#howto.webserver.use-random-port}

想扫描获取一个未使用的端口（使用操作系统本地端口以防冲突）可以设置`server.port=0`。

## 发现运行时的HTTP端口 {#howto.webserver.discover-port}

你可以从日志输出或通过 [`WebServerApplicationContext`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/context/WebServerApplicationContext.html) 的 [`WebServer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/WebServer.html) 访问服务器运行的端口。
获取该端口并确保它已初始化的最佳方式是添加一个类型为 `ApplicationListener<WebServerInitializedEvent>` 的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)，并在事件发布时从中提取容器。

使用`@SpringBootTest(webEnvironment=WebEnvironment.RANDOM_PORT)`进行测试时，你可以通过[`@LocalServerPort`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/web/server/LocalServerPort.html)注解将实际端口注入到字段中，例如：

::: code-group
```java [Java]
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.web.server.LocalServerPort;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class MyWebIntegrationTests {

	@LocalServerPort
	int port;

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment
import org.springframework.boot.test.web.server.LocalServerPort

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class MyWebIntegrationTests {

	@LocalServerPort
	var port = 0

	// ...

}
```
:::

::: info NOTE
[`@LocalServerPort`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/web/server/LocalServerPort.html)是`@Value("${local.server.port}")`的元数据，在常规的应用中不要尝试注入端口。正如我们看到的，该值只会在容器初始化后设置。相对于测试，应用代码回调处理的会更早（例如在该值实际可用之前）。
:::

## 针对测试 Web 服务器构建 URI {#howto.webserver.build-uri-test-web-server}

启动 [`WebServer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/WebServer.html) 的测试（如 `@SpringBootTest(webEnvironment=WebEnvironment.RANDOM_PORT)`）可以使用 [`LocalTestWebServer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/http/server/LocalTestWebServer.html) 获取有关运行中服务器的信息，如下例所示：

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.http.server.LocalTestWebServer;
import org.springframework.context.ApplicationContext;

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class MyWebIntegrationTests {

	@Autowired
	ApplicationContext context;

	// ...

	@Test
	void test() {
		String urlToTest = LocalTestWebServer.obtain(this.context).uri("/test");
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment
import org.springframework.boot.test.http.server.LocalTestWebServer
import org.springframework.context.ApplicationContext

@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class MyWebIntegrationTests(@Autowired val context: ApplicationContext) {

	// ...

	@Test
	fun test() {
		val urlToTest = LocalTestWebServer.obtain(this.context).uri("/test")
	}

}
```
:::

[`LocalTestWebServer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/http/server/LocalTestWebServer.html) 提供对合适的 [`UriBuilderFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/util/UriBuilderFactory.html) 的访问。
它也可以自定义以在应用程序的子路径上构建这样的实例。

## 启用 HTTP 响应压缩 {#howto.webserver.enable-response-compression}

Jetty、Tomcat 和 Reactor Netty 支持 HTTP 响应压缩。
可以在 `application.properties` 中启用，如下所示：

::: code-group
```properties [Properties]
server.compression.enabled=true
```

```yaml [YAML]
server:
  compression:
    enabled: true
```
:::

默认情况下，响应必须至少为 2048 字节才会执行压缩。
你可以通过设置 `server.compression.min-response-size` 属性来配置此行为。

默认情况下，只有当响应的内容类型是以下之一时才会被压缩：

- `text/html`
- `text/xml`
- `text/plain`
- `text/css`
- `text/javascript`
- `application/javascript`
- `application/json`
- `application/xml`

要配置将被压缩的 MIME 类型并替换默认值，请设置 `server.compression.mime-types` 属性。
要保留默认值并配置额外的 MIME 类型，请改为设置 `server.compression.additional-mime-types` 属性。

## 配置SSL {#howto.webserver.configure-ssl}

可以通过设置各种 `server.ssl.*` 属性来声明式配置 SSL，通常在 `application.properties` 或 `application.yaml` 中进行。
有关所有支持属性的详细信息，请参阅 [`Ssl`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/Ssl.html)。

以下示例展示了使用 Java KeyStore 文件设置 SSL 属性：

::: code-group
```properties [Properties]
server.port=8443
server.ssl.key-store=classpath:keystore.jks
server.ssl.key-store-password=secret
server.ssl.key-password=another-secret
```

```yaml [YAML]
server:
  port: 8443
  ssl:
    key-store: "classpath:keystore.jks"
    key-store-password: "secret"
    key-password: "another-secret"
```
:::

使用上述示例这样的配置意味着应用程序不再支持端口 8080 上的普通 HTTP 连接器。
Spring Boot 不支持通过 `application.properties` 同时配置 HTTP 连接器和 HTTPS 连接器。
如果你想同时拥有两者，需要通过编程方式配置其中一个。
我们建议使用 `application.properties` 配置 HTTPS，因为 HTTP 连接器更容易通过编程方式配置。

### 使用 PEM 编码文件 {#howto.webserver.configure-ssl.pem-files}

你可以使用 PEM 编码文件代替 Java KeyStore 文件。
应尽可能使用 PKCS#8 密钥文件。
PEM 编码的 PKCS#8 密钥文件以 `-----BEGIN PRIVATE KEY-----` 或 `-----BEGIN ENCRYPTED PRIVATE KEY-----` 头开始。

如果你的文件是其他格式，例如 PKCS#1（`-----BEGIN RSA PRIVATE KEY-----`）或 SEC 1（`-----BEGIN EC PRIVATE KEY-----`），可以使用 OpenSSL 将它们转换为 PKCS#8：

```shell
openssl pkcs8 -topk8 -nocrypt -in <input file> -out <output file>
```

以下示例展示了使用 PEM 编码的证书和私钥文件设置 SSL 属性：

::: code-group
```properties [Properties]
server.port=8443
server.ssl.certificate=classpath:my-cert.crt
server.ssl.certificate-private-key=classpath:my-cert.key
server.ssl.trust-certificate=classpath:ca-cert.crt
```

```yaml [YAML]
server:
  port: 8443
  ssl:
    certificate: "classpath:my-cert.crt"
    certificate-private-key: "classpath:my-cert.key"
    trust-certificate: "classpath:ca-cert.crt"
```
:::

### 使用 SSL Bundles {#howto.webserver.configure-ssl.bundles}

或者，可以在 [SSL bundle](/spring/spring-boot/reference/features/ssl) 中配置 SSL 信任材料，并按如下示例应用到 Web 服务器：

::: code-group
```properties [Properties]
server.port=8443
server.ssl.bundle=example
```

```yaml [YAML]
server:
  port: 8443
  ssl:
    bundle: "example"
```
:::

::: info 注意
`server.ssl.bundle` 属性不能与 `server.ssl` 下的单独 Java KeyStore 或 PEM 属性选项组合使用。

使用 bundle 时，`server.ssl.ciphers`、`server.ssl.enabled-protocols`、`server.ssl.protocol` 属性也会被忽略。
这些属性应该使用 `spring.ssl.bundle.<type>.<name>.options` 属性来定义。
:::

### 配置服务器名称指示（SNI） {#howto.webserver.configure-ssl.sni}

Tomcat 和 Netty 可以配置为对各个主机名使用唯一的 SSL 信任材料，以支持服务器名称指示（SNI）。
Jetty 不支持 SNI 配置，但如果提供多个证书，Jetty 可以[自动设置 SNI](https://eclipse.dev/jetty/documentation/jetty-12/operations-guide/index.html#og-protocols-ssl-sni)。

假设已经配置了名为 `web`、`web-alt1` 和 `web-alt2` 的 [SSL bundles](/spring/spring-boot/reference/features/ssl)，可以使用以下配置将每个 bundle 分配给嵌入式 Web 服务器提供服务的主机名：

::: code-group
```properties [Properties]
server.port=8443
server.ssl.bundle=web
server.ssl.server-name-bundles[0].server-name=alt1.example.com
server.ssl.server-name-bundles[0].bundle=web-alt1
server.ssl.server-name-bundles[1].server-name=alt2.example.com
server.ssl.server-name-bundles[1].bundle=web-alt2
```

```yaml [YAML]
server:
  port: 8443
  ssl:
    bundle: "web"
    server-name-bundles:
      - server-name: "alt1.example.com"
        bundle: "web-alt1"
      - server-name: "alt2.example.com"
        bundle: "web-alt2"
```
:::

使用 `server.ssl.bundle` 指定的 bundle 将用于默认主机，以及任何支持 SNI 的客户端。
如果配置了任何 `server.ssl.server-name-bundles`，则必须配置此默认 bundle。

## 配置 HTTP/2 {#howto.webserver.configure-http2}

你可以使用 `server.http2.enabled` 配置属性在 Spring Boot 应用程序中启用 HTTP/2 支持。
支持 `h2`（HTTP/2 over TLS）和 `h2c`（HTTP/2 over TCP）。
要使用 `h2`，还必须启用 SSL。
如果未启用 SSL，将使用 `h2c`。
例如，当你的应用程序[在代理服务器后运行](/spring/spring-boot/how-to/webserver#howto.webserver.use-behind-a-proxy-server)并由代理服务器执行 TLS 终止时，你可能想使用 `h2c`。

### Tomcat 中的 HTTP/2 {#howto.webserver.configure-http2.tomcat}

Spring Boot 默认附带 Tomcat 11.0.x，它开箱即用地支持 `h2c` 和 `h2`。
或者，如果主机操作系统上安装了该库及其依赖项，你可以使用 `libtcnative` 来支持 `h2`。

如果尚未添加，必须将库目录添加到 JVM 库路径。
你可以使用 JVM 参数来实现，例如 `-Djava.library.path=/usr/local/opt/tomcat-native/lib`。
更多信息请参阅 [官方 Tomcat 文档](https://tomcat.apache.org/tomcat-11.0-doc/apr.html)。

### Jetty 中的 HTTP/2 {#howto.webserver.configure-http2.jetty}

对于 HTTP/2 支持，Jetty 需要额外的 `org.eclipse.jetty.http2:jetty-http2-server` 依赖。
使用 `h2c` 不需要其他依赖。
要使用 `h2`，你还需要根据部署情况选择以下依赖之一：

- `org.eclipse.jetty:jetty-alpn-java-server` 使用 JDK 内置支持
- `org.eclipse.jetty:jetty-alpn-conscrypt-server` 和 [Conscrypt 库](https://www.conscrypt.org/)

### Reactor Netty 中的 HTTP/2 {#howto.webserver.configure-http2.netty}

`spring-boot-webflux-starter` 默认使用 Reactor Netty 作为服务器。
Reactor Netty 开箱即用地支持 `h2c` 和 `h2`。
为了获得最佳运行时性能，此服务器还支持使用原生库的 `h2`。
要启用此功能，你的应用程序需要有一个额外的依赖。

Spring Boot 管理 `io.netty:netty-tcnative-boringssl-static` "uber jar" 的版本，其中包含所有平台的原生库。
开发人员可以选择使用分类器仅导入所需的依赖项（参见 [Netty 官方文档](https://netty.io/wiki/forked-tomcat-native.html)）。

## 配置 Web 服务器 {#howto.webserver.configure}

通常，你应该首先考虑使用众多可用的配置键之一，通过在 `application.properties` 或 `application.yaml` 文件中添加新条目来自定义 Web 服务器。
参见 [发现外部属性的内置选项](/spring/spring-boot/how-to/properties-and-configuration#howto.properties-and-configuration.discover-build-in-options-for-external-properties)。
`server.*` 命名空间在这里非常有用，它包括 `server.tomcat.*`、`server.jetty.*` 等命名空间，用于服务器特定的功能。
参见 [常见应用程序属性](/spring/spring-boot/appendix/application-properties/) 列表。

前面的章节已经涵盖了许多常见用例，如压缩、SSL 或 HTTP/2。
但是，如果你的用例没有对应的配置键，你应该查看 [`WebServerFactoryCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/WebServerFactoryCustomizer.html)。
你可以声明这样一个组件并获得与你选择相关的服务器工厂的访问权限：你应该为所选的服务器（Tomcat、Jetty、Reactor Netty）和所选的 Web 技术栈（servlet 或 reactive）选择对应的变体。

以下示例适用于使用 `spring-boot-starter-web`（servlet 技术栈）的 Tomcat：

::: code-group
```java [Java]
import org.springframework.boot.tomcat.servlet.TomcatServletWebServerFactory;
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.stereotype.Component;

@Component
public class MyTomcatWebServerCustomizer implements WebServerFactoryCustomizer<TomcatServletWebServerFactory> {

	@Override
	public void customize(TomcatServletWebServerFactory factory) {
		// customize the factory here
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.tomcat.servlet.TomcatServletWebServerFactory
import org.springframework.boot.web.server.WebServerFactoryCustomizer
import org.springframework.stereotype.Component

@Component
class MyTomcatWebServerCustomizer : WebServerFactoryCustomizer<TomcatServletWebServerFactory> {

	override fun customize(factory: TomcatServletWebServerFactory) {
		// customize the factory here
	}

}
```
:::

::: info 注意
Spring Boot 在内部使用此基础设施来自动配置服务器。
自动配置的 [`WebServerFactoryCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/WebServerFactoryCustomizer.html) beans 的顺序为 `0`，除非有明确指定的顺序，否则将在任何用户定义的自定义器之前处理。
:::

一旦使用自定义器获得了 [`WebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/WebServerFactory.html) 的访问权限，你就可以使用它来配置特定部分，如连接器、服务器资源或服务器本身——所有这些都使用服务器特定的 API。

此外，Spring Boot 还提供了：

<a id="howto-configure-webserver-customizers"></a>

| Server | Servlet stack | Reactive stack |
| --- | --- | --- |
| Tomcat | [`TomcatServletWebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/tomcat/servlet/TomcatServletWebServerFactory.html) | [`TomcatReactiveWebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/tomcat/reactive/TomcatReactiveWebServerFactory.html) |
| Jetty | [`JettyServletWebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jetty/servlet/JettyServletWebServerFactory.html) | [`JettyReactiveWebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jetty/reactive/JettyReactiveWebServerFactory.html) |
| Reactor | N/A | [`NettyReactiveWebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/reactor/netty/NettyReactiveWebServerFactory.html) |

作为最后的手段，你也可以声明自己的 [`WebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/WebServerFactory.html) bean，它将覆盖 Spring Boot 提供的那个。
当你这样做时，自动配置的自定义器仍然会应用到你的自定义工厂上，所以要谨慎使用此选项。

## 为应用添加Servlet，Filter或Listener {#howto.webserver.add-servlet-filter-listener}

在 servlet 技术栈应用程序中，即使用 `spring-boot-starter-web` 的应用程序，有两种方式可以向应用程序添加 [`Servlet`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/Servlet.html)、[`Filter`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/Filter.html)、[`ServletContextListener`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/ServletContextListener.html) 以及 Servlet API 支持的其他监听器：

- [使用 Spring Bean 添加 Servlet、Filter 或 Listener](/spring/spring-boot/how-to/webserver#howto.webserver.add-servlet-filter-listener.spring-bean)
- [使用类路径扫描添加 Servlets、Filters 和 Listeners](/spring/spring-boot/how-to/webserver#howto.webserver.add-servlet-filter-listener.using-scanning)

### 使用 Spring Bean 添加 Servlet、Filter 或 Listener {#howto.webserver.add-servlet-filter-listener.spring-bean}

要使用 Spring bean 添加 [`Servlet`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/Servlet.html)、[`Filter`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/Filter.html) 或 servlet `*Listener`，你必须为其提供一个 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 定义。
当你想要注入配置或依赖项时，这样做非常有用。
但是，你必须非常小心它们不会导致过多其他 bean 的急切初始化，因为它们必须在应用程序生命周期的早期安装到容器中。
（例如，让它们依赖于 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 或 JPA 配置不是一个好主意。）
你可以通过在首次使用时懒惰地初始化 bean 而不是在初始化时来绕过这些限制。

对于 filters 和 servlets，你还可以通过添加 [`FilterRegistrationBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/servlet/FilterRegistrationBean.html) 或 [`ServletRegistrationBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/servlet/ServletRegistrationBean.html) 来代替或补充底层组件，以添加映射和初始化参数。
你也可以使用 [`@ServletRegistration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/servlet/ServletRegistration.html) 和 [`@FilterRegistration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/servlet/FilterRegistration.html) 作为 [`ServletRegistrationBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/servlet/ServletRegistrationBean.html) 和 [`FilterRegistrationBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/servlet/FilterRegistrationBean.html) 的基于注解的替代方案。

::: info 注意
如果在 filter 注册上未指定 `dispatcherType`，则使用 `REQUEST`。
这与 servlet 规范的默认调度器类型一致。
:::

与任何其他 Spring bean 一样，你可以定义 servlet filter beans 的顺序；请务必查看 [将 Servlets、Filters 和 Listeners 注册为 Spring Beans](/spring/spring-boot/reference/web/servlet#web.servlet.embedded-container.servlets-filters-listeners.beans) 部分。

#### 禁用 Servlet 或 Filter 的注册 {#howto.webserver.add-servlet-filter-listener.spring-bean.disable}

如 [前文所述](/spring/spring-boot/how-to/webserver#howto.webserver.add-servlet-filter-listener.spring-bean)，任何 [`Servlet`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/Servlet.html) 或 [`Filter`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/Filter.html) beans 都会自动注册到 servlet 容器。
要禁用特定 [`Filter`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/Filter.html) 或 [`Servlet`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/Servlet.html) bean 的注册，请为其创建一个注册 bean 并将其标记为禁用，如下例所示：

::: code-group
```java [Java]
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyFilterConfiguration {

	@Bean
	public FilterRegistrationBean<MyFilter> registration(MyFilter filter) {
		FilterRegistrationBean<MyFilter> registration = new FilterRegistrationBean<>(filter);
		registration.setEnabled(false);
		return registration;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.web.servlet.FilterRegistrationBean
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyFilterConfiguration {

	@Bean
	fun registration(filter: MyFilter): FilterRegistrationBean<MyFilter> {
		val registration = FilterRegistrationBean(filter)
		registration.isEnabled = false
		return registration
	}

}
```
:::

### 使用类路径扫描添加 Servlets、Filters 和 Listeners {#howto.webserver.add-servlet-filter-listener.using-scanning}

通过在 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类上添加 [`@ServletComponentScan`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/servlet/context/ServletComponentScan.html) 注解并指定包含要注册组件的包，可以将带有 [`@WebServlet`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/annotation/WebServlet.html)、[`@WebFilter`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/annotation/WebFilter.html) 和 [`@WebListener`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/annotation/WebListener.html) 注解的类自动注册到嵌入式 servlet 容器。
默认情况下，[`@ServletComponentScan`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/servlet/context/ServletComponentScan.html) 从被注解类所在的包开始扫描。

## 配置访问日志 {#howto.webserver.configure-access-logs}

可以通过各自的命名空间为 Tomcat 和 Jetty 配置访问日志。

通过相应的命令空间可以为Tomcat和Undertow配置访问日志，例如下面是为Tomcat配置的一个[自定义模式](https://tomcat.apache.org/tomcat-11.0-doc/config/valve.html#Access_Logging)的访问日志：

::: code-group
```properties [Properties]
server.tomcat.basedir=my-tomcat
server.tomcat.accesslog.enabled=true
server.tomcat.accesslog.pattern=%t %a %r %s (%D microseconds)
```

```yaml [YAML]
server:
  tomcat:
    basedir: "my-tomcat"
    accesslog:
      enabled: true
      pattern: "%t %a %r %s (%D microseconds)"
```
:::

::: info NOTE
日志默认路径为tomcat基础路径下的`logs`目录，该dir默认是个临时目录，所以你可能想改变Tomcat的base目录或为日志指定绝对路径。上述示例中，你可以在相对于应用工作目录的`my-tomcat/logs`访问到日志。
:::

最后，Jetty 的访问日志也可以按如下方式配置：

::: code-group
```properties [Properties]
server.jetty.accesslog.enabled=true
server.jetty.accesslog.filename=/var/log/jetty-access.log
```

```yaml [YAML]
server:
  jetty:
    accesslog:
      enabled: true
      filename: "/var/log/jetty-access.log"
```
:::

默认情况下，日志被重定向到 [`System.err`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/System.html#err)。
有关更多详细信息，请参阅 Jetty 文档。

## 在前端代理服务器后使用 {#howto.webserver.use-behind-a-proxy-server}

如果你的应用程序在代理、负载均衡器后面或在云中运行，请求信息（如主机、端口、协议等）可能会在传输过程中发生变化。
你的应用程序可能运行在 `10.10.10.10:8080` 上，但 HTTP 客户端应该只看到 `example.org`。

[RFC7239 "Forwarded Headers"](https://tools.ietf.org/html/rfc7239) 定义了 `Forwarded` HTTP 头；代理可以使用此头来提供有关原始请求的信息。
你可以配置应用程序读取这些头，并在创建链接时自动使用该信息，将它们通过 HTTP 302 响应、JSON 文档或 HTML 页面发送给客户端。
还有一些非标准头，如 `X-Forwarded-Host`、`X-Forwarded-Port`、`X-Forwarded-Proto`、`X-Forwarded-Ssl` 和 `X-Forwarded-Prefix`。

如果代理添加了常用的 `X-Forwarded-For` 和 `X-Forwarded-Proto` 头，将 `server.forward-headers-strategy` 设置为 `NATIVE` 就足以支持这些。
使用此选项，Web 服务器本身原生支持此功能；你可以查看它们的特定文档以了解具体行为。

如果这还不够，Spring Framework 为 servlet 技术栈提供了 [ForwardedHeaderFilter](https://docs.spring.io/spring-framework/reference/7.0/web/webmvc/filters.html#filters-forwarded-headers)，为响应式技术栈提供了 [ForwardedHeaderTransformer](https://docs.spring.io/spring-framework/reference/7.0/web/webflux/reactive-spring.html#webflux-forwarded-headers)。
你可以通过将 `server.forward-headers-strategy` 设置为 `FRAMEWORK` 在应用程序中使用它们。

::: tip 提示
如果你正在使用 Tomcat 并在代理处终止 SSL，应将 `server.tomcat.redirect-context-root` 设置为 `false`。
这允许在执行任何重定向之前遵守 `X-Forwarded-Proto` 头。
:::

::: info 注意
如果你的应用程序在[受支持的云平台](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/cloud/CloudPlatform.html#enum-constant-summary)中运行，`server.forward-headers-strategy` 属性默认为 `NATIVE`。
在所有其他情况下，它默认为 `NONE`。
:::

### 自定义Tomcat代理配置 {#howto.webserver.use-behind-a-proxy-server.tomcat}

如果使用的是Tomcat，你可以配置用于传输"forwarded"信息的headers名：

::: code-group
```properties [Properties]
server.tomcat.remoteip.remote-ip-header=x-your-remote-ip-header
server.tomcat.remoteip.protocol-header=x-your-protocol-header
```

```yaml [YAML]
server:
  tomcat:
    remoteip:
      remote-ip-header: "x-your-remote-ip-header"
      protocol-header: "x-your-protocol-header"
```
:::

Tomcat 还配置了一个正则表达式，用于匹配要信任的内部代理。
有关其默认值，请参阅附录中的 [`server.tomcat.remoteip.internal-proxies` 条目](/spring/spring-boot/appendix/application-properties/#application-properties.server.server.tomcat.remoteip.internal-proxies)。
你可以通过向 `application.properties` 添加条目来自定义 valve 的配置，如下例所示：

::: code-group
```properties [Properties]
server.tomcat.remoteip.internal-proxies=192\.168\.\d{1,3}\.\d{1,3}
```

```yaml [YAML]
server:
  tomcat:
    remoteip:
      internal-proxies: "192\\.168\\.\\d{1,3}\\.\\d{1,3}"
```
:::

::: info NOTE
将`internal-proxies`设置为空表示信任所有代理，不要在生产环境使用。
:::

你可以通过关闭自动配置（设置 `server.forward-headers-strategy=NONE`）并使用 [`WebServerFactoryCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/WebServerFactoryCustomizer.html) bean 添加新的 valve 实例来完全控制 Tomcat 的 [`RemoteIpValve`](https://tomcat.apache.org/tomcat-11.0-doc/api/org/apache/catalina/valves/RemoteIpValve.html) 配置。

## 启用Tomcat的多连接器 {#howto.webserver.enable-multiple-connectors}

### 启用Tomcat的多连接器 {#howto.webserver.enable-multiple-connectors.tomcat}

你可以向 [`TomcatServletWebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/tomcat/servlet/TomcatServletWebServerFactory.html) 添加 [`Connector`](https://tomcat.apache.org/tomcat-11.0-doc/api/org/apache/catalina/connector/Connector.html)，这可以允许多个连接器，包括 HTTP 和 HTTPS 连接器，如下例所示：

::: code-group
```java [Java]
import org.apache.catalina.connector.Connector;

import org.springframework.boot.tomcat.servlet.TomcatServletWebServerFactory;
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyTomcatConfiguration {

	@Bean
	public WebServerFactoryCustomizer<TomcatServletWebServerFactory> connectorCustomizer() {
		return (tomcat) -> tomcat.addAdditionalConnectors(createConnector());
	}

	private Connector createConnector() {
		Connector connector = new Connector("org.apache.coyote.http11.Http11NioProtocol");
		connector.setPort(8081);
		return connector;
	}

}
```

```kotlin [Kotlin]
import org.apache.catalina.connector.Connector
import org.springframework.boot.web.server.WebServerFactoryCustomizer
import org.springframework.boot.tomcat.servlet.TomcatServletWebServerFactory
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyTomcatConfiguration {

	@Bean
	fun connectorCustomizer(): WebServerFactoryCustomizer<TomcatServletWebServerFactory> {
		return WebServerFactoryCustomizer { tomcat: TomcatServletWebServerFactory ->
			tomcat.addAdditionalConnectors(createConnector())
		}
	}

	private fun createConnector(): Connector {
		val connector = Connector("org.apache.coyote.http11.Http11NioProtocol")
		connector.port = 8081
		return connector
	}

}
```
:::

### Jetty 的多连接器 {#howto.webserver.enable-multiple-connectors.jetty}

你可以通过在 [`ConfigurableJettyWebServerFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jetty/ConfigurableJettyWebServerFactory.html) 上添加 [`JettyServerCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jetty/JettyServerCustomizer.html) 来注册额外的 Jetty [`Connector`](https://javadoc.jetty.org/jetty-12/org/eclipse/jetty/server/Connector.html) 实例，如下例所示：

::: code-group
```java [Java]
import org.eclipse.jetty.server.ServerConnector;

import org.springframework.boot.jetty.ConfigurableJettyWebServerFactory;
import org.springframework.boot.web.server.WebServerFactoryCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyJettyConfiguration {

	@Bean
	public WebServerFactoryCustomizer<ConfigurableJettyWebServerFactory> connectorCustomizer() {
		return (jetty) -> jetty.addServerCustomizers((server) -> {
			ServerConnector connector = new ServerConnector(server);
			connector.setPort(8081);
			server.addConnector(connector);
		});
	}

}
```

```kotlin [Kotlin]
import org.eclipse.jetty.server.Server
import org.eclipse.jetty.server.ServerConnector
import org.springframework.boot.jetty.ConfigurableJettyWebServerFactory
import org.springframework.boot.jetty.JettyServerCustomizer
import org.springframework.boot.web.server.WebServerFactoryCustomizer
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyJettyConfiguration {

	@Bean
	fun connectorCustomizer(): WebServerFactoryCustomizer<ConfigurableJettyWebServerFactory> {
		return WebServerFactoryCustomizer { jetty: ConfigurableJettyWebServerFactory ->
			jetty.addServerCustomizers(JettyServerCustomizer { server: Server ->
				val connector = ServerConnector(server)
				connector.setPort(8081)
				server.addConnector(connector)
			})
		}
	}

}
```
:::

## 启用 Tomcat 的 MBean 注册表 {#howto.webserver.enable-tomcat-mbean-registry}

嵌入式 Tomcat 的 MBean 注册表默认是禁用的。
这最大限度地减少了 Tomcat 的内存占用。
如果你想使用 Tomcat 的 MBeans，例如让 Micrometer 可以使用它们来暴露指标，你必须使用 `server.tomcat.mbeanregistry.enabled` 属性来启用，如下例所示：

::: code-group
```properties [Properties]
server.tomcat.mbeanregistry.enabled=true
```

```yaml [YAML]
server:
  tomcat:
    mbeanregistry:
      enabled: true
```
:::

## 使用@ServerEndpoint创建WebSocket端点 {#howto.webserver.create-websocket-endpoints-using-serverendpoint}

如果想在使用内嵌容器的Spring Boot应用中使用[`@ServerEndpoint`](https://jakarta.ee/specifications/websocket/2.2/apidocs/server/jakarta/websocket/server/ServerEndpoint.html)，你需要声明一个单独的[`ServerEndpointExporter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/socket/server/standard/ServerEndpointExporter.html) [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)：

::: code-group
```java [Java]
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.server.standard.ServerEndpointExporter;

@Configuration(proxyBeanMethods = false)
public class MyWebSocketConfiguration {

	@Bean
	public ServerEndpointExporter serverEndpointExporter() {
		return new ServerEndpointExporter();
	}

}
```

```kotlin [Kotlin]
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.web.socket.server.standard.ServerEndpointExporter

@Configuration(proxyBeanMethods = false)
class MyWebSocketConfiguration {

	@Bean
	fun serverEndpointExporter(): ServerEndpointExporter {
		return ServerEndpointExporter()
	}

}
```
:::

该bean将使用底层的WebSocket容器注册任何被[`@ServerEndpoint`](https://jakarta.ee/specifications/websocket/2.2/apidocs/server/jakarta/websocket/server/ServerEndpoint.html)注解的beans。当部署到一个单独的servlet容器时，该角色将被一个servlet容器初始化方法执行，[`ServerEndpointExporter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/socket/server/standard/ServerEndpointExporter.html) bean也就不需要了。
