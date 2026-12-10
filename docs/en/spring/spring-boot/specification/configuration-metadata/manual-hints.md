# 提供手动提示 {#appendix.configuration-metadata.manual-hints}

为了改善用户体验并进一步帮助用户配置给定属性，你可以提供额外的元数据：

- 描述属性的潜在值列表。
- 关联提供者，将定义良好的语义附加到属性，以便工具可以根据项目的上下文发现潜在值列表。

## 值提示 {#appendix.configuration-metadata.manual-hints.value-hint}

每个提示的 `name` 属性引用属性的 `name`。
在[之前展示的初始示例](/spring/spring-boot/specification/configuration-metadata/format)中，我们为 `spring.jpa.hibernate.ddl-auto` 属性提供了五个值：`none`、`validate`、`update`、`create` 和 `create-drop`。
每个值也可以有描述。

如果你的属性是 [`Map`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Map.html) 类型，你可以为键和值提供提示（但不能为 map 本身提供）。
特殊的 `.keys` 和 `.values` 后缀必须分别引用键和值。

假设 `my.contexts` 将魔术 [`String`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html) 值映射到整数，如以下示例所示：

::: code-group
```java [Java]
import java.util.Map;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("my")
public class MyProperties {

	private Map<String, Integer> contexts;

	public Map<String, Integer> getContexts() {
		return this.contexts;
	}

	public void setContexts(Map<String, Integer> contexts) {
		this.contexts = contexts;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties("my")
class MyProperties(val contexts: Map<String, Int>)
```
:::

