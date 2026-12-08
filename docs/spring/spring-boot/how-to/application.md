# Spring Boot应用 {#howto.application}

This section includes topics relating directly to Spring Boot applications.

## 创建自己的FailureAnalyzer {#howto.application.failure-analyzer}

FailureAnalyzer是拦截启动时的异常并将它转换为可读消息的很好方式，Spring Boot为应用上下文相关异常， JSR-303校验等提供分析器，实际上创建你自己的分析器也相当简单。

[`AbstractFailureAnalyzer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/diagnostics/AbstractFailureAnalyzer.html)是[`FailureAnalyzer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/diagnostics/FailureAnalyzer.html)的一个方便扩展，根据指定类型的异常是否出现来进行处理。你可以继承它，这样就可以处理实际出现的异常。如果出于某些原因，不能处理该异常，那就返回`null`让其他实现处理。

[`FailureAnalyzer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/diagnostics/FailureAnalyzer.html)的实现需要注册到`META-INF/spring.factories`，以下注册了`ProjectConstraintViolationFailureAnalyzer`：

```properties
org.springframework.boot.diagnostics.FailureAnalyzer=\
com.example.ProjectConstraintViolationFailureAnalyzer
```

::: info NOTE
If you need access to the [`BeanFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/BeanFactory.html) or the [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html), declare them as constructor arguments in your [`FailureAnalyzer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/diagnostics/FailureAnalyzer.html) implementation.
:::

## 解决自动配置问题 {#howto.application.troubleshoot-auto-configuration}

Spring Boot自动配置总是尝试尽最大努力去做正确的事，但有时候会失败并且很难说出失败原因。

There is a really useful [`ConditionEvaluationReport`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionEvaluationReport.html) available in any Spring Boot [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html).
You can see it if you enable `DEBUG` logging output.
If you use the `spring-boot-actuator` (see the [Actuator](/spring/spring-boot/how-to/actuator) section), there is also a `conditions` endpoint that renders the report in JSON.
Use that endpoint to debug the application and see what features have been added (and which have not been added) by Spring Boot at runtime.

Many more questions can be answered by looking at the source code and the API documentation.
When reading the code, remember the following rules of thumb:

- Look for classes called `0` and read their sources.
  Pay special attention to the `1` annotations to find out what features they enable and when.
  Add `--debug` to the command line or the System property `-Ddebug` to get a log on the console of all the auto-configuration decisions that were made in your app.
  In a running application with actuator enabled, look at the `conditions` endpoint (`/actuator/conditions` or the JMX equivalent) for the same information.
- Look for classes that are [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) (such as [`ServerProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/autoconfigure/ServerProperties.html)) and read from there the available external configuration options.
  The [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) annotation has a `name` attribute that acts as a prefix to external properties.
  Thus, [`ServerProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/autoconfigure/ServerProperties.html) has `prefix="server"` and its configuration properties are `server.port`, `server.address`, and others.
  In a running application with actuator enabled, look at the `configprops` endpoint.
- Look for uses of the `bind` method on the [`Binder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/bind/Binder.html) to pull configuration values explicitly out of the [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) in a relaxed manner.
  It is often used with a prefix.
- Look for [`@Value`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Value.html) annotations that bind directly to the [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html).
- Look for [`@ConditionalOnExpression`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnExpression.html) annotations that switch features on and off in response to SpEL expressions, normally evaluated with placeholders resolved from the [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html).

## 启动前自定义Environment或ApplicationContext {#howto.application.customize-the-environment-or-application-context}

A [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) has [`ApplicationListener`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationListener.html) and [`ApplicationContextInitializer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContextInitializer.html) implementations that are used to apply customizations to the context or environment.
Spring Boot loads a number of such customizations for use internally from `META-INF/spring.factories`.
There is more than one way to register additional customizations:

- Programmatically, per application, by calling the `addListeners` and `addInitializers` methods on [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) before you run it.
- Declaratively, for all applications, by adding a `META-INF/spring.factories` and packaging a jar file that the applications all use as a library.

[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)会给监听器（即使是在上下文被创建之前就存在的）发送一些特定的[`ApplicationEvents`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/context/event/ApplicationEvents.html)，然后也会注册监听[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)发布的事件的监听器，查看Spring Boot特性章节中的[Section 23.5, “Application events and listeners” ](/spring/spring-boot/reference/features/spring-application#features.spring-application.application-events-and-listeners)可以获取完整列表。

在应用上下文刷新前使用[`EnvironmentPostProcessor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/EnvironmentPostProcessor.html)自定义[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)是可能的，每个实现都需要注册到`META-INF/spring.factories`：

```
org.springframework.boot.EnvironmentPostProcessor=com.example.YourEnvironmentPostProcessor
```

The implementation can load arbitrary files and add them to the [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html).
For instance, the following example loads a YAML configuration file from the classpath:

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

::: tip TIP
The [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) has already been prepared with all the usual property sources that Spring Boot loads by default.
It is therefore possible to get the location of the file from the environment.
The preceding example adds the `custom-resource` property source at the end of the list so that a key defined in any of the usual other locations takes precedence.
A custom implementation may define another order.
:::

::: danger CAUTION
While using [`@PropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/PropertySource.html) on your [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) may seem to be a convenient way to load a custom resource in the [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html), we do not recommend it.
Such property sources are not added to the [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) until the application context is being refreshed.
This is too late to configure certain properties such as `0` and `1` which are read before refresh begins.
:::

## Build an ApplicationContext Hierarchy (Adding a Parent or Root Context) {#howto.application.context-hierarchy}

You can use the [`SpringApplicationBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/builder/SpringApplicationBuilder.html) class to create parent/child [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) hierarchies.
See [Fluent Builder API](/spring/spring-boot/reference/features/spring-application#features.spring-application.fluent-builder-api) in the “Spring Boot Features” section for more information.

## 创建no-web应用 {#howto.application.non-web-application}

Not all Spring applications have to be web applications (or web services).
If you want to execute some code in a `main` method but also bootstrap a Spring application to set up the infrastructure to use, you can use the [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) features of Spring Boot.
A [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) changes its [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) class, depending on whether it thinks it needs a web application or not.
The first thing you can do to help it is to leave server-related dependencies (such as the servlet API) off the classpath.
If you cannot do that (for example, if you run two applications from the same code base) then you can explicitly call `setWebApplicationType(WebApplicationType.NONE)` on your [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) instance or set the `applicationContextClass` property (through the Java API or with external properties).
Application code that you want to run as your business logic can be implemented as a [`CommandLineRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/CommandLineRunner.html) and dropped into the context as a [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) definition.
