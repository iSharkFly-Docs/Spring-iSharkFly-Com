# gRPC {#io.grpc}

Google Remote Procedure Call (gRPC) 是一个高性能的 RPC 框架，支持使用二进制消息进行客户端-服务器通信。
Spring Boot 包含对开发和测试 gRPC 客户端和服务器应用程序的支持。

gRPC 使用的底层消息格式是 Protocol Buffers，它允许多种编程语言创建和使用消息。

## 服务定义 {#io.grpc.servicedefinitions}

要开发 gRPC 应用程序，首先需要一个 Protocol Buffers 服务定义文件。
`.proto` 文件定义了应用程序可以使用或提供的服务和消息。

以下是使用 [protocol buffers 语言 `proto3` 版本](https://protobuf.dev/programming-guides/proto3/)的典型 `.proto` 文件示例：

```protobuf
syntax = "proto3";

option java_package = "com.example.grpc.proto";
option java_multiple_files = true;

service HelloWorld {
    rpc SayHello (HelloRequest) returns (HelloReply) {}
}

message HelloRequest {
    string name = 1;
}

message HelloReply {
    string message = 1;
}
```

此文件定义了一个 `HelloWorld` 服务，该服务有一个方法接受 `HelloRequest` 消息并返回 `HelloReply` 消息。
`HelloRequest` 消息包含一个 `name` 字符串字段。
`HelloReply` 消息包含一个 `message` 字符串字段。

除了 `java_package` 和 `java_multiple_files` 选项外，`.proto` 文件中没有任何特定于 Java 编程语言的内容。

### 生成 Java 代码 {#io.grpc.servicedefinitions.generatingjavacode}

由于 `.proto` 文件与语言无关，我们需要一个过程将它们转换为可用的 Java 代码。
然后，我们可以使用生成的代码来调用正在运行的服务的远程过程调用，或者自己实现服务以供他人调用。

您用于生成代码的确切过程将取决于您的构建系统。
Spring Boot 支持 Maven 和 Gradle protobuf 插件，但您可以自由使用最适合您的任何解决方案。

#### 使用Maven插件运行 {#io.grpc.servicedefinitions.generatingjavacode.maven}

Spring Boot 包含对 `io.github.ascopes:protobuf-maven-plugin` Maven 插件的依赖管理。
如果您使用 `spring-boot-starter-parent` POM，您还将获得合理的开箱即用配置。

以下显示了使用该插件的典型 Maven POM 文件：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
	xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
	<modelVersion>4.0.0</modelVersion>
    <parent>
		<groupId>org.springframework.boot</groupId>
		<artifactId>spring-boot-starter-parent</artifactId>
		<version>4.1.3</version>
	</parent>
	<groupId>com.example</groupId>
	<artifactId>myproject</artifactId>
	<version>0.0.1-SNAPSHOT</version>

	<build>
		<plugins>
			<plugin>
				<groupId>io.github.ascopes</groupId>
				<artifactId>protobuf-maven-plugin</artifactId>
			</plugin>
			<plugin>
				<groupId>org.springframework.boot</groupId>
				<artifactId>spring-boot-maven-plugin</artifactId>
			</plugin>
		</plugins>
	</build>

</project>
```

由于上面的 POM 继承自 `spring-boot-starter-parent`，您将获得以下内容：

- `protoc` 版本的配置。
- `binary-maven` 插件的配置。
- `generate` 目标的执行配置。

`.proto` 文件应添加到 `src/main/proto`。

::: tip 提示
如果您不使用 `spring-boot-starter-parent`，或者想直接配置插件，请参阅 [protobuf-maven-plugin 文档](https://ascopes.github.io/protobuf-maven-plugin)。
如果您使用 Spring Boot 的依赖管理，`${protobuf-java.version}` 和 `${grpc-java.version}` 属性将很有用。
:::

#### 使用Gradle插件运行 {#io.grpc.servicedefinitions.generatingjavacode.gradle}

Spring Boot 包含对 `com.google.protobuf:protobuf-gradle-plugin` Gradle 插件的依赖管理。
此外，`spring-boot-gradle-plugin` 将响应 protobuf 插件的存在并适当地配置它。

以下显示了使用该插件的典型 Gradle 文件：

```gradle
plugins {
	id 'java'
	id 'org.springframework.boot' version '4.1.3'
	id 'io.spring.dependency-management' version '1.1.7'
	id 'com.google.protobuf' version '0.9.6'
}

group = 'com.example'
version = '0.0.1-SNAPSHOT'

java {
	toolchain {
		languageVersion = JavaLanguageVersion.of(17)
	}
}

repositories {
	mavenCentral()
}

protobuf {
	plugins {
		grpc {}
	}
}
```

`org.springframework.boot` 插件响应 `com.google.protobuf` 插件并配置 `protoc` 及其版本。
此外，由于 `protobuf` 扩展已配置为使用 `grpc` 插件，`org.springframework.boot` 插件还配置 `protoc-gen-grpc-java` 及其版本。

`.proto` 文件应添加到 `src/main/proto`。

::: tip 提示
如果您不使用 `org.springframework.boot` 插件，或者想直接配置插件，请参阅 [protobuf-gradle-plugin 文档](https://github.com/google/protobuf-gradle-plugin)。
:::

## 编写 gRPC 服务器应用程序 {#io.grpc.server}

Spring Boot 提供了 `spring-boot-grpc-server` 模块和 `spring-boot-starter-grpc-server` 启动器 POM，可用于服务器应用程序。

要编写实际的服务器代码，您需要扩展从 `.proto` 文件生成的一个或多个基类，并将它们公开为 Spring Bean。
Spring gRPC 将自动将实现 [`BindableService`](https://javadoc.io/doc/io.grpc/grpc-api/1.84.1/io/grpc/BindableService.html) 的任何 Bean 作为 gRPC 服务器公开。
由于所有 `.proto` 生成的类都实现了 [`BindableService`](https://javadoc.io/doc/io.grpc/grpc-api/1.84.1/io/grpc/BindableService.html)，将它们添加为 Bean 就足以通过 gRPC 公开它们。

::: tip 提示
更多详情，请参阅 [Spring gRPC 文档](https://docs.spring.io/spring-grpc/reference/1.1/server.html#_create_a_grpc_service)。
:::

以下示例展示了如何实现上面 `.proto` 文件中的 `HelloWorld` 服务。
在此示例中，我们使用 [`@GrpcService`](https://docs.spring.io/spring-grpc/reference/1.1/api/java//org/springframework/grpc/server/service/GrpcService.html) 注解，并假设代码位于将被组件扫描拾取的包中：

::: code-group
```java [Java]
import io.grpc.stub.StreamObserver;

import org.springframework.grpc.server.service.GrpcService;

@GrpcService
public class MyHelloWorldService extends HelloWorldGrpc.HelloWorldImplBase {

	@Override
	public void sayHello(HelloRequest request, StreamObserver<HelloReply> responseObserver) {
		String message = "Hello '%s'".formatted(request.getName());
		HelloReply reply = HelloReply.newBuilder().setMessage(message).build();
		responseObserver.onNext(reply);
		responseObserver.onCompleted();
	}

}
```

```kotlin [Kotlin]
import io.grpc.stub.StreamObserver
import org.springframework.grpc.server.service.GrpcService

@GrpcService
class MyHelloWorldService : HelloWorldGrpc.HelloWorldImplBase() {

	override fun sayHello(request: HelloRequest, responseObserver: StreamObserver<HelloReply>) {
		val message = "Hello '${request.getName()}'"
		val reply = HelloReply.newBuilder().setMessage(message).build()
		responseObserver.onNext(reply)
		responseObserver.onCompleted()
	}

}
```
:::

如果应用程序使用 `spring-boot-starter-grpc-server`，则将使用 Netty 作为服务器实现，监听端口 `9090`。

您可以使用 [grpcurl](https://github.com/fullstorydev/grpcurl) 测试您的应用程序：

```shell
$ grpcurl -d '{"name":"Spring"}' -plaintext localhost:9090 HelloWorld.SayHello
```

```json
{
  "message": "Hello 'Spring'"
}
```

### 切换到 Netty Shaded 服务器 {#io.grpc.server.netty-shaded}

如果您发现 `spring-boot-starter-grpc-server` 启动器 POM 提供的 Netty 版本与您使用的其他库不兼容，可以切换到”shaded”版本。

要切换，您可以排除 `io.grpc:grpc-netty` 并包含 `io.grpc:grpc-netty-shaded`。
例如：

::: code-group
```xml [Maven]
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-grpc-server</artifactId>
	<exclusions>
		<!-- Exclude the gRPC Netty dependency -->
		<exclusion>
			<groupId>io.grpc</groupId>
			<artifactId>grpc-netty</artifactId>
		</exclusion>
	</exclusions>
</dependency>
<!-- Use gRPC Netty Shaded instead -->
<dependency>
	<groupId>io.grpc</groupId>
	<artifactId>grpc-netty-shaded</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
	implementation('org.springframework.boot:spring-boot-starter-grpc-server') {
		// Exclude the gRPC Netty dependency
		exclude group: 'io.grpc', module: 'grpc-netty'
	}
	// Use gRPC Netty Shaded instead
	implementation "io.grpc:grpc-netty-shaded"
}
```
:::

### 切换到 Servlet 容器 {#io.grpc.server.servlet}

可以使用常规 Servlet 容器（如 Tomcat）而不是 Netty 来公开 gRPC 服务。
为此，您的 Servlet 容器必须配置为支持 HTTP/2。

要切换到 Servlet gRPC 实现，您可以排除 `io.grpc:grpc-netty` 并包含 `io.grpc:grpc-servlet-jakarta`。
例如：

::: code-group
```xml [Maven]
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-webmvc</artifactId>
</dependency>
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-grpc-server</artifactId>
	<exclusions>
		<!-- Exclude the gRPC Netty dependency -->
		<exclusion>
			<groupId>io.grpc</groupId>
			<artifactId>grpc-netty</artifactId>
		</exclusion>
	</exclusions>
