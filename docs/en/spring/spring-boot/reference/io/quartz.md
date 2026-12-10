# Quartz 调度器 {#io.quartz}

Spring Boot 为使用 [Quartz 调度器](https://www.quartz-scheduler.org/) 提供了多种便利，包括 `spring-boot-starter-quartz` 启动器。
如果 Quartz 可用，将通过 [`SchedulerFactoryBean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/quartz/SchedulerFactoryBean.html) 抽象自动配置一个 [`Scheduler`](https://javadoc.io/doc/org.quartz-scheduler/quartz/2.5.2/org/quartz/Scheduler.html)。

以下类型的 Bean 会被自动拾取并与 [`Scheduler`](https://javadoc.io/doc/org.quartz-scheduler/quartz/2.5.2/org/quartz/Scheduler.html) 关联：

- [`JobDetail`](https://javadoc.io/doc/org.quartz-scheduler/quartz/2.5.2/org/quartz/JobDetail.html)：定义特定的 Job。
  [`JobDetail`](https://javadoc.io/doc/org.quartz-scheduler/quartz/2.5.2/org/quartz/JobDetail.html) 实例可以使用 [`JobBuilder`](https://javadoc.io/doc/org.quartz-scheduler/quartz/2.5.2/org/quartz/JobBuilder.html) API 构建。
- [`Calendar`](https://javadoc.io/doc/org.quartz-scheduler/quartz/2.5.2/org/quartz/Calendar.html)。
- [`Trigger`](https://javadoc.io/doc/org.quartz-scheduler/quartz/2.5.2/org/quartz/Trigger.html)：定义特定 Job 何时被触发。

默认情况下，使用内存 [`JobStore`](https://javadoc.io/doc/org.quartz-scheduler/quartz/2.5.2/org/quartz/spi/JobStore.html)。
但是，如果应用程序中有可用的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) Bean，并且相应地配置了 `spring.quartz.job-store-type` 属性，则可以配置基于 JDBC 的存储，如下例所示：

::: code-group
```properties [Properties]
spring.quartz.job-store-type=jdbc
```

```yaml [YAML]
spring:
  quartz:
    job-store-type: "jdbc"
```
:::

当使用 JDBC 存储时，可以在启动时初始化 schema，如下例所示：

::: code-group
```properties [Properties]
spring.quartz.jdbc.initialize-schema=always
```

```yaml [YAML]
spring:
  quartz:
    jdbc:
      initialize-schema: "always"
```
:::

::: warning 警告
默认情况下，使用 Quartz 库提供的标准脚本来检测和初始化数据库。
这些脚本会删除现有表，每次重启都会删除所有触发器。
要使用自定义脚本，请设置 `spring.quartz.jdbc.schema` 属性。
某些标准脚本（如 SQL Server、Azure SQL 和 Sybase 的脚本）不能直接使用而需要修改。
在这些情况下，请复制脚本并按照脚本注释中的说明进行编辑，然后设置 `spring.quartz.jdbc.schema` 以使用您的自定义脚本。
:::

要让 Quartz 使用不同于应用程序主 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)，请声明一个 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) Bean，并在其 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法上添加 [`@QuartzDataSource`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/quartz/autoconfigure/QuartzDataSource.html) 注解。
这样做可以确保 Quartz 特定的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 同时被 [`SchedulerFactoryBean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/quartz/SchedulerFactoryBean.html) 和 schema 初始化使用。
类似地，要让 Quartz 使用不同于应用程序主 [`TransactionManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/transaction/TransactionManager.html) 的 [`TransactionManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/transaction/TransactionManager.html)，请声明一个 [`TransactionManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/transaction/TransactionManager.html) Bean，并在其 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法上添加 [`@QuartzTransactionManager`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/quartz/autoconfigure/QuartzTransactionManager.html) 注解。

默认情况下，通过配置创建的 Job 不会覆盖从持久化 Job 存储中读取的已注册 Job。
要启用覆盖现有 Job 定义，请设置 `spring.quartz.overwrite-existing-jobs` 属性。

可以使用 `spring.quartz` 属性和 [`SchedulerFactoryBeanCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/quartz/autoconfigure/SchedulerFactoryBeanCustomizer.html) Bean 来自定义 Quartz Scheduler 配置，后者允许以编程方式自定义 [`SchedulerFactoryBean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/scheduling/quartz/SchedulerFactoryBean.html)。
高级 Quartz 配置属性可以使用 `spring.quartz.properties.*` 进行自定义。

::: info 注意
特别是，[`Executor`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/concurrent/Executor.html) Bean 不会与调度器关联，因为 Quartz 提供了通过 `spring.quartz.properties` 配置调度器的方式。
如果需要自定义任务执行器，请考虑实现 [`SchedulerFactoryBeanCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/quartz/autoconfigure/SchedulerFactoryBeanCustomizer.html)。
:::

Job 可以定义 setter 方法来注入数据映射属性。
普通 Bean 也可以以类似的方式注入，如下例所示：

::: code-group
```java [Java]
import org.quartz.JobExecutionContext;
import org.quartz.JobExecutionException;

import org.springframework.scheduling.quartz.QuartzJobBean;

public class MySampleJob extends QuartzJobBean {

	private MyService myService;

	private String name;

	// Inject "MyService" bean
	public void setMyService(MyService myService) {
		this.myService = myService;
	}

	// Inject the "name" job data property
	public void setName(String name) {
		this.name = name;
	}

	@Override
	protected void executeInternal(JobExecutionContext context) throws JobExecutionException {
		this.myService.someMethod(context.getFireTime(), this.name);
	}

}
```

```kotlin [Kotlin]
import org.quartz.JobExecutionContext
import org.springframework.scheduling.quartz.QuartzJobBean

class MySampleJob : QuartzJobBean() {

	private var myService: MyService? = null

	private var name: String? = null

	// Inject "MyService" bean
	fun setMyService(myService: MyService?) {
		this.myService = myService
	}

	// Inject the "name" job data property
	fun setName(name: String?) {
		this.name = name
	}

	override fun executeInternal(context: JobExecutionContext) {
		myService!!.someMethod(context.fireTime, name)
	}

}
```
:::
