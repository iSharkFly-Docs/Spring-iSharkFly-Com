# 可观测性 {#actuator.observability}

可观测性是指从外部观察运行系统内部状态的能力。
它由三大支柱组成：日志、度量指标和追踪。

对于度量指标和追踪，Spring Boot 使用 [Micrometer Observation](https://docs.micrometer.io/micrometer/reference/1.17/observation)。
要创建自己的观测（这将产生度量指标和追踪），你可以注入 [`ObservationRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-observation/1.17.3/io/micrometer/observation/ObservationRegistry.html)。

::: code-group
```java [Java]
import io.micrometer.observation.Observation;
import io.micrometer.observation.ObservationRegistry;

import org.springframework.stereotype.Component;

@Component
public class MyCustomObservation {

	private final ObservationRegistry observationRegistry;

	public MyCustomObservation(ObservationRegistry observationRegistry) {
		this.observationRegistry = observationRegistry;
	}

	public void doSomething() {
		Observation.createNotStarted("doSomething", this.observationRegistry)
			.lowCardinalityKeyValue("locale", "en-US")
			.highCardinalityKeyValue("userId", "42")
			.observe(() -> {
				// Execute business logic here
			});
	}

}
```

```kotlin [Kotlin]
import io.micrometer.observation.Observation
import io.micrometer.observation.ObservationRegistry;

import org.springframework.stereotype.Component

@Component
class MyCustomObservation(private val observationRegistry: ObservationRegistry) {

	fun doSomething() {
		Observation.createNotStarted("doSomething", observationRegistry)
			.lowCardinalityKeyValue("locale", "en-US")
			.highCardinalityKeyValue("userId", "42")
			.observe {
				// Execute business logic here
			}
	}

}
```
:::

::: info 注意
低基数标签会被添加到度量指标和追踪中，而高基数标签只会被添加到追踪中。
:::

[`ObservationPredicate`](https://javadoc.io/doc/io.micrometer/micrometer-observation/1.17.3/io/micrometer/observation/ObservationPredicate.html)、[`GlobalObservationConvention`](https://javadoc.io/doc/io.micrometer/micrometer-observation/1.17.3/io/micrometer/observation/GlobalObservationConvention.html)、[`ObservationFilter`](https://javadoc.io/doc/io.micrometer/micrometer-observation/1.17.3/io/micrometer/observation/ObservationFilter.html) 和 [`ObservationHandler`](https://javadoc.io/doc/io.micrometer/micrometer-observation/1.17.3/io/micrometer/observation/ObservationHandler.html) 类型的 Bean 会自动注册到 [`ObservationRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-observation/1.17.3/io/micrometer/observation/ObservationRegistry.html) 中。
你还可以注册任意数量的 [`ObservationRegistryCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/observation/autoconfigure/ObservationRegistryCustomizer.html) Bean 来进一步配置注册表。

::: tip 提示
JDBC 的可观测性可以使用单独的项目进行配置。
[Datasource Micrometer 项目](https://github.com/jdbc-observations/datasource-micrometer) 提供了一个 Spring Boot starter，可以在调用 JDBC 操作时自动创建观测。
更多信息请参阅[参考文档](https://jdbc-observations.github.io/datasource-micrometer/docs/current/docs/html/)。
:::

::: tip 提示
R2DBC 的可观测性已内置于 Spring Boot 中。
要启用它，请将 `io.r2dbc:r2dbc-proxy` 依赖添加到你的项目中。
:::

## 上下文传播 {#actuator.observability.context-propagation}

可观测性支持依赖于 [Context Propagation 库](https://github.com/micrometer-metrics/context-propagation) 来跨线程和响应式管道转发当前的观测。
默认情况下，[`ThreadLocal`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/ThreadLocal.html) 值不会在响应式操作符中自动恢复。
此行为通过 `spring.reactor.context-propagation` 属性控制，可以将其设置为 `auto` 以启用自动传播。

如果你使用 [`@Async`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/annotation/Async.html) 方法且 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html) 是自动配置的，你需要通过 `spring.task.execution.propagate-context` 属性选择启用上下文传播。

如果你自己配置 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html)，那么你需要注册一个 [`ContextPropagatingTaskDecorator`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/support/ContextPropagatingTaskDecorator.html) Bean，如下例所示：

::: code-group
```java [Java]
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.task.support.ContextPropagatingTaskDecorator;

@Configuration(proxyBeanMethods = false)
class ContextPropagationConfiguration {

	@Bean
	ContextPropagatingTaskDecorator contextPropagatingTaskDecorator() {
		return new ContextPropagatingTaskDecorator();
	}

}
```

```kotlin [Kotlin]
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.core.task.support.ContextPropagatingTaskDecorator

@Configuration(proxyBeanMethods = false)
class ContextPropagationConfiguration {

	@Bean
	fun contextPropagatingTaskDecorator(): ContextPropagatingTaskDecorator {
		return ContextPropagatingTaskDecorator()
	}

}
```
:::

有关观测的更多详细信息，请参阅 [Micrometer Observation 文档](https://docs.micrometer.io/micrometer/reference/1.17/observation)。

## 通用标签 {#actuator.observability.common-tags}

通用标签通常用于对运行环境进行维度下钻，例如主机、实例、区域、堆栈等。
通用标签作为低基数标签应用于所有观测，可以按如下示例进行配置：

::: code-group
```properties [Properties]
management.observations.key-values.region=us-east-1
management.observations.key-values.stack=prod
```

```yaml [YAML]
management:
  observations:
    key-values:
      region: "us-east-1"
      stack: "prod"
```
:::

上述示例为所有观测添加了 `region` 和 `stack` 标签，值分别为 `us-east-1` 和 `prod`。

## 阻止观测 {#actuator.observability.preventing-observations}

如果你想阻止某些观测被报告，可以使用 `management.observations.enable` 属性：

::: code-group
```properties [Properties]
management.observations.enable.denied.prefix=false
management.observations.enable.another.denied.prefix=false
```

```yaml [YAML]
management:
  observations:
    enable:
      denied:
        prefix: false
      another:
        denied:
          prefix: false
```
:::

上述示例将阻止所有名称以 `denied.prefix` 或 `another.denied.prefix` 开头的观测。

::: tip 提示
如果你想阻止 Spring Security 报告观测，请将属性 `management.observations.enable.spring.security` 设置为 `false`。
:::

如果你需要对阻止观测进行更精细的控制，可以注册 [`ObservationPredicate`](https://javadoc.io/doc/io.micrometer/micrometer-observation/1.17.3/io/micrometer/observation/ObservationPredicate.html) 类型的 Bean。
只有当所有 [`ObservationPredicate`](https://javadoc.io/doc/io.micrometer/micrometer-observation/1.17.3/io/micrometer/observation/ObservationPredicate.html) Bean 都对该观测返回 `true` 时，观测才会被报告。

::: code-group
```java [Java]
import io.micrometer.observation.Observation.Context;
import io.micrometer.observation.ObservationPredicate;

import org.springframework.stereotype.Component;

@Component
class MyObservationPredicate implements ObservationPredicate {

	@Override
	public boolean test(String name, Context context) {
		return !name.contains("denied");
	}

}
```

```kotlin [Kotlin]
import io.micrometer.observation.Observation.Context
import io.micrometer.observation.ObservationPredicate
import org.springframework.stereotype.Component

@Component
class MyObservationPredicate : ObservationPredicate {

	override fun test(name: String, context: Context): Boolean {
		return !name.contains("denied")
	}

}
```
:::

上述示例将阻止所有名称包含 "denied" 的观测。

## Micrometer Observation 注解支持 {#actuator.observability.annotations}

要启用可观测性注解的扫描，如 [`@Observed`](https://javadoc.io/doc/io.micrometer/micrometer-observation/1.17.3/io/micrometer/observation/annotation/Observed.html)、[`@Timed`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/annotation/Timed.html)、[`@Counted`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/annotation/Counted.html)、[`@MeterTag`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/aop/MeterTag.html) 和 [`@NewSpan`](https://javadoc.io/doc/io.micrometer/micrometer-tracing/1.7.3/io/micrometer/tracing/annotation/NewSpan.html)，请将 `management.observations.annotations.enabled` 属性设置为 `true`。
还需要依赖 `org.aspectj:aspectjweaver`，它是 `spring-boot-starter-aspectj` 的一部分。
此功能由 Micrometer 直接支持。
请参阅 [Micrometer](https://docs.micrometer.io/micrometer/reference/1.17/concepts/timers.html#_the_timed_annotation)、[Micrometer Observation](https://docs.micrometer.io/micrometer/reference/1.17/observation/components.html#micrometer-observation-annotations) 和 [Micrometer Tracing](https://docs.micrometer.io/tracing/reference/1.7/api.html#_aspect_oriented_programming) 参考文档。

::: info 注意
当你对已经被检测的方法或类添加注解时（例如，[Spring Data 仓库](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.supported.spring-data-repository) 或 [Spring MVC 控制器](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.supported.spring-mvc)），你会得到重复的观测。
在这种情况下，你可以使用[属性](/spring/spring-boot/reference/actuator/observability#actuator.observability.preventing-observations)或 [`ObservationPredicate`](https://javadoc.io/doc/io.micrometer/micrometer-observation/1.17.3/io/micrometer/observation/ObservationPredicate.html) 禁用自动检测并依赖你的注解，或者你可以删除你的注解。
:::

## OpenTelemetry 支持 {#actuator.observability.opentelemetry}

::: info 注意
有多种方式可以在应用程序中支持 [OpenTelemetry](https://opentelemetry.io/)。
你可以使用 [OpenTelemetry Java Agent](https://opentelemetry.io/docs/zero-code/java/agent/) 或 [OpenTelemetry Spring Boot Starter](https://opentelemetry.io/docs/zero-code/java/spring-boot-starter/)，
它们由 OTel 社区支持；度量指标和追踪使用 OTel 库定义的语义约定。
本文档描述的是 Spring 团队官方支持的 OpenTelemetry，使用 Micrometer 和 OTLP 导出器；
度量指标和追踪使用 Spring 项目文档中描述的语义约定，例如 [Spring Framework](https://docs.spring.io/spring-framework/reference/7.0/integration/observability.html)。
:::

Spring Boot 的 actuator 模块包含对 OpenTelemetry 的基本支持。

它提供一个 [`OpenTelemetry`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-api/1.62.0/io/opentelemetry/api/OpenTelemetry.html) 类型的 Bean，如果应用上下文中存在 [`SdkTracerProvider`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk-trace/1.62.0/io/opentelemetry/sdk/trace/SdkTracerProvider.html)、[`ContextPropagators`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-context/1.62.0/io/opentelemetry/context/propagation/ContextPropagators.html)、[`SdkLoggerProvider`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk-logs/1.62.0/io/opentelemetry/sdk/logs/SdkLoggerProvider.html) 或 [`SdkMeterProvider`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk-metrics/1.62.0/io/opentelemetry/sdk/metrics/SdkMeterProvider.html) 类型的 Bean，它们会被自动注册。
此外，它还提供一个 [`Resource`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk-common/1.62.0/io/opentelemetry/sdk/resources/Resource.html) Bean。
自动配置的 [`Resource`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk-common/1.62.0/io/opentelemetry/sdk/resources/Resource.html) 的属性可以通过 `management.opentelemetry.resource-attributes` 配置属性进行配置。
自动配置的属性将与 `OTEL_RESOURCE_ATTRIBUTES` 和 `OTEL_SERVICE_NAME` 环境变量中的属性合并，通过配置属性配置的属性优先于环境变量中的属性。

如果你定义了自己的 [`Resource`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk-common/1.62.0/io/opentelemetry/sdk/resources/Resource.html) Bean，情况将不再如此。

::: info 注意
Spring Boot 不提供 OpenTelemetry 度量指标或日志的自动导出。
只有与 [Micrometer Tracing](/spring/spring-boot/reference/actuator/tracing) 一起使用时，才会自动配置 OpenTelemetry 追踪的导出。
:::

### 禁用 OpenTelemetry {#actuator.observability.opentelemetry.disabling}

可以通过将 `management.opentelemetry.enabled` 属性设置为 `false` 来禁用 OpenTelemetry 支持。
这与 [`OTEL_SDK_DISABLED`](https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/#general-sdk-configuration) 环境变量的行为类似（但取反）：当 SDK 被禁用时，度量指标、追踪和日志将使用空操作实现。
上下文传播器不受影响，继续正常工作。

::: info 注意
请注意，Spring Boot 不使用 OpenTelemetry 的度量指标功能，因此即使禁用 OpenTelemetry，度量指标可能仍然启用。
:::

### 环境变量 {#actuator.observability.opentelemetry.environment-variables}

Spring Boot 支持 [OpenTelemetry SDK 环境变量](https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/) 的子集。
这些环境变量在启动时会自动映射到 Spring Boot 配置属性。
当环境变量有特定信号的变体（例如 `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`）和通用变体（`OTEL_EXPORTER_OTLP_ENDPOINT`）时，特定信号的变体优先并按原样使用。
当使用通用变体作为后备时，会附加特定信号的路径（`v1/traces`、`v1/metrics` 或 `v1/logs`）。
例如，设置 `OTEL_EXPORTER_OTLP_ENDPOINT=http://collector:4318` 将导致追踪使用 `http://collector:4318/v1/traces`。

可以通过将 `management.opentelemetry.map-environment-variables` 设置为 `false` 来禁用此映射。

#### 通用配置 {#actuator.observability.opentelemetry.environment-variables.general}

| Environment Variable | Spring Boot Property |
| --- | --- |
| `OTEL_SDK_DISABLED` | `management.opentelemetry.enabled` (inverted) |
| `OTEL_PROPAGATORS` | `management.tracing.propagation.type` and `management.tracing.baggage.enabled` |
| `OTEL_TRACES_SAMPLER` | `management.opentelemetry.tracing.sampler` |
| `OTEL_TRACES_SAMPLER_ARG` | `management.tracing.sampling.probability` |
| `OTEL_METRICS_EXEMPLAR_FILTER` | `management.tracing.exemplars.include` |

#### 度量指标导出器 {#actuator.observability.opentelemetry.environment-variables.metrics}

| Environment Variable | Spring Boot Property |
| --- | --- |
| `OTEL_EXPORTER_OTLP_METRICS_ENDPOINT` / `OTEL_EXPORTER_OTLP_ENDPOINT` | `management.otlp.metrics.export.url` |
| `OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE` | `management.otlp.metrics.export.aggregation-temporality` |
| `OTEL_EXPORTER_OTLP_METRICS_DEFAULT_HISTOGRAM_AGGREGATION` | `management.otlp.metrics.export.histogram-flavor` |
| `OTEL_EXPORTER_OTLP_METRICS_COMPRESSION` / `OTEL_EXPORTER_OTLP_COMPRESSION` | `management.otlp.metrics.export.compression-mode` |
| `OTEL_EXPORTER_OTLP_METRICS_TIMEOUT` / `OTEL_EXPORTER_OTLP_TIMEOUT` | `management.otlp.metrics.export.read-timeout` |
| `OTEL_EXPORTER_OTLP_METRICS_HEADERS` / `OTEL_EXPORTER_OTLP_HEADERS` | `management.otlp.metrics.export.headers` |
| `OTEL_METRIC_EXPORT_INTERVAL` | `management.otlp.metrics.export.step` |
| `OTEL_METRICS_EXPORTER` | `management.otlp.metrics.export.enabled` (only `otlp` enables OTLP export; other values disable it but do not enable alternative exporters) |
| `OTEL_EXPORTER_OTLP_METRICS_CERTIFICATE` / `OTEL_EXPORTER_OTLP_CERTIFICATE` | `management.otlp.metrics.export.ssl.bundle` (auto-configured SSL bundle) |
| `OTEL_EXPORTER_OTLP_METRICS_CLIENT_KEY` / `OTEL_EXPORTER_OTLP_CLIENT_KEY` | `management.otlp.metrics.export.ssl.bundle` (auto-configured SSL bundle) |
| `OTEL_EXPORTER_OTLP_METRICS_CLIENT_CERTIFICATE` / `OTEL_EXPORTER_OTLP_CLIENT_CERTIFICATE` | `management.otlp.metrics.export.ssl.bundle` (auto-configured SSL bundle) |

#### 追踪导出器 {#actuator.observability.opentelemetry.environment-variables.traces}

| Environment Variable | Spring Boot Property |
| --- | --- |
| `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` / `OTEL_EXPORTER_OTLP_ENDPOINT` | `management.opentelemetry.tracing.export.otlp.endpoint` |
| `OTEL_EXPORTER_OTLP_TRACES_COMPRESSION` / `OTEL_EXPORTER_OTLP_COMPRESSION` | `management.opentelemetry.tracing.export.otlp.compression` |
| `OTEL_EXPORTER_OTLP_TRACES_TIMEOUT` / `OTEL_EXPORTER_OTLP_TIMEOUT` | `management.opentelemetry.tracing.export.otlp.timeout` |
| `OTEL_EXPORTER_OTLP_TRACES_PROTOCOL` / `OTEL_EXPORTER_OTLP_PROTOCOL` | `management.opentelemetry.tracing.export.otlp.transport` |
| `OTEL_EXPORTER_OTLP_TRACES_HEADERS` / `OTEL_EXPORTER_OTLP_HEADERS` | `management.opentelemetry.tracing.export.otlp.headers` |
| `OTEL_BSP_SCHEDULE_DELAY` | `management.opentelemetry.tracing.export.schedule-delay` |
| `OTEL_BSP_EXPORT_TIMEOUT` | `management.opentelemetry.tracing.export.timeout` |
| `OTEL_BSP_MAX_QUEUE_SIZE` | `management.opentelemetry.tracing.export.max-queue-size` |
| `OTEL_BSP_MAX_EXPORT_BATCH_SIZE` | `management.opentelemetry.tracing.export.max-batch-size` |
| `OTEL_TRACES_EXPORTER` | `management.tracing.export.otlp.enabled` (only `otlp` enables OTLP export; other values disable it but do not enable alternative exporters) |
| `OTEL_SPAN_ATTRIBUTE_VALUE_LENGTH_LIMIT` / `OTEL_ATTRIBUTE_VALUE_LENGTH_LIMIT` | `management.opentelemetry.tracing.limits.max-attribute-value-length` |
| `OTEL_SPAN_ATTRIBUTE_COUNT_LIMIT` / `OTEL_ATTRIBUTE_COUNT_LIMIT` | `management.opentelemetry.tracing.limits.max-attributes` |
| `OTEL_SPAN_EVENT_COUNT_LIMIT` | `management.opentelemetry.tracing.limits.max-events` |
| `OTEL_SPAN_LINK_COUNT_LIMIT` | `management.opentelemetry.tracing.limits.max-links` |
| `OTEL_EVENT_ATTRIBUTE_COUNT_LIMIT` | `management.opentelemetry.tracing.limits.max-attributes-per-event` |
| `OTEL_LINK_ATTRIBUTE_COUNT_LIMIT` | `management.opentelemetry.tracing.limits.max-attributes-per-link` |
| `OTEL_EXPORTER_OTLP_TRACES_CERTIFICATE` / `OTEL_EXPORTER_OTLP_CERTIFICATE` | `management.opentelemetry.tracing.export.otlp.ssl.bundle` (auto-configured SSL bundle) |
| `OTEL_EXPORTER_OTLP_TRACES_CLIENT_KEY` / `OTEL_EXPORTER_OTLP_CLIENT_KEY` | `management.opentelemetry.tracing.export.otlp.ssl.bundle` (auto-configured SSL bundle) |
| `OTEL_EXPORTER_OTLP_TRACES_CLIENT_CERTIFICATE` / `OTEL_EXPORTER_OTLP_CLIENT_CERTIFICATE` | `management.opentelemetry.tracing.export.otlp.ssl.bundle` (auto-configured SSL bundle) |

#### 日志导出器 {#actuator.observability.opentelemetry.environment-variables.logs}

| Environment Variable | Spring Boot Property |
| --- | --- |
| `OTEL_EXPORTER_OTLP_LOGS_ENDPOINT` / `OTEL_EXPORTER_OTLP_ENDPOINT` | `management.opentelemetry.logging.export.otlp.endpoint` |
| `OTEL_EXPORTER_OTLP_LOGS_COMPRESSION` / `OTEL_EXPORTER_OTLP_COMPRESSION` | `management.opentelemetry.logging.export.otlp.compression` |
| `OTEL_EXPORTER_OTLP_LOGS_TIMEOUT` / `OTEL_EXPORTER_OTLP_TIMEOUT` | `management.opentelemetry.logging.export.otlp.timeout` |
| `OTEL_EXPORTER_OTLP_LOGS_PROTOCOL` / `OTEL_EXPORTER_OTLP_PROTOCOL` | `management.opentelemetry.logging.export.otlp.transport` |
| `OTEL_EXPORTER_OTLP_LOGS_HEADERS` / `OTEL_EXPORTER_OTLP_HEADERS` | `management.opentelemetry.logging.export.otlp.headers` |
| `OTEL_BLRP_SCHEDULE_DELAY` | `management.opentelemetry.logging.export.schedule-delay` |
| `OTEL_BLRP_EXPORT_TIMEOUT` | `management.opentelemetry.logging.export.timeout` |
| `OTEL_BLRP_MAX_QUEUE_SIZE` | `management.opentelemetry.logging.export.max-queue-size` |
| `OTEL_BLRP_MAX_EXPORT_BATCH_SIZE` | `management.opentelemetry.logging.export.max-batch-size` |
| `OTEL_LOGS_EXPORTER` | `management.logging.export.otlp.enabled` (only `otlp` enables OTLP export; other values disable it but do not enable alternative exporters) |
| `OTEL_LOGRECORD_ATTRIBUTE_VALUE_LENGTH_LIMIT` / `OTEL_ATTRIBUTE_VALUE_LENGTH_LIMIT` | `management.opentelemetry.logging.limits.max-attribute-value-length` |
| `OTEL_LOGRECORD_ATTRIBUTE_COUNT_LIMIT` / `OTEL_ATTRIBUTE_COUNT_LIMIT` | `management.opentelemetry.logging.limits.max-attributes` |
| `OTEL_EXPORTER_OTLP_LOGS_CERTIFICATE` / `OTEL_EXPORTER_OTLP_CERTIFICATE` | `management.opentelemetry.logging.export.otlp.ssl.bundle` (auto-configured SSL bundle) |
| `OTEL_EXPORTER_OTLP_LOGS_CLIENT_KEY` / `OTEL_EXPORTER_OTLP_CLIENT_KEY` | `management.opentelemetry.logging.export.otlp.ssl.bundle` (auto-configured SSL bundle) |
| `OTEL_EXPORTER_OTLP_LOGS_CLIENT_CERTIFICATE` / `OTEL_EXPORTER_OTLP_CLIENT_CERTIFICATE` | `management.opentelemetry.logging.export.otlp.ssl.bundle` (auto-configured SSL bundle) |

#### 资源 {#actuator.observability.opentelemetry.environment-variables.resource}

以下环境变量配置 OpenTelemetry 资源：

- [`OTEL_RESOURCE_ATTRIBUTES`](https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/#general-sdk-configuration)
- [`OTEL_SERVICE_NAME`](https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/#general-sdk-configuration)

::: info 注意
`OTEL_RESOURCE_ATTRIBUTES` 环境变量由键值对列表组成。
例如：`key1=value1,key2=value2,key3=spring%20boot`。
所有属性值都被视为字符串，任何超出 baggage-octet 范围的字符必须进行**百分号编码**。
:::

#### 不支持的环境变量 {#actuator.observability.opentelemetry.environment-variables.unsupported}

[OpenTelemetry 文档](https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/) 中描述的其他环境变量不受支持。

如果你希望 OpenTelemetry SDK 指定的所有环境变量都生效，你必须提供自己的 `OpenTelemetry` Bean。

::: warning 警告
这样做将关闭 Spring Boot 的 OpenTelemetry 自动配置，并可能破坏内置的可观测性功能。
:::

首先，添加 `io.opentelemetry:opentelemetry-sdk-extension-autoconfigure` 依赖以获取 [OpenTelemetry 的零代码 SDK 自动配置模块](https://opentelemetry.io/docs/languages/java/configuration/#zero-code-sdk-autoconfigure)，然后添加以下配置：

```java
import io.opentelemetry.api.OpenTelemetry;
import io.opentelemetry.sdk.autoconfigure.AutoConfiguredOpenTelemetrySdk;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class AutoConfiguredOpenTelemetrySdkConfiguration {

	@Bean
	OpenTelemetry autoConfiguredOpenTelemetrySdk() {
		return AutoConfiguredOpenTelemetrySdk.initialize().getOpenTelemetrySdk();
	}

}
```

### 日志 {#actuator.observability.opentelemetry.logging}

[`OpenTelemetryLoggingAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/opentelemetry/autoconfigure/logging/OpenTelemetryLoggingAutoConfiguration.html) 配置 OpenTelemetry 的 [`SdkLoggerProvider`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk-logs/1.62.0/io/opentelemetry/sdk/logs/SdkLoggerProvider.html)。
通过 [`OtlpLoggingAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/opentelemetry/autoconfigure/logging/otlp/OtlpLoggingAutoConfiguration.html) 支持通过 OTLP 导出日志，它启用通过 HTTP 或 gRPC 的 OTLP 日志导出。

::: info 注意
如果你需要对 OTLP 日志记录导出器应用高级自定义，请考虑注册 [`OtlpHttpLogRecordExporterBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/opentelemetry/autoconfigure/logging/otlp/OtlpHttpLogRecordExporterBuilderCustomizer.html) 或 [`OtlpGrpcLogRecordExporterBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/opentelemetry/autoconfigure/logging/otlp/OtlpGrpcLogRecordExporterBuilderCustomizer.html) Bean。
这些将在创建 [`OtlpHttpLogRecordExporter`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-exporter-otlp/1.62.0/io/opentelemetry/exporter/otlp/http/logs/OtlpHttpLogRecordExporter.html) 或 [`OtlpGrpcLogRecordExporter`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-exporter-otlp/1.62.0/io/opentelemetry/exporter/otlp/logs/OtlpGrpcLogRecordExporter.html) 之前被调用。
自定义器优先于自动配置应用的任何内容。
:::

然而，虽然有 `SdkLoggerProvider` Bean，但 Spring Boot 不支持开箱即用地将日志桥接到此 Bean。
这可以通过第三方日志桥接器来完成，如[使用 OpenTelemetry 进行日志记录](/spring/spring-boot/reference/actuator/loggers#actuator.loggers.opentelemetry)部分所述。

### 度量指标 {#actuator.observability.opentelemetry.metrics}

Spring 产品组合中的度量指标选择是 Micrometer，这意味着度量指标不是通过 OpenTelemetry 的 [`SdkMeterProvider`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk-metrics/1.62.0/io/opentelemetry/sdk/metrics/SdkMeterProvider.html) 收集和导出的。
Spring Boot 不提供 `SdkMeterProvider` Bean。

然而，可以使用 [`OtlpMeterRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-registry-otlp/1.17.3/io/micrometer/registry/otlp/OtlpMeterRegistry.html) 通过 OTLP 将 Micrometer 度量指标导出到任何支持 OpenTelemetry 的后端，如[使用 OTLP 的度量指标](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.otlp)部分所述。

::: info 注意
Micrometer 的 OTLP 注册表不使用 `Resource` Bean，但设置 `OTEL_RESOURCE_ATTRIBUTES`、`OTEL_SERVICE_NAME` 或 `management.opentelemetry.resource-attributes` 可以工作。
:::

#### 通过 OpenTelemetry API 和 SDK 的度量指标 {#actuator.observability.opentelemetry.metrics.api-and-sdk}

如果你或你包含的依赖使用 OpenTelemetry 的 [`MeterProvider`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-api/1.62.0/io/opentelemetry/api/metrics/MeterProvider.html)，这些度量指标不会被导出。

我们强烈建议你使用 Micrometer 报告度量指标。
如果你包含的依赖使用 OpenTelemetry 的 `MeterProvider`，你可以在应用程序中包含以下配置来配置 `MeterProvider` Bean，然后你必须将其连接到你的依赖中：

```java
import java.time.Duration;

import io.opentelemetry.exporter.otlp.http.metrics.OtlpHttpMetricExporter;
import io.opentelemetry.sdk.metrics.SdkMeterProvider;
import io.opentelemetry.sdk.metrics.export.MetricExporter;
import io.opentelemetry.sdk.metrics.export.MetricReader;
import io.opentelemetry.sdk.metrics.export.PeriodicMetricReader;
import io.opentelemetry.sdk.resources.Resource;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class OpenTelemetryMetricsConfiguration {

	@Bean
	OtlpHttpMetricExporter metricExporter() {
		String endpoint = "http://localhost:4318/v1/metrics";
		return OtlpHttpMetricExporter.builder().setEndpoint(endpoint).build();
	}

	@Bean
	PeriodicMetricReader metricReader(MetricExporter exporter) {
		Duration interval = Duration.ofMinutes(1);
		return PeriodicMetricReader.builder(exporter).setInterval(interval).build();
	}

	@Bean
	SdkMeterProvider meterProvider(Resource resource, MetricReader metricReader) {
		return SdkMeterProvider.builder().registerMetricReader(metricReader).setResource(resource).build();
	}

}
```

此配置还启用通过 HTTP 的 OTLP 度量指标导出。

### 追踪 {#actuator.observability.opentelemetry.tracing}

如果使用 Micrometer 追踪，[`OpenTelemetryTracingAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/tracing/opentelemetry/autoconfigure/OpenTelemetryTracingAutoConfiguration.html) 会配置 OpenTelemetry 的 [`SdkTracerProvider`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk-trace/1.62.0/io/opentelemetry/sdk/trace/SdkTracerProvider.html)。
通过 [`OtlpTracingAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/tracing/opentelemetry/autoconfigure/otlp/OtlpTracingAutoConfiguration.html) 启用通过 OTLP 导出追踪，它支持通过 HTTP 或 gRPC 使用 OTLP 导出追踪。

我们强烈建议使用 Micrometer Observation 或 Tracing API，而不是直接使用 OpenTelemetry API。