</dependency>
<!-- Use gRPC Servlet Jakarta instead -->
<dependency>
	<groupId>io.grpc</groupId>
	<artifactId>grpc-servlet-jakarta</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
	implementation('org.springframework.boot:spring-boot-starter-webmvc')
	implementation('org.springframework.boot:spring-boot-starter-grpc-server') {
		// Exclude the gRPC Netty dependency
		exclude group: 'io.grpc', module: 'grpc-netty'
	}
	// Use gRPC Servlet Jakarta instead
	implementation "io.grpc:grpc-servlet-jakarta"
}
```
:::

::: tip 提示
请记住包含 Servlet 容器依赖项（例如 `spring-boot-starter-tomcat`），并将 `server.http2.enabled` 设置为 `true`。
:::

::: info 注意
使用 servlet 容器时，某些 gRPC 服务器配置属性不相关，将被忽略。
例如，`spring.grpc.server.port` 被忽略，因为 `server.port` 用于设置 Web 服务器端口。
:::

### SSL 支持 {#io.grpc.server.ssl}

可以使用 SSL bundles 为 `grpc-netty` 和 `grpc-netty-shaded` 服务器配置 SSL。
有关如何声明 SSL bundle 的详细信息，请参阅 [SSL 核心文档](/spring/spring-boot/reference/features/ssl)。

定义 bundle 后，您可以在 gRPC 服务器应用程序中使用以下属性来使用它：

::: code-group
```properties [Properties]
spring.grpc.server.ssl.bundle=mysslbundle
```

```yaml [YAML]
spring:
  grpc:
    server:
      ssl:
        bundle: mysslbundle
