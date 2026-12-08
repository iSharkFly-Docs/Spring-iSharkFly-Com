# 创建自己的auto-configuration {#features.developing-auto-configuration}

If you work in a company that develops shared libraries, or if you work on an open-source or commercial library, you might want to develop your own auto-configuration.
Auto-configuration classes can be bundled in external jars and still be picked up by Spring Boot.

Auto-configuration can be associated to a “starter” that provides the auto-configuration code as well as the typical libraries that you would use with it.
We first cover what you need to know to build your own auto-configuration and then we move on to the [typical steps required to create a custom starter](/spring/spring-boot/reference/features/developing-auto-configuration#features.developing-auto-configuration.custom-starter).

## 理解自动配置的beans {#features.developing-auto-configuration.understanding-auto-configured-beans}

Classes that implement auto-configuration are annotated with [`@AutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/AutoConfiguration.html).
This annotation itself is meta-annotated with [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html), making auto-configurations standard [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) classes.
Additional [`@Conditional`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Conditional.html) annotations are used to constrain when the auto-configuration should apply.
Usually, auto-configuration classes use [`@ConditionalOnClass`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnClass.html) and [`@ConditionalOnMissingBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnMissingBean.html) annotations.
This ensures that auto-configuration applies only when relevant classes are found and when you have not declared your own [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html).

You can browse the source code of [`spring-boot-autoconfigure`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot-autoconfigure/src/main/java/org/springframework/boot/autoconfigure) to see the core [`@AutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/AutoConfiguration.html) classes that Spring provides (see the [`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot-autoconfigure/src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports) file).
You can also look at the equivalent file in other modules to see the auto-configurations that they provide.

## 定位自动配置候选者 {#features.developing-auto-configuration.locating-auto-configuration-candidates}

Spring Boot checks for the presence of a `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` file within your published jar.
The file should list your configuration classes, with one class name per line, as shown in the following example:

```
com.mycorp.libx.autoconfigure.LibXAutoConfiguration
com.mycorp.libx.autoconfigure.LibXWebAutoConfiguration
```

::: tip TIP
You can add comments to the imports file using the `#` character.
:::

::: tip TIP
In the unusual case that an auto-configuration class is not a top-level class, its class name should use `$` to separate it from its containing class, for example `com.example.Outer$NestedAutoConfiguration`.
:::

::: info NOTE
Auto-configurations must be loaded *only* by being named in the imports file.
Make sure that they are defined in a specific package space and that they are never the target of component scanning.
Furthermore, auto-configuration classes should not enable component scanning to find additional components.
Specific [`@Import`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Import.html) annotations should be used instead.
:::

If your configuration needs to be applied in a specific order, you can use the `before`, `beforeName`, `after` and `afterName` attributes on the [`@AutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/AutoConfiguration.html) annotation or the dedicated [`@AutoConfigureBefore`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/AutoConfigureBefore.html) and [`@AutoConfigureAfter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/AutoConfigureAfter.html) annotations.
For example, if you provide web-specific configuration, your class may need to be applied after [`WebMvcAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/autoconfigure/WebMvcAutoConfiguration.html).

你也可以使用`@AutoconfigureOrder`注解为那些相互不知道存在的自动配置类提供排序，该注解语义跟常规的[`@Order`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/annotation/Order.html)注解相同，但专为自动配置类提供顺序。

As with standard [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) classes, the order in which auto-configuration classes are applied only affects the order in which their beans are defined.
The order in which those beans are subsequently created is unaffected and is determined by each bean’s dependencies and any [`@DependsOn`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/DependsOn.html) relationships.

### Deprecating and Replacing Auto-configuration Classes {#features.developing-auto-configuration.locating-auto-configuration-candidates.deprecating}

You may need to occasionally deprecate auto-configuration classes and offer an alternative.
For example, you may want to change the package name where your auto-configuration class resides.

Since auto-configuration classes may be referenced in `before`/`after` ordering and `excludes`, you’ll need to add an additional file that tells Spring Boot how to deal with replacements.
To define replacements, create a `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.replacements` file indicating the link between the old class and the new one.

For example:

```
com.mycorp.libx.autoconfigure.LibXAutoConfiguration=com.mycorp.libx.autoconfigure.core.LibXAutoConfiguration
```

::: info NOTE
The `AutoConfiguration.imports` file should also be updated to *only* reference the replacement class.
:::

## 条件注解 {#features.developing-auto-configuration.condition-annotations}

你几乎总是需要在自己的自动配置类里添加一个或更多的[`@Conditional`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Conditional.html)注解。[`@ConditionalOnMissingBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnMissingBean.html)注解是一个常见的示例，开发者可以用它覆盖自动配置类提供的默认行为。

