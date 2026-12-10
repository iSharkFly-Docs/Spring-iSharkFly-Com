# Actuator {#howto.actuator}

Spring Boot 包含 Spring Boot Actuator。
本节回答使用它时经常出现的问题。

## 更改 HTTP 端口或地址 {#howto.actuator.change-http-port-or-address}

在独立应用程序中，Actuator HTTP 端口默认与主 HTTP 端口相同。
要使应用程序监听不同的端口，请设置外部属性：`management.server.port`。
要监听完全不同的网络地址（例如当你有一个用于管理的内部网络和一个用于用户应用程序的外部网络时），你还可以将 `management.server.address` 设置为服务器能够绑定的有效 IP 地址。

有关更多详情，请参阅 [`ManagementServerProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/autoconfigure/web/server/ManagementServerProperties.html) 源代码和”生产就绪功能”部分中的[自定义管理服务器端口](/spring/spring-boot/reference/actuator/monitoring#actuator.monitoring.customizing-management-server-port)。

## 自定义脱敏 {#howto.actuator.customizing-sanitization}

要控制脱敏，请定义一个 [`SanitizingFunction`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/SanitizingFunction.html) bean。
调用该函数时传入的 [`SanitizableData`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/SanitizableData.html) 提供对键和值以及它们来源的 [`PropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/PropertySource.html) 的访问。
这允许你例如脱敏来自特定属性源的每个值。
每个 [`SanitizingFunction`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/SanitizingFunction.html) 按顺序调用，直到某个函数更改了可脱敏数据的值。

## 将健康指标映射到 Micrometer 指标 {#howto.actuator.map-health-indicators-to-metrics}

Spring Boot 健康指标返回 [`Status`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/Status.html) 类型来指示整体系统健康状况。
如果你想监控或针对特定应用程序的健康级别发出警报，你可以使用 Micrometer 将这些状态导出为指标。
默认情况下，Spring Boot 使用状态码 “UP”、”DOWN”、”OUT_OF_SERVICE” 和 “UNKNOWN”。
要导出这些状态，你需要将这些状态转换为某组数字，以便它们可以与 Micrometer [`Gauge`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/Gauge.html) 一起使用。

以下示例展示了编写这样一个导出器的一种方式：

::: code-group
```java [Java]
import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;

import org.springframework.boot.health.actuate.endpoint.HealthEndpoint;
import org.springframework.boot.health.contributor.Status;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyHealthMetricsExportConfiguration {

	public MyHealthMetricsExportConfiguration(MeterRegistry registry, HealthEndpoint healthEndpoint) {
		// 此示例假设通用标签（例如应用程序名称）在其他地方应用
		Gauge.builder("health", healthEndpoint, this::getStatusCode).strongReference(true).register(registry);
	}

	private int getStatusCode(HealthEndpoint health) {
		Status status = health.health().getStatus();
		if (Status.UP.equals(status)) {
			return 3;
		}
		if (Status.OUT_OF_SERVICE.equals(status)) {
			return 2;
		}
		if (Status.DOWN.equals(status)) {
			return 1;
		}
		return 0;
	}

}
```

```kotlin [Kotlin]
import io.micrometer.core.instrument.Gauge
import io.micrometer.core.instrument.MeterRegistry
import org.springframework.boot.health.actuate.endpoint.HealthEndpoint
import org.springframework.boot.health.contributor.Status
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyHealthMetricsExportConfiguration(registry: MeterRegistry, healthEndpoint: HealthEndpoint) {

	init {
		// 此示例假设通用标签（例如应用程序名称）在其他地方应用
		Gauge.builder("health", healthEndpoint) { health ->
			getStatusCode(health).toDouble()
		}.strongReference(true).register(registry)
	}

	private fun getStatusCode(health: HealthEndpoint) = when (health.health().status) {
		Status.UP -> 3
		Status.OUT_OF_SERVICE -> 2
		Status.DOWN -> 1
		else -> 0
	}

}
```
:::
