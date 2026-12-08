# 日志 {#howto.logging}

Spring Boot 除了 Commons Logging API（通常由 Spring Framework 的 `spring-jcl` 模块提供）外，没有强制的日志依赖。
要使用 [Logback](https://logback.qos.ch)，你需要在类路径中包含它和 `spring-jcl`。
推荐的方式是通过 starters，它们都依赖于 `spring-boot-starter-logging`。
对于 Web 应用程序，你只需要 `spring-boot-starter-web`，因为它传递性地依赖于日志 starter。
如果你使用 Maven，以下依赖会为你添加日志支持：

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-web</artifactId>
</dependency>
```

Spring Boot 有一个 [`LoggingSystem`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/logging/LoggingSystem.html) 抽象，尝试根据类路径的内容配置日志。
如果 Logback 可用，它是首选。

如果你需要对日志进行的唯一更改是设置各种 logger 的级别，你可以在 `application.properties` 中使用 "logging.level" 前缀来完成，如以下示例所示：

::: code-group
```properties [Properties]
logging.level.org.springframework.web=debug
logging.level.org.hibernate=error
```

```yaml [YAML]
logging:
  level:
    org.springframework.web: "debug"
    org.hibernate: "error"
```
:::

你还可以使用 `logging.file.name` 设置日志文件的位置（除了控制台之外）。

想要对日志系统进行更细粒度的配置，你需要使用[`LoggingSystem`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/logging/LoggingSystem.html)支持的原生配置格式。默认情况下，Spring Boot从系统的默认位置加载原生配置（比如对于Logback为`classpath:logback.xml`），但你可以使用`logging.config`属性设置配置文件的位置。

## 配置Logback {#howto.logging.logback}

如果你需要对 logback 进行超出 `application.properties` 所能实现的自定义，你需要添加一个标准的 logback 配置文件。
你可以在类路径的根目录添加一个 `logback.xml` 文件供 logback 查找。
如果你想使用 Spring Boot 的 [Logback 扩展](/spring/spring-boot/reference/features/logging#features.logging.logback-extensions)，也可以使用 `logback-spring.xml`。

::: tip 提示
Logback 文档有一个[专门介绍配置的部分](https://logback.qos.ch/manual/configuration.html)，包含相当多的细节。
:::

Spring Boot 提供了许多 logback 配置，可以在你自己的配置中 `include`。
这些 include 设计用于允许重新应用某些常见的 Spring Boot 约定。

以下文件在 `org/springframework/boot/logging/logback/` 下提供：

- `defaults.xml` - 提供转换规则、模式属性和通用 logger 配置。
- `console-appender.xml` - 使用 `CONSOLE_LOG_PATTERN` 添加一个 [`ConsoleAppender`](https://logback.qos.ch/apidocs/ch.qos.logback.core/ch/qos/logback/core/ConsoleAppender.html)。
- `structured-console-appender.xml` - 使用 `CONSOLE_LOG_STRUCTURED_FORMAT` 中的结构化日志添加一个 [`ConsoleAppender`](https://logback.qos.ch/apidocs/ch.qos.logback.core/ch/qos/logback/core/ConsoleAppender.html)。
- `file-appender.xml` - 使用 `FILE_LOG_PATTERN` 和 `ROLLING_FILE_NAME_PATTERN` 以及适当的设置添加一个 [`RollingFileAppender`](https://logback.qos.ch/apidocs/ch.qos.logback.core/ch/qos/logback/core/rolling/RollingFileAppender.html)。
- `structured-file-appender.xml` - 使用 `ROLLING_FILE_NAME_PATTERN` 以及 `FILE_LOG_STRUCTURED_FORMAT` 中的结构化日志添加一个 [`RollingFileAppender`](https://logback.qos.ch/apidocs/ch.qos.logback.core/ch/qos/logback/core/rolling/RollingFileAppender.html)。

此外，还提供了一个旧版 `base.xml` 文件以兼容早期版本的 Spring Boot。

一个典型的自定义 `logback.xml` 文件看起来像这样：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
	<include resource="org/springframework/boot/logging/logback/defaults.xml"/>
	<include resource="org/springframework/boot/logging/logback/console-appender.xml" />
	<root level="INFO">
		<appender-ref ref="CONSOLE" />
	</root>
	<logger name="org.springframework.web" level="DEBUG"/>
</configuration>
```

你的 logback 配置文件还可以使用 [`LoggingSystem`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/logging/LoggingSystem.html) 为你创建的系统属性：

- `$\{PID}`：当前进程 ID。
- `$\{LOG_FILE}`：是否在 Boot 的外部配置中设置了 `logging.file.name`。
- `$\{LOG_PATH}`：是否在 Boot 的外部配置中设置了 `logging.file.path`（表示日志文件所在的目录）。
- `$\{LOG_EXCEPTION_CONVERSION_WORD}`：是否在 Boot 的外部配置中设置了 `logging.exception-conversion-word`。
- `$\{ROLLING_FILE_NAME_PATTERN}`：是否在 Boot 的外部配置中设置了 `logging.pattern.rolling-file-name`。

Spring Boot 还通过使用自定义 Logback 转换器在控制台（但不在日志文件中）提供一些漂亮的 ANSI 彩色终端输出。
请参阅 `defaults.xml` 配置中的 `CONSOLE_LOG_PATTERN` 示例。

如果Groovy在classpath下，你也可以使用`logback.groovy`配置Logback。

::: info 注意
Groovy 配置不支持 Spring 扩展。
任何 `logback-spring.groovy` 文件都不会被检测到。
:::

### 配置logback只输出到文件 {#howto.logging.logback.file-only-output}

如果想禁用控制台日志记录，只将输出写入文件中，你需要一个只导入`file-appender.xml`而不是`console-appender.xml`的自定义`logback-spring.xml`：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
	<include resource="org/springframework/boot/logging/logback/defaults.xml" />
	<property name="LOG_FILE" value="${LOG_FILE:-${LOG_PATH:-${LOG_TEMP:-${java.io.tmpdir:-/tmp}}/}spring.log}"/>
	<include resource="org/springframework/boot/logging/logback/file-appender.xml" />
	<root level="INFO">
		<appender-ref ref="FILE" />
	</root>
</configuration>
```

你还需要将 `logging.file.name` 添加到你的 `application.properties` 或 `application.yaml` 中，如以下示例所示：

::: code-group
```properties [Properties]
logging.file.name=myapplication.log
```

```yaml [YAML]
logging:
  file:
    name: "myapplication.log"
```
:::

## 配置 Log4j {#howto.logging.log4j}

如果 [Log4j 2](https://logging.apache.org/log4j/2.x/) 在类路径上，Spring Boot 支持使用它进行日志配置。
如果你使用 starters 来组装依赖，你必须排除 Logback，然后包含 Log4j 2。
如果你不使用 starters，你需要在 Log4j 2 之外至少提供 `spring-jcl`。

推荐的方式是通过 starters，尽管这需要一些调整。
以下示例展示了如何在 Maven 中设置 starters：

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-web</artifactId>
</dependency>
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter</artifactId>
	<exclusions>
		<exclusion>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-starter-logging</artifactId>
		</exclusion>
	</exclusions>
</dependency>
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-log4j2</artifactId>
</dependency>
```

Gradle 提供了几种不同的方式来设置 starters。
一种方式是使用[模块替换](https://docs.gradle.org/current/userguide/resolution_rules.html#sec:module-replacement)。
为此，声明一个对 Log4j 2 starter 的依赖，并告诉 Gradle 任何出现的默认日志 starter 都应该被 Log4j 2 starter 替换，如以下示例所示：

```gradle
dependencies {
	implementation "org.springframework.boot:spring-boot-starter-log4j2"
	modules {
		module("org.springframework.boot:spring-boot-starter-logging") {
			replacedBy("org.springframework.boot:spring-boot-starter-log4j2", "Use Log4j2 instead of Logback")
		}
	}
}
```

::: info 注意
Log4j starters 将常见日志需求的依赖聚集在一起（例如让 Tomcat 使用 `java.util.logging` 但使用 Log4j 2 配置输出）。
:::

::: info 注意
为确保使用 `java.util.logging` 执行的调试日志被路由到 Log4j 2，请通过将 `java.util.logging.manager` 系统属性设置为 `org.apache.logging.log4j.jul.LogManager` 来配置其 [JDK 日志适配器](https://logging.apache.org/log4j/2.x/log4j-jul.html)。
:::

### 使用YAML或JSON配置Log4j2 {#howto.logging.log4j.yaml-or-json-config}

除了它的默认XML配置格式，Log4j 2也支持YAML和JSON配置文件。想使用其他配置文件格式配置Log4j 2，你需要添加合适的依赖到classpath，并以匹配所选格式的方式命名配置文件：

| Format | Dependencies | File names |
| --- | --- | --- |
| YAML | `com.fasterxml.jackson.core:jackson-databind` + `com.fasterxml.jackson.dataformat:jackson-dataformat-yaml` | `log4j2.yaml` + `log4j2.yml` |
| JSON | `com.fasterxml.jackson.core:jackson-databind` | `log4j2.json` + `log4j2.jsn` |

### 使用组合配置配置 Log4j 2 {#howto.logging.log4j.composite-configuration}

Log4j 2 支持将多个配置文件合并为单个组合配置。
要在 Spring Boot 中使用此支持，请使用一个或多个辅助配置文件的位置配置 `logging.log4j2.config.override`。
辅助配置文件将与主配置合并，无论主配置的来源是 Spring Boot 的默认值、标准位置（如 `log4j.xml`）还是由 `logging.config` 属性配置的位置。

::: info 注意
Log4j2 覆盖配置文件位置可以使用 `optional:` 前缀。
例如，`optional:classpath:log4j2-override.xml` 表示只有在资源存在时才应加载 `log4j2-override.xml`。
:::
