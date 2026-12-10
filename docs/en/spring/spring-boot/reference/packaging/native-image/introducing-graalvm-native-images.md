# GraalVM Native Images 介绍 {#packaging.native-image.introducing-graalvm-native-images}

GraalVM Native Images 提供了一种部署和运行 Java 应用程序的新方式。
与 Java 虚拟机相比，Native Images 可以以更小的内存占用和更快的启动时间运行。

它们非常适合使用容器镜像部署的应用程序，尤其是与"函数即服务"（FaaS）平台结合使用时更具吸引力。

与为 JVM 编写的传统应用程序不同，GraalVM Native Image 应用程序需要进行提前处理才能创建可执行文件。
这种提前处理涉及从主入口点静态分析您的应用程序代码。

GraalVM Native Image 是一个完整的、特定于平台的可执行文件。
您不需要附带 Java 虚拟机即可运行 Native Image。

::: tip 提示
如果您只是想开始试验 GraalVM，可以跳转到[开发您的第一个 GraalVM Native 应用程序](/spring/spring-boot/how-to/native-image/developing-your-first-application)部分，稍后再返回本节。
:::

## 与 JVM 部署的主要区别 {#packaging.native-image.introducing-graalvm-native-images.key-differences-with-jvm-deployments}

GraalVM Native Images 是提前生成的这一事实意味着 Native 应用程序和基于 JVM 的应用程序之间存在一些关键区别。
主要区别包括：

- 在构建时从 `main` 入口点对应用程序进行静态分析。
- 创建 Native Image 时无法访问的代码将被移除，不会成为可执行文件的一部分。
- GraalVM 不能直接感知代码中的动态元素，必须告知它关于反射、资源、序列化和动态代理的信息。
- 应用程序类路径在构建时固定，不能更改。
- 没有延迟类加载，可执行文件中附带的所有内容都会在启动时加载到内存中。
- Java 应用程序的某些方面存在一些限制，这些方面没有得到完全支持。

