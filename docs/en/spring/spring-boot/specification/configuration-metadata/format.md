# 元数据格式 {#appendix.configuration-metadata.format}

配置元数据文件位于 jar 内的 `META-INF/spring-configuration-metadata.json` 中。
它们使用 JSON 格式，项目分类在 "groups" 或 "properties" 下，额外的值提示分类在 "hints" 下，忽略的项目分类在 "ignored" 下，如以下示例所示：

```json
{"groups": [
	{
		"name": "server",
		"type": "org.springframework.boot.web.server.autoconfigure.ServerProperties",
		"sourceType": "org.springframework.boot.web.server.autoconfigure.ServerProperties"
	},
	{
		"name": "spring.jpa.hibernate.naming",
		"type": "org.springframework.boot.hibernate.autoconfigure.HibernateProperties$Naming",
		"sourceType": "org.springframework.boot.hibernate.autoconfigure.HibernateProperties",
		"sourceMethod": "getNaming()"
	}
	...
],"properties": [
	{
		"name": "server.port",
		"type": "java.lang.Integer",
		"sourceType": "org.springframework.boot.web.server.autoconfigure.ServerProperties"
	},
	{
		"name": "server.address",
		"type": "java.net.InetAddress",
		"sourceType": "org.springframework.boot.web.server.autoconfigure.ServerProperties"
	},
	{
		"name": "spring.jpa.hibernate.ddl-auto",
		"type": "java.lang.String",
		"description": "DDL mode. This is actually a shortcut for the \"hibernate.hbm2ddl.auto\" property.",
		"sourceType": "org.springframework.boot.hibernate.autoconfigure.HibernateProperties"
	}
	...
],"hints": [
	{
		"name": "spring.jpa.hibernate.ddl-auto",
		"values": [
			{
				"value": "none",
				"description": "Disable DDL handling."
			},
			{
				"value": "validate",
				"description": "Validate the schema, make no changes to the database."
			},
			{
				"value": "update",
				"description": "Update the schema if necessary."
			},
			{
				"value": "create",
				"description": "Create the schema and destroy previous data."
			},
			{
				"value": "create-drop",
				"description": "Create and then destroy the schema at the end of the session."
			}
		]
	}
	...
],"ignored": {
	"properties": [
		{
			"name": "server.ignored"
		}
		...
	]
}}
```

每个 "property" 是用户使用给定值指定的配置项。
例如，`server.port` 和 `server.address` 可能在你的 `application.properties`/`application.yaml` 中指定，如下所示：

::: code-group
```properties [Properties]
server.port=9090
server.address=127.0.0.1
```

```yaml [YAML]
server:
  port: 9090
  address: 127.0.0.1
```
:::

"groups" 是更高级别的项目，它们本身不指定值，而是为属性提供上下文分组。
例如，`server.port` 和 `server.address` 属性是 `server` 组的一部分。

::: info 注意
并非每个 "property" 都需要有 "group"。
有些属性可能独立存在。
:::

"hints" 是用于帮助用户配置给定属性的附加信息。
例如，当开发人员配置 `spring.jpa.hibernate.ddl-auto` 属性时，工具可以使用提示为 `none`、`validate`、`update`、`create` 和 `create-drop` 值提供一些自动补全帮助。

