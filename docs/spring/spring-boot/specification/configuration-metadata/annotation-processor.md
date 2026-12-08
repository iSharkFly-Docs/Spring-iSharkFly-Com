# 使用注解处理器生成你自己的元数据 {#appendix.configuration-metadata.annotation-processor}

你可以使用 `spring-boot-configuration-processor` jar 轻松地从使用 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 注解的项目生成你自己的配置元数据文件。
该 jar 包含一个 Java 注解处理器，它在项目编译时被调用。

## 配置注解处理器 {#appendix.configuration-metadata.annotation-processor.configuring}

使用 Maven 构建时，配置编译器插件（3.12.0 或更高版本）以将 `spring-boot-configuration-processor` 添加到注解处理器路径：

```xml
<project>
	<build>
		<plugins>
			<plugin>
				<groupId>org.apache.maven.plugins</groupId>
				<artifactId>maven-compiler-plugin</artifactId>
				<configuration>
					<annotationProcessorPaths>
						<path>
							<groupId>org.springframework.boot</groupId>
							<artifactId>spring-boot-configuration-processor</artifactId>
						</path>
					</annotationProcessorPaths>
				</configuration>
			</plugin>
		</plugins>
	</build>
</project>
```

使用 Gradle 时，应在 `annotationProcessor` 配置中声明依赖，如以下示例所示：

```gradle
dependencies {
	annotationProcessor "org.springframework.boot:spring-boot-configuration-processor"
}
```

如果你使用 `additional-spring-configuration-metadata.json` 文件，应配置 `compileJava` 任务依赖于 `processResources` 任务，如以下示例所示：

```gradle
tasks.named('compileJava') {
	inputs.files(tasks.named('processResources'))
}
```

此依赖确保在编译期间注解处理器运行时附加元数据可用。

::: info 注意
如果你在项目中使用 AspectJ，你需要确保注解处理器只运行一次。
有几种方法可以做到这一点。
使用 Maven，你可以显式配置 `maven-apt-plugin` 并仅在那里添加对注解处理器的依赖。
你也可以让 AspectJ 插件运行所有处理并在 `maven-compiler-plugin` 配置中禁用注解处理，如下所示：

```xml
<plugin>
	<groupId>org.apache.maven.plugins</groupId>
	<artifactId>maven-compiler-plugin</artifactId>
	<configuration>
		<proc>none</proc>
	</configuration>
</plugin>
```
:::

::: info 注意
如果你在项目中使用 Lombok，你需要确保其注解处理器在 `spring-boot-configuration-processor` 之前运行。
要使用 Maven 实现这一点，请使用 Maven 编译器插件的 `annotationProcessors` 属性按所需顺序列出注解处理器。
使用 Gradle 时，在 `annotationProcessor` 配置中按所需顺序声明依赖。
:::

## 自动元数据生成 {#appendix.configuration-metadata.annotation-processor.automatic-metadata-generation}

处理器会获取使用 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 注解的类和方法。它还会获取使用 [`@ConfigurationPropertiesSource`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationPropertiesSource.html) 注解的类。

::: info 注意
不支持使用这些注解中任何一个作为元注解的自定义注解。
:::

如果类有一个参数化构造函数，则为每个构造函数参数创建一个属性，除非构造函数使用 [`@Autowired`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Autowired.html) 注解。
如果类有一个显式使用 [`@ConstructorBinding`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/bind/ConstructorBinding.html) 注解的构造函数，则为该构造函数的每个构造函数参数创建一个属性。
否则，属性通过标准 getter 和 setter 的存在来发现，并对集合和 map 类型进行特殊处理（即使只存在 getter 也会被检测到）。
注解处理器还支持使用 `@Data`、`@Value`、`@Getter` 和 `@Setter` lombok 注解。

考虑以下示例：

