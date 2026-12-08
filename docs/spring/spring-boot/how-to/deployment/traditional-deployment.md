# 传统部署 {#howto.traditional-deployment}

Spring Boot 支持传统部署方式以及更现代的部署形式。
本节回答有关传统部署的常见问题。

## 创建可部署的 War 文件 {#howto.traditional-deployment.war}

::: warning 警告
由于 Spring WebFlux 并不严格依赖 servlet API，且应用程序默认部署在嵌入式 Reactor Netty 服务器上，因此 WebFlux 应用程序不支持 War 部署。
:::

生成可部署 war 文件的第一步是提供一个 [`SpringBootServletInitializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/servlet/support/SpringBootServletInitializer.html) 子类并重写其 `configure` 方法。
这样做可以利用 Spring Framework 的 servlet 3.0 支持，并允许您在 servlet 容器启动应用程序时对其进行配置。
通常，您应该更新应用程序的主类以扩展 [`SpringBootServletInitializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/servlet/support/SpringBootServletInitializer.html)，如下例所示：

::: code-group
```java [Java]
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer;

@SpringBootApplication
public class MyApplication extends SpringBootServletInitializer {

	@Override
	protected SpringApplicationBuilder configure(SpringApplicationBuilder application) {
		return application.sources(MyApplication.class);
	}

	public static void main(String[] args) {
		SpringApplication.run(MyApplication.class, args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.builder.SpringApplicationBuilder
import org.springframework.boot.runApplication
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer

@SpringBootApplication
class MyApplication : SpringBootServletInitializer() {

	override fun configure(application: SpringApplicationBuilder): SpringApplicationBuilder {
		return application.sources(MyApplication::class.java)
	}

}

fun main(args: Array<String>) {
	runApplication<MyApplication>(*args)
}
```
:::

下一步是更新您的构建配置，使项目生成 war 文件而不是 jar 文件。
如果您使用 Maven 和 `spring-boot-starter-parent`（它会为您配置 Maven 的 war 插件），您只需要修改 `pom.xml` 将打包方式更改为 war，如下所示：

```xml
<packaging>war</packaging>
```

如果您使用 Gradle，您需要修改 `build.gradle` 以将 war 插件应用到项目中，如下所示：

```gradle
apply plugin: 'war'
```

该过程的最后一步是确保嵌入式 servlet 容器不会干扰 war 文件部署到的 servlet 容器。

对于 Maven，您需要将嵌入式 servlet 容器依赖项标记为 `provided`。
例如：

```xml
<dependencies>
	<!-- ... -->
	<dependency>
		<groupId>org.springframework.boot</groupId>
		<artifactId>spring-boot-starter-tomcat</artifactId>
		<scope>provided</scope>
	</dependency>
	<!-- ... -->
</dependencies>
```

如果您使用 Gradle，您只需要将运行时依赖项移动到 `providedRuntime` 配置中。
例如：

```gradle
dependencies {
	// ...
	providedRuntime 'org.springframework.boot:spring-boot-starter-tomcat-runtime'
	// ...
}
```

::: tip 提示
`providedRuntime` 比 Gradle 的 `compileOnly` 配置更可取。
除其他限制外，`compileOnly` 依赖项不在测试类路径上，因此任何基于 Web 的集成测试都会失败。
:::

如果您使用 Spring Boot [构建工具插件](/spring/spring-boot/build-tool-plugin/)，将嵌入式 servlet 容器依赖项标记为 provided 会生成一个可执行的 war 文件，其中 provided 依赖项打包在 `lib-provided` 目录中。
这意味着，除了可以部署到 servlet 容器之外，您还可以在命令行上使用 `java -jar` 运行您的应用程序。

## 将现有应用程序转换为 Spring Boot {#howto.traditional-deployment.convert-existing-application}

