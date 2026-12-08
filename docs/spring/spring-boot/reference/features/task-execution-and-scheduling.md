# 任务执行和调度 {#features.task-execution-and-scheduling}

在上下文中没有 [`Executor`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Executor.html) Bean 的情况下，Spring Boot 会自动配置一个 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html)。
当启用虚拟线程（使用 Java 21+ 并将 `spring.threads.virtual.enabled` 设置为 `true`）时，这将是一个使用虚拟线程的 [`SimpleAsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/SimpleAsyncTaskExecutor.html)。
否则，它将是一个具有合理默认值的 [`ThreadPoolTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/concurrent/ThreadPoolTaskExecutor.html)。

除非定义了自定义 [`Executor`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Executor.html) Bean，否则自动配置的 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html) 用于以下集成：

- 使用 [`@EnableAsync`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/annotation/EnableAsync.html) 执行异步任务，除非定义了 [`AsyncConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/annotation/AsyncConfigurer.html) 类型的 Bean。
- Spring for GraphQL 中控制器方法的 [`Callable`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Callable.html) 返回值的异步处理。
- Spring MVC 中的异步请求处理。
- Spring WebFlux 中的阻塞执行支持。
- 用于 Spring WebSocket 中的入站和出站消息通道。
- 基于 JPA 仓库引导模式的 JPA 引导执行器。
- `ApplicationContext` 中 Bean 的[后台初始化](https://docs.spring.io/spring-framework/reference/7.0/core/beans/java/composing-configuration-classes.html#beans-java-startup-background)引导执行器。

虽然这种方法在大多数场景中有效，但 Spring Boot 允许你覆盖自动配置的 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html)。
默认情况下，当注册自定义 [`Executor`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Executor.html) Bean 时，自动配置的 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html) 会退出，自定义 [`Executor`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Executor.html) 用于常规任务执行（通过 [`@EnableAsync`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/annotation/EnableAsync.html)）。

然而，Spring MVC、Spring WebFlux 和 Spring GraphQL 都需要一个名为 `applicationTaskExecutor` 的 Bean。
对于 Spring MVC 和 Spring WebFlux，此 Bean 必须是 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html) 类型，而 Spring GraphQL 不强制此类型要求。

如果有单个此类型的 Bean 可用或定义了名为 `applicationTaskExecutor` 的 Bean，Spring WebSocket 和 JPA 将使用 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html)。

最后，`ApplicationContext` 的引导执行器使用名为 `applicationTaskExecutor` 的 Bean，除非定义了名为 `bootstrapExecutor` 的 Bean。

以下代码片段演示了如何注册一个自定义 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html) 以用于 Spring MVC、Spring WebFlux、Spring GraphQL、Spring WebSocket、JPA 和 Bean 的后台初始化。

::: code-group
```java [Java]
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.task.SimpleAsyncTaskExecutor;

@Configuration(proxyBeanMethods = false)
public class MyTaskExecutorConfiguration {

	@Bean("applicationTaskExecutor")
	SimpleAsyncTaskExecutor applicationTaskExecutor() {
		return new SimpleAsyncTaskExecutor("app-");
	}

}
```

```kotlin [Kotlin]
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.core.task.SimpleAsyncTaskExecutor

@Configuration(proxyBeanMethods = false)
class MyTaskExecutorConfiguration {

	@Bean("applicationTaskExecutor")
	fun applicationTaskExecutor(): SimpleAsyncTaskExecutor {
		return SimpleAsyncTaskExecutor("app-")
	}

}
```
:::

::: info 注意
如果应用上下文中没有 [`@Primary`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Primary.html) Bean 或名为 `taskExecutor` 的 [`Executor`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Executor.html) 或 [`AsyncConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/annotation/AsyncConfigurer.html) 类型的 Bean，`applicationTaskExecutor` Bean 也将用于常规任务执行。
:::

::: warning 警告
如果既没有定义自动配置的 `AsyncTaskExecutor` 也没有定义 `applicationTaskExecutor` Bean，应用程序将默认使用名为 `taskExecutor` 的 Bean 进行常规任务执行（[`@EnableAsync`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/annotation/EnableAsync.html)），遵循 Spring Framework 的行为。
然而，此 Bean 不会用于 Spring MVC、Spring WebFlux、Spring GraphQL。
但是，如果 Bean 的类型是 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html)，它可以用于 Spring WebSocket 或 JPA。
:::

如果你的应用程序需要多个 `Executor` Bean 用于不同的集成，例如一个用于 [`@EnableAsync`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/annotation/EnableAsync.html) 的常规任务执行，另一个用于 Spring MVC、Spring WebFlux、Spring WebSocket 和 JPA，你可以按如下方式配置它们。

::: code-group
```java [Java]
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.task.SimpleAsyncTaskExecutor;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

@Configuration(proxyBeanMethods = false)
public class MyTaskExecutorConfiguration {

	@Bean("applicationTaskExecutor")
	SimpleAsyncTaskExecutor applicationTaskExecutor() {
		return new SimpleAsyncTaskExecutor("app-");
	}

	@Bean("taskExecutor")
	ThreadPoolTaskExecutor taskExecutor() {
		ThreadPoolTaskExecutor threadPoolTaskExecutor = new ThreadPoolTaskExecutor();
		threadPoolTaskExecutor.setThreadNamePrefix("async-");
		return threadPoolTaskExecutor;
	}

}
```

