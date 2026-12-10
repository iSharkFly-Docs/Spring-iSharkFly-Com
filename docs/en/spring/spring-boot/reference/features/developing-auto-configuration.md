# 创建自己的auto-configuration {#features.developing-auto-configuration}

如果你在一家开发共享库的公司工作，或者你正在开发一个开源或商业库，你可能想要开发自己的自动配置。
自动配置类可以打包在外部jar中，仍然可以被Spring Boot识别。

自动配置可以与”starter”关联，starter提供自动配置代码以及你通常会使用的典型库。
我们首先介绍构建自己的自动配置需要了解的内容，然后转到[创建自定义starter所需的典型步骤](/spring/spring-boot/reference/features/developing-auto-configuration#features.developing-auto-configuration.custom-starter)。

## 理解自动配置的beans {#features.developing-auto-configuration.understanding-auto-configured-beans}

实现自动配置的类使用[`@AutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/AutoConfiguration.html)注解。
该注解本身使用[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)作为元注解，使自动配置成为标准的[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)类。
额外的[`@Conditional`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Conditional.html)注解用于约束自动配置何时应该应用。
通常，自动配置类使用[`@ConditionalOnClass`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnClass.html)和[`@ConditionalOnMissingBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnMissingBean.html)注解。
这确保自动配置仅在找到相关类且你没有声明自己的[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)时才应用。

你可以浏览[`spring-boot-autoconfigure`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot-autoconfigure/src/main/java/org/springframework/boot/autoconfigure)的源代码，查看Spring提供的核心[`@AutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/AutoConfiguration.html)类（参见[`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot-autoconfigure/src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports)文件）。
你也可以查看其他模块中的等效文件，了解它们提供的自动配置。

## 定位自动配置候选者 {#features.developing-auto-configuration.locating-auto-configuration-candidates}

Spring Boot会检查你发布的jar中是否存在`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`文件。
该文件应该列出你的配置类，每行一个类名，如下例所示：

```
com.mycorp.libx.autoconfigure.LibXAutoConfiguration
com.mycorp.libx.autoconfigure.LibXWebAutoConfiguration
```

::: tip 提示
你可以使用`#`字符向imports文件添加注释。
:::

::: tip 提示
在不常见的情况下，如果自动配置类不是顶级类，其类名应该使用`$`将其与包含类分隔开，例如`com.example.Outer$NestedAutoConfiguration`。
:::

::: info 注意
自动配置*只能*通过在imports文件中命名来加载。
确保它们定义在特定的包空间中，并且永远不是组件扫描的目标。
此外，自动配置类不应该启用组件扫描来查找额外的组件。
应该使用特定的[`@Import`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Import.html)注解代替。
:::

如果你的配置需要按特定顺序应用，可以使用[`@AutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/AutoConfiguration.html)注解上的`before`、`beforeName`、`after`和`afterName`属性，或专用的[`@AutoConfigureBefore`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/AutoConfigureBefore.html)和[`@AutoConfigureAfter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/AutoConfigureAfter.html)注解。
例如，如果你提供web特定的配置，你的类可能需要在[`WebMvcAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/autoconfigure/WebMvcAutoConfiguration.html)之后应用。

你也可以使用`@AutoconfigureOrder`注解为那些相互不知道存在的自动配置类提供排序，该注解语义跟常规的[`@Order`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/annotation/Order.html)注解相同，但专为自动配置类提供顺序。

与标准[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)类一样，自动配置类应用的顺序只影响其beans定义的顺序。
这些beans随后创建的顺序不受影响，由每个bean的依赖关系和任何[`@DependsOn`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/DependsOn.html)关系决定。

### 弃用和替换自动配置类 {#features.developing-auto-configuration.locating-auto-configuration-candidates.deprecating}

你可能偶尔需要弃用自动配置类并提供替代方案。
例如，你可能想更改自动配置类所在的包名。

由于自动配置类可能在`before`/`after`排序和`excludes`中被引用，你需要添加一个额外的文件来告诉Spring Boot如何处理替换。
要定义替换，创建一个`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.replacements`文件，指示旧类和新类之间的链接。

例如：

```
com.mycorp.libx.autoconfigure.LibXAutoConfiguration=com.mycorp.libx.autoconfigure.core.LibXAutoConfiguration
```

::: info 注意
`AutoConfiguration.imports`文件也应该更新为*只*引用替换类。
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

这种机制对[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)方法的应用方式不同，因为通常返回类型是条件的目标：在方法上的条件应用之前，JVM将已经加载了该类并可能处理了方法引用，如果该类不存在则会失败。

要处理这种情况，可以使用单独的[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)类来隔离条件，如下例所示：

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

::: tip 提示
如果你使用[`@ConditionalOnClass`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnClass.html)或[`@ConditionalOnMissingClass`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnMissingClass.html)作为元注解的一部分来组合你自己的组合注解，在这种情况下你必须使用`name`，因为引用类的方式不会被处理。
:::

### Bean条件 {#features.developing-auto-configuration.condition-annotations.bean-conditions}

[`@ConditionalOnBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnBean.html)和[`@ConditionalOnMissingBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnMissingBean.html)注解可以根据特定类是否存在决定bean的包含，你可以使用`value`属性指定beans（by type），也可以使用`name`定义beans（by name），`search`属性用于限制搜索beans时需要考虑的[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)层次。

当放置在[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)方法上时，目标类型默认为方法的返回类型，如下例所示：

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

在上面的例子中，如果[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)中还没有包含`SomeService`类型的bean，则会创建`someService` bean。

::: tip TIP
你需要注意bean定义添加的顺序，因为这些条件的计算是基于目前处理内容的。出于这个原因，我们推荐在自动配置类上只使用[`@ConditionalOnBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnBean.html)和[`@ConditionalOnMissingBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnMissingBean.html)注解（即使保证它们在其他用户定义的beans后加载）。
:::

::: info 注意
[`@ConditionalOnBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnBean.html)和[`@ConditionalOnMissingBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnMissingBean.html)不会阻止[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)类的创建。
在类级别使用这些条件与在每个包含的[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)方法上标记注解的唯一区别是，如果条件不匹配，前者会阻止[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)类作为bean注册。
:::

::: tip 提示
声明[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)方法时，在方法的返回类型中尽可能提供多的类型信息。
例如，如果你的bean的具体类实现了一个接口，bean方法的返回类型应该是具体类而不是接口。
在使用bean条件时，在[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)方法中提供尽可能多的类型信息特别重要，因为它们的评估只能依赖于方法签名中可用的类型信息。
:::

### Property条件 {#features.developing-auto-configuration.condition-annotations.property-conditions}

[`@ConditionalOnProperty`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnProperty.html)注解允许根据Spring Environment属性来决定是否包含配置。
使用`prefix`和`name`属性指定应该检查的属性。
默认情况下，任何存在且不等于`false`的属性都会匹配。
还有一个专门为布尔属性设计的[`@ConditionalOnBooleanProperty`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnBooleanProperty.html)注解。
使用这两个注解，你还可以通过使用`havingValue`和`matchIfMissing`属性创建更高级的检查。

如果在`name`属性中给出多个名称，所有属性都必须通过测试才能使条件匹配。

### Resource条件 {#features.developing-auto-configuration.condition-annotations.resource-conditions}

[`@ConditionalOnResource`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnResource.html)注解只在特定资源出现时才会包含配置，可以使用常见的Spring约定命名资源，例如`file:/home/user/test.dat`。

### Web Application条件 {#features.developing-auto-configuration.condition-annotations.web-application-conditions}

[`@ConditionalOnWebApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnWebApplication.html)和[`@ConditionalOnNotWebApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnNotWebApplication.html)注解根据应用是否是web应用来决定是否包含配置。
基于servlet的web应用是任何使用Spring [`WebApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/context/WebApplicationContext.html)、定义了`session`作用域或具有[`ConfigurableWebEnvironment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/context/ConfigurableWebEnvironment.html)的应用。
响应式web应用是任何使用[`ReactiveWebApplicationContext`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/context/reactive/ReactiveWebApplicationContext.html)或具有[`ConfigurableReactiveWebEnvironment`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/context/reactive/ConfigurableReactiveWebEnvironment.html)的应用。

[`@ConditionalOnWarDeployment`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnWarDeployment.html)和[`@ConditionalOnNotWarDeployment`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnNotWarDeployment.html)注解根据应用是否是部署到servlet容器的传统WAR应用来决定是否包含配置。
对于使用嵌入式web服务器运行的应用，此条件不会匹配。

### SpEL表达式条件 {#features.developing-auto-configuration.condition-annotations.spel-conditions}

[`@ConditionalOnExpression`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnExpression.html)注解可以根据[SpEL表达式](https://docs.spring.io/spring-framework/reference/7.0/core/expressions.html)结果来决定是否包含配置。

::: info 注意
在表达式中引用bean会导致该bean在上下文刷新处理的很早期就被初始化。
因此，该bean将不符合后处理（如配置属性绑定）的条件，其状态可能不完整。
:::

## 测试你的自动配置 {#features.developing-auto-configuration.testing}

自动配置可能受到许多因素的影响：用户配置（`@Bean`定义和[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)自定义）、条件评估（特定库的存在）等。
具体来说，每个测试应该创建一个定义明确的[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)，代表这些自定义的组合。
[`ApplicationContextRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/runner/ApplicationContextRunner.html)提供了实现这一目标的好方法。

::: warning 警告
[`ApplicationContextRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/runner/ApplicationContextRunner.html)在native image中运行测试时不起作用。
:::

[`ApplicationContextRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/runner/ApplicationContextRunner.html)通常定义为测试类的字段，用于收集基础的通用配置。
以下示例确保`MyServiceAutoConfiguration`始终被调用：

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

::: tip 提示
如果需要定义多个自动配置，无需排序它们的声明，因为它们的调用顺序与运行应用时完全相同。
:::

每个测试都可以使用runner来表示特定的用例。
例如，下面的示例调用用户配置（`UserConfiguration`）并检查自动配置是否正确回退。
调用`run`提供了一个可以与AssertJ一起使用的回调上下文。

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

也可以轻松自定义[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)，如下例所示：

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

runner也可以用于显示[`ConditionEvaluationReport`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionEvaluationReport.html)。
报告可以在`INFO`或`DEBUG`级别打印。
以下示例展示了如何使用[`ConditionEvaluationReportLoggingListener`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/logging/ConditionEvaluationReportLoggingListener.html)在自动配置测试中打印报告。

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

### 模拟Web上下文 {#features.developing-auto-configuration.testing.simulating-a-web-context}

如果你需要测试仅在servlet或响应式web应用上下文中运行的自动配置，分别使用[`WebApplicationContextRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/runner/WebApplicationContextRunner.html)或[`ReactiveWebApplicationContextRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/runner/ReactiveWebApplicationContextRunner.html)。

### 覆盖Classpath {#features.developing-auto-configuration.testing.overriding-classpath}

也可以测试当特定类和/或包在运行时不存在时会发生什么。
Spring Boot附带了一个[`FilteredClassLoader`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/FilteredClassLoader.html)，可以很容易地被runner使用。
在以下示例中，我们断言如果`MyService`不存在，自动配置会被正确禁用：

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

一个典型的Spring Boot starter包含用于自动配置和自定义给定技术基础设施的代码，我们称之为"acme"。
为了使其易于扩展，可以向环境暴露专用命名空间中的多个配置键。
最后，提供一个单独的"starter"依赖来帮助用户尽可能轻松地开始使用。

具体来说，一个自定义starter可以包含以下内容：

- `acme-spring-boot`模块，包含"acme"的自动配置代码以及使用该功能的任何API。
- `acme-spring-boot-starter`模块，提供对"acme"所需的其他starters、`acme-spring-boot`以及通常有用的其他潜在依赖的依赖。
  简而言之，添加starter应该提供开始使用该库所需的一切。

这种分成两个模块的方式并非必需。
如果"acme"有多种风格、选项或可选功能，那么最好分离自动配置，因为你可以清楚地表达某些功能是可选的这一事实。
此外，你有能力制作一个对这些可选依赖提供见解的starter。
同时，其他人可以只依赖`acme-spring-boot`并用不同的见解制作自己的starter。

如果自动配置相对简单且没有可选功能，将两个模块合并到starter中绝对是一个选择。

如果"acme"有一组工作所需的基本依赖，但你想表达更有见地的观点，那么拥有一个单独的starter是个好选择。

在测试"acme"功能时，你可能需要测试特定的自动配置。
例如，你可以提供一种方法用内存替代品替换外部依赖。
可以按照相同的原则为此目的创建一个单独的测试范围starter。

### 命名 {#features.developing-auto-configuration.custom-starter.naming}

确保为你的starter提供一个合适的命名空间（namespace），模块名不要以`spring-boot`作为开头，尽管使用一个不同的Maven groupId，未来我们可能会为你正在做的自动配置提供官方支持。

根据经验，你应该用starter来命名组合模块。
例如，假设你正在为"acme"创建一个starter，并且你将自动配置模块命名为`acme-spring-boot`，starter命名为`acme-spring-boot-starter`。
如果你只有一个组合两者的模块，将其命名为`acme-spring-boot-starter`。

如果"acme"还有一个测试范围的starter，将其命名为`acme-spring-boot-starter-test`。

### 配置键 {#features.developing-auto-configuration.custom-starter.configuration-keys}

如果你的starter提供配置键，请为它们使用唯一的命名空间。
特别是，不要将你的键包含在Spring Boot使用的命名空间中（如`server`、`management`、`spring`等）。
如果你使用相同的命名空间，我们将来可能会以破坏你模块的方式修改这些命名空间。
根据经验，用你拥有的命名空间为所有键添加前缀（例如`acme`）。

通过为每个属性添加字段Javadoc来确保配置键有文档说明，如下例所示：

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

::: info 注意
你应该只在[`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html)字段Javadoc中使用纯文本，因为它们在添加到JSON之前不会被处理。
:::

如果你将[`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html)与record类一起使用，那么record组件的描述应该通过类级别的Javadoc标签`@param`提供（record类中没有显式的实例字段来放置常规的字段级别Javadoc）。

以下是我们内部遵循的一些规则，以确保描述的一致性：

- 不要以"The"或"A"开头描述。
- 对于`boolean`类型，以"Whether"或"Enable"开头描述。
- 对于基于集合的类型，以"Comma-separated list"开头描述。
- 使用[`Duration`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/time/Duration.html)而不是`long`，并描述默认单位（如果与毫秒不同），例如"If a duration suffix is not specified, seconds will be used"。
- 除非必须在运行时确定，否则不要在描述中提供默认值。

确保[触发元数据生成](/spring/spring-boot/specification/configuration-metadata/annotation-processor)，以便IDE辅助也可用于你的键。
你可能想要检查生成的元数据（`META-INF/spring-configuration-metadata.json`）以确保你的键有正确的文档说明。
在兼容的IDE中使用你自己的starter也是验证元数据质量的好主意。

### 自动配置模块 {#features.developing-auto-configuration.custom-starter.autoconfigure-module}

自动配置模块包含了使用该library需要的任何东西，它可能还包含配置的keys定义（[`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html)）和用于定义组件如何初始化的回调接口。

::: tip TIP
你需要将对该library的依赖标记为可选的，这样在项目中添加该自动配置模块就更容易了。如果你这样做，该library将不会提供，Spring Boot会回退到默认设置。
:::

Spring Boot使用注解处理器在元数据文件（`META-INF/spring-autoconfigure-metadata.properties`）中收集自动配置的条件。
如果该文件存在，它将用于提前过滤不匹配的自动配置，这将改善启动时间。

使用Maven构建时，配置编译器插件（3.12.0或更高版本）将`spring-boot-autoconfigure-processor`添加到注解处理器路径：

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

使用Gradle时，依赖应该在`annotationProcessor`配置中声明，如下例所示：

```gradle
dependencies {
	annotationProcessor "org.springframework.boot:spring-boot-autoconfigure-processor"
}
```

### Starter模块 {#features.developing-auto-configuration.custom-starter.starter-module}

starter实际上是一个空jar。
它的唯一目的是提供使用该库所需的必要依赖。
你可以把它看作是开始所需内容的一个有见地的观点。

starter模块实际是一个空jar，它的目的是提供使用该library所需的必要依赖。不要对添加你的starter的项目做任何假设，如果你正在自动配置的library需要其他starters，一定要提到它。提供一个合适的默认依赖集可能比较困难，特别是存在大量可选依赖时，你应该避免引入任何非必需的依赖。

::: info 注意
无论哪种方式，你的starter必须直接或间接引用核心Spring Boot starter（`spring-boot-starter`）（如果你的starter依赖于另一个starter，则无需添加它）。
如果项目仅使用你的自定义starter创建，Spring Boot的核心功能将通过核心starter的存在而得到尊重。
:::
