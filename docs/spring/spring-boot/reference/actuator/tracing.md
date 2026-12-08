# 追踪 {#actuator.micrometer-tracing}

Spring Boot Actuator provides dependency management and auto-configuration for [Micrometer Tracing](https://docs.micrometer.io/tracing/reference/1.7), a facade for popular tracer libraries.

::: tip 提示
要了解更多关于 Micrometer Tracing 功能的信息，请参阅其[参考文档](https://docs.micrometer.io/tracing/reference/1.7)。
:::

## 支持的追踪器 {#actuator.micrometer-tracing.tracers}

Spring Boot 为以下追踪器提供了自动配置：

- [OpenTelemetry](https://opentelemetry.io/) 配合 [OTLP](https://opentelemetry.io/docs/reference/specification/protocol/)。
- [OpenZipkin Brave](https://github.com/openzipkin/brave) 配合 [Zipkin](https://zipkin.io/)。

## 入门 {#actuator.micrometer-tracing.getting-started}

我们需要一个示例应用程序来开始使用追踪。
对于我们的目的，[开发你的第一个 Spring Boot 应用程序](/spring/spring-boot/tutorial/first-application/)部分介绍的简单 “Hello World!” Web 应用程序就足够了。
我们将使用 Brave 追踪器，以 Zipkin 作为追踪后端。

回顾一下，我们的主要应用程序代码如下所示：

::: code-group
```java [Java]
import org.apache.commons.logging.Log;
import org.apache.commons.logging.LogFactory;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@SpringBootApplication
public class MyApplication {

	private static final Log logger = LogFactory.getLog(MyApplication.class);

	@RequestMapping("/")
	String home() {
		logger.info("home() has been called");
		return "Hello World!";
	}

	public static void main(String[] args) {
		SpringApplication.run(MyApplication.class, args);
	}

}
```

```kotlin [Kotlin]
import org.apache.commons.logging.Log
import org.apache.commons.logging.LogFactory
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@SpringBootApplication
class MyApplication {

	private val logger: Log = LogFactory.getLog(MyApplication::class.java)

	@RequestMapping("/")
	fun home(): String {
		logger.info("home() has been called")
		return "Hello, World!"
	}

}

fun main(args: Array<String>) {
	runApplication<MyApplication>(*args)
}
```
:::

::: info 注意
`home()` 方法中添加了一个日志语句，这在后面会很重要。
:::

现在我们需要添加 `org.springframework.boot:spring-boot-starter-zipkin` 依赖。

然后添加以下应用程序属性：

::: code-group
```properties [Properties]
management.tracing.sampling.probability=1
```

```yaml [YAML]
management:
  tracing:
    sampling:
      probability: 1.0
```
:::

默认情况下，Spring Boot 仅采样 10% 的请求，以防止追踪后端负载过重。
此属性将其切换为 100%，以便每个请求都发送到追踪后端。

要收集和可视化追踪信息，我们需要一个运行中的追踪后端。
这里我们使用 Zipkin 作为追踪后端。
[Zipkin 快速入门指南](https://zipkin.io/pages/quickstart)提供了如何在本地启动 Zipkin 的说明。

Zipkin 运行后，你可以启动你的应用程序。

如果使用浏览器打开[localhost:8080](http://localhost:8080)，你应该可以看到如下输出：

```
Hello World!
```

在幕后，为 HTTP 请求创建了一个观察，然后桥接到 Brave，Brave 向 Zipkin 报告一个新的追踪。

现在打开 Zipkin UI（`http://localhost:9411`）并点击"Run Query"按钮列出所有收集的追踪。
你应该能看到一个追踪。
点击"Show"按钮查看该追踪的详细信息。

## 日志关联 ID {#actuator.micrometer-tracing.logging}

关联 ID 提供了一种有用的方式，可以将日志文件中的行与 span/trace 关联起来。
如果你使用 Micrometer Tracing，Spring Boot 将默认在日志中包含关联 ID。

默认的关联 ID 由 `traceId` 和 `spanId` [MDC](https://logback.qos.ch/manual/mdc.html) 值构建。
例如，如果 Micrometer Tracing 添加了 MDC `traceId` 为 `803B448A0489F84084905D3093480352` 和 MDC `spanId` 为 `3425F23BB2432450`，日志输出将包含关联 ID `[803B448A0489F84084905D3093480352-3425F23BB2432450]`。

如果你希望使用不同格式的关联 ID，可以使用 `logging.pattern.correlation` 属性定义一个。
例如，以下将为 Logback 提供 Spring Cloud Sleuth 以前使用的格式的关联 ID：

::: code-group
```properties [Properties]
logging.pattern.correlation=[${spring.application.name:},%X{traceId:-},%X{spanId:-}] 
logging.include-application-name=false
```

```yaml [YAML]
logging:
  pattern:
    correlation: "[${spring.application.name:},%X{traceId:-},%X{spanId:-}] "
  include-application-name: false
```
:::

::: info 注意
在上面的示例中，`logging.include-application-name` 设置为 `false`，以避免应用程序名称在日志消息中重复（`logging.pattern.correlation` 已经包含它）。
还值得一提的是，`logging.pattern.correlation` 包含一个尾随空格，以便默认情况下与紧随其后的日志记录器名称分隔开。
:::

::: tip 提示
关联 ID 依赖于上下文传播。
请阅读[此文档了解更多详情](/spring/spring-boot/reference/actuator/observability#actuator.observability.context-propagation)。
:::

## 传播追踪 {#actuator.micrometer-tracing.propagating-traces}

要自动通过网络传播追踪，请使用自动配置的 [`RestTemplateBuilder`](/spring/spring-boot/reference/io/rest-client#io.rest-client.resttemplate)、[`RestClient.Builder`](/spring/spring-boot/reference/io/rest-client#io.rest-client.restclient) 或 [`WebClient.Builder`](/spring/spring-boot/reference/io/rest-client#io.rest-client.webclient) 来构造客户端。

::: warning 警告
如果不使用自动配置的构建器创建 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html)、[`RestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient.html) 或 [`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html)，自动追踪传播将不起作用！
:::

## 追踪器实现 {#actuator.micrometer-tracing.tracer-implementations}

由于 Micrometer Tracer 支持多种追踪器实现，因此在 Spring Boot 中存在多种依赖组合。
OpenTelemetry 配合 OTLP 以及 Brave 配合 Zipkin 是常见的组合，并且有专用的 starter。

### OpenTelemetry 配合 OTLP {#actuator.micrometer-tracing.tracer-implementations.otel-otlp}

使用 OpenTelemetry 进行追踪并使用 OTLP 报告需要以下依赖：

- `org.springframework.boot:spring-boot-starter-opentelemetry`

使用 `management.opentelemetry.tracing.export.otlp.*` 配置属性来配置 OTLP 报告。

::: info 注意
如果你需要对 OTLP span 导出器应用高级自定义，请考虑注册 [`OtlpHttpSpanExporterBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/tracing/opentelemetry/autoconfigure/otlp/OtlpHttpSpanExporterBuilderCustomizer.html) 或 [`OtlpGrpcSpanExporterBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/tracing/opentelemetry/autoconfigure/otlp/OtlpGrpcSpanExporterBuilderCustomizer.html) Bean。
这些将在创建 `OtlpHttpSpanExporter` 或 `OtlpGrpcSpanExporter` 之前被调用。
自定义器优先于自动配置应用的任何内容。
:::

### OpenTelemetry 配合 Zipkin {#actuator.micrometer-tracing.tracer-implementations.otel-zipkin}

::: warning 警告
OpenTelemetry 已[弃用其 Zipkin 支持](https://opentelemetry.io/docs/specs/otel/trace/sdk_exporters/zipkin/)。
其自动配置将在 Spring Boot 4.2 中移除。
请切换到 Brave 或考虑使用 [Zipkin OTel 模块](https://github.com/openzipkin-contrib/zipkin-otel)直接摄取 OTLP。
:::

使用 OpenTelemetry 进行追踪并报告到 Zipkin 需要以下依赖：

- `org.springframework.boot:spring-boot-micrometer-tracing-opentelemetry` - Spring Boot 对基于 OpenTelemetry 的 Micrometer Tracing 的支持。
- `io.micrometer:micrometer-tracing-bridge-otel` - 将 Micrometer Observation API 桥接到 OpenTelemetry。
- `org.springframework.boot:spring-boot-zipkin` - Spring Boot 对 Zipkin 的支持。
- `io.opentelemetry:opentelemetry-exporter-zipkin` - 向 Zipkin 报告追踪的 OpenTelemetry 导出器。

使用 `management.tracing.export.zipkin.*` 配置属性来配置向 Zipkin 报告。

### OpenZipkin Brave 配合 Zipkin {#actuator.micrometer-tracing.tracer-implementations.brave-zipkin}

使用 OpenZipkin Brave 进行追踪并报告到 Zipkin 需要以下依赖：

- `org.springframework.boot:spring-boot-starter-zipkin`

使用 `management.tracing.export.zipkin.*` 配置属性来配置向 Zipkin 报告。

## 采样 {#actuator.micrometer-tracing.sampling}

默认情况下，Spring Boot 仅采样 10% 的请求，以防止追踪后端负载过重。
可以使用 `management.tracing.sampling.probability` 属性来配置此设置。

使用 OpenTelemetry 时，你还可以通过 `management.opentelemetry.tracing.sampler` 属性配置使用哪个采样器。
支持以下采样器：

| 采样器 | 描述 |
| --- | --- |
| `always-on` | 采样每个追踪。 |
| `always-off` | 丢弃每个追踪。 |
| `trace-id-ratio` | 根据 `management.tracing.sampling.probability` 采样一部分追踪。 |
| `parent-based-always-on` | 如果父 span 被采样，则采样子 span。如果没有父级，则采样每个追踪。 |
| `parent-based-always-off` | 如果父 span 被采样，则采样子 span。如果没有父级，则丢弃每个追踪。 |
| `parent-based-trace-id-ratio`（默认） | 如果父 span 被采样，则采样子 span。如果没有父级，则根据 `management.tracing.sampling.probability` 采样一部分追踪。 |

## Span 限制 {#actuator.micrometer-tracing.span-limits}

使用 OpenTelemetry 时，你可以通过 `management.opentelemetry.tracing.limits.*` 配置属性配置 span 限制。
这些允许你控制每个 span 的最大属性数、事件数和链接数，以及字符串属性值的最大长度。

例如，要将每个 span 的属性数限制为 64，最大属性值长度限制为 256 个字符：

::: code-group
```properties [Properties]
management.opentelemetry.tracing.limits.max-attributes=64
management.opentelemetry.tracing.limits.max-attribute-value-length=256
```

```yaml [YAML]
management:
  opentelemetry:
    tracing:
      limits:
        max-attributes: 64
        max-attribute-value-length: 256
```
:::

如果你需要完全控制，可以注册一个自定义的 [`SpanLimits`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk-trace/1.62.0/io/opentelemetry/sdk/trace/SpanLimits.html) Bean。

## 与 Micrometer Observation 集成 {#actuator.micrometer-tracing.micrometer-observation}

[`TracingAwareMeterObservationHandler`](https://javadoc.io/doc/io.micrometer/micrometer-tracing/1.7.3/io/micrometer/tracing/handler/TracingAwareMeterObservationHandler.html) 会自动注册到 [`ObservationRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-observation/1.17.3/io/micrometer/observation/ObservationRegistry.html) 上，它会为每个完成的观察创建 span。

## 创建自定义 Span {#actuator.micrometer-tracing.creating-spans}

你可以通过启动一个观察来创建自己的 span。
为此，将 [`ObservationRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-observation/1.17.3/io/micrometer/observation/ObservationRegistry.html) 注入到你的组件中：

::: code-group
```java [Java]
import io.micrometer.observation.Observation;
import io.micrometer.observation.ObservationRegistry;

import org.springframework.stereotype.Component;

@Component
class CustomObservation {

	private final ObservationRegistry observationRegistry;

	CustomObservation(ObservationRegistry observationRegistry) {
		this.observationRegistry = observationRegistry;
	}

	void someOperation() {
		Observation observation = Observation.createNotStarted("some-operation", this.observationRegistry);
		observation.lowCardinalityKeyValue("some-tag", "some-value");
		observation.observe(() -> {
			// Business logic ...
		});
	}

}
```

```kotlin [Kotlin]
import io.micrometer.observation.Observation
import io.micrometer.observation.ObservationRegistry
import org.springframework.stereotype.Component

@Component
class CustomObservation(private val observationRegistry: ObservationRegistry) {

	fun someOperation() {
		Observation.createNotStarted("some-operation", observationRegistry)
			.lowCardinalityKeyValue("some-tag", "some-value")
			.observe {
				// Business logic ...
			}
	}

}
```
:::

这将创建一个名为"some-operation"的观察，带有标签"some-tag=some-value"。

::: tip 提示
如果你想创建一个 span 而不创建指标，你需要使用 Micrometer 的[低级 `Tracer` API](https://docs.micrometer.io/tracing/reference/1.7/api)。
:::

## Baggage {#actuator.micrometer-tracing.baggage}

你可以使用 [`Tracer`](https://javadoc.io/doc/io.micrometer/micrometer-tracing/1.7.3/io/micrometer/tracing/Tracer.html) API 创建 baggage：

::: code-group
```java [Java]
import io.micrometer.tracing.BaggageInScope;
import io.micrometer.tracing.Tracer;

import org.springframework.stereotype.Component;

@Component
class CreatingBaggage {

	private final Tracer tracer;

	CreatingBaggage(Tracer tracer) {
		this.tracer = tracer;
	}

	void doSomething() {
		try (BaggageInScope scope = this.tracer.createBaggageInScope("baggage1", "value1")) {
			// Business logic
		}
	}

}
```

```kotlin [Kotlin]
import io.micrometer.tracing.Tracer
import org.springframework.stereotype.Component

@Component
class CreatingBaggage(private val tracer: Tracer) {

	fun doSomething() {
		tracer.createBaggageInScope("baggage1", "value1").use {
			// Business logic
		}
	}

}
```
:::

此示例创建了名为 `baggage1`、值为 `value1` 的 baggage。
如果你使用 W3C 传播，baggage 会自动通过网络传播。
如果你使用 B3 传播，baggage 不会自动传播。
要手动通过网络传播 baggage，请使用 `management.tracing.baggage.remote-fields` 配置属性（这对 W3C 也适用）。
对于上面的示例，将此属性设置为 `baggage1` 会产生一个 HTTP 头 `baggage1: value1`。
Baggage 会在 Micrometer Observation 对传输进行检测的任何地方传播，例如 [gRPC 元数据](/spring/spring-boot/reference/io/grpc#io.grpc.server.observability)以及 HTTP 头。

如果你想将 baggage 传播到 MDC，请使用 `management.tracing.baggage.correlation.fields` 配置属性。
对于上面的示例，将此属性设置为 `baggage1` 会产生一个名为 `baggage1` 的 MDC 条目。

## 测试 {#actuator.micrometer-tracing.tests}

使用 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 时，不会自动配置报告数据的追踪组件。
有关更多详情，请参阅[使用追踪](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.tracing)。