```kotlin [Kotlin]
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.core.task.SimpleAsyncTaskExecutor
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor

@Configuration(proxyBeanMethods = false)
class MyTaskExecutorConfiguration {

	@Bean("applicationTaskExecutor")
	fun applicationTaskExecutor(): SimpleAsyncTaskExecutor {
		return SimpleAsyncTaskExecutor("app-")
	}

	@Bean("taskExecutor")
	fun taskExecutor(): ThreadPoolTaskExecutor {
		val threadPoolTaskExecutor = ThreadPoolTaskExecutor()
		threadPoolTaskExecutor.setThreadNamePrefix("async-")
		return threadPoolTaskExecutor
	}

}
```
:::

:::: tip 提示
自动配置的 [`ThreadPoolTaskExecutorBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/task/ThreadPoolTaskExecutorBuilder.html) 或 [`SimpleAsyncTaskExecutorBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/task/SimpleAsyncTaskExecutorBuilder.html) 允许你轻松创建复制自动配置默认行为的 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html) 类型实例。

::: code-group
```java [Java]
import org.springframework.boot.task.SimpleAsyncTaskExecutorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.task.SimpleAsyncTaskExecutor;

@Configuration(proxyBeanMethods = false)
public class MyTaskExecutorConfiguration {

	@Bean
	SimpleAsyncTaskExecutor taskExecutor(SimpleAsyncTaskExecutorBuilder builder) {
		return builder.build();
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.task.SimpleAsyncTaskExecutorBuilder
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.core.task.SimpleAsyncTaskExecutor

@Configuration(proxyBeanMethods = false)
class MyTaskExecutorConfiguration {

	@Bean
	fun taskExecutor(builder: SimpleAsyncTaskExecutorBuilder): SimpleAsyncTaskExecutor {
		return builder.build()
	}

}
```
:::
::::

如果名为 `taskExecutor` 的 Bean 不是一个选项，你可以将你的 Bean 标记为 [`@Primary`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Primary.html) 或定义一个 [`AsyncConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/annotation/AsyncConfigurer.html) Bean 来指定负责使用 [`@EnableAsync`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/annotation/EnableAsync.html) 处理常规任务执行的 `Executor`。
以下示例演示了如何实现这一点。

::: code-group
```java [Java]
import java.util.concurrent.Executor;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.AsyncConfigurer;

@Configuration(proxyBeanMethods = false)
public class MyTaskExecutorConfiguration {

	@Bean
	AsyncConfigurer asyncConfigurer(ExecutorService executorService) {
		return new AsyncConfigurer() {

			@Override
			public Executor getAsyncExecutor() {
				return executorService;
			}

		};
	}

	@Bean
	ExecutorService executorService() {
		return Executors.newCachedThreadPool();
	}

}
```

```kotlin [Kotlin]
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.scheduling.annotation.AsyncConfigurer
import java.util.concurrent.Executor
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

@Configuration(proxyBeanMethods = false)
class MyTaskExecutorConfiguration {

	@Bean
	fun asyncConfigurer(executorService: ExecutorService): AsyncConfigurer {
		return object : AsyncConfigurer {
			override fun getAsyncExecutor(): Executor {
				return executorService
			}
		}
	}

	@Bean
	fun executorService(): ExecutorService {
		return Executors.newCachedThreadPool()
	}

}
```
:::

要在保留自动配置的 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html) 的同时注册自定义 [`Executor`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Executor.html)，你可以创建一个自定义 [`Executor`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Executor.html) Bean 并在其 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 注解中设置 `defaultCandidate=false` 属性，如下例所示：

::: code-group
```java [Java]
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyTaskExecutorConfiguration {

	@Bean(defaultCandidate = false)
	@Qualifier("scheduledExecutorService")
	ScheduledExecutorService scheduledExecutorService() {
		return Executors.newSingleThreadScheduledExecutor();
	}

}
```

```kotlin [Kotlin]
import org.springframework.beans.factory.annotation.Qualifier
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import java.util.concurrent.Executors
import java.util.concurrent.ScheduledExecutorService

@Configuration(proxyBeanMethods = false)
class MyTaskExecutorConfiguration {

	@Bean(defaultCandidate = false)
	@Qualifier("scheduledExecutorService")
	fun scheduledExecutorService(): ScheduledExecutorService {
		return Executors.newSingleThreadScheduledExecutor()
	}

}
```
:::

在这种情况下，你将能够在保留自动配置的 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html) 的同时将自定义 [`Executor`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Executor.html) 自动装配到其他组件中。
但是，请记住在 [`@Autowired`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Autowired.html) 旁边使用 [`@Qualifier`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Qualifier.html) 注解。

如果这对你不可行，你可以请求 Spring Boot 无论如何都自动配置一个 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html)，如下所示：

::: code-group
```properties [Properties]
spring.task.execution.mode=force
```

```yaml [YAML]
spring:
  task:
    execution:
      mode: force
```
:::

自动配置的 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html) 将自动用于所有集成，即使注册了自定义 [`Executor`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Executor.html) Bean，包括标记为 [`@Primary`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Primary.html) 的 Bean。
这些集成包括：

- 异步任务执行（[`@EnableAsync`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/annotation/EnableAsync.html)），除非存在 [`AsyncConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/annotation/AsyncConfigurer.html) Bean。
- Spring for GraphQL 的控制器方法 [`Callable`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Callable.html) 返回值的异步处理。
- Spring MVC 的异步请求处理。
- Spring WebFlux 的阻塞执行支持。
- 用于 Spring WebSocket 中的入站和出站消息通道。
- 基于 JPA 仓库引导模式的 JPA 引导执行器。
- `ApplicationContext` 中 Bean 的[后台初始化](https://docs.spring.io/spring-framework/reference/7.0/core/beans/java/composing-configuration-classes.html#beans-java-startup-background)引导执行器，除非定义了名为 `bootstrapExecutor` 的 Bean。

::: tip 提示
根据你的目标安排，你可以将 `spring.task.execution.mode` 设置为 `force` 以自动配置 `applicationTaskExecutor`，将你的 [`Executor`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Executor.html) 更改为 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html)，或定义一个 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html) 和一个包装你的自定义 [`Executor`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Executor.html) 的 [`AsyncConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/annotation/AsyncConfigurer.html)。
:::

::: warning 警告
当启用 `force` 模式时，`applicationTaskExecutor` 也将配置为使用 [`@EnableAsync`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/annotation/EnableAsync.html) 进行常规任务执行，即使存在 [`@Primary`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Primary.html) Bean 或名为 `taskExecutor` 的 [`Executor`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Executor.html) 类型 Bean。
覆盖常规任务的 `Executor` 的唯一方法是注册一个 [`AsyncConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/annotation/AsyncConfigurer.html) Bean。
:::

