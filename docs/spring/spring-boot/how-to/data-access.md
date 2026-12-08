# 数据访问 {#howto.data-access}

Spring Boot 包含许多用于处理数据源的 starter。
本节回答与此相关的问题。

## 配置自定义数据源 {#howto.data-access.configure-custom-datasource}

要配置你自己的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)，请在你的配置中定义该类型的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)。
Spring Boot 会在任何需要数据源的地方重用你的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)，包括数据库初始化。
如果你需要外部化某些设置，可以将你的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 绑定到环境（参见[第三方配置](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.third-party-configuration)）。

以下示例展示了如何在 bean 中定义数据源：

::: code-group
```java [Java]
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyDataSourceConfiguration {

	@Bean
	@ConfigurationProperties("app.datasource")
	public SomeDataSource dataSource() {
		return new SomeDataSource();
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyDataSourceConfiguration {

	@Bean
	@ConfigurationProperties("app.datasource")
	fun dataSource(): SomeDataSource {
		return SomeDataSource()
	}

}
```
:::

以下示例展示了如何通过设置属性来定义数据源：

::: code-group
```properties [Properties]
app.datasource.url=jdbc:h2:mem:mydb
app.datasource.username=sa
app.datasource.pool-size=30
```

```yaml [YAML]
app:
  datasource:
    url: "jdbc:h2:mem:mydb"
    username: "sa"
    pool-size: 30
```
:::

假设 `SomeDataSource` 具有 URL、用户名和连接池大小的常规 JavaBean 属性，这些设置会在 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 可供其他组件使用之前自动绑定。

Spring Boot 还提供了一个实用的构建器类，称为 [`DataSourceBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/DataSourceBuilder.html)，可用于创建标准数据源之一（如果它在类路径上）。
构建器可以根据类路径上可用的内容检测要使用哪个数据源。
它还会根据 JDBC URL 自动检测驱动程序。

以下示例展示了如何使用 [`DataSourceBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/DataSourceBuilder.html) 创建数据源：

::: code-group
```java [Java]
import javax.sql.DataSource;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyDataSourceConfiguration {

	@Bean
	@ConfigurationProperties("app.datasource")
	public DataSource dataSource() {
		return DataSourceBuilder.create().build();
	}

}
```

```kotlin [Kotlin]
import javax.sql.DataSource

import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.boot.jdbc.DataSourceBuilder
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyDataSourceConfiguration {

	@Bean
	@ConfigurationProperties("app.datasource")
	fun dataSource(): DataSource {
		return DataSourceBuilder.create().build()
	}

}
```
:::

要使用该 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 运行应用程序，你只需要连接信息。
还可以提供特定于连接池的设置。
有关更多详情，请查看将在运行时使用的实现。

以下示例展示了如何通过设置属性来定义 JDBC 数据源：

::: code-group
```properties [Properties]
app.datasource.url=jdbc:mysql://localhost/test
app.datasource.username=dbuser
app.datasource.password=dbpass
app.datasource.pool-size=30
```

```yaml [YAML]
app:
  datasource:
    url: "jdbc:mysql://localhost/test"
    username: "dbuser"
    password: "dbpass"
    pool-size: 30
```
:::

但是，由于方法的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 返回类型，存在一个问题。
这隐藏了连接池的实际类型，因此不会为你的自定义 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 生成配置属性元数据，并且 IDE 中没有自动完成功能。
要解决此问题，请使用构建器的 `type(Class)` 方法指定要构建的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 类型并更新方法的返回类型。
例如，以下展示了如何使用 [`DataSourceBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/DataSourceBuilder.html) 创建 [`HikariDataSource`](https://javadoc.io/doc/com.zaxxer/HikariCP/7.0.2/com.zaxxer.hikari/com/zaxxer/hikari/HikariDataSource.html)：

::: code-group
```java [Java]
import com.zaxxer.hikari.HikariDataSource;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyDataSourceConfiguration {

	@Bean
	@ConfigurationProperties("app.datasource")
	public HikariDataSource dataSource() {
		return DataSourceBuilder.create().type(HikariDataSource.class).build();
	}

}
```

```kotlin [Kotlin]
import com.zaxxer.hikari.HikariDataSource
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.boot.jdbc.DataSourceBuilder
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyDataSourceConfiguration {

	@Bean
	@ConfigurationProperties("app.datasource")
	fun dataSource(): HikariDataSource {
		return DataSourceBuilder.create().type(HikariDataSource::class.java).build()
	}

}
```
:::

不幸的是，这个基本设置不起作用，因为 Hikari 没有 `url` 属性。
相反，它有一个 `jdbc-url` 属性，这意味着你必须按如下方式重写配置：

::: code-group
```properties [Properties]
app.datasource.jdbc-url=jdbc:mysql://localhost/test
app.datasource.username=dbuser
app.datasource.password=dbpass
app.datasource.pool-size=30
```

```yaml [YAML]
app:
  datasource:
    jdbc-url: "jdbc:mysql://localhost/test"
    username: "dbuser"
    password: "dbpass"
    pool-size: 30
```
:::

要解决此问题，请使用 [`DataSourceProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/autoconfigure/DataSourceProperties.html)，它会为你处理 `url` 到 `jdbc-url` 的转换。
你可以使用任何 [`DataSourceProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/autoconfigure/DataSourceProperties.html) 对象的 `initializeDataSourceBuilder()` 方法从其状态初始化 [`DataSourceBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/DataSourceBuilder.html)。
你可以注入 Spring Boot 自动创建的 [`DataSourceProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/autoconfigure/DataSourceProperties.html)，但是这会将你的配置拆分到 `0` 和 `1` 之间。
为避免这种情况，请使用自定义配置属性前缀定义自定义 [`DataSourceProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/autoconfigure/DataSourceProperties.html)，如以下示例所示：

