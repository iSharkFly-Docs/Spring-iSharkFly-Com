# Native Images 高级主题 {#packaging.native-image.advanced}

## 嵌套配置属性 {#packaging.native-image.advanced.nested-configuration-properties}

Spring 提前处理引擎会自动为配置属性创建反射提示。
然而，不是内部类的嵌套配置属性**必须**使用 [`@NestedConfigurationProperty`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/NestedConfigurationProperty.html) 注解，否则它们不会被检测到，也无法绑定。

```java
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.NestedConfigurationProperty;

@ConfigurationProperties("my.properties")
public class MyProperties {

	private String name;

	@NestedConfigurationProperty
	private final Nested nested = new Nested();

	public String getName() {
		return this.name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public Nested getNested() {
		return this.nested;
	}

}
```

其中 `Nested` 是：

::: code-group
```java [Java]
public class Nested {

	private int number;

	public int getNumber() {
		return this.number;
	}

	public void setNumber(int number) {
		this.number = number;
	}

}
```

```kotlin [Kotlin]
class Nested {
}
```
:::

上面的示例为 `my.properties.name` 和 `my.properties.nested.number` 生成配置属性。
如果没有在 `nested` 字段上使用 [`@NestedConfigurationProperty`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/NestedConfigurationProperty.html) 注解，`my.properties.nested.number` 属性在 Native Image 中将无法绑定。
您也可以在 getter 方法上添加注解。

使用构造函数绑定时，您必须使用 [`@NestedConfigurationProperty`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/NestedConfigurationProperty.html) 注解字段：

```java
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.NestedConfigurationProperty;

@ConfigurationProperties("my.properties")
public class MyPropertiesCtor {

	private final String name;

	@NestedConfigurationProperty
	private final Nested nested;

	public MyPropertiesCtor(String name, Nested nested) {
		this.name = name;
		this.nested = nested;
	}

	public String getName() {
		return this.name;
	}

	public Nested getNested() {
		return this.nested;
	}

}
```

使用 records 时，您必须使用 [`@NestedConfigurationProperty`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/NestedConfigurationProperty.html) 注解参数：

```java
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.NestedConfigurationProperty;

@ConfigurationProperties("my.properties")
public record MyPropertiesRecord(String name, @NestedConfigurationProperty Nested nested) {

}
```

使用 Kotlin 时，您需要使用 [`@NestedConfigurationProperty`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/NestedConfigurationProperty.html) 注解 data class 的参数：

```kotlin
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.boot.context.properties.NestedConfigurationProperty

@ConfigurationProperties("my.properties")
data class MyPropertiesKotlin(
	val name: String,
	@NestedConfigurationProperty val nested: Nested
)
```

::: info 注意
请在所有情况下使用 public 的 getter 和 setter，否则属性将无法绑定。
:::

## 转换 Spring Boot 可执行 Jar {#packaging.native-image.advanced.converting-executable-jars}

只要 jar 包含 AOT 生成的资源，就可以将 Spring Boot [可执行 jar](/spring/spring-boot/specification/executable-jar/) 转换为 Native Image。
这在很多情况下都很有用，包括：

