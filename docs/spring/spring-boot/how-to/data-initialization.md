# 数据库初始化 {#howto.data-initialization}

SQL数据库可以根据你使用的技术栈以不同方式进行初始化。
当然，如果数据库是一个独立的进程，你也可以手动进行初始化。
建议使用单一机制来生成数据库模式。

## 使用Hibernate初始化数据库 {#howto.data-initialization.using-hibernate}

你可以设置`spring.jpa.hibernate.ddl-auto`来控制Hibernate的数据库初始化。
支持的值有`none`、`validate`、`update`、`create`和`create-drop`。
Spring Boot会根据你是否使用嵌入式数据库来为你选择一个默认值。
嵌入式数据库通过查看[`Connection`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/java/sql/Connection.html)类型和JDBC url来识别。
`hsqldb`、`h2`或`derby`（已废弃）是嵌入式数据库，其他则不是。
如果识别到嵌入式数据库且未检测到模式管理器（Flyway或Liquibase），`ddl-auto`默认为`create-drop`。
在所有其他情况下，默认为`none`。

从内存数据库切换到"真实"数据库时要小心，不要对新平台中表和数据的存在做出假设。
你要么必须显式设置`ddl-auto`，要么使用其他机制之一来初始化数据库。

::: info 注意
你可以通过启用`org.hibernate.SQL`日志记录器来输出模式创建。
如果你启用了[调试模式](/spring/spring-boot/reference/features/logging#features.logging.console-output)，这将自动为你完成。
:::

此外，启动时处于classpath根目录下的`import.sql`文件会被执行。这在demos或测试时很有用，但在生产环境中你可能不期望这样。这是Hibernate的特性，和Spring没有一点关系。

## 使用基本SQL脚本初始化数据库 {#howto.data-initialization.using-basic-sql-scripts}

Spring Boot可以自动创建JDBC [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)或R2DBC [`ConnectionFactory`](https://r2dbc.io/spec/1.0.0.RELEASE/api/io/r2dbc/spi/ConnectionFactory.html)的模式（DDL脚本）并初始化其数据（DML脚本）。

默认情况下，它从`optional:classpath*:schema.sql`加载模式脚本，从`optional:classpath*:data.sql`加载数据脚本。
这些模式和数据脚本的位置可以分别使用`spring.sql.init.schema-locations`和`spring.sql.init.data-locations`进行自定义。
`optional:`前缀意味着即使文件不存在，应用程序也会启动。
如果希望在文件不存在时应用程序启动失败，请删除`optional:`前缀。

此外，Spring Boot还会处理`optional:classpath*:schema-${platform}.sql`和`optional:classpath*:data-${platform}.sql`文件（如果存在），其中`${platform}`是`spring.sql.init.platform`的值。
这允许你在必要时切换到特定于数据库的脚本。
例如，你可以选择将其设置为数据库的供应商名称（`hsqldb`、`h2`、`oracle`、`mysql`、`postgresql`等）。

默认情况下，SQL数据库初始化仅在使用嵌入式内存数据库时执行。
要始终初始化SQL数据库，无论其类型如何，请将`spring.sql.init.mode`设置为`always`。
同样，要禁用初始化，请将`spring.sql.init.mode`设置为`never`。
默认情况下，Spring Boot启用其基于脚本的数据库初始化器的快速失败功能。
这意味着，如果脚本导致异常，应用程序将无法启动。
你可以通过设置`spring.sql.init.continue-on-error`来调整该行为。

默认情况下，基于脚本的[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)初始化在创建任何JPA [`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html) bean之前执行。
`schema.sql`可用于为JPA管理的实体创建模式，`data.sql`可用于填充数据。
虽然我们不建议使用多种数据源初始化技术，但如果你希望基于脚本的[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)初始化能够建立在Hibernate执行的模式创建之上，请将`spring.jpa.defer-datasource-initialization`设置为`true`。
这将把数据源初始化推迟到任何[`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html) bean被创建和初始化之后。
然后，`schema.sql`可用于对Hibernate执行的任何模式创建进行补充，`data.sql`可用于填充数据。

::: info 注意
初始化脚本支持`--`用于单行注释，`/0 1/`用于块注释。
不支持其他注释格式。
:::

如果你使用[高级数据库迁移工具](/spring/spring-boot/how-to/data-initialization#howto.data-initialization.migration-tool)，如Flyway或Liquibase，你应该单独使用它们来创建和初始化模式。
不建议将基本的`schema.sql`和`data.sql`脚本与Flyway或Liquibase一起使用，该支持将在未来版本中移除。

如果你需要使用高级数据库迁移工具初始化测试数据，请参阅关于[Flyway](/spring/spring-boot/how-to/data-initialization#howto.data-initialization.migration-tool.flyway-tests)和[Liquibase](/spring/spring-boot/how-to/data-initialization#howto.data-initialization.migration-tool.liquibase-tests)的章节。

## 初始化Spring Batch数据库 {#howto.data-initialization.batch}

如果你使用Spring Batch，它预先打包了适用于大多数流行数据库平台的SQL初始化脚本。
Spring Boot可以检测你的数据库类型并在启动时执行这些脚本。
如果你使用嵌入式数据库，这将默认发生。
你也可以为任何数据库类型启用它，如下例所示：

::: code-group
```properties [Properties]
spring.batch.jdbc.initialize-schema=always
```

```yaml [YAML]
spring:
  batch:
    jdbc:
      initialize-schema: "always"
```
:::

你也可以通过将`spring.batch.jdbc.initialize-schema`设置为`never`来显式关闭初始化。

## 使用高级数据迁移工具 {#howto.data-initialization.migration-tool}

Spring Boot支持两种高级数据迁移工具[Flyway](https://flywaydb.org/)\(基于SQL\)和[Liquibase](https://www.liquibase.org/)\(XML\)。

### 启动时执行Flyway数据库迁移 {#howto.data-initialization.migration-tool.flyway}

要在启动时自动运行Flyway数据库迁移，请将相应的Flyway模块添加到你的classpath中。
内存数据库和基于文件的数据库由`spring-boot-starter-flyway` starter支持。
其他情况还需要特定于数据库的模块。
例如，PostgreSQL使用`org.flywaydb:flyway-database-postgresql`，MySQL使用`org.flywaydb:flyway-mysql`。
更多详情请参阅[Flyway文档](https://documentation.red-gate.com/fd/supported-databases-and-versions-143754067.html)。

通常，迁移是形如`V<VERSION>__<NAME>.sql`的脚本（其中`<VERSION>`是下划线分隔的版本号，如'1'或'2_1'）。
默认情况下，它们位于名为`classpath:db/migration`的目录中，但你可以通过设置`spring.flyway.locations`来修改该位置。
这是一个逗号分隔的列表，包含一个或多个`classpath:`或`filesystem:`位置。
例如，以下配置将在默认classpath位置和`/opt/migration`目录中搜索脚本：

::: code-group
```properties [Properties]
spring.flyway.locations=classpath:db/migration,filesystem:/opt/migration
```

```yaml [YAML]
spring:
  flyway:
    locations: "classpath:db/migration,filesystem:/opt/migration"
```
:::

你还可以添加特殊的`{vendor}`占位符来使用特定于供应商的脚本。
假设如下：

::: code-group
```properties [Properties]
spring.flyway.locations=classpath:db/migration/{vendor}
```

```yaml [YAML]
spring:
  flyway:
    locations: "classpath:db/migration/{vendor}"
```
:::

上述配置不使用`db/migration`，而是根据数据库类型设置要使用的目录（例如MySQL使用`db/migration/mysql`）。
支持的数据库列表可在[`DatabaseDriver`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/DatabaseDriver.html)中找到。

迁移也可以用Java编写。
Flyway将自动配置任何实现了[`JavaMigration`](https://javadoc.io/doc/org.flywaydb/flyway-core/12.4.0/org/flywaydb/core/api/migration/JavaMigration.html)的bean。

[`FlywayProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/flyway/autoconfigure/FlywayProperties.html)提供了Flyway的大部分设置以及一小组可用于禁用迁移或关闭位置检查的附加属性。
如果你需要对配置进行更多控制，请考虑注册一个[`FlywayConfigurationCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/flyway/autoconfigure/FlywayConfigurationCustomizer.html) bean。

Spring Boot调用`Flyway.migrate()`来执行数据库迁移。
如果你想要更多控制，请提供一个实现了[`FlywayMigrationStrategy`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/flyway/autoconfigure/FlywayMigrationStrategy.html)的[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)。

Flyway支持SQL和Java[回调](https://documentation.red-gate.com/fd/callbacks-275218509.html)。
要使用基于SQL的回调，请将回调脚本放在`classpath:db/migration`目录中。
要使用基于Java的回调，请创建一个或多个实现了[`Callback`](https://javadoc.io/doc/org.flywaydb/flyway-core/12.4.0/org/flywaydb/core/api/callback/Callback.html)的bean。
任何此类bean都会自动注册到[`Flyway`](https://javadoc.io/doc/org.flywaydb/flyway-core/12.4.0/org/flywaydb/core/Flyway.html)。
它们可以使用[`@Order`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/annotation/Order.html)或实现[`Ordered`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/Ordered.html)来排序。

默认情况下，Flyway自动装配你上下文中的(`@Primary`) [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)并将其用于迁移。
如果你想使用不同的[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)，你可以创建一个并将其[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)标记为[`@FlywayDataSource`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/flyway/autoconfigure/FlywayDataSource.html)。
如果这样做并且想要两个数据源（例如通过保留主要的自动配置[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)），请记住将[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)注解的`defaultCandidate`属性设置为`false`。
或者，你可以通过在外部属性中设置`spring.flyway.[url,user,password]`来使用Flyway的原生[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)。
设置`spring.flyway.url`或`spring.flyway.user`就足以让Flyway使用自己的[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)。
如果三个属性中的任何一个未设置，将使用其等效的`spring.datasource`属性的值。

你还可以使用Flyway为特定场景提供数据。
例如，你可以将特定于测试的迁移放在`src/test/resources`中，它们仅在你的应用程序启动进行测试时运行。
此外，你可以使用特定于配置文件的配置来自定义`spring.flyway.locations`，以便某些迁移仅在特定配置文件处于活动状态时运行。
例如，在`application-dev.properties`中，你可以指定以下设置：

::: code-group
```properties [Properties]
spring.flyway.locations=classpath:/db/migration,classpath:/dev/db/migration
```

```yaml [YAML]
spring:
  flyway:
    locations: "classpath:/db/migration,classpath:/dev/db/migration"
```
:::

通过该设置，`dev/db/migration`中的迁移仅在`dev`配置文件处于活动状态时运行。

### 启动时执行Liquibase数据库迁移 {#howto.data-initialization.migration-tool.liquibase}

要在启动时自动运行Liquibase数据库迁移，请将`spring-boot-starter-liquibase` starter添加到你的classpath中。

::: info 注意
当你将`spring-boot-starter-liquibase`添加到classpath时，数据库迁移默认会在应用程序启动期间以及测试运行之前执行。
可以使用`spring.liquibase.enabled`属性，在`main`和`test`配置中设置不同的值来自定义此行为。
不可能使用两种不同的方式来初始化数据库（例如应用程序启动时使用Liquibase，测试运行时使用JPA）。
:::

默认情况下，主变更日志从`db/changelog/db.changelog-master.yaml`读取，但你可以通过设置`spring.liquibase.change-log`来更改位置。
除了YAML，Liquibase还支持JSON、XML和SQL变更日志格式。

默认情况下，Liquibase自动装配你上下文中的(`@Primary`) [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)并将其用于迁移。
如果你需要使用不同的[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)，你可以创建一个并将其[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)标记为[`@LiquibaseDataSource`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/liquibase/autoconfigure/LiquibaseDataSource.html)。
如果这样做并且想要两个数据源（例如通过保留主要的自动配置[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)），请记住将[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)注解的`defaultCandidate`属性设置为`false`。
或者，你可以通过在外部属性中设置`spring.liquibase.[driver-class-name,url,user,password]`来使用Liquibase的原生[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)。
设置`spring.liquibase.url`或`spring.liquibase.user`就足以让Liquibase使用自己的[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)。
如果三个属性中的任何一个未设置，将使用其等效的`spring.datasource`属性的值。

有关可用设置（如上下文、默认模式等）的详细信息，请参阅[`LiquibaseProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/liquibase/autoconfigure/LiquibaseProperties.html)。

如果你想在使用`Liquibase`实例之前对其进行自定义，也可以使用`Customizer<Liquibase>` bean。

### 使用Flyway进行仅测试迁移 {#howto.data-initialization.migration-tool.flyway-tests}

如果你想创建填充测试数据库的Flyway迁移，请将它们放在`src/test/resources/db/migration`中。
例如，名为`src/test/resources/db/migration/V9999__test-data.sql`的文件将在你的生产迁移之后执行，并且仅在你运行测试时执行。
你可以使用此文件来创建所需的测试数据。
此文件不会被打包到你的uber jar或容器中。

### 使用Liquibase进行仅测试迁移 {#howto.data-initialization.migration-tool.liquibase-tests}

如果你想创建填充测试数据库的Liquibase迁移，你可以利用[Liquibase上下文](https://docs.liquibase.com/reference-guide/changelog-attributes/what-are-contexts)。
另请参阅相关[博客文章](https://www.liquibase.com/blog/contexts-vs-labels)。

实际上，这意味着向包含测试数据的changeset添加`context:@test`属性，例如：

```sql
--liquibase formatted sql

--changeset alice:1 context:@test
insert into project (id, name) values (1, 'Spring Boot');
```

并在你希望应用包含测试数据的changeset的环境中使用`spring.liquibase.contexts=test`。

## 依赖已初始化的数据库 {#howto.data-initialization.dependencies}

数据库初始化在应用程序启动时作为应用程序上下文刷新的一部分执行。
为了允许在启动期间访问已初始化的数据库，充当数据库初始化器的bean和需要已初始化数据库的bean会被自动检测。
其初始化依赖于已初始化数据库的bean被配置为依赖于执行初始化的bean。
如果在启动期间，你的应用程序尝试访问数据库而数据库尚未初始化，你可以配置额外的检测来识别初始化数据库的bean和需要已初始化数据库的bean。

### 检测数据库初始化器 {#howto.data-initialization.dependencies.initializer-detection}

Spring Boot将自动检测以下类型的初始化SQL数据库的bean：

- [`DataSourceScriptDatabaseInitializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/init/DataSourceScriptDatabaseInitializer.html)
- [`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html)
- [`Flyway`](https://javadoc.io/doc/org.flywaydb/flyway-core/12.4.0/org/flywaydb/core/Flyway.html)
- [`FlywayMigrationInitializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/flyway/autoconfigure/FlywayMigrationInitializer.html)
- [`R2dbcScriptDatabaseInitializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/r2dbc/init/R2dbcScriptDatabaseInitializer.html)
- [`SpringLiquibase`](https://javadoc.io/doc/org.liquibase/liquibase-core/5.0.4/liquibase/integration/spring/SpringLiquibase.html)

如果你使用的是数据库初始化库的第三方starter，它可能会提供一个检测器，以便其他类型的bean也能被自动检测。
要让其他bean被检测到，请在`META-INF/spring.factories`中注册一个[`DatabaseInitializerDetector`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/sql/init/dependency/DatabaseInitializerDetector.html)实现。

### 检测依赖数据库初始化的Bean {#howto.data-initialization.dependencies.depends-on-initialization-detection}

Spring Boot将自动检测以下依赖于数据库初始化的bean类型：

- [`AbstractEntityManagerFactoryBean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/orm/jpa/AbstractEntityManagerFactoryBean.html)（除非`spring.jpa.defer-datasource-initialization`设置为`true`）
- [`DSLContext`](https://www.jooq.org/javadoc/3.21.9/org/jooq/DSLContext.html)（jOOQ）
- [`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html)（除非`spring.jpa.defer-datasource-initialization`设置为`true`）
- [`JdbcClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/simple/JdbcClient.html)
- [`JdbcOperations`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/JdbcOperations.html)
- [`NamedParameterJdbcOperations`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/namedparam/NamedParameterJdbcOperations.html)

如果你使用的是第三方starter数据访问库，它可能会提供一个检测器，以便其他类型的bean也能被自动检测。
要让其他bean被检测到，请在`META-INF/spring.factories`中注册一个[`DependsOnDatabaseInitializationDetector`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/sql/init/dependency/DependsOnDatabaseInitializationDetector.html)实现。
或者，用[`@DependsOnDatabaseInitialization`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/sql/init/dependency/DependsOnDatabaseInitialization.html)注解bean的类或其[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)方法。
