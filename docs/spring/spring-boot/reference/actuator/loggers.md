# 日志记录器 {#actuator.loggers}

Spring Boot Actuator 包含在运行时查看和配置应用程序日志级别的功能。
你可以查看整个列表或单个日志记录器的配置，其中包括显式配置的日志级别以及日志框架赋予它的有效日志级别。
这些级别可以是以下之一：

- `TRACE`
- `DEBUG`
- `INFO`
- `WARN`
- `ERROR`
- `FATAL`
- `OFF`
- `null`

`null` 表示没有显式配置。

## 配置日志记录器 {#actuator.loggers.configure}

要配置给定的日志记录器，请向资源的 URI `POST` 一个部分实体，如以下示例所示：

```json
{
	"configuredLevel": "DEBUG"
}
```

::: tip 提示
要”重置”日志记录器的特定级别（改用默认配置），可以将 `configuredLevel` 的值传递为 `null`。
:::

## OpenTelemetry {#actuator.loggers.opentelemetry}

默认情况下，未配置通过 OpenTelemetry 进行日志记录。
你必须提供 OpenTelemetry 日志端点的位置来配置它：

::: code-group
```properties [Properties]
management.opentelemetry.logging.export.otlp.endpoint=https://otlp.example.com:4318/v1/logs
```

```yaml [YAML]
management:
  opentelemetry:
    logging:
      export:
        otlp:
          endpoint: "https://otlp.example.com:4318/v1/logs"
```
:::

`management.opentelemetry.logging.export.*` 配置属性可用于配置 [`BatchLogRecordProcessor`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk-logs/1.62.0/io/opentelemetry/sdk/logs/export/BatchLogRecordProcessor.html)。
例如，要将导出间隔更改为 15 秒：

::: code-group
```properties [Properties]
management.opentelemetry.logging.export.schedule-delay=15s
```

```yaml [YAML]
management:
  opentelemetry:
    logging:
      export:
        schedule-delay: "15s"
```
:::

`management.opentelemetry.logging.limits.*` 配置属性可用于配置日志记录限制。
例如，要将每条日志记录的属性数限制为 64，最大属性值长度限制为 256 个字符：

::: code-group
```properties [Properties]
management.opentelemetry.logging.limits.max-attributes=64
management.opentelemetry.logging.limits.max-attribute-value-length=256
```

```yaml [YAML]
management:
  opentelemetry:
    logging:
      limits:
        max-attributes: 64
        max-attribute-value-length: 256
```
:::

如果你需要完全控制，可以注册一个自定义的 [`LogLimits`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-sdk-logs/1.62.0/io/opentelemetry/sdk/logs/LogLimits.html) Bean。

::: info 注意
OpenTelemetry Logback appender 和 Log4j appender 不是 Spring Boot 的一部分。
有关更多详情，请参阅 [OpenTelemetry Java instrumentation GitHub 仓库](https://github.com/open-telemetry/opentelemetry-java-instrumentation)中的 [OpenTelemetry Logback appender](https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/instrumentation/logback/logback-appender-1.0/library) 或 [OpenTelemetry Log4j2 appender](https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/instrumentation/log4j/log4j-appender-2.17/library)。
:::

::: tip 提示
你必须在 `logback-spring.xml` 或 `log4j2-spring.xml` 配置中配置 appender 才能使 OpenTelemetry 日志记录正常工作。
:::

Logback 和 Log4j 的 `OpenTelemetryAppender` 都需要访问 [`OpenTelemetry`](https://javadoc.io/doc/io.opentelemetry/opentelemetry-api/1.62.0/io/opentelemetry/api/OpenTelemetry.html) 实例才能正常工作。
此实例必须在应用程序启动期间以编程方式设置，可以这样做：

::: code-group
```java [Java]
import io.opentelemetry.api.OpenTelemetry;
import io.opentelemetry.instrumentation.logback.appender.v1_0.OpenTelemetryAppender;

import org.springframework.beans.factory.InitializingBean;
import org.springframework.stereotype.Component;

@Component
class OpenTelemetryAppenderInitializer implements InitializingBean {

	private final OpenTelemetry openTelemetry;

	OpenTelemetryAppenderInitializer(OpenTelemetry openTelemetry) {
		this.openTelemetry = openTelemetry;
	}

	@Override
	public void afterPropertiesSet() {
		OpenTelemetryAppender.install(this.openTelemetry);
	}

}
```

```kotlin [Kotlin]
import io.opentelemetry.api.OpenTelemetry
import io.opentelemetry.instrumentation.logback.appender.v1_0.OpenTelemetryAppender
import org.springframework.beans.factory.InitializingBean
import org.springframework.stereotype.Component

@Component
class OpenTelemetryAppenderInitializer(
	private val openTelemetry: OpenTelemetry
) : InitializingBean {

	override fun afterPropertiesSet() = OpenTelemetryAppender.install(openTelemetry)

}
```
:::
