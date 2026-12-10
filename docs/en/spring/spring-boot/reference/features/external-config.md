# 外化配置 {#features.external-config}

Spring Boot 允许你外化配置，以便你可以在不同环境中使用相同的应用程序代码。
你可以使用各种外部配置源，包括 Java 属性文件、YAML 文件、环境变量和命令行参数。

属性值可以使用 [`@Value`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Value.html) 注解直接注入到你的 bean 中，通过 Spring 的 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 抽象访问，或者通过 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) [绑定到结构化对象](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties)。

Spring Boot 使用非常特定的 [`PropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/PropertySource.html) 顺序，旨在允许合理地覆盖值。
后面的属性源可以覆盖前面属性源中定义的值。

<a id="features.external-config.order"></a>

属性源按以下顺序考虑：

1. 默认属性（通过设置 [`SpringApplication.setDefaultProperties(Map)`](<https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html#setDefaultProperties(java.util.Map)>) 指定）。
2. [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类上的 [`@PropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/PropertySource.html) 注解。
   请注意，这些属性源在应用上下文刷新之前不会添加到 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 中。
   这对于配置某些属性（如 `logging.*` 和 `spring.main.*`）来说太晚了，因为它们在刷新开始之前就会被读取。
3. 配置数据（如 `application.properties` 文件）。
4. 仅包含 `random.*` 属性的 [`RandomValuePropertySource`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/env/RandomValuePropertySource.html)。
5. 操作系统环境变量。
6. Java 系统属性（`System.getProperties()`）。
7. 来自 `java:comp/env` 的 JNDI 属性。
8. [`ServletContext`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/ServletContext.html) 初始化参数。
9. [`ServletConfig`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/ServletConfig.html) 初始化参数。
10. 来自 `SPRING_APPLICATION_JSON` 的属性（嵌入在环境变量或系统属性中的内联 JSON）。
11. 命令行参数。
12. 测试中的 `properties` 属性。
    可在 [`@SpringBootTest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/SpringBootTest.html) 和[用于测试应用程序特定切片的测试注解](/spring/spring-boot/reference/testing/spring-boot-applications#testing.spring-boot-applications.autoconfigured-tests)中使用。
13. 测试中的 [`@DynamicPropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/context/DynamicPropertySource.html) 注解。
14. 测试中的 [`@TestPropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/context/TestPropertySource.html) 注解。
15. 当 devtools 激活时，`$HOME/.config/spring-boot` 目录中的 [Devtools 全局设置属性](/spring/spring-boot/reference/using/devtools#using.devtools.globalsettings)。

配置数据文件按以下顺序考虑：

1. 打包在 jar 内部的[应用程序属性](/spring/spring-boot/reference/features/external-config#features.external-config.files)（`application.properties` 和 YAML 变体）。
2. 打包在 jar 内部的 [Profile 特定应用程序属性](/spring/spring-boot/reference/features/external-config#features.external-config.files.profile-specific)（`application-{profile}.properties` 和 YAML 变体）。
3. 打包的 jar 外部的[应用程序属性](/spring/spring-boot/reference/features/external-config#features.external-config.files)（`application.properties` 和 YAML 变体）。
4. 打包的 jar 外部的 [Profile 特定应用程序属性](/spring/spring-boot/reference/features/external-config#features.external-config.files.profile-specific)（`application-{profile}.properties` 和 YAML 变体）。

::: info 注意
建议在整个应用程序中坚持使用一种格式。
如果你在同一位置同时有 `.properties` 和 YAML 格式的配置文件，`.properties` 优先。
:::

::: info 注意
如果你使用环境变量而不是系统属性，大多数操作系统不允许句点分隔的键名，但你可以使用下划线代替（例如，`SPRING_CONFIG_NAME` 而不是 `spring.config.name`）。
有关详细信息，请参阅[从环境变量绑定](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.relaxed-binding.environment-variables)。
:::

::: info NOTE
如果应用运行在容器中，那么JNDI属性（java:comp/env）或servlet上下文初始化参数可以用来代替环境变量或系统属性，当然也可以使用环境变量或系统属性。
:::

下面是具体的示例，假设你开发一个使用name属性的[`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html)：

::: code-group
```java [Java]
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	@Value("${name}")
	private String name;

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.beans.factory.annotation.Value
import org.springframework.stereotype.Component

@Component
class MyBean {

	@Value("\${name}")
	private val name: String? = null

	// ...

}
```
:::

你可以将一个`application.properties`放到应用的classpath下，为`name`提供一个合适的默认属性值。当在新的环境中运行时，可以在jar包外提供一个`application.properties`覆盖`name`属性。对于一次性的测试，你可以使用特定的命令行开关启动应用（比如，`java -jar app.jar --name="Spring"`）。

::: tip 提示
`env` 和 `configprops` 端点对于确定属性为何具有特定值很有用。
你可以使用这两个端点来诊断意外的属性值。
有关详细信息，请参阅[生产就绪功能](/spring/spring-boot/reference/actuator/endpoints)部分。
:::

## 访问命令行属性 {#features.external-config.command-line-args}

