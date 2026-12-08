# 日志 {#features.logging}

Spring Boot使用[Commons Logging](https://commons.apache.org/logging)进行所有内部日志记录，但底层日志实现保持开放。
提供了[Java Util Logging](https://docs.oracle.com/en/java/javase/17/docs/api/java.logging/java/util/logging/package-summary.html)、[Log4j2](https://logging.apache.org/log4j/2.x/)和[Logback](https://logback.qos.ch/)的默认配置。
在每种情况下，loggers都预配置为使用控制台输出，同时也可选择文件输出。

默认情况下，如果你使用starters，将使用Logback进行日志记录。
还包括适当的Logback路由，以确保使用Java Util Logging、Commons Logging、Log4J或SLF4J的依赖库都能正常工作。

::: tip 提示
Java有很多可用的日志框架。
如果上面的列表看起来令人困惑，不要担心。
通常，你不需要更改日志依赖，Spring Boot的默认设置就能很好地工作。
:::

::: tip 提示
当你将应用部署到servlet容器或应用服务器时，使用Java Util Logging API执行的日志记录不会路由到应用的日志中。
这可以防止容器或部署到其中的其他应用执行的日志记录出现在应用的日志中。
:::

## 日志格式 {#features.logging.log-format}

Spring Boot的默认日志输出类似于以下示例：

```
# (generated when building the documentation)
```

输出的节点（items）如下：

- 日期和时间：毫秒精度且易于排序。
- 日志级别：`ERROR`、`WARN`、`INFO`、`DEBUG`或`TRACE`。
- 进程ID。
- `---`分隔符，用于区分实际日志消息的开始。
- 应用名称：用方括号括起来（仅当设置了`spring.application.name`时才默认记录）
- 应用组：用方括号括起来（仅当设置了`spring.application.group`时才默认记录）
- 线程名称：用方括号括起来（控制台输出可能会被截断）。
- 关联ID：如果启用了追踪（上面的示例中未显示）
- Logger名称：这通常是源类名（通常是缩写）。
- 日志消息。

::: info NOTE
Logback没有`FATAL`级别，它会映射到`ERROR`。
:::

::: tip 提示
如果你有`spring.application.name`属性但不想记录它，可以将`logging.include-application-name`设置为`false`。
:::

::: tip 提示
如果你有`spring.application.group`属性但不想记录它，可以将`logging.include-application-group`设置为`false`。
:::

::: tip 提示
有关关联ID的更多详细信息，请[参阅此文档](/spring/spring-boot/reference/actuator/tracing#actuator.micrometer-tracing.logging)。
:::

## 控制台输出 {#features.logging.console-output}

默认日志配置在写入时将消息回显到控制台。
默认情况下，会记录`ERROR`级别、`WARN`级别和`INFO`级别的消息。
你也可以通过使用`--debug`标志启动应用来启用”debug”模式。

```shell
$ java -jar myapp.jar --debug
```

::: info 注意
你也可以在`application.properties`中指定`debug=true`。
:::

当debug模式启用时，一系列核心loggers（内嵌容器，Hibernate，Spring Boot等）记录的日志会变多，但不会输出所有的信息。

相应地，你可以在启动应用时，通过`--trace`（或在`application.properties`设置`trace=true`）启用"trace"模式，该模式能够追踪核心loggers（内嵌容器，Hibernate生成的schema，Spring全部的portfolio）的所有日志信息。

如果你想禁用基于控制台的日志记录，可以将`logging.console.enabled`属性设置为`false`。

### Color-coded输出 {#features.logging.console-output.color-coded}

如果你的终端支持ANSI，Spring Boot将使用彩色编码（color output）输出日志以增强可读性，你可以将`spring.output.ansi.enabled`设置为一个支持的值来覆盖默认设置。

彩色编码（Color coding）使用`%clr`表达式进行配置，在其最简单的形式中，转换器会根据日志级别使用不同的颜色输出日志，例如：

```
%clr(%5p)
```

下表描述了日志级别到颜色的映射：

| 级别 | 颜色 |
| --- | --- |
| `FATAL` | 红色 |
| `ERROR` | 红色 |
| `WARN` | 黄色 |
| `INFO` | 绿色 |
| `DEBUG` | 绿色 |
| `TRACE` | 绿色 |

或者，你可以通过将颜色和样式作为选项提供给转换来指定应该使用的颜色和样式。
例如，要使文本变成黄色和粗体，使用以下设置：

```
%clr(%d{yyyy-MM-dd'T'HH:mm:ss.SSSXXX}){yellow,bold}
```

支持以下文本颜色：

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

支持以下背景颜色：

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

默认情况下，Spring Boot只记录到控制台，不写入日志文件。
如果你想在控制台输出之外还写入日志文件，需要设置`logging.file.name`或`logging.file.path`属性（例如，在`application.properties`中）。
如果同时设置了两个属性，`logging.file.path`会被忽略，只使用`logging.file.name`。

下表展示如何组合使用`logging.*`：

**日志属性**

| `logging.file.name` | `logging.file.path` | 描述 |
| --- | --- | --- |
| *(无)* | *(无)* | 仅控制台日志记录。 |
| 特定文件（例如，`my.log`） | *(无)* | 写入到`logging.file.name`指定的位置。位置可以是绝对路径或相对于当前目录的相对路径。 |
| *(无)* | 特定目录（例如，`/var/log`） | 将`spring.log`写入到`logging.file.path`指定的目录。目录可以是绝对路径或相对于当前目录的相对路径。 |
| 特定文件 | 特定目录 | 写入到`logging.file.name`指定的位置并忽略`logging.file.path`。位置可以是绝对路径或相对于当前目录的相对路径。 |

日志文件达到10 MB时会轮换，与控制台输出一样，默认记录`ERROR`级别、`WARN`级别和`INFO`级别的消息。
请注意，Log4J2需要在此配置中设置`logging.file.path`。

::: tip 提示
日志属性独立于实际的日志基础设施。
因此，特定的配置键（如Logback的`logback.configurationFile`）不由Spring Boot管理。
:::

## 文件轮换 {#features.logging.file-rotation}

如果你使用Logback或Log4j2，可以使用`application.properties`或`application.yaml`文件微调日志轮换设置。
对于所有其他日志系统，你需要自己直接配置轮换设置。

Logback支持以下轮换策略属性：

| 名称 | 描述 |
| --- | --- |
| `logging.logback.rollingpolicy.file-name-pattern` | 用于创建日志归档的文件名模式。 |
| `logging.logback.rollingpolicy.clean-history-on-start` | 是否在应用启动时清理日志归档。 |
| `logging.logback.rollingpolicy.max-file-size` | 日志文件归档前的最大大小。 |
| `logging.logback.rollingpolicy.total-size-cap` | 日志归档在删除前可以占用的最大大小。 |
| `logging.logback.rollingpolicy.max-history` | 要保留的归档日志文件的最大数量（默认为7）。 |

如果你使用Log4j2，以下轮换策略属性可用：

| 名称 | 描述 |
| --- | --- |
| `logging.log4j2.rollingpolicy.file-name-pattern` | 用于创建日志归档的文件名模式。 |
| `logging.log4j2.rollingpolicy.max-file-size` | 日志文件归档前的最大大小（默认为10MB）。 |
| `logging.log4j2.rollingpolicy.max-history` | 要保留的归档日志文件的最大数量（默认为7）。 |
| `logging.log4j2.rollingpolicy.strategy` | 轮换策略（默认为'size'）。 |
| `logging.log4j2.rollingpolicy.cron` | 当策略为'cron'时使用的Cron表达式（默认为每天午夜）。 |
| `logging.log4j2.rollingpolicy.time-interval` | 当策略为'time'或'size-and-time'时基于时间的触发间隔（默认为1）。 |
| `logging.log4j2.rollingpolicy.time-modulate` | 当策略基于时间时，是否将下一次轮换时间对齐到间隔的顶部（默认为`false`）。 |

## 日志级别 {#features.logging.log-levels}

所有支持的日志系统都可以在Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)中（例如，在`application.properties`中）使用`logging.level.<logger-name>=<level>`来设置logger级别，其中`level`是TRACE、DEBUG、INFO、WARN、ERROR、FATAL或OFF之一。
可以使用`logging.level.root`配置`root` logger。

以下示例展示了`application.properties`中潜在的日志设置：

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

也可以使用环境变量设置日志级别。
例如，`LOGGING_LEVEL_ORG_SPRINGFRAMEWORK_WEB=DEBUG`会将`org.springframework.web`设置为`DEBUG`。

::: info 注意
上述方法仅适用于包级别的日志记录。
由于宽松绑定[始终将环境变量转换为小写](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.relaxed-binding.maps-from-environment-variables)，因此无法以这种方式为单个类配置日志记录。
如果你需要为类配置日志记录，可以使用[`SPRING_APPLICATION_JSON`](/spring/spring-boot/reference/features/external-config#features.external-config.application-json)变量。
:::

## 日志组 {#features.logging.log-groups}

能够将相关的loggers组合在一起以便同时配置它们通常很有用。
例如，你可能经常更改*所有*Tomcat相关loggers的日志级别，但你可能不容易记住顶级包。

为了帮助解决这个问题，Spring Boot允许你在Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)中定义日志组。
例如，以下是如何通过将其添加到`application.properties`来定义”tomcat”组：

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

定义后，你可以用一行代码更改组中所有loggers的级别：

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

Spring Boot包含以下可以开箱即用的预定义日志组：

| 名称 | Loggers |
| --- | --- |
| web | `org.springframework.core.codec`、`org.springframework.http`、`org.springframework.web`、`org.springframework.boot.actuate.endpoint.web`、`org.springframework.boot.web.servlet.ServletContextInitializerBeans` |
| sql | `org.springframework.jdbc.core`、`org.hibernate.SQL`、[`LoggerListener`](https://www.jooq.org/javadoc/3.21.9/org/jooq/tools/LoggerListener.html) |

## 使用日志关闭钩子 {#features.logging.shutdown-hook}

为了在应用终止时释放日志资源，提供了一个shutdown钩子，它将在JVM退出时触发日志系统清理。
除非你的应用部署为war文件，否则此shutdown钩子会自动注册。
如果你的应用具有复杂的上下文层次结构，shutdown钩子可能无法满足你的需求。
如果不能满足，请禁用shutdown钩子并调查底层日志系统直接提供的选项。
例如，Logback提供了[上下文选择器](https://logback.qos.ch/manual/loggingSeparation.html)，允许在其自己的上下文中创建每个Logger。
你可以使用`logging.register-shutdown-hook`属性来禁用shutdown钩子。
将其设置为`false`将禁用注册。
你可以在`application.properties`或`application.yaml`文件中设置该属性：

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

::: info 注意
由于日志在[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)创建**之前**初始化，因此无法从Spring [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)文件中的[`@PropertySources`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/PropertySources.html)控制日志。
更改日志系统或完全禁用它的唯一方法是通过系统属性。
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

为了帮助自定义，一些其他属性会从Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)传输到系统属性。
这允许日志系统配置使用这些属性。例如，在`application.properties`中设置`logging.file.name`或将`LOGGING_FILE_NAME`作为环境变量将导致设置`LOG_FILE`系统属性。
下表描述了传输的属性：

| Spring Environment | 系统属性 | 注释 |
| --- | --- | --- |
| `logging.exception-conversion-word` | `LOG_EXCEPTION_CONVERSION_WORD` | 记录异常时使用的转换词。 |
| `logging.file.name` | `LOG_FILE` | 如果定义，将在默认日志配置中使用。 |
| `logging.file.path` | `LOG_PATH` | 如果定义，将在默认日志配置中使用。 |
| `logging.pattern.console` | `CONSOLE_LOG_PATTERN` | 在控制台（stdout）上使用的日志模式。 |
| `logging.pattern.dateformat` | `LOG_DATEFORMAT_PATTERN` | 日志日期格式的Appender模式。 |
| `logging.charset.console` | `CONSOLE_LOG_CHARSET` | 控制台日志使用的字符集。 |
| `logging.threshold.console` | `CONSOLE_LOG_THRESHOLD` | 控制台日志使用的日志级别阈值。 |
| `logging.pattern.file` | `FILE_LOG_PATTERN` | 文件中使用的日志模式（如果启用了`LOG_FILE`）。 |
| `logging.charset.file` | `FILE_LOG_CHARSET` | 文件日志使用的字符集（如果启用了`LOG_FILE`）。 |
| `logging.threshold.file` | `FILE_LOG_THRESHOLD` | 文件日志使用的日志级别阈值。 |
| `logging.pattern.level` | `LOG_LEVEL_PATTERN` | 渲染日志级别时使用的格式（默认`%5p`）。 |
| `logging.structured.format.console` | `CONSOLE_LOG_STRUCTURED_FORMAT` | 控制台日志使用的结构化日志格式。 |
| `logging.structured.format.file` | `FILE_LOG_STRUCTURED_FORMAT` | 文件日志使用的结构化日志格式。 |
| `PID` | `PID` | 当前进程ID（如果可能发现且尚未定义为OS环境变量）。 |

如果你使用Logback，以下属性也会被传输：

| Spring Environment | 系统属性 | 注释 |
| --- | --- | --- |
| `logging.logback.rollingpolicy.file-name-pattern` | `LOGBACK_ROLLINGPOLICY_FILE_NAME_PATTERN` | 轮换日志文件名的模式（默认`$\{LOG_FILE}.%d\{yyyy-MM-dd}.%i.gz`）。 |
| `logging.logback.rollingpolicy.clean-history-on-start` | `LOGBACK_ROLLINGPOLICY_CLEAN_HISTORY_ON_START` | 是否在启动时清理归档日志文件。 |
| `logging.logback.rollingpolicy.max-file-size` | `LOGBACK_ROLLINGPOLICY_MAX_FILE_SIZE` | 最大日志文件大小。 |
| `logging.logback.rollingpolicy.total-size-cap` | `LOGBACK_ROLLINGPOLICY_TOTAL_SIZE_CAP` | 要保留的日志备份总大小。 |
| `logging.logback.rollingpolicy.max-history` | `LOGBACK_ROLLINGPOLICY_MAX_HISTORY` | 要保留的归档日志文件的最大数量。 |

所有支持的日志系统在解析配置文件时都能获取系统属性的值，具体可以参考`spring-boot.jar`中的默认配置。

- [Logback](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot/src/main/resources/org/springframework/boot/logging/logback/defaults.xml)
- [Log4j 2](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot/src/main/resources/org/springframework/boot/logging/log4j2/log4j2.xml)
- [Java Util logging](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot/src/main/resources/org/springframework/boot/logging/java/logging-file.properties)

::: tip TIP
如果想在日志属性中使用占位符，你需要使用[Spring Boot的语法](/spring/spring-boot/reference/features/external-config#features.external-config.files.property-placeholders)，而不是底层框架的语法。尤其是使用Logback时，你需要使用`:`作为属性名和默认值的分隔符，而不是`:-`。
:::

::: tip 提示
你可以通过仅覆盖`LOG_LEVEL_PATTERN`（或使用Logback时的`logging.pattern.level`）来向日志行添加MDC和其他临时内容。
例如，如果你使用`logging.pattern.level=user:%X\{user} %5p`，那么默认日志格式会包含"user"的MDC条目（如果存在），如下例所示。

```
2019-08-30 12:30:04.031 user:someone INFO 22174 --- [  nio-8080-exec-0] demo.Controller
Handling authenticated request
```
:::

## 结构化日志 {#features.logging.structured}

结构化日志是一种技术，日志输出以定义良好、通常是机器可读的格式写入。
Spring Boot支持结构化日志，并开箱即用地支持以下JSON格式：

- [Elastic Common Schema (ECS)](/spring/spring-boot/reference/features/logging#features.logging.structured.ecs)
- [Graylog Extended Log Format (GELF)](/spring/spring-boot/reference/features/logging#features.logging.structured.gelf)
- [Logstash](/spring/spring-boot/reference/features/logging#features.logging.structured.logstash)

要启用结构化日志，请将属性`logging.structured.format.console`（用于控制台输出）或`logging.structured.format.file`（用于文件输出）设置为你要使用的格式的id。

如果你使用[自定义日志配置](/spring/spring-boot/reference/features/logging#features.logging.custom-log-configuration)，请更新你的配置以尊重`CONSOLE_LOG_STRUCTURED_FORMAT`和`FILE_LOG_STRUCTURED_FORMAT`系统属性。
以`CONSOLE_LOG_STRUCTURED_FORMAT`为例：

**Logback**

```xml
<!-- replace your encoder with StructuredLogEncoder -->
<encoder class="org.springframework.boot.logging.logback.StructuredLogEncoder">
	<format>${CONSOLE_LOG_STRUCTURED_FORMAT}</format>
	<charset>${CONSOLE_LOG_CHARSET}</charset>
</encoder>
```

你也可以参考Spring Boot中包含的默认配置：

- [Logback结构化控制台Appender](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot/src/main/resources/org/springframework/boot/logging/logback/structured-console-appender.xml)
- [Logback结构化文件Appender](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot/src/main/resources/org/springframework/boot/logging/logback/structured-file-appender.xml)

**Log4j2**

```xml
<!-- replace your PatternLayout with StructuredLogLayout -->
<StructuredLogLayout format="${sys:CONSOLE_LOG_STRUCTURED_FORMAT}" charset="${sys:CONSOLE_LOG_CHARSET}"/>
```

你也可以参考Spring Boot中包含的默认配置：

- [Log4j2控制台Appender](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot/src/main/resources/org/springframework/boot/logging/log4j2/log4j2.xml)
- [Log4j2控制台和文件Appender](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot/src/main/resources/org/springframework/boot/logging/log4j2/log4j2-file.xml)

### Elastic Common Schema {#features.logging.structured.ecs}

[Elastic Common Schema](https://www.elastic.co/guide/en/ecs/8.11/ecs-reference.html)是一种基于JSON的日志格式。

要启用Elastic Common Schema日志格式，请将适当的`format`属性设置为`ecs`：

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

日志行看起来像这样：

```json
{"@timestamp":"2024-01-01T10:15:00.067462556Z","log":{"level":"INFO","logger":"org.example.Application"},"process":{"pid":39599,"thread":{"name":"main"}},"service":{"name":"simple"},"message":"No active profile set, falling back to 1 default profile: \"default\"","ecs":{"version":"8.11"}}
```

此格式还会将MDC中包含的每个键值对添加到JSON对象中。
你也可以使用[SLF4J fluent logging API](https://www.slf4j.org/manual.html#fluent)通过[addKeyValue](<https://www.slf4j.org/apidocs/org/slf4j/spi/LoggingEventBuilder.html#addKeyValue(java.lang.String,java.lang.Object)>)方法向记录的JSON对象添加键值对。

`service`值可以使用`logging.structured.ecs.service`属性自定义：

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

::: info 注意
如果未指定，`logging.structured.ecs.service.name`将默认为`spring.application.name`。
:::

::: info 注意
如果未指定，`logging.structured.ecs.service.version`将默认为`spring.application.version`。
:::

### Graylog扩展日志格式 (GELF) {#features.logging.structured.gelf}

[Graylog Extended Log Format](https://go2docs.graylog.org/current/getting_in_log_data/gelf.html)是Graylog日志分析平台的基于JSON的日志格式。

要启用Graylog扩展日志格式，请将适当的`format`属性设置为`gelf`：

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

日志行看起来像这样：

```json
{"version":"1.1","short_message":"No active profile set, falling back to 1 default profile: \"default\"","timestamp":1725958035.857,"level":6,"_level_name":"INFO","_process_pid":47649,"_process_thread_name":"main","_log_logger":"org.example.Application"}
```

此格式还会将MDC中包含的每个键值对添加到JSON对象中。
你也可以使用[SLF4J fluent logging API](https://www.slf4j.org/manual.html#fluent)通过[addKeyValue](<https://www.slf4j.org/apidocs/org/slf4j/spi/LoggingEventBuilder.html#addKeyValue(java.lang.String,java.lang.Object)>)方法向记录的JSON对象添加键值对。

可以使用`logging.structured.gelf`属性自定义多个字段：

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

::: info 注意
如果未指定，`logging.structured.gelf.host`将默认为`spring.application.name`。
:::

::: info 注意
如果未指定，`logging.structured.gelf.service.version`将默认为`spring.application.version`。
:::

### Logstash JSON格式 {#features.logging.structured.logstash}

[Logstash JSON format](https://github.com/logfellow/logstash-logback-encoder?tab=readme-ov-file#standard-fields)是一种基于JSON的日志格式。

要启用Logstash JSON日志格式，请将适当的`format`属性设置为`logstash`：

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

日志行看起来像这样：

```json
{"@timestamp":"2024-01-01T10:15:00.111037681+02:00","@version":"1","message":"No active profile set, falling back to 1 default profile: \"default\"","logger_name":"org.example.Application","thread_name":"main","level":"INFO","level_value":20000}
```

此格式还会将MDC中包含的每个键值对添加到JSON对象中。
你也可以使用[SLF4J fluent logging API](https://www.slf4j.org/manual.html#fluent)通过[addKeyValue](<https://www.slf4j.org/apidocs/org/slf4j/spi/LoggingEventBuilder.html#addKeyValue(java.lang.String,java.lang.Object)>)方法向记录的JSON对象添加键值对。

如果你添加[markers](https://www.slf4j.org/api/org/slf4j/Marker.html)，它们将显示在JSON中的`tags`字符串数组中。

### 自定义结构化日志JSON {#features.logging.structured.customizing-json}

Spring Boot尝试为结构化日志的JSON名称和值输出选择合理的默认值。
但是，有时你可能想根据自己的需求对JSON进行小的调整。
例如，你可能想更改某些名称以匹配日志摄取系统的期望。
你也可能想过滤掉某些你认为没用的成员。

以下属性允许你更改结构化日志JSON的写入方式：

| 属性 | 描述 |
| --- | --- |
| `logging.structured.json.include`和`logging.structured.json.exclude` | 从JSON中过滤特定路径 |
| `logging.structured.json.rename` | 重命名JSON中的特定成员 |
| `logging.structured.json.add` | 向JSON添加额外成员 |

例如，以下配置将排除`log.level`，将`process.id`重命名为`procid`并添加一个固定的`corpname`字段：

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

::: tip 提示
对于更高级的自定义，你可以使用[`StructuredLoggingJsonMembersCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/logging/structured/StructuredLoggingJsonMembersCustomizer.html)接口。
你可以使用`logging.structured.json.customizer`属性引用一个或多个实现。
你也可以通过在`META-INF/spring.factories`文件中列出它们来声明实现。
:::

### 自定义结构化日志堆栈跟踪 {#features.logging.structured.customizing-stack-traces}

每当记录带有异常的消息时，JSON输出中都会包含完整的堆栈跟踪。
这些信息量可能对日志摄取系统的处理成本很高，因此你可能想要调整堆栈跟踪的打印方式。

为此，你可以使用以下一个或多个属性：

| 属性 | 描述 |
| --- | --- |
| `logging.structured.json.stacktrace.root` | 使用`last`将根项打印在最后（与Java相同），或使用`first`将根项打印在最前面。 |
| `logging.structured.json.stacktrace.max-length` | 应该打印的最大长度 |
| `logging.structured.json.stacktrace.max-throwable-depth` | 每个堆栈跟踪要打印的最大帧数（包括公共帧和抑制帧） |
| `logging.structured.json.stacktrace.include-common-frames` | 是否应该包含或删除公共帧 |
| `logging.structured.json.stacktrace.include-hashes` | 是否应该包含堆栈跟踪的哈希值 |

例如，以下配置将使用根在前面的堆栈跟踪，限制其长度，并包含哈希值。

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

::: tip 提示
如果你需要完全控制堆栈跟踪打印，可以将`logging.structured.json.stacktrace.printer`设置为[`StackTracePrinter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/logging/StackTracePrinter.html)实现的名称。
你也可以将其设置为`logging-system`以强制使用常规日志系统的堆栈跟踪输出。

如果你的`StackTracePrinter`实现希望对从属性创建的堆栈跟踪打印器进行进一步自定义，它也可以包含一个接受[`StandardStackTracePrinter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/logging/StandardStackTracePrinter.html)的构造函数参数。
:::

### 支持其他结构化日志格式 {#features.logging.structured.other-formats}

Spring Boot中的结构化日志支持是可扩展的，允许你定义自己的自定义格式。
为此，实现[`StructuredLogFormatter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/logging/structured/StructuredLogFormatter.html)接口。泛型类型参数在使用Logback时必须是[`ILoggingEvent`](https://logback.qos.ch/apidocs/ch.qos.logback.core/ch/qos/logback/classic/spi/ILoggingEvent.html)，在使用Log4j2时必须是[`LogEvent`](https://logging.apache.org/log4j/2.x/javadoc/log4j-core/org/apache/logging/log4j/core/LogEvent.html)（这意味着你的实现与特定的日志系统绑定）。
然后使用日志事件调用你的实现并返回要记录的[`String`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html)，如此示例所示：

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

如示例所示，你可以返回任何格式，不一定是JSON。

要启用你的自定义格式，请将属性`logging.structured.format.console`或`logging.structured.format.file`设置为你实现的完全限定类名。

你的实现可以使用一些构造函数参数，这些参数会自动注入。
更多详情请参见[`StructuredLogFormatter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/logging/structured/StructuredLogFormatter.html)的JavaDoc。

## Logback扩展 {#features.logging.logback-extensions}

Spring Boot包含很多有用的Logback扩展，你可以在`logback-spring.xml`配置文件中使用它们。

::: info 注意
由于标准的`logback.xml`配置文件加载太早，你不能在其中使用扩展。
你需要使用`logback-spring.xml`或定义`logging.config`属性。
:::

::: warning 警告
扩展不能与Logback的[配置扫描](https://logback.qos.ch/manual/configuration.html#autoScan)一起使用。
如果你尝试这样做，对配置文件的更改将导致类似以下的错误被记录：
:::

```
ERROR in ch.qos.logback.core.joran.spi.Interpreter@4:71 - no applicable action for [springProperty], current ElementPath is [[configuration][springProperty]]
ERROR in ch.qos.logback.core.joran.spi.Interpreter@4:71 - no applicable action for [springProfile], current ElementPath is [[configuration][springProfile]]
```

### Profile-specific配置 {#features.logging.logback-extensions.profile-specific}

`<springProfile>`标签允许你根据活动的Spring profiles有选择地包含或排除配置部分。
Profile部分在`<configuration>`元素内的任何位置都受支持。
使用`name`属性指定哪个profile接受配置。
`<springProfile>`标签可以包含profile名称（例如`staging`）或profile表达式。
Profile表达式允许表达更复杂的profile逻辑，例如`production & (eu-central | eu-west)`。
查看[Spring框架参考指南](https://docs.spring.io/spring-framework/reference/7.0/core/beans/environment.html#beans-definition-profiles-java)了解更多详情。
以下列表显示了三个示例profiles：

```xml
<springProfile name="staging">
	<!-- 当"staging" profile活动时启用的配置 -->
</springProfile>

<springProfile name="dev | staging">
	<!-- 当"dev"或"staging" profiles活动时启用的配置 -->
</springProfile>

<springProfile name="!production">
	<!-- 当"production" profile不活动时启用的配置 -->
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

::: info 注意
`source`必须使用kebab case指定（例如`my.property-name`）。
但是，可以使用宽松规则将属性添加到[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)。
:::

## Log4j2扩展 {#features.logging.log4j2-extensions}

Spring Boot包含许多Log4j2扩展，可以帮助进行高级配置。
你可以在任何`log4j2-spring.xml`配置文件中使用这些扩展。

::: info 注意
由于标准的`log4j2.xml`配置文件加载太早，你不能在其中使用扩展。
你需要使用`log4j2-spring.xml`或定义`logging.config`属性。
:::

::: info 注意
这些扩展取代了Log4J提供的[Spring Boot支持](https://logging.apache.org/log4j/2.x/log4j-spring-boot.html)。
你应该确保不在构建中包含`org.apache.logging.log4j:log4j-spring-boot`模块。
:::

### Profile-specific配置 {#features.logging.log4j2-extensions.profile-specific}

`<SpringProfile>`标签允许你根据活动的Spring profiles有选择地包含或排除配置部分。
Profile部分在`<Configuration>`元素内的任何位置都受支持。
使用`name`属性指定哪个profile接受配置。
`<SpringProfile>`标签可以包含profile名称（例如`staging`）或profile表达式。
Profile表达式允许表达更复杂的profile逻辑，例如`production & (eu-central | eu-west)`。
查看[Spring框架参考指南](https://docs.spring.io/spring-framework/reference/7.0/core/beans/environment.html#beans-definition-profiles-java)了解更多详情。
以下列表显示了三个示例profiles：

```xml
<SpringProfile name="staging">
	<!-- 当"staging" profile活动时启用的配置 -->
</SpringProfile>

<SpringProfile name="dev | staging">
	<!-- 当"dev"或"staging" profiles活动时启用的配置 -->
</SpringProfile>

<SpringProfile name="!production">
	<!-- 当"production" profile不活动时启用的配置 -->
</SpringProfile>
```

### Environment属性 {#features.logging.log4j2-extensions.environment-properties-lookup}

如果你想在Log4j2配置中引用Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)的属性，可以使用带`spring:`前缀的[lookups](https://logging.apache.org/log4j/2.x/manual/lookups.html)。
如果你想在Log4j2配置中访问`application.properties`文件中的值，这样做会很有用。

以下示例展示如何设置名为`applicationName`和`applicationGroup`的Log4j2属性，它们从Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)读取`spring.application.name`和`spring.application.group`：

```xml
<Properties>
	<Property name="applicationName">${spring:spring.application.name}</Property>
	<Property name="applicationGroup">${spring:spring.application.group}</Property>
</Properties>
```

::: info 注意
lookup key应该使用kebab case指定（例如`my.property-name`）。
:::

### Log4j2系统属性 {#features.logging.log4j2-extensions.environment-property-source}

Log4j2支持许多[系统属性](https://logging.apache.org/log4j/2.x/manual/systemproperties.html)，可用于配置各种项目。
例如，`log4j2.skipJansi`系统属性可用于配置[`ConsoleAppender`](https://logging.apache.org/log4j/2.x/javadoc/log4j-core/org/apache/logging/log4j/core/appender/ConsoleAppender.html)是否尝试在Windows上使用[Jansi](https://github.com/fusesource/jansi)输出流。

在Log4j2初始化之后加载的所有系统属性都可以从Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)获取。
例如，你可以在`application.properties`文件中添加`log4j2.skipJansi=false`，让[`ConsoleAppender`](https://logging.apache.org/log4j/2.x/javadoc/log4j-core/org/apache/logging/log4j/core/appender/ConsoleAppender.html)在Windows上使用Jansi。

::: info 注意
仅当系统属性和OS环境变量不包含正在加载的值时，才会考虑Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)。
:::

::: warning 警告
在早期Log4j2初始化期间加载的系统属性不能引用Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)。
例如，Log4j2用于允许选择默认Log4j2实现的属性在Spring Environment可用之前就已使用。
:::