魔术值（在此示例中）是 `sample1` 和 `sample2`。
为了为键提供附加的内容帮助，你可以将以下 JSON 添加到[模块的手动元数据](/spring/spring-boot/specification/configuration-metadata/annotation-processor#appendix.configuration-metadata.annotation-processor.adding-additional-metadata)：

```json
{"hints": [
	{
		"name": "my.contexts.keys",
		"values": [
			{
				"value": "sample1"
			},
			{
				"value": "sample2"
			}
		]
	}
]}
```

::: info 注意
提示也可以添加到[外部类型](/spring/spring-boot/specification/configuration-metadata/annotation-processor#appendix.configuration-metadata.annotation-processor.automatic-metadata-generation.source)，并且在使用该类型时会被应用。
:::

::: tip 提示
我们建议你对这两个值使用 [`Enum`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Enum.html)。
如果你的 IDE 支持，这是迄今为止最有效的自动补全方法。
:::

## 值提供者 {#appendix.configuration-metadata.manual-hints.value-providers}

提供者是将语义附加到属性的强大方式。
在本节中，我们定义了你可以用于自己提示的官方提供者。
但是，你喜欢的 IDE 可能实现了其中一些或全部都没有实现。
此外，它最终可能提供自己的提供者。

::: info 注意
由于这是一个新功能，IDE 供应商必须跟上它的工作方式。
采用时间自然会有所不同。
:::

下表总结了支持的提供者列表：

| 名称 | 描述 |
| --- | --- |
| `any` | 允许提供任何附加值。 |
| `class-reference` | 自动补全项目中可用的类。通常受由 `target` 参数指定的基类约束。 |
| `handle-as` | 将属性处理为由必需的 `target` 参数定义的类型定义的。 |
| `logger-name` | 自动补全有效的日志记录器名称和[日志记录器组](/spring/spring-boot/reference/features/logging#features.logging.log-groups)。通常，当前项目中可用的包和类名也可以自动补全，以及定义的组。 |
| `spring-bean-reference` | 自动补全当前项目中可用的 bean 名称。通常受由 `target` 参数指定的基类约束。 |
| `spring-profile-name` | 自动补全项目中可用的 Spring profile 名称。 |

::: tip 提示
对于给定属性只能有一个提供者处于活动状态，但如果它们都可以*以某种方式*管理该属性，你可以指定多个提供者。
确保将最强大的提供者放在前面，因为 IDE 必须使用它可以处理的 JSON 部分中的第一个。
如果给定属性不支持任何提供者，也不会提供特殊的内容帮助。
:::

### Any {#appendix.configuration-metadata.manual-hints.value-providers.any}

特殊的 **any** 提供者值允许提供任何附加值。
如果支持，应应用基于属性类型的常规值验证。

如果你有一个值列表并且任何额外的值仍应被视为有效，则通常使用此提供者。

以下示例为 `system.state` 提供 `on` 和 `off` 作为自动补全值：

```json
{"hints": [
	{
		"name": "system.state",
		"values": [
			{
				"value": "on"
			},
			{
				"value": "off"
			}
		],
		"providers": [
			{
				"name": "any"
			}
		]
	}
]}
```

请注意，在前面的示例中，任何其他值也是允许的。

### Class Reference {#appendix.configuration-metadata.manual-hints.value-providers.class-reference}

**class-reference** 提供者自动补全项目中可用的类。
此提供者支持以下参数：

| 参数 | 类型 | 默认值 | 描述 |
| --- | --- | --- | --- |
| `target` | [`String`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html) (`Class`) | *无* | 应可分配给所选值的类的完全限定名。通常用于过滤掉非候选类。请注意，此信息可以由类型本身通过暴露具有适当上界的类来提供。 |
| `concrete` | `boolean` | true | 指定是否只将具体类视为有效候选。 |

以下元数据片段对应于标准的 `server.servlet.jsp.class-name` 属性，该属性定义要使用的类名必须是 [`HttpServlet`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/http/HttpServlet.html)：

```json
{"hints": [
	{
		"name": "server.servlet.jsp.class-name",
		"providers": [
			{
				"name": "class-reference",
				"parameters": {
					"target": "jakarta.servlet.http.HttpServlet"
				}
			}
		]
	}
]}
```

### Handle As {#appendix.configuration-metadata.manual-hints.value-providers.handle-as}

**handle-as** 提供者允许你将属性的类型替换为更高级别的类型。
这通常发生在属性具有 [`String`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html) 类型时，因为你不希望配置类依赖于可能不在类路径上的类。
此提供者支持以下参数：

| 参数 | 类型 | 默认值 | 描述 |
| --- | --- | --- | --- |
| **`target`** | [`String`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html) (`Class`) | *无* | 为属性考虑的类型的完全限定名。此参数是必需的。 |

可以使用以下类型：

- 任何 [`Enum`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Enum.html)：列出属性的可能值。（我们建议用 [`Enum`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Enum.html) 类型定义属性，因为 IDE 自动补全值不需要进一步提示）
- [`Charset`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/nio/charset/Charset.html)：支持字符集/编码值的自动补全（例如 `UTF-8`）
- [`Locale`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Locale.html)：区域设置的自动补全（例如 `en_US`）
- [`MimeType`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/util/MimeType.html)：支持内容类型值的自动补全（例如 `text/plain`）
- [`Resource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/io/Resource.html)：支持 Spring 的 Resource 抽象的自动补全，以引用文件系统或类路径上的文件（例如 `classpath:/sample.properties`）

::: tip 提示
如果可以提供多个值，请使用 [`Collection`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Collection.html) 或 *Array* 类型来告知 IDE。
:::

以下元数据片段对应于标准的 `spring.liquibase.change-log` 属性，该属性定义要使用的更改日志的路径。
它实际上在内部用作 [`Resource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/io/Resource.html)，但不能如此暴露，因为我们需要保留原始的 String 值以将其传递给 Liquibase API。

```json
{"hints": [
	{
		"name": "spring.liquibase.change-log",
		"providers": [
			{
				"name": "handle-as",
				"parameters": {
					"target": "org.springframework.core.io.Resource"
				}
			}
		]
	}
]}
```

### Logger Name {#appendix.configuration-metadata.manual-hints.value-providers.logger-name}

**logger-name** 提供者自动补全有效的日志记录器名称和[日志记录器组](/spring/spring-boot/reference/features/logging#features.logging.log-groups)。
通常，当前项目中可用的包和类名可以自动补全。
如果启用了组（默认）并且在配置中标识了自定义日志记录器组，则应为其提供自动补全。
特定框架可能还有可以支持的额外魔术日志记录器名称。

此提供者支持以下参数：

| 参数 | 类型 | 默认值 | 描述 |
| --- | --- | --- | --- |
| `group` | `boolean` | `true` | 指定是否应考虑已知组。 |

由于日志记录器名称可以是任意名称，因此此提供者应允许任何值，但可以高亮显示项目类路径中不可用的有效包和类名。

以下元数据片段对应于标准的 `logging.level` 属性。
键是*日志记录器名称*，值对应于标准日志级别或任何自定义级别。
由于 Spring Boot 开箱即用地定义了一些日志记录器组，因此为这些组添加了专用的值提示。

```json
{"hints": [
	{
		"name": "logging.level.keys",
		"values": [
			{
				"value": "root",
				"description": "Root logger used to assign the default logging level."
			},
			{
				"value": "sql",
				"description": "SQL logging group including Hibernate SQL logger."
			},
			{
				"value": "web",
				"description": "Web logging group including codecs."
			}
		],
		"providers": [
			{
				"name": "logger-name"
			}
		]
	},
	{
		"name": "logging.level.values",
		"values": [
			{
				"value": "trace"
			},
			{
				"value": "debug"
			},
			{
				"value": "info"
			},
			{
				"value": "warn"
			},
			{
				"value": "error"
			},
			{
				"value": "fatal"
			},
			{
				"value": "off"
			}

		],
		"providers": [
			{
				"name": "any"
			}
		]
	}
]}
```

### Spring Bean Reference {#appendix.configuration-metadata.manual-hints.value-providers.spring-bean-reference}

**spring-bean-reference** 提供者自动补全当前项目配置中定义的 bean。
此提供者支持以下参数：

| 参数 | 类型 | 默认值 | 描述 |
| --- | --- | --- | --- |
| `target` | [`String`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html) (`Class`) | *无* | 应可分配给候选的 bean 类的完全限定名。通常用于过滤掉非候选 bean。 |

以下元数据片段对应于标准的 `spring.jmx.server` 属性，该属性定义要使用的 [`MBeanServer`](https://docs.oracle.com/en/java/javase/17/docs/api/java.management/javax/management/MBeanServer.html) bean 的名称：

```json
{"hints": [
	{
		"name": "spring.jmx.server",
		"providers": [
			{
				"name": "spring-bean-reference",
				"parameters": {
					"target": "javax.management.MBeanServer"
				}
			}
		]
	}
]}
```

::: info 注意
绑定器不知道元数据。
如果你提供该提示，你仍然需要使用 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 将 bean 名称转换为实际的 Bean 引用。
:::

### Spring Profile Name {#appendix.configuration-metadata.manual-hints.value-providers.spring-profile-name}

**spring-profile-name** 提供者自动补全当前项目配置中定义的 Spring profile。

以下元数据片段对应于标准的 `spring.profiles.active` 属性，该属性定义要启用的 Spring profile 的名称：

```json
{"hints": [
	{
		"name": "spring.profiles.active",
		"providers": [
			{
				"name": "spring-profile-name"
			}
		]
	}
]}
```