Spring Boot包含很多[`@Conditional`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Conditional.html)注解，你可以在自己的代码中通过注解[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)类或单独的[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)方法来重用它们。

- [Class Conditions](/spring/spring-boot/reference/features/developing-auto-configuration#features.developing-auto-configuration.condition-annotations.class-conditions)
- [Bean Conditions](/spring/spring-boot/reference/features/developing-auto-configuration#features.developing-auto-configuration.condition-annotations.bean-conditions)
- [Property Conditions](/spring/spring-boot/reference/features/developing-auto-configuration#features.developing-auto-configuration.condition-annotations.property-conditions)
- [Resource Conditions](/spring/spring-boot/reference/features/developing-auto-configuration#features.developing-auto-configuration.condition-annotations.resource-conditions)
- [Web Application Conditions](/spring/spring-boot/reference/features/developing-auto-configuration#features.developing-auto-configuration.condition-annotations.web-application-conditions)
- [SpEL Expression Conditions](/spring/spring-boot/reference/features/developing-auto-configuration#features.developing-auto-configuration.condition-annotations.spel-conditions)

### Class条件 {#features.developing-auto-configuration.condition-annotations.class-conditions}

[`@ConditionalOnClass`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnClass.html)和[`@ConditionalOnMissingClass`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnMissingClass.html)注解可以根据特定类是否出现来决定配置的包含，由于注解元数据是使用[ASM](https://asm.ow2.io/)来解析的，所以你可以使用`value`属性来引用真正的类，即使该类没有出现在运行应用的classpath下，也可以使用`name`属性如果你倾向于使用字符串作为类名。

This mechanism does not apply the same way to [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) methods where typically the return type is the target of the condition: before the condition on the method applies, the JVM will have loaded the class and potentially processed method references which will fail if the class is not present.

To handle this scenario, a separate [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) class can be used to isolate the condition, as shown in the following example:

::: code-group
```java [Java]
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@AutoConfiguration
// Some conditions ...
public final class MyAutoConfiguration {

	// Auto-configured beans ...

	@Configuration(proxyBeanMethods = false)
	@ConditionalOnClass(SomeService.class)
	static class SomeServiceConfiguration {

		@Bean
		@ConditionalOnMissingBean
		SomeService someService() {
			return new SomeService();
		}

	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.AutoConfiguration
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@AutoConfiguration
// Some conditions ...
class MyAutoConfiguration {

	// Auto-configured beans ...
	@Configuration(proxyBeanMethods = false)
	@ConditionalOnClass(SomeService::class)
	class SomeServiceConfiguration {

		@Bean
		@ConditionalOnMissingBean
		fun someService(): SomeService {
			return SomeService()
		}

	}

}
```
:::

::: tip TIP
If you use [`@ConditionalOnClass`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnClass.html) or [`@ConditionalOnMissingClass`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnMissingClass.html) as a part of a meta-annotation to compose your own composed annotations, you must use `name` as referring to the class in such a case is not handled.
:::

### Bean条件 {#features.developing-auto-configuration.condition-annotations.bean-conditions}

[`@ConditionalOnBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnBean.html)和[`@ConditionalOnMissingBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnMissingBean.html)注解可以根据特定类是否存在决定bean的包含，你可以使用`value`属性指定beans（by type），也可以使用`name`定义beans（by name），`search`属性用于限制搜索beans时需要考虑的[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)层次。

When placed on a [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) method, the target type defaults to the return type of the method, as shown in the following example:

::: code-group
```java [Java]
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;

@AutoConfiguration
public final class MyAutoConfiguration {

	@Bean
	@ConditionalOnMissingBean
	SomeService someService() {
		return new SomeService();
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.AutoConfiguration
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean
import org.springframework.context.annotation.Bean

@AutoConfiguration
class MyAutoConfiguration {

	@Bean
	@ConditionalOnMissingBean
	fun someService(): SomeService {
		return SomeService()
	}

}
```
:::

In the preceding example, the `someService` bean is going to be created if no bean of type `SomeService` is already contained in the [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html).

::: tip TIP
你需要注意bean定义添加的顺序，因为这些条件的计算是基于目前处理内容的。出于这个原因，我们推荐在自动配置类上只使用[`@ConditionalOnBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnBean.html)和[`@ConditionalOnMissingBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnMissingBean.html)注解（即使保证它们在其他用户定义的beans后加载）。
:::

::: info NOTE
[`@ConditionalOnBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnBean.html) and [`@ConditionalOnMissingBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnMissingBean.html) do not prevent [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) classes from being created.
The only difference between using these conditions at the class level and marking each contained [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) method with the annotation is that the former prevents registration of the [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) class as a bean if the condition does not match.
:::

::: tip TIP
When declaring a [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) method, provide as much type information as possible in the method’s return type.
For example, if your bean’s concrete class implements an interface the bean method’s return type should be the concrete class and not the interface.
Providing as much type information as possible in [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) methods is particularly important when using bean conditions as their evaluation can only rely upon to type information that is available in the method signature.
:::

### Property条件 {#features.developing-auto-configuration.condition-annotations.property-conditions}

The [`@ConditionalOnProperty`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnProperty.html) annotation lets configuration be included based on a Spring Environment property.
Use the `prefix` and `name` attributes to specify the property that should be checked.
By default, any property that exists and is not equal to `false` is matched.
There is also a dedicated [`@ConditionalOnBooleanProperty`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnBooleanProperty.html) annotation specifically made for boolean properties.
With both annotations you can also create more advanced checks by using the `havingValue` and `matchIfMissing` attributes.

If multiple names are given in the `name` attribute, all of the properties have to pass the test for the condition to match.

### Resource条件 {#features.developing-auto-configuration.condition-annotations.resource-conditions}

[`@ConditionalOnResource`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnResource.html)注解只在特定资源出现时才会包含配置，可以使用常见的Spring约定命名资源，例如`file:/home/user/test.dat`。

### Web Application条件 {#features.developing-auto-configuration.condition-annotations.web-application-conditions}

The [`@ConditionalOnWebApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnWebApplication.html) and [`@ConditionalOnNotWebApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnNotWebApplication.html) annotations let configuration be included depending on whether the application is a web application.
A servlet-based web application is any application that uses a Spring [`WebApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/context/WebApplicationContext.html), defines a `session` scope, or has a [`ConfigurableWebEnvironment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/context/ConfigurableWebEnvironment.html).
A reactive web application is any application that uses a [`ReactiveWebApplicationContext`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/context/reactive/ReactiveWebApplicationContext.html), or has a [`ConfigurableReactiveWebEnvironment`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/context/reactive/ConfigurableReactiveWebEnvironment.html).

The [`@ConditionalOnWarDeployment`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnWarDeployment.html) and [`@ConditionalOnNotWarDeployment`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnNotWarDeployment.html) annotations let configuration be included depending on whether the application is a traditional WAR application that is deployed to a servlet container.
This condition will not match for applications that are run with an embedded web server.

### SpEL表达式条件 {#features.developing-auto-configuration.condition-annotations.spel-conditions}

[`@ConditionalOnExpression`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnExpression.html)注解可以根据[SpEL表达式](https://docs.spring.io/spring-framework/reference/7.0/core/expressions.html)结果来决定是否包含配置。

::: info NOTE
Referencing a bean in the expression will cause that bean to be initialized very early in context refresh processing.
As a result, the bean won’t be eligible for post-processing (such as configuration properties binding) and its state may be incomplete.
:::

## Testing your Auto-configuration {#features.developing-auto-configuration.testing}

An auto-configuration can be affected by many factors: user configuration (`@Bean` definition and [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) customization), condition evaluation (presence of a particular library), and others.
Concretely, each test should create a well defined [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) that represents a combination of those customizations.
[`ApplicationContextRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/runner/ApplicationContextRunner.html) provides a great way to achieve that.

::: warning WARNING
[`ApplicationContextRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/runner/ApplicationContextRunner.html) doesn’t work when running the tests in a native image.
:::

[`ApplicationContextRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/runner/ApplicationContextRunner.html) is usually defined as a field of the test class to gather the base, common configuration.
The following example makes sure that `MyServiceAutoConfiguration` is always invoked:

::: code-group
```java [Java]
private final ApplicationContextRunner contextRunner = new ApplicationContextRunner()
	.withConfiguration(AutoConfigurations.of(MyServiceAutoConfiguration.class));
```

```kotlin [Kotlin]
val contextRunner = ApplicationContextRunner()
	.withConfiguration(AutoConfigurations.of(MyServiceAutoConfiguration::class.java))
```
:::

::: tip TIP
If multiple auto-configurations have to be defined, there is no need to order their declarations as they are invoked in the exact same order as when running the application.
:::

Each test can use the runner to represent a particular use case.
For instance, the sample below invokes a user configuration (`UserConfiguration`) and checks that the auto-configuration backs off properly.
Invoking `run` provides a callback context that can be used with AssertJ.

::: code-group
```java [Java]
@Test
void defaultServiceBacksOff() {
	this.contextRunner.withUserConfiguration(UserConfiguration.class).run((context) -> {
		assertThat(context).hasSingleBean(MyService.class);
		assertThat(context).getBean("myCustomService").isSameAs(context.getBean(MyService.class));
	});
}

@Configuration(proxyBeanMethods = false)
static class UserConfiguration {

	@Bean
	MyService myCustomService() {
		return new MyService("mine");
	}

}
```

```kotlin [Kotlin]
@Test
fun defaultServiceBacksOff() {
	contextRunner.withUserConfiguration(UserConfiguration::class.java)
		.run { context: AssertableApplicationContext ->
			assertThat(context).hasSingleBean(MyService::class.java)
			assertThat(context).getBean("myCustomService")
				.isSameAs(context.getBean(MyService::class.java))
		}
}

@Configuration(proxyBeanMethods = false)
internal class UserConfiguration {

	@Bean
	fun myCustomService(): MyService {
		return MyService("mine")
	}

}
```
:::

It is also possible to easily customize the [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html), as shown in the following example:

::: code-group
```java [Java]
@Test
void serviceNameCanBeConfigured() {
	this.contextRunner.withPropertyValues("user.name=test123").run((context) -> {
		assertThat(context).hasSingleBean(MyService.class);
		assertThat(context.getBean(MyService.class).getName()).isEqualTo("test123");
	});
}
```

```kotlin [Kotlin]
@Test
fun serviceNameCanBeConfigured() {
	contextRunner.withPropertyValues("user.name=test123").run { context: AssertableApplicationContext ->
		assertThat(context).hasSingleBean(MyService::class.java)
		assertThat(context.getBean(MyService::class.java).name).isEqualTo("test123")
	}
}
```
:::

The runner can also be used to display the [`ConditionEvaluationReport`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionEvaluationReport.html).
The report can be printed at `INFO` or `DEBUG` level.
The following example shows how to use the [`ConditionEvaluationReportLoggingListener`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/logging/ConditionEvaluationReportLoggingListener.html) to print the report in auto-configuration tests.

::: code-group
```java [Java]
import org.junit.jupiter.api.Test;

import org.springframework.boot.autoconfigure.logging.ConditionEvaluationReportLoggingListener;
import org.springframework.boot.logging.LogLevel;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

class MyConditionEvaluationReportingTests {

	@Test
	void autoConfigTest() {
		new ApplicationContextRunner()
			.withInitializer(ConditionEvaluationReportLoggingListener.forLogLevel(LogLevel.INFO))
			.run((context) -> {
				// Test something...
			});
	}

}
```

```kotlin [Kotlin]
import org.junit.jupiter.api.Test
import org.springframework.boot.autoconfigure.logging.ConditionEvaluationReportLoggingListener
import org.springframework.boot.logging.LogLevel
import org.springframework.boot.test.context.assertj.AssertableApplicationContext
import org.springframework.boot.test.context.runner.ApplicationContextRunner

@Suppress("UNUSED_ANONYMOUS_PARAMETER")
class MyConditionEvaluationReportingTests {

	@Test
	fun autoConfigTest() {
		ApplicationContextRunner()
			.withInitializer(ConditionEvaluationReportLoggingListener.forLogLevel(LogLevel.INFO))
			.run { context: AssertableApplicationContext? ->
				// Test something...
			}
	}

}
```
:::

### Simulating a Web Context {#features.developing-auto-configuration.testing.simulating-a-web-context}

If you need to test an auto-configuration that only operates in a servlet or reactive web application context, use the [`WebApplicationContextRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/runner/WebApplicationContextRunner.html) or [`ReactiveWebApplicationContextRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/runner/ReactiveWebApplicationContextRunner.html) respectively.

### Overriding the Classpath {#features.developing-auto-configuration.testing.overriding-classpath}

It is also possible to test what happens when a particular class and/or package is not present at runtime.
Spring Boot ships with a [`FilteredClassLoader`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/FilteredClassLoader.html) that can easily be used by the runner.
In the following example, we assert that if `MyService` is not present, the auto-configuration is properly disabled:

::: code-group
```java [Java]
@Test
void serviceIsIgnoredIfLibraryIsNotPresent() {
	this.contextRunner.withClassLoader(new FilteredClassLoader(MyService.class))
		.run((context) -> assertThat(context).doesNotHaveBean("myService"));
}
```

```kotlin [Kotlin]
@Test
fun serviceIsIgnoredIfLibraryIsNotPresent() {
	contextRunner.withClassLoader(FilteredClassLoader(MyService::class.java))
		.run { context: AssertableApplicationContext? ->
			assertThat(context).doesNotHaveBean("myService")
		}
}
```
:::

## 创建自己的starter {#features.developing-auto-configuration.custom-starter}

A typical Spring Boot starter contains code to auto-configure and customize the infrastructure of a given technology, let’s call that "acme".
To make it easily extensible, a number of configuration keys in a dedicated namespace can be exposed to the environment.
Finally, a single "starter" dependency is provided to help users get started as easily as possible.

Concretely, a custom starter can contain the following:

- The `acme-spring-boot` module that contains the auto-configuration code for "acme" as well as any API to use the feature.
- The `acme-spring-boot-starter` module that provides a dependency to the other starters required by "acme", `acme-spring-boot`, and potentially additional dependencies that are typically useful.
  In a nutshell, adding the starter should provide everything needed to start using that library.

This separation in two modules is in no way necessary.
If "acme" has several flavors, options or optional features, then it is better to separate the auto-configuration as you can clearly express the fact some features are optional.
Besides, you have the ability to craft a starter that provides an opinion about those optional dependencies.
At the same time, others can rely only on `acme-spring-boot` and craft their own starter with different opinions.

If the auto-configuration is relatively straightforward and does not have optional features, merging the two modules in the starter is definitely an option.

If "acme" has a basic set of dependencies that are required to work, but you want to express a more opinionated view, then having a separate starter is a good option.

When testing "acme" features, you may need test-specific auto-configurations.
For example, you could offer a way to replace external dependencies with in-memory alternatives.
A separate test-scoped starter can be created for this purpose, following the same principles.

### 命名 {#features.developing-auto-configuration.custom-starter.naming}

确保为你的starter提供一个合适的命名空间（namespace），模块名不要以`spring-boot`作为开头，尽管使用一个不同的Maven groupId，未来我们可能会为你正在做的自动配置提供官方支持。

As a rule of thumb, you should name a combined module after the starter.
For example, assume that you are creating a starter for "acme" and that you name the auto-configure module `acme-spring-boot` and the starter `acme-spring-boot-starter`.
If you only have one module that combines the two, name it `acme-spring-boot-starter`.

If "acme" also has a test-scoped starter, name it `acme-spring-boot-starter-test`.

### Configuration keys {#features.developing-auto-configuration.custom-starter.configuration-keys}

If your starter provides configuration keys, use a unique namespace for them.
In particular, do not include your keys in the namespaces that Spring Boot uses (such as `server`, `management`, `spring`, and so on).
If you use the same namespace, we may modify these namespaces in the future in ways that break your modules.
As a rule of thumb, prefix all your keys with a namespace that you own (for example `acme`).

Make sure that configuration keys are documented by adding field Javadoc for each property, as shown in the following example:

::: code-group
```java [Java]
import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("acme")
public class AcmeProperties {

	/**
	 * Whether to check the location of acme resources.
	 */
	private boolean checkLocation = true;

	/**
	 * Timeout for establishing a connection to the acme server.
	 */
	private Duration loginTimeout = Duration.ofSeconds(3);

	public boolean isCheckLocation() {
		return this.checkLocation;
	}

	public void setCheckLocation(boolean checkLocation) {
		this.checkLocation = checkLocation;
	}

	public Duration getLoginTimeout() {
		return this.loginTimeout;
	}

	public void setLoginTimeout(Duration loginTimeout) {
		this.loginTimeout = loginTimeout;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties
import java.time.Duration

@ConfigurationProperties("acme")
class AcmeProperties(

	/**
	 * Whether to check the location of acme resources.
	 */
	var isCheckLocation: Boolean = true,

	/**
	 * Timeout for establishing a connection to the acme server.
	 */
	var loginTimeout:Duration = Duration.ofSeconds(3))
```
:::

::: info NOTE
You should only use plain text with [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) field Javadoc, since they are not processed before being added to the JSON.
:::

If you use [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) with record class then record components' descriptions should be provided via class-level Javadoc tag `@param` (there are no explicit instance fields in record classes to put regular field-level Javadocs on).

Here are some rules we follow internally to make sure descriptions are consistent:

- Do not start the description by "The" or "A".
- For `boolean` types, start the description with "Whether" or "Enable".
- For collection-based types, start the description with "Comma-separated list"
- Use [`Duration`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/time/Duration.html) rather than `long` and describe the default unit if it differs from milliseconds, such as "If a duration suffix is not specified, seconds will be used".
- Do not provide the default value in the description unless it has to be determined at runtime.

Make sure to [trigger meta-data generation](/spring/spring-boot/specification/configuration-metadata/annotation-processor) so that IDE assistance is available for your keys as well.
You may want to review the generated metadata (`META-INF/spring-configuration-metadata.json`) to make sure your keys are properly documented.
Using your own starter in a compatible IDE is also a good idea to validate that quality of the metadata.

### 自动配置模块 {#features.developing-auto-configuration.custom-starter.autoconfigure-module}

自动配置模块包含了使用该library需要的任何东西，它可能还包含配置的keys定义（[`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html)）和用于定义组件如何初始化的回调接口。

::: tip TIP
你需要将对该library的依赖标记为可选的，这样在项目中添加该自动配置模块就更容易了。如果你这样做，该library将不会提供，Spring Boot会回退到默认设置。
:::

Spring Boot uses an annotation processor to collect the conditions on auto-configurations in a metadata file (`META-INF/spring-autoconfigure-metadata.properties`).
If that file is present, it is used to eagerly filter auto-configurations that do not match, which will improve startup time.

When building with Maven, configure the compiler plugin (3.12.0 or later) to add `spring-boot-autoconfigure-processor` to the annotation processor paths:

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
							<artifactId>spring-boot-autoconfigure-processor</artifactId>
						</path>
					</annotationProcessorPaths>
				</configuration>
			</plugin>
		</plugins>
	</build>
</project>
```

With Gradle, the dependency should be declared in the `annotationProcessor` configuration, as shown in the following example:

```gradle
dependencies {
	annotationProcessor "org.springframework.boot:spring-boot-autoconfigure-processor"
}
```

### Starter模块 {#features.developing-auto-configuration.custom-starter.starter-module}

The starter is really an empty jar.
Its only purpose is to provide the necessary dependencies to work with the library.
You can think of it as an opinionated view of what is required to get started.

starter模块实际是一个空jar，它的目的是提供使用该library所需的必要依赖。不要对添加你的starter的项目做任何假设，如果你正在自动配置的library需要其他starters，一定要提到它。提供一个合适的默认依赖集可能比较困难，特别是存在大量可选依赖时，你应该避免引入任何非必需的依赖。

::: info NOTE
Either way, your starter must reference the core Spring Boot starter (`spring-boot-starter`) directly or indirectly (there is no need to add it if your starter relies on another starter).
If a project is created with only your custom starter, Spring Boot’s core features will be honoured by the presence of the core starter.
:::
