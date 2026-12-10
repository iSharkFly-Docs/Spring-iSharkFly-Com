# SpringApplication {#features.spring-application}

SpringApplication类提供了一种快捷方式，用于从`main()`方法启动Spring应用。多数情况下，你只需要将该任务委托给`SpringApplication.run`静态方法：

::: code-group
```java [Java]
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class MyApplication {

	public static void main(String[] args) {
		SpringApplication.run(MyApplication.class, args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class MyApplication

fun main(args: Array<String>) {
	runApplication<MyApplication>(*args)
}
```
:::

当应用启动时，你应该会看到类似下面的东西：

```
# (generated when building the documentation)
```

默认情况下会显示`INFO`级别的日志消息，包括一些相关的启动详细信息，比如启动应用的用户。
如果你需要`INFO`以外的日志级别，可以按照[日志级别](/spring/spring-boot/reference/features/logging#features.logging.log-levels)中的描述进行设置。
应用版本是通过主应用类所在包的implementation version来确定的。
可以通过将`spring.main.log-startup-info`设置为`false`来关闭启动信息日志。
这也会关闭应用活动profiles的日志记录。

::: tip 提示
要在启动期间添加额外的日志记录，你可以在[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)的子类中重写`logStartupInfo(boolean)`方法。
:::

## 启动失败 {#features.spring-application.startup-failure}

如果应用启动失败，已注册的[`FailureAnalyzer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/diagnostics/FailureAnalyzer.html) beans会有机会提供专门的错误消息和修复问题的具体操作。
例如，如果你在端口`8080`上启动web应用而该端口已被占用，你应该会看到类似下面的消息：

```
***************************
APPLICATION FAILED TO START
***************************

Description:

Embedded servlet container failed to start. Port 8080 was already in use.

Action:

Identify and stop the process that is listening on port 8080 or configure this application to listen on another port.
```

::: info NOTE
Spring Boot提供很多的[`FailureAnalyzer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/diagnostics/FailureAnalyzer.html)实现，你[自己实现](/spring/spring-boot/how-to/application#howto.application.failure-analyzer)也很容易。
:::

如果没有failure analyzer能够处理该异常，你仍然可以显示完整的conditions报告以更好地理解出了什么问题。
为此，你需要[启用`debug`属性](/spring/spring-boot/reference/features/external-config)或为[`ConditionEvaluationReportLoggingListener`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/logging/ConditionEvaluationReportLoggingListener.html)[启用`DEBUG`日志](/spring/spring-boot/reference/features/logging#features.logging.log-levels)。

例如，使用`java -jar`运行应用时，你可以通过如下命令启用`debug`属性：

```shell
$ java -jar myproject-0.0.1-SNAPSHOT.jar --debug
```

## 延迟初始化 {#features.spring-application.lazy-initialization}

[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)允许应用进行延迟初始化。
当启用延迟初始化时，beans会在需要时创建，而不是在应用启动期间创建。
因此，启用延迟初始化可以减少应用的启动时间。
在web应用中，启用延迟初始化将导致许多与web相关的beans在收到HTTP请求之前不会被初始化。

延迟初始化的一个缺点是它可能会延迟应用问题的发现。
如果配置错误的bean被延迟初始化，那么启动期间将不会发生失败，问题只会在bean被初始化时才会变得明显。
还必须注意确保JVM有足够的内存来容纳应用的所有beans，而不仅仅是那些在启动期间初始化的beans。
由于这些原因，默认不启用延迟初始化，建议在启用延迟初始化之前对JVM的堆大小进行微调。

可以通过在[`SpringApplicationBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/builder/SpringApplicationBuilder.html)上使用`lazyInitialization`方法或在[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)上使用`setLazyInitialization`方法以编程方式启用延迟初始化。
或者，可以使用`spring.main.lazy-initialization`属性来启用，如下例所示：

::: code-group
```properties [Properties]
spring.main.lazy-initialization=true
```

```yaml [YAML]
spring:
  main:
    lazy-initialization: true
```
:::

::: tip 提示
如果你想在对应用其余部分使用延迟初始化的同时为某些beans禁用延迟初始化，可以使用`@Lazy(false)`注解显式地将它们的lazy属性设置为false。
:::

## 自定义Banner {#features.spring-application.banner}

可以通过向classpath添加`banner.txt`文件或将`spring.banner.location`属性设置为该文件的位置来更改启动时打印的banner。
如果文件的编码不是UTF-8，可以设置`spring.banner.charset`。

在`banner.txt`文件中，你可以使用[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)中可用的任何key以及以下任何占位符：

**Banner变量**

| 变量 | 描述 |
| --- | --- |
| `${application.version}` | 应用的版本号，在`MANIFEST.MF`中声明。例如，`Implementation-Version: 1.0`打印为`1.0`。 |
| `${application.formatted-version}` | 应用的版本号，在`MANIFEST.MF`中声明并格式化显示（用括号包围并以`v`为前缀）。例如`(v1.0)`。 |
| `${spring-boot.version}` | 你正在使用的Spring Boot版本。例如`{version-spring-boot}`。 |
| `${spring-boot.formatted-version}` | 你正在使用的Spring Boot版本，格式化显示（用括号包围并以`v`为前缀）。例如`(v{version-spring-boot})`。 |
| `${Ansi.NAME}`（或`${AnsiColor.NAME}`、`${AnsiBackground.NAME}`、`${AnsiStyle.NAME}`） | 其中`NAME`是ANSI转义码的名称。详情参见[`AnsiPropertySource`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ansi/AnsiPropertySource.html)。 |
| `${application.title}` | 应用的标题，在`MANIFEST.MF`中声明。例如`Implementation-Title: MyApp`打印为`MyApp`。 |

::: tip 提示
如果你想以编程方式生成banner，可以使用`SpringApplication.setBanner(...)`方法。
使用[`Banner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/Banner.html)接口并实现你自己的`printBanner()`方法。
:::

你也可以使用`spring.main.banner-mode`属性决定将banner打印到何处，[`System.out`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/System.html#out)（`console`），配置的logger（`log`）或都不输出（`off`\)。

打印的banner将注册成一个名为`springBootBanner`的单例bean。

::: info 注意
`application.title`、`application.version`和`application.formatted-version`属性仅在使用`java -jar`或`java -cp`配合Spring Boot启动器时可用。
如果你运行的是解压后的jar并使用`java -cp <classpath> <mainclass>`启动它，或者将应用作为native image运行，这些值将不会被解析。

要使用`application.*`属性，请使用`java -jar`将应用作为打包的jar启动，或使用`java org.springframework.boot.loader.launch.JarLauncher`作为解压的jar启动。
这将在构建classpath和启动应用之前初始化`application.*` banner属性。
:::

## 自定义SpringApplication {#features.spring-application.customizing-spring-application}

如果默认的[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)不符合你的口味，你可以创建一个本地实例并对它进行自定义。例如，想要关闭banner你可以这样写：

::: code-group
```java [Java]
import org.springframework.boot.Banner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class MyApplication {

	public static void main(String[] args) {
		SpringApplication application = new SpringApplication(MyApplication.class);
		application.setBannerMode(Banner.Mode.OFF);
		application.run(args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.Banner
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class MyApplication

fun main(args: Array<String>) {
	runApplication<MyApplication>(*args) {
		setBannerMode(Banner.Mode.OFF)
	}
}
```
:::

::: info 注意
传递给[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)的构造函数参数是Spring beans的配置源。
在大多数情况下，这些是对[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)类的引用，但它们也可以是对[`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html)类的直接引用。
:::

也可以通过使用`application.properties`文件来配置[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)。
详情参见[外部化配置](/spring/spring-boot/reference/features/external-config)。

有关配置选项的完整列表，请参见[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) API文档。

## 流式构建API {#features.spring-application.fluent-builder-api}

如果你需要构建一个[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)层级结构（具有父/子关系的多个上下文）或者你倾向于使用流式构建API，可以使用[`SpringApplicationBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/builder/SpringApplicationBuilder.html)。

[`SpringApplicationBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/builder/SpringApplicationBuilder.html)允许你将多个方法调用链接在一起，并包括`parent`和`child`方法，让你可以创建层级结构，如下例所示：

::: code-group
```java [Java]
new SpringApplicationBuilder().sources(Parent.class)
	.child(Application.class)
	.bannerMode(Banner.Mode.OFF)
	.run(args);
```

```kotlin [Kotlin]
SpringApplicationBuilder()
	.sources(Parent::class.java)
	.child(Application::class.java)
	.bannerMode(Banner.Mode.OFF)
	.run(*args)
```
:::

::: info 注意
创建[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)层级结构时有一些限制。
例如，Web组件**必须**包含在子上下文中，并且父上下文和子上下文使用相同的[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)。
完整详情请参见[`SpringApplicationBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/builder/SpringApplicationBuilder.html) API文档。
:::

## 应用可用性 {#features.spring-application.application-availability}

当部署在平台上时，应用可以使用[Kubernetes探针](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/)等基础设施向平台提供有关其可用性的信息。
Spring Boot包含对常用的”liveness”和”readiness”可用性状态的开箱即用支持。
如果你使用Spring Boot的”actuator”支持，那么这些状态将作为健康端点组暴露。

此外，你还可以通过将[`ApplicationAvailability`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/availability/ApplicationAvailability.html)接口注入到你自己的beans中来获取可用性状态。

### Liveness状态 {#features.spring-application.application-availability.liveness}

应用的”Liveness”状态表明其内部状态是否允许它正常工作，或者如果当前失败是否能够自行恢复。
“Liveness”状态损坏意味着应用处于无法恢复的状态，基础设施应该重启应用。

::: info 注意
一般来说，”Liveness”状态不应该基于外部检查，比如[健康检查](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.health)。
如果这样做，外部系统（数据库、Web API、外部缓存）的故障将触发整个平台的大规模重启和级联故障。
:::

Spring Boot应用的内部状态主要由Spring [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)表示。
如果应用上下文已成功启动，Spring Boot就会认为应用处于有效状态。
一旦上下文被刷新，应用就被视为活动的，参见[Spring Boot应用生命周期和相关的Application事件](/spring/spring-boot/reference/features/spring-application#features.spring-application.application-events-and-listeners)。

### Readiness状态 {#features.spring-application.application-availability.readiness}

应用的”Readiness”状态表明应用是否已准备好处理流量。
“Readiness”状态失败告诉平台目前不应该将流量路由到该应用。
这通常发生在启动期间，当[`CommandLineRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/CommandLineRunner.html)和[`ApplicationRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ApplicationRunner.html)组件正在被处理时，或者在应用决定太忙而无法处理额外流量的任何时候。

一旦application和command-line runners被调用，应用就被视为就绪，参见[Spring Boot应用生命周期和相关的Application事件](/spring/spring-boot/reference/features/spring-application#features.spring-application.application-events-and-listeners)。

::: tip 提示
预期在启动期间运行的任务应该由[`CommandLineRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/CommandLineRunner.html)和[`ApplicationRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ApplicationRunner.html)组件执行，而不是使用Spring组件生命周期回调，如[`@PostConstruct`](https://jakarta.ee/specifications/annotations/3.0/apidocs/jakarta.annotation/jakarta/annotation/PostConstruct.html)。
:::

### 管理应用可用性状态 {#features.spring-application.application-availability.managing}

应用组件可以通过注入[`ApplicationAvailability`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/availability/ApplicationAvailability.html)接口并调用其方法来随时检索当前的可用性状态。
更常见的情况是，应用会想要监听状态更新或更新应用的状态。

例如，我们可以将应用的”Readiness”状态导出到文件，以便Kubernetes “exec探针”可以查看此文件：

::: code-group
```java [Java]
import org.springframework.boot.availability.AvailabilityChangeEvent;
import org.springframework.boot.availability.ReadinessState;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class MyReadinessStateExporter {

	@EventListener
	public void onStateChange(AvailabilityChangeEvent<ReadinessState> event) {
		switch (event.getState()) {
			case ACCEPTING_TRAFFIC -> {
				// create file /tmp/healthy
			}
			case REFUSING_TRAFFIC -> {
				// remove file /tmp/healthy
			}
		}
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.availability.AvailabilityChangeEvent
import org.springframework.boot.availability.ReadinessState
import org.springframework.context.event.EventListener
import org.springframework.stereotype.Component

@Component
class MyReadinessStateExporter {

	@EventListener
	fun onStateChange(event: AvailabilityChangeEvent<ReadinessState>) {
		when (event.state) {
			ReadinessState.ACCEPTING_TRAFFIC -> {
				// create file /tmp/healthy
			}
			ReadinessState.REFUSING_TRAFFIC -> {
				// remove file /tmp/healthy
			}
		}
	}

}
```
:::

我们也可以在应用崩溃且无法恢复时更新应用的状态：

::: code-group
```java [Java]
import org.springframework.boot.availability.AvailabilityChangeEvent;
import org.springframework.boot.availability.LivenessState;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

@Component
public class MyLocalCacheVerifier {

	private final ApplicationEventPublisher eventPublisher;

	public MyLocalCacheVerifier(ApplicationEventPublisher eventPublisher) {
		this.eventPublisher = eventPublisher;
	}

	public void checkLocalCache() {
		try {
			// ...
		}
		catch (CacheCompletelyBrokenException ex) {
			AvailabilityChangeEvent.publish(this.eventPublisher, ex, LivenessState.BROKEN);
		}
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.availability.AvailabilityChangeEvent
import org.springframework.boot.availability.LivenessState
import org.springframework.context.ApplicationEventPublisher
import org.springframework.stereotype.Component

@Component
class MyLocalCacheVerifier(private val eventPublisher: ApplicationEventPublisher) {

	fun checkLocalCache() {
		try {
			// ...
		} catch (ex: CacheCompletelyBrokenException) {
			AvailabilityChangeEvent.publish(eventPublisher, ex, LivenessState.BROKEN)
		}
	}

}
```
:::

Spring Boot提供了[使用Actuator健康端点的Kubernetes HTTP探针，用于"Liveness"和"Readiness"](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.kubernetes-probes)。
你可以在[专门章节中获得更多关于在Kubernetes上部署Spring Boot应用的指导](/spring/spring-boot/how-to/deployment/cloud#howto.deployment.cloud.kubernetes)。

## Application事件和监听器 {#features.spring-application.application-events-and-listeners}

除了常见的Spring框架事件，比如ContextRefreshedEvent，[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)也会发送其他的application事件。

::: info 注意
有些事件实际上是在[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)创建之前触发的，所以你不能将监听器作为[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)注册到这些事件上。
你可以使用`SpringApplication.addListeners(...)`方法或`SpringApplicationBuilder.listeners(...)`方法来注册它们。

如果你希望这些监听器能够自动注册，无论应用是以何种方式创建的，你可以在项目中添加一个`META-INF/spring.factories`文件，并使用[`ApplicationListener`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationListener.html) key引用你的监听器，如下例所示：

```
org.springframework.context.ApplicationListener=com.example.project.MyListener
```
:::

应用运行时，事件会以下面的次序发送：

1. [`ApplicationStartingEvent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/event/ApplicationStartingEvent.html)在运行开始时发送，但在任何处理之前，除了监听器和初始化器的注册。
2. [`ApplicationEnvironmentPreparedEvent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/event/ApplicationEnvironmentPreparedEvent.html)在上下文中使用的[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)已知但上下文创建之前发送。
3. [`ApplicationContextInitializedEvent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/event/ApplicationContextInitializedEvent.html)在[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)准备好且ApplicationContextInitializers被调用之后但在任何bean定义加载之前发送。
4. [`ApplicationPreparedEvent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/event/ApplicationPreparedEvent.html)在刷新开始之前但bean定义加载之后发送。
5. [`ApplicationStartedEvent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/event/ApplicationStartedEvent.html)在上下文刷新之后但在任何application和command-line runners被调用之前发送。
6. [`AvailabilityChangeEvent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/availability/AvailabilityChangeEvent.html)紧随其后发送，带有[`LivenessState.CORRECT`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/availability/LivenessState.html#CORRECT)以指示应用被视为活动的。
7. [`ApplicationReadyEvent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/event/ApplicationReadyEvent.html)在任何[application和command-line runners](/spring/spring-boot/reference/features/spring-application#features.spring-application.command-line-runner)被调用之后发送。
8. [`AvailabilityChangeEvent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/availability/AvailabilityChangeEvent.html)紧随其后发送，带有[`ReadinessState.ACCEPTING_TRAFFIC`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/availability/ReadinessState.html#ACCEPTING_TRAFFIC)以指示应用已准备好服务请求。
9. [`ApplicationFailedEvent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/event/ApplicationFailedEvent.html)在启动时发生异常时发送。

上面的列表只包括与[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)绑定的`SpringApplicationEvent`。
除此之外，以下事件也会在[`ApplicationPreparedEvent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/event/ApplicationPreparedEvent.html)之后和[`ApplicationStartedEvent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/event/ApplicationStartedEvent.html)之前发布：

- [`WebServerInitializedEvent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/context/WebServerInitializedEvent.html)在[`WebServer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/WebServer.html)准备好后发送。
  [`ServletWebServerInitializedEvent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/servlet/context/ServletWebServerInitializedEvent.html)和[`ReactiveWebServerInitializedEvent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/reactive/context/ReactiveWebServerInitializedEvent.html)分别是servlet和reactive变体。
- [`ContextRefreshedEvent`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/event/ContextRefreshedEvent.html)在[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)刷新时发送。

::: tip TIP
通常不需要使用application事件，但知道它们的存在是有用的（在某些场合可能会使用到），比如，在Spring Boot内部会使用事件处理各种任务。
:::

::: info 注意
事件监听器默认在同一线程中执行，因此不应运行可能耗时较长的任务。
考虑改用[application和command-line runners](/spring/spring-boot/reference/features/spring-application#features.spring-application.command-line-runner)。
:::

应用事件是使用Spring框架的事件发布机制发送的。
这种机制的一部分确保发布给子上下文中监听器的事件也会发布给任何祖先上下文中的监听器。
因此，如果你的应用使用[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)实例的层级结构，监听器可能会收到同一类型应用事件的多个实例。

为了让监听器能够区分针对其上下文的事件和针对后代上下文的事件，它应该请求注入其应用上下文，然后将注入的上下文与事件的上下文进行比较。
可以通过实现[`ApplicationContextAware`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContextAware.html)来注入上下文，或者如果监听器是一个bean，可以使用[`@Autowired`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Autowired.html)。

## Web环境 {#features.spring-application.web-environment}

[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)会尝试代表你创建正确类型的[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)。
用于确定[`WebApplicationType`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/WebApplicationType.html)的算法如下：

- 如果存在Spring MVC，则使用[`AnnotationConfigServletWebServerApplicationContext`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/servlet/context/AnnotationConfigServletWebServerApplicationContext.html)
- 如果不存在Spring MVC但存在Spring WebFlux，则使用[`AnnotationConfigReactiveWebServerApplicationContext`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/reactive/context/AnnotationConfigReactiveWebServerApplicationContext.html)
- 否则，使用[`AnnotationConfigApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/AnnotationConfigApplicationContext.html)

这意味着如果你在同一应用中使用Spring MVC和Spring WebFlux的新[`WebClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/reactive/function/client/WebClient.html)，默认会使用Spring MVC。
你可以通过调用`setWebApplicationType(WebApplicationType)`轻松覆盖这一行为。

也可以通过调用`setApplicationContextFactory(...)`来完全控制使用的[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)类型。

::: tip 提示
在JUnit测试中使用[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)时，通常希望调用`setWebApplicationType(WebApplicationType.NONE)`。
:::

## 访问应用参数 {#features.spring-application.application-arguments}

如果你需要访问传递给`SpringApplication.run(...)`的应用参数，可以注入一个[`ApplicationArguments`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ApplicationArguments.html) bean。
[`ApplicationArguments`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ApplicationArguments.html)接口提供对原始`String[]`参数以及解析后的`option`和`non-option`参数的访问，如下例所示：

::: code-group
```java [Java]
import java.util.List;

import org.springframework.boot.ApplicationArguments;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	public MyBean(ApplicationArguments args) {
		boolean debug = args.containsOption("debug");
		List<String> files = args.getNonOptionArgs();
		if (debug) {
			System.out.println(files);
		}
		// if run with "--debug logfile.txt" prints ["logfile.txt"]
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.ApplicationArguments
import org.springframework.stereotype.Component

@Component
class MyBean(args: ApplicationArguments) {

	init {
		val debug = args.containsOption("debug")
		val files = args.nonOptionArgs
		if (debug) {
			println(files)
		}
		// if run with "--debug logfile.txt" prints ["logfile.txt"]
	}

}
```
:::

::: tip TIP
Spring Boot也会注册一个包含Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)属性的[`CommandLinePropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/CommandLinePropertySource.html)，这就允许你使用[`@Value`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Value.html)注解注入单个的应用参数。
:::

## 使用ApplicationRunner或CommandLineRunner {#features.spring-application.command-line-runner}

如果需要在[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)启动后执行一些特殊的代码，你可以实现[`ApplicationRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ApplicationRunner.html)或[`CommandLineRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/CommandLineRunner.html)接口，这两个接口工作方式相同，都只提供单一的`run`方法，该方法仅在`SpringApplication.run(…)`完成之前调用。

::: info 注意
这个契约非常适合那些应该在应用启动后但在开始接受流量之前运行的任务。
:::

[`CommandLineRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/CommandLineRunner.html)接口能够访问string数组类型的应用参数，而[`ApplicationRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ApplicationRunner.html)使用的是上面描述过的[`ApplicationArguments`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ApplicationArguments.html)接口：

::: code-group
```java [Java]
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class MyCommandLineRunner implements CommandLineRunner {

	@Override
	public void run(String... args) {
		// Do something...
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.CommandLineRunner
import org.springframework.stereotype.Component

@Component
class MyCommandLineRunner : CommandLineRunner {

	override fun run(vararg args: String) {
		// Do something...
	}

}
```
:::

如果定义了多个[`CommandLineRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/CommandLineRunner.html)或[`ApplicationRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ApplicationRunner.html) beans，且必须以特定顺序调用它们，你可以额外实现[`Ordered`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/Ordered.html)接口或使用[`Order`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/annotation/Order.html)注解。

## Application退出 {#features.spring-application.application-exit}

为确保[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)在退出时被平静的（gracefully）关闭，每个[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)都会注册一个JVM的shutdown钩子，所有标准的Spring生命周期回调（比如[`DisposableBean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/DisposableBean.html)接口或[`@PreDestroy`](https://jakarta.ee/specifications/annotations/3.0/apidocs/jakarta.annotation/jakarta/annotation/PreDestroy.html)注解）都能使用。

此外，如果beans希望在调用`SpringApplication.exit()`时返回特定的退出码，可以实现[`ExitCodeGenerator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ExitCodeGenerator.html)接口。
然后可以将这个退出码传递给`System.exit()`作为状态码返回，如下例所示：

::: code-group
```java [Java]
import org.springframework.boot.ExitCodeGenerator;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class MyApplication {

	@Bean
	public ExitCodeGenerator exitCodeGenerator() {
		return () -> 42;
	}

	public static void main(String[] args) {
		System.exit(SpringApplication.exit(SpringApplication.run(MyApplication.class, args)));
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.ExitCodeGenerator
import org.springframework.boot.SpringApplication
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.context.annotation.Bean

import kotlin.system.exitProcess

@SpringBootApplication
class MyApplication {

	@Bean
	fun exitCodeGenerator() = ExitCodeGenerator { 42 }

}

fun main(args: Array<String>) {
	exitProcess(SpringApplication.exit(
		runApplication<MyApplication>(*args)))
}
```
:::

另外，[`ExitCodeGenerator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ExitCodeGenerator.html)接口也可以由异常实现。
当遇到这样的异常时，Spring Boot返回由实现的`getExitCode()`方法提供的退出码。

如果有多个[`ExitCodeGenerator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ExitCodeGenerator.html)，将使用第一个生成的非零退出码。
要控制生成器被调用的顺序，可以额外实现[`Ordered`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/Ordered.html)接口或使用[`Order`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/annotation/Order.html)注解。

## Admin特性 {#features.spring-application.admin}

可以通过指定`spring.application.admin.enabled`属性为应用启用admin相关特性。
这会在平台[`MBeanServer`](https://docs.oracle.com/en/java/javase/17/docs/api/java.management/javax/management/MBeanServer.html)上暴露[`SpringApplicationAdminMXBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/admin/SpringApplicationAdminMXBean.html)。
你可以使用此特性远程管理Spring Boot应用。
此特性对于任何服务包装器实现也很有用。

::: tip 提示
如果你想知道应用运行在哪个HTTP端口上，可以获取key为`local.server.port`的属性。
:::

## 应用启动追踪 {#features.spring-application.startup-tracking}

在应用启动期间，[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)和[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)执行许多与应用生命周期、beans生命周期甚至处理应用事件相关的任务。
通过[`ApplicationStartup`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/metrics/ApplicationStartup.html)，Spring框架[允许你使用[`StartupStep`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/metrics/StartupStep.html)对象追踪应用启动序列](https://docs.spring.io/spring-framework/reference/7.0/core/beans/context-introduction.html#context-functionality-startup)。
可以收集这些数据用于性能分析，或者只是为了更好地理解应用启动过程。

你可以在设置[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html)实例时选择一个[`ApplicationStartup`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/metrics/ApplicationStartup.html)实现。
例如，要使用[`BufferingApplicationStartup`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/metrics/buffering/BufferingApplicationStartup.html)，你可以这样写：

::: code-group
```java [Java]
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.metrics.buffering.BufferingApplicationStartup;

@SpringBootApplication
public class MyApplication {

	public static void main(String[] args) {
		SpringApplication application = new SpringApplication(MyApplication.class);
		application.setApplicationStartup(new BufferingApplicationStartup(2048));
		application.run(args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.context.metrics.buffering.BufferingApplicationStartup
import org.springframework.boot.runApplication

@SpringBootApplication
class MyApplication

fun main(args: Array<String>) {
	runApplication<MyApplication>(*args) {
		applicationStartup = BufferingApplicationStartup(2048)
	}
}
```
:::

第一个可用的实现[`FlightRecorderApplicationStartup`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/metrics/jfr/FlightRecorderApplicationStartup.html)由Spring框架提供。
它将Spring特定的启动事件添加到Java Flight Recorder会话中，用于分析应用并将其Spring上下文生命周期与JVM事件（如分配、GC、类加载等）关联起来。
配置完成后，你可以通过启用Flight Recorder运行应用来记录数据：

```shell
$ java -XX:StartFlightRecording:filename=recording.jfr,duration=10s -jar demo.jar
```

Spring Boot附带了[`BufferingApplicationStartup`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/metrics/buffering/BufferingApplicationStartup.html)变体；此实现旨在缓冲启动步骤并将其排放到外部指标系统。
应用可以在任何组件中请求类型为[`BufferingApplicationStartup`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/metrics/buffering/BufferingApplicationStartup.html)的bean。

Spring Boot也可以配置为暴露一个[`startup`端点](https://docs.spring.io/spring-boot/4.1/api/rest/actuator/startup.html)，以JSON文档的形式提供此信息。

## 虚拟线程 {#features.spring-application.virtual-threads}

虚拟线程需要Java 21或更高版本。
为了获得最佳体验，强烈建议使用Java 24或更高版本。
要启用虚拟线程，请将`spring.threads.virtual.enabled`属性设置为`true`。

在为你的应用启用此选项之前，你应该考虑[阅读官方Java虚拟线程文档](https://docs.oracle.com/en/java/javase/24/core/virtual-threads.html)。
在某些情况下，应用可能因"固定虚拟线程"而导致吞吐量降低；该页面还解释了如何使用JDK Flight Recorder或`jcmd` CLI检测这种情况。

::: info 注意
如果启用了虚拟线程，配置线程池的属性将不再有效。
这是因为虚拟线程是在JVM范围的平台线程池上调度的，而不是在专用线程池上。
:::

::: warning 警告
虚拟线程的一个副作用是它们是守护线程。
如果JVM的所有线程都是守护线程，JVM将退出。
当你依赖[`@Scheduled`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/annotation/Scheduled.html) beans来保持应用存活时，这种行为可能会成为问题。
如果你使用虚拟线程，调度器线程是虚拟线程，因此是守护线程，不会保持JVM存活。
这不仅影响调度，其他技术也可能出现这种情况。
为了在所有情况下保持JVM运行，建议将属性`spring.main.keep-alive`设置为`true`。
这可以确保JVM保持存活，即使所有线程都是虚拟线程。
:::
