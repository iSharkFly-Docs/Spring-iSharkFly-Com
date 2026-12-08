# 属性&配置 {#howto.properties-and-configuration}

This section includes topics about setting and reading properties and configuration settings and their interaction with Spring Boot applications.

## 运行时暴露属性 {#howto.properties-and-configuration.expand-properties}

相对于在项目构建配置中硬编码某些配置，你可以使用已存在的构建配置自动暴露它们，Maven和Gradle都支持。

### 使用Maven自动暴露属性 {#howto.properties-and-configuration.expand-properties.maven}

你可以使用Maven的资源过滤（resource filter）自动暴露来自Maven项目的属性，如果使用`spring-boot-starter-parent`，你可以通过`@..@`占位符引用Maven项目的属性，例如：

::: code-group
```properties [Properties]
app.encoding=@project.build.sourceEncoding@
app.java.version=@java.version@
```

```yaml [YAML]
app:
  encoding: "@project.build.sourceEncoding@"
  java:
    version: "@java.version@"
```
:::

::: info NOTE
Only production configuration is filtered that way (in other words, no filtering is applied on `src/test/resources`).
:::

::: tip TIP
如果启用`addResources`标识，`spring-boot:run`可以将`src/main/resources`直接添加到classpath（出于热加载目的），这就绕过了资源过滤和本特性。你可以使用`exec:java`目标进行替代，或自定义该插件的配置，具体查看[插件使用页面](https://docs.spring.io/spring-boot/4.1/maven-plugin/using.html)。
:::

If you do not use the starter parent, you need to include the following  element inside the `<build/>` element of your `pom.xml`:

```xml
<resources>
	<resource>
		<directory>src/main/resources</directory>
		<filtering>true</filtering>
	</resource>
</resources>
```

You also need to include the following element inside `<plugins/>`:

```xml
<plugin>
	<groupId>org.apache.maven.plugins</groupId>
	<artifactId>maven-resources-plugin</artifactId>
	<version>2.7</version>
	<configuration>
		<delimiters>
			<delimiter>@</delimiter>
		</delimiters>
		<useDefaultDelimiters>false</useDefaultDelimiters>
	</configuration>
</plugin>
```

::: info NOTE
The `useDefaultDelimiters` property is important if you use standard Spring placeholders (such as `$\{placeholder}`) in your configuration.
If that property is not set to `false`, these may be expanded by the build.
:::

### 使用Gradle自动暴露属性 {#howto.properties-and-configuration.expand-properties.gradle}

你可以通过配置Java插件的`processResources`任务自动暴露来自Gradle项目的属性：

```gradle
tasks.named('processResources') {
	expand(project.properties)
}
```

You can then refer to your Gradle project’s properties by using placeholders, as shown in the following example:

::: code-group
```properties [Properties]
app.name=${name}
app.description=${description}
```

```yaml [YAML]
app:
  name: "${name}"
  description: "${description}"
```
:::

::: info NOTE
Gradle的`expand`方法使用Groovy的`SimpleTemplateEngine`转换`${..}`占位符，`${..}`这种格式跟Spring自身的属性占位符机制冲突，想要自动暴露Spring属性占位符，你需要将其进行编码，比如`\${..}`。
:::

## 外部化SpringApplication配置 {#howto.properties-and-configuration.externalize-configuration}

A [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) has bean property setters, so you can use its Java API as you create the application to modify its behavior.
Alternatively, you can externalize the configuration by setting properties in `0`.
For example, in `application.properties`, you might have the following settings:

::: code-group
```properties [Properties]
spring.main.web-application-type=none
spring.main.banner-mode=off
```

```yaml [YAML]
spring:
  main:
    web-application-type: "none"
    banner-mode: "off"
```
:::

Then the Spring Boot banner is not printed on startup, and the application is not starting an embedded web server.

Properties defined in external configuration override and replace the values specified with the Java API, with the notable exception of the primary sources.
Primary sources are those provided to the [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) constructor:

::: code-group
```java [Java]
import org.springframework.boot.Banner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class MyApplication {

	public static void main(String[] args) {
		SpringApplication application = new SpringApplication(MyApplication.class);
		application.setBannerMode(Banner.Mode.OFF);
		application.run(args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.Banner
import org.springframework.boot.SpringApplication
import org.springframework.boot.autoconfigure.SpringBootApplication

@SpringBootApplication
object MyApplication {

	@JvmStatic
	fun main(args: Array<String>) {
		val application = SpringApplication(MyApplication::class.java)
		application.setBannerMode(Banner.Mode.OFF)
		application.run(*args)
	}

}
```
:::

Or to `sources(...)` method of a [`SpringApplicationBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/builder/SpringApplicationBuilder.html):

::: code-group
```java [Java]
import org.springframework.boot.Banner;
import org.springframework.boot.builder.SpringApplicationBuilder;

public class MyApplication {

	public static void main(String[] args) {
		new SpringApplicationBuilder()
			.bannerMode(Banner.Mode.OFF)
			.sources(MyApplication.class)
			.run(args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.Banner
import org.springframework.boot.builder.SpringApplicationBuilder

object MyApplication {

	@JvmStatic
	fun main(args: Array<String>) {
		SpringApplicationBuilder()
			.bannerMode(Banner.Mode.OFF)
			.sources(MyApplication::class.java)
			.run(*args)
	}

}
```
:::

Given the examples above, if we have the following configuration:

::: code-group
```properties [Properties]
spring.main.sources=com.example.MyDatabaseConfig,com.example.MyJmsConfig
spring.main.banner-mode=console
```

```yaml [YAML]
spring:
  main:
    sources: "com.example.MyDatabaseConfig,com.example.MyJmsConfig"
    banner-mode: "console"
```
:::

The actual application will show the banner (as overridden by configuration) and use three sources for the [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html).
The application sources are:

1. `MyApplication` (from the code)
2. `MyDatabaseConfig` (from the external config)
3. `MyJmsConfig`(from the external config)

## 改变应用程序外部配置文件的位置 {#howto.properties-and-configuration.external-properties-location}

By default, properties from different sources are added to the Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) in a defined order (see [Externalized Configuration](/spring/spring-boot/reference/features/external-config) in the “Spring Boot Features” section for the exact order).

你也可以提供系统属性（或环境变量）来改变该行为：

* `spring.config.name`（`SPRING_CONFIG_NAME`）是根文件名，默认为`application`。
* `spring.config.location`（`SPRING_CONFIG_LOCATION`）是要加载的文件（例如，一个classpath资源或URL）。Spring Boot为该文档设置一个单独的[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)属性，它可以被系统属性，环境变量或命令行参数覆盖。

不管你在environment设置什么，Spring Boot都将加载上面讨论过的`application.properties`。如果使用YAML，那具有`.yml`扩展的文件默认也会被添加到该列表，详情参考[ConfigFileApplicationListener](http://github.com/spring-projects/spring-boot/tree/master/spring-boot/src/main/java/org/springframework/boot/context/config/ConfigFileApplicationListener.java)

::: tip TIP
If you want detailed information about the files that are being loaded you can [set the logging level](/spring/spring-boot/reference/features/logging#features.logging.log-levels) of `org.springframework.boot.context.config` to `trace`.
:::

## 使用'short'命令行参数 {#howto.properties-and-configuration.short-command-line-arguments}

有些人喜欢使用（例如）`--port=9000`代替`--server.port=9000`来设置命令行配置属性。你可以通过在`application.properties`中使用占位符来启用该功能，比如：

::: code-group
```properties [Properties]
server.port=${port:8080}
```

```yaml [YAML]
server:
  port: "${port:8080}"
```
:::

::: tip TIP
If you inherit from the `spring-boot-starter-parent` POM, the default filter token of the `maven-resources-plugins` has been changed from `0` to `@` (that is, `@maven.token@` instead of `${maven.token}`) to prevent conflicts with Spring-style placeholders.
If you have enabled Maven filtering for the `application.properties` directly, you may want to also change the default filter token to use [other delimiters](https://maven.apache.org/plugins/maven-resources-plugin/resources-mojo.html#delimiters).
:::

::: info NOTE
在这种特殊的情况下，端口绑定能够在一个PaaS环境下工作，比如Heroku和Cloud Foundry，因为在这两个平台中`PORT`环境变量是自动设置的，并且Spring能够绑定[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)属性的大写同义词。
:::

## 使用YAML配置外部属性 {#howto.properties-and-configuration.yaml}

YAML是JSON的一个超集，可以非常方便的将外部配置以层次结构形式存储起来，比如：

```yaml
spring:
  application:
    name: "cruncher"
  datasource:
    driver-class-name: "com.mysql.jdbc.Driver"
    url: "jdbc:mysql://localhost/test"
server:
  port: 9000
```

Create a file called `application.yaml` and put it in the root of your classpath.
Then add `snakeyaml` to your dependencies (Maven coordinates `org.yaml:snakeyaml`, already included if you use the `spring-boot-starter`).
A YAML file is parsed to a Java `Map<String,Object>` (like a JSON object), and Spring Boot flattens the map so that it is one level deep and has period-separated keys, as many people are used to with [`Properties`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Properties.html) files in Java.

The preceding example YAML corresponds to the following `application.properties` file:

```properties
spring.application.name=cruncher
spring.datasource.driver-class-name=com.mysql.jdbc.Driver
spring.datasource.url=jdbc:mysql://localhost/test
server.port=9000
```

See [Working With YAML](/spring/spring-boot/reference/features/external-config#features.external-config.yaml) in the “Spring Boot Features” section for more information about YAML.

## 设置生效的Spring profiles {#howto.properties-and-configuration.set-active-spring-profiles}

Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)有一个API可以设置生效的profiles，但通常你会通过系统属性（`spring.profiles.active`）或OS环境变量（`SPRING_PROFILES_ACTIVE`）设置。比如，使用一个`-D`参数启动应用程序（记着把它放到`main`类或jar文件之前）：

```shell
$ java -jar -Dspring.profiles.active=production demo-0.0.1-SNAPSHOT.jar
```

In Spring Boot, you can also set the active profile in `application.properties`, as shown in the following example:

::: code-group
```properties [Properties]
spring.profiles.active=production
```

```yaml [YAML]
spring:
  profiles:
    active: "production"
```
:::

通过这种方式设置的值会被系统属性或环境变量替换，但不会被`SpringApplicationBuilder.profiles()`方法替换。因此，后面的Java API可用来在不改变默认设置的情况下增加profiles。

See [Profiles](/spring/spring-boot/reference/features/profiles) in the “Spring Boot Features” section for more information.

## Set the Default Profile Name {#howto.properties-and-configuration.set-default-spring-profile-name}

The default profile is a profile that is enabled if no profile is active.
By default, the name of the default profile is `default`, but it could be changed using a System property (`spring.profiles.default`) or an OS environment variable (`SPRING_PROFILES_DEFAULT`).

In Spring Boot, you can also set the default profile name in `application.properties`, as shown in the following example:

::: code-group
```properties [Properties]
spring.profiles.default=dev
```

```yaml [YAML]
spring:
  profiles:
    default: "dev"
```
:::

See [Profiles](/spring/spring-boot/reference/features/profiles) in the “Spring Boot Features” section for more information.

## 根据环境改变配置 {#howto.properties-and-configuration.change-configuration-depending-on-the-environment}

Spring Boot supports multi-document YAML and Properties files (see [Working With Multi-Document Files](/spring/spring-boot/reference/features/external-config#features.external-config.files.multi-document) for details) which can be activated conditionally based on the active profiles.

If a document contains a `spring.config.activate.on-profile` key, then the profiles value (a comma-separated list of profiles or a profile expression) is fed into the Spring `Environment.acceptsProfiles()` method.
If the profile expression matches, then that document is included in the final merge (otherwise, it is not), as shown in the following example:

::: code-group
```properties [Properties]
server.port=9000
#---
spring.config.activate.on-profile=development
server.port=9001
#---
spring.config.activate.on-profile=production
server.port=0
```

```yaml [YAML]
server:
  port: 9000
---
spring:
  config:
    activate:
      on-profile: "development"
server:
  port: 9001
---
spring:
  config:
    activate:
      on-profile: "production"
server:
  port: 0
```
:::

In the preceding example, the default port is 9000.
However, if the Spring profile called ‘development’ is active, then the port is 9001.
If ‘production’ is active, then the port is 0.

::: info NOTE
The documents are merged in the order in which they are encountered.
Later values override earlier values.
:::

## 发现外部属性的内置选项 {#howto.properties-and-configuration.discover-build-in-options-for-external-properties}

Spring Boot binds external properties from `application.properties` (or YAML files and other places) into an application at runtime.
There is not (and technically cannot be) an exhaustive list of all supported properties in a single location, because contributions can come from additional jar files on your classpath.

每个运行中且有Actuator特性的应用都会有一个`configprops`端点，它能够展示所有边界和可通过[`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html)绑定的属性。

The appendix includes an [`application.properties`](/spring/spring-boot/appendix/application-properties/) example with a list of the most common properties supported by Spring Boot.
The definitive list comes from searching the source code for [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) and [`@Value`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Value.html) annotations as well as the occasional use of [`Binder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/bind/Binder.html).
For more about the exact ordering of loading properties, see [Externalized Configuration](/spring/spring-boot/reference/features/external-config).
