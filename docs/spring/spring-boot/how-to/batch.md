# 批处理 {#howto.batch}

当人们在 Spring Boot 应用程序中使用 Spring Batch 时，经常会出现一些问题。
本节解答这些问题。

## 指定批处理数据源 {#howto.batch.specifying-a-data-source}

在 SQL 数据库中存储作业详情的批处理应用程序需要一个 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) bean。
默认情况下需要单个 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) bean。
要让 Spring Batch 使用不同于应用程序主 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 的数据源，请声明一个 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) bean，并在其 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法上使用 [`@BatchDataSource`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/batch/jdbc/autoconfigure/BatchDataSource.html) 注解。
如果你这样做并且想要两个数据源（例如保留主自动配置的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)），请将 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 注解的 `defaultCandidate` 属性设置为 `false`。

## 指定批处理事务管理器 {#howto.batch.specifying-a-transaction-manager}

与[指定批处理数据源](/spring/spring-boot/how-to/batch#howto.batch.specifying-a-data-source)类似，你可以通过在其 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法上使用 [`@BatchTransactionManager`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/batch/autoconfigure/BatchTransactionManager.html) 注解来定义用于批处理的 [`PlatformTransactionManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/transaction/PlatformTransactionManager.html)。
如果你这样做并且想要两个事务管理器（例如保留自动配置的 [`PlatformTransactionManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/transaction/PlatformTransactionManager.html)），请将 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 注解的 `defaultCandidate` 属性设置为 `false`。

## 指定批处理任务执行器 {#howto.batch.specifying-a-task-executor}

与[指定批处理数据源](/spring/spring-boot/how-to/batch#howto.batch.specifying-a-data-source)类似，你可以通过在其 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法上使用 [`@BatchTaskExecutor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/batch/autoconfigure/BatchTaskExecutor.html) 注解来定义用于批处理的 [`TaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/TaskExecutor.html)。
如果你这样做并且想要两个任务执行器（例如保留自动配置的 [`TaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/TaskExecutor.html)），请将 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 注解的 `defaultCandidate` 属性设置为 `false`。

## 从命令行运行 {#howto.batch.running-from-the-command-line}

Spring Boot 将任何以 `--` 开头的命令行参数转换为要添加到 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 的属性，参见[访问命令行属性](/spring/spring-boot/reference/features/external-config#features.external-config.command-line-args)。
这不应该用于向批处理作业传递参数。
要在命令行上指定批处理参数，请使用常规格式（即不带 `--`），如以下示例所示：

```shell
$ java -jar myapp.jar someParameter=someValue anotherParameter=anotherValue
```

如果你在命令行上指定 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 的属性，它会被作业忽略。
考虑以下命令：

```shell
$ java -jar myapp.jar --server.port=7070 someParameter=someValue
```

这只向批处理作业提供一个参数：`someParameter=someValue`。

## 重启停止或失败的作业 {#howto.batch.restarting-a-failed-job}

要重启失败的 [`Job`](https://docs.spring.io/spring-batch/docs/6.0.x/api/org/springframework/batch/core/job/Job.html)，所有参数（标识和非标识参数）都必须在命令行上重新指定。
非标识参数**不会**从上次执行中复制。
这允许修改或删除它们。

::: info 注意
当你使用自定义 [`JobParametersIncrementer`](https://docs.spring.io/spring-batch/docs/6.0.x/api/org/springframework/batch/core/job/parameters/JobParametersIncrementer.html) 时，你必须收集增量器管理的所有参数才能重启失败的执行。
:::