::: code-group
```java [Java]
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("my.server")
public class MyServerProperties {

	/**
	 * Name of the server.
	 */
	private String name;

	/**
	 * IP address to listen to.
	 */
	private String ip = "127.0.0.1";

	/**
	 * Port to listener to.
	 */
	private int port = 9797;

	public String getName() {
		return this.name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getIp() {
		return this.ip;
	}

	public void setIp(String ip) {
		this.ip = ip;
	}

	public int getPort() {
		return this.port;
	}

	public void setPort(int port) {
		this.port = port;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties("my.server")
class MyServerProperties(

	/**
	 * Name of the server.
	 */
	var name: String,

	/**
	 * IP address to listen to.
	 */
	var ip: String = "127.0.0.1",

	/**
	 * Port to listen to.
	 */
	var port: Int = 9797)
```
:::

这暴露了三个属性，其中 `my.server.name` 没有默认值，`my.server.ip` 和 `my.server.port` 分别默认为 `"127.0.0.1"` 和 `9797`。
字段上的 Javadoc 用于填充 `description` 属性。
例如，`my.server.ip` 的描述是 "IP address to listen to."。

`description` 属性只能在类型作为正在编译的源代码可用时填充。
当类型仅作为来自依赖的已编译类可用时，它不会被填充。
对于这种情况，你可以[获取元数据](/spring/spring-boot/specification/configuration-metadata/annotation-processor#appendix.configuration-metadata.annotation-processor.automatic-metadata-generation.source)或[提供手动条目](/spring/spring-boot/specification/configuration-metadata/annotation-processor#appendix.configuration-metadata.annotation-processor.adding-additional-metadata)。

::: info 注意
你应该只在 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 字段 Javadoc 中使用纯文本，因为它们在添加到 JSON 之前不会被处理。
:::

如果你将 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 与 record 类一起使用，则 record 组件的描述应通过类级别的 Javadoc 标签 `@param` 提供（record 类中没有显式实例字段可以放置常规字段级别的 Javadoc）。

注解处理器应用许多启发式方法从源模型中提取默认值。
只有当类型作为正在编译的源代码可用时才能提取默认值。
当类型仅作为来自依赖的已编译类可用时，它们不会被提取。
此外，默认值必须静态提供。
特别是，不要引用在另一个类中定义的常量。
此外，注解处理器无法自动检测 `Collection` 的默认值。

对于无法检测到默认值的情况，应提供[手动元数据](/spring/spring-boot/specification/configuration-metadata/annotation-processor#appendix.configuration-metadata.annotation-processor.adding-additional-metadata)。
考虑以下示例：

::: code-group
```java [Java]
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("my.messaging")
public class MyMessagingProperties {

	private List<String> addresses = new ArrayList<>(Arrays.asList("a", "b"));

	private ContainerType containerType = ContainerType.SIMPLE;

	public List<String> getAddresses() {
		return this.addresses;
	}

	public void setAddresses(List<String> addresses) {
		this.addresses = addresses;
	}

	public ContainerType getContainerType() {
		return this.containerType;
	}

	public void setContainerType(ContainerType containerType) {
		this.containerType = containerType;
	}

	public enum ContainerType {

		SIMPLE, DIRECT

	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties
import java.util.Arrays

@ConfigurationProperties("my.messaging")
class MyMessagingProperties(

	val addresses: List<String> = ArrayList(Arrays.asList("a", "b")),

	var containerType: ContainerType = ContainerType.SIMPLE) {

	enum class ContainerType {
		SIMPLE, DIRECT
	}
}
```
:::

为了记录上述类中属性的默认值，你可以将以下内容添加到[模块的手动元数据](/spring/spring-boot/specification/configuration-metadata/annotation-processor#appendix.configuration-metadata.annotation-processor.adding-additional-metadata)：

```json
{"properties": [
	{
		"name": "my.messaging.addresses",
		"defaultValue": ["a", "b"]
	},
	{
		"name": "my.messaging.container-type",
		"defaultValue": "simple"
	}
]}
```

::: info 注意
只需要属性的 `name` 来记录现有属性的附加元数据。
:::

### 嵌套属性 {#appendix.configuration-metadata.annotation-processor.automatic-metadata-generation.nested-properties}

注解处理器自动将内部类视为嵌套属性。
我们可以为它创建一个子命名空间，而不是在命名空间的根部记录 `ip` 和 `port`。
考虑更新后的示例：

::: code-group
```java [Java]
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("my.server")
public class MyServerProperties {

	private String name;

	private Host host;

	public String getName() {
		return this.name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public Host getHost() {
		return this.host;
	}

	public void setHost(Host host) {
		this.host = host;
	}

	public static class Host {

		private String ip;

		private int port;

		public String getIp() {
			return this.ip;
		}

		public void setIp(String ip) {
			this.ip = ip;
		}

		public int getPort() {
			return this.port;
		}

		public void setPort(int port) {
			this.port = port;
		}

	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties

@ConfigurationProperties("my.server")
class MyServerProperties(
	var name: String,
	var host: Host) {

	class Host(val ip: String, val port: Int = 0)

}
```
:::

前面的示例为 `my.server.name`、`my.server.host.ip` 和 `my.server.host.port` 属性生成元数据信息。
你可以在字段或 getter 方法上使用 [`@NestedConfigurationProperty`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/NestedConfigurationProperty.html) 注解来指示常规（非内部）类应该被视为嵌套的。

::: tip 提示
这对集合和 map 没有影响，因为这些类型会自动识别，并为每个类型生成单个元数据属性。
:::

### 配置属性源 {#appendix.configuration-metadata.annotation-processor.automatic-metadata-generation.source}

如果在 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 注解类型中使用了位于另一个模块中的类型，则某些元数据元素无法自动发现。
重用上面的示例，如果 `Host` 位于另一个模块中，则完整的元数据不可用，因为注解处理器无法访问 `Host` 的源代码。

要处理此用例，请在包含 `Host` 类型的模块中添加注解处理器，并使用 [`@ConfigurationPropertiesSource`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationPropertiesSource.html) 对其进行注解：

::: code-group
```java [Java]
import org.springframework.boot.context.properties.ConfigurationPropertiesSource;

@ConfigurationPropertiesSource
public class Host {

	/**
	 * IP address to listen to.
	 */
	private String ip = "127.0.0.1";

	/**
	 * Port to listener to.
	 */
	private int port = 9797;

	public String getIp() {
		return this.ip;
	}

	public void setIp(String ip) {
		this.ip = ip;
	}

	public int getPort() {
		return this.port;
	}

	public void setPort(int port) {
		this.port = port;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationPropertiesSource

@ConfigurationPropertiesSource
class Host {

	/**
	 * IP address to listen to.
	 */
	var ip: String = "127.0.0.1"

	/**
	 * Port to listener to.
	 */
	var port = 9797

}
```
:::

这会在 `META-INF/spring/configuration-metadata/com.example.Host.json` 中为 `Host` 生成元数据，并且当注解处理器处理此类型时会自动重用。

你还可以对位于另一个模块中的父类进行注解，该父类是 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 注解类型继承的。

::: tip 提示
如果你需要重用你不控制的类型的元数据，请创建一个按照上述模式命名的文件，只要它在类路径上可用，它就会被使用。
:::

## 添加附加元数据 {#appendix.configuration-metadata.annotation-processor.adding-additional-metadata}

Spring Boot 的配置文件处理非常灵活，经常会出现属性存在但未绑定到 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) bean 的情况。
你可能还需要调整现有键的某些属性或完全忽略该键。
为了支持这些情况并让你提供自定义"提示"，注解处理器会自动将 `META-INF/additional-spring-configuration-metadata.json` 中的项目合并到主元数据文件中。

为类型生成源元数据时，你还可以为该类型创建自定义元数据，例如 `com.example.SomeType`，在 `META-INF/spring/configuration/metadata/com.example.SomeType.json` 中。

如果你引用了已自动检测到的属性，则描述、默认值和弃用信息会被覆盖（如果指定）。
如果手动属性声明未在当前模块中标识，则将其添加为新属性。

附加元数据文件的格式与常规 `spring-configuration-metadata.json` 完全相同。
"ignored.properties" 部分中包含的项目将从生成的 `spring-configuration-metadata.json` 文件的 "properties" 部分中删除。

附加属性文件是可选的。
如果你没有任何附加属性，请不要添加该文件。
