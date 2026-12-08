# 属性&配置 {#howto.properties-and-configuration}

本节包含有关设置和读取属性和配置设置及其与 Spring Boot 应用程序交互的主题。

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

::: info 注意
只有生产配置会以这种方式过滤（换句话说，不会对 `src/test/resources` 应用过滤）。
:::

::: tip TIP
如果启用`addResources`标识，`spring-boot:run`可以将`src/main/resources`直接添加到classpath（出于热加载目的），这就绕过了资源过滤和本特性。你可以使用`exec:java`目标进行替代，或自定义该插件的配置，具体查看[插件使用页面](https://docs.spring.io/spring-boot/4.1/maven-plugin/using.html)。
:::

如果您不使用 starter parent，您需要在 `pom.xml` 的 `<build/>` 元素内包含以下元素：

```xml
<resources>
	<resource>
		<directory>src/main/resources</directory>
		<filtering>true</filtering>
	</resource>
</resources>
```

您还需要在 `<plugins/>` 内包含以下元素：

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

::: info 注意
如果您在配置中使用标准的 Spring 占位符（如 `$\{placeholder}`），`useDefaultDelimiters` 属性就很重要。
如果该属性未设置为 `false`，这些占位符可能会被构建展开。
:::

### 使用Gradle自动暴露属性 {#howto.properties-and-configuration.expand-properties.gradle}

你可以通过配置Java插件的`processResources`任务自动暴露来自Gradle项目的属性：

```gradle
tasks.named('processResources') {
	expand(project.properties)
}
```

然后您可以使用占位符引用 Gradle 项目的属性，如以下示例所示：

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

[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 有 bean 属性设置器，因此您可以在创建应用程序时使用其 Java API 来修改其行为。
或者，您可以通过在 `spring.main.*` 中设置属性来外部化配置。
例如，在 `application.properties` 中，您可能有以下设置：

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

这样 Spring Boot 横幅在启动时不会打印，应用程序也不会启动嵌入式 Web 服务器。

在外部配置中定义的属性会覆盖和替换使用 Java API 指定的值，但主要源除外。
主要源是提供给 [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 构造函数的那些：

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

或者提供给 [`SpringApplicationBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/builder/SpringApplicationBuilder.html) 的 `sources(...)` 方法：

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

根据上面的示例，如果我们有以下配置：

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

实际应用程序将显示横幅（被配置覆盖）并为 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 使用三个源。
应用程序源是：

1. `MyApplication`（来自代码）
2. `MyDatabaseConfig`（来自外部配置）
3. `MyJmsConfig`（来自外部配置）

## 改变应用程序外部配置文件的位置 {#howto.properties-and-configuration.external-properties-location}

默认情况下，来自不同源的属性按照定义的顺序添加到 Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)（有关确切顺序，请参阅”Spring Boot 特性”部分的[外部化配置](/spring/spring-boot/reference/features/external-config)）。

你也可以提供系统属性（或环境变量）来改变该行为：

* `spring.config.name`（`SPRING_CONFIG_NAME`）是根文件名，默认为`application`。
* `spring.config.location`（`SPRING_CONFIG_LOCATION`）是要加载的文件（例如，一个classpath资源或URL）。Spring Boot为该文档设置一个单独的[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)属性，它可以被系统属性，环境变量或命令行参数覆盖。

不管你在environment设置什么，Spring Boot都将加载上面讨论过的`application.properties`。如果使用YAML，那具有`.yml`扩展的文件默认也会被添加到该列表，详情参考[ConfigFileApplicationListener](http://github.com/spring-projects/spring-boot/tree/master/spring-boot/src/main/java/org/springframework/boot/context/config/ConfigFileApplicationListener.java)

::: tip 提示
如果您想要有关正在加载的文件的详细信息，可以将 `org.springframework.boot.context.config` 的[日志级别设置](/spring/spring-boot/reference/features/logging#features.logging.log-levels)为 `trace`。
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

::: tip 提示
如果您继承自 `spring-boot-starter-parent` POM，`maven-resources-plugins` 的默认过滤标记已从 `${..}` 更改为 `@`（即 `@maven.token@` 而不是 `${maven.token}`），以防止与 Spring 风格的占位符冲突。
如果您直接为 `application.properties` 启用了 Maven 过滤，您可能还需要将默认过滤标记更改为使用[其他分隔符](https://maven.apache.org/plugins/maven-resources-plugin/resources-mojo.html#delimiters)。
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

创建一个名为 `application.yaml` 的文件并将其放在类路径的根目录中。
然后将 `snakeyaml` 添加到您的依赖项中（Maven 坐标 `org.yaml:snakeyaml`，如果您使用 `spring-boot-starter` 则已包含）。
YAML 文件被解析为 Java `Map<String,Object>`（类似于 JSON 对象），Spring Boot 将映射扁平化，使其只有一层深度并具有以点号分隔的键，就像许多人习惯在 Java 中使用的 [`Properties`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Properties.html) 文件一样。

前面的 YAML 示例对应于以下 `application.properties` 文件：

```properties
spring.application.name=cruncher
spring.datasource.driver-class-name=com.mysql.jdbc.Driver
spring.datasource.url=jdbc:mysql://localhost/test
server.port=9000
```

有关 YAML 的更多信息，请参阅”Spring Boot 特性”部分的[使用 YAML](/spring/spring-boot/reference/features/external-config#features.external-config.yaml)。

## 设置生效的Spring profiles {#howto.properties-and-configuration.set-active-spring-profiles}

Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)有一个API可以设置生效的profiles，但通常你会通过系统属性（`spring.profiles.active`）或OS环境变量（`SPRING_PROFILES_ACTIVE`）设置。比如，使用一个`-D`参数启动应用程序（记着把它放到`main`类或jar文件之前）：

```shell
$ java -jar -Dspring.profiles.active=production demo-0.0.1-SNAPSHOT.jar
```

在 Spring Boot 中，您也可以在 `application.properties` 中设置活动的 profile，如以下示例所示：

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

有关更多信息，请参阅”Spring Boot 特性”部分的 [Profiles](/spring/spring-boot/reference/features/profiles)。

## 设置默认 Profile 名称 {#howto.properties-and-configuration.set-default-spring-profile-name}

默认 profile 是在没有激活任何 profile 时启用的 profile。
默认情况下，默认 profile 的名称是 `default`，但可以使用系统属性（`spring.profiles.default`）或 OS 环境变量（`SPRING_PROFILES_DEFAULT`）来更改。

在 Spring Boot 中，您也可以在 `application.properties` 中设置默认 profile 名称，如以下示例所示：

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

有关更多信息，请参阅”Spring Boot 特性”部分的 [Profiles](/spring/spring-boot/reference/features/profiles)。

## 根据环境改变配置 {#howto.properties-and-configuration.change-configuration-depending-on-the-environment}

Spring Boot 支持多文档 YAML 和 Properties 文件（详见[使用多文档文件](/spring/spring-boot/reference/features/external-config#features.external-config.files.multi-document)），可以根据活动的 profiles 有条件地激活。

如果文档包含 `spring.config.activate.on-profile` 键，则 profiles 值（以逗号分隔的 profiles 列表或 profile 表达式）将被传递给 Spring 的 `Environment.acceptsProfiles()` 方法。
如果 profile 表达式匹配，则该文档将包含在最终合并中（否则不包含），如以下示例所示：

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

在前面的示例中，默认端口是 9000。
但是，如果名为 ‘development’ 的 Spring profile 处于活动状态，则端口是 9001。
如果 ‘production’ 处于活动状态，则端口是 0。

::: info 注意
文档按照遇到的顺序合并。
后面的值覆盖前面的值。
:::

## 发现外部属性的内置选项 {#howto.properties-and-configuration.discover-build-in-options-for-external-properties}

Spring Boot 在运行时将外部属性从 `application.properties`（或 YAML 文件和其他地方）绑定到应用程序。
由于贡献可能来自类路径上的额外 jar 文件，因此在单一位置不存在（技术上也不可能存在）所有支持属性的详尽列表。

每个运行中且有Actuator特性的应用都会有一个`configprops`端点，它能够展示所有边界和可通过[`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html)绑定的属性。

附录包含一个 [`application.properties`](/spring/spring-boot/appendix/application-properties/) 示例，其中列出了 Spring Boot 支持的最常见属性。
权威列表来自搜索源代码中的 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 和 [`@Value`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Value.html) 注解以及偶尔使用的 [`Binder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/bind/Binder.html)。
有关加载属性的确切顺序的更多信息，请参阅[外部化配置](/spring/spring-boot/reference/features/external-config)。
