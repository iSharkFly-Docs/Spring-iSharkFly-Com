# 度量指标 {#actuator.metrics}

Spring Boot Actuator 为 [Micrometer](https://micrometer.io) 提供依赖管理和自动配置，Micrometer 是一个应用程序度量指标门面，支持[众多监控系统](https://docs.micrometer.io/micrometer/reference/1.17)，包括：

- [Atlas](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.atlas)
- [Datadog](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.datadog)
- [Dynatrace](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.dynatrace)
- [Elastic](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.elastic)
- [Ganglia](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.ganglia)
- [Graphite](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.graphite)
- [Humio](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.humio)
- [Influx](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.influx)
- [JMX](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.jmx)
- [KairosDB](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.kairos)
- [New Relic](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.newrelic)
- [OTLP](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.otlp)
- [Prometheus](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.prometheus)
- [Simple](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.simple) (in-memory)
- [Stackdriver](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.stackdriver)
- [StatsD](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.export.statsd)

::: tip 提示
要了解更多关于 Micrometer 功能的信息，请参阅其[参考文档](https://docs.micrometer.io/micrometer/reference/1.17)，特别是[概念部分](https://docs.micrometer.io/micrometer/reference/1.17/concepts)。
:::

## 入门 {#actuator.metrics.getting-started}

Spring Boot 自动配置一个复合 [`MeterRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/MeterRegistry.html)，并为它在类路径上找到的每个受支持实现向复合注册表添加一个注册表。
在运行时类路径中依赖 `micrometer-registry-{system}` 就足以让 Spring Boot 配置注册表。

大多数注册表共享通用功能。
例如，即使 Micrometer 注册表实现在类路径上，你也可以禁用特定的注册表。
以下示例禁用 Datadog：

::: code-group
```properties [Properties]
management.datadog.metrics.export.enabled=false
```

```yaml [YAML]
management:
  datadog:
    metrics:
      export:
        enabled: false
```
:::

你也可以禁用所有注册表，除非注册表特定的属性另有说明，如下例所示：

::: code-group
```properties [Properties]
management.defaults.metrics.export.enabled=false
```

```yaml [YAML]
management:
  defaults:
    metrics:
      export:
        enabled: false
```
:::

Spring Boot 还会将任何自动配置的注册表添加到 [`Metrics`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/Metrics.html) 类上的全局静态复合注册表中，除非你明确告诉它不要这样做：

::: code-group
```properties [Properties]
management.metrics.use-global-registry=false
```

```yaml [YAML]
management:
  metrics:
    use-global-registry: false
```
:::

你可以注册任意数量的 [`MeterRegistryCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/metrics/autoconfigure/MeterRegistryCustomizer.html) Bean 来进一步配置注册表，例如在任何仪表注册到注册表之前应用通用标签：

::: code-group
```java [Java]
import io.micrometer.core.instrument.MeterRegistry;

import org.springframework.boot.micrometer.metrics.autoconfigure.MeterRegistryCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyMeterRegistryConfiguration {

	@Bean
	public MeterRegistryCustomizer<MeterRegistry> metricsCommonTags() {
		return (registry) -> registry.config().commonTags("region", "us-east-1");
	}

}
```

```kotlin [Kotlin]
import io.micrometer.core.instrument.MeterRegistry
import org.springframework.boot.micrometer.metrics.autoconfigure.MeterRegistryCustomizer
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyMeterRegistryConfiguration {

	@Bean
	fun metricsCommonTags(): MeterRegistryCustomizer<MeterRegistry> {
		return MeterRegistryCustomizer { registry ->
			registry.config().commonTags("region", "us-east-1")
		}
	}

}
```
:::

你可以通过更具体地指定泛型类型来将自定义应用于特定的注册表实现：

::: code-group
```java [Java]
import io.micrometer.core.instrument.Meter;
import io.micrometer.core.instrument.config.NamingConvention;
import io.micrometer.graphite.GraphiteMeterRegistry;

import org.springframework.boot.micrometer.metrics.autoconfigure.MeterRegistryCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyMeterRegistryConfiguration {

	@Bean
	public MeterRegistryCustomizer<GraphiteMeterRegistry> graphiteMetricsNamingConvention() {
		return (registry) -> registry.config().namingConvention(this::name);
	}

	private String name(String name, Meter.Type type, String baseUnit) {
		return /**/ NamingConvention.snakeCase.name(name, type, baseUnit);
	}

}
```

```kotlin [Kotlin]
import io.micrometer.core.instrument.Meter
import io.micrometer.core.instrument.config.NamingConvention
import io.micrometer.graphite.GraphiteMeterRegistry
import org.springframework.boot.micrometer.metrics.autoconfigure.MeterRegistryCustomizer
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyMeterRegistryConfiguration {

	@Bean
	fun graphiteMetricsNamingConvention(): MeterRegistryCustomizer<GraphiteMeterRegistry> {
		return MeterRegistryCustomizer { registry: GraphiteMeterRegistry ->
			registry.config().namingConvention(this::name)
		}
	}

	private fun name(name: String, type: Meter.Type, baseUnit: String?): String {
		return  /**/ NamingConvention.snakeCase.name(name, type, baseUnit)
	}

}
```
:::

Spring Boot 还[配置内置检测](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.supported)，你可以通过配置或专用注解标记来控制它。

## 支持的监控系统 {#actuator.metrics.export}

本节简要介绍每个受支持的监控系统。

### Atlas {#actuator.metrics.export.atlas}

默认情况下，度量指标导出到在本地机器上运行的 [Atlas](https://docs.micrometer.io/micrometer/reference/1.17/implementations/atlas)。
你可以提供 [Atlas 服务器](https://github.com/Netflix/atlas) 的位置：

::: code-group
```properties [Properties]
management.atlas.metrics.export.uri=https://atlas.example.com:7101/api/v1/publish
```

```yaml [YAML]
management:
  atlas:
    metrics:
      export:
        uri: "https://atlas.example.com:7101/api/v1/publish"
```
:::

### Datadog {#actuator.metrics.export.datadog}

Datadog 注册表定期将度量指标推送到 [datadoghq](https://www.datadoghq.com)。
要将度量指标导出到 [Datadog](https://docs.micrometer.io/micrometer/reference/1.17/implementations/datadog)，你必须提供你的 API 密钥：

::: code-group
```properties [Properties]
management.datadog.metrics.export.api-key=YOUR_KEY
```

```yaml [YAML]
management:
  datadog:
    metrics:
      export:
        api-key: "YOUR_KEY"
```
:::

如果你额外提供应用程序密钥（可选），则仪表描述、类型和基本单位等元数据也将被导出：

::: code-group
```properties [Properties]
management.datadog.metrics.export.api-key=YOUR_API_KEY
management.datadog.metrics.export.application-key=YOUR_APPLICATION_KEY
```

```yaml [YAML]
management:
  datadog:
    metrics:
      export:
        api-key: "YOUR_API_KEY"
        application-key: "YOUR_APPLICATION_KEY"
```
:::

默认情况下，度量指标发送到 Datadog 美国[站点](https://docs.datadoghq.com/getting_started/site)（`https://api.datadoghq.com`）。
如果你的 Datadog 项目托管在其他站点之一，或者你需要通过代理发送度量指标，请相应地配置 URI：

::: code-group
```properties [Properties]
management.datadog.metrics.export.uri=https://api.datadoghq.eu
```

```yaml [YAML]
management:
  datadog:
    metrics:
      export:
        uri: "https://api.datadoghq.eu"
```
:::

你还可以更改将度量指标发送到 Datadog 的时间间隔：

::: code-group
```properties [Properties]
management.datadog.metrics.export.step=30s
```

```yaml [YAML]
management:
  datadog:
    metrics:
      export:
        step: "30s"
```
:::

### Dynatrace {#actuator.metrics.export.dynatrace}

Dynatrace 提供两个度量指标摄取 API，两者都为 [Micrometer](https://docs.micrometer.io/micrometer/reference/1.17/implementations/dynatrace) 实现。
你可以在[这里](https://docs.dynatrace.com/docs/shortlink/micrometer-metrics-ingest)找到 Dynatrace 关于 Micrometer 度量指标摄取的文档。

`v1` 命名空间中的配置属性仅在导出到 [Timeseries v1 API](https://docs.dynatrace.com/docs/shortlink/api-metrics) 时适用。
对 V1 API 的支持已弃用。

`v2` 命名空间中的配置属性仅在导出到 [Metrics v2 API](https://docs.dynatrace.com/docs/shortlink/api-metrics-v2-post-datapoints) 时适用。

请注意，此集成一次只能导出到 `v1` 或 `v2` 版本的 API，由于 v1 API 已弃用，强烈建议使用 `v2`。
如果在 `v1` 命名空间中设置了 `device-id`（v1 必需但在 v2 中不使用），度量指标将导出到 `v1` 端点。
否则，假定为 `v2`。

#### v2 API {#actuator.metrics.export.dynatrace.v2-api}

你可以通过两种方式使用 v2 API。

##### 自动配置 {#actuator.metrics.export.dynatrace.v2-api.auto-config}

Dynatrace 自动配置适用于由 OneAgent 或 Dynatrace Kubernetes Operator 监控的主机。

**本地 OneAgent：** 如果主机上运行着 OneAgent，度量指标会自动导出到[本地 OneAgent 摄取端点](https://docs.dynatrace.com/docs/shortlink/local-api)。
摄取端点将度量指标转发到 Dynatrace 后端。

**Dynatrace Kubernetes Operator：** 当在安装了 Dynatrace Operator 的 Kubernetes 中运行时，注册表将自动从 operator 获取端点 URI 和 API 令牌。

这是默认行为，除了依赖 `io.micrometer:micrometer-registry-dynatrace` 之外，不需要特殊设置。

##### 手动配置 {#actuator.metrics.export.dynatrace.v2-api.manual-config}

如果没有可用的自动配置，则需要 [Metrics v2 API](https://docs.dynatrace.com/docs/shortlink/api-metrics-v2-post-datapoints) 的端点和 API 令牌。
[API 令牌](https://docs.dynatrace.com/docs/shortlink/api-authentication) 必须设置”摄取度量指标”（`metrics.ingest`）权限。
我们建议将令牌的范围限制为仅此权限。
你必须确保端点 URI 包含路径（例如 `/api/v2/metrics/ingest`）：

Metrics API v2 摄取端点的 URL 根据你的部署选项而不同：

- SaaS: `https://{your-environment-id}.live.dynatrace.com/api/v2/metrics/ingest`
- 托管部署： `https://{your-domain}/e/{your-environment-id}/api/v2/metrics/ingest`

以下示例使用 `example` 环境 ID 配置度量指标导出：

::: code-group
```properties [Properties]
management.dynatrace.metrics.export.uri=https://example.live.dynatrace.com/api/v2/metrics/ingest
management.dynatrace.metrics.export.api-token=YOUR_TOKEN
```

```yaml [YAML]
management:
  dynatrace:
    metrics:
      export:
        uri: "https://example.live.dynatrace.com/api/v2/metrics/ingest"
        api-token: "YOUR_TOKEN"
```
:::

使用 Dynatrace v2 API 时，以下可选功能可用（更多详细信息可在 [Dynatrace 文档](https://docs.dynatrace.com/docs/shortlink/micrometer-metrics-ingest#dt-configuration-properties) 中找到）：

- 度量指标键前缀：设置一个前缀，该前缀会添加到所有导出的度量指标键之前。
- 使用 Dynatrace 元数据丰富：如果 OneAgent 或 Dynatrace operator 正在运行，则使用额外的元数据（例如关于主机、进程或 Pod 的信息）丰富度量指标。
- 默认维度：指定添加到所有导出度量指标的键值对。
  如果使用 Micrometer 指定了具有相同键的标签，它们将覆盖默认维度。
- 使用 Dynatrace Summary 仪器：在某些情况下，Micrometer Dynatrace 注册表创建的度量指标被拒绝。
  在 Micrometer 1.9.x 中，通过引入 Dynatrace 特定的 summary 仪器修复了此问题。
  将此开关设置为 `false` 会强制 Micrometer 回退到 1.9.x 之前的默认行为。
  它只应在从 Micrometer 1.8.x 迁移到 1.9.x 时遇到问题时使用。
- 导出仪表元数据：从 Micrometer 1.12.0 开始，Dynatrace 导出器默认还会导出仪表元数据，如单位和描述。
  使用 `export-meter-metadata` 开关关闭此功能。

可以不指定 URI 和 API 令牌，如下例所示。
在这种情况下，使用自动配置的端点：

::: code-group
```properties [Properties]
management.dynatrace.metrics.export.v2.metric-key-prefix=your.key.prefix
management.dynatrace.metrics.export.v2.enrich-with-dynatrace-metadata=true
management.dynatrace.metrics.export.v2.default-dimensions.key1=value1
management.dynatrace.metrics.export.v2.default-dimensions.key2=value2
management.dynatrace.metrics.export.v2.use-dynatrace-summary-instruments=true
management.dynatrace.metrics.export.v2.export-meter-metadata=true
```

```yaml [YAML]
management:
  dynatrace:
    metrics:
      export:
        # Specify uri and api-token here if not using the local OneAgent endpoint.
        v2:
          metric-key-prefix: "your.key.prefix"
          enrich-with-dynatrace-metadata: true
          default-dimensions:
            key1: "value1"
            key2: "value2"
          use-dynatrace-summary-instruments: true # (default: true)
          export-meter-metadata: true             # (default: true)
```
:::

#### v1 API（已弃用）{#actuator.metrics.export.dynatrace.v1-api}

Dynatrace v1 API 度量指标注册表使用 [Timeseries v1 API](https://docs.dynatrace.com/docs/shortlink/api-metrics) 定期将度量指标推送到配置的 URI。
为了向后兼容现有设置，当设置了 `device-id`（v1 必需，但在 v2 中不使用）时，度量指标会导出到 Timeseries v1 端点。
要将度量指标导出到 [Dynatrace](https://docs.micrometer.io/micrometer/reference/1.17/implementations/dynatrace)，必须提供你的 API 令牌、设备 ID 和 URI：

::: code-group
```properties [Properties]
management.dynatrace.metrics.export.uri=https://{your-environment-id}.live.dynatrace.com
management.dynatrace.metrics.export.api-token=YOUR_TOKEN
management.dynatrace.metrics.export.v1.device-id=YOUR_DEVICE_ID
```

```yaml [YAML]
management:
  dynatrace:
    metrics:
      export:
        uri: "https://{your-environment-id}.live.dynatrace.com"
        api-token: "YOUR_TOKEN"
        v1:
          device-id: "YOUR_DEVICE_ID"
```
:::

对于 v1 API，你必须指定不带路径的基础环境 URI，因为 v1 端点路径会自动添加。

#### 与版本无关的设置 {#actuator.metrics.export.dynatrace.version-independent-settings}

除了 API 端点和令牌之外，你还可以更改将度量指标发送到 Dynatrace 的时间间隔。
默认导出间隔为 `60s`。
以下示例将导出间隔设置为 30 秒：

::: code-group
```properties [Properties]
management.dynatrace.metrics.export.step=30s
```

```yaml [YAML]
management:
  dynatrace:
    metrics:
      export:
        step: "30s"
```
:::

你可以在 [Micrometer 文档](https://docs.micrometer.io/micrometer/reference/1.17/implementations/dynatrace) 和 [Dynatrace 文档](https://docs.dynatrace.com/docs/shortlink/micrometer-metrics-ingest) 中找到有关如何为 Micrometer 设置 Dynatrace 导出器的更多信息。

### Elastic {#actuator.metrics.export.elastic}

默认情况下，度量指标导出到在本地机器上运行的 [Elastic](https://docs.micrometer.io/micrometer/reference/1.17/implementations/elastic)。
你可以使用以下属性提供要使用的 Elastic 服务器位置：

::: code-group
```properties [Properties]
management.elastic.metrics.export.host=https://elastic.example.com:8086
```

```yaml [YAML]
management:
  elastic:
    metrics:
      export:
        host: "https://elastic.example.com:8086"
```
:::

### Ganglia {#actuator.metrics.export.ganglia}

默认情况下，度量指标导出到在本地机器上运行的 [Ganglia](https://docs.micrometer.io/micrometer/reference/1.17/implementations/ganglia)。
你可以提供 [Ganglia 服务器](http://ganglia.sourceforge.net) 的主机和端口，如下例所示：

::: code-group
```properties [Properties]
management.ganglia.metrics.export.host=ganglia.example.com
management.ganglia.metrics.export.port=9649
```

```yaml [YAML]
management:
  ganglia:
    metrics:
      export:
        host: "ganglia.example.com"
        port: 9649
```
:::

### Graphite {#actuator.metrics.export.graphite}

默认情况下，度量指标导出到在本地机器上运行的 [Graphite](https://docs.micrometer.io/micrometer/reference/1.17/implementations/graphite)。
你可以提供 [Graphite 服务器](https://graphiteapp.org) 的主机和端口，如下例所示：

::: code-group
```properties [Properties]
management.graphite.metrics.export.host=graphite.example.com
management.graphite.metrics.export.port=9004
```

```yaml [YAML]
management:
  graphite:
    metrics:
      export:
         host: "graphite.example.com"
         port: 9004
```
:::

Micrometer 提供一个默认的 [`HierarchicalNameMapper`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/util/HierarchicalNameMapper.html)，它控制维度仪表 ID 如何[映射到扁平的层次名称](https://docs.micrometer.io/micrometer/reference/1.17/implementations/graphite#_hierarchical_name_mapping)。

:::: tip 提示
要控制此行为，请定义你的 [`GraphiteMeterRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-registry-graphite/1.17.3/io/micrometer/graphite/GraphiteMeterRegistry.html) 并提供你自己的 [`HierarchicalNameMapper`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/util/HierarchicalNameMapper.html)。
除非你定义自己的，否则会提供自动配置的 [`GraphiteConfig`](https://javadoc.io/doc/io.micrometer/micrometer-registry-graphite/1.17.3/io/micrometer/graphite/GraphiteConfig.html) 和 [`Clock`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/Clock.html) Bean：

::: code-group
```java [Java]
import io.micrometer.core.instrument.Clock;
import io.micrometer.core.instrument.Meter;
import io.micrometer.core.instrument.config.NamingConvention;
import io.micrometer.core.instrument.util.HierarchicalNameMapper;
import io.micrometer.graphite.GraphiteConfig;
import io.micrometer.graphite.GraphiteMeterRegistry;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyGraphiteConfiguration {

	@Bean
	public GraphiteMeterRegistry graphiteMeterRegistry(GraphiteConfig config, Clock clock) {
		return new GraphiteMeterRegistry(config, clock, this::toHierarchicalName);
	}

	private String toHierarchicalName(Meter.Id id, NamingConvention convention) {
		return /**/ HierarchicalNameMapper.DEFAULT.toHierarchicalName(id, convention);
	}

}
```

```kotlin [Kotlin]
import io.micrometer.core.instrument.Clock
import io.micrometer.core.instrument.Meter
import io.micrometer.core.instrument.config.NamingConvention
import io.micrometer.core.instrument.util.HierarchicalNameMapper
import io.micrometer.graphite.GraphiteConfig
import io.micrometer.graphite.GraphiteMeterRegistry
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyGraphiteConfiguration {

	@Bean
	fun graphiteMeterRegistry(config: GraphiteConfig, clock: Clock): GraphiteMeterRegistry {
		return GraphiteMeterRegistry(config, clock, this::toHierarchicalName)
	}
	private fun toHierarchicalName(id: Meter.Id, convention: NamingConvention): String {
		return  /**/ HierarchicalNameMapper.DEFAULT.toHierarchicalName(id, convention)
	}

}
```
:::
::::

### Humio {#actuator.metrics.export.humio}

默认情况下，Humio 注册表定期将度量指标推送到 <https://cloud.humio.com>。
要将度量指标导出到 SaaS [Humio](https://docs.micrometer.io/micrometer/reference/1.17/implementations/humio)，你必须提供你的 API 令牌：

::: code-group
```properties [Properties]
management.humio.metrics.export.api-token=YOUR_TOKEN
```

```yaml [YAML]
management:
  humio:
    metrics:
      export:
        api-token: "YOUR_TOKEN"
```
:::

你还应该配置一个或多个标签来标识度量指标推送到的数据源：

::: code-group
```properties [Properties]
management.humio.metrics.export.tags.alpha=a
management.humio.metrics.export.tags.bravo=b
```

```yaml [YAML]
management:
  humio:
    metrics:
      export:
        tags:
          alpha: "a"
          bravo: "b"
```
:::

### Influx {#actuator.metrics.export.influx}

默认情况下，度量指标导出到在本地机器上使用默认配置运行的 [Influx](https://docs.micrometer.io/micrometer/reference/1.17/implementations/influx) v1 实例。
要将度量指标导出到 InfluxDB v2，请配置 `org`、`bucket` 和用于写入度量指标的身份验证 `token`。
你可以使用以下方式提供要使用的 [Influx 服务器](https://www.influxdata.com) 位置：

::: code-group
```properties [Properties]
management.influx.metrics.export.uri=https://influx.example.com:8086
```

```yaml [YAML]
management:
  influx:
    metrics:
      export:
        uri: "https://influx.example.com:8086"
```
:::

### JMX {#actuator.metrics.export.jmx}

Micrometer 提供到 [JMX](https://docs.micrometer.io/micrometer/reference/1.17/implementations/jmx) 的层次映射，主要作为本地查看度量指标的一种廉价且便携的方式。
默认情况下，度量指标导出到 `metrics` JMX 域。
你可以使用以下方式提供要使用的域：

::: code-group
```properties [Properties]
management.jmx.metrics.export.domain=com.example.app.metrics
```

```yaml [YAML]
management:
  jmx:
    metrics:
      export:
        domain: "com.example.app.metrics"
```
:::

Micrometer 提供一个默认的 [`HierarchicalNameMapper`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/util/HierarchicalNameMapper.html)，它控制维度仪表 ID 如何[映射到扁平的层次名称](https://docs.micrometer.io/micrometer/reference/1.17/implementations/jmx#_hierarchical_name_mapping)。

:::: tip 提示
要控制此行为，请定义你的 [`JmxMeterRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-registry-jmx/1.17.3/io/micrometer/jmx/JmxMeterRegistry.html) 并提供你自己的 [`HierarchicalNameMapper`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/util/HierarchicalNameMapper.html)。
除非你定义自己的，否则会提供自动配置的 [`JmxConfig`](https://javadoc.io/doc/io.micrometer/micrometer-registry-jmx/1.17.3/io/micrometer/jmx/JmxConfig.html) 和 [`Clock`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/Clock.html) Bean：

::: code-group
```java [Java]
import io.micrometer.core.instrument.Clock;
import io.micrometer.core.instrument.Meter;
import io.micrometer.core.instrument.config.NamingConvention;
import io.micrometer.core.instrument.util.HierarchicalNameMapper;
import io.micrometer.jmx.JmxConfig;
import io.micrometer.jmx.JmxMeterRegistry;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyJmxConfiguration {

	@Bean
	public JmxMeterRegistry jmxMeterRegistry(JmxConfig config, Clock clock) {
		return new JmxMeterRegistry(config, clock, this::toHierarchicalName);
	}

	private String toHierarchicalName(Meter.Id id, NamingConvention convention) {
		return /**/ HierarchicalNameMapper.DEFAULT.toHierarchicalName(id, convention);
	}

}
```

```kotlin [Kotlin]
import io.micrometer.core.instrument.Clock
import io.micrometer.core.instrument.Meter
import io.micrometer.core.instrument.config.NamingConvention
import io.micrometer.core.instrument.util.HierarchicalNameMapper
import io.micrometer.jmx.JmxConfig
import io.micrometer.jmx.JmxMeterRegistry
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyJmxConfiguration {

	@Bean
	fun jmxMeterRegistry(config: JmxConfig, clock: Clock): JmxMeterRegistry {
		return JmxMeterRegistry(config, clock, this::toHierarchicalName)
	}

	private fun toHierarchicalName(id: Meter.Id, convention: NamingConvention): String {
		return  /**/ HierarchicalNameMapper.DEFAULT.toHierarchicalName(id, convention)
	}

}
```
:::
::::

### KairosDB {#actuator.metrics.export.kairos}

默认情况下，度量指标导出到在本地机器上运行的 [KairosDB](https://docs.micrometer.io/micrometer/reference/1.17/implementations/kairos)。
你可以使用以下方式提供要使用的 [KairosDB 服务器](https://kairosdb.github.io/) 位置：

::: code-group
```properties [Properties]
management.kairos.metrics.export.uri=https://kairosdb.example.com:8080/api/v1/datapoints
```

```yaml [YAML]
management:
  kairos:
    metrics:
      export:
        uri: "https://kairosdb.example.com:8080/api/v1/datapoints"
```
:::

### New Relic {#actuator.metrics.export.newrelic}

New Relic 注册表定期将度量指标推送到 [New Relic](https://docs.micrometer.io/micrometer/reference/1.17/implementations/new-relic)。
要将度量指标导出到 [New Relic](https://newrelic.com)，你必须提供你的 API 密钥和账户 ID：

::: code-group
```properties [Properties]
management.newrelic.metrics.export.api-key=YOUR_KEY
management.newrelic.metrics.export.account-id=YOUR_ACCOUNT_ID
```

```yaml [YAML]
management:
  newrelic:
    metrics:
      export:
        api-key: "YOUR_KEY"
        account-id: "YOUR_ACCOUNT_ID"
```
:::

你还可以更改将度量指标发送到 New Relic 的时间间隔：

::: code-group
```properties [Properties]
management.newrelic.metrics.export.step=30s
```

```yaml [YAML]
management:
  newrelic:
    metrics:
      export:
        step: "30s"
```
:::

默认情况下，度量指标通过 REST 调用发布，但如果你的类路径上有 Java Agent API，也可以使用它：

::: code-group
```properties [Properties]
management.newrelic.metrics.export.client-provider-type=insights-agent
```

```yaml [YAML]
management:
  newrelic:
    metrics:
      export:
        client-provider-type: "insights-agent"
```
:::

最后，你可以通过定义自己的 [`NewRelicClientProvider`](https://javadoc.io/doc/io.micrometer/micrometer-registry-new-relic/1.17.3/io/micrometer/newrelic/NewRelicClientProvider.html) Bean 来完全控制。

### OTLP {#actuator.metrics.export.otlp}

默认情况下，度量指标通过 [OpenTelemetry 协议 (OTLP)](https://docs.micrometer.io/micrometer/reference/1.17/implementations/otlp) 导出到在本地机器上运行的消费者。
要导出到其他位置，请使用 `management.otlp.metrics.export.url` 提供 [OTLP 度量指标端点](https://opentelemetry.io/) 的位置：

::: code-group
```properties [Properties]
management.otlp.metrics.export.url=https://otlp.example.com:4318/v1/metrics
```

```yaml [YAML]
management:
  otlp:
    metrics:
      export:
        url: "https://otlp.example.com:4318/v1/metrics"
```
:::

也可以使用 `management.otlp.metrics.export.headers.*` 属性提供自定义标头，例如用于身份验证。

如果存在 `OtlpMetricsSender` Bean，它将被配置到 Spring Boot 自动配置的 `OtlpMeterRegistry` 上。

也支持 [OTLP Exemplars](https://opentelemetry.io/docs/specs/otel/metrics/data-model/#exemplars)。
要启用此功能，应存在 [`ExemplarContextProvider`](https://javadoc.io/doc/io.micrometer/micrometer-registry-otlp/1.17.3/io/micrometer/registry/otlp/ExemplarContextProvider.html) Bean。
如果你使用 [Micrometer Tracing](/spring/spring-boot/reference/actuator/tracing)，这将为你自动配置。
默认情况下，只有采样的追踪才会作为 exemplars 包含。
你可以使用 `management.tracing.exemplars.include` 属性控制此行为。

### Prometheus {#actuator.metrics.export.prometheus}

[Prometheus](https://docs.micrometer.io/micrometer/reference/1.17/implementations/prometheus) 期望抓取或轮询各个应用程序实例以获取度量指标。
Spring Boot 在 `/actuator/prometheus` 提供一个 actuator 端点，以适当的格式呈现 [Prometheus 抓取](https://prometheus.io)。

::: tip 提示
默认情况下，端点不可用，必须公开。有关更多详细信息，请参阅[公开端点](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.exposing)。
:::

以下示例 `scrape_config` 添加到 `prometheus.yml`：

```yaml
scrape_configs:
- job_name: "spring"
  metrics_path: "/actuator/prometheus"
  static_configs:
  - targets: ["HOST:PORT"]
```

也支持 [Prometheus Exemplars](https://prometheus.io/docs/prometheus/latest/feature_flags/#exemplars-storage)。
要启用此功能，应存在 [`SpanContext`](https://javadoc.io/doc/io.prometheus/prometheus-metrics-tracer-common/1.7.0/io/prometheus/metrics/tracer/common/SpanContext.html) Bean。
如果你使用已弃用的 Prometheus simpleclient 支持并希望启用该功能，应存在 [`SpanContextSupplier`](https://javadoc.io/doc/io.prometheus/simpleclient_tracer_common/0.16.0/io/prometheus/client/exemplars/tracer/common/SpanContextSupplier.html) Bean。
如果你使用 [Micrometer Tracing](https://docs.micrometer.io/tracing/reference/1.7)，这将为你自动配置，但如果需要，你始终可以创建自己的。
默认情况下，只有采样的追踪才会作为 exemplars 包含。
你可以使用 `management.tracing.exemplars.include` 属性控制此行为。
Prometheus 不支持 `all` 值。
请查看 [Prometheus 文档](https://prometheus.io/docs/prometheus/latest/feature_flags/#exemplars-storage)，因为此功能需要在 Prometheus 端显式启用，并且仅支持使用 [OpenMetrics](https://github.com/OpenObservability/OpenMetrics/blob/v1.0.0/specification/OpenMetrics.md#exemplars) 格式。

对于可能存在时间不足以被抓取的临时或批处理作业，你可以使用 [Prometheus Pushgateway](https://github.com/prometheus/pushgateway) 支持将度量指标暴露给 Prometheus。

要启用 Prometheus Pushgateway 支持，请将以下依赖添加到你的项目中：

```xml
<dependency>
	<groupId>io.prometheus</groupId>
	<artifactId>prometheus-metrics-exporter-pushgateway</artifactId>
</dependency>
```

当类路径上存在 Prometheus Pushgateway 依赖且 `management.prometheus.metrics.export.pushgateway.enabled` 属性设置为 `true` 时，会自动配置 [`PrometheusPushGatewayManager`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/metrics/export/prometheus/PrometheusPushGatewayManager.html) Bean。
它管理将度量指标推送到 Prometheus Pushgateway。

你可以使用 `management.prometheus.metrics.export.pushgateway` 下的属性调整 [`PrometheusPushGatewayManager`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/metrics/export/prometheus/PrometheusPushGatewayManager.html)。
对于高级配置，你还可以提供自己的 [`PrometheusPushGatewayManager`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/metrics/export/prometheus/PrometheusPushGatewayManager.html) Bean。

### Simple {#actuator.metrics.export.simple}

Micrometer 附带一个简单的内存后端，如果没有配置其他注册表，它会自动用作后备。
这让你可以在[度量指标端点](/spring/spring-boot/reference/actuator/metrics#actuator.metrics.endpoint)中查看收集了哪些度量指标。

一旦你使用任何其他可用的后端，内存后端就会自动禁用。
你也可以显式禁用它：

::: code-group
```properties [Properties]
management.simple.metrics.export.enabled=false
```

```yaml [YAML]
management:
  simple:
    metrics:
      export:
        enabled: false
```
:::

### Stackdriver {#actuator.metrics.export.stackdriver}

Stackdriver 注册表定期将度量指标推送到 [Stackdriver](https://cloud.google.com/stackdriver/)。
要将度量指标导出到 SaaS [Stackdriver](https://docs.micrometer.io/micrometer/reference/1.17/implementations/stackdriver)，你必须提供你的 Google Cloud 项目 ID：

::: code-group
```properties [Properties]
management.stackdriver.metrics.export.project-id=my-project
```

```yaml [YAML]
management:
  stackdriver:
    metrics:
      export:
        project-id: "my-project"
```
:::

你还可以更改将度量指标发送到 Stackdriver 的时间间隔：

::: code-group
```properties [Properties]
management.stackdriver.metrics.export.step=30s
```

```yaml [YAML]
management:
  stackdriver:
    metrics:
      export:
        step: "30s"
```
:::

### StatsD {#actuator.metrics.export.statsd}

StatsD 注册表通过 UDP 将度量指标急切地推送到 StatsD 代理。
默认情况下，度量指标导出到在本地机器上运行的 [StatsD](https://docs.micrometer.io/micrometer/reference/1.17/implementations/statsD) 代理。
你可以使用以下方式提供要使用的 StatsD 代理主机、端口和协议：

::: code-group
```properties [Properties]
management.statsd.metrics.export.host=statsd.example.com
management.statsd.metrics.export.port=9125
management.statsd.metrics.export.protocol=udp
```

```yaml [YAML]
management:
  statsd:
    metrics:
      export:
        host: "statsd.example.com"
        port: 9125
        protocol: "udp"
```
:::

你还可以更改要使用的 StatsD 行协议（默认为 Datadog）：

::: code-group
```properties [Properties]
management.statsd.metrics.export.flavor=etsy
```

```yaml [YAML]
management:
  statsd:
    metrics:
      export:
        flavor: "etsy"
```
:::

## 支持的度量指标和仪表 {#actuator.metrics.supported}

Spring Boot 为各种技术提供自动仪表注册。
在大多数情况下，默认值提供合理的度量指标，可以发布到任何受支持的监控系统。

### JVM 度量指标 {#actuator.metrics.supported.jvm}

自动配置通过使用核心 Micrometer 类启用 JVM 度量指标。
JVM 度量指标在 `jvm.` 仪表名称下发布。

提供以下 JVM 度量指标：

- 各种内存和缓冲池详细信息
- 与垃圾收集相关的统计信息
- 线程利用率
- [虚拟线程统计信息](https://docs.micrometer.io/micrometer/reference/reference/jvm.html#_java_21_metrics)（为此，`io.micrometer:micrometer-java21` 必须在类路径上）
- 加载和卸载的类数量
- JVM 版本信息
- JIT 编译时间

### 系统指标 {#actuator.metrics.supported.system}

自动配置通过使用核心 Micrometer 类启用系统度量指标。
系统度量指标在 `system.`、`process.` 和 `disk.` 仪表名称下发布。

提供以下系统度量指标：

- CPU 度量指标
- 文件描述符度量指标
- 运行时间度量指标（应用程序运行的时间量和绝对启动时间的固定计量）
- 可用磁盘空间

### 应用程序启动度量指标 {#actuator.metrics.supported.application-startup}

自动配置公开应用程序启动时间度量指标：

- `application.started.time`：启动应用程序所用的时间。
- `application.ready.time`：应用程序准备好处理请求所用的时间。

度量指标按应用程序类的完全限定名称进行标记。

### 日志记录器度量指标 {#actuator.metrics.supported.logger}

自动配置为 Logback 和 Log4J2 启用事件度量指标。
详细信息在 `log4j2.events.` 或 `logback.events.` 仪表名称下发布。

### 任务执行和调度度量指标 {#actuator.metrics.supported.tasks}

自动配置启用对所有可用的 [`ThreadPoolTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/concurrent/ThreadPoolTaskExecutor.html) 和 [`ThreadPoolTaskScheduler`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/concurrent/ThreadPoolTaskScheduler.html) Bean 的检测，只要底层 [`ThreadPoolExecutor`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/ThreadPoolExecutor.html) 可用。
度量指标按执行器的名称进行标记，该名称源自 Bean 名称。

### JMS 度量指标 {#actuator.metrics.supported.jms}

自动配置启用对所有可用的 [`JmsTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/core/JmsTemplate.html) Bean 和带 [`@JmsListener`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/annotation/JmsListener.html) 注解的方法的检测。
这将分别产生 `"jms.message.publish"` 和 `"jms.message.process"` 度量指标。
有关产生的观测的更多信息，请参阅 [Spring Framework 参考文档](https://docs.spring.io/spring-framework/reference/7.0/integration/observability.html#observability.jms)。

::: info 注意
使用 [`JmsTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/core/JmsTemplate.html) Bean 的 [`JmsClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/core/JmsClient.html) 和 [`JmsMessagingTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/core/JmsMessagingTemplate.html) 也会被检测。
:::

### Spring MVC 度量指标 {#actuator.metrics.supported.spring-mvc}

自动配置启用对 Spring MVC 控制器和函数处理器处理的所有请求的检测。
默认情况下，度量指标以 `http.server.requests` 名称生成。
你可以通过设置 `management.observations.http.server.requests.name` 属性来自定义名称。

有关产生的观测的更多信息，请参阅 [Spring Framework 参考文档](https://docs.spring.io/spring-framework/reference/7.0/integration/observability.html#observability.http-server.servlet)。

要添加到默认标签，请提供一个扩展 `org.springframework.http.server.observation` 包中 [`DefaultServerRequestObservationConvention`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/server/observation/DefaultServerRequestObservationConvention.html) 的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)。
要替换默认标签，请提供一个实现 [`ServerRequestObservationConvention`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/server/observation/ServerRequestObservationConvention.html) 的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)。

::: tip 提示
在某些情况下，在 Web 控制器中处理的异常不会作为请求度量指标标签记录。
应用程序可以选择通过[将处理的异常设置为请求属性](/spring/spring-boot/reference/web/servlet#web.servlet.spring-mvc.error-handling)来记录异常。
:::

默认情况下，处理所有请求。
要自定义过滤器，请提供一个实现 `FilterRegistrationBean<ServerHttpObservationFilter>` 的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)。

### Spring WebFlux 度量指标 {#actuator.metrics.supported.spring-webflux}

自动配置启用对 Spring WebFlux 控制器和函数处理器处理的所有请求的检测。
默认情况下，度量指标以 `http.server.requests` 名称生成。
你可以通过设置 `management.observations.http.server.requests.name` 属性来自定义名称。

有关产生的观测的更多信息，请参阅 [Spring Framework 参考文档](https://docs.spring.io/spring-framework/reference/7.0/integration/observability.html#observability.http-server.reactive)。

要添加到默认标签，请提供一个扩展 `org.springframework.http.server.reactive.observation` 包中 [`DefaultServerRequestObservationConvention`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/server/reactive/observation/DefaultServerRequestObservationConvention.html) 的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)。
要替换默认标签，请提供一个实现 [`ServerRequestObservationConvention`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/server/reactive/observation/ServerRequestObservationConvention.html) 的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)。

::: tip 提示
在某些情况下，在控制器和处理函数中处理的异常不会作为请求度量指标标签记录。
应用程序可以选择通过[将处理的异常设置为请求属性](/spring/spring-boot/reference/web/reactive#web.reactive.webflux.error-handling)来记录异常。
:::

### Jersey 服务器度量指标 {#actuator.metrics.supported.jersey}

自动配置启用对 Jersey JAX-RS 实现处理的所有请求的检测。
默认情况下，度量指标以 `http.server.requests` 名称生成。
你可以通过设置 `management.observations.http.server.requests.name` 属性来自定义名称。

默认情况下，Jersey 服务器度量指标使用以下信息进行标记：

| 标签 | 描述 |
| --- | --- |
| `exception` | 处理请求时抛出的任何异常的简单类名。 |
| `method` | 请求的方法（例如 `GET` 或 `POST`） |
| `outcome` | 基于响应状态码的请求结果。1xx 是 `INFORMATIONAL`，2xx 是 `SUCCESS`，3xx 是 `REDIRECTION`，4xx 是 `CLIENT_ERROR`，5xx 是 `SERVER_ERROR` |
| `status` | 响应的 HTTP 状态码（例如 `200` 或 `500`） |
| `uri` | 变量替换之前的请求 URI 模板（如果可能）（例如 `/api/person/{id}`） |

要自定义标签，请提供一个实现 [`JerseyObservationConvention`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/binder/jersey/server/JerseyObservationConvention.html) 的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)。

### SSL Bundle 度量指标 {#actuator.metrics.supported.ssl}

Spring Boot Actuator 发布关于 SSL bundle 的过期度量指标。
`ssl.chain.expiry` 度量指标以秒为单位测量密钥存储和信任存储中每个证书链的过期日期。
如果链已过期，此数字将为负数。
此度量指标使用以下信息进行标记：

| 标签 | 描述 |
| --- | --- |
| `bundle` | 包含证书链的 bundle 名称 |
| `certificate` | 链中最快过期的证书的序列号（十六进制格式） |
| `chain` | 证书链的名称。 |
| `source` | 证书链是来自密钥存储（`keystore`）还是信任存储（`truststore`） |

### HTTP 客户端度量指标 {#actuator.metrics.supported.http-clients}

Spring Boot Actuator 管理 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html)、[`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html) 和 [`RestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient.html) 的检测。
为此，你必须注入自动配置的构建器并使用它来创建实例：

- 用于 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html) 的 [`RestTemplateBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/RestTemplateBuilder.html)
- 用于 [`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html) 的 [`WebClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient$Builder.html)
- 用于 [`RestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient.html) 的 [`RestClient$Builder`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient$Builder.html)

你也可以手动应用负责此检测的自定义器，即 [`ObservationRestTemplateCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/observation/ObservationRestTemplateCustomizer.html)、[`ObservationWebClientCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webclient/observation/ObservationWebClientCustomizer.html) 和 [`ObservationRestClientCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/restclient/observation/ObservationRestClientCustomizer.html)。

默认情况下，度量指标以 `http.client.requests` 名称生成。
你可以通过设置 `management.observations.http.client.requests.name` 属性来自定义名称。

有关产生的观测的更多信息，请参阅 [Spring Framework 参考文档](https://docs.spring.io/spring-framework/reference/7.0/integration/observability.html#observability.http-client)。

要在使用 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html) 或 [`RestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient.html) 时自定义标签，请提供一个实现 `org.springframework.http.client.observation` 包中 [`ClientRequestObservationConvention`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/client/observation/ClientRequestObservationConvention.html) 的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)。
要在使用 [`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html) 时自定义标签，请提供一个实现 `org.springframework.web.reactive.function.client` 包中 [`ClientRequestObservationConvention`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/ClientRequestObservationConvention.html) 的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)。

### Tomcat 度量指标 {#actuator.metrics.supported.tomcat}

只有当 MBean [`Registry`](https://tomcat.apache.org/tomcat-11.0-doc/api/org/apache/tomcat/util/modeler/Registry.html) 启用时，自动配置才会启用 Tomcat 的检测。
默认情况下，MBean 注册表是禁用的，但你可以通过将 `server.tomcat.mbeanregistry.enabled` 设置为 `true` 来启用它。

Tomcat 度量指标在 `tomcat.` 仪表名称下发布。

### 缓存指标 {#actuator.metrics.supported.cache}

自动配置在启动时启用对所有可用的 [`Cache`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/Cache.html) 实例的检测，度量指标以 `cache` 为前缀。
缓存检测针对一组基本的度量指标进行了标准化。
还提供额外的、特定于缓存的度量指标。

支持以下缓存库：

- Cache2k
- Caffeine
- Hazelcast
- 任何兼容的 JCache (JSR-107) 实现
- Redis

::: warning 警告
应启用度量指标以便自动配置能够获取它们。
有关更多详细信息，请参阅你正在使用的缓存库的文档。
:::

度量指标按缓存名称和 [`CacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/CacheManager.html) 的名称进行标记，该名称源自 Bean 名称。

::: info 注意
只有在启动时配置的缓存才会绑定到注册表。
对于未在缓存配置中定义的缓存，例如在启动阶段之后动态创建或以编程方式创建的缓存，需要显式注册。
提供了一个 [`CacheMetricsRegistrar`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/cache/metrics/CacheMetricsRegistrar.html) Bean 来简化该过程。
:::

### Spring Batch 度量指标 {#actuator.metrics.supported.spring-batch}

请参阅 [Spring Batch 参考文档](https://docs.spring.io/spring-batch/reference/6.0/monitoring-and-metrics.html)。

### Spring GraphQL 度量指标 {#actuator.metrics.supported.spring-graphql}

请参阅 [Spring GraphQL 参考文档](https://docs.spring.io/spring-graphql/reference/2.0/observability.html)。

### 数据源指标 {#actuator.metrics.supported.jdbc}

自动配置启用对所有可用的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 对象的检测，度量指标以 `jdbc.connections` 为前缀。
数据源检测会产生表示池中当前活动、空闲、最大允许和最小允许连接的计量。

度量指标也按基于 Bean 名称计算的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 名称进行标记。

::: tip 提示
默认情况下，Spring Boot 为所有受支持的数据源提供元数据。
如果不支持你喜欢的数据源，你可以添加额外的 [`DataSourcePoolMetadataProvider`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/metadata/DataSourcePoolMetadataProvider.html) Bean。
有关示例，请参阅 [`DataSourcePoolMetadataProvidersConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/autoconfigure/DataSourcePoolMetadataProvidersConfiguration.html)。
:::

此外，Hikari 特定的度量指标以 `hikaricp` 前缀公开。
每个度量指标都按池的名称进行标记（你可以使用 `spring.datasource.name` 来控制）。

### Hibernate 度量指标 {#actuator.metrics.supported.hibernate}

如果 `org.hibernate.orm:hibernate-micrometer` 在类路径上，所有启用了统计信息的可用 Hibernate [`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html) 实例都会用名为 `hibernate` 的度量指标进行检测。

度量指标也按 [`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html) 的名称进行标记，该名称源自 Bean 名称。

要启用统计信息，标准 JPA 属性 `hibernate.generate_statistics` 必须设置为 `true`。
你可以在自动配置的 [`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html) 上启用它：

::: code-group
```properties [Properties]
spring.jpa.properties[hibernate.generate_statistics]=true
```

```yaml [YAML]
spring:
  jpa:
    properties:
      "[hibernate.generate_statistics]": true
```
:::

### Spring Data Repository 度量指标 {#actuator.metrics.supported.spring-data-repository}

自动配置启用对所有 Spring Data [`Repository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/Repository.html) 方法调用的检测。
默认情况下，度量指标以 `spring.data.repository.invocations` 名称生成。
你可以通过设置 `management.metrics.data.repository.metric-name` 属性来自定义名称。

[`Repository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/Repository.html) 接口和方法支持 `io.micrometer.core.annotation` 包中的 [`@Timed`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/annotation/Timed.html) 注解。
如果你不想为所有 [`Repository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/Repository.html) 调用记录度量指标，你可以将 `management.metrics.data.repository.autotime.enabled` 设置为 `false`，然后仅使用 [`@Timed`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/annotation/Timed.html) 注解。

::: info 注意
带有 `longTask = true` 的 [`@Timed`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/annotation/Timed.html) 注解为该方法启用长任务计时器。
长任务计时器需要单独的度量指标名称，可以与短任务计时器叠加使用。
:::

默认情况下，仓库调用相关的度量指标使用以下信息进行标记：

| 标签 | 描述 |
| --- | --- |
| `repository` | 源 [`Repository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/Repository.html) 的简单类名。 |
| `method` | 被调用的 [`Repository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/Repository.html) 方法的名称。 |
| `state` | 结果状态（`SUCCESS`、`ERROR`、`CANCELED` 或 `RUNNING`）。 |
| `exception` | 调用中抛出的任何异常的简单类名。 |

要替换默认标签，请提供一个实现 [`RepositoryTagsProvider`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/metrics/RepositoryTagsProvider.html) 的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)。

### RabbitMQ 度量指标 {#actuator.metrics.supported.rabbitmq}

自动配置启用对所有可用 RabbitMQ 连接工厂的检测，使用名为 `rabbitmq` 的度量指标。

### Spring集成 {#actuator.metrics.supported.spring-integration}

只要 [`MeterRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/MeterRegistry.html) Bean 可用，Spring Integration 就会自动提供 [Micrometer 支持](https://docs.spring.io/spring-integration/reference/7.1/metrics.html#micrometer-integration)。
度量指标在 `spring.integration.` 仪表名称下发布。

### Kafka 度量指标 {#actuator.metrics.supported.kafka}

自动配置分别为自动配置的消费者工厂和生产者工厂注册 [`MicrometerConsumerListener`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/core/MicrometerConsumerListener.html) 和 [`MicrometerProducerListener`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/core/MicrometerProducerListener.html)。
它还为 [`StreamsBuilderFactoryBean`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/config/StreamsBuilderFactoryBean.html) 注册 [`KafkaStreamsMicrometerListener`](https://docs.spring.io/spring-kafka/docs/4.1.x/api/org/springframework/kafka/streams/KafkaStreamsMicrometerListener.html)。
有关更多详细信息，请参阅 Spring Kafka 文档的 [Micrometer Native Metrics](https://docs.spring.io/spring-kafka/reference/4.1/kafka/micrometer.html#micrometer-native) 部分。

### MongoDB 度量指标 {#actuator.metrics.supported.mongodb}

本节简要介绍 MongoDB 的可用度量指标。

#### MongoDB 命令度量指标 {#actuator.metrics.supported.mongodb.command}

自动配置向自动配置的 `MongoClient` 注册 [`MongoMetricsCommandListener`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/binder/mongodb/MongoMetricsCommandListener.html)。

为发给底层 MongoDB 驱动程序的每个命令创建一个名为 `mongodb.driver.commands` 的计时器度量指标。
默认情况下，每个度量指标使用以下信息进行标记：

| 标签 | 描述 |
| --- | --- |
| `command` | 发出的命令的名称。 |
| `cluster.id` | 命令发送到的集群的标识符。 |
| `server.address` | 命令发送到的服务器的地址。 |
| `status` | 命令的结果（`SUCCESS` 或 `FAILED`）。 |

要替换默认的度量指标标签，请定义一个 [`MongoCommandTagsProvider`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/binder/mongodb/MongoCommandTagsProvider.html) Bean，如下例所示：

::: code-group
```java [Java]
import io.micrometer.core.instrument.binder.mongodb.MongoCommandTagsProvider;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyCommandTagsProviderConfiguration {

	@Bean
	public MongoCommandTagsProvider customCommandTagsProvider() {
		return new CustomCommandTagsProvider();
	}

}
```

```kotlin [Kotlin]
import io.micrometer.core.instrument.binder.mongodb.MongoCommandTagsProvider
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyCommandTagsProviderConfiguration {

	@Bean
	fun customCommandTagsProvider(): MongoCommandTagsProvider? {
		return CustomCommandTagsProvider()
	}

}
```
:::

要禁用自动配置的命令度量指标，请设置以下属性：

::: code-group
```properties [Properties]
management.metrics.mongodb.command.enabled=false
```

```yaml [YAML]
management:
  metrics:
    mongodb:
      command:
        enabled: false
```
:::

#### MongoDB 连接池度量指标 {#actuator.metrics.supported.mongodb.connection-pool}

自动配置向自动配置的 `MongoClient` 注册 [`MongoMetricsConnectionPoolListener`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/binder/mongodb/MongoMetricsConnectionPoolListener.html)。

为连接池创建以下计量度量指标：

- `mongodb.driver.pool.size` 报告连接池的当前大小，包括空闲和正在使用的成员。
- `mongodb.driver.pool.checkedout` 报告当前正在使用的连接数。
- `mongodb.driver.pool.waitqueuesize` 报告从池中获取连接的等待队列的当前大小。

默认情况下，每个度量指标使用以下信息进行标记：

| 标签 | 描述 |
| --- | --- |
| `cluster.id` | 连接池对应的集群的标识符。 |
| `server.address` | 连接池对应的服务器的地址。 |

要替换默认的度量指标标签，请定义一个 [`MongoConnectionPoolTagsProvider`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/binder/mongodb/MongoConnectionPoolTagsProvider.html) Bean：

::: code-group
```java [Java]
import io.micrometer.core.instrument.binder.mongodb.MongoConnectionPoolTagsProvider;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyConnectionPoolTagsProviderConfiguration {

	@Bean
	public MongoConnectionPoolTagsProvider customConnectionPoolTagsProvider() {
		return new CustomConnectionPoolTagsProvider();
	}

}
```

```kotlin [Kotlin]
import io.micrometer.core.instrument.binder.mongodb.MongoConnectionPoolTagsProvider
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyConnectionPoolTagsProviderConfiguration {

	@Bean
	fun customConnectionPoolTagsProvider(): MongoConnectionPoolTagsProvider {
		return CustomConnectionPoolTagsProvider()
	}

}
```
:::

要禁用自动配置的连接池度量指标，请设置以下属性：

::: code-group
```properties [Properties]
management.metrics.mongodb.connectionpool.enabled=false
```

```yaml [YAML]
management:
  metrics:
    mongodb:
      connectionpool:
        enabled: false
```
:::

### Neo4j 度量指标 {#actuator.metrics.supported.neo4j}

自动配置为自动配置的 [`Driver`](https://javadoc.io/doc/org.neo4j.driver/neo4j-java-driver/6.1.0/org/neo4j/driver/Driver.html) 注册 [`MicrometerObservationProvider`](https://javadoc.io/doc/org.neo4j.driver/neo4j-java-driver/6.1.0/org/neo4j/driver/observation/micrometer/MicrometerObservationProvider.html)。

要覆盖此行为，你可以注册一个顺序大于零的 [`ConfigBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/neo4j/autoconfigure/ConfigBuilderCustomizer.html) Bean。

### Jetty 度量指标 {#actuator.metrics.supported.jetty}

自动配置使用 Micrometer 的 [`JettyServerThreadPoolMetrics`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/binder/jetty/JettyServerThreadPoolMetrics.html) 为 Jetty 的 [`ThreadPool`](https://javadoc.jetty.org/jetty-12/org/eclipse/jetty/util/thread/ThreadPool.html) 绑定度量指标。
Jetty 的 [`Connector`](https://javadoc.jetty.org/jetty-12/org/eclipse/jetty/server/Connector.html) 实例的度量指标使用 Micrometer 的 [`JettyConnectionMetrics`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/binder/jetty/JettyConnectionMetrics.html) 绑定，当 `server.ssl.enabled` 设置为 `true` 时，还使用 Micrometer 的 [`JettySslHandshakeMetrics`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/binder/jetty/JettySslHandshakeMetrics.html)。

### Redis 度量指标 {#actuator.metrics.supported.redis}

自动配置为自动配置的 [`LettuceConnectionFactory`](https://docs.spring.io/spring-data/redis/reference/2026.0.3/api/java/org/springframework/data/redis/connection/lettuce/LettuceConnectionFactory.html) 注册 [`MicrometerTracing`](https://javadoc.io/doc/io.lettuce/lettuce-core/7.5.2.RELEASE/io/lettuce/core/tracing/MicrometerTracing.html)。
有关更多详细信息，请参阅 Lettuce 文档的[可观测性部分](https://redis.github.io/lettuce/advanced-usage/observability)。

## 注册自定义度量指标 {#actuator.metrics.registering-custom}

要注册自定义度量指标，请将 [`MeterRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/MeterRegistry.html) 注入到你的组件中：

::: code-group
```java [Java]
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Tags;

import org.springframework.stereotype.Component;

@Component
public class MyBean {

	private final Dictionary dictionary;

	public MyBean(MeterRegistry registry) {
		this.dictionary = Dictionary.load();
		registry.gauge("dictionary.size", Tags.empty(), this.dictionary.getWords().size());
	}

}
```

```kotlin [Kotlin]
import io.micrometer.core.instrument.MeterRegistry
import io.micrometer.core.instrument.Tags
import org.springframework.stereotype.Component

@Component
class MyBean(registry: MeterRegistry) {

	private val dictionary: Dictionary

	init {
		dictionary = Dictionary.load()
		registry.gauge("dictionary.size", Tags.empty(), dictionary.words.size)
	}

}
```
:::

如果你的度量指标依赖于其他 Bean，我们建议你使用 [`MeterBinder`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/binder/MeterBinder.html) 来注册它们：

::: code-group
```java [Java]
import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.binder.MeterBinder;

import org.springframework.context.annotation.Bean;

public class MyMeterBinderConfiguration {

	@Bean
	public MeterBinder queueSize(Queue queue) {
		return (registry) -> Gauge.builder("queueSize", queue::size).register(registry);
	}

}
```

```kotlin [Kotlin]
import io.micrometer.core.instrument.Gauge
import io.micrometer.core.instrument.binder.MeterBinder
import org.springframework.context.annotation.Bean

class MyMeterBinderConfiguration {

	@Bean
	fun queueSize(queue: Queue): MeterBinder {
		return MeterBinder { registry ->
			Gauge.builder("queueSize", queue::size).register(registry)
		}
	}

}
```
:::

使用 [`MeterBinder`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/binder/MeterBinder.html) 确保正确的依赖关系被设置，并且在检索度量指标值时 Bean 是可用的。
如果你发现你在组件或应用程序中重复检测一组度量指标，[`MeterBinder`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/binder/MeterBinder.html) 实现也会很有用。

::: info 注意
默认情况下，来自所有 [`MeterBinder`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/binder/MeterBinder.html) Bean 的度量指标会自动绑定到 Spring 管理的 [`MeterRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/MeterRegistry.html)。
:::

## 自定义单个度量指标 {#actuator.metrics.customizing}

如果你需要对特定的 [`Meter`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/Meter.html) 实例应用自定义，你可以使用 [`MeterFilter`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/config/MeterFilter.html) 接口。

例如，如果你想将所有以 `com.example` 开头的仪表 ID 的 `mytag.region` 标签重命名为 `mytag.area`，你可以执行以下操作：

::: code-group
```java [Java]
import io.micrometer.core.instrument.config.MeterFilter;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyMetricsFilterConfiguration {

	@Bean
	public MeterFilter renameRegionTagMeterFilter() {
		return MeterFilter.renameTag("com.example", "mytag.region", "mytag.area");
	}

}
```

```kotlin [Kotlin]
import io.micrometer.core.instrument.config.MeterFilter
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyMetricsFilterConfiguration {

	@Bean
	fun renameRegionTagMeterFilter(): MeterFilter {
		return MeterFilter.renameTag("com.example", "mytag.region", "mytag.area")
	}

}
```
:::

::: info 注意
默认情况下，所有 [`MeterFilter`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/config/MeterFilter.html) Bean 会自动绑定到 Spring 管理的 [`MeterRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/MeterRegistry.html)。
确保使用 Spring 管理的 [`MeterRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/MeterRegistry.html) 注册你的度量指标，而不是使用 [`Metrics`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/Metrics.html) 上的任何静态方法。
这些使用的是非 Spring 管理的全局注册表。
:::

### 通用标签 {#actuator.metrics.customizing.common-tags}

通用标签通常用于对运行环境进行维度下钻，例如主机、实例、区域、堆栈等。
通用标签应用于所有仪表，可以按如下示例进行配置：

::: code-group
```properties [Properties]
management.metrics.tags.region=us-east-1
management.metrics.tags.stack=prod
```

```yaml [YAML]
management:
  metrics:
    tags:
      region: "us-east-1"
      stack: "prod"
```
:::

上述示例为所有仪表添加了 `region` 和 `stack` 标签，值分别为 `us-east-1` 和 `prod`。

::: info 注意
如果使用 Graphite，通用标签的顺序很重要。
由于使用此方法无法保证通用标签的顺序，建议 Graphite 用户定义自定义 [`MeterFilter`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/config/MeterFilter.html)。
:::

### 按仪表属性 {#actuator.metrics.customizing.per-meter-properties}

除了 [`MeterFilter`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/config/MeterFilter.html) Bean 之外，你还可以使用属性按仪表应用有限的自定义集。
按仪表自定义使用 Spring Boot 的 [`PropertiesMeterFilter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/metrics/autoconfigure/PropertiesMeterFilter.html) 应用于以给定名称开头的任何仪表 ID。
以下示例过滤掉任何 ID 以 `example.remote` 开头的仪表。

::: code-group
```properties [Properties]
management.metrics.enable.example.remote=false
```

```yaml [YAML]
management:
  metrics:
    enable:
      example:
        remote: false
```
:::

以下属性允许按仪表自定义：

**按仪表自定义**

| 属性 | 描述 |
| --- | --- |
| `management.metrics.enable` | 是否接受具有特定 ID 的仪表。不被接受的仪表将从 [`MeterRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/MeterRegistry.html) 中过滤掉。 |
| `management.metrics.distribution.percentiles-histogram` | 是否发布适合计算可聚合（跨维度）百分位数近似值的直方图。 |
| `management.metrics.distribution.minimum-expected-value`, `management.metrics.distribution.maximum-expected-value` | 通过限制预期值的范围来发布更少的直方图桶。 |
| `management.metrics.distribution.percentiles` | 发布在应用程序中计算的百分位数值 |
| `management.metrics.distribution.expiry`, `management.metrics.distribution.buffer-length` | 通过将样本累积在可配置过期后轮换的环形缓冲区中，为近期样本赋予更大的权重，缓冲区长度可配置。 |
| `management.metrics.distribution.slo` | 发布具有由服务级别目标定义的桶的累积直方图。 |

有关 `percentiles-histogram`、`percentiles` 和 `slo` 背后概念的更多详细信息，请参阅 Micrometer 文档的[直方图和百分位数](https://docs.micrometer.io/micrometer/reference/1.17/concepts/histogram-quantiles.html)部分。

## 度量指标端点 {#actuator.metrics.endpoint}

Spring Boot 提供一个 `metrics` 端点，你可以用它来诊断性地检查应用程序收集的度量指标。
该端点默认不可用，必须公开。
有关更多详细信息，请参阅[公开端点](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.exposing)。

导航到 `/actuator/metrics` 会显示可用仪表名称的列表。
你可以通过将其名称作为选择器来深入查看特定仪表的信息 — for example, `/actuator/metrics/jvm.memory.max`.

::: tip 提示
你在这里使用的名称应该与代码中使用的名称匹配，而不是为监控系统进行命名规范化后的名称。
换句话说，如果 `jvm.memory.max` 由于其蛇形命名规范在 Prometheus 中显示为 `jvm_memory_max`，你在 `metrics` 端点检查仪表时仍应使用 `jvm.memory.max` 作为选择器。
:::

你还可以在 URL 末尾添加任意数量的 `tag=KEY:VALUE` 查询参数来对仪表进行维度下钻 — for example, `/actuator/metrics/jvm.memory.max?tag=area:nonheap`.

::: tip 提示
报告的测量值是与仪表名称和已应用的任何标签匹配的所有仪表的统计信息的*总和*。
在前面的示例中，返回的 `Value` 统计信息是堆的”Code Cache”、”Compressed Class Space”和”Metaspace”区域的最大内存占用量的总和。
如果你只想查看”Metaspace”的最大大小，你可以添加额外的 `tag=id:Metaspace` — that is, `/actuator/metrics/jvm.memory.max?tag=area:nonheap&tag=id:Metaspace`.
:::

## 与 Micrometer Observation 的集成 {#actuator.metrics.micrometer-observation}

[`DefaultMeterObservationHandler`](https://javadoc.io/doc/io.micrometer/micrometer-core/1.17.3/io/micrometer/core/instrument/observation/DefaultMeterObservationHandler.html) 会自动注册到 [`ObservationRegistry`](https://javadoc.io/doc/io.micrometer/micrometer-observation/1.17.3/io/micrometer/observation/ObservationRegistry.html) 上，它为每个完成的观测创建度量指标。