除了这些区别之外，Spring 使用了一个称为 [Spring 提前处理](/spring/spring-boot/reference/packaging/native-image/introducing-graalvm-native-images#packaging.native-image.introducing-graalvm-native-images.understanding-aot-processing)的过程，这会带来进一步的限制。
请确保至少阅读下一节的开头部分以了解这些限制。

::: tip 提示
GraalVM 参考文档的 [Native Image 兼容性指南](https://www.graalvm.org/25/reference-manual/native-image/metadata/Compatibility/)部分提供了关于 GraalVM 限制的更多详细信息。
:::

## 理解 Spring 提前处理 {#packaging.native-image.introducing-graalvm-native-images.understanding-aot-processing}

典型的 Spring Boot 应用程序非常动态，配置在运行时执行。
事实上，Spring Boot 自动配置的概念在很大程度上依赖于对运行时状态的响应来正确配置各种组件。

虽然可以告诉 GraalVM 应用程序的这些动态方面，但这样做会消除静态分析的大部分好处。
因此，当使用 Spring Boot 创建 Native Images 时，会假设一个封闭世界，并限制应用程序的动态方面。

封闭世界假设除了 [GraalVM 本身创建的限制](/spring/spring-boot/reference/packaging/native-image/introducing-graalvm-native-images#packaging.native-image.introducing-graalvm-native-images.key-differences-with-jvm-deployments)之外，还意味着以下限制：

- 应用程序中定义的 Bean 不能在运行时更改，这意味着：

  - Spring [`@Profile`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Profile.html) 注解和特定于配置文件的配置[存在限制](/spring/spring-boot/how-to/aot#howto.aot.conditions)。
  - 不支持根据 Bean 是否创建而改变的属性（例如，[`@ConditionalOnProperty`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnProperty.html) 和 `.enabled` 属性）。

当这些限制到位时，Spring 就可以在构建时执行提前处理并生成 GraalVM 可以使用的额外资源。
经过 Spring AOT 处理的应用程序通常会生成：

- Java 源代码

- 字节码（用于动态代理等）

- `0` 中的 GraalVM JSON 提示文件：

  - 资源提示（`resource-config.json`）
  - 反射提示（`reflect-config.json`）
  - 序列化提示（`serialization-config.json`）
  - Java 代理提示（`proxy-config.json`）
  - JNI 提示（`jni-config.json`）

如果生成的提示不够用，您还可以[提供自己的提示](/spring/spring-boot/reference/packaging/native-image/advanced-topics#packaging.native-image.advanced.custom-hints)。

### 代码生成 {#packaging.native-image.introducing-graalvm-native-images.understanding-aot-processing.source-code-generation}

Spring 应用程序由 Spring Bean 组成。
在内部，Spring Framework 使用两个不同的概念来管理 Bean。
Bean 实例是已创建并可以注入到其他 Bean 中的实际实例。
Bean 定义用于定义 Bean 的属性以及如何创建其实例。

如果我们以一个典型的 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类为例：

```java
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyConfiguration {

	@Bean
	public MyBean myBean() {
		return new MyBean();
	}

}
```

Bean 定义是通过解析 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类并找到 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法来创建的。
在上面的示例中，我们为一个名为 `myBean` 的单例 Bean 定义了一个 [`BeanDefinition`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/config/BeanDefinition.html)。
我们还为 `MyConfiguration` 类本身创建了一个 [`BeanDefinition`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/config/BeanDefinition.html)。

当需要 `myBean` 实例时，Spring 知道它必须调用 `myBean()` 方法并使用结果。
在 JVM 上运行时，[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类解析在应用程序启动时发生，[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法使用反射调用。

在创建 Native Image 时，Spring 以不同的方式运行。
它不是在运行时解析 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类并生成 Bean 定义，而是在构建时执行此操作。
一旦发现了 Bean 定义，它们就会被处理并转换为可以被 GraalVM 编译器分析的源代码。

Spring AOT 过程会将上面的配置类转换为如下代码：

```java
import org.springframework.beans.factory.aot.BeanInstanceSupplier;
import org.springframework.beans.factory.config.BeanDefinition;
import org.springframework.beans.factory.support.RootBeanDefinition;

/**
 * Bean definitions for {@link MyConfiguration}.
 */
@SuppressWarnings("javadoc")
public class MyConfiguration__BeanDefinitions {

	/**
	 * Get the bean definition for 'myConfiguration'.
	 */
	public static BeanDefinition getMyConfigurationBeanDefinition() {
		Class<?> beanType = MyConfiguration.class;
		RootBeanDefinition beanDefinition = new RootBeanDefinition(beanType);
		beanDefinition.setInstanceSupplier(MyConfiguration::new);
		return beanDefinition;
	}

	/**
	 * Get the bean instance supplier for 'myBean'.
	 */
	private static BeanInstanceSupplier<MyBean> getMyBeanInstanceSupplier() {
		return BeanInstanceSupplier.<MyBean>forFactoryMethod(MyConfiguration.class, "myBean")
			.withGenerator((registeredBean) -> registeredBean.getBeanFactory().getBean(MyConfiguration.class).myBean());
	}

	/**
	 * Get the bean definition for 'myBean'.
	 */
	public static BeanDefinition getMyBeanBeanDefinition() {
		Class<?> beanType = MyBean.class;
		RootBeanDefinition beanDefinition = new RootBeanDefinition(beanType);
		beanDefinition.setInstanceSupplier(getMyBeanInstanceSupplier());
		return beanDefinition;
	}

}
```

::: info 注意
生成的确切代码可能会因您的 Bean 定义的性质而有所不同。
:::

您可以看到，上面生成的代码创建了与 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类等效的 Bean 定义，但以 GraalVM 可以理解的直接方式。

有一个 `myConfiguration` Bean 的 Bean 定义，还有一个 `myBean` 的 Bean 定义。
当需要 `myBean` 实例时，会调用 [`BeanInstanceSupplier`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/aot/BeanInstanceSupplier.html)。
这个 supplier 将在 `myConfiguration` Bean 上调用 `myBean()` 方法。

::: info 注意
在 Spring AOT 处理期间，您的应用程序会启动到 Bean 定义可用的程度。
在 AOT 处理阶段不会创建 Bean 实例。
:::

Spring AOT 将为您所有的 Bean 定义生成类似的代码。
当需要 Bean 后处理时（例如，调用 [`@Autowired`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Autowired.html) 方法），它也会生成代码。
还会生成一个 [`ApplicationContextInitializer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContextInitializer.html)，当 AOT 处理的应用程序实际运行时，Spring Boot 将使用它来初始化 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)。

::: tip 提示
虽然 AOT 生成的源代码可能很冗长，但它相当可读，在调试应用程序时会很有帮助。
使用 Maven 时，生成的源文件可以在 `target/spring-aot/main/sources` 中找到，使用 Gradle 时在 `build/generated/aotSources` 中找到。
:::

### 提示文件生成 {#packaging.native-image.introducing-graalvm-native-images.understanding-aot-processing.hint-file-generation}

除了生成源文件之外，Spring AOT 引擎还会生成 GraalVM 使用的提示文件。
提示文件包含 JSON 数据，描述 GraalVM 应该如何处理它无法通过直接检查代码来理解的内容。

例如，您可能在私有方法上使用 Spring 注解。
即使在 GraalVM 上，Spring 也需要使用反射来调用私有方法。
当出现这种情况时，Spring 可以编写反射提示，以便 GraalVM 知道即使私有方法没有被直接调用，它仍然需要在 Native Image 中可用。

提示文件生成在 `META-INF/native-image` 下，GraalVM 会自动拾取它们。

::: tip 提示
使用 Maven 时，生成的提示文件可以在 `target/spring-aot/main/resources` 中找到，使用 Gradle 时在 `build/generated/aotResources` 中找到。
:::

### 代理类生成 {#packaging.native-image.introducing-graalvm-native-images.understanding-aot-processing.proxy-class-generation}

Spring 有时需要生成代理类来为您编写的代码增强额外的功能。
为此，它使用 cglib 库直接生成字节码。

当应用程序在 JVM 上运行时，代理类会在应用程序运行时动态生成。
在创建 Native Image 时，这些代理需要在构建时创建，以便 GraalVM 可以包含它们。

::: info 注意
与源代码生成不同，生成的字节码在调试应用程序时并不是特别有用。
但是，如果您需要使用 `javap` 等工具检查 `.class` 文件的内容，可以在 Maven 的 `target/spring-aot/main/classes` 或 Gradle 的 `build/generated/aotClasses` 中找到它们。
:::
