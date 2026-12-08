# 日志 {#features.logging}

Spring Boot uses [Commons Logging](https://commons.apache.org/logging) for all internal logging but leaves the underlying log implementation open.
Default configurations are provided for [Java Util Logging](https://docs.oracle.com/en/java/javase/17/docs/api/java.logging/java/util/logging/package-summary.html), [Log4j2](https://logging.apache.org/log4j/2.x/), and [Logback](https://logback.qos.ch/).
In each case, loggers are pre-configured to use console output with optional file output also available.

By default, if you use the starters, Logback is used for logging.
Appropriate Logback routing is also included to ensure that dependent libraries that use Java Util Logging, Commons Logging, Log4J, or SLF4J all work correctly.

::: tip TIP
There are a lot of logging frameworks available for Java.
Do not worry if the above list seems confusing.
Generally, you do not need to change your logging dependencies and the Spring Boot defaults work just fine.
:::

::: tip TIP
When you deploy your application to a servlet container or application server, logging performed with the Java Util Logging API is not routed into your application’s logs.
This prevents logging performed by the container or other applications that have been deployed to it from appearing in your application’s logs.
:::

## 日志格式 {#features.logging.log-format}

The default log output from Spring Boot resembles the following example:

```
# (generated when building the documentation)
```

输出的节点（items）如下：

- Date and Time: Millisecond precision and easily sortable.
- Log Level: `ERROR`, `WARN`, `INFO`, `DEBUG`, or `TRACE`.
- Process ID.
- A `---` separator to distinguish the start of actual log messages.
- Application name: Enclosed in square brackets (logged by default only if `spring.application.name` is set)
- Application group: Enclosed in square brackets (logged by default only if `spring.application.group` is set)
- Thread name: Enclosed in square brackets (may be truncated for console output).
- Correlation ID: If tracing is enabled (not shown in the sample above)
- Logger name: This is usually the source class name (often abbreviated).
- The log message.

::: info NOTE
Logback没有`FATAL`级别，它会映射到`ERROR`。
:::

::: tip TIP
If you have a `spring.application.name` property but don’t want it logged you can set `logging.include-application-name` to `false`.
:::

::: tip TIP
If you have a `spring.application.group` property but don’t want it logged you can set `logging.include-application-group` to `false`.
:::

::: tip TIP
For more details about correlation IDs, please [see this documentation](/spring/spring-boot/reference/actuator/tracing#actuator.micrometer-tracing.logging).
:::

## 控制台输出 {#features.logging.console-output}

The default log configuration echoes messages to the console as they are written.
By default, `ERROR`-level, `WARN`-level, and `INFO`-level messages are logged.
You can also enable a “debug” mode by starting your application with a `--debug` flag.

```shell
$ java -jar myapp.jar --debug
```

::: info NOTE
You can also specify `debug=true` in your `application.properties`.
:::

当debug模式启用时，一系列核心loggers（内嵌容器，Hibernate，Spring Boot等）记录的日志会变多，但不会输出所有的信息。

相应地，你可以在启动应用时，通过`--trace`（或在`application.properties`设置`trace=true`）启用"trace"模式，该模式能够追踪核心loggers（内嵌容器，Hibernate生成的schema，Spring全部的portfolio）的所有日志信息。

If you want to disable console-based logging, you can set the `logging.console.enabled` property to `false`.

### Color-coded输出 {#features.logging.console-output.color-coded}

如果你的终端支持ANSI，Spring Boot将使用彩色编码（color output）输出日志以增强可读性，你可以将`spring.output.ansi.enabled`设置为一个支持的值来覆盖默认设置。

彩色编码（Color coding）使用`%clr`表达式进行配置，在其最简单的形式中，转换器会根据日志级别使用不同的颜色输出日志，例如：

```
%clr(%5p)
```

The following table describes the mapping of log levels to colors:

| Level | Color |
| --- | --- |
| `FATAL` | Red |
| `ERROR` | Red |
| `WARN` | Yellow |
| `INFO` | Green |
| `DEBUG` | Green |
| `TRACE` | Green |

Alternatively, you can specify the color and styles that should be used by providing them as options to the conversion.
For example, to make the text yellow and bold, use the following setting:

```
%clr(%d{yyyy-MM-dd'T'HH:mm:ss.SSSXXX}){yellow,bold}
```

The following text colors are supported:

- `black`
- `blue`
- `bright_black`
- `bright_blue`
- `bright_cyan`
- `bright_green`
- `bright_magenta`
- `bright_red`
- `bright_white`
- `bright_yellow`
- `cyan`
- `green`
- `magenta`
- `red`
- `white`
- `yellow`

The following background colors are supported:

- `bg_black`
- `bg_blue`
- `bg_bright_black`
- `bg_bright_blue`
- `bg_bright_cyan`
- `bg_bright_green`
- `bg_bright_magenta`
- `bg_bright_red`
- `bg_bright_white`
- `bg_bright_yellow`
- `bg_cyan`
- `bg_green`
- `bg_magenta`
- `bg_red`
- `bg_white`
- `bg_yellow`

支持的颜色，样式如下：

- `bold`
- `faint`
- `italic`
- `normal`
- `reverse`
- `underline`

## 文件输出 {#features.logging.file-output}

By default, Spring Boot logs only to the console and does not write log files.
If you want to write log files in addition to the console output, you need to set a `logging.file.name` or `logging.file.path` property (for example, in your `application.properties`).
If both properties are set, `logging.file.path` is ignored and only `logging.file.name` is used.

下表展示如何组合使用`logging.*`：

**Logging properties**

| `logging.file.name` | `logging.file.path` | Description |
| --- | --- | --- |
| *(none)* | *(none)* | Console only logging. |
| Specific file (for example, `my.log`) | *(none)* | Writes to the location specified by `logging.file.name`.   The location can be absolute or relative to the current directory. |
| *(none)* | Specific directory (for example, `/var/log`) | Writes `spring.log` to the directory specified by `logging.file.path`.   The directory can be absolute or relative to the current directory. |
| Specific file | Specific directory | Writes to the location specified by `logging.file.name` and ignores `logging.file.path`.   The location can be absolute or relative to the current directory. |

Log files rotate when they reach 10 MB and, as with console output, `ERROR`-level, `WARN`-level, and `INFO`-level messages are logged by default.
Note that Log4J2 requires `logging.file.path` to be set with such configuration.

::: tip TIP
Logging properties are independent of the actual logging infrastructure.
As a result, specific configuration keys (such as `logback.configurationFile` for Logback) are not managed by spring Boot.
:::

## File Rotation {#features.logging.file-rotation}

If you are using Logback or Log4j2, it is possible to fine-tune log rotation settings using your `application.properties` or `application.yaml` file.
For all other logging system, you will need to configure rotation settings directly yourself.

The following rotation policy properties are supported for Logback:

| Name | Description |
| --- | --- |
| `logging.logback.rollingpolicy.file-name-pattern` | The filename pattern used to create log archives. |
| `logging.logback.rollingpolicy.clean-history-on-start` | If log archive cleanup should occur when the application starts. |
| `logging.logback.rollingpolicy.max-file-size` | The maximum size of log file before it is archived. |
| `logging.logback.rollingpolicy.total-size-cap` | The maximum amount of size log archives can take before being deleted. |
| `logging.logback.rollingpolicy.max-history` | The maximum number of archive log files to keep (defaults to 7). |

If you are using Log4j2, the following rotation policy properties are available:

| Name | Description |
| --- | --- |
| `logging.log4j2.rollingpolicy.file-name-pattern` | The filename pattern used to create log archives. |
| `logging.log4j2.rollingpolicy.max-file-size` | The maximum size of log file before it is archived (defaults to 10MB). |
| `logging.log4j2.rollingpolicy.max-history` | The maximum number of archive log files to keep (defaults to 7). |
| `logging.log4j2.rollingpolicy.strategy` | Rolling policy strategy (defaults to 'size'). |
| `logging.log4j2.rollingpolicy.cron` | Cron expression used when the strategy is 'cron' (default to every day at midnight). |
| `logging.log4j2.rollingpolicy.time-interval` | Time based triggering interval when the strategy is 'time' or 'size-and-time' (default to 1). |
| `logging.log4j2.rollingpolicy.time-modulate` | Whether to align the next rollover time to occur at the top of the interval when the strategy is time based (defaults to `false`). |

## 日志级别 {#features.logging.log-levels}

All the supported logging systems can have the logger levels set in the Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) (for example, in `application.properties`) by using `0` where `level` is one of TRACE, DEBUG, INFO, WARN, ERROR, FATAL, or OFF.
The `root` logger can be configured by using `logging.level.root`.

The following example shows potential logging settings in `application.properties`:

::: code-group
```properties [Properties]
logging.level.root=warn
logging.level.org.springframework.web=debug
logging.level.org.hibernate=error
```

```yaml [YAML]
logging:
  level:
    root: "warn"
    org.springframework.web: "debug"
    org.hibernate: "error"
```
:::

It is also possible to set logging levels using environment variables.
For example, `LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_WEB=DEBUG` will set `org.springframework.web` to `DEBUG`.

::: info NOTE
The above approach will only work for package level logging.
Since relaxed binding [always converts environment variables to lowercase](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.relaxed-binding.maps-from-environment-variables), it is not possible to configure logging for an individual class in this way.
If you need to configure logging for a class, you can use [the `SPRING_APPLICATION_JSON`](/spring/spring-boot/reference/features/external-config#features.external-config.application-json) variable.
:::

## Log Groups {#features.logging.log-groups}

It is often useful to be able to group related loggers together so that they can all be configured at the same time.
For example, you might commonly change the logging levels for *all* Tomcat related loggers, but you can not easily remember top level packages.

To help with this, Spring Boot allows you to define logging groups in your Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html).
For example, here is how you could define a “tomcat” group by adding it to your `application.properties`:

::: code-group
```properties [Properties]
logging.group.tomcat=org.apache.catalina,org.apache.coyote,org.apache.tomcat
```

```yaml [YAML]
logging:
  group:
    tomcat: "org.apache.catalina,org.apache.coyote,org.apache.tomcat"
```
:::

Once defined, you can change the level for all the loggers in the group with a single line:

::: code-group
```properties [Properties]
logging.level.tomcat=trace
```

```yaml [YAML]
logging:
  level:
    tomcat: "trace"
```
:::

Spring Boot includes the following pre-defined logging groups that can be used out-of-the-box:

| Name | Loggers |
| --- | --- |
| web | `org.springframework.core.codec`, `org.springframework.http`, `org.springframework.web`, `org.springframework.boot.actuate.endpoint.web`, `org.springframework.boot.web.servlet.ServletContextInitializerBeans` |
| sql | `org.springframework.jdbc.core`, `org.hibernate.SQL`, [`LoggerListener`](https://www.jooq.org/javadoc/3.21.9/org/jooq/tools/LoggerListener.html) |

## Using a Log Shutdown Hook {#features.logging.shutdown-hook}

In order to release logging resources when your application terminates, a shutdown hook that will trigger log system cleanup when the JVM exits is provided.
This shutdown hook is registered automatically unless your application is deployed as a war file.
If your application has complex context hierarchies the shutdown hook may not meet your needs.
If it does not, disable the shutdown hook and investigate the options provided directly by the underlying logging system.
For example, Logback offers [context selectors](https://logback.qos.ch/manual/loggingSeparation.html) which allow each Logger to be created in its own context.
You can use the `logging.register-shutdown-hook` property to disable the shutdown hook.
Setting it to `false` will disable the registration.
You can set the property in your `application.properties` or `application.yaml` file:

::: code-group
```properties [Properties]
logging.register-shutdown-hook=false
```

```yaml [YAML]
logging:
  register-shutdown-hook: false
```
:::

## 自定义日志配置 {#features.logging.custom-log-configuration}

通过将相应的库添加到classpath可以激活各种日志系统，然后在classpath根目录下提供合适的配置文件可以进一步定制日志系统，配置文件也可以通过Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)的`logging.config`属性指定。

使用`org.springframework.boot.logging.LoggingSystem`系统属性可以强制Spring Boot使用指定的日志系统，该属性值需要是[`LoggingSystem`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/logging/LoggingSystem.html)实现类的全限定名，如果值为`none`，则彻底禁用Spring Boot的日志配置。

::: info NOTE
Since logging is initialized **before** the [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) is created, it is not possible to control logging from [`@PropertySources`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/PropertySources.html) in Spring [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) files.
The only way to change the logging system or disable it entirely is through System properties.
:::

以下文件会根据你选择的日志系统进行加载：

| Logging System | Customization |
| --- | --- |
| Logback | `logback-spring.xml`, `logback-spring.groovy`, `logback.xml`, or `logback.groovy` |
| Log4j2 | `log4j2-spring.xml` or `log4j2.xml` |
| JDK (Java Util Logging) | `logging.properties` |

::: info NOTE
如果可能的话，建议你使用`-spring`变种形式定义日志配置（例如，使用`logback-spring.xml`而不是`logback.xml`）。如果你使用标准的配置路径，Spring可能不能够完全控制日志初始化。
:::

::: warning WARNING
Java Util Logging从可执行jar运行时会导致一些已知的类加载问题，我们建议尽可能不使用它。
:::

To help with the customization, some other properties are transferred from the Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) to System properties.
This allows the properties to be consumed by logging system configuration. For example, setting `logging.file.name` in `application.properties` or `LOGGING_FILE_NAME` as an environment variable will result in the `LOG_FILE` System property being set.
The properties that are transferred are described in the following table:

| Spring Environment | System Property | Comments |
| --- | --- | --- |
| `logging.exception-conversion-word` | `LOG_EXCEPTION_CONVERSION_WORD` | The conversion word used when logging exceptions. |
| `logging.file.name` | `LOG_FILE` | If defined, it is used in the default log configuration. |
| `logging.file.path` | `LOG_PATH` | If defined, it is used in the default log configuration. |
| `logging.pattern.console` | `CONSOLE_LOG_PATTERN` | The log pattern to use on the console (stdout). |
| `logging.pattern.dateformat` | `LOG_DATEFORMAT_PATTERN` | Appender pattern for log date format. |
| `logging.charset.console` | `CONSOLE_LOG_CHARSET` | The charset to use for console logging. |
| `logging.threshold.console` | `CONSOLE_LOG_THRESHOLD` | The log level threshold to use for console logging. |
| `logging.pattern.file` | `FILE_LOG_PATTERN` | The log pattern to use in a file (if `LOG_FILE` is enabled). |
| `logging.charset.file` | `FILE_LOG_CHARSET` | The charset to use for file logging (if `LOG_FILE` is enabled). |
| `logging.threshold.file` | `FILE_LOG_THRESHOLD` | The log level threshold to use for file logging. |
| `logging.pattern.level` | `LOG_LEVEL_PATTERN` | The format to use when rendering the log level (default `%5p`). |
| `logging.structured.format.console` | `CONSOLE_LOG_STRUCTURED_FORMAT` | The structured logging format to use for console logging. |
| `logging.structured.format.file` | `FILE_LOG_STRUCTURED_FORMAT` | The structured logging format to use for file logging. |
| `PID` | `PID` | The current process ID (discovered if possible and when not already defined as an OS environment variable). |

If you use Logback, the following properties are also transferred:

| Spring Environment | System Property | Comments |
| --- | --- | --- |
| `logging.logback.rollingpolicy.file-name-pattern` | `LOGBACK_ROLLINGPOLICY_FILE_NAME_PATTERN` | Pattern for rolled-over log file names (default `$\{LOG_FILE}.%d\{yyyy-MM-dd}.%i.gz`). |
| `logging.logback.rollingpolicy.clean-history-on-start` | `LOGBACK_ROLLINGPOLICY_CLEAN_HISTORY_ON_START` | Whether to clean the archive log files on startup. |
| `logging.logback.rollingpolicy.max-file-size` | `LOGBACK_ROLLINGPOLICY_MAX_FILE_SIZE` | Maximum log file size. |
| `logging.logback.rollingpolicy.total-size-cap` | `LOGBACK_ROLLINGPOLICY_TOTAL_SIZE_CAP` | Total size of log backups to be kept. |
| `logging.logback.rollingpolicy.max-history` | `LOGBACK_ROLLINGPOLICY_MAX_HISTORY` | Maximum number of archive log files to keep. |

所有支持的日志系统在解析配置文件时都能获取系统属性的值，具体可以参考`spring-boot.jar`中的默认配置。

- [Logback](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot/src/main/resources/org/springframework/boot/logging/logback/defaults.xml)
- [Log4j 2](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot/src/main/resources/org/springframework/boot/logging/log4j2/log4j2.xml)
- [Java Util logging](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot/src/main/resources/org/springframework/boot/logging/java/logging-file.properties)

::: tip TIP
如果想在日志属性中使用占位符，你需要使用[Spring Boot的语法](/spring/spring-boot/reference/features/external-config#features.external-config.files.property-placeholders)，而不是底层框架的语法。尤其是使用Logback时，你需要使用`:`作为属性名和默认值的分隔符，而不是`:-`。
:::

::: tip TIP
You can add MDC and other ad-hoc content to log lines by overriding only the `LOG_LEVEL_PATTERN` (or `logging.pattern.level` with Logback).
For example, if you use `logging.pattern.level=user:%X\{user} %5p`, then the default log format contains an MDC entry for "user", if it exists, as shown in the following example.

```
2019-08-30 12:30:04.031 user:someone INFO 22174 --- [  nio-8080-exec-0] demo.Controller
Handling authenticated request
```
:::

## Structured Logging {#features.logging.structured}

Structured logging is a technique where the log output is written in a well-defined, often machine-readable format.
Spring Boot supports structured logging and has support for the following JSON formats out of the box:

- [Elastic Common Schema (ECS)](/spring/spring-boot/reference/features/logging#features.logging.structured.ecs)
- [Graylog Extended Log Format (GELF)](/spring/spring-boot/reference/features/logging#features.logging.structured.gelf)
- [Logstash](/spring/spring-boot/reference/features/logging#features.logging.structured.logstash)

To enable structured logging, set the property `logging.structured.format.console` (for console output) or `logging.structured.format.file` (for file output) to the id of the format you want to use.

If you are using [Custom Log Configuration](/spring/spring-boot/reference/features/logging#features.logging.custom-log-configuration), update your configuration to respect `CONSOLE_LOG_STRUCTURED_FORMAT` and `FILE_LOG_STRUCTURED_FORMAT` system properties.
Take `CONSOLE_LOG_STRUCTURED_FORMAT` for example:

**Logback**

```xml
<!-- replace your encoder with StructuredLogEncoder -->
<encoder class="org.springframework.boot.logging.logback.StructuredLogEncoder">
	<format>${CONSOLE_LOG_STRUCTURED_FORMAT}</format>
	<charset>${CONSOLE_LOG_CHARSET}</charset>
</encoder>
```

You can also refer to the default configurations included in Spring Boot:

- [Logback Structured Console Appender](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot/src/main/resources/org/springframework/boot/logging/logback/structured-console-appender.xml)
- [Logback Structured File Appender](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot/src/main/resources/org/springframework/boot/logging/logback/structured-file-appender.xml)

**Log4j2**

```xml
<!-- replace your PatternLayout with StructuredLogLayout -->
<StructuredLogLayout format="${sys:CONSOLE_LOG_STRUCTURED_FORMAT}" charset="${sys:CONSOLE_LOG_CHARSET}"/>
```

You can also refer to the default configurations included in Spring Boot:

- [Log4j2 Console Appender](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot/src/main/resources/org/springframework/boot/logging/log4j2/log4j2.xml)
- [Log4j2 Console and File Appender](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot/src/main/resources/org/springframework/boot/logging/log4j2/log4j2-file.xml)

### Elastic Common Schema {#features.logging.structured.ecs}

[Elastic Common Schema](https://www.elastic.co/guide/en/ecs/8.11/ecs-reference.html) is a JSON based logging format.

To enable the Elastic Common Schema log format, set the appropriate `format` property to `ecs`:

::: code-group
```properties [Properties]
logging.structured.format.console=ecs
logging.structured.format.file=ecs
```

```yaml [YAML]
logging:
  structured:
    format:
      console: ecs
      file: ecs
```
:::

A log line looks like this:

```json
{"@timestamp":"2024-01-01T10:15:00.067462556Z","log":{"level":"INFO","logger":"org.example.Application"},"process":{"pid":39599,"thread":{"name":"main"}},"service":{"name":"simple"},"message":"No active profile set, falling back to 1 default profile: \"default\"","ecs":{"version":"8.11"}}
```

This format also adds every key value pair contained in the MDC to the JSON object.
You can also use the [SLF4J fluent logging API](https://www.slf4j.org/manual.html#fluent) to add key value pairs to the logged JSON object with the [addKeyValue](<https://www.slf4j.org/apidocs/org/slf4j/spi/LoggingEventBuilder.html#addKeyValue(java.lang.String,java.lang.Object)>) method.

The `service` values can be customized using `logging.structured.ecs.service` properties:

::: code-group
```properties [Properties]
logging.structured.ecs.service.name=MyService
logging.structured.ecs.service.version=1
logging.structured.ecs.service.environment=Production
logging.structured.ecs.service.node-name=Primary
```

```yaml [YAML]
logging:
  structured:
    ecs:
      service:
        name: MyService
        version: 1.0
        environment: Production
        node-name: Primary
```
:::

::: info NOTE
`logging.structured.ecs.service.name` will default to `spring.application.name` if not specified.
:::

::: info NOTE
`logging.structured.ecs.service.version` will default to `spring.application.version` if not specified.
:::

### Graylog Extended Log Format (GELF) {#features.logging.structured.gelf}

[Graylog Extended Log Format](https://go2docs.graylog.org/current/getting_in_log_data/gelf.html) is a JSON based logging format for the Graylog log analytics platform.

To enable the Graylog Extended Log Format, set the appropriate `format` property to `gelf`:

::: code-group
```properties [Properties]
logging.structured.format.console=gelf
logging.structured.format.file=gelf
```

```yaml [YAML]
logging:
  structured:
    format:
      console: gelf
      file: gelf
```
:::

A log line looks like this:

```json
{"version":"1.1","short_message":"No active profile set, falling back to 1 default profile: \"default\"","timestamp":1725958035.857,"level":6,"_level_name":"INFO","_process_pid":47649,"_process_thread_name":"main","_log_logger":"org.example.Application"}
```

This format also adds every key value pair contained in the MDC to the JSON object.
You can also use the [SLF4J fluent logging API](https://www.slf4j.org/manual.html#fluent) to add key value pairs to the logged JSON object with the [addKeyValue](<https://www.slf4j.org/apidocs/org/slf4j/spi/LoggingEventBuilder.html#addKeyValue(java.lang.String,java.lang.Object)>) method.

Several fields can be customized using `logging.structured.gelf` properties:

::: code-group
```properties [Properties]
logging.structured.gelf.host=MyService
logging.structured.gelf.service.version=1
```

```yaml [YAML]
logging:
  structured:
    gelf:
      host: MyService
      service:
        version: 1.0
```
:::

::: info NOTE
`logging.structured.gelf.host` will default to `spring.application.name` if not specified.
:::

::: info NOTE
`logging.structured.gelf.service.version` will default to `spring.application.version` if not specified.
:::

### Logstash JSON format {#features.logging.structured.logstash}

The [Logstash JSON format](https://github.com/logfellow/logstash-logback-encoder?tab=readme-ov-file#standard-fields) is a JSON based logging format.

To enable the Logstash JSON log format, set the appropriate `format` property to `logstash`:

::: code-group
```properties [Properties]
logging.structured.format.console=logstash
logging.structured.format.file=logstash
```

```yaml [YAML]
logging:
  structured:
    format:
      console: logstash
      file: logstash
```
:::

A log line looks like this:

```json
{"@timestamp":"2024-01-01T10:15:00.111037681+02:00","@version":"1","message":"No active profile set, falling back to 1 default profile: \"default\"","logger_name":"org.example.Application","thread_name":"main","level":"INFO","level_value":20000}
```

This format also adds every key value pair contained in the MDC to the JSON object.
You can also use the [SLF4J fluent logging API](https://www.slf4j.org/manual.html#fluent) to add key value pairs to the logged JSON object with the [addKeyValue](<https://www.slf4j.org/apidocs/org/slf4j/spi/LoggingEventBuilder.html#addKeyValue(java.lang.String,java.lang.Object)>) method.

If you add [markers](https://www.slf4j.org/api/org/slf4j/Marker.html), these will show up in a `tags` string array in the JSON.

### Customizing Structured Logging JSON {#features.logging.structured.customizing-json}

Spring Boot attempts to pick sensible defaults for the JSON names and values output for structured logging.
Sometimes, however, you may want to make small adjustments to the JSON for your own needs.
For example, it’s possible that you might want to change some of the names to match the expectations of your log ingestion system.
You might also want to filter out certain members since you don’t find them useful.

The following properties allow you to change the way that structured logging JSON is written:

| Property | Description |
| --- | --- |
| `logging.structured.json.include` &amp; `logging.structured.json.exclude` | Filters specific paths from the JSON |
| `logging.structured.json.rename` | Renames a specific member in the JSON |
| `logging.structured.json.add` | Adds additional members to the JSON |

For example, the following will exclude `log.level`, rename `process.id` to `procid` and add a fixed `corpname` field:

::: code-group
```properties [Properties]
logging.structured.json.exclude=log.level
logging.structured.json.rename.process.id=procid
logging.structured.json.add.corpname=mycorp
```

```yaml [YAML]
logging:
  structured:
    json:
      exclude: log.level
      rename:
        process.id: procid
      add:
        corpname: mycorp
```
:::

::: tip TIP
For more advanced customizations, you can use the [`StructuredLoggingJsonMembersCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/logging/structured/StructuredLoggingJsonMembersCustomizer.html) interface.
You can reference one or more implementations using the `logging.structured.json.customizer` property.
You can also declare implementations by listing them in a `META-INF/spring.factories` file.
:::

### Customizing Structured Logging Stack Traces {#features.logging.structured.customizing-stack-traces}

Complete stack traces are included in the JSON output whenever a message is logged with an exception.
This amount of information may be costly to process by your log ingestion system, so you may want to tune the way that stack traces are printed.

To do this, you can use one or more of the following properties:

| Property | Description |
| --- | --- |
| `logging.structured.json.stacktrace.root` | Use `last` to print the root item last (same as Java) or `first` to print the root item first. |
| `logging.structured.json.stacktrace.max-length` | The maximum length that should be printed |
| `logging.structured.json.stacktrace.max-throwable-depth` | The maximum number of frames to print per stack trace (including common and suppressed frames) |
| `logging.structured.json.stacktrace.include-common-frames` | If common frames should be included or removed |
| `logging.structured.json.stacktrace.include-hashes` | If a hash of the stack trace should be included |

For example, the following will use root first stack traces, limit their length, and include hashes.

::: code-group
```properties [Properties]
logging.structured.json.stacktrace.root=first
logging.structured.json.stacktrace.max-length=1024
logging.structured.json.stacktrace.include-common-frames=true
logging.structured.json.stacktrace.include-hashes=true
```

```yaml [YAML]
logging:
  structured:
    json:
      stacktrace:
        root: first
        max-length: 1024
        include-common-frames: true
        include-hashes: true
```
:::

::: tip TIP
If you need complete control over stack trace printing you can set `logging.structured.json.stacktrace.printer` to the name of a [`StackTracePrinter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/logging/StackTracePrinter.html) implementation.
You can also set it to `logging-system` to force regular logging system stack trace output to be used.

Your `StackTracePrinter` implementation can also include a constructor argument that accepts a [`StandardStackTracePrinter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/logging/StandardStackTracePrinter.html) if it wishes to apply further customization to the stack trace printer created from the properties.
:::

### Supporting Other Structured Logging Formats {#features.logging.structured.other-formats}

The structured logging support in Spring Boot is extensible, allowing you to define your own custom format.
To do this, implement the [`StructuredLogFormatter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/logging/structured/StructuredLogFormatter.html) interface. The generic type argument has to be [`ILoggingEvent`](https://logback.qos.ch/apidocs/ch.qos.logback.core/ch/qos/logback/classic/spi/ILoggingEvent.html) when using Logback and [`LogEvent`](https://logging.apache.org/log4j/2.x/javadoc/log4j-core/org/apache/logging/log4j/core/LogEvent.html) when using Log4j2 (that means your implementation is tied to a specific logging system).
Your implementation is then called with the log event and returns the [`String`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html) to be logged, as seen in this example:

::: code-group
```java [Java]
import ch.qos.logback.classic.spi.ILoggingEvent;

import org.springframework.boot.logging.structured.StructuredLogFormatter;

class MyCustomFormat implements StructuredLogFormatter<ILoggingEvent> {

	@Override
	public String format(ILoggingEvent event) {
		return "time=" + event.getInstant() + " level=" + event.getLevel() + " message=" + event.getMessage() + "\n";
	}

}
```

```kotlin [Kotlin]
import ch.qos.logback.classic.spi.ILoggingEvent
import org.springframework.boot.logging.structured.StructuredLogFormatter

class MyCustomFormat : StructuredLogFormatter<ILoggingEvent> {

	override fun format(event: ILoggingEvent): String {
		return "time=${event.instant} level=${event.level} message=${event.message}\n"
	}

}
```
:::

As you can see in the example, you can return any format, it doesn’t have to be JSON.

To enable your custom format, set the property `logging.structured.format.console` or `logging.structured.format.file` to the fully qualified class name of your implementation.

Your implementation can use some constructor parameters, which are injected automatically.
Please see the JavaDoc of [`StructuredLogFormatter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/logging/structured/StructuredLogFormatter.html) for more details.

## Logback扩展 {#features.logging.logback-extensions}

Spring Boot包含很多有用的Logback扩展，你可以在`logback-spring.xml`配置文件中使用它们。

::: info NOTE
Because the standard `logback.xml` configuration file is loaded too early, you cannot use extensions in it.
You need to either use `logback-spring.xml` or define a `logging.config` property.
:::

::: warning WARNING
The extensions cannot be used with Logback’s [configuration scanning](https://logback.qos.ch/manual/configuration.html#autoScan).
If you attempt to do so, making changes to the configuration file results in an error similar to one of the following being logged:
:::

```
ERROR in ch.qos.logback.core.joran.spi.Interpreter@4:71 - no applicable action for [springProperty], current ElementPath is [[configuration][springProperty]]
ERROR in ch.qos.logback.core.joran.spi.Interpreter@4:71 - no applicable action for [springProfile], current ElementPath is [[configuration][springProfile]]
```

### Profile-specific配置 {#features.logging.logback-extensions.profile-specific}

The `<springProfile>` tag lets you optionally include or exclude sections of configuration based on the active Spring profiles.
Profile sections are supported anywhere within the `<configuration>` element.
Use the `name` attribute to specify which profile accepts the configuration.
The `<springProfile>` tag can contain a profile name (for example `staging`) or a profile expression.
A profile expression allows for more complicated profile logic to be expressed, for example `production & (eu-central | eu-west)`.
Check the [Spring Framework reference guide](https://docs.spring.io/spring-framework/reference/7.0/core/beans/environment.html#beans-definition-profiles-java) for more details.
The following listing shows three sample profiles:

```xml
<springProfile name="staging">
	<!-- configuration to be enabled when the "staging" profile is active -->
</springProfile>

<springProfile name="dev | staging">
	<!-- configuration to be enabled when the "dev" or "staging" profiles are active -->
</springProfile>

<springProfile name="!production">
	<!-- configuration to be enabled when the "production" profile is not active -->
</springProfile>
```

### Environment属性 {#features.logging.logback-extensions.environment-properties}

`<springProperty>`标签允许你从Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)读取属性，以便在Logback中使用。如果你想在logback配置获取`application.properties`中的属性值，该功能就很有用。该标签工作方式跟Logback标准`<property>`标签类似，但不是直接指定`value`值，你需要定义属性的`source`（来自[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)），也可以指定存储属性作用域的`scope`。如果[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)没有相应属性，你可以通过`defaultValue`设置默认值。

```xml
<springProperty scope="context" name="fluentHost" source="myapp.fluentd.host"
		defaultValue="localhost"/>
<appender name="FLUENT" class="ch.qos.logback.more.appenders.DataFluentAppender">
	<remoteHost>${fluentHost}</remoteHost>
	...
</appender>
```

::: info NOTE
The `source` must be specified in kebab case (such as `my.property-name`).
However, properties can be added to the [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) by using the relaxed rules.
:::

## Log4j2 Extensions {#features.logging.log4j2-extensions}

Spring Boot includes a number of extensions to Log4j2 that can help with advanced configuration.
You can use these extensions in any `log4j2-spring.xml` configuration file.

::: info NOTE
Because the standard `log4j2.xml` configuration file is loaded too early, you cannot use extensions in it.
You need to either use `log4j2-spring.xml` or define a `logging.config` property.
:::

::: info NOTE
The extensions supersede the [Spring Boot support](https://logging.apache.org/log4j/2.x/log4j-spring-boot.html) provided by Log4J.
You should make sure not to include the `org.apache.logging.log4j:log4j-spring-boot` module in your build.
:::

### Profile-specific配置 {#features.logging.log4j2-extensions.profile-specific}

The `<SpringProfile>` tag lets you optionally include or exclude sections of configuration based on the active Spring profiles.
Profile sections are supported anywhere within the `<Configuration>` element.
Use the `name` attribute to specify which profile accepts the configuration.
The `<SpringProfile>` tag can contain a profile name (for example `staging`) or a profile expression.
A profile expression allows for more complicated profile logic to be expressed, for example `production & (eu-central | eu-west)`.
Check the [Spring Framework reference guide](https://docs.spring.io/spring-framework/reference/7.0/core/beans/environment.html#beans-definition-profiles-java) for more details.
The following listing shows three sample profiles:

```xml
<SpringProfile name="staging">
	<!-- configuration to be enabled when the "staging" profile is active -->
</SpringProfile>

<SpringProfile name="dev | staging">
	<!-- configuration to be enabled when the "dev" or "staging" profiles are active -->
</SpringProfile>

<SpringProfile name="!production">
	<!-- configuration to be enabled when the "production" profile is not active -->
</SpringProfile>
```

### Environment属性 {#features.logging.log4j2-extensions.environment-properties-lookup}

If you want to refer to properties from your Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) within your Log4j2 configuration you can use `spring:` prefixed [lookups](https://logging.apache.org/log4j/2.x/manual/lookups.html).
Doing so can be useful if you want to access values from your `application.properties` file in your Log4j2 configuration.

The following example shows how to set Log4j2 properties named `applicationName` and `applicationGroup` that read `spring.application.name` and `spring.application.group` from the Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html):

```xml
<Properties>
	<Property name="applicationName">${spring:spring.application.name}</Property>
	<Property name="applicationGroup">${spring:spring.application.group}</Property>
</Properties>
```

::: info NOTE
The lookup key should be specified in kebab case (such as `my.property-name`).
:::

### Log4j2 System Properties {#features.logging.log4j2-extensions.environment-property-source}

Log4j2 supports a number of [System Properties](https://logging.apache.org/log4j/2.x/manual/systemproperties.html) that can be used to configure various items.
For example, the `log4j2.skipJansi` system property can be used to configure if the [`ConsoleAppender`](https://logging.apache.org/log4j/2.x/javadoc/log4j-core/org/apache/logging/log4j/core/appender/ConsoleAppender.html) will try to use a [Jansi](https://github.com/fusesource/jansi) output stream on Windows.

All system properties that are loaded after the Log4j2 initialization can be obtained from the Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html).
For example, you could add `log4j2.skipJansi=false` to your `application.properties` file to have the [`ConsoleAppender`](https://logging.apache.org/log4j/2.x/javadoc/log4j-core/org/apache/logging/log4j/core/appender/ConsoleAppender.html) use Jansi on Windows.

::: info NOTE
The Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) is only considered when system properties and OS environment variables do not contain the value being loaded.
:::

::: warning WARNING
System properties that are loaded during early Log4j2 initialization cannot reference the Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html).
For example, the property Log4j2 uses to allow the default Log4j2 implementation to be chosen is used before the Spring Environment is available.
:::