```
:::

还可以通过将 `spring.grpc.server.ssl.client-auth` 设置为 `optional` 或 `require` 来配置客户端身份验证。

::: tip 提示
要临时禁用服务器 SSL 支持（例如，为了方便测试），请将 `spring.grpc.server.ssl.enabled` 设置为 `false`。
:::

### 使用进程内服务器 {#io.grpc.server.in-process}

您可以通过在类路径中包含 `io.grpc:grpc-inprocess` 依赖项并定义 `spring.grpc.server.inprocess.name` 属性来运行进程内服务器。
在此模式下，除了常规服务器工厂外，还会自动配置进程内服务器工厂。

您提供的名称可以作为客户端通道目标使用，格式为 `in-process:<name>`。

### 反射 {#io.grpc.server.reflection}

当可用时，Spring Boot 将自动配置 [gRPC 反射服务](https://grpc.io/docs/guides/reflection/)。
这允许客户端浏览您服务的元数据并下载其 `.proto` 文件。

反射服务位于 `io.grpc:grpc-services` 库中，这是一个可选依赖项。
您需要将该依赖项添加到您的项目中，自动配置才能生效。

::: tip 提示
如果您有 `io.grpc:grpc-services` 库但不希望自动配置反射，可以将 `spring.grpc.server.reflection.enabled` 设置为 `false`。
:::

### 服务器健康 {#io.grpc.server.health}

gRPC 服务器可以使用标准服务 API ([health/v1](https://github.com/grpc/grpc-proto/blob/master/grpc/health/v1/health.proto)) 提供健康信息。
这允许客户端检查您服务器服务的健康状况并适当地路由流量。

Spring Boot 在其自己的 `spring-boot-health` 模块和标准 gRPC 健康服务之间提供了桥梁。
只要 `io.grpc:grpc-services` 和 `org.springframework.boot:spring-boot-health` 模块在您的类路径中，就会提供健康信息。

::: tip 提示
如果您不希望公开健康指标，可以将 `spring.grpc.server.health.enabled` 设置为 `false`。
:::

#### 服务特定健康映射 {#io.grpc.server.health.service-mappings}

默认情况下，使用所有可用的健康指标为整体服务器状态（`””`）提供健康信息。

也可以通过仅包含健康指标的子集来为特定服务提供细粒度的健康信息。
还可以按服务定义自定义映射和排序规则。

例如，以下配置将仅使用 `db` 和 `redis` 指标为”myservice”提供健康信息。

::: code-group
```properties [Properties]
spring.grpc.server.health.service.myservice.include[0]=db
spring.grpc.server.health.service.myservice.include[1]=redis
```

```yaml [YAML]
spring:
  grpc:
    server:
      health:
        service:
          myservice:
            include:
            - db
            - redis