最后，"ignored" 用于被故意忽略的项目。
此部分的内容通常来自[附加元数据](/spring/spring-boot/specification/configuration-metadata/annotation-processor#appendix.configuration-metadata.annotation-processor.adding-additional-metadata)。

## Group 属性 {#appendix.configuration-metadata.format.group}

`groups` 数组中包含的 JSON 对象可以包含下表所示的属性：

| 名称 | 类型 | 用途 |
| --- | --- | --- |
| `name` | String | 组的完整名称。此属性是必需的。 |
| `type` | String | 组数据类型的类名。例如，如果组基于使用 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 注解的类，则该属性将包含该类的完全限定名。如果它基于 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法，则它将是该方法的返回类型。如果类型未知，可以省略该属性。 |
| `description` | String | 可以显示给用户的组的简短描述。如果没有可用的描述，可以省略。建议描述是简短的段落，第一行提供简明摘要。描述中的最后一行应该以句号（`.`）结尾。 |
| `sourceType` | String | 贡献此组的源的类名。例如，如果组基于使用 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 注解的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法，则此属性将包含包含该方法的 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类的完全限定名。如果源类型未知，可以省略该属性。 |
| `sourceMethod` | String | 贡献此组的方法的完整名称（包括括号和参数类型）（例如，使用 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 注解的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法的名称）。如果源方法未知，可以省略。 |

## Property 属性 {#appendix.configuration-metadata.format.property}

`properties` 数组中包含的 JSON 对象可以包含下表所述的属性：

| 名称 | 类型 | 用途 |
| --- | --- | --- |
| `name` | String | 属性的完整名称。名称采用小写句点分隔形式（例如，`server.address`）。此属性是必需的。 |
| `type` | String | 属性数据类型的完整签名（例如，[`String`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html)），也可以是完整的泛型类型（例如 `java.util.Map<java.lang.String,com.example.MyEnum>`）。你可以使用此属性指导用户可以输入的值类型。为了一致性，原始类型使用其包装类型指定（例如，`boolean` 变成 [`Boolean`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Boolean.html)）。请注意，此类可能是一个复杂类型，当值绑定时会从 [`String`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/String.html) 转换。如果类型未知，可以省略。 |
| `description` | String | 可以显示给用户的属性的简短描述。如果没有可用的描述，可以省略。建议描述是简短的段落，第一行提供简明摘要。描述中的最后一行应该以句号（`.`）结尾。 |
| `sourceType` | String | 贡献此属性的源的类名。例如，如果属性来自使用 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 注解的类，则此属性将包含该类的完全限定名。如果源类型未知，可以省略。 |
| `defaultValue` | Object | 在未指定属性时使用的默认值。如果属性的类型是数组，它可以是值的数组。如果默认值未知，可以省略。 |
| `deprecation` | Deprecation | 指定属性是否已弃用。如果字段未弃用或该信息未知，可以省略。下表提供了有关 `deprecation` 属性的更多详细信息。 |

每个 `properties` 元素的 `deprecation` 属性中包含的 JSON 对象可以包含以下属性：

| 名称 | 类型 | 用途 |
| --- | --- | --- |
| `level` | String | 弃用级别，可以是 `warning`（默认）或 `error`。当属性具有 `warning` 弃用级别时，它仍应在环境中绑定。但是，当它具有 `error` 弃用级别时，该属性不再被管理且不绑定。 |
| `reason` | String | 属性被弃用原因的简短描述。如果没有可用的原因，可以省略。建议描述是简短的段落，第一行提供简明摘要。描述中的最后一行应该以句号（`.`）结尾。 |
| `replacement` | String | *替换*此弃用属性的属性的完整名称。如果此属性没有替代，可以省略。 |
| `since` | String | 属性被弃用的版本。可以省略。 |

::: info 注意
在 Spring Boot 1.3 之前，可以使用单个 `deprecated` 布尔属性代替 `deprecation` 元素。
这仍然以弃用方式支持，不应再使用。
如果没有可用的原因和替代，应设置一个空的 `deprecation` 对象。
:::

也可以通过在暴露弃用属性的 getter 上添加 [`@DeprecatedConfigurationProperty`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/DeprecatedConfigurationProperty.html) 注解在代码中声明式地指定弃用。
例如，假设 `my.app.target` 属性令人困惑并被重命名为 `my.app.name`。
以下示例展示了如何处理这种情况：

::: code-group
```java [Java]
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.DeprecatedConfigurationProperty;

@ConfigurationProperties("my.app")
public class MyProperties {

	private String name;

	public String getName() {
		return this.name;
	}

	public void setName(String name) {
		this.name = name;
	}

	@Deprecated
	@DeprecatedConfigurationProperty(replacement = "my.app.name", since = "1.2.0")
	public String getTarget() {
		return this.name;
	}

	@Deprecated
	public void setTarget(String target) {
		this.name = target;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.boot.context.properties.DeprecatedConfigurationProperty

@ConfigurationProperties("my.app")
class MyProperties(val name: String?) {

	var target: String? = null
		@Deprecated("") @DeprecatedConfigurationProperty(replacement = "my.app.name", since = "1.2.0") get
		@Deprecated("") set

}
```
:::

::: info 注意
没有办法设置 `level`。
始终假定为 `warning`，因为代码仍在处理该属性。
:::

前面的代码确保弃用属性仍然有效（在幕后委托给 `name` 属性）。
一旦可以从公共 API 中删除 `getTarget` 和 `setTarget` 方法，元数据中的自动弃用提示也会消失。
如果你想保留提示，添加带有 `error` 弃用级别的手动元数据可确保用户仍然了解该属性。
当提供了 `replacement` 时，这样做特别有用。

## Hint 属性 {#appendix.configuration-metadata.format.hints}

`hints` 数组中包含的 JSON 对象可以包含下表所示的属性：

| 名称 | 类型 | 用途 |
| --- | --- | --- |
| `name` | String | 此提示所引用的属性的完整名称。名称采用小写句点分隔形式（例如 `spring.mvc.servlet.path`）。如果属性引用 map（例如 `system.contexts`），则提示要么应用于 map 的*键*（`system.contexts.keys`），要么应用于 map 的*值*（`system.contexts.values`）。此属性是必需的。 |
| `values` | ValueHint[] | 由 `ValueHint` 对象（在下表中描述）定义的有效值列表。每个条目定义值并可能有描述。 |
| `providers` | ValueProvider[] | 由 `ValueProvider` 对象（稍后在本文档中描述）定义的提供者列表。每个条目定义提供者的名称及其参数（如果有）。 |

每个 `hint` 元素的 `values` 属性中包含的 JSON 对象可以包含下表所述的属性：

| 名称 | 类型 | 用途 |
| --- | --- | --- |
| `value` | Object | 提示所引用元素的有效值。如果属性的类型是数组，它也可以是值的数组。此属性是必需的。 |
| `description` | String | 可以显示给用户的值的简短描述。如果没有可用的描述，可以省略。建议描述是简短的段落，第一行提供简明摘要。描述中的最后一行应该以句号（`.`）结尾。 |

每个 `hint` 元素的 `providers` 属性中包含的 JSON 对象可以包含下表所述的属性：

| 名称 | 类型 | 用途 |
| --- | --- | --- |
| `name` | String | 用于为提示所引用的元素提供附加内容帮助的提供者名称。 |
| `parameters` | JSON object | 提供者支持的任何附加参数（查看提供者的文档了解更多详情）。 |

## Ignored 属性 {#appendix.configuration-metadata.format.ignored}

`ignored` 对象可以包含下表所示的属性：

| 名称 | 类型 | 用途 |
| --- | --- | --- |
| `properties` | ItemIgnore[] | 由 ItemIgnore 对象（在下表中描述）定义的被忽略属性列表。每个条目定义被忽略属性的名称。 |

每个 `ignored` 元素的 `properties` 属性中包含的 JSON 对象可以包含下表所述的属性：

| 名称 | 类型 | 用途 |
| --- | --- | --- |
| `name` | String | 要忽略的属性的完整名称。名称采用小写句点分隔形式（例如 `spring.mvc.servlet.path`）。此属性是必需的。 |

## 重复的元数据项 {#appendix.configuration-metadata.format.repeated-items}

具有相同 "property" 和 "group" 名称的对象可以在元数据文件中多次出现。
例如，你可以将两个单独的类绑定到同一前缀，每个类可能具有重叠的属性名称。
虽然相同名称在元数据中多次出现应该不常见，但元数据的使用者应该注意确保他们支持这种情况。
