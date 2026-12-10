# Spring Boot应用 {#howto.application}

本节包含与 Spring Boot 应用程序直接相关的主题。

## 创建自己的FailureAnalyzer {#howto.application.failure-analyzer}

FailureAnalyzer是拦截启动时的异常并将它转换为可读消息的很好方式，Spring Boot为应用上下文相关异常， JSR-303校验等提供分析器，实际上创建你自己的分析器也相当简单。

[`AbstractFailureAnalyzer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/diagnostics/AbstractFailureAnalyzer.html)是[`FailureAnalyzer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/diagnostics/FailureAnalyzer.html)的一个方便扩展，根据指定类型的异常是否出现来进行处理。你可以继承它，这样就可以处理实际出现的异常。如果出于某些原因，不能处理该异常，那就返回`null`让其他实现处理。

[`FailureAnalyzer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/diagnostics/FailureAnalyzer.html)的实现需要注册到`META-INF/spring.factories`，以下注册了`ProjectConstraintViolationFailureAnalyzer`：

```properties
org.springframework.boot.diagnostics.FailureAnalyzer=\
com.example.ProjectConstraintViolationFailureAnalyzer
```

::: info 注意
如果您需要访问 [`BeanFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/BeanFactory.html) 或 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)，请在您的 [`FailureAnalyzer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/diagnostics/FailureAnalyzer.html) 实现中将它们声明为构造函数参数。
:::

## 解决自动配置问题 {#howto.application.troubleshoot-auto-configuration}

Spring Boot自动配置总是尝试尽最大努力去做正确的事，但有时候会失败并且很难说出失败原因。

在任何 Spring Boot [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 中都有一个非常有用的 [`ConditionEvaluationReport`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionEvaluationReport.html)。
如果您启用 `DEBUG` 日志输出，就可以看到它。
如果您使用 `spring-boot-actuator`（参见 [Actuator](/spring/spring-boot/how-to/actuator) 部分），还有一个 `conditions` 端点可以以 JSON 格式呈现报告。
使用该端点来调试应用程序，查看 Spring Boot 在运行时添加了哪些功能（以及哪些没有添加）。

通过查看源代码和 API 文档可以回答更多问题。
阅读代码时，请记住以下经验法则：

- 查找名为 `*AutoConfiguration` 的类并阅读它们的源码。
  特别注意 `@Conditional*` 注解，以了解它们启用了哪些功能以及何时启用。
  在命令行添加 `--debug` 或使用系统属性 `-Ddebug` 可以在控制台获取应用程序中所有自动配置决策的日志。
  在启用了 actuator 的运行中应用程序中，查看 `conditions` 端点（`/actuator/conditions` 或等效的 JMX）获取相同的信息。
- 查找使用 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) （如 [`ServerProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/autoconfigure/ServerProperties.html)）注解的类，从中读取可用的外部配置选项。
  [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 注解有一个 `name` 属性，作为外部属性的前缀。
  因此，[`ServerProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/autoconfigure/ServerProperties.html) 有 `prefix="server"`，其配置属性有 `server.port`、`server.address` 等。
  在启用了 actuator 的运行中应用程序中，查看 `configprops` 端点。
- 查找 [`Binder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/bind/Binder.html) 上 `bind` 方法的使用，以宽松的方式从 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 中显式获取配置值。
  它通常与前缀一起使用。
- 查找直接绑定到 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 的 [`@Value`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Value.html) 注解。
- 查找 [`@ConditionalOnExpression`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnExpression.html) 注解，它根据 SpEL 表达式开启或关闭功能，通常使用从 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 解析的占位符进行求值。

## 启动前自定义Environment或ApplicationContext {#howto.application.customize-the-environment-or-application-context}

[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 有 [`ApplicationListener`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationListener.html) 和 [`ApplicationContextInitializer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContextInitializer.html) 实现，用于对上下文或环境进行自定义。
Spring Boot 从 `META-INF/spring.factories` 加载许多此类自定义以供内部使用。
注册额外自定义的方式不止一种：

- 以编程方式，针对每个应用程序，在运行之前调用 [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 的 `addListeners` 和 `addInitializers` 方法。
- 以声明方式，针对所有应用程序，通过添加 `META-INF/spring.factories` 并打包成所有应用程序都作为库使用的 jar 文件。

[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)会给监听器（即使是在上下文被创建之前就存在的）发送一些特定的[`ApplicationEvents`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/context/event/ApplicationEvents.html)，然后也会注册监听[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)发布的事件的监听器，查看Spring Boot特性章节中的[Section 23.5, “Application events and listeners” ](/spring/spring-boot/reference/features/spring-application#features.spring-application.application-events-and-listeners)可以获取完整列表。

在应用上下文刷新前使用[`EnvironmentPostProcessor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/EnvironmentPostProcessor.html)自定义[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)是可能的，每个实现都需要注册到`META-INF/spring.factories`：

```
org.springframework.boot.EnvironmentPostProcessor=com.example.YourEnvironmentPostProcessor
```

该实现可以加载任意文件并将它们添加到 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)。
例如，以下示例从类路径加载 YAML 配置文件：

::: code-group
```java [Java]
import java.io.IOException;

import org.springframework.boot.EnvironmentPostProcessor;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.PropertySource;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.util.Assert;

public class MyEnvironmentPostProcessor implements EnvironmentPostProcessor {

	private final YamlPropertySourceLoader loader = new YamlPropertySourceLoader();

	@Override
	public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
		Resource path = new ClassPathResource("com/example/myapp/config.yml");
		PropertySource<?> propertySource = loadYaml(path);
		environment.getPropertySources().addLast(propertySource);
	}

	private PropertySource<?> loadYaml(Resource path) {
		Assert.isTrue(path.exists(), () -> "'path' [%s] must exist".formatted(path));
		try {
			return this.loader.load("custom-resource", path).get(0);
		}
		catch (IOException ex) {
			throw new IllegalStateException("Failed to load yaml configuration from " + path, ex);
		}
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.EnvironmentPostProcessor
import org.springframework.boot.SpringApplication
import org.springframework.boot.env.YamlPropertySourceLoader
import org.springframework.core.env.ConfigurableEnvironment
import org.springframework.core.env.PropertySource
import org.springframework.core.io.ClassPathResource
import org.springframework.core.io.Resource
import org.springframework.util.Assert
import java.io.IOException

class MyEnvironmentPostProcessor : EnvironmentPostProcessor {

	private val loader = YamlPropertySourceLoader()

	override fun postProcessEnvironment(environment: ConfigurableEnvironment, application: SpringApplication) {
		val path: Resource = ClassPathResource("com/example/myapp/config.yml")
		val propertySource = loadYaml(path)
		environment.propertySources.addLast(propertySource)
	}

	private fun loadYaml(path: Resource): PropertySource<*> {
		Assert.isTrue(path.exists()) { "'path' [$path] must exist" }
		return try {
			loader.load("custom-resource", path)[0]
		} catch (ex: IOException) {
			throw IllegalStateException("Failed to load yaml configuration from $path", ex)
		}
	}

}
```
:::

::: tip 提示
[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 已经准备好了 Spring Boot 默认加载的所有常用属性源。
因此可以从环境中获取文件的位置。
前面的示例将 `custom-resource` 属性源添加到列表末尾，这样在任何其他常规位置定义的键都具有优先权。
自定义实现可以定义不同的顺序。
:::

::: danger 注意
虽然在您的 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) 上使用 [`@PropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/PropertySource.html) 似乎是在 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 中加载自定义资源的便捷方式，但我们不推荐这样做。
这些属性源直到应用上下文刷新时才会添加到 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)。
这对于某些在刷新开始之前就被读取的属性（如 `logging.*` 和 `spring.main.*`）来说太晚了。
:::

## 构建 ApplicationContext 层次结构（添加父上下文或根上下文） {#howto.application.context-hierarchy}

您可以使用 [`SpringApplicationBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/builder/SpringApplicationBuilder.html) 类来创建父/子 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 层次结构。
有关更多信息，请参阅”Spring Boot 特性”部分的 [流式构建器 API](/spring/spring-boot/reference/features/spring-application#features.spring-application.fluent-builder-api)。

## 创建no-web应用 {#howto.application.non-web-application}

并非所有 Spring 应用程序都必须是 Web 应用程序（或 Web 服务）。
如果您想在 `main` 方法中执行一些代码，同时也引导 Spring 应用程序来设置要使用的基础设施，您可以使用 Spring Boot 的 [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 特性。
[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 会根据它认为是否需要 Web 应用程序来更改其 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 类。
您可以做的第一件事就是将服务器相关的依赖项（如 servlet API）从类路径中排除。
如果您不能这样做（例如，如果您从同一代码库运行两个应用程序），那么您可以在 [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 实例上显式调用 `setWebApplicationType(WebApplicationType.NONE)`，或设置 `applicationContextClass` 属性（通过 Java API 或外部属性）。
您想作为业务逻辑运行的应用程序代码可以实现为 [`CommandLineRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/CommandLineRunner.html)，并作为 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 定义放入上下文中。