```
:::

::: tip 提示
如果您只想提供服务特定的健康信息，可以将 `spring.grpc.server.health.include-overall-health` 设置为 `false` 以禁用整体服务器状态健康。
:::

#### 推送配置 {#io.grpc.server.health.push}

与基于 Web 的健康检查不同，gRPC 健康信息是定期推送而不是拉取的。
默认情况下，第一次健康推送发生在应用程序启动后 5 秒，然后每隔 5 秒进行一次。

要微调此行为，可以使用以下属性：

::: code-group
```properties [Properties]
spring.grpc.server.health.schedule.period=5m
spring.grpc.server.health.schedule.delay=2s
```

```yaml [YAML]
spring:
  grpc:
    server:
      health:
        schedule:
          period: 5m
          delay: 2s
```
:::

::: tip 提示
如果您想以其他方式发送健康更新，也可以将 `spring.grpc.server.health.schedule.enabled` 设置为 `false`。
:::

### 保护 gRPC 服务器应用程序 {#io.grpc.server.security}

#### 基于 Netty 的服务器 {#io.grpc.server.security.netty}

Spring gRPC 包含的功能允许您使用 Spring Security 以声明方式保护基于 Netty 的服务器应用程序。
这遵循与保护常规 Web 应用程序类似的模式。

Spring Boot 为 [`GrpcSecurity`](https://docs.spring.io/spring-grpc/reference/1.1/api/java//org/springframework/grpc/server/security/GrpcSecurity.html) 和 [`SecurityGrpcExceptionHandler`](https://docs.spring.io/spring-grpc/reference/1.1/api/java//org/springframework/grpc/server/security/SecurityGrpcExceptionHandler.html) Bean 提供自动配置。
通常，gRPC 应用程序然后通过在 gRPC 服务 Bean 上使用 [`@PreAuthorize`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/access/prepost/PreAuthorize.html) 注解或 [`AuthenticationProcessInterceptor`](https://docs.spring.io/spring-grpc/reference/1.1/api/java//org/springframework/grpc/server/security/AuthenticationProcessInterceptor.html) Bean 来保护。

更多详情，请参阅 [Spring gRPC 文档](https://docs.spring.io/spring-grpc/reference/1.1/server.html#_declarative_security_with_spring_security)。

#### 基于 Servlet 容器的服务器 {#io.grpc.server.security.servlet}

如果您的 gRPC 服务器[在标准 Servlet 容器内运行](/spring/spring-boot/reference/web/servlet)，您可以使用典型的 [Web 安全配置](/spring/spring-boot/reference/web/spring-security#web.security.spring-mvc)来保护您的应用程序。
Spring Boot 将自动配置 [`GrpcServerExecutorProvider`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/grpc/server/autoconfigure/GrpcServerExecutorProvider.html) 和 [`SecurityContextServerInterceptor`](https://docs.spring.io/spring-grpc/reference/1.1/api/java//org/springframework/grpc/server/security/SecurityContextServerInterceptor.html) Bean 以确保 Spring Security 正常工作。

跨站请求伪造 (CSRF) 保护与 gRPC 协议不兼容，默认情况下将为所有 gRPC 请求禁用。
如果您更喜欢配置自己的 CSRF 保护，可以通过将 `spring.grpc.server.security.csrf.enabled` 设置为 `false` 来关闭此功能。

为了帮助手动安全配置，Spring Boot 为 gRPC 服务提供了请求匹配器。
匹配器可用于 servlet 和 reactive 技术栈。
例如，以下配置将包括所有 gRPC 服务，但”special”除外。

::: code-group
```java [Java]
import org.springframework.boot.grpc.server.autoconfigure.security.web.servlet.GrpcRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

import static org.springframework.security.config.Customizer.withDefaults;

@Configuration(proxyBeanMethods = false)
public class MySecurityConfiguration {

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) {
		http.securityMatcher(GrpcRequest.toAnyService().excluding("special"));
		http.authorizeHttpRequests((requests) -> requests.anyRequest().hasRole("GRPC_ADMIN"));
		http.httpBasic(withDefaults());
		return http.build();
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.grpc.server.autoconfigure.security.web.servlet.GrpcRequest
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.config.Customizer.withDefaults
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.web.SecurityFilterChain

@Configuration(proxyBeanMethods = false)
class MySecurityConfiguration {

	@Bean
	fun securityFilterChain(http: HttpSecurity): SecurityFilterChain {
		http.securityMatcher(GrpcRequest.toAnyService().excluding("special"))
		http.authorizeHttpRequests { requests -> requests.anyRequest().hasRole("GRPC_ADMIN") }
		http.httpBasic(withDefaults())
		return http.build()
	}

}
```
:::

::: info 注意
对于 reactive 匹配器，请使用 [`org.springframework.boot.grpc.server.autoconfigure.security.web.reactive.GrpcRequest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/grpc/server/autoconfigure/security/web/reactive/GrpcRequest.html)。
:::

#### 资源服务器 {#io.grpc.server.security.oauth-resource-server}