默认情况下，[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 会将任何命令行选项参数（即以 `--` 开头的参数，如 `--server.port=9000`）转换为 `property` 并将它们添加到 Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 中。
如前所述，命令行属性始终优先于基于文件的属性源。

如果不想将命令行属性添加到[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)，你可以使用`SpringApplication.setAddCommandLineProperties(false)`来禁用它们。

## JSON 应用程序属性 {#features.external-config.application-json}

环境变量和系统属性通常有一些限制，这意味着某些属性名称不能使用。
为了帮助解决这个问题，Spring Boot 允许你将一组属性编码为单个 JSON 结构。

当你的应用程序启动时，任何 `spring.application.json` 或 `SPRING_APPLICATION_JSON` 属性都将被解析并添加到 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 中。

例如，`SPRING_APPLICATION_JSON` 属性可以在 UN\*X shell 中作为环境变量在命令行上提供：

```shell
$ SPRING_APPLICATION_JSON='{"my":{"name":"test"}}' java -jar myapp.jar
```

在前面的示例中，你最终在 Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 中得到 `my.name=test`。

相同的 JSON 也可以作为系统属性提供：

```shell
$ java -Dspring.application.json='{"my":{"name":"test"}}' -jar myapp.jar
```

或者你可以使用命令行参数提供 JSON：

```shell
$ java -jar myapp.jar --spring.application.json='{"my":{"name":"test"}}'
```

如果你部署到经典的应用程序服务器，你也可以使用名为 `java:comp/env/spring.application.json` 的 JNDI 变量。

::: info 注意
虽然 JSON 中的 `null` 值会被添加到结果属性源中，但 [`PropertySourcesPropertyResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/PropertySourcesPropertyResolver.html) 将 `null` 属性视为缺失值。
这意味着 JSON 无法使用 `null` 值覆盖来自较低优先级属性源的属性。
:::

## 外部应用程序属性 {#features.external-config.files}

当你的应用程序启动时，Spring Boot 会自动从以下位置查找并加载 `application.properties` 和 `application.yaml` 文件：

1. 从类路径

   1. 类路径根目录
   2. 类路径 `/config` 包

2. 从当前目录

   1. 当前目录
   2. 当前目录中的 `config/` 子目录
   3. `config/` 子目录的直接子目录

该列表按优先级排序（后面的项目会覆盖前面的项目的值）。
从加载的文件中读取的文档作为 [`PropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/PropertySource.html) 实例添加到 Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 中。

如果你不喜欢 `application` 作为配置文件名，可以通过指定 `spring.config.name` 环境属性来切换到其他文件名。
例如，要查找 `myproject.properties` 和 `myproject.yaml` 文件，你可以按如下方式运行应用程序：

```shell
$ java -jar myproject.jar --spring.config.name=myproject
```

你也可以使用 `spring.config.location` 环境属性来引用显式位置。
此属性接受一个逗号分隔的列表，包含一个或多个要检查的位置。

以下示例展示如何指定两个不同的文件：

```shell
$ java -jar myproject.jar --spring.config.location=\
	optional:classpath:/default.properties,\
	optional:classpath:/override.properties
```

::: tip 提示
如果[位置是可选的](/spring/spring-boot/reference/features/external-config#features.external-config.files.optional-prefix)且你不介意它们不存在，请使用前缀 `optional:`。
:::

::: warning 警告
`spring.config.name`、`spring.config.location` 和 `spring.config.additional-location` 在很早期就被使用来确定必须加载哪些文件。
它们必须定义为环境属性（通常是操作系统环境变量、系统属性或命令行参数）。
:::

如果 `spring.config.location` 包含目录（而不是文件），它们应该以 `/` 结尾。
在运行时，在加载之前，它们会被追加从 `spring.config.name` 生成的名称。
在 `spring.config.location` 中指定的文件会直接导入。

::: info 注意
目录和文件位置值都会被扩展以检查 [profile 特定文件](/spring/spring-boot/reference/features/external-config#features.external-config.files.profile-specific)。
例如，如果你有一个 `spring.config.location` 为 `classpath:myconfig.properties`，你还会发现相应的 `classpath:myconfig-<profile>.properties` 文件也会被加载。
:::

在大多数情况下，你添加的每个 `spring.config.location` 项目都会引用单个文件或目录。
位置按照定义的顺序处理，后面的位置可以覆盖前面位置的值。

<a id="features.external-config.files.location-groups"></a>

如果你有复杂的位置设置，并且使用 profile 特定的配置文件，你可能需要提供进一步的提示，以便 Spring Boot 知道它们应该如何分组。
位置组是在同一级别考虑的所有位置的集合。
例如，你可能想将所有 classpath 位置分组，然后将所有外部位置分组。
位置组内的项目应该用 `;` 分隔。
有关更多详细信息，请参阅 [Profile 特定文件](/spring/spring-boot/reference/features/external-config#features.external-config.files.profile-specific)部分中的示例。

使用 `spring.config.location` 配置的位置会替换默认位置。
例如，如果 `spring.config.location` 配置为值 `optional:classpath:/custom-config/,optional:file:./custom-config/`，则考虑的完整位置集是：

1. `optional:classpath:custom-config/`
2. `optional:file:./custom-config/`

如果你更愿意添加额外的位置而不是替换它们，可以使用 `spring.config.additional-location`。
从额外位置加载的属性可以覆盖默认位置中的属性。
例如，如果 `spring.config.additional-location` 配置为值 `optional:classpath:/custom-config/,optional:file:./custom-config/`，则考虑的完整位置集是：

1. `optional:classpath:/;optional:classpath:/config/`
2. `optional:file:./;optional:file:./config/;optional:file:./config/*/`
3. `optional:classpath:custom-config/`
4. `optional:file:./custom-config/`

这种搜索顺序让你可以在一个配置文件中指定默认值，然后在另一个配置文件中有选择地覆盖这些值。
你可以在默认位置之一的 `application.properties`（或通过 `spring.config.name` 选择的任何其他基本名称）中为应用程序提供默认值。
然后可以在运行时使用位于自定义位置之一的不同文件来覆盖这些默认值。

### 可选位置 {#features.external-config.files.optional-prefix}

默认情况下，当指定的配置数据位置不存在时，Spring Boot 会抛出 [`ConfigDataLocationNotFoundException`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/config/ConfigDataLocationNotFoundException.html)，你的应用程序将无法启动。

如果你想指定一个位置，但不介意它并不总是存在，可以使用 `optional:` 前缀。
你可以在 `spring.config.location` 和 `spring.config.additional-location` 属性以及 [`spring.config.import`](/spring/spring-boot/reference/features/external-config#features.external-config.files.importing) 声明中使用此前缀。

例如，`spring.config.import` 值为 `optional:file:./myconfig.properties` 允许你的应用程序启动，即使 `myconfig.properties` 文件不存在。

如果你想忽略所有 [`ConfigDataLocationNotFoundException`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/config/ConfigDataLocationNotFoundException.html) 错误并始终继续启动应用程序，可以使用 `spring.config.on-not-found` 属性。
使用 `SpringApplication.setDefaultProperties(...)` 或系统/环境变量将值设置为 `ignore`。

### 通配符位置 {#features.external-config.files.wildcard-locations}

如果配置文件位置在最后一个路径段中包含 `*` 字符，则被视为通配符位置。
加载配置时会展开通配符，以便也检查直接子目录。
在存在多个配置属性源的环境（如 Kubernetes）中，通配符位置特别有用。

例如，如果你有一些 Redis 配置和一些 MySQL 配置，你可能想将这两部分配置分开，同时要求两者都出现在 `application.properties` 文件中。
这可能导致两个单独的 `application.properties` 文件挂载在不同位置，如 `/config/redis/application.properties` 和 `/config/mysql/application.properties`。
在这种情况下，通配符位置 `config/*/` 将导致两个文件都被处理。

默认情况下，Spring Boot 在默认搜索位置中包含 `config/*/`。
这意味着将搜索 jar 外部 `/config` 目录的所有子目录。

你可以通过 `spring.config.location` 和 `spring.config.additional-location` 属性自己使用通配符位置。

::: info 注意
通配符位置必须只包含一个 `*`，对于目录搜索位置以 `*/` 结尾，对于文件搜索位置以 `*/<filename>` 结尾。
带有通配符的位置根据文件名的绝对路径按字母顺序排序。
:::

::: tip 提示
通配符位置仅适用于外部目录。
你不能在 `classpath:` 位置中使用通配符。
:::

### Profile 特定配置文件 {#features.external-config.files.profile-specific}

除了 `application` 属性文件之外，Spring Boot 还会尝试使用命名约定 `application-{profile}` 加载 profile 特定的文件。
例如，如果你的应用程序激活了名为 `prod` 的 profile 并使用 YAML 文件，那么 `application.yaml` 和 `application-prod.yaml` 都会被考虑。

Profile 特定的属性从与标准 `application.properties` 相同的位置加载，profile 特定的文件始终覆盖非特定的文件。
如果指定了多个 profile，则采用最后获胜策略。
例如，如果通过 `spring.profiles.active` 属性指定了 profile `prod,live`，则 `application-prod.properties` 中的值可以被 `application-live.properties` 中的值覆盖。

::: info 注意
最后获胜策略应用于[位置组](/spring/spring-boot/reference/features/external-config#features.external-config.files.location-groups)级别。
`spring.config.location` 为 `classpath:/cfg/,classpath:/ext/` 与 `classpath:/cfg/;classpath:/ext/` 的覆盖规则不同。

例如，继续我们上面的 `prod,live` 示例，我们可能有以下文件：

```
/cfg
  application-live.properties
/ext
  application-live.properties
  application-prod.properties
```

当我们的 `spring.config.location` 为 `classpath:/cfg/,classpath:/ext/` 时，我们会在处理所有 `/ext` 文件之前处理所有 `/cfg` 文件：

1. `/cfg/application-live.properties`
2. `/ext/application-prod.properties`
3. `/ext/application-live.properties`

当我们使用 `classpath:/cfg/;classpath:/ext/`（使用 `;` 分隔符）时，我们在同一级别处理 `/cfg` 和 `/ext`：

1. `/ext/application-prod.properties`
2. `/cfg/application-live.properties`
3. `/ext/application-live.properties`
:::

[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 有一组默认 profile（默认为 `[default]`），如果没有设置活动 profile，则使用这些默认 profile。
换句话说，如果没有显式激活任何 profile，则会考虑 `application-default` 中的属性。

::: info 注意
属性文件只会加载一次。
如果你已经直接[导入](/spring/spring-boot/reference/features/external-config#features.external-config.files.importing)了 profile 特定的属性文件，则不会再次导入。
:::

### 导入额外数据 {#features.external-config.files.importing}

应用程序属性可以使用 `spring.config.import` 属性从其他位置导入更多配置数据。
导入会在发现时进行处理，并被视为插入到声明导入的文档正下方的附加文档。

例如，你可能在 classpath 的 `application.properties` 文件中有以下内容：

::: code-group
```properties [Properties]
spring.application.name=myapp
spring.config.import=optional:file:./dev.properties
```

```yaml [YAML]
spring:
  application:
    name: "myapp"
  config:
    import: "optional:file:./dev.properties"
```
:::

这将触发导入当前目录中的 `dev.properties` 文件（如果存在这样的文件）。
导入的 `dev.properties` 中的值将优先于触发导入的文件。
在上面的示例中，`dev.properties` 可以将 `spring.application.name` 重新定义为不同的值。

::: info 注意
无论声明多少次，导入只会导入一次。
:::

默认情况下，属性文件使用 ISO-8859-1 字符集导入。要更改它，可以使用 encoding 属性：

::: code-group
```properties [Properties]
spring.config.import=classpath:import.properties[encoding=utf-8]
```

```yaml [YAML]
spring:
  config:
    import: "classpath:import.properties[encoding=utf-8]"
```
:::

`import.properties` 文件现在将以 UTF-8 编码读取。

#### 使用”固定”和”导入相对”位置 {#features.external-config.files.importing.fixed-and-relative-paths}

导入可以指定为*固定*或*导入相对*位置。
固定位置始终解析为相同的底层资源，无论 `spring.config.import` 属性在哪里声明。
导入相对位置相对于声明 `spring.config.import` 属性的文件解析。

以正斜杠（`/`）或 URL 样式前缀（`file:`、`classpath:` 等）开头的位置被视为固定位置。
所有其他位置被视为导入相对位置。

::: info 注意
确定位置是固定还是导入相对时，不考虑 `optional:` 前缀。
:::

例如，假设我们有一个包含 `application.jar` 文件的 `/demo` 目录。
我们可以添加一个包含以下内容的 `/demo/application.properties` 文件：

```properties
spring.config.import=optional:core/core.properties
```

这是一个导入相对位置，因此如果存在，它将尝试加载文件 `/demo/core/core.properties`。

如果 `/demo/core/core.properties` 有以下内容：

```properties
spring.config.import=optional:extra/extra.properties
```

它将尝试加载 `/demo/core/extra/extra.properties`。
`optional:extra/extra.properties` 相对于 `/demo/core/core.properties`，所以完整目录是 `/demo/core/` + `extra/extra.properties`。

#### 属性顺序 {#features.external-config.files.importing.import-property-order}

在 properties/yaml 文件的单个文档中定义导入的顺序无关紧要。
例如，下面两个示例产生相同的结果：

::: code-group
```properties [Properties]
spring.config.import=my.properties
my.property=value
```

```yaml [YAML]
spring:
  config:
    import: "my.properties"
my:
  property: "value"
```
:::

::: code-group
```properties [Properties]
my.property=value
spring.config.import=my.properties
```

```yaml [YAML]
my:
  property: "value"
spring:
  config:
    import: "my.properties"
```
:::

在上面的两个示例中，`my.properties` 文件中的值将优先于触发其导入的文件。

可以在单个 `spring.config.import` 键下指定多个位置。
位置将按照定义的顺序处理，后面的导入优先。

::: info 注意
在适当的情况下，[Profile 特定变体](/spring/spring-boot/reference/features/external-config#features.external-config.files.profile-specific)也会被考虑用于导入。
上面的示例将导入 `my.properties` 以及任何 `my-<profile>.properties` 变体。
:::

::: tip 提示
Spring Boot 包含可插拔 API，允许支持各种不同的位置地址。
默认情况下，你可以导入 Java Properties、YAML 和[配置树](/spring/spring-boot/reference/features/external-config#features.external-config.files.configtree)。

第三方 jar 可以提供对额外技术的支持（文件不需要是本地的）。
例如，你可以想象配置数据来自外部存储，如 Consul、Apache ZooKeeper 或 Netflix Archaius。

如果你想支持自己的位置，请参阅 `org.springframework.boot.context.config` 包中的 [`ConfigDataLocationResolver`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/config/ConfigDataLocationResolver.html) 和 [`ConfigDataLoader`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/config/ConfigDataLoader.html) 类。
:::

### 导入无扩展名文件 {#features.external-config.files.importing-extensionless}

某些云平台无法向卷挂载文件添加文件扩展名。
要导入这些无扩展名文件，你需要给 Spring Boot 一个提示，以便它知道如何加载它们。
你可以通过在方括号中放置扩展名提示来做到这一点。

例如，假设你有一个 `/etc/config/myconfig` 文件，你希望将其作为 yaml 导入。
你可以使用以下内容从 `application.properties` 导入它：

::: code-group
```properties [Properties]
spring.config.import=file:/etc/config/myconfig[.yaml]
```

```yaml [YAML]
spring:
  config:
    import: "file:/etc/config/myconfig[.yaml]"
```
:::

这是以下内容的简写：

::: code-group
```properties [Properties]
spring.config.import=file:/etc/config/myconfig[extension=.yaml]
```

```yaml [YAML]
spring:
  config:
    import: "file:/etc/config/myconfig[extension=.yaml]"
```
:::

### 文件属性 {#features.external-config.files.attributes}

`spring.config.import` 配置属性支持文件属性，如指定[编码](/spring/spring-boot/reference/features/external-config#features.external-config.files.importing)或[扩展名](/spring/spring-boot/reference/features/external-config#features.external-config.files.importing-extensionless)时所示。

如果你需要指定多个属性，可以使用以下语法：

::: code-group
```properties [Properties]
spring.config.import=file:/etc/config/myconfig[extension=.yaml][encoding=utf-8]
```

```yaml [YAML]
spring:
  config:
    import: "file:/etc/config/myconfig[extension=.yaml][encoding=utf-8]"
```
:::

::: info 注意
文件属性必须在位置的末尾指定。
其他位置的方括号被视为路径的一部分。
例如，`file:/etc/config[prod]/myconfig[.yaml]` 将 `/etc/config[prod]/myconfig` 作为 yaml 导入。
:::

### 使用环境变量 {#features.external-config.files.env-variables}

在云平台（如 Kubernetes）上运行应用程序时，你经常需要读取平台提供的配置值。
你可以为此目的使用环境变量，也可以使用[配置树](/spring/spring-boot/reference/features/external-config#features.external-config.files.configtree)。

你甚至可以将整个配置以 properties 或 yaml 格式存储在（多行）环境变量中，并使用 `env:` 前缀加载它们。
假设有一个名为 `MY_CONFIGURATION` 的环境变量，内容如下：

```properties
my.name=Service1
my.cluster=Cluster1
```

使用 `env:` 前缀可以从此变量导入所有属性：

::: code-group
```properties [Properties]
spring.config.import=env:MY_CONFIGURATION
```

```yaml [YAML]
spring:
  config:
    import: "env:MY_CONFIGURATION"
```
:::

::: tip 提示
此功能还支持[指定扩展名](/spring/spring-boot/reference/features/external-config#features.external-config.files.importing-extensionless)。
默认扩展名是 `.properties`。
:::

### 使用配置树 {#features.external-config.files.configtree}

在环境变量中存储配置值有缺点，特别是如果该值应该保密的话。

作为环境变量的替代方案，许多云平台现在允许你将配置映射到挂载的数据卷中。
例如，Kubernetes 可以卷挂载 [`ConfigMaps`](https://kubernetes.io/docs/tasks/configure-pod-container/configure-pod-configmap/#populate-a-volume-with-data-stored-in-a-configmap) 和 [`Secrets`](https://kubernetes.io/docs/concepts/configuration/secret/#using-secrets-as-files-from-a-pod)。

有两种常见的卷挂载模式可以使用：

1. 单个文件包含完整的属性集（通常写为 YAML）。
2. 多个文件写入目录树，文件名成为"键"，内容成为"值"。

对于第一种情况，你可以使用 `spring.config.import` 直接导入 YAML 或 Properties 文件，如[上文](/spring/spring-boot/reference/features/external-config#features.external-config.files.importing)所述。
对于第二种情况，你需要使用 `configtree:` 前缀，以便 Spring Boot 知道它需要将所有文件作为属性公开。

例如，假设 Kubernetes 挂载了以下卷：

```
etc/
  config/
    myapp/
      username
      password
```

`username` 文件的内容将是一个配置值，`password` 的内容将是一个密钥。

要导入这些属性，你可以将以下内容添加到 `application.properties` 或 `application.yaml` 文件中：

::: code-group
```properties [Properties]
spring.config.import=optional:configtree:/etc/config/
```

```yaml [YAML]
spring:
  config:
    import: "optional:configtree:/etc/config/"
```
:::

然后你可以像往常一样从 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 访问或注入 `myapp.username` 和 `myapp.password` 属性。

::: tip 提示
配置树下的文件夹和文件名称构成属性名称。
在上面的示例中，要将属性作为 `username` 和 `password` 访问，你可以将 `spring.config.import` 设置为 `optional:configtree:/etc/config/myapp`。
:::

::: info 注意
带点符号的文件名也会正确映射。
例如，在上面的示例中，`/etc/config` 中名为 `myapp.username` 的文件将导致 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 中的 `myapp.username` 属性。
:::

::: tip 提示
配置树值可以根据预期的内容绑定到字符串 [`String`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html) 和 `byte[]` 类型。
:::

如果你有多个配置树要从同一父文件夹导入，可以使用通配符快捷方式。
任何以 `/*/` 结尾的 `configtree:` 位置将把所有直接子目录作为配置树导入。
与非通配符导入一样，每个配置树下的文件夹和文件名称构成属性名称。

例如，给定以下卷：

```
etc/
  config/
    dbconfig/
      db/
        username
        password
    mqconfig/
      mq/
        username
        password
```

你可以使用 `configtree:/etc/config/*/` 作为导入位置：

::: code-group
```properties [Properties]
spring.config.import=optional:configtree:/etc/config/*/
```

```yaml [YAML]
spring:
  config:
    import: "optional:configtree:/etc/config/*/"
```
:::

这将添加 `db.username`、`db.password`、`mq.username` 和 `mq.password` 属性。

::: info 注意
使用通配符加载的目录按字母顺序排序。
如果你需要不同的顺序，则应将每个位置列为单独的导入。
:::

配置树也可以用于 Docker 密钥。
当 Docker swarm 服务被授予访问密钥的权限时，该密钥会被挂载到容器中。
例如，如果名为 `db.password` 的密钥挂载在位置 `/run/secrets/`，你可以使用以下内容使 `db.password` 对 Spring 环境可用：

::: code-group
```properties [Properties]
spring.config.import=optional:configtree:/run/secrets/
```

```yaml [YAML]
spring:
  config:
    import: "optional:configtree:/run/secrets/"
```
:::

### 属性占位符 {#features.external-config.files.property-placeholders}

`application.properties` 和 `application.yaml` 中的值在使用时会通过现有的 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 进行过滤，因此你可以引用先前定义的值（例如，来自系统属性或环境变量）。
标准的 `${name}` 属性占位符语法可以在值的任何位置使用。
属性占位符还可以使用 `:` 来指定默认值，将默认值与属性名分开，例如 `${name:default}`。

以下示例展示了带默认值和不带默认值的占位符的使用：

::: code-group
```properties [Properties]
app.name=MyApp
app.description=${app.name} is a Spring Boot application written by ${username:Unknown}
```

```yaml [YAML]
app:
  name: "MyApp"
  description: "${app.name} is a Spring Boot application written by ${username:Unknown}"
```
:::

假设 `username` 属性没有在其他地方设置，`app.description` 的值将是 `MyApp is a Spring Boot application written by Unknown`。

::: info 注意
在占位符中引用属性名时，应始终使用其规范形式（仅使用小写字母的 kebab-case）。
这将允许 Spring Boot 使用与[宽松绑定](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.relaxed-binding) [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 相同的逻辑。

例如，`${demo.item-price}` 将从 `application.properties` 文件中获取 `demo.item-price` 和 `demo.itemPrice` 形式，以及从系统环境中获取 `DEMO_ITEMPRICE`。
如果你使用 `${demo.itemPrice}`，它将从 `application.properties` 文件中获取 `demo.itemPrice` 形式，以及从系统环境中获取 `DEMO_ITEMPRICE`，但不会考虑 `demo.item-price`。
:::

::: tip 提示
你也可以使用此技术创建现有 Spring Boot 属性的”简短”变体。
有关详细信息，请参阅”操作指南”中的[使用’简短’命令行参数](/spring/spring-boot/how-to/properties-and-configuration#howto.properties-and-configuration.short-command-line-arguments)部分。
:::

### 使用多文档文件 {#features.external-config.files.multi-document}

Spring Boot 允许你将单个物理文件拆分为多个逻辑文档，每个文档都独立添加。
文档按从上到下的顺序处理。
后面的文档可以覆盖前面文档中定义的属性。

对于 `application.yaml` 文件，使用标准的 YAML 多文档语法。
三个连续的连字符表示一个文档的结束和下一个文档的开始。

例如，以下文件有两个逻辑文档：

```yaml
spring:
  application:
    name: "MyApp"
---
spring:
  application:
    name: "MyCloudApp"
  config:
    activate:
      on-cloud-platform: "kubernetes"
```

对于 `application.properties` 文件，使用特殊的 `#---` 或 `!---` 注释来标记文档分隔：

```properties
spring.application.name=MyApp
#---
spring.application.name=MyCloudApp
spring.config.activate.on-cloud-platform=kubernetes
```

::: info 注意
属性文件分隔符不能有任何前导空格，并且必须恰好有三个连字符字符。
分隔符前后的行不能是相同的注释前缀。
:::

::: tip 提示
多文档属性文件通常与激活属性（如 `spring.config.activate.on-profile`）结合使用。
有关详细信息，请参阅[下一节](/spring/spring-boot/reference/features/external-config#features.external-config.files.activation-properties)。
:::

::: warning 警告
无法使用 [`@PropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/PropertySource.html) 或 [`@TestPropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/context/TestPropertySource.html) 注解加载多文档属性文件。
:::

### 激活属性 {#features.external-config.files.activation-properties}

有时仅在满足某些条件时才激活给定的属性集是有用的。
例如，你可能有仅在特定 profile 激活时才相关的属性。

你可以使用 `spring.config.activate.*` 有条件地激活属性文档。

以下激活属性可用：

**激活属性**

| 属性 | 说明 |
| --- | --- |
| `on-profile` | 文档要激活必须匹配的 profile 表达式，或者至少一个必须匹配才能激活文档的 profile 表达式列表。 |
| `on-cloud-platform` | 文档要激活必须检测到的 [`CloudPlatform`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/cloud/CloudPlatform.html)。 |

例如，以下内容指定第二个文档仅在 Kubernetes 上运行时且仅在”prod”或”staging” profile 激活时才激活：

::: code-group
```properties [Properties]
myprop=always-set
#---
spring.config.activate.on-cloud-platform=kubernetes
spring.config.activate.on-profile=prod | staging
myotherprop=sometimes-set
```

```yaml [YAML]
myprop:
  "always-set"
---
spring:
  config:
    activate:
      on-cloud-platform: "kubernetes"
      on-profile: "prod | staging"
myotherprop: "sometimes-set"
```
:::

## 加密属性 {#features.external-config.encrypting}

Spring Boot 不提供任何内置的属性值加密支持，但是，它确实提供了修改 Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 中包含的值所需的钩子点。
[`EnvironmentPostProcessor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/EnvironmentPostProcessor.html) 接口允许你在应用程序启动之前操作 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)。
有关详细信息，请参阅[在启动之前自定义 Environment 或 ApplicationContext](/spring/spring-boot/how-to/application#howto.application.customize-the-environment-or-application-context)。

如果你需要一种安全的方式来存储凭据和密码，[Spring Cloud Vault](https://cloud.spring.io/spring-cloud-vault/) 项目提供了在 [HashiCorp Vault](https://www.vaultproject.io/) 中存储外化配置的支持。

## Working With YAML {#features.external-config.yaml}

[YAML](https://yaml.org)是JSON的一个超集，也是一种方便的定义层次配置数据的格式。只要你将[SnakeYAML ](https://github.com/snakeyaml/snakeyaml)库放到classpath下，[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)就会自动支持YAML，以作为properties的替换。

::: info NOTE
如果你使用'Starters'，添加`spring-boot-starter`依赖会自动加载SnakeYAML。
:::

### 将 YAML 映射到 Properties {#features.external-config.yaml.mapping-to-properties}

YAML 文档需要从其层次格式转换为可以与 Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 一起使用的扁平结构。
例如，考虑以下 YAML 文档：

```yaml
environments:
  dev:
    url: "https://dev.example.com"
    name: "Developer Setup"
  prod:
    url: "https://another.example.com"
    name: "My Cool App"
```

为了从 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 访问这些属性，它们会被扁平化为以下形式：

```properties
environments.dev.url=https://dev.example.com
environments.dev.name=Developer Setup
environments.prod.url=https://another.example.com
environments.prod.name=My Cool App
```

同样，YAML 列表也需要扁平化。
它们被表示为带有 `[index]` 解引用的属性键。
例如，考虑以下 YAML：

```yaml
 my:
  servers:
  - "dev.example.com"
  - "another.example.com"
```

会被转化到这些属性：

```properties
my.servers[0]=dev.example.com
my.servers[1]=another.example.com
```

::: tip 提示
使用 `[index]` 表示法的属性可以使用 Spring Boot 的 [`Binder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/bind/Binder.html) 类绑定到 Java [`List`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html) 或 [`Set`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Set.html) 对象。
有关更多详细信息，请参阅下面的[类型安全的配置属性](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties)部分。
:::

::: warning 警告
无法使用 [`@PropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/PropertySource.html) 或 [`@TestPropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/context/TestPropertySource.html) 注解加载 YAML 文件。
因此，如果你需要以这种方式加载值，则需要使用 properties 文件。
:::

### 加载YAML {#features.external-config.yaml.directly-loading}

Spring框架提供两个便利的类用于加载YAML文档，[`YamlPropertiesFactoryBean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/config/YamlPropertiesFactoryBean.html)会将YAML加载为[`Properties`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Properties.html)，[`YamlMapFactoryBean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/config/YamlMapFactoryBean.html)会将YAML加载为[`Map`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Map.html)。

如果你想将 YAML 加载为 Spring [`PropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/PropertySource.html)，也可以使用 [`YamlPropertySourceLoader`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/env/YamlPropertySourceLoader.html) 类。

## 配置随机值 {#features.external-config.random-values}

[`RandomValuePropertySource`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/env/RandomValuePropertySource.html) 用于注入随机值（例如，注入到密钥或测试用例中）。
它可以生成整数、长整数、uuid 或字符串，如下例所示：

::: code-group
```properties [Properties]
my.secret=${random.value}
my.number=${random.int}
my.bignumber=${random.long}
my.uuid=${random.uuid}
my.number-less-than-ten=${random.int(10)}
my.number-in-range=${random.int[1024,65536]}
```

```yaml [YAML]
my:
  secret: "${random.value}"
  number: "${random.int}"
  bignumber: "${random.long}"
  uuid: "${random.uuid}"
  number-less-than-ten: "${random.int(10)}"
  number-in-range: "${random.int[1024,65536]}"
```
:::

`random.int*` 语法是 `OPEN value (,max) CLOSE`，其中 `OPEN,CLOSE` 是任意字符，`value,max` 是整数。
如果提供了 `max`，则 `value` 是最小值，`max` 是最大值（不包含）。

## 配置系统环境属性 {#features.external-config.system-environment}

Spring Boot 支持为环境属性设置前缀。
如果系统环境由具有不同配置要求的多个 Spring Boot 应用程序共享，这将非常有用。
系统环境属性的前缀可以通过在运行应用程序之前调用 `setEnvironmentPrefix(...)` 方法直接在 [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 上设置。

例如，如果你将前缀设置为 `input`，则 `remote.timeout` 等属性将在系统环境中解析为 `INPUT_REMOTE_TIMEOUT`。

::: info 注意
前缀*仅*适用于系统环境属性。
上面的示例在从其他来源读取属性时仍将继续使用 `remote.timeout`。
:::

## 类型安全的配置属性 {#features.external-config.typesafe-configuration-properties}

使用 `@Value("${property}")` 注解来注入配置属性有时可能很麻烦，特别是当你使用多个属性或数据本质上是分层的时候。
Spring Boot 提供了一种替代方法来处理属性，让强类型的 bean 来管理和验证应用程序的配置。

::: tip 提示
另请参阅 [@ConfigurationProperties vs. @Value](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.vs-value-annotation) 和类型安全的配置属性]。
:::

### JavaBean 属性绑定 {#features.external-config.typesafe-configuration-properties.java-bean-binding}

可以绑定声明标准 JavaBean 属性的 bean，如下例所示：

::: code-group
```java [Java]
import java.net.InetAddress;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("my.service")
public class MyProperties {

	private boolean enabled;

	private InetAddress remoteAddress;

	private final Security security = new Security();

	public boolean isEnabled() {
		return this.enabled;
	}

	public void setEnabled(boolean enabled) {
		this.enabled = enabled;
	}

	public InetAddress getRemoteAddress() {
		return this.remoteAddress;
	}

	public void setRemoteAddress(InetAddress remoteAddress) {
		this.remoteAddress = remoteAddress;
	}

	public Security getSecurity() {
		return this.security;
	}

	public static class Security {

		private String username;

		private String password;

		private List<String> roles = new ArrayList<>(Collections.singleton("USER"));

		public String getUsername() {
			return this.username;
		}

		public void setUsername(String username) {
			this.username = username;
		}

		public String getPassword() {
			return this.password;
		}

		public void setPassword(String password) {
			this.password = password;
		}

		public List<String> getRoles() {
			return this.roles;
		}

		public void setRoles(List<String> roles) {
			this.roles = roles;
		}

	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties
import java.net.InetAddress

@ConfigurationProperties("my.service")
class MyProperties {

	var isEnabled = false

	var remoteAddress: InetAddress? = null

	val security = Security()

	class Security {

		var username: String? = null

		var password: String? = null

		var roles: List<String> = ArrayList(setOf("USER"))

	}

}
```
:::

上述 POJO 定义了以下属性：

- `my.service.enabled`，默认值为 `false`。
- `my.service.remote-address`，其类型可以从 [`String`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html) 强制转换。
- `my.service.security.username`，包含一个嵌套的 "security" 对象，其名称由属性名称决定。
  特别是，这里完全没有使用类型，也可以是 [`SecurityProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/security/autoconfigure/SecurityProperties.html)。
- `my.service.security.password`。
- `my.service.security.roles`，默认为 `USER` 的 [`String`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html) 集合。

::: tip 提示
要在属性名称中使用保留关键字，例如 `my.service.import`，请在属性字段上使用 [`@Name`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/bind/Name.html) 注解。
:::

::: info 注意
映射到 Spring Boot 中可用的 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 类的属性，通过属性文件、YAML 文件、环境变量和其他机制配置，是公共 API，但类本身的访问器（getter/setter）不应直接使用。
:::

::: info 注意
这种安排依赖于默认的空构造函数，getter 和 setter 通常是必需的，因为绑定是通过标准 Java Beans 属性描述符进行的，就像在 Spring MVC 中一样。
在以下情况下可以省略 setter：

- 预初始化的 Map 和 Collection，只要它们使用可变实现进行初始化（如前面示例中的 `roles` 字段）。
- 预初始化的嵌套 POJO（如前面示例中的 `Security` 字段）。
  如果你希望绑定器使用其默认构造函数动态创建实例，则需要一个 setter。

有些人使用 Project Lombok 自动添加 getter 和 setter。
确保 Lombok 不会为此类型生成任何特定的构造函数，因为容器会自动使用它来实例化对象。

最后，只考虑标准 Java Bean 属性，不支持对静态属性的绑定。
:::

### 构造函数绑定 {#features.external-config.typesafe-configuration-properties.constructor-binding}

前一节中的示例可以以不可变的方式重写，如下例所示：

::: code-group
```java [Java]
import java.net.InetAddress;
import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

@ConfigurationProperties("my.service")
public class MyProperties {

	private final boolean enabled;

	private final InetAddress remoteAddress;

	private final Security security;

	public MyProperties(boolean enabled, InetAddress remoteAddress, Security security) {
		this.enabled = enabled;
		this.remoteAddress = remoteAddress;
		this.security = security;
	}

	public boolean isEnabled() {
		return this.enabled;
	}

	public InetAddress getRemoteAddress() {
		return this.remoteAddress;
	}

	public Security getSecurity() {
		return this.security;
	}

	public static class Security {

		private final String username;

		private final String password;

		private final List<String> roles;

		public Security(String username, String password, @DefaultValue("USER") List<String> roles) {
			this.username = username;
			this.password = password;
			this.roles = roles;
		}

		public String getUsername() {
			return this.username;
		}

		public String getPassword() {
			return this.password;
		}

		public List<String> getRoles() {
			return this.roles;
		}

	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.boot.context.properties.bind.DefaultValue
import java.net.InetAddress

@ConfigurationProperties("my.service")
class MyProperties(val enabled: Boolean, val remoteAddress: InetAddress,
		val security: Security) {

	class Security(val username: String, val password: String,
			@param:DefaultValue("USER") val roles: List<String>)

}
```
:::

在这种设置中，单个参数化构造函数的存在意味着应该使用构造函数绑定。
这意味着绑定器将找到具有你希望绑定的参数的构造函数。
如果你的类有多个构造函数，可以使用 [`@ConstructorBinding`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/bind/ConstructorBinding.html) 注解来指定用于构造函数绑定的构造函数。

要退出类的构造函数绑定，参数化构造函数必须使用 [`@Autowired`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Autowired.html) 注解或设为 `private`。
Kotlin 开发者可以使用空的主构造函数来退出构造函数绑定。

例如：

::: code-group
```java [Java]
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("my")
public class MyProperties {

	final MyBean myBean;

	private String name;

	@Autowired
	public MyProperties(MyBean myBean) {
		this.myBean = myBean;
	}

	public String getName() {
		return this.name;
	}

	public void setName(String name) {
		this.name = name;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties("my")
class MyProperties() {

	constructor(name: String) : this() {
		this.name = name
	}

	var name: String? = null

}
```
:::

构造函数绑定可以与 record 一起使用。
除非你的 record 有多个构造函数，否则不需要使用 [`@ConstructorBinding`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/bind/ConstructorBinding.html)。

构造函数绑定类的嵌套成员（如上例中的 `Security`）也将通过其构造函数绑定。

::: info 注意
要使用构造函数绑定，必须使用 [`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) 或配置属性扫描来启用该类。
你不能将构造函数绑定用于通过常规 Spring 机制创建的 Bean（例如 [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) Bean、使用 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法创建的 Bean 或使用 [`@Import`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Import.html) 加载的 Bean）。
:::

::: info 注意
要使用构造函数绑定，类必须使用 `-parameters` 编译。
如果你使用 Spring Boot 的 Gradle 插件或使用 Maven 和 `spring-boot-starter-parent`，这将自动发生。
:::

::: info 注意
不建议将 [`Optional`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Optional.html) 与 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 一起使用，因为它主要用作返回类型。
因此，它不太适合配置属性注入。
如果你确实声明了一个 [`Optional`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Optional.html) 构造函数绑定属性且它没有值，将绑定一个空的 [`Optional`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Optional.html)。
:::

::: tip 提示
要在属性名称中使用保留关键字，例如 `my.service.import`，请在构造函数参数上使用 [`@Name`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/bind/Name.html) 注解。
:::

#### @DefaultValue 和绑定 {#features.external-config.typesafe-configuration-properties.constructor-binding.default-values}

可以使用 [`@DefaultValue`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/bind/DefaultValue.html) 在构造函数参数和 record 组件上指定默认值。
转换服务将被应用，将注解的 [`String`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html) 值强制转换为缺失属性的目标类型。

在上面的 `MyProperties` 示例中，你可以看到嵌套的 `Security` 类对 `roles` 参数使用了 `@DefaultValue("USER")`。
这意味着如果定义了 `security` 属性，但没有定义 `roles`，则将绑定默认值 `"USER"`。

例如，以下属性：

::: code-group
```properties [Properties]
my.service.enabled=true
my.service.security.username=admin
```

```yaml [YAML]
my:
  service:
    enabled: true
    security:
      username: admin
```
:::

将被绑定为 `new MyProperties(true, null, new Security("admin", null, List.of("USER")))`

如果 `security` 属性完全不存在，则 `Security` 实例将为 `null`。

例如，以下属性：

::: code-group
```properties [Properties]
my.service.enabled=true
```

```yaml [YAML]
my:
  service:
    enabled: true
```
:::

将被绑定为 `new MyProperties(true, null, null)`

::: info 注意
如果你想用完全默认的 `Security` 实例触发绑定，可以定义一个空的 `security` 属性。

对于 YAML，你可以使用以下语法：

```yaml
my:
  service:
    enabled: true
    security: {}
```

对于 `Properties` 你可以使用：

```properties
my.service.enabled=true
my.service.security=
```

将被绑定为 `new MyProperties(true, null, new Security(null, null, List.of("USER")))`
:::

如果你想总是绑定一个非空的 `Security` 实例，即使属性缺失，你可以使用空的 [`@DefaultValue`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/bind/DefaultValue.html) 注解：

::: code-group
```java [Java]
public MyProperties(boolean enabled, InetAddress remoteAddress, @DefaultValue Security security) {
	this.enabled = enabled;
	this.remoteAddress = remoteAddress;
	this.security = security;
}
```

```kotlin [Kotlin]
class MyProperties(val enabled: Boolean, val remoteAddress: InetAddress,
		@DefaultValue val security: Security) {

	class Security(val username: String?, val password: String?,
			@param:DefaultValue("USER") val roles: List<String>)

}
```
:::

::: tip 提示
使用 Kotlin 时，你需要将 `username` 和 `password` 参数声明为可空的，因为它们没有默认值。
:::

### 默认值 {#features.external-config.typesafe-configuration-properties.default-values}

配置属性中定义的默认值不会反映在 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 中。
在上面的示例中，绑定到 `my.service` 的 `MyProperties` 的 `enabled` 属性默认为 `false`。

但是，如果用户没有设置该属性，`my.service.enabled` 在 `Environment` 中不会以 `false` 值可用。
具体来说，这会阻止你在配置属性中使用 `@Value("${my.service.enabled}")` 或 `my.service.enabled` 作为占位符而不显式提供默认值。
如果你需要查询 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 中的该属性，例如在 [`Condition`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Condition.html) 实现中，也需要提供默认值。

### 启用 @ConfigurationProperties 注解的类型 {#features.external-config.typesafe-configuration-properties.enabling-annotated-types}

Spring Boot 提供了绑定 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 类型并将其注册为 Bean 的基础设施。
你可以逐个类启用配置属性，也可以启用与组件扫描类似的配置属性扫描。

有时，使用 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 注解的类可能不适合扫描，例如，如果你正在开发自己的自动配置或想有条件地启用它们。
在这些情况下，使用 [`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) 注解指定要处理的类型列表。
这可以在任何 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类上完成，如下例所示：

::: code-group
```java [Java]
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(SomeProperties.class)
public class MyConfiguration {

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.EnableConfigurationProperties
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(SomeProperties::class)
class MyConfiguration
```
:::

::: code-group
```java [Java]
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("some.properties")
public class SomeProperties {

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties("some.properties")
class SomeProperties
```
:::

要使用配置属性扫描，请将 [`@ConfigurationPropertiesScan`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationPropertiesScan.html) 注解添加到你的应用程序。
通常，它被添加到使用 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) 注解的主应用程序类上，但也可以添加到任何 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类上。
默认情况下，扫描将从声明注解的类的包开始。
如果你想定义要扫描的特定包，可以如下例所示：

::: code-group
```java [Java]
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan({ "com.example.app", "com.example.another" })
public class MyApplication {

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.context.properties.ConfigurationPropertiesScan

@SpringBootApplication
@ConfigurationPropertiesScan("com.example.app", "com.example.another")
class MyApplication
```
:::

::: info 注意
当使用配置属性扫描或通过 [`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) 注册 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) Bean 时，Bean 有一个约定名称：`<prefix>-<fqn>`，其中 `<prefix>` 是 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 注解中指定的环境键前缀，`<fqn>` 是 Bean 的完全限定名。
如果注解没有提供任何前缀，则只使用 Bean 的完全限定名。

假设它在 `com.example.app` 包中，上面 `SomeProperties` 示例的 Bean 名称是 `some.properties-com.example.app.SomeProperties`。
:::

我们建议 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 只处理环境，特别是不要从上下文中注入其他 Bean。
对于边界情况，可以使用 setter 注入或框架提供的任何 `*Aware` 接口（例如，如果你需要访问 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)，可以使用 [`EnvironmentAware`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/EnvironmentAware.html)）。
如果你仍然想使用构造函数注入其他 Bean，配置属性 Bean 必须使用 [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) 注解并使用基于 JavaBean 的属性绑定。

### 使用 @ConfigurationProperties 注解的类型 {#features.external-config.typesafe-configuration-properties.using-annotated-types}

这种配置风格与 [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 外部 YAML 配置配合得特别好，如下例所示：

```yaml
my:
  service:
    remote-address: 192.168.1.1
    security:
      username: "admin"
      roles:
      - "USER"
      - "ADMIN"
```

要使用 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) Bean，你可以像注入任何其他 Bean 一样注入它们，如下例所示：

::: code-group
```java [Java]
import org.springframework.stereotype.Service;

@Service
public class MyService {

	private final MyProperties properties;

	public MyService(MyProperties properties) {
		this.properties = properties;
	}

	public void openConnection() {
		Server server = new Server(this.properties.getRemoteAddress());
		server.start();
		// ...
	}

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.stereotype.Service

@Service
class MyService(val properties: MyProperties) {

	fun openConnection() {
		val server = Server(properties.remoteAddress)
		server.start()
		// ...
	}

	// ...

}
```
:::

::: tip 提示
使用 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 还可以让你生成元数据文件，IDE 可以使用这些文件为你自己的键提供自动完成。
详情请参阅[附录](/spring/spring-boot/specification/configuration-metadata/)。
:::

### 第三方配置 {#features.external-config.typesafe-configuration-properties.third-party-configuration}

[`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html)不仅可以注解在类上，也可以注解在public [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)方法上，当你需要为不受控的第三方组件绑定属性时，该方法将非常有用。

为了从[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)属性中配置一个bean，你需要使用[`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html)注解该bean：

::: code-group
```java [Java]
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class ThirdPartyConfiguration {

	@Bean
	@ConfigurationProperties("another")
	public AnotherComponent anotherComponent() {
		return new AnotherComponent();
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class ThirdPartyConfiguration {

	@Bean
	@ConfigurationProperties("another")
	fun anotherComponent(): AnotherComponent = AnotherComponent()

}
```
:::

任何使用 `another` 前缀定义的 JavaBean 属性都会以类似于前面 `SomeProperties` 示例的方式映射到该 `AnotherComponent` Bean。

### Relaxed绑定 {#features.external-config.typesafe-configuration-properties.relaxed-binding}

Spring Boot将[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)属性绑定到[`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans时会使用一些宽松的规则，所以[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)属性名和bean属性名不需要精确匹配。常见的示例中有用的包括虚线分割（比如，`context-path`绑定到`contextPath`），将environment属性转为大写字母（比如，`PORT`绑定`port`）。

例如，考虑以下 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 类：

::: code-group
```java [Java]
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("my.main-project.person")
public class MyPersonProperties {

	private String firstName;

	public String getFirstName() {
		return this.firstName;
	}

	public void setFirstName(String firstName) {
		this.firstName = firstName;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties("my.main-project.person")
class MyPersonProperties {

	var firstName: String? = null

}
```
:::

下面的属性名都能使用：

**relaxed binding**

| 属性 | 说明 |
| --- | --- |
| `my.main-project.person.first-name` | 短横线命名法，推荐在 `.properties` 和 YAML 文件中使用。 |
| `my.main-project.person.firstName` | 标准驼峰命名语法。 |
| `my.main-project.person.first_name` | 下划线命名法，是在 `.properties` 和 YAML 文件中使用的另一种格式。 |
| `MY_MAINPROJECT_PERSON_FIRSTNAME` | 大写格式，推荐在使用系统环境变量时使用。 |

::: info 注意
注解的 `prefix` 值*必须*使用短横线命名法（小写并用 `-` 分隔，如 `my.main-project.person`）。
:::

**relaxed binding rules per property source**

| 属性源 | 简单类型 | 列表类型 |
| --- | --- | --- |
| Properties 文件 | 驼峰命名法、短横线命名法或下划线命名法 | 使用 `[ ]` 的标准列表语法或逗号分隔的值 |
| YAML 文件 | 驼峰命名法、短横线命名法或下划线命名法 | 标准 YAML 列表语法或逗号分隔的值 |
| 环境变量 | 使用下划线作为分隔符的大写格式（参见[从环境变量绑定](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.relaxed-binding.environment-variables)）。 | 被下划线包围的数值（参见[从环境变量绑定](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.relaxed-binding.environment-variables)） |
| 系统属性 | 驼峰命名法、短横线命名法或下划线命名法 | 使用 `[ ]` 的标准列表语法或逗号分隔的值 |

::: tip 提示
我们建议，在可能的情况下，属性以小写短横线格式存储，如 `my.person.first-name=Rod`。
:::

#### 绑定 Map {#features.external-config.typesafe-configuration-properties.relaxed-binding.maps}

绑定到 [`Map`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Map.html) 属性时，你可能需要使用特殊的方括号表示法，以便保留原始的 `key` 值。
如果键没有被 `[]` 包围，任何非字母数字、`-` 或 `.` 的字符都会被移除。

例如，考虑将以下属性绑定到 `Map<String,String>`：

::: code-group
```properties [Properties]
my.map[/key1]=value1
my.map[/key2]=value2
my.map./key3=value3
```

```yaml [YAML]
my:
  map:
    "[/key1]": "value1"
    "[/key2]": "value2"
    "/key3": "value3"
```
:::

::: info 注意
对于 YAML 文件，方括号需要用引号包围，以便正确解析键。
:::

上述属性将绑定到一个以 `/key1`、`/key2` 和 `key3` 为键的 [`Map`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Map.html)。
斜杠从 `key3` 中被移除了，因为它没有被方括号包围。

绑定到标量值时，包含 `.` 的键不需要被 `[]` 包围。
标量值包括枚举和 `java.lang` 包中除 [`Object`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Object.html) 之外的所有类型。
将 `a.b=c` 绑定到 `Map<String, String>` 将保留键中的 `.`，并返回包含条目 `{"a.b"="c"}` 的 Map。
对于任何其他类型，如果你的 `key` 包含 `.`，你需要使用方括号表示法。
例如，将 `a.b=c` 绑定到 `Map<String, Object>` 将返回包含条目 `{"a"={"b"="c"}}` 的 Map，而 `[a.b]=c` 将返回包含条目 `{"a.b"="c"}` 的 Map。

#### 从环境变量绑定 {#features.external-config.typesafe-configuration-properties.relaxed-binding.environment-variables}

大多数操作系统对可用于环境变量的名称施加了严格的规则。
例如，Linux shell 变量只能包含字母（`a` 到 `z` 或 `A` 到 `Z`）、数字（`0` 到 `9`）或下划线字符（`_`）。
按照惯例，Unix shell 变量的名称也是大写的。

Spring Boot 的宽松绑定规则尽可能设计为与这些命名限制兼容。

要将规范形式的属性名转换为环境变量名，你可以遵循以下规则：

- 将点（`.`）替换为下划线（`_`）。
- 移除任何短横线（`-`）。
- 转换为大写。

例如，配置属性 `spring.main.log-startup-info` 将是名为 `SPRING_MAIN_LOGSTARTUPINFO` 的环境变量。

绑定到对象列表时也可以使用环境变量。
要绑定到 [`List`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html)，变量名中的元素编号应该用下划线包围。

例如，配置属性 `my.service[0].other` 将使用名为 `MY_SERVICE_0_OTHER` 的环境变量。

从环境变量绑定的支持适用于 `systemEnvironment` 属性源以及任何名称以 `-systemEnvironment` 结尾的其他属性源。

#### 从环境变量绑定 Map {#features.external-config.typesafe-configuration-properties.relaxed-binding.maps-from-environment-variables}

当 Spring Boot 将环境变量绑定到属性类时，它会在绑定前将环境变量名转换为小写。
大多数时候这个细节并不重要，除非绑定到 [`Map`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Map.html) 属性时。

[`Map`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Map.html) 中的键总是小写的，如下例所示：

::: code-group
```java [Java]
import java.util.HashMap;
import java.util.Map;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("my.props")
public class MyMapsProperties {

	private final Map<String, String> values = new HashMap<>();

	public Map<String, String> getValues() {
		return this.values;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties("my.props")
class MyMapsProperties {

	val values: Map<String, String> = HashMap()

}
```
:::

当设置 `MY_PROPS_VALUES_KEY=value` 时，`values` [`Map`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Map.html) 包含 `{"key"="value"}` 条目。

只有环境变量的**名称**被转换为小写，值不会。
当设置 `MY_PROPS_VALUES_KEY=VALUE` 时，`values` [`Map`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Map.html) 包含 `{"key"="VALUE"}` 条目。

#### 缓存 {#features.external-config.typesafe-configuration-properties.relaxed-binding.caching}

宽松绑定使用缓存来提高性能。默认情况下，此缓存仅应用于不可变属性源。
要自定义此行为，例如为可变属性源启用缓存，请使用 [`ConfigurationPropertyCaching`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/source/ConfigurationPropertyCaching.html)。

### 合并复杂类型 {#features.external-config.typesafe-configuration-properties.merging-complex-types}

当列表在多个位置配置时，覆盖通过替换整个列表来工作。

例如，假设一个 `MyPojo` 对象具有默认为 `null` 的 `name` 和 `description` 属性。
以下示例从 `MyProperties` 公开一个 `MyPojo` 对象列表：

::: code-group
```java [Java]
import java.util.ArrayList;
import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("my")
public class MyProperties {

	private final List<MyPojo> list = new ArrayList<>();

	public List<MyPojo> getList() {
		return this.list;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties("my")
class MyProperties {

	val list: List<MyPojo> = ArrayList()

}
```
:::

考虑如下配置：

::: code-group
```properties [Properties]
my.list[0].name=my name
my.list[0].description=my description
#---
spring.config.activate.on-profile=dev
my.list[0].name=my another name
```

```yaml [YAML]
my:
  list:
  - name: "my name"
    description: "my description"
---
spring:
  config:
    activate:
      on-profile: "dev"
my:
  list:
  - name: "my another name"
```
:::

如果 `dev` profile 未激活，`MyProperties.list` 包含一个 `MyPojo` 条目，如前所述。
然而，如果启用了 `dev` profile，`list` *仍然*只包含一个条目（名称为 `my another name`，描述为 `null`）。
此配置*不会*向列表添加第二个 `MyPojo` 实例，也不会合并这些项。

当在多个 profile 中指定 [`List`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/List.html) 时，使用优先级最高的（且仅使用那一个）。
考虑以下示例：

::: code-group
```properties [Properties]
my.list[0].name=my name
my.list[0].description=my description
my.list[1].name=another name
my.list[1].description=another description
#---
spring.config.activate.on-profile=dev
my.list[0].name=my another name
```

```yaml [YAML]
my:
  list:
  - name: "my name"
    description: "my description"
  - name: "another name"
    description: "another description"
---
spring:
  config:
    activate:
      on-profile: "dev"
my:
  list:
  - name: "my another name"
```
:::

在上面的示例中，如果 `dev` profile 激活，`MyProperties.list` 包含*一个* `MyPojo` 条目（名称为 `my another name`，描述为 `null`）。
对于 YAML，逗号分隔的列表和 YAML 列表都可用于完全覆盖列表的内容。

对于 [`Map`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Map.html) 属性，你可以使用来自多个源的属性值进行绑定。
但是，对于多个源中的相同属性，使用优先级最高的。
以下示例从 `MyProperties` 公开一个 `Map<String, MyPojo>`：

::: code-group
```java [Java]
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("my")
public class MyProperties {

	private final Map<String, MyPojo> map = new LinkedHashMap<>();

	public Map<String, MyPojo> getMap() {
		return this.map;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties("my")
class MyProperties {

	val map: Map<String, MyPojo> = LinkedHashMap()

}
```
:::

考虑如下配置：

::: code-group
```properties [Properties]
my.map.key1.name=my name 1
my.map.key1.description=my description 1
#---
spring.config.activate.on-profile=dev
my.map.key1.name=dev name 1
my.map.key2.name=dev name 2
my.map.key2.description=dev description 2
```

```yaml [YAML]
my:
  map:
    key1:
      name: "my name 1"
      description: "my description 1"
---
spring:
  config:
    activate:
      on-profile: "dev"
my:
  map:
    key1:
      name: "dev name 1"
    key2:
      name: "dev name 2"
      description: "dev description 2"
```
:::

如果 `dev` profile 未激活，`MyProperties.map` 包含一个键为 `key1` 的条目（名称为 `my name 1`，描述为 `my description 1`）。
然而，如果启用了 `dev` profile，`map` 包含两个条目，键分别为 `key1`（名称为 `dev name 1`，描述为 `my description 1`）和 `key2`（名称为 `dev name 2`，描述为 `dev description 2`）。

::: info 注意
前面的合并规则适用于来自所有属性源的属性，而不仅仅是文件。
:::

### 属性转换 {#features.external-config.typesafe-configuration-properties.conversion}

当 Spring Boot 绑定到 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) Bean 时，会尝试将外部应用程序属性强制转换为正确的类型。
如果你需要自定义类型转换，可以提供 [`ConversionService`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/convert/ConversionService.html) Bean（名为 `conversionService` 的 Bean）或自定义属性编辑器（通过 [`CustomEditorConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/config/CustomEditorConfigurer.html) Bean）或自定义转换器（使用 [`@ConfigurationPropertiesBinding`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationPropertiesBinding.html) 注解的 Bean 定义）。

::: info 注意
用于属性转换的 Bean 在应用程序生命周期中很早就被请求，因此请确保限制 [`ConversionService`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/convert/ConversionService.html) 使用的依赖项。
通常，你需要的任何依赖项在创建时可能尚未完全初始化。
:::

::: tip 提示
如果你的自定义 [`ConversionService`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/convert/ConversionService.html) 不需要用于配置键强制转换，而只依赖于使用 [`@ConfigurationPropertiesBinding`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationPropertiesBinding.html) 限定的自定义转换器，你可能需要重命名它。
当使用 `@ConfigurationPropertiesBinding` 限定 `@Bean` 方法时，该方法应该是 `static` 的，以避免”bean is not eligible for getting processed by all BeanPostProcessors”警告。
:::

#### 转换 Duration {#features.external-config.typesafe-configuration-properties.conversion.durations}

Spring Boot 对表达持续时间有专门的支持。
如果你公开一个 [`Duration`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/time/Duration.html) 属性，应用程序属性中可以使用以下格式：

- 常规的 `long` 表示（除非指定了 [`@DurationUnit`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/convert/DurationUnit.html)，否则使用毫秒作为默认单位）
- [`Duration`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/time/Duration.html) [使用的](<https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/time/Duration.html#parse(java.lang.CharSequence)>)标准 ISO-8601 格式
- 更可读的格式，其中值和单位耦合在一起（`10s` 表示 10 秒）

考虑以下示例：

::: code-group
```java [Java]
import java.time.Duration;
import java.time.temporal.ChronoUnit;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.convert.DurationUnit;

@ConfigurationProperties("my")
public class MyProperties {

	@DurationUnit(ChronoUnit.SECONDS)
	private Duration sessionTimeout = Duration.ofSeconds(30);

	private Duration readTimeout = Duration.ofMillis(1000);

	public Duration getSessionTimeout() {
		return this.sessionTimeout;
	}

	public void setSessionTimeout(Duration sessionTimeout) {
		this.sessionTimeout = sessionTimeout;
	}

	public Duration getReadTimeout() {
		return this.readTimeout;
	}

	public void setReadTimeout(Duration readTimeout) {
		this.readTimeout = readTimeout;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.boot.convert.DurationUnit
import java.time.Duration
import java.time.temporal.ChronoUnit

@ConfigurationProperties("my")
class MyProperties {

	@DurationUnit(ChronoUnit.SECONDS)
	var sessionTimeout = Duration.ofSeconds(30)

	var readTimeout = Duration.ofMillis(1000)

}
```
:::

要指定 30 秒的会话超时，`30`、`PT30S` 和 `30s` 都是等效的。
500ms 的读取超时可以用以下任何形式指定：`500`、`PT0.5S` 和 `500ms`。

你还可以使用任何支持的单位。
这些是：

- `ns` 表示纳秒
- `us` 表示微秒
- `ms` 表示毫秒
- `s` 表示秒
- `m` 表示分钟
- `h` 表示小时
- `d` 表示天

默认单位是毫秒，可以使用 [`@DurationUnit`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/convert/DurationUnit.html) 覆盖，如上面的示例所示。

如果你更喜欢使用构造函数绑定，可以公开相同的属性，如下例所示：

::: code-group
```java [Java]
import java.time.Duration;
import java.time.temporal.ChronoUnit;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.boot.convert.DurationUnit;

@ConfigurationProperties("my")
public class MyProperties {

	private final Duration sessionTimeout;

	private final Duration readTimeout;

	public MyProperties(@DurationUnit(ChronoUnit.SECONDS) @DefaultValue("30s") Duration sessionTimeout,
			@DefaultValue("1000ms") Duration readTimeout) {
		this.sessionTimeout = sessionTimeout;
		this.readTimeout = readTimeout;
	}

	public Duration getSessionTimeout() {
		return this.sessionTimeout;
	}

	public Duration getReadTimeout() {
		return this.readTimeout;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.boot.context.properties.bind.DefaultValue
import org.springframework.boot.convert.DurationUnit
import java.time.Duration
import java.time.temporal.ChronoUnit

@ConfigurationProperties("my")
class MyProperties(@param:DurationUnit(ChronoUnit.SECONDS) @param:DefaultValue("30s") val sessionTimeout: Duration,
		@param:DefaultValue("1000ms") val readTimeout: Duration)
```
:::

::: tip 提示
如果你要升级 [`Long`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Long.html) 属性，如果不是毫秒，请确保定义单位（使用 [`@DurationUnit`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/convert/DurationUnit.html)）。
这样做可以提供透明的升级路径，同时支持更丰富的格式。
:::

#### 转换 Period {#features.external-config.typesafe-configuration-properties.conversion.periods}

除了持续时间之外，Spring Boot 还可以处理 [`Period`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/time/Period.html) 类型。
以下格式可以在应用程序属性中使用：

- 常规的 `int` 表示（除非指定了 [`@PeriodUnit`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/convert/PeriodUnit.html)，否则使用天作为默认单位）
- [`Period`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/time/Period.html) [使用的](<https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/time/Period.html#parse(java.lang.CharSequence)>)标准 ISO-8601 格式
- 更简单的格式，其中值和单位对耦合在一起（`1y3d` 表示 1 年 3 天）

简单格式支持以下单位：

- `y` 表示年
- `m` 表示月
- `w` 表示周
- `d` 表示天

::: info 注意
[`Period`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/time/Period.html) 类型实际上从不存储周数，它是”7 天”的快捷方式。
:::

#### 转换 Data Size {#features.external-config.typesafe-configuration-properties.conversion.data-sizes}

Spring Framework 有一个 [`DataSize`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/util/unit/DataSize.html) 值类型，用于表示以字节为单位的大小。
如果你公开一个 [`DataSize`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/util/unit/DataSize.html) 属性，应用程序属性中可以使用以下格式：

- 常规的 `long` 表示（除非指定了 [`@DataSizeUnit`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/convert/DataSizeUnit.html)，否则使用字节作为默认单位）
- 更可读的格式，其中值和单位耦合在一起（`10MB` 表示 10 兆字节）

考虑以下示例：

::: code-group
```java [Java]
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.convert.DataSizeUnit;
import org.springframework.util.unit.DataSize;
import org.springframework.util.unit.DataUnit;

@ConfigurationProperties("my")
public class MyProperties {

	@DataSizeUnit(DataUnit.MEGABYTES)
	private DataSize bufferSize = DataSize.ofMegabytes(2);

	private DataSize sizeThreshold = DataSize.ofBytes(512);

	public DataSize getBufferSize() {
		return this.bufferSize;
	}

	public void setBufferSize(DataSize bufferSize) {
		this.bufferSize = bufferSize;
	}

	public DataSize getSizeThreshold() {
		return this.sizeThreshold;
	}

	public void setSizeThreshold(DataSize sizeThreshold) {
		this.sizeThreshold = sizeThreshold;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.boot.convert.DataSizeUnit
import org.springframework.util.unit.DataSize
import org.springframework.util.unit.DataUnit

@ConfigurationProperties("my")
class MyProperties {

	@DataSizeUnit(DataUnit.MEGABYTES)
	var bufferSize = DataSize.ofMegabytes(2)

	var sizeThreshold = DataSize.ofBytes(512)

}
```
:::

要指定 10 兆字节的缓冲区大小，`10` 和 `10MB` 是等效的。
256 字节的大小阈值可以指定为 `256` 或 `256B`。

你还可以使用任何支持的单位。
这些是：

- `B` 表示字节
- `KB` 表示千字节
- `MB` 表示兆字节
- `GB` 表示吉字节
- `TB` 表示太字节

默认单位是字节，可以使用 [`@DataSizeUnit`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/convert/DataSizeUnit.html) 覆盖，如上面的示例所示。

如果你更喜欢使用构造函数绑定，可以公开相同的属性，如下例所示：

::: code-group
```java [Java]
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.boot.convert.DataSizeUnit;
import org.springframework.util.unit.DataSize;
import org.springframework.util.unit.DataUnit;

@ConfigurationProperties("my")
public class MyProperties {

	private final DataSize bufferSize;

	private final DataSize sizeThreshold;

	public MyProperties(@DataSizeUnit(DataUnit.MEGABYTES) @DefaultValue("2MB") DataSize bufferSize,
			@DefaultValue("512B") DataSize sizeThreshold) {
		this.bufferSize = bufferSize;
		this.sizeThreshold = sizeThreshold;
	}

	public DataSize getBufferSize() {
		return this.bufferSize;
	}

	public DataSize getSizeThreshold() {
		return this.sizeThreshold;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.boot.context.properties.bind.DefaultValue
import org.springframework.boot.convert.DataSizeUnit
import org.springframework.util.unit.DataSize
import org.springframework.util.unit.DataUnit

@ConfigurationProperties("my")
class MyProperties(@param:DataSizeUnit(DataUnit.MEGABYTES) @param:DefaultValue("2MB") val bufferSize: DataSize,
		@param:DefaultValue("512B") val sizeThreshold: DataSize)
```
:::

::: tip 提示
如果你要升级 [`Long`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Long.html) 属性，如果不是字节，请确保定义单位（使用 [`@DataSizeUnit`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/convert/DataSizeUnit.html)）。
这样做可以提供透明的升级路径，同时支持更丰富的格式。
:::

#### 转换 Base64 数据 {#features.external-config.typesafe-configuration-properties.conversion.base64}

Spring Boot 支持解析已进行 Base64 编码的二进制数据。
如果你公开一个 `Resource` 属性，可以提供带有 `base64:` 前缀的 base64 编码文本作为值，如下例所示：

::: code-group
```properties [Properties]
my.property=base64:SGVsbG8gV29ybGQ=
```

```yaml [YAML]
my:
  property: base64:SGVsbG8gV29ybGQ=
```
:::

::: info 注意
`Resource` 属性也可用于提供资源的路径，使其更加通用。
:::

### @ConfigurationProperties 校验 {#features.external-config.typesafe-configuration-properties.validation}

每当 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 类使用 Spring 的 [`@Validated`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/validation/annotation/Validated.html) 注解时，Spring Boot 会尝试验证它们。
你可以直接在配置类上使用 JSR-303 `jakarta.validation` 约束注解。
要这样做，请确保 classpath 上有一个兼容的 JSR-303 实现，然后向字段添加约束注解，如下例所示：

::: code-group
```java [Java]
import java.net.InetAddress;

import jakarta.validation.constraints.NotNull;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@ConfigurationProperties("my.service")
@Validated
public class MyProperties {

	@NotNull
	private InetAddress remoteAddress;

	public InetAddress getRemoteAddress() {
		return this.remoteAddress;
	}

	public void setRemoteAddress(InetAddress remoteAddress) {
		this.remoteAddress = remoteAddress;
	}

}
```

```kotlin [Kotlin]
import jakarta.validation.constraints.NotNull
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.validation.annotation.Validated
import java.net.InetAddress

@ConfigurationProperties("my.service")
@Validated
class MyProperties {

	var remoteAddress: @NotNull InetAddress? = null

}
```
:::

::: tip 提示
你也可以通过在创建配置属性的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法上添加 [`@Validated`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/validation/annotation/Validated.html) 注解来触发验证。
:::

要将验证级联到嵌套属性，相关字段必须使用 [`@Valid`](https://jakarta.ee/specifications/bean-validation/3.1/apidocs/jakarta/validation/Valid.html) 注解。
以下示例基于前面的 `MyProperties` 示例：

::: code-group
```java [Java]
import java.net.InetAddress;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@ConfigurationProperties("my.service")
@Validated
public class MyProperties {

	@NotNull
	private InetAddress remoteAddress;

	@Valid
	private final Security security = new Security();

	public InetAddress getRemoteAddress() {
		return this.remoteAddress;
	}

	public void setRemoteAddress(InetAddress remoteAddress) {
		this.remoteAddress = remoteAddress;
	}

	public Security getSecurity() {
		return this.security;
	}

	public static class Security {

		@NotEmpty
		private String username;

		public String getUsername() {
			return this.username;
		}

		public void setUsername(String username) {
			this.username = username;
		}

	}

}
```

```kotlin [Kotlin]
import jakarta.validation.Valid
import jakarta.validation.constraints.NotEmpty
import jakarta.validation.constraints.NotNull
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.validation.annotation.Validated
import java.net.InetAddress

@ConfigurationProperties("my.service")
@Validated
class MyProperties {

	var remoteAddress: @NotNull InetAddress? = null

	@Valid
	val security = Security()

	class Security {

		@NotEmpty
		var username: String? = null

	}

}
```
:::

你也可以通过创建一个叫做`configurationPropertiesValidator`的bean来添加自定义的Spring [`Validator`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/validation/Validator.html)。[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)方法需要声明为`static`，因为配置属性校验器在应用程序生命周期中创建的比较早，将[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)方法声明为`static`允许该bean在创建时不需要实例化[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)类，从而避免了早期实例化（early instantiation）的所有问题。相关的示例可以看这里。

::: tip 提示
`spring-boot-actuator` 模块包含一个端点，用于公开所有 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) Bean。
将你的 Web 浏览器指向 `/actuator/configprops` 或使用等效的 JMX 端点。
有关详细信息，请参阅[生产就绪功能](/spring/spring-boot/reference/actuator/endpoints)部分。
:::

### @ConfigurationProperties vs. @Value {#features.external-config.typesafe-configuration-properties.vs-value-annotation}

[`@Value`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Value.html)是Spring容器的一个核心特性，它没有提供跟type-safe Configuration Properties相同的特性。下面的表格总结了[`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html)和[`@Value`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Value.html)支持的特性：

| 特性 | `@ConfigurationProperties` | `@Value` |
| --- | --- | --- |
| [宽松绑定](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.relaxed-binding) | 是 | 有限（见[下面的注释](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.vs-value-annotation.note)） |
| [元数据支持](/spring/spring-boot/specification/configuration-metadata/) | 是 | 否 |
| `SpEL` 求值 | 否 | 是 |

<a id="features.external-config.typesafe-configuration-properties.vs-value-annotation.note"></a>

::: info 注意
如果你确实想使用 [`@Value`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Value.html)，我们建议你使用规范形式（仅使用小写字母的 kebab-case）引用属性名。
这将允许 Spring Boot 使用与[宽松绑定](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.relaxed-binding) [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 相同的逻辑。

例如，`@Value("${demo.item-price}")` 将从 `application.properties` 文件中获取 `demo.item-price` 和 `demo.itemPrice` 形式，以及从系统环境中获取 `DEMO_ITEMPRICE`。
如果你使用 `@Value("${demo.itemPrice}")`，它将从 `application.properties` 文件中获取 `demo.itemPrice` 形式，以及从系统环境中获取 `DEMO_ITEMPRICE`，但不会考虑 `demo.item-price`。
:::

如果你为自己的组件定义了一组配置键，我们建议你将它们分组到一个使用 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 注解的 POJO 中。
这样做将为你提供一个结构化的、类型安全的对象，你可以将其注入到自己的 Bean 中。

[应用程序属性文件](/spring/spring-boot/reference/features/external-config#features.external-config.files)中的 `SpEL` 表达式在解析这些文件并填充环境时不会被处理。
但是，可以在 [`@Value`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Value.html) 中编写 `SpEL` 表达式。
如果来自应用程序属性文件的属性值是 `SpEL` 表达式，它将在通过 [`@Value`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Value.html) 使用时进行求值。
