# Spring Batch {#io.spring-batch}

Spring Boot 为使用 [Spring Batch](https://spring.io/projects/spring-batch) 提供了多种便利，包括在启动时运行 Job。

在构建批处理应用程序时，可以自动配置以下存储：

- 内存
- JDBC
- MongoDB

每个存储都有特定的附加设置。
例如，可以自定义 JDBC 存储的表前缀，如下例所示：

::: code-group
```properties [Properties]
spring.batch.jdbc.table-prefix=CUSTOM_
```

```yaml [YAML]
spring:
  batch:
    jdbc:
      table-prefix: "CUSTOM_"
```
:::

使用 MongoDB 存储时，您可以启用 Spring Batch job repository schema（集合和索引）的初始化：

::: code-group
```properties [Properties]
spring.batch.data.mongodb.schema.initialize=true
```

```yaml [YAML]
spring:
  batch:
    data:
      mongodb:
        schema:
          initialize: true
```
:::

默认情况下，数据库类型从 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 检测，这要求在创建 job repository 时有数据库连接。
如果您的应用程序在那时不应该连接到数据库，例如在使用[提前处理](/spring/spring-boot/reference/packaging/aot)或执行 [AOT 缓存](/spring/spring-boot/reference/packaging/aot-cache)的训练运行时，请将 `spring.batch.jdbc.database-type` 属性设置为您的数据库类型。

要禁用 Spring Boot 的自动配置并完全控制 Spring Batch 的配置，请将 [`@EnableBatchProcessing`](https://docs.spring.io/spring-batch/docs/6.0.x/api/org/springframework/batch/core/configuration/annotation/EnableBatchProcessing.html) 添加到您的某个 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类或扩展 [`DefaultBatchConfiguration`](https://docs.spring.io/spring-batch/docs/6.0.x/api/org/springframework/batch/core/configuration/support/DefaultBatchConfiguration.html)。
这将导致自动配置回退，包括 Spring Batch 数据库 schema（JDBC 或 MongoDB）的初始化。
然后可以使用 `@Enable*JobRepository` 注解的属性而不是前面描述的配置属性来配置 Spring Batch。

要了解有关手动配置 Spring Batch 的更多信息，请参阅以下 API 文档：

- [`DefaultBatchConfiguration`](https://docs.spring.io/spring-batch/docs/6.0.x/api/org/springframework/batch/core/configuration/support/DefaultBatchConfiguration.html)
- [`@EnableBatchProcessing`](https://docs.spring.io/spring-batch/docs/6.0.x/api/org/springframework/batch/core/configuration/annotation/EnableBatchProcessing.html)
- [`@EnableJdbcJobRepository`](https://docs.spring.io/spring-batch/docs/6.0.x/api/org/springframework/batch/core/configuration/annotation/EnableJdbcJobRepository.html)
- [`@EnableMongoJobRepository`](https://docs.spring.io/spring-batch/docs/6.0.x/api/org/springframework/batch/core/configuration/annotation/EnableMongoJobRepository.html)

有关 Spring Batch 的更多信息，请参阅 [Spring Batch 项目页面](https://spring.io/projects/spring-batch)。

## 在启动时运行 Job {#io.spring-batch.running-jobs-on-startup}

当 Spring Boot 自动配置 Spring Batch 时，如果在应用程序上下文中找到单个 [`Job`](https://docs.spring.io/spring-batch/docs/6.0.x/api/org/springframework/batch/core/job/Job.html) Bean，它将在启动时执行（有关详细信息，请参阅 [`JobLauncherApplicationRunner`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/batch/autoconfigure/JobLauncherApplicationRunner.html)）。
如果找到多个 [`Job`](https://docs.spring.io/spring-batch/docs/6.0.x/api/org/springframework/batch/core/job/Job.html) Bean，则必须使用 `spring.batch.job.name` 指定应执行的 Job。

您可以禁用运行在应用程序上下文中找到的 [`Job`](https://docs.spring.io/spring-batch/docs/6.0.x/api/org/springframework/batch/core/job/Job.html)，如下例所示：

::: code-group
```properties [Properties]
spring.batch.job.enabled=false
```

```yaml [YAML]
spring:
  batch:
    job:
      enabled: false
```
:::

有关更多详细信息，请参阅 [`BatchAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-batch/src/main/java/org/springframework/boot/batch/autoconfigure/BatchAutoConfiguration.java)、[`BatchJdbcAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-batch-jdbc/src/main/java/org/springframework/boot/batch/jdbc/autoconfigure/BatchJdbcAutoConfiguration.java) 和 [`BatchDataMongoAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-batch-data-mongodb/src/main/java/org/springframework/boot/batch/mongodb/autoconfigure/BatchDataMongoAutoConfiguration.java)。