[OAuth2](https://oauth.net/2/) 是一个广泛使用的授权框架。
Spring Boot 的 OAuth2 资源服务器支持与 gRPC 兼容，可以按照通常的方式进行配置。

有关如何配置 OAuth2 资源服务器以与 gRPC 服务器应用程序一起使用的详细信息，请参阅”安全”下的 [“OAuth2” 部分](/spring/spring-boot/reference/security/oauth2#security.oauth2.server)。

### 可观测性 {#io.grpc.server.observability}

当 Micrometer 可用时，Spring Boot 提供 [`ObservationGrpcServerInterceptor`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/binder/grpc/ObservationGrpcServerInterceptor.html) 的自动配置。
此拦截器为您的 gRPC 服务器应用程序提供可观测性。

当 Micrometer Tracing 也可用时，观测携带跟踪上下文和在传入 gRPC 元数据中找到的任何 [baggage](/spring/spring-boot/reference/actuator/tracing#actuator.micrometer-tracing.baggage)。
这包括 W3C `baggage` 头以及 `management.tracing.baggage.remote-fields` 中列出的各个元数据键，因此不需要额外的拦截器来通过 gRPC 传播 baggage。

::: info 注意
拦截器由 `micrometer-core` 提供，因此仅当该依赖项在类路径上时才会自动配置（例如通过 `spring-boot-starter-actuator`）。
:::

::: tip 提示
如果您使用 Micrometer，但不想将其用于 gRPC，可以将 `spring.grpc.server.observation.enabled` 设置为 `false`。
:::

## 编写 gRPC 客户端应用程序 {#io.grpc.client}

Spring Boot 提供了 `spring-boot-grpc-client` 模块和 `spring-boot-starter-grpc-client` 启动器 POM，可用于客户端应用程序。

客户端可以通过导入从其 `.proto` 文件生成的一个或多个”stub”类来调用远程 gRPC 服务。
您可以使用 [`@ImportGrpcClients`](https://docs.spring.io/spring-grpc/reference/1.1/api/java//org/springframework/grpc/client/ImportGrpcClients.html) 注解来导入要使用的 stub 类。

每个导入都包含一个 `target`，它可以是逻辑通道名称，也可以是远程服务器的基本 URL。
我们通常建议使用通道名称而不是硬编码目标。

以下是典型的示例：

::: code-group
```java [Java]
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.grpc.client.ImportGrpcClients;

@SpringBootApplication(proxyBeanMethods = false)
@ImportGrpcClients(target = "hello", types = HelloWorldGrpc.HelloWorldBlockingStub.class)
public class MyApplication {

	public static void main(String[] args) {
		SpringApplication.run(MyApplication.class, args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.grpc.client.ImportGrpcClients

@SpringBootApplication(proxyBeanMethods = false)
@ImportGrpcClients(target = "hello", types = [HelloWorldGrpc.HelloWorldBlockingStub::class])
class MyApplication

fun main(args: Array<String>) {
	runApplication<MyApplication>(*args)
}
```
:::

::: info 注意
如果您不指定 `target`，则使用”default”。
:::

::: tip 提示
您可以使用 [`@ImportGrpcClients`](https://docs.spring.io/spring-grpc/reference/1.1/api/java//org/springframework/grpc/client/ImportGrpcClients.html) 的 `basePackageClasses` 或 `basePackages` 属性来导入给定包中的所有 stub。
:::

### 通道属性 {#io.grpc.client.channel-properties}

当 [`@ImportGrpcClients`](https://docs.spring.io/spring-grpc/reference/1.1/api/java//org/springframework/grpc/client/ImportGrpcClients.html) 的 `target` 属性使用逻辑通道名称时，您需要提供一些属性，以便 Spring Boot 可以找到要调用的实际 gRPC 服务器。

为此，您可以使用 `spring.grpc.client.channel.<name>.*` 属性添加条目。
通常，您将配置实际的真实 `target`，以及任何其他特定于通道的设置。

例如，以下配置将 `myservice` 配置为使用真实目标 `static://grpc.example.com:9090`。
它还更改了保活超时和允许的最大消息大小：

::: code-group
```properties [Properties]
spring.grpc.client.channel.myservice.target=static://grpc.example.com:9090
spring.grpc.client.channel.myservice.keepalive.timeout=40s
spring.grpc.client.channel.myservice.inbound.message.max-size=8MB
```

```yaml [YAML]
spring:
  grpc:
    client:
      channel:
        myservice:
          target: static://grpc.example.com:9090
          keepalive:
            timeout: 40s
          inbound:
            message:
              max-size: 8MB
```
:::

### 使用 Stub Bean {#io.grpc.client.stub-beans}

有了 [`@ImportGrpcClients`](https://docs.spring.io/spring-grpc/reference/1.1/api/java//org/springframework/grpc/client/ImportGrpcClients.html) 注解和您编写的属性，您可以像使用任何其他 Bean 一样使用 stub。

例如，以下是将 `HelloWorldBlockingStub` 注入到 `ApplicationRunner` Bean 中：

::: code-group
```java [Java]
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.docs.io.grpc.client.stubbeans.HelloWorldGrpc.HelloWorldBlockingStub;
import org.springframework.stereotype.Component;

@Component
class MyApplicationRunner implements ApplicationRunner {

	private final HelloWorldBlockingStub helloStub;

	MyApplicationRunner(HelloWorldGrpc.HelloWorldBlockingStub helloStub) {
		this.helloStub = helloStub;
	}

	@Override
	public void run(ApplicationArguments args) throws Exception {
		HelloRequest request = HelloRequest.newBuilder().setName("Spring").build();
		HelloReply reply = this.helloStub.sayHello(request);
		System.out.println(reply.getMessage());
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.ApplicationArguments
import org.springframework.boot.ApplicationRunner
import org.springframework.stereotype.Component

@Component
class MyApplicationRunner(val helloStub: HelloWorldGrpc.HelloWorldBlockingStub) : ApplicationRunner {

	override fun run(args: ApplicationArguments) {
		val request = HelloRequest.newBuilder().setName("Spring").build()
		val reply: HelloReply = helloStub.sayHello(request)
		println(reply.getMessage())
	}

}
```
:::

### 切换到 Netty Shaded 客户端传输 {#io.grpc.client.netty-shaded}

在底层，远程 gRPC 网络调用是使用 Netty 进行的。
如果您发现 `spring-boot-starter-grpc-client` 启动器 POM 提供的 Netty 版本与您使用的其他库不兼容，可以切换到”shaded”版本。

要切换，您可以排除 `io.grpc:grpc-netty` 并包含 `io.grpc:grpc-netty-shaded`。
例如：

::: code-group
```xml [Maven]
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-grpc-client</artifactId>
	<exclusions>
		<!-- Exclude the gRPC Netty dependency -->
		<exclusion>
			<groupId>io.grpc</groupId>
			<artifactId>grpc-netty</artifactId>
		</exclusion>
	</exclusions>
</dependency>
<!-- Use gRPC Netty Shaded instead -->
<dependency>
	<groupId>io.grpc</groupId>
	<artifactId>grpc-netty-shaded</artifactId>
</dependency>
```

```gradle [Gradle]
dependencies {
	implementation('org.springframework.boot:spring-boot-starter-grpc-client') {
		// Exclude the gRPC Netty dependency
		exclude group: 'io.grpc', module: 'grpc-netty'
	}
	// Use gRPC Netty Shaded instead
	implementation "io.grpc:grpc-netty-shaded"
}
```
:::

### SSL 支持 {#io.grpc.client.ssl}

客户端 gRPC 应用程序可以使用 SSL/TLS 加密连接连接到 gRPC 服务。
您可以配置 gRPC 连接以使用标准单向 TLS 或双向 TLS。

#### 标准单向 TLS {#io.grpc.client.ssl.one-way}

要使用标准单向 TLS，您可以在通道属性中将 `ssl.enabled` 属性设置为 `true`。
例如，以下配置将为 `myservice` 通道启用 SSL/TLS 连接：

::: code-group
```properties [Properties]
spring.grpc.client.channel.myservice.target=static://grpc.example.com:9090
spring.grpc.client.channel.myservice.ssl.enabled=true
```

```yaml [YAML]
spring:
  grpc:
    client:
      channel:
        myservice:
          target: static://grpc.example.com:9090
          ssl:
            enabled: true
```
:::

#### 双向 TLS {#io.grpc.client.ssl.mutual}

双向 TLS (mTLS) 是一种安全协议，要求客户端和服务器都向对方出示证书。
要使用双向 TLS，您可以在通道属性中设置 `ssl.bundle` 属性。
有关如何声明 SSL bundle 的详细信息，请参阅 [SSL 核心功能文档](/spring/spring-boot/reference/features/ssl)。

以下示例配置 `myservice` 通道使用 `mybundle` bundle 进行双向 TLS：

::: code-group
```properties [Properties]
spring.grpc.client.channel.myservice.target=static://grpc.example.com:9090
spring.grpc.client.channel.myservice.ssl.bundle=mybundle
```

```yaml [YAML]
spring:
  grpc:
    client:
      channel:
        myservice:
          target: static://grpc.example.com:9090
          ssl:
            bundle: mybundle
```
:::

:::: tip 提示
要临时绕过服务器证书验证（例如，为了方便测试），请在通道配置中将 `bypass-certificate-validation` 设置为 `true`：

::: code-group
```properties [Properties]
spring.grpc.client.channel.myservice.bypass-certificate-validation=true
```

```yaml [YAML]
spring:
  grpc:
    client:
      channel:
        myservice:
          bypass-certificate-validation: true
```
:::
::::

### 使用进程内通道 {#io.grpc.client.in-process}

您可以通过在类路径中包含 `io.grpc:grpc-inprocess` 依赖项与[进程内服务器](/spring/spring-boot/reference/io/grpc#io.grpc.server.in-process)（即不监听网络端口）通信。

在此模式下，除了常规通道工厂（例如 Netty）外，还会自动配置进程内通道工厂。
为了防止用户必须处理多个通道工厂，组合通道工厂被配置为主要通道工厂 Bean。
组合通道工厂咨询其组成的工厂以找到第一个支持通道目标的工厂。

要使用进程内服务器，通道目标必须设置为 `in-process:<name>`。

::: tip 提示
要禁用进程内通道工厂，可以将 `spring.grpc.client.inprocess.enabled` 属性设置为 `false`。
:::

### 可观测性 {#io.grpc.client.observability}

当 Micrometer 可用时，Spring Boot 提供 [`ObservationGrpcClientInterceptor`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/binder/grpc/ObservationGrpcClientInterceptor.html) 的自动配置。
此拦截器为您的 gRPC 客户端应用程序提供可观测性。

当 Micrometer Tracing 也可用时，跟踪上下文和当前 [baggage](/spring/spring-boot/reference/actuator/tracing#actuator.micrometer-tracing.baggage) 被写入传出调用的元数据，使用 W3C `baggage` 头以及 `management.tracing.baggage.remote-fields` 中列出的各个元数据键。

::: info 注意
拦截器由 `micrometer-core` 提供，因此仅当该依赖项在类路径上时才会自动配置（例如通过 `spring-boot-starter-actuator`）。
:::

::: tip 提示
如果您使用 Micrometer，但不想将其用于 gRPC，可以将 `spring.grpc.client.observation.enabled` 设置为 `false`。
:::

### 通道自定义 {#io.grpc.client.channel-customization}

如果您需要在基本属性之外自定义 gRPC 通道，可以使用 [`GrpcChannelBuilderCustomizer`](https://docs.spring.io/spring-grpc/reference/1.1/api/java//org/springframework/grpc/client/GrpcChannelBuilderCustomizer.html)。
每个自定义器都使用逻辑目标名称和将构建通道的 [`ManagedChannelBuilder`](https://javadoc.io/doc/io.grpc/grpc-api/1.84.1/io/grpc/ManagedChannelBuilder.html) 调用。
还有一个方便的 `matching(String pattern)` 工厂方法，将自定义限制为与给定正则表达式模式匹配的目标。

一个常见的自定义器用例是向构建器添加[安全拦截器](https://docs.spring.io/spring-grpc/reference/1.1/client.html#_http_headers)。
例如，这里我们向匹配”hello”的目标添加 [`BasicAuthenticationInterceptor`](https://docs.spring.io/spring-grpc/reference/1.1/api/java//org/springframework/grpc/client/interceptor/security/BasicAuthenticationInterceptor.html)：

::: code-group
```java [Java]
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.grpc.client.GrpcChannelBuilderCustomizer;
import org.springframework.grpc.client.interceptor.security.BasicAuthenticationInterceptor;

@Configuration(proxyBeanMethods = false)
public class MyGrpcConfiguration {

	@Bean
	GrpcChannelBuilderCustomizer<?> helloChannelCustomizer() {
		return GrpcChannelBuilderCustomizer.matching("hello",
				(builder) -> builder.intercept(new BasicAuthenticationInterceptor("user", "password")));
	}

}
```

```kotlin [Kotlin]
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.grpc.client.GrpcChannelBuilderCustomizer
import org.springframework.grpc.client.interceptor.security.BasicAuthenticationInterceptor

@Configuration(proxyBeanMethods = false)
class MyGrpcConfiguration {

	@Bean
	fun helloChannelCustomizer(): GrpcChannelBuilderCustomizer<*> {
		return GrpcChannelBuilderCustomizer.matching("hello", { builder ->
			builder.intercept(BasicAuthenticationInterceptor("user", "password"))
		})
	}

}
```
:::

## 测试 gRPC 应用程序 {#io.grpc.testing}

为了帮助测试您的 gRPC 客户端和服务器应用程序，您可以使用 `spring-boot-grpc-test` 模块或 `spring-boot-starter-grpc-client-test` / `spring-boot-starter-grpc-server-test` 启动器 POM。

### 使用进程内测试传输 {#io.grpc.testing.test-transport}

[`@AutoConfigureTestGrpcTransport`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/grpc/test/autoconfigure/AutoConfigureTestGrpcTransport.html) 注解允许您快速将 gRPC 通信通道替换为专门为测试设计的进程内通道。
与常规进程内通道不同，这些测试通道不需要任何配置。

使用测试 gRPC 传输意味着您无需实际监听网络端口即可启动应用程序。
这允许您的测试快速运行，同时仍确保您的应用程序按预期工作。

默认情况下，使用 [`@AutoConfigureTestGrpcTransport`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/grpc/test/autoconfigure/AutoConfigureTestGrpcTransport.html) 将：

- 配置测试 [`GrpcServerFactory`](https://docs.spring.io/spring-grpc/reference/1.1/api/java//org/springframework/grpc/server/GrpcServerFactory.html) / [`GrpcChannelFactory`](https://docs.spring.io/spring-grpc/reference/1.1/api/java//org/springframework/grpc/client/GrpcChannelFactory.html) Bean
- 禁用任何 gRPC servlet 注册。
- 禁用 [`GrpcServerFactory`](https://docs.spring.io/spring-grpc/reference/1.1/api/java//org/springframework/grpc/server/GrpcServerFactory.html) Bean 自动配置。
- 禁用 [`GrpcChannelFactory`](https://docs.spring.io/spring-grpc/reference/1.1/api/java//org/springframework/grpc/client/GrpcChannelFactory.html) Bean 自动配置。

以下示例显示如何使用 [`@AutoConfigureTestGrpcTransport`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/grpc/test/autoconfigure/AutoConfigureTestGrpcTransport.html) 测试 gRPC 服务器应用程序：

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.grpc.test.autoconfigure.AutoConfigureTestGrpcTransport;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.grpc.client.ImportGrpcClients;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@AutoConfigureTestGrpcTransport
@ImportGrpcClients(types = HelloWorldGrpc.HelloWorldBlockingStub.class)
class MyGrpcTests {

	@Autowired
	private HelloWorldGrpc.HelloWorldBlockingStub helloStub;

	@Test
	void sayHello() {
		HelloRequest request = HelloRequest.newBuilder().setName("Spring").build();
		HelloReply reply = this.helloStub.sayHello(request);
		assertThat(reply.getMessage()).isEqualTo("Hello 'Spring'");
	}

}
```

```kotlin [Kotlin]
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.grpc.test.autoconfigure.AutoConfigureTestGrpcTransport
import org.springframework.boot.test.context.SpringBootTest
import org.springframework.grpc.client.ImportGrpcClients

@SpringBootTest
@AutoConfigureTestGrpcTransport
@ImportGrpcClients(types = [HelloWorldGrpc.HelloWorldBlockingStub::class])
class MyGrpcTests(@Autowired val helloStub: HelloWorldGrpc.HelloWorldBlockingStub) {

	@Test
	fun sayHello() {
		val request = HelloRequest.newBuilder().setName("Spring").build()
		val reply = helloStub.sayHello(request)
		assertThat(reply.getMessage()).isEqualTo("Hello 'Spring'")
	}

}
```
:::

### 使用运行中的服务器进行测试 {#io.grpc.testing.local-server-port}

如果您更喜欢通过启动真实服务器并使用实际网络连接来测试 gRPC 应用程序，我们建议您使用随机端口。
这将确保您可以在任何环境中运行测试，并且不会意外调用真实服务。

要使用随机端口启动 gRPC 服务器，请将 `spring.grpc.server.port` 设置为 `0`。
您可以使用 [`@LocalGrpcServerPort`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/grpc/test/autoconfigure/LocalGrpcServerPort.html) 注解获取服务器启动的实际端口。

以下是一个示例测试：

::: code-group
```java [Java]
import io.grpc.ManagedChannel;
import io.grpc.netty.NettyChannelBuilder;
import org.junit.jupiter.api.Test;

import org.springframework.boot.docs.io.grpc.testing.localserverport.HelloWorldGrpc.HelloWorldBlockingStub;
import org.springframework.boot.grpc.test.autoconfigure.LocalGrpcServerPort;
import org.springframework.boot.test.context.SpringBootTest;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties = "spring.grpc.server.port=0")
class MyGrpcIntegrationTests {

	@LocalGrpcServerPort
	private int port;

	@Test
	void sayHello() {
		String target = "localhost:%s".formatted(this.port);
		ManagedChannel channel = NettyChannelBuilder.forTarget(target).usePlaintext().build();
		try {
			HelloWorldBlockingStub hello = HelloWorldGrpc.newBlockingStub(channel);
			HelloRequest request = HelloRequest.newBuilder().setName("Spring").build();
			assertThat(hello.sayHello(request).getMessage()).isEqualTo("Hello 'Spring'");
		}
		finally {
			channel.shutdown();
		}
	}

}
```

```kotlin [Kotlin]
import io.grpc.ManagedChannel
import io.grpc.netty.NettyChannelBuilder
import org.assertj.core.api.Assertions.assertThat
import org.junit.jupiter.api.Test
import org.springframework.boot.grpc.test.autoconfigure.LocalGrpcServerPort
import org.springframework.boot.test.context.SpringBootTest

@SpringBootTest(properties = ["spring.grpc.server.port=0"])
class MyGrpcIntegrationTests {

	@LocalGrpcServerPort
	var port = 0

	@Test
	fun sayHello() {
		val target = "localhost:${port}"
		val channel: ManagedChannel = NettyChannelBuilder.forTarget(target).usePlaintext().build()
		try {
			val hello: HelloWorldGrpc.HelloWorldBlockingStub = HelloWorldGrpc.newBlockingStub(channel)
			val request = HelloRequest.newBuilder().setName("Spring").build()
			assertThat(hello.sayHello(request).getMessage()).isEqualTo("Hello 'Spring'")
		} finally {
			channel.shutdown()
		}
	}
}
```
:::