要将现有的非 Web Spring 应用程序转换为 Spring Boot 应用程序，请替换创建 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 的代码，并将其替换为对 [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 或 [`SpringApplicationBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/builder/SpringApplicationBuilder.html) 的调用。
Spring MVC Web 应用程序通常适合先创建一个可部署的 war 应用程序，然后再将其迁移为可执行的 war 或 jar。

要通过扩展 [`SpringBootServletInitializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/servlet/support/SpringBootServletInitializer.html)（例如，在名为 `Application` 的类中）并添加 Spring Boot [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) 注解来创建可部署的 war，请使用类似于以下示例所示的代码：

::: code-group
```java [Java]

```

```kotlin [Kotlin]

```
:::

请记住，无论您在 `sources` 中放入什么，它都只是一个 Spring [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)。
通常，任何已经可以工作的东西在这里也应该可以工作。
可能有一些 bean 您可以稍后删除，让 Spring Boot 为它们提供自己的默认值，但在您需要这样做之前，应该能够让某些东西先运行起来。

静态资源可以移动到类路径根目录中的 `/public`（或 `/static` 或 `/resources` 或 `/META-INF/resources`）。
`messages.properties` 也是如此（Spring Boot 会自动在类路径根目录中检测它）。

Spring [`DispatcherServlet`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/DispatcherServlet.html) 和 Spring Security 的常规使用不需要进一步更改。
如果您的应用程序有其他功能（例如，使用其他 servlet 或过滤器），您可能需要向 `Application` 上下文添加一些配置，通过从 `web.xml` 中替换这些元素，如下所示：

- 类型为 [`Servlet`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/Servlet.html) 或 [`ServletRegistrationBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/servlet/ServletRegistrationBean.html) 的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 会将该 bean 安装到容器中，就像它是 `web.xml` 中的 `<servlet/>` 和 `<servlet-mapping/>` 一样。
- 类型为 [`Filter`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/Filter.html) 或 [`FilterRegistrationBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/servlet/FilterRegistrationBean.html) 的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 的行为类似（作为 `<filter/>` 和 `<filter-mapping/>`）。
- XML 文件中的 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 可以通过 `0` 中的 [`@ImportResource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/ImportResource.html) 添加。
  或者，已经大量使用注解配置的情况可以通过几行 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 定义重新创建。

一旦 war 文件可以工作，您可以通过向 `Application` 添加 `main` 方法使其可执行，如下例所示：

::: code-group
```java [Java]
public static void main(String[] args) {
	SpringApplication.run(MyApplication.class, args);
}
```

```kotlin [Kotlin]
fun main(args: Array<String>) {
	runApplication<MyApplication>(*args)
}
```
:::

:::: info 注意
如果您打算将应用程序作为 war 或可执行应用程序启动，您需要在一个方法中共享构建器的自定义配置，该方法既可用于 [`SpringBootServletInitializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/servlet/support/SpringBootServletInitializer.html) 回调，也可用于类似于以下类中的 `main` 方法：

::: code-group
```java [Java]
import org.springframework.boot.Banner;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer;

@SpringBootApplication
public class MyApplication extends SpringBootServletInitializer {

	@Override
	protected SpringApplicationBuilder configure(SpringApplicationBuilder builder) {
		return customizerBuilder(builder);
	}

	public static void main(String[] args) {
		customizerBuilder(new SpringApplicationBuilder()).run(args);
	}

	private static SpringApplicationBuilder customizerBuilder(SpringApplicationBuilder builder) {
		return builder.sources(MyApplication.class).bannerMode(Banner.Mode.OFF);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.Banner
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.builder.SpringApplicationBuilder
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer

@SpringBootApplication
class MyApplication : SpringBootServletInitializer() {

	override fun configure(builder: SpringApplicationBuilder): SpringApplicationBuilder {
		return customizerBuilder(builder)
	}

	companion object {

		@JvmStatic
		fun main(args: Array<String>) {
			customizerBuilder(SpringApplicationBuilder()).run(*args)
		}

		private fun customizerBuilder(builder: SpringApplicationBuilder): SpringApplicationBuilder {
			return builder.sources(MyApplication::class.java).bannerMode(Banner.Mode.OFF)
		}

	}

}
```
:::
::::

应用程序可能属于多个类别：

- 没有 `web.xml` 的 Servlet 3.0+ 应用程序。
- 有 `web.xml` 的应用程序。
- 有上下文层次结构的应用程序。
- 没有上下文层次结构的应用程序。

所有这些都应该适合转换，但每种可能需要略微不同的技术。

如果 Servlet 3.0+ 应用程序已经使用 Spring Servlet 3.0+ 初始化器支持类，它们可能会很容易转换。
通常，来自现有 [`WebApplicationInitializer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/WebApplicationInitializer.html) 的所有代码都可以移动到 [`SpringBootServletInitializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/servlet/support/SpringBootServletInitializer.html) 中。
如果您现有的应用程序有多个 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)（例如，如果它使用 [`AbstractDispatcherServletInitializer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/support/AbstractDispatcherServletInitializer.html)），那么您可能能够将所有上下文源合并到单个 [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 中。
您可能遇到的主要复杂情况是合并不起作用并且您需要维护上下文层次结构。
有关示例，请参阅[构建层次结构的条目](/spring/spring-boot/how-to/application#howto.application.context-hierarchy)。
包含 Web 特定功能的现有父上下文通常需要分解，以便所有 [`ServletContextAware`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/context/ServletContextAware.html) 组件都在子上下文中。

非 Spring 应用程序可能可以转换为 Spring Boot 应用程序，前面提到的指南可能会有所帮助。
但是，您可能仍会遇到问题。
在这种情况下，我们建议[在 Stack Overflow 上使用 `spring-boot` 标签提问](https://stackoverflow.com/questions/tagged/spring-boot)。

## 将 WAR 部署到 WebLogic {#howto.traditional-deployment.weblogic}

要将 Spring Boot 应用程序部署到 WebLogic，您必须确保您的 servlet 初始化器**直接**实现 [`WebApplicationInitializer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/WebApplicationInitializer.html)（即使您是从已经实现它的基类扩展的）。

WebLogic 的典型初始化器应类似于以下示例：

::: code-group
```java [Java]
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer;
import org.springframework.web.WebApplicationInitializer;

@SpringBootApplication
public class MyApplication extends SpringBootServletInitializer implements WebApplicationInitializer {

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer
import org.springframework.web.WebApplicationInitializer

@SpringBootApplication
class MyApplication : SpringBootServletInitializer(), WebApplicationInitializer
```
:::

如果您使用 Logback，您还需要告诉 WebLogic 优先使用打包的版本，而不是服务器预装的版本。
您可以通过添加包含以下内容的 `WEB-INF/weblogic.xml` 文件来实现：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<wls:weblogic-web-app
	xmlns:wls="http://xmlns.oracle.com/weblogic/weblogic-web-app"
	xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
	xsi:schemaLocation="http://java.sun.com/xml/ns/javaee
		https://java.sun.com/xml/ns/javaee/ejb-jar_3_0.xsd
		http://xmlns.oracle.com/weblogic/weblogic-web-app
		https://xmlns.oracle.com/weblogic/weblogic-web-app/1.4/weblogic-web-app.xsd">
	<wls:container-descriptor>
		<wls:prefer-application-packages>
			<wls:package-name>org.slf4j</wls:package-name>
		</wls:prefer-application-packages>
	</wls:container-descriptor>
</wls:weblogic-web-app>
```