::: code-group
```java [Java]
import com.zaxxer.hikari.HikariDataSource;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.jdbc.autoconfigure.DataSourceProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

@Configuration(proxyBeanMethods = false)
public class MyDataSourceConfiguration {

	@Bean
	@Primary
	@ConfigurationProperties("app.datasource")
	public DataSourceProperties dataSourceProperties() {
		return new DataSourceProperties();
	}

	@Bean
	@ConfigurationProperties("app.datasource.configuration")
	public HikariDataSource dataSource(DataSourceProperties properties) {
		return properties.initializeDataSourceBuilder().type(HikariDataSource.class).build();
	}

}
```

```kotlin [Kotlin]
import com.zaxxer.hikari.HikariDataSource
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.boot.jdbc.autoconfigure.DataSourceProperties
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.context.annotation.Primary

@Configuration(proxyBeanMethods = false)
class MyDataSourceConfiguration {

	@Bean
	@Primary
	@ConfigurationProperties("app.datasource")
	fun dataSourceProperties(): DataSourceProperties {
		return DataSourceProperties()
	}

	@Bean
	@ConfigurationProperties("app.datasource.configuration")
	fun dataSource(properties: DataSourceProperties): HikariDataSource {
		return properties.initializeDataSourceBuilder().type(HikariDataSource::class.java).build()
	}

}
```
:::

此设置等同于 Spring Boot 默认为你做的事情，除了连接池的类型是在代码中指定的，并且其设置作为 `app.datasource.configuration.*` 属性暴露。
[`DataSourceProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/autoconfigure/DataSourceProperties.html) 负责 `url` 到 `jdbc-url` 的转换，因此你可以按如下方式配置：

::: code-group
```properties [Properties]
app.datasource.url=jdbc:mysql://localhost/test
app.datasource.username=dbuser
app.datasource.password=dbpass
app.datasource.configuration.maximum-pool-size=30
```

```yaml [YAML]
app:
  datasource:
    url: "jdbc:mysql://localhost/test"
    username: "dbuser"
    password: "dbpass"
    configuration:
      maximum-pool-size: 30
```
:::

请注意，由于自定义配置在代码中指定了应使用 Hikari，`app.datasource.type` 将不起作用。

如[支持的连接池](/spring/spring-boot/reference/data/sql#data.sql.datasource.connection-pool)中所述，[`DataSourceBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/DataSourceBuilder.html) 支持几种不同的连接池。
要使用 Hikari 以外的连接池，请将其添加到类路径，使用 `type(Class)` 方法指定要使用的池类，并更新 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法的返回类型以匹配。
这还将为你选择的特定连接池提供配置属性元数据。

::: tip 提示
Spring Boot 会将 Hikari 特定的设置暴露给 `spring.datasource.hikari`。
此示例使用更通用的 `configuration` 子命名空间，因为该示例不支持多个数据源实现。
:::

有关更多详情，请参阅[配置数据源](/spring/spring-boot/reference/data/sql#data.sql.datasource)和 [`DataSourceAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-jdbc/src/main/java/org/springframework/boot/jdbc/autoconfigure/DataSourceAutoConfiguration.java) 类。

## 配置两个数据源 {#howto.data-access.configure-two-datasources}

要定义额外的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)，可以使用与上一节类似的方法。
一个关键区别是 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 必须使用 `defaultCandidate=false` 声明。
这可以防止自动配置的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 退出。

::: info 注意
[Spring Framework 参考文档](https://docs.spring.io/spring-framework/reference/7.0/core/beans/dependencies/factory-autowire.html#beans-factory-autowire-candidate)更详细地描述了此功能。
:::

要允许在需要的地方注入额外的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)，还需要使用 [`@Qualifier`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Qualifier.html) 对其进行注解，如以下示例所示：

::: code-group
```java [Java]
import com.zaxxer.hikari.HikariDataSource;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyAdditionalDataSourceConfiguration {

	@Qualifier("second")
	@Bean(defaultCandidate = false)
	@ConfigurationProperties("app.datasource")
	public HikariDataSource secondDataSource() {
		return DataSourceBuilder.create().type(HikariDataSource.class).build();
	}

}
```

```kotlin [Kotlin]
import com.zaxxer.hikari.HikariDataSource

import org.springframework.beans.factory.annotation.Qualifier
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.boot.jdbc.DataSourceBuilder
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyAdditionalDataSourceConfiguration {

	@Qualifier("second")
	@Bean(defaultCandidate = false)
	@ConfigurationProperties("app.datasource")
	fun secondDataSource(): HikariDataSource {
		return DataSourceBuilder.create().type(HikariDataSource::class.java).build()
	}

}
```
:::