当自动配置 [`ThreadPoolTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/concurrent/ThreadPoolTaskExecutor.html) 时，线程池使用 8 个核心线程，可以根据负载增长和收缩。
可以使用 `spring.task.execution` 命名空间微调这些默认设置，如下例所示：

::: code-group
```properties [Properties]
spring.task.execution.pool.max-size=16
spring.task.execution.pool.queue-capacity=100
spring.task.execution.pool.keep-alive=10s
```

```yaml [YAML]
spring:
  task:
    execution:
      pool:
        max-size: 16
        queue-capacity: 100
        keep-alive: "10s"
```
:::

这将线程池更改为使用有界队列，以便当队列满（100 个任务）时，线程池增加到最多 16 个线程。
池的收缩更加积极，因为线程在空闲 10 秒后被回收（而不是默认的 60 秒）。

如果需要与计划任务执行关联（例如使用 [`@EnableScheduling`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/annotation/EnableScheduling.html)），也可以自动配置调度器。

如果启用了虚拟线程（使用 Java 21+ 并将 `spring.threads.virtual.enabled` 设置为 `true`），这将是一个使用虚拟线程的 [`SimpleAsyncTaskScheduler`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/concurrent/SimpleAsyncTaskScheduler.html)。
此 [`SimpleAsyncTaskScheduler`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/concurrent/SimpleAsyncTaskScheduler.html) 将忽略任何与池相关的属性。

如果未启用虚拟线程，它将是一个具有合理默认值的 [`ThreadPoolTaskScheduler`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/concurrent/ThreadPoolTaskScheduler.html)。
[`ThreadPoolTaskScheduler`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/concurrent/ThreadPoolTaskScheduler.html) 默认使用一个线程，其设置可以使用 `spring.task.scheduling` 命名空间微调，如下例所示：

::: code-group
```properties [Properties]
spring.task.scheduling.thread-name-prefix=scheduling-
spring.task.scheduling.pool.size=2
```

```yaml [YAML]
spring:
  task:
    scheduling:
      thread-name-prefix: "scheduling-"
      pool:
        size: 2
```
:::

如果需要创建自定义执行器或调度器，上下文中会提供 [`ThreadPoolTaskExecutorBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/task/ThreadPoolTaskExecutorBuilder.html) Bean、[`SimpleAsyncTaskExecutorBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/task/SimpleAsyncTaskExecutorBuilder.html) Bean、[`ThreadPoolTaskSchedulerBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/task/ThreadPoolTaskSchedulerBuilder.html) Bean 和 [`SimpleAsyncTaskSchedulerBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/task/SimpleAsyncTaskSchedulerBuilder.html)。
如果启用了虚拟线程（使用 Java 21+ 并将 `spring.threads.virtual.enabled` 设置为 `true`），[`SimpleAsyncTaskExecutorBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/task/SimpleAsyncTaskExecutorBuilder.html) 和 [`SimpleAsyncTaskSchedulerBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/task/SimpleAsyncTaskSchedulerBuilder.html) Bean 会自动配置为使用虚拟线程。