- 您可以保留常规的 JVM 流水线，并在 CI/CD 平台上将 JVM 应用程序转换为 Native Image。
- 由于 `native-image` [不支持交叉编译](https://github.com/oracle/graal/issues/407)，您可以保留一个与操作系统无关的部署构件，稍后将其转换为不同的操作系统架构。

您可以使用 Cloud Native Buildpacks 或使用 GraalVM 附带的 `native-image` 工具将 Spring Boot 可执行 jar 转换为 Native Image。

::: info 注意
您的可执行 jar 必须包含 AOT 生成的资源，如生成的类和 JSON 提示文件。
:::

### 使用 Buildpacks {#packaging.native-image.advanced.converting-executable-jars.buildpacks}

Spring Boot 应用程序通常通过 Maven（`mvn spring-boot:build-image`）或 Gradle（`gradle bootBuildImage`）集成来使用 Cloud Native Buildpacks。
但是，您也可以使用 [`pack`](https://buildpacks.io/docs/for-platform-operators/how-to/integrate-ci/pack/) 将 AOT 处理过的 Spring Boot 可执行 jar 转换为 Native 容器镜像。

::: info 注意
您必须使用至少 JDK 25 来构建应用程序，因为 Buildpacks 使用与编译所用 Java 版本相同的 GraalVM native-image 版本。
:::

首先，确保 Docker 守护进程可用（有关更多详细信息，请参阅[获取 Docker](https://docs.docker.com/installation/#installation)）。
如果您使用 Linux，请[配置它以允许非 root 用户](https://docs.docker.com/engine/install/linux-postinstall/#manage-docker-as-a-non-root-user)。

您还需要按照 [buildpacks.io 上的安装指南](https://buildpacks.io/docs/for-platform-operators/how-to/integrate-ci/pack/#install)安装 `pack`。

假设 AOT 处理过的 Spring Boot 可执行 jar 构建为 `myproject-0.0.1-SNAPSHOT.jar` 并位于 `target` 目录中，运行：

```shell
$ pack build --builder paketobuildpacks/builder-noble-java-tiny \
    --path target/myproject-0.0.1-SNAPSHOT.jar \
    --env 'BP_NATIVE_IMAGE=true' \
    my-application:0.0.1-SNAPSHOT
```

::: info 注意
使用这种方式生成镜像不需要本地安装 GraalVM。
:::

一旦 `pack` 完成，您可以使用 `docker run` 启动应用程序：

```shell
$ docker run --rm -p 8080:8080 docker.io/library/myproject:0.0.1-SNAPSHOT
```

### 使用 GraalVM native-image {#packaging.native-image.advanced.converting-executable-jars.native-image}

将 AOT 处理过的 Spring Boot 可执行 jar 转换为本地可执行文件的另一个选项是使用 GraalVM `native-image` 工具。
要使其工作，您需要在机器上安装 GraalVM 发行版。
您可以在 [Liberica Native Image Kit 页面](https://bell-sw.com/pages/downloads/native-image-kit/#/nik-22-17)手动下载，或者使用 SDKMAN! 等下载管理器。

假设 AOT 处理过的 Spring Boot 可执行 jar 构建为 `myproject-0.0.1-SNAPSHOT.jar` 并位于 `target` 目录中，运行：

```shell
$ rm -rf target/native
$ mkdir -p target/native
$ cd target/native
$ jar -xvf ../myproject-0.0.1-SNAPSHOT.jar
$ native-image -H:Name=myproject @META-INF/native-image/argfile -cp .:BOOT-INF/classes:`find BOOT-INF/lib | tr '\n' ':'`
$ mv myproject ../
```

::: info 注意
这些命令在 Linux 或 macOS 机器上有效，但您需要针对 Windows 进行调整。
:::

::: tip 提示
`@META-INF/native-image/argfile` 可能不会打包在您的 jar 中。
只有当需要覆盖可达性元数据时才会包含它。
:::

::: warning 警告
`native-image` 的 `-cp` 标志不接受通配符。
您需要确保列出所有 jar（上面的命令使用 `find` 和 `tr` 来完成此操作）。
:::

## 使用跟踪代理 {#packaging.native-image.advanced.using-the-tracing-agent}

GraalVM Native Image [跟踪代理](https://www.graalvm.org/25/reference-manual/native-image/metadata/AutomaticMetadataCollection)允许您拦截 JVM 上的反射、资源或代理使用，以生成相关提示。
Spring 应该会自动生成大多数这些提示，但跟踪代理可用于快速识别缺失的条目。

使用代理为 Native Image 生成提示时，有几种方法：

- 直接启动应用程序并执行它。
- 运行应用程序测试来执行应用程序。

当 Spring 无法识别某个库或模式时，第一个选项对于识别缺失的提示很有用。

第二个选项对于可重复的设置听起来更有吸引力，但默认情况下，生成的提示将包括测试基础设施所需的任何内容。
当应用程序真正运行时，其中一些将是不必要的。
为了解决这个问题，代理支持一个访问过滤器文件，该文件将导致某些数据从生成的输出中排除。

### 直接启动应用程序 {#packaging.native-image.advanced.using-the-tracing-agent.launch}

使用以下命令启动附加了 Native Image 跟踪代理的应用程序：

```shell
$ java -Dspring.aot.enabled=true \
    -agentlib:native-image-agent=config-output-dir=/path/to/config-dir/ \
    -jar target/myproject-0.0.1-SNAPSHOT.jar
```

现在您可以执行您想要获取提示的代码路径，然后使用 `ctrl-c` 停止应用程序。

在应用程序关闭时，Native Image 跟踪代理会将提示文件写入给定的配置输出目录。
您可以手动检查这些文件，或将它们用作 Native Image 构建过程的输入。
要将它们用作输入，请将它们复制到 `src/main/resources/META-INF/native-image/` 目录中。
下次构建 Native Image 时，GraalVM 将把这些文件考虑在内。

Native Image 跟踪代理还有更多高级选项可以设置，例如按调用者类过滤记录的提示等。
如需进一步阅读，请参阅[官方文档](https://www.graalvm.org/25/reference-manual/native-image/metadata/AutomaticMetadataCollection)。

## 自定义提示 {#packaging.native-image.advanced.custom-hints}

如果您需要为反射、资源、序列化、代理使用等提供自己的提示，可以使用 [`RuntimeHintsRegistrar`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/aot/hint/RuntimeHintsRegistrar.html) API。
创建一个实现 [`RuntimeHintsRegistrar`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/aot/hint/RuntimeHintsRegistrar.html) 接口的类，然后对提供的 [`RuntimeHints`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/aot/hint/RuntimeHints.html) 实例进行适当的调用：

```java
import java.lang.reflect.Method;

import org.springframework.aot.hint.ExecutableMode;
import org.springframework.aot.hint.RuntimeHints;
import org.springframework.aot.hint.RuntimeHintsRegistrar;
import org.springframework.util.ReflectionUtils;

public class MyRuntimeHints implements RuntimeHintsRegistrar {

	@Override
	public void registerHints(RuntimeHints hints, ClassLoader classLoader) {
		// Register method for reflection
		Method method = ReflectionUtils.findMethod(MyClass.class, "sayHello", String.class);
		hints.reflection().registerMethod(method, ExecutableMode.INVOKE);

		// Register type for java serialization
		hints.reflection().registerJavaSerialization(MySerializableClass.class);

		// Register resources
		hints.resources().registerPattern("my-resource.txt");

		// Register proxy
		hints.proxies().registerJdkProxy(MyInterface.class);
	}

}
```

然后，您可以在任何 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类（例如使用 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) 注解的应用程序类）上使用 [`@ImportRuntimeHints`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/ImportRuntimeHints.html) 来激活这些提示。

如果您有需要绑定的类（主要在序列化或反序列化 JSON 时需要），可以在任何 Bean 上使用 [`@RegisterReflectionForBinding`](https://docs.spring.io/spring-framework/reference/7.0/core/aot.html#aot.hints.register-reflection)。
大多数提示是自动推断的，例如从 [`@RestController`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/RestController.html) 方法接受或返回数据时。
但是，当您直接使用 [`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html)、[`RestClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestClient.html) 或 [`RestTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/client/RestTemplate.html) 时，可能需要使用 [`@RegisterReflectionForBinding`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/aot/hint/annotation/RegisterReflectionForBinding.html)。

### 测试自定义提示 {#packaging.native-image.advanced.custom-hints.testing}

可以使用 [`RuntimeHintsPredicates`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/aot/hint/predicate/RuntimeHintsPredicates.html) API 来测试您的提示。
该 API 提供了构建 [`Predicate`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/function/Predicate.html) 的方法，可用于测试 [`RuntimeHints`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/aot/hint/RuntimeHints.html) 实例。

如果您使用 AssertJ，您的测试将如下所示：

```java
import org.junit.jupiter.api.Test;

import org.springframework.aot.hint.RuntimeHints;
import org.springframework.aot.hint.predicate.RuntimeHintsPredicates;
import org.springframework.boot.docs.packaging.nativeimage.advanced.customhints.MyRuntimeHints;

import static org.assertj.core.api.Assertions.assertThat;

class MyRuntimeHintsTests {

	@Test
	void shouldRegisterHints() {
		RuntimeHints hints = new RuntimeHints();
		new MyRuntimeHints().registerHints(hints, getClass().getClassLoader());
		assertThat(RuntimeHintsPredicates.resource().forResource("my-resource.txt")).accepts(hints);
	}

}
```

### 静态提供提示 {#packaging.native-image.advanced.custom-hints.static}

如果您愿意，可以在一个或多个 GraalVM JSON 提示文件中静态提供自定义提示。
这些文件应放置在 `src/main/resources/` 中的 `0` 目录内。
[AOT 处理期间生成的提示](/spring/spring-boot/reference/packaging/native-image/introducing-graalvm-native-images#packaging.native-image.introducing-graalvm-native-images.understanding-aot-processing)会写入名为 `1` 的目录。
将您的静态提示文件放在不与此位置冲突的目录中，例如 `2`。

## 已知限制 {#packaging.native-image.advanced.known-limitations}

GraalVM Native Images 是一项不断发展的技术，并非所有库都提供支持。
GraalVM 社区正在通过为尚未提供自己元数据的项目提供[可达性元数据](https://github.com/oracle/graalvm-reachability-metadata)来提供帮助。
Spring 本身不包含第三方库的提示，而是依赖于可达性元数据项目。

如果您在为 Spring Boot 应用程序生成 Native Images 时遇到问题，请查看 Spring Boot wiki 的 [Spring Boot with GraalVM](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-with-GraalVM) 页面。
您还可以在 GitHub 上的 [spring-aot-smoke-tests](https://github.com/spring-projects/spring-aot-smoke-tests) 项目中提交问题，该项目用于确认常见应用程序类型按预期工作。

如果您发现某个库不能与 GraalVM 一起工作，请在[可达性元数据项目](https://github.com/oracle/graalvm-reachability-metadata)上提交问题。