要使用额外的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)，请使用相同的 [`@Qualifier`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Qualifier.html) 注解注入点。

自动配置的数据源和额外的数据源可以按如下方式配置：

::: code-group
```properties [Properties]
spring.datasource.url=jdbc:mysql://localhost/first
spring.datasource.username=dbuser
spring.datasource.password=dbpass
spring.datasource.configuration.maximum-pool-size=30
app.datasource.url=jdbc:mysql://localhost/second
app.datasource.username=dbuser
app.datasource.password=dbpass
app.datasource.max-total=30
```

```yaml [YAML]
spring:
  datasource:
    url: "jdbc:mysql://localhost/first"
    username: "dbuser"
    password: "dbpass"
    configuration:
      maximum-pool-size: 30
app:
  datasource:
    url: "jdbc:mysql://localhost/second"
    username: "dbuser"
    password: "dbpass"
    max-total: 30
```
:::

通过 `spring.datasource.configuration.*` 属性可以获得自动配置的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 的更高级、特定于实现的配置。
你也可以将相同的概念应用于额外的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)，如以下示例所示：

::: code-group
```java [Java]
import com.zaxxer.hikari.HikariDataSource;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.jdbc.autoconfigure.DataSourceProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyCompleteAdditionalDataSourceConfiguration {

	@Qualifier("second")
	@Bean(defaultCandidate = false)
	@ConfigurationProperties("app.datasource")
	public DataSourceProperties secondDataSourceProperties() {
		return new DataSourceProperties();
	}

	@Qualifier("second")
	@Bean(defaultCandidate = false)
	@ConfigurationProperties("app.datasource.configuration")
	public HikariDataSource secondDataSource(@Qualifier("second") DataSourceProperties dataSourceProperties) {
		return dataSourceProperties.initializeDataSourceBuilder().type(HikariDataSource.class).build();
	}

}
```

```kotlin [Kotlin]
import com.zaxxer.hikari.HikariDataSource

import org.springframework.beans.factory.annotation.Qualifier
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.boot.jdbc.autoconfigure.DataSourceProperties
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyCompleteAdditionalDataSourceConfiguration {

	@Qualifier("second")
	@Bean(defaultCandidate = false)
	@ConfigurationProperties("app.datasource")
	fun secondDataSourceProperties(): DataSourceProperties {
		return DataSourceProperties()
	}

	@Qualifier("second")
	@Bean(defaultCandidate = false)
	@ConfigurationProperties("app.datasource.configuration")
	fun secondDataSource(@Qualifier("second") dataSourceProperties: DataSourceProperties): HikariDataSource {
		return dataSourceProperties.initializeDataSourceBuilder().type(HikariDataSource::class.java).build()
	}

}
```
:::

上面的示例使用与 Spring Boot 在自动配置中使用的相同逻辑配置额外的数据源。
请注意，`app.datasource.configuration.*` 属性根据所选实现提供高级设置。

与[配置单个自定义 `DataSource`](/spring/spring-boot/how-to/data-access#howto.data-access.configure-custom-datasource) 一样，可以使用 [`DataSourceBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/DataSourceBuilder.html) 上的 `type(Class)` 方法自定义一个或两个 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) bean 的类型。
有关支持的类型的详细信息，请参阅[支持的连接池](/spring/spring-boot/reference/data/sql#data.sql.datasource.connection-pool)。

## 使用Spring Data仓库 {#howto.data-access.spring-data-repositories}

Spring Data 可以创建各种风格的 [`Repository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/Repository.html) 接口实现。
只要这些 [`Repository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/Repository.html) 实现包含在[自动配置包](/spring/spring-boot/reference/using/auto-configuration#using.auto-configuration.packages)中（通常是使用 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) 或 [`@EnableAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/EnableAutoConfiguration.html) 注解的主应用程序类的包或子包），Spring Boot 会为你处理所有这些。

对于许多应用程序，你只需要将正确的 Spring Data 依赖项放在类路径上。
JPA 有 `spring-boot-starter-data-jpa`，Mongodb 有 `spring-boot-starter-data-mongodb`，以及其他支持技术的各种 starter。
要开始使用，请创建一些仓库接口来处理你的 [`@Entity`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/Entity.html) 对象。

Spring Boot 通过扫描[自动配置包](/spring/spring-boot/reference/using/auto-configuration#using.auto-configuration.packages)来确定你的 [`Repository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/Repository.html) 实现的位置。
要获得更多控制，请使用 Spring Data 的 `@Enable…Repositories` 注解。

有关 Spring Data 的更多信息，请参阅 [Spring Data 项目页面](https://spring.io/projects/spring-data)。

## 从Spring配置分离@Entity定义 {#howto.data-access.separate-entity-definitions-from-spring-configuration}

Spring Boot 通过扫描[自动配置包](/spring/spring-boot/reference/using/auto-configuration#using.auto-configuration.packages)来确定你的 [`@Entity`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/Entity.html) 定义的位置。
要获得更多控制，请使用 [`@EntityScan`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/persistence/autoconfigure/EntityScan.html) 注解，如以下示例所示：

::: code-group
```java [Java]
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.persistence.autoconfigure.EntityScan;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
@EnableAutoConfiguration
@EntityScan(basePackageClasses = City.class)
public class MyApplication {

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.EnableAutoConfiguration
import org.springframework.boot.persistence.autoconfigure.EntityScan
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
@EnableAutoConfiguration
@EntityScan(basePackageClasses = [City::class])
class MyApplication {

	// ...

}
```
:::

## 过滤扫描的 @Entity 定义 {#howto.data-access.filter-scanned-entity-definitions}

可以使用 [`ManagedClassNameFilter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/orm/jpa/persistenceunit/ManagedClassNameFilter.html) bean 过滤 [`@Entity`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/Entity.html) 定义。
这在测试中很有用，当时只需要考虑可用实体的子集。
在以下示例中，只包含来自 `com.example.app.customer` 包的实体：

::: code-group
```java [Java]
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.orm.jpa.persistenceunit.ManagedClassNameFilter;

@Configuration(proxyBeanMethods = false)
public class MyEntityScanConfiguration {

	@Bean
	public ManagedClassNameFilter entityScanFilter() {
		return (className) -> className.startsWith("com.example.app.customer.");
	}

}
```

```kotlin [Kotlin]
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.orm.jpa.persistenceunit.ManagedClassNameFilter

@Configuration(proxyBeanMethods = false)
class MyEntityScanConfiguration {

	@Bean
	fun entityScanFilter() : ManagedClassNameFilter {
		return ManagedClassNameFilter { className ->
			className.startsWith("com.example.app.customer.")
		}
	}
}
```
:::

## 配置JPA属性 {#howto.data-access.jpa-properties}

Spring Data JPA 已经提供了一些与供应商无关的配置选项（例如用于 SQL 日志记录的选项），Spring Boot 将这些选项以及 Hibernate 的更多选项作为外部配置属性公开。
其中一些会根据上下文自动检测，因此你不必设置它们。

`spring.jpa.hibernate.ddl-auto` 是一个特殊情况，因为根据运行时条件，它有不同的默认值。
如果使用嵌入式数据库且没有模式管理器（如 Liquibase 或 Flyway）处理 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)，则默认为 `create-drop`。
在所有其他情况下，默认为 `none`。

要使用的方言由 JPA 提供程序检测。
如果你更喜欢自己设置方言，请设置 `spring.jpa.database-platform` 属性。

最常见的设置选项如以下示例所示：

::: code-group
```properties [Properties]
spring.jpa.hibernate.naming.physical-strategy=com.example.MyPhysicalNamingStrategy
spring.jpa.show-sql=true
```

```yaml [YAML]
spring:
  jpa:
    hibernate:
      naming:
        physical-strategy: "com.example.MyPhysicalNamingStrategy"
    show-sql: true
```
:::

此外，当创建本地 [`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html) 时，`0` 中的所有属性都会作为普通 JPA 属性传递（去除前缀）。

::: warning 警告
你需要确保 `0` 下定义的名称与 JPA 提供程序期望的名称完全匹配。
Spring Boot 不会对这些条目进行任何形式的宽松绑定。

例如，如果你想配置 Hibernate 的批处理大小，必须使用 `0`。
如果你使用其他形式，如 `batchSize` 或 `batch-size`，Hibernate 将不会应用该设置。
:::

::: tip 提示
如果你需要对 Hibernate 属性应用高级自定义，请考虑注册一个 [`HibernatePropertiesCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/hibernate/autoconfigure/HibernatePropertiesCustomizer.html) bean，它将在创建 [`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html) 之前被调用。
这优先于自动配置应用的任何内容。
:::

## 配置 Hibernate 命名策略 {#howto.data-access.configure-hibernate-naming-strategy}

Hibernate 使用[两种不同的命名策略](https://docs.hibernate.org/orm/7.4/userguide/html_single/#naming)将对象模型中的名称映射到相应的数据库名称。
物理策略和隐式策略实现的完全限定类名可以分别通过设置 `spring.jpa.hibernate.naming.physical-strategy` 和 `spring.jpa.hibernate.naming.implicit-strategy` 属性来配置。
或者，如果应用程序上下文中有 [`ImplicitNamingStrategy`](https://docs.jboss.org/hibernate/orm/7.4/javadocs/org/hibernate/boot/model/naming/ImplicitNamingStrategy.html) 或 [`PhysicalNamingStrategy`](https://docs.jboss.org/hibernate/orm/7.4/javadocs/org/hibernate/boot/model/naming/PhysicalNamingStrategy.html) bean 可用，Hibernate 将自动配置为使用它们。

默认情况下，Spring Boot 使用 [`CamelCaseToUnderscoresNamingStrategy`](https://docs.jboss.org/hibernate/orm/7.4/javadocs/org/hibernate/boot/model/naming/CamelCaseToUnderscoresNamingStrategy.html) 配置物理命名策略。
使用此策略，所有点都被下划线替换，驼峰命名也被下划线替换。
此外，默认情况下，所有表名都以小写形式生成。
例如，`TelephoneNumber` 实体映射到 `telephone_number` 表。
如果你的模式需要混合大小写标识符，请定义一个自定义 [`CamelCaseToUnderscoresNamingStrategy`](https://docs.jboss.org/hibernate/orm/7.4/javadocs/org/hibernate/boot/model/naming/CamelCaseToUnderscoresNamingStrategy.html) bean，如以下示例所示：

::: code-group
```java [Java]
import org.hibernate.boot.model.naming.Identifier;
import org.hibernate.boot.model.naming.PhysicalNamingStrategySnakeCaseImpl;
import org.hibernate.engine.jdbc.env.spi.JdbcEnvironment;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyHibernateConfiguration {

	@Bean
	public PhysicalNamingStrategySnakeCaseImpl caseSensitivePhysicalNamingStrategy() {
		return new PhysicalNamingStrategySnakeCaseImpl() {

			@Override
			public Identifier toPhysicalColumnName(Identifier logicalName, JdbcEnvironment jdbcEnvironment) {
				return logicalName;
			}

		};
	}

}
```

```kotlin [Kotlin]
import org.hibernate.boot.model.naming.Identifier
import org.hibernate.boot.model.naming.PhysicalNamingStrategySnakeCaseImpl
import org.hibernate.engine.jdbc.env.spi.JdbcEnvironment
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyHibernateConfiguration {

	@Bean
	fun caseSensitivePhysicalNamingStrategy(): PhysicalNamingStrategySnakeCaseImpl {
		return object : PhysicalNamingStrategySnakeCaseImpl() {
			override fun toPhysicalColumnName(logicalName: Identifier, jdbcEnvironment: JdbcEnvironment): Identifier {
				return logicalName
			}
		}
	}

}
```
:::

如果你更喜欢使用 Hibernate 的默认设置，请设置以下属性：

::: code-group
```properties [Properties]
spring.jpa.hibernate.naming.physical-strategy=org.hibernate.boot.model.naming.PhysicalNamingStrategyStandardImpl
```

```yaml [YAML]
spring:
  jpa:
    hibernate:
      naming:
        physical-strategy: org.hibernate.boot.model.naming.PhysicalNamingStrategyStandardImpl
```
:::

或者，你可以配置以下 bean：

::: code-group
```java [Java]
import org.hibernate.boot.model.naming.PhysicalNamingStrategyStandardImpl;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
class MyHibernateConfiguration {

	@Bean
	PhysicalNamingStrategyStandardImpl caseSensitivePhysicalNamingStrategy() {
		return new PhysicalNamingStrategyStandardImpl();
	}

}
```

```kotlin [Kotlin]
import org.hibernate.boot.model.naming.PhysicalNamingStrategyStandardImpl
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
internal class MyHibernateConfiguration {

	@Bean
	fun caseSensitivePhysicalNamingStrategy(): PhysicalNamingStrategyStandardImpl {
		return PhysicalNamingStrategyStandardImpl()
	}

}
```
:::

有关更多详情，请参阅 [`HibernateJpaAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-hibernate/src/main/java/org/springframework/boot/hibernate/autoconfigure/HibernateJpaAutoConfiguration.java) 和 [`JpaBaseConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-jpa/src/main/java/org/springframework/boot/jpa/autoconfigure/JpaBaseConfiguration.java)。

## 配置 Hibernate 二级缓存 {#howto.data-access.configure-hibernate-second-level-caching}

Hibernate [二级缓存](https://docs.hibernate.org/orm/7.4/userguide/html_single/#caching)可以为一系列缓存提供程序进行配置。
与其配置 Hibernate 再次查找缓存提供程序，不如尽可能提供上下文中可用的那个。

要使用 JCache 执行此操作，首先确保类路径上有 `org.hibernate.orm:hibernate-jcache`。
然后，添加一个 [`HibernatePropertiesCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/hibernate/autoconfigure/HibernatePropertiesCustomizer.html) bean，如以下示例所示：

::: code-group
```java [Java]
import org.hibernate.cache.jcache.ConfigSettings;

import org.springframework.boot.hibernate.autoconfigure.HibernatePropertiesCustomizer;
import org.springframework.cache.jcache.JCacheCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyHibernateSecondLevelCacheConfiguration {

	@Bean
	public HibernatePropertiesCustomizer hibernateSecondLevelCacheCustomizer(JCacheCacheManager cacheManager) {
		return (properties) -> properties.put(ConfigSettings.CACHE_MANAGER, cacheManager.getCacheManager());
	}

}
```

```kotlin [Kotlin]
import org.hibernate.cache.jcache.ConfigSettings
import org.springframework.boot.hibernate.autoconfigure.HibernatePropertiesCustomizer
import org.springframework.cache.jcache.JCacheCacheManager
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyHibernateSecondLevelCacheConfiguration {

	@Bean
	fun hibernateSecondLevelCacheCustomizer(cacheManager: JCacheCacheManager): HibernatePropertiesCustomizer {
		return HibernatePropertiesCustomizer { properties ->
			val cacheManager = cacheManager.cacheManager
			if (cacheManager != null) {
				properties[ConfigSettings.CACHE_MANAGER] = cacheManager
			}
		}
	}

}
```
:::

此定制器将配置 Hibernate 使用与应用程序使用的相同的 [`CacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/CacheManager.html)。
也可以使用单独的 [`CacheManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/cache/CacheManager.html) 实例。
有关详情，请参阅 [Hibernate 用户指南](https://docs.hibernate.org/orm/7.4/userguide/html_single/#caching-provider-jcache)。

## 在 Hibernate 组件中使用依赖注入 {#howto.data-access.dependency-injection-in-hibernate-components}

默认情况下，Spring Boot 注册一个使用 [`BeanFactory`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/BeanFactory.html) 的 [`BeanContainer`](https://docs.jboss.org/hibernate/orm/7.4/javadocs/org/hibernate/resource/beans/container/spi/BeanContainer.html) 实现，以便转换器和实体监听器可以使用常规依赖注入。

你可以通过注册一个 [`HibernatePropertiesCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/hibernate/autoconfigure/HibernatePropertiesCustomizer.html) 来禁用或调整此行为，该定制器删除或更改 `hibernate.resource.beans.container` 属性。

## 使用自定义EntityManagerFactory {#howto.data-access.use-custom-entity-manager}

为了完全控制[`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html)的配置，你需要添加一个名为`entityManagerFactory`的[`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)，Spring Boot自动配置会根据是否存在该类型的bean来关闭它的实体管理器（entity manager）。

::: info 注意
当你自己为 [`LocalContainerEntityManagerFactoryBean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/orm/jpa/LocalContainerEntityManagerFactoryBean.html) 创建 bean 时，创建自动配置的 [`LocalContainerEntityManagerFactoryBean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/orm/jpa/LocalContainerEntityManagerFactoryBean.html) 时应用的任何自定义都会丢失。
确保使用自动配置的 [`EntityManagerFactoryBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jpa/EntityManagerFactoryBuilder.html) 以保留 JPA 和供应商属性。
如果你依赖 `spring.jpa.*` 属性来配置命名策略或 DDL 模式等内容，这一点尤为重要。
:::

## 使用多个 EntityManagerFactory {#howto.data-access.use-multiple-entity-managers}

如果你需要针对多个数据源使用 JPA，你可能需要为每个数据源创建一个 [`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html)。
Spring ORM 的 [`LocalContainerEntityManagerFactoryBean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/orm/jpa/LocalContainerEntityManagerFactoryBean.html) 允许你根据需要配置 [`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html)。
你也可以重用 [`JpaProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jpa/autoconfigure/JpaProperties.html) 来为第二个 [`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html) 绑定设置。
基于[配置第二个 `DataSource` 的示例](/spring/spring-boot/how-to/data-access#howto.data-access.configure-two-datasources)，可以定义第二个 [`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html)，如以下示例所示：

::: code-group
```java [Java]
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.function.Function;

import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.jpa.EntityManagerFactoryBuilder;
import org.springframework.boot.jpa.autoconfigure.JpaProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.orm.jpa.JpaVendorAdapter;
import org.springframework.orm.jpa.LocalContainerEntityManagerFactoryBean;
import org.springframework.orm.jpa.vendor.HibernateJpaVendorAdapter;

@Configuration(proxyBeanMethods = false)
public class MyAdditionalEntityManagerFactoryConfiguration {

	@Qualifier("second")
	@Bean(defaultCandidate = false)
	@ConfigurationProperties("app.jpa")
	public JpaProperties secondJpaProperties() {
		return new JpaProperties();
	}

	@Qualifier("second")
	@Bean(defaultCandidate = false)
	public LocalContainerEntityManagerFactoryBean secondEntityManagerFactory(@Qualifier("second") DataSource dataSource,
			@Qualifier("second") JpaProperties jpaProperties) {
		EntityManagerFactoryBuilder builder = createEntityManagerFactoryBuilder(jpaProperties);
		return builder.dataSource(dataSource).packages(Order.class).persistenceUnit("second").build();
	}

	private EntityManagerFactoryBuilder createEntityManagerFactoryBuilder(JpaProperties jpaProperties) {
		JpaVendorAdapter jpaVendorAdapter = createJpaVendorAdapter(jpaProperties);
		Function<DataSource, Map<String, ?>> jpaPropertiesFactory = (dataSource) -> createJpaProperties(dataSource,
				jpaProperties.getProperties());
		return new EntityManagerFactoryBuilder(jpaVendorAdapter, jpaPropertiesFactory, null);
	}

	private JpaVendorAdapter createJpaVendorAdapter(JpaProperties jpaProperties) {
		// ... map JPA properties as needed
		return new HibernateJpaVendorAdapter();
	}

	private Map<String, ?> createJpaProperties(DataSource dataSource, Map<String, ?> existingProperties) {
		Map<String, ?> jpaProperties = new LinkedHashMap<>(existingProperties);
		// ... map JPA properties that require the DataSource (e.g. DDL flags)
		return jpaProperties;
	}

}
```

```kotlin [Kotlin]
import org.springframework.beans.factory.annotation.Qualifier
import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.boot.jpa.EntityManagerFactoryBuilder
import org.springframework.boot.jpa.autoconfigure.JpaProperties
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.orm.jpa.JpaVendorAdapter
import org.springframework.orm.jpa.LocalContainerEntityManagerFactoryBean
import org.springframework.orm.jpa.vendor.HibernateJpaVendorAdapter
import javax.sql.DataSource

@Suppress("UNUSED_PARAMETER")
@Configuration(proxyBeanMethods = false)
class MyAdditionalEntityManagerFactoryConfiguration {

	@Qualifier("second")
	@Bean(defaultCandidate = false)
	@ConfigurationProperties("app.jpa")
	fun secondJpaProperties(): JpaProperties {
		return JpaProperties()
	}

	@Qualifier("second")
	@Bean(defaultCandidate = false)
	fun secondEntityManagerFactory(
		@Qualifier("second") dataSource: DataSource,
		@Qualifier("second") jpaProperties: JpaProperties
	): LocalContainerEntityManagerFactoryBean {
		val builder = createEntityManagerFactoryBuilder(jpaProperties)
		return builder.dataSource(dataSource).packages(Order::class.java).persistenceUnit("second").build()
	}

	private fun createEntityManagerFactoryBuilder(jpaProperties: JpaProperties): EntityManagerFactoryBuilder {
		val jpaVendorAdapter = createJpaVendorAdapter(jpaProperties)
		val jpaPropertiesFactory = { dataSource: DataSource ->
				createJpaProperties(dataSource, jpaProperties.properties) }
		return EntityManagerFactoryBuilder(jpaVendorAdapter, jpaPropertiesFactory, null)
	}

	private fun createJpaVendorAdapter(jpaProperties: JpaProperties): JpaVendorAdapter {
		// ... map JPA properties as needed
		return HibernateJpaVendorAdapter()
	}

	private fun createJpaProperties(dataSource: DataSource, existingProperties: Map<String, *>): Map<String, *> {
		val jpaProperties: Map<String, *> = LinkedHashMap(existingProperties)
		// ... map JPA properties that require the DataSource (e.g. DDL flags)
		return jpaProperties
	}

}
```
:::

上面的示例使用 `@Qualifier("second")` 限定的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) bean 创建了一个 [`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html)。
它扫描与 `Order` 位于同一包中的实体。
可以使用 `app.jpa` 命名空间映射额外的 JPA 属性。
使用 `@Bean(defaultCandidate=false)` 允许定义 `secondJpaProperties` 和 `secondEntityManagerFactory` bean，而不会干扰相同类型的自动配置 bean。

::: info 注意
[Spring Framework 参考文档](https://docs.spring.io/spring-framework/reference/7.0/core/beans/dependencies/factory-autowire.html#beans-factory-autowire-candidate)更详细地描述了此功能。
:::

你应该为任何需要 JPA 访问的其他数据源提供类似的配置。
为了完整起见，你还需要为每个 [`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html) 配置一个 [`JpaTransactionManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/orm/jpa/JpaTransactionManager.html)。
或者，你可以使用跨越两者的 JTA 事务管理器。

如果你使用 Spring Data，你需要相应地配置 [`@EnableJpaRepositories`](https://docs.spring.io/spring-data/jpa/reference/2026.0.3/api/java/org/springframework/data/jpa/repository/config/EnableJpaRepositories.html)，如以下示例所示：

::: code-group
```java [Java]
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@Configuration(proxyBeanMethods = false)
@EnableJpaRepositories(basePackageClasses = Order.class, entityManagerFactoryRef = "entityManagerFactory")
public class OrderConfiguration {

}
```

```kotlin [Kotlin]
import org.springframework.context.annotation.Configuration
import org.springframework.data.jpa.repository.config.EnableJpaRepositories

@Configuration(proxyBeanMethods = false)
@EnableJpaRepositories(basePackageClasses = [Order::class], entityManagerFactoryRef = "entityManagerFactory")
class OrderConfiguration
```
:::

::: code-group
```java [Java]
import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@Configuration(proxyBeanMethods = false)
@EnableJpaRepositories(basePackageClasses = Customer.class, entityManagerFactoryRef = "secondEntityManagerFactory")
public class CustomerConfiguration {

}
```

```kotlin [Kotlin]
import org.springframework.context.annotation.Configuration
import org.springframework.data.jpa.repository.config.EnableJpaRepositories

@Configuration(proxyBeanMethods = false)
@EnableJpaRepositories(basePackageClasses = [Customer::class], entityManagerFactoryRef = "secondEntityManagerFactory")
class CustomerConfiguration
```
:::

## 使用普通的persistence.xml {#howto.data-access.use-traditional-persistence-xml}

默认情况下，Spring Boot 不会搜索或使用 `META-INF/persistence.xml`。
如果你更喜欢使用传统的 `persistence.xml`，你需要定义自己的 [`LocalEntityManagerFactoryBean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/orm/jpa/LocalEntityManagerFactoryBean.html) 类型的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)（ID 为 'entityManagerFactory'）并在其中设置持久化单元名称。

有关默认设置，请参阅 [`JpaBaseConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-jpa/src/main/java/org/springframework/boot/jpa/autoconfigure/JpaBaseConfiguration.java)。

## 使用Spring Data JPA和Mongo仓库 {#howto.data-access.use-spring-data-jpa-and-mongo-repositories}

Spring Data JPA 和 Spring Data Mongo 都可以自动为你创建 [`Repository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/Repository.html) 实现。
如果它们都在类路径上，你可能需要做一些额外的配置来告诉 Spring Boot 要创建哪些仓库。
最明确的方法是使用标准的 Spring Data [`@EnableJpaRepositories`](https://docs.spring.io/spring-data/jpa/reference/2026.0.3/api/java/org/springframework/data/jpa/repository/config/EnableJpaRepositories.html) 和 [`@EnableMongoRepositories`](https://docs.spring.io/spring-data/mongodb/reference/2026.0.3/api/java/org/springframework/data/mongodb/repository/config/EnableMongoRepositories.html) 注解并提供你的 [`Repository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/Repository.html) 接口的位置。

还有一些标志（`0` 和 `1`）可用于在外部配置中开启和关闭自动配置的仓库。
例如，如果你想关闭 Mongo 仓库但仍使用自动配置的 [`MongoTemplate`](https://docs.spring.io/spring-data/mongodb/reference/2026.0.3/api/java/org/springframework/data/mongodb/core/MongoTemplate.html)，这很有用。

其他自动配置的 Spring Data 仓库类型（Elasticsearch、Redis 等）也存在相同的障碍和相同的功能。
要使用它们，请相应地更改注解和标志的名称。

## 自定义 Spring Data 的 Web 支持 {#howto.data-access.customize-spring-data-web-support}

Spring Data 提供了简化在 Web 应用程序中使用 Spring Data 仓库的 Web 支持。
Spring Boot 在 `spring.data.web` 命名空间中提供了用于自定义其配置的属性。
请注意，如果你使用的是 Spring Data REST，你必须改用 `spring.data.rest` 命名空间中的属性。

## 将Spring Data仓库暴露为REST端点 {#howto.data-access.exposing-spring-data-repositories-as-rest}

Spring Data REST 可以将 [`Repository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/Repository.html) 实现暴露为 REST 端点，前提是已为应用程序启用了 Spring MVC。

Spring Data REST能够将`Repository`的实现暴露为REST端点，只要该应用启用Spring MVC。Spring Boot暴露一系列来自`spring.data.rest`命名空间的有用属性来定制化[RepositoryRestConfiguration](http://docs.spring.io/spring-data/rest/docs/current/api/org/springframework/data/rest/core/config/RepositoryRestConfiguration.html)，你可以使用[`RepositoryRestConfigurer`](http://docs.spring.io/spring-data/rest/docs/current/api/org/springframework/data/rest/webmvc/config/RepositoryRestConfigurer.html)提供其他定制。

::: info 注意
如果你没有为自定义 [`RepositoryRestConfigurer`](https://docs.spring.io/spring-data/rest/reference/2026.0.3/api/java/org/springframework/data/rest/webmvc/config/RepositoryRestConfigurer.html) 指定任何顺序，它会在 Spring Boot 内部使用的那个之后运行。
如果你需要指定顺序，请确保它大于 0。
:::

## 配置JPA使用的组件 {#howto.data-access.configure-a-component-that-is-used-by-jpa}

如果想配置一个JPA使用的组件，你需要确保该组件在JPA之前初始化。组件如果是Spring Boot自动配置的，Spring Boot会为你处理。例如，Flyway是自动配置的，Hibernate依赖于Flyway，这样Hibernate有机会在使用数据库前对其进行初始化。

如果自己配置组件，你可以使用[`EntityManagerFactoryDependsOnPostProcessor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jpa/autoconfigure/EntityManagerFactoryDependsOnPostProcessor.html)子类设置必要的依赖，例如，如果你正使用Hibernate搜索，并将Elasticsearch作为它的索引管理器，这样任何[`EntityManagerFactory`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManagerFactory.html) beans必须设置为依赖`elasticsearchClient` bean：

::: code-group
```java [Java]
import jakarta.persistence.EntityManagerFactory;

import org.springframework.boot.jpa.autoconfigure.EntityManagerFactoryDependsOnPostProcessor;
import org.springframework.stereotype.Component;

/**
 * {@link EntityManagerFactoryDependsOnPostProcessor} that ensures that
 * {@link EntityManagerFactory} beans depend on the {@code elasticsearchClient} bean.
 */
@Component
public class ElasticsearchEntityManagerFactoryDependsOnPostProcessor
		extends EntityManagerFactoryDependsOnPostProcessor {

	public ElasticsearchEntityManagerFactoryDependsOnPostProcessor() {
		super("elasticsearchClient");
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.jpa.autoconfigure.EntityManagerFactoryDependsOnPostProcessor
import org.springframework.stereotype.Component

@Component
class ElasticsearchEntityManagerFactoryDependsOnPostProcessor :
	EntityManagerFactoryDependsOnPostProcessor("elasticsearchClient")
```
:::

## 使用两个数据源配置 jOOQ {#howto.data-access.configure-jooq-with-multiple-datasources}

如果你需要将 jOOQ 与多个数据源一起使用，你应该为每个数据源创建自己的 [`DSLContext`](https://www.jooq.org/javadoc/3.21.9/org/jooq/DSLContext.html)。
有关更多详情，请参阅 [`JooqAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-jooq/src/main/java/org/springframework/boot/jooq/autoconfigure/JooqAutoConfiguration.java)。

::: tip 提示
特别是，[`ExceptionTranslatorExecuteListener`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jooq/autoconfigure/ExceptionTranslatorExecuteListener.html) 和 [`SpringTransactionProvider`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jooq/autoconfigure/SpringTransactionProvider.html) 可以重用，以提供与单个 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 的自动配置类似的功能。
:::
