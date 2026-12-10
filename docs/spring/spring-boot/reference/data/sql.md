# SQL 数据库 {#data.sql}

[Spring Framework](https://spring.io/projects/spring-framework) 提供了对 SQL 数据库的广泛支持，从使用 [`JdbcClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/simple/JdbcClient.html) 或 [`JdbcTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/JdbcTemplate.html) 直接访问 JDBC，到完整的”对象关系映射”技术如 Hibernate。
[Spring Data](https://spring.io/projects/spring-data) 提供了额外的功能级别：直接从接口创建 [`Repository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/Repository.html) 实现，并使用约定从方法名生成查询。

## 配置DataSource {#data.sql.datasource}

Java 的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 接口提供了处理数据库连接的标准方法。
传统上，[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 使用 `URL` 和一些凭据来建立数据库连接。

::: tip 提示
有关更高级的示例，请参阅”操作指南”中的[配置自定义数据源](/spring/spring-boot/how-to/data-access#howto.data-access.configure-custom-datasource)部分，通常用于完全控制 DataSource 的配置。
:::

### 对内嵌数据库的支持 {#data.sql.datasource.embedded}

开发应用时使用内存数据库是很方便的。显然，内存数据库不提供持久化存储；你只需要在应用启动时填充数据库，在应用结束前预先清除数据。

::: tip 提示
“操作指南”部分包含一个[关于如何初始化数据库的部分](/spring/spring-boot/how-to/data-initialization)。
:::

Spring Boot 可以自动配置嵌入式 [H2](https://www.h2database.com)、[HSQL](https://hsqldb.org/) 和 [Derby](https://db.apache.org/derby/)（已弃用）数据库。
你不需要提供任何连接 URL。
你只需要包含你想使用的嵌入式数据库的构建依赖。
如果类路径上有多个嵌入式数据库，请设置 `spring.datasource.embedded-database-connection` 配置属性来控制使用哪一个。
将该属性设置为 `none` 会禁用嵌入式数据库的自动配置。

::: info 注意
如果你在测试中使用此功能，你可能会注意到，无论你使用多少个应用程序上下文，整个测试套件都会重用同一个数据库。
如果你想确保每个上下文都有一个单独的嵌入式数据库，你应该将 `spring.datasource.generate-unique-name` 设置为 `true`。
:::

示例：典型的POM依赖如下：

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
<dependency>
	<groupId>org.hsqldb</groupId>
	<artifactId>hsqldb</artifactId>
	<scope>runtime</scope>
</dependency>
```

::: info NOTE
对于自动配置的内嵌数据库，你需要添加`spring-jdbc`依赖，在本示例中，`spring-boot-starter-data-jpa`已包含该依赖了。
:::

::: tip TIP
无论出于什么原因，你需要配置内嵌数据库的连接URL，一定要确保数据库的自动关闭是禁用的。如果使用H2，你需要设置`DB_CLOSE_ON_EXIT=FALSE`。如果使用HSQLDB，你需要确保没使用`shutdown=true`。禁用数据库的自动关闭可以让Spring Boot控制何时关闭数据库，因此在数据库不需要时可以确保关闭只发生一次。
:::

### 连接生产环境数据库 {#data.sql.datasource.production}

Production database connections can also be auto-configured by using a pooling [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html).

### DataSource Configuration {#data.sql.datasource.configuration}

DataSource configuration is controlled by external configuration properties in `spring.datasource.*`.
For example, you might declare the following section in `application.properties`:

::: code-group
```properties [Properties]
spring.datasource.url=jdbc:mysql://localhost/test
spring.datasource.username=dbuser
spring.datasource.password=dbpass
```

```yaml [YAML]
spring:
  datasource:
    url: "jdbc:mysql://localhost/test"
    username: "dbuser"
    password: "dbpass"
```
:::

::: info NOTE
你应该至少使用`spring.datasource.url`属性指定url，或Spring Boot尝试自动配置内嵌数据库。
:::

::: tip 提示
Spring Boot 可以从 URL 推断大多数数据库的 JDBC 驱动程序类。
如果需要指定特定的类，可以使用 `spring.datasource.driver-class-name` 属性。
:::

::: info NOTE
对于将要创建的池化[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)，我们需要验证是否有一个可用的[`Driver`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/java/sql/Driver.html)，所以在做其他事前会校验它。比如，如果你设置`spring.datasource.driver-class-name=com.mysql.jdbc.Driver`，然后该class加载出来，否则就会出错。
:::

See [`DataSourceProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/autoconfigure/DataSourceProperties.html) API documentation for more of the supported options.
These are the standard options that work regardless of [the actual implementation](/spring/spring-boot/reference/data/sql#data.sql.datasource.connection-pool).
It is also possible to fine-tune implementation-specific settings by using their respective prefix (`spring.datasource.hikari.*`, `spring.datasource.tomcat.*`, `spring.datasource.dbcp2.*`, and `spring.datasource.oracleucp.*`).
See the documentation of the connection pool implementation you are using for more details.

For instance, if you use the [Tomcat connection pool](https://tomcat.apache.org/tomcat-11.0-doc/jdbc-pool.html#Common_Attributes), you could customize many additional settings, as shown in the following example:

::: code-group
```properties [Properties]
spring.datasource.tomcat.max-wait=10000
spring.datasource.tomcat.max-active=50
spring.datasource.tomcat.test-on-borrow=true
```

```yaml [YAML]
spring:
  datasource:
    tomcat:
      max-wait: 10000
      max-active: 50
      test-on-borrow: true
```
:::

这将设置连接池在没有可用连接时等待 10000ms 后抛出异常，限制最大连接数为 50，并在从池中借用连接前验证连接。

### 支持的连接池 {#data.sql.datasource.connection-pool}

Spring Boot 使用以下算法选择特定实现：

1. 我们首选 [HikariCP](https://github.com/brettwooldridge/HikariCP)，因为它具有出色的性能和并发性。
   如果 HikariCP 可用，我们总是选择它。
2. 否则，如果 Tomcat 池化 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 可用，我们使用它。
3. 否则，如果 [Commons DBCP2](https://commons.apache.org/proper/commons-dbcp/) 可用，我们使用它。
4. 如果 HikariCP、Tomcat 和 DBCP2 都不可用，而 Oracle UCP 可用，我们使用它。

::: info 注意
如果你使用 `spring-boot-starter-jdbc` 或 `spring-boot-starter-data-jpa` starters，你会自动获得 HikariCP 依赖。
:::

通过指定`spring.datasource.type`属性，你可以完全抛弃该算法，然后指定数据库连接池。如果你在tomcat容器中运行应用，由于默认提供`tomcat-jdbc`，这就很重要了。

始终可以使用 [`DataSourceBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/DataSourceBuilder.html) 手动配置其他连接池。
如果你定义自己的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) bean，则不会发生自动配置。
[`DataSourceBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/DataSourceBuilder.html) 支持以下连接池：

- HikariCP
- Tomcat pooling [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)
- Commons DBCP2
- Oracle UCP &amp; `OracleDataSource`
- Spring Framework’s [`SimpleDriverDataSource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/datasource/SimpleDriverDataSource.html)
- H2 [`JdbcDataSource`](https://www.h2database.com/javadoc/org/h2/jdbcx/JdbcDataSource.html)
- PostgreSQL [`PGSimpleDataSource`](https://jdbc.postgresql.org/documentation/publicapi/org/postgresql/ds/PGSimpleDataSource.html)
- C3P0
- Vibur

### 连接JNDI数据库 {#data.sql.datasource.jndi}

如果你将 Spring Boot 应用程序部署到应用程序服务器，你可能想使用应用程序服务器的内置功能配置和管理 DataSource，并通过 JNDI 访问它。

`spring.datasource.jndi-name`属性可用来替代`spring.datasource.url`，`spring.datasource.username`和`spring.datasource.password`去从一个特定的JNDI路径获取[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)，比如，以下`application.properties`中的片段展示了如何获取JBoss AS定义的[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)：

::: code-group
```properties [Properties]
spring.datasource.jndi-name=java:jboss/datasources/customers
```

```yaml [YAML]
spring:
  datasource:
    jndi-name: "java:jboss/datasources/customers"
```
:::

### 延迟连接代理 {#data.sql.datasource.lazy-connection}

当池化 `DataSource` 被自动配置时，可以通过将 `spring.datasource.connection-fetch` 设置为 `lazy` 来将其包装在尽可能晚获取 JDBC 连接的代理中，如以下示例所示：

::: code-group
```properties [Properties]
spring.datasource.connection-fetch=lazy
```

```yaml [YAML]
spring:
  datasource:
    connection-fetch: "lazy"
```
:::

启用此功能后，JDBC 连接仅在实际需要时才从池中获取。
JDBC 事务控制可以在不从池中获取连接或与数据库通信的情况下进行；这将在第一次创建 JDBC Statement 时延迟完成。
要访问目标自动配置的 `DataSource`，请使用 `DataSource.unwrap`。

::: tip 提示
如果你将目标 `DataSource` 包装在 `TransactionAwareDataSourceProxy` 中，请确保使用具有正序号的 `BeanPostProcessor` 来完成。
:::

有关更多详细信息，请参阅 [`LazyConnectionDataSourceProxy`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/datasource/LazyConnectionDataSourceProxy.html)。

## 使用JdbcTemplate {#data.sql.jdbc-template}

Spring的[`JdbcTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/JdbcTemplate.html)和[`NamedParameterJdbcTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/namedparam/NamedParameterJdbcTemplate.html)类会被自动配置，你可以将它们直接`@Autowire`到自己的beans：

::: code-group
```java [Java]
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	private final JdbcTemplate jdbcTemplate;

	public MyBean(JdbcTemplate jdbcTemplate) {
		this.jdbcTemplate = jdbcTemplate;
	}

	public void doSomething() {
		/* @chomp:line this.jdbcTemplate ... */ this.jdbcTemplate.execute("delete from customer");
	}

}
```

```kotlin [Kotlin]
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.stereotype.Component

@Component
class MyBean(private val jdbcTemplate: JdbcTemplate) {

	fun doSomething() {
		jdbcTemplate.execute("delete from customer")
	}

}
```
:::

你可以使用 `spring.jdbc.template.*` 属性自定义模板的一些属性，如以下示例所示：

::: code-group
```properties [Properties]
spring.jdbc.template.max-rows=500
```

```yaml [YAML]
spring:
  jdbc:
    template:
      max-rows: 500
```
:::

如果需要调整 SQL 异常，你可以定义自己的 `SQLExceptionTranslator` bean，使其与自动配置的 `JdbcTemplate` 关联。

::: info 注意
[`NamedParameterJdbcTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/namedparam/NamedParameterJdbcTemplate.html) 在幕后重用相同的 [`JdbcTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/JdbcTemplate.html) 实例。
如果定义了多个 [`JdbcTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/JdbcTemplate.html) 且没有主候选者存在，则不会自动配置 [`NamedParameterJdbcTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/namedparam/NamedParameterJdbcTemplate.html)。
:::

## 使用 JdbcClient {#data.sql.jdbc-client}

Spring 的 [`JdbcClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/simple/JdbcClient.html) 根据 [`NamedParameterJdbcTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/namedparam/NamedParameterJdbcTemplate.html) 的存在而自动配置。
你也可以直接将其注入到自己的 bean 中，如以下示例所示：

::: code-group
```java [Java]
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	private final JdbcClient jdbcClient;

	public MyBean(JdbcClient jdbcClient) {
		this.jdbcClient = jdbcClient;
	}

	public void doSomething() {
		/* @chomp:line this.jdbcClient ... */ this.jdbcClient.sql("delete from customer").update();
	}

}
```

```kotlin [Kotlin]
import org.springframework.jdbc.core.simple.JdbcClient
import org.springframework.stereotype.Component

@Component
class MyBean(private val jdbcClient: JdbcClient) {

	fun doSomething() {
		jdbcClient.sql("delete from customer").update()
	}

}
```
:::

如果你依赖自动配置来创建底层的 [`JdbcTemplate`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jdbc/core/JdbcTemplate.html)，使用 `spring.jdbc.template.*` 属性的任何自定义也会在客户端中生效。

## JPA和Spring Data {#data.sql.jpa-and-spring-data}

Java持久化API是一个允许你将对象映射为关系数据库的标准技术，`spring-boot-starter-data-jpa` POM提供了一种快速上手的方式，它提供以下关键依赖：

- Hibernate：最流行的 JPA 实现之一。
- Spring Data JPA：帮助你实现基于 JPA 的仓库。
- Spring ORM：Spring Framework 的核心 ORM 支持。

::: tip TIP
我们不想在这涉及太多关于JPA或Spring Data的细节。你可以参考来自[spring.io](https://spring.io/projects/spring-data)的指南[使用JPA获取数据](https://spring.io/guides/gs/accessing-data-jpa/)，并阅读[Spring Data JPA](https://spring.io/projects/spring-data-jpa)和[Hibernate](https://hibernate.org/orm/documentation/)的参考文档。
:::

### 实体类 {#data.sql.jpa-and-spring-data.entity-classes}

传统上，JPA “Entity” 类在 `persistence.xml` 文件中指定。
使用 Spring Boot，这个文件不是必需的，而是使用”实体扫描”代替。
默认情况下会扫描[自动配置包](/spring/spring-boot/reference/using/auto-configuration#using.auto-configuration.packages)。

任何带有 [`@Entity`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/Entity.html)、[`@Embeddable`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/Embeddable.html) 或 [`@MappedSuperclass`](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/MappedSuperclass.html) 注解的类都会被考虑。
一个典型的实体类类似于以下示例：

::: code-group
```java [Java]
import java.io.Serializable;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;

@Entity
public class City implements Serializable {

	@Id
	@GeneratedValue
	private Long id;

	@Column(nullable = false)
	private String name;

	@Column(nullable = false)
	private String state;

	// ... additional members, often include @OneToMany mappings

	protected City() {
		// no-args constructor required by JPA spec
		// this one is protected since it should not be used directly
	}

	public City(String name, String state) {
		this.name = name;
		this.state = state;
	}

	public String getName() {
		return this.name;
	}

	public String getState() {
		return this.state;
	}

	// ... etc

}
```

```kotlin [Kotlin]
import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.Id
import java.io.Serializable

@Entity
class City : Serializable {

	@Id
	@GeneratedValue
	private val id: Long? = null

	@Column(nullable = false)
	var name: String? = null
		private set

	// ... etc
	@Column(nullable = false)
	var state: String? = null
		private set

	// ... additional members, often include @OneToMany mappings

	protected constructor() {
		// no-args constructor required by JPA spec
		// this one is protected since it should not be used directly
	}

	constructor(name: String?, state: String?) {
		this.name = name
		this.state = state
	}

}
```
:::

::: tip 提示
你可以使用 [`@EntityScan`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/persistence/autoconfigure/EntityScan.html) 注解自定义实体扫描位置。
请参阅”操作指南”中的[将 @Entity 定义与 Spring 配置分离](/spring/spring-boot/how-to/data-access#howto.data-access.separate-entity-definitions-from-spring-configuration)部分。
:::

### Spring Data JPA仓库 {#data.sql.jpa-and-spring-data.repositories}

Spring Data JPA仓库（repositories）是用来定义访问数据的接口。根据你的方法名，JPA查询会被自动创建，比如，一个`CityRepository`接口可能声明一个`findAllByState(String state)`方法，用来查找给定状态的所有城市。

对于比较复杂的查询，你可以使用Spring Data的[`Query`](http://docs.spring.io/spring-data/jpa/docs/current/api/org/springframework/data/jpa/repository/Query.html)注解你的方法。

Spring Data 仓库通常从 [`Repository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/Repository.html) 或 [`CrudRepository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/CrudRepository.html) 接口扩展。
如果你使用自动配置，会在[自动配置包](/spring/spring-boot/reference/using/auto-configuration#using.auto-configuration.packages)中搜索仓库。

::: tip 提示
你可以使用 [`@EnableJpaRepositories`](https://docs.spring.io/spring-data/jpa/reference/2026.0.3/api/java/org/springframework/data/jpa/repository/config/EnableJpaRepositories.html) 自定义查找仓库的位置。
:::

以下示例展示了典型的 Spring Data 仓库接口定义：

::: code-group
```java [Java]
import org.springframework.boot.docs.data.sql.jpaandspringdata.entityclasses.City;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.Repository;

public interface CityRepository extends Repository<City, Long> {

	Page<City> findAll(Pageable pageable);

	City findByNameAndStateAllIgnoringCase(String name, String state);

}
```

```kotlin [Kotlin]
import org.springframework.boot.docs.data.sql.jpaandspringdata.entityclasses.City
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.repository.Repository

interface CityRepository : Repository<City, Long> {

	fun findAll(pageable: Pageable?): Page<City>?

	fun findByNameAndStateAllIgnoringCase(name: String?, state: String?): City?

}
```
:::

Spring Data JPA 仓库支持三种不同的引导模式：default、deferred 和 lazy。
要启用延迟或懒加载引导，请将 `spring.data.jpa.repositories.bootstrap-mode` 属性分别设置为 `deferred` 或 `lazy`。
使用延迟引导时，自动配置的 [`EntityManagerFactoryBuilder`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jpa/EntityManagerFactoryBuilder.html) 需要一个引导执行器，如果可以确定的话，将使用上下文的 [`AsyncTaskExecutor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/task/AsyncTaskExecutor.html)。
如果存在多个，将使用名为 `applicationTaskExecutor` 的那个。

::: info 注意
使用延迟或懒加载引导时，确保在应用程序上下文引导阶段之后延迟对 JPA 基础设施的任何访问。
你可以使用 [`SmartInitializingSingleton`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/SmartInitializingSingleton.html) 来调用任何需要 JPA 基础设施的初始化。
对于作为 Spring bean 创建的 JPA 组件（如转换器），使用 [`ObjectProvider`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/ObjectProvider.html) 来延迟依赖项的解析（如果有的话）。
:::

::: tip TIP
我们仅仅触及了Spring Data JPA的表面，具体查看它的[参考指南](https://docs.spring.io/spring-data/jpa/reference/2026.0)。
:::

### Spring Data Envers 仓库 {#data.sql.jpa-and-spring-data.envers-repositories}

如果 Spring Data JPA 的 [`spring-data-envers`](https://spring.io/projects/spring-data-jpa) 模块可用，JPA 仓库会自动配置以支持典型的 Envers 查询。

要使用 Spring Data Envers，请确保你的仓库从 [`RevisionRepository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/history/RevisionRepository.html) 扩展，如以下示例所示：

::: code-group
```java [Java]
import org.springframework.boot.docs.data.sql.jpaandspringdata.entityclasses.Country;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.history.RevisionRepository;

public interface CountryRepository extends RevisionRepository<Country, Long, Integer>, Repository<Country, Long> {

	Page<Country> findAll(Pageable pageable);

}
```

```kotlin [Kotlin]
import org.springframework.boot.docs.data.sql.jpaandspringdata.entityclasses.Country
import org.springframework.data.domain.Page
import org.springframework.data.domain.Pageable
import org.springframework.data.repository.Repository
import org.springframework.data.repository.history.RevisionRepository

interface CountryRepository :
		RevisionRepository<Country, Long, Int>,
		Repository<Country, Long> {

	fun findAll(pageable: Pageable?): Page<Country>?

}
```
:::

::: info NOTE
For more details, check the [Spring Data Envers reference documentation](https://docs.spring.io/spring-data/jpa/reference/2026.0/envers.html).
:::

### 创建和删除JPA数据库 {#data.sql.jpa-and-spring-data.creating-and-dropping}

By default, JPA databases are automatically created **only** if you use an embedded database, that is H2, HSQL, or Derby (deprecated).
You can explicitly configure JPA settings by using `spring.jpa.*` properties.
For example, to create and drop tables you can add the following line to your `application.properties`:

::: code-group
```properties [Properties]
spring.jpa.hibernate.ddl-auto=create-drop
```

```yaml [YAML]
spring:
  jpa:
    hibernate.ddl-auto: "create-drop"
```
:::

::: info NOTE
Hibernate’s own internal property name for this (if you happen to remember it better) is `hibernate.hbm2ddl.auto`.
You can set it, along with other Hibernate native properties, by using `spring.jpa.properties.*` (the prefix is stripped before adding them to the entity manager).
The following line shows an example of setting JPA properties for Hibernate:
:::

::: code-group
```properties [Properties]
spring.jpa.properties.hibernate.globally_quoted_identifiers=true
```

```yaml [YAML]
spring:
  jpa:
    properties:
      hibernate:
        "globally_quoted_identifiers": "true"
```
:::

前面示例中的行将 `hibernate.globally_quoted_identifiers` 属性的 `true` 值传递给 Hibernate 实体管理器。

默认情况下，DDL 执行（或验证）会延迟到 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 启动之后。

### Open EntityManager in View {#data.sql.jpa-and-spring-data.open-entity-manager-in-view}

如果你正在运行 Web 应用程序，Spring Boot 默认会注册 [`OpenEntityManagerInViewInterceptor`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/orm/jpa/support/OpenEntityManagerInViewInterceptor.html) 来应用”Open EntityManager in View”模式，以允许在 Web 视图中进行延迟加载。
如果你不想要这种行为，你应该在 `application.properties` 中将 `spring.jpa.open-in-view` 设置为 `false`。

## Spring Data JDBC {#data.sql.jdbc}

Spring Data 包含对 JDBC 的仓库支持，会自动为 [`CrudRepository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/CrudRepository.html) 上的方法生成 SQL。
对于更高级的查询，提供了 [`@Query`](https://docs.spring.io/spring-data/relational/reference/2026.0.3/api/java/org/springframework/data/jdbc/repository/query/Query.html) 注解。

当必要的依赖项在类路径上时，Spring Boot 会自动配置 Spring Data 的 JDBC 仓库。
它们可以通过单个依赖 `spring-boot-starter-data-jdbc` 添加到你的项目中。
如有必要，你可以通过向应用程序添加 [`@EnableJdbcRepositories`](https://docs.spring.io/spring-data/relational/reference/2026.0.3/api/java/org/springframework/data/jdbc/repository/config/EnableJdbcRepositories.html) 注解或 [`AbstractJdbcConfiguration`](https://docs.spring.io/spring-data/relational/reference/2026.0.3/api/java/org/springframework/data/jdbc/repository/config/AbstractJdbcConfiguration.html) 子类来控制 Spring Data JDBC 的配置。

如果你将 Spring Data JDBC 与[预先处理](/spring/spring-boot/reference/packaging/aot)一起使用（针对 JVM 或原生镜像），建议进行一些额外配置。
为了避免在 AOT 处理期间需要数据库连接，请定义适合你应用程序数据库的 `JdbcDialect` bean。
例如，如果你使用 Postgres，请定义一个 `JdbcPostgresDialect` bean。

::: tip 提示
有关 Spring Data JDBC 的完整详细信息，请参阅[参考文档](https://docs.spring.io/spring-data/relational/reference/2026.0)。
:::

## 使用H2的web控制台 {#data.sql.h2-web-console}

[H2数据库](https://www.h2database.com)提供一个[基于浏览器的控制台](https://www.h2database.com/html/quickstart.html#h2_console)，Spring Boot可以为你自动配置。如果以下条件满足，则控制台会被自动配置：

- 你正在开发基于 servlet 的 Web 应用程序。
- `org.springframework.boot:spring-boot-h2console` 在类路径上。
- 你正在使用 [Spring Boot 的开发者工具](/spring/spring-boot/reference/using/devtools)。

::: tip 提示
如果你没有使用 Spring Boot 的开发者工具但仍然想使用 H2 的控制台，你可以将 `spring.h2.console.enabled` 属性配置为 `true`。
:::

::: info 注意
H2 控制台仅用于开发期间使用，因此你应该注意确保 `spring.h2.console.enabled` 在生产环境中没有设置为 `true`。
:::

### 改变H2控制台路径 {#data.sql.h2-web-console.custom-path}

H2控制台路径默认为`/h2-console`，你可以通过设置`spring.h2.console.path`属性自定义该路径。

### 在安全应用程序中访问 H2 控制台 {#data.sql.h2-web-console.spring-security}

H2 控制台使用框架，由于它仅用于开发，因此没有实现 CSRF 保护措施。
如果你的应用程序使用 Spring Security，你需要配置它以

- 禁用对控制台请求的 CSRF 保护，
- 在控制台的响应中将 `X-Frame-Options` 标头设置为 `SAMEORIGIN`。

有关 [CSRF](https://docs.spring.io/spring-security/reference/7.1/features/exploits/csrf.html) 和标头 [X-Frame-Options](https://docs.spring.io/spring-security/reference/7.1/features/exploits/headers.html#headers-frame-options) 的更多信息可以在 Spring Security 参考指南中找到。

在简单设置中，可以使用如下所示的 [`SecurityFilterChain`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/SecurityFilterChain.html)：

::: code-group
```java [Java]

```

```kotlin [Kotlin]

```
:::

::: warning 警告
H2 控制台仅用于开发期间使用。
在生产环境中，禁用 CSRF 保护或允许网站使用框架可能会产生严重的安全风险。
:::

::: tip 提示
`PathRequest.toH2Console()` 在控制台的路径已自定义时也会返回正确的请求匹配器。
:::

## 使用jOOQ {#data.sql.jooq}

jOOQ Object Oriented Querying（[jOOQ](https://www.jooq.org/)）是 [Data Geekery](https://www.datageekery.com/) 的一个流行产品，它从你的数据库生成 Java 代码，并让你通过其流畅的 API 构建类型安全的 SQL 查询。
商业版和开源版都可以与 Spring Boot 一起使用。
jOOQ 需要 Java 21 或更高版本。

### 代码生成 {#data.sql.jooq.codegen}

为了使用jOOQ类型安全的查询，你需要从数据库schema生成Java类，具体可参考[jOOQ用户指南](https://www.jooq.org/doc/3.21.9/manual-single-page/#jooq-in-7-steps-step3)。如果正在使用`jooq-codegen-maven`插件（也使用`spring-boot-starter-parent` “parent POM”），你可以安全的省略插件的`<version>`标签，也可以使用Spring Boot定义的版本变量（比如`h2.version`）来声明插件的数据库依赖，示例如下：

```xml
<plugin>
	<groupId>org.jooq</groupId>
	<artifactId>jooq-codegen-maven</artifactId>
	<executions>
		...
	</executions>
	<dependencies>
		<dependency>
			<groupId>com.h2database</groupId>
			<artifactId>h2</artifactId>
			<version>${h2.version}</version>
		</dependency>
	</dependencies>
	<configuration>
		<jdbc>
			<driver>org.h2.Driver</driver>
			<url>jdbc:h2:~/yourdatabase</url>
		</jdbc>
		<generator>
			...
		</generator>
	</configuration>
</plugin>
```

### 使用DSLContext {#data.sql.jooq.dslcontext}

The fluent API offered by jOOQ is initiated through the [`DSLContext`](https://www.jooq.org/javadoc/3.21.9/org/jooq/DSLContext.html) interface.
Spring Boot auto-configures a [`DSLContext`](https://www.jooq.org/javadoc/3.21.9/org/jooq/DSLContext.html) as a Spring Bean and connects it to your application [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html).
To use the [`DSLContext`](https://www.jooq.org/javadoc/3.21.9/org/jooq/DSLContext.html), you can inject it, as shown in the following example:

::: code-group
```java [Java]

```

```kotlin [Kotlin]

```
:::

::: tip TIP
The jOOQ manual tends to use a variable named `create` to hold the [`DSLContext`](https://www.jooq.org/javadoc/3.21.9/org/jooq/DSLContext.html).
:::

You can then use the [`DSLContext`](https://www.jooq.org/javadoc/3.21.9/org/jooq/DSLContext.html) to construct your queries, as shown in the following example:

::: code-group
```java [Java]
public List<GregorianCalendar> authorsBornAfter1980() {
	return this.create.selectFrom(AUTHOR)
		.where(AUTHOR.DATE_OF_BIRTH.greaterThan(new GregorianCalendar(1980, 0, 1)))
		.fetch(AUTHOR.DATE_OF_BIRTH);
```

```kotlin [Kotlin]
fun authorsBornAfter1980(): List<GregorianCalendar> {
	return create.selectFrom<Tables.TAuthorRecord>(Tables.AUTHOR)
		.where(Tables.AUTHOR?.DATE_OF_BIRTH?.greaterThan(GregorianCalendar(1980, 0, 1)))
		.fetch(Tables.AUTHOR?.DATE_OF_BIRTH)
}
```
:::

### jOOQ SQL Dialect {#data.sql.jooq.sqldialect}

Unless the `spring.jooq.sql-dialect` property has been configured, Spring Boot determines the SQL dialect to use for your datasource.
If Spring Boot could not detect the dialect, it uses `DEFAULT`.

::: info NOTE
Spring Boot can only auto-configure dialects supported by the open source version of jOOQ.
:::

### 自定义jOOQ {#data.sql.jooq.customizing}

More advanced customizations can be achieved by defining your own [`DefaultConfigurationCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jooq/autoconfigure/DefaultConfigurationCustomizer.html) bean that will be invoked prior to creating the [`Configuration`](https://www.jooq.org/javadoc/3.21.9/org/jooq/Configuration.html) [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html).
This takes precedence to anything that is applied by the auto-configuration.

You can also create your own [`Configuration`](https://www.jooq.org/javadoc/3.21.9/org/jooq/Configuration.html) [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) if you want to take complete control of the jOOQ configuration.

## Using R2DBC {#data.sql.r2dbc}

The Reactive Relational Database Connectivity ([R2DBC](https://r2dbc.io)) project brings reactive programming APIs to relational databases.
R2DBC’s [`Connection`](https://r2dbc.io/spec/1.0.0.RELEASE/api/io/r2dbc/spi/Connection.html) provides a standard method of working with non-blocking database connections.
Connections are provided by using a [`ConnectionFactory`](https://r2dbc.io/spec/1.0.0.RELEASE/api/io/r2dbc/spi/ConnectionFactory.html), similar to a [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) with jdbc.

[`ConnectionFactory`](https://r2dbc.io/spec/1.0.0.RELEASE/api/io/r2dbc/spi/ConnectionFactory.html) configuration is controlled by external configuration properties in `spring.r2dbc.*`.
For example, you might declare the following section in `application.properties`:

::: code-group
```properties [Properties]
spring.r2dbc.url=r2dbc:postgresql://localhost/test
spring.r2dbc.username=dbuser
spring.r2dbc.password=dbpass
```

```yaml [YAML]
spring:
  r2dbc:
    url: "r2dbc:postgresql://localhost/test"
    username: "dbuser"
    password: "dbpass"
```
:::

::: tip TIP
You do not need to specify a driver class name, since Spring Boot obtains the driver from R2DBC’s Connection Factory discovery.
:::

::: info NOTE
At least the url should be provided.
Information specified in the URL takes precedence over individual properties, that is `name`, `username`, `password` and pooling options.
:::

::: tip TIP
The “How-to Guides” section includes a [section on how to initialize a database](/spring/spring-boot/how-to/data-initialization#howto.data-initialization.using-basic-sql-scripts).
:::

To customize the connections created by a [`ConnectionFactory`](https://r2dbc.io/spec/1.0.0.RELEASE/api/io/r2dbc/spi/ConnectionFactory.html), that is, set specific parameters that you do not want (or cannot) configure in your central database configuration, you can use a [`ConnectionFactoryOptionsBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/r2dbc/autoconfigure/ConnectionFactoryOptionsBuilderCustomizer.html) [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html).
The following example shows how to manually override the database port while the rest of the options are taken from the application configuration:

::: code-group
```java [Java]
import io.r2dbc.spi.ConnectionFactoryOptions;

import org.springframework.boot.r2dbc.autoconfigure.ConnectionFactoryOptionsBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyR2dbcConfiguration {

	@Bean
	public ConnectionFactoryOptionsBuilderCustomizer connectionFactoryPortCustomizer() {
		return (builder) -> builder.option(ConnectionFactoryOptions.PORT, 5432);
	}

}
```

```kotlin [Kotlin]
import io.r2dbc.spi.ConnectionFactoryOptions
import org.springframework.boot.r2dbc.autoconfigure.ConnectionFactoryOptionsBuilderCustomizer
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyR2dbcConfiguration {

	@Bean
	fun connectionFactoryPortCustomizer(): ConnectionFactoryOptionsBuilderCustomizer {
		return ConnectionFactoryOptionsBuilderCustomizer { builder ->
			builder.option(ConnectionFactoryOptions.PORT, 5432)
		}
	}

}
```
:::

The following examples show how to set some PostgreSQL connection options:

::: code-group
```java [Java]
import java.util.HashMap;
import java.util.Map;

import io.r2dbc.postgresql.PostgresqlConnectionFactoryProvider;

import org.springframework.boot.r2dbc.autoconfigure.ConnectionFactoryOptionsBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration(proxyBeanMethods = false)
public class MyPostgresR2dbcConfiguration {

	@Bean
	public ConnectionFactoryOptionsBuilderCustomizer postgresCustomizer() {
		Map<String, String> options = new HashMap<>();
		options.put("lock_timeout", "30s");
		options.put("statement_timeout", "60s");
		return (builder) -> builder.option(PostgresqlConnectionFactoryProvider.OPTIONS, options);
	}

}
```

```kotlin [Kotlin]
import io.r2dbc.postgresql.PostgresqlConnectionFactoryProvider
import org.springframework.boot.r2dbc.autoconfigure.ConnectionFactoryOptionsBuilderCustomizer
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration

@Configuration(proxyBeanMethods = false)
class MyPostgresR2dbcConfiguration {

	@Bean
	fun postgresCustomizer(): ConnectionFactoryOptionsBuilderCustomizer {
		val options: MutableMap<String, String> = HashMap()
		options["lock_timeout"] = "30s"
		options["statement_timeout"] = "60s"
		return ConnectionFactoryOptionsBuilderCustomizer { builder ->
			builder.option(PostgresqlConnectionFactoryProvider.OPTIONS, options)
		}
	}

}
```
:::

When a [`ConnectionFactory`](https://r2dbc.io/spec/1.0.0.RELEASE/api/io/r2dbc/spi/ConnectionFactory.html) bean is available, the regular JDBC [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) auto-configuration backs off.
If you want to retain the JDBC [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) auto-configuration, and are comfortable with the risk of using the blocking JDBC API in a reactive application, add `@Import(DataSourceAutoConfiguration.class)` on a [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) class in your application to re-enable it.

### 对内嵌数据库的支持 {#data.sql.r2dbc.embedded}

Similarly to [the JDBC support](/spring/spring-boot/reference/data/sql#data.sql.datasource.embedded), Spring Boot can automatically configure an embedded database for reactive usage.
You need not provide any connection URLs.
You need only include a build dependency to the embedded database that you want to use, as shown in the following example:

```xml
<dependency>
	<groupId>io.r2dbc</groupId>
	<artifactId>r2dbc-h2</artifactId>
	<scope>runtime</scope>
</dependency>
```

::: info NOTE
If you are using this feature in your tests, you may notice that the same database is reused by your whole test suite regardless of the number of application contexts that you use.
If you want to make sure that each context has a separate embedded database, you should set `spring.r2dbc.generate-unique-name` to `true`.
:::

### Using DatabaseClient {#data.sql.r2dbc.using-database-client}

A [`DatabaseClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/r2dbc/core/DatabaseClient.html) bean is auto-configured, and you can autowire it directly into your own beans, as shown in the following example:

::: code-group
```java [Java]
import java.util.Map;

import reactor.core.publisher.Flux;

import org.springframework.r2dbc.core.DatabaseClient;
import org.springframework.stereotype.Component;

@Component
public class MyBean {

	private final DatabaseClient databaseClient;

	public MyBean(DatabaseClient databaseClient) {
		this.databaseClient = databaseClient;
	}

	public Flux<Map<String, Object>> someMethod() {
		return this.databaseClient.sql("select * from user").fetch().all();
	}

}
```

```kotlin [Kotlin]
import org.springframework.r2dbc.core.DatabaseClient
import org.springframework.stereotype.Component
import reactor.core.publisher.Flux

@Component
class MyBean(private val databaseClient: DatabaseClient) {

	fun someMethod(): Flux<Map<String, Any>> {
		return databaseClient.sql("select * from user").fetch().all()
	}

}
```
:::

### Spring Data JPA仓库 {#data.sql.r2dbc.repositories}

[Spring Data R2DBC](https://spring.io/projects/spring-data-relational) repositories are interfaces that you can define to access data.
Queries are created automatically from your method names.
For example, a `CityRepository` interface might declare a `findAllByState(String state)` method to find all the cities in a given state.

对于比较复杂的查询，你可以使用Spring Data的[`Query`](http://docs.spring.io/spring-data/jpa/docs/current/api/org/springframework/data/jpa/repository/Query.html)注解你的方法。

Spring Data repositories usually extend from the [`Repository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/Repository.html) or [`CrudRepository`](https://docs.spring.io/spring-data/commons/reference/2026.0.3/api/java/org/springframework/data/repository/CrudRepository.html) interfaces.
If you use auto-configuration, the [auto-configuration packages](/spring/spring-boot/reference/using/auto-configuration#using.auto-configuration.packages) are searched for repositories.

The following example shows a typical Spring Data repository interface definition:

::: code-group
```java [Java]
import reactor.core.publisher.Mono;

import org.springframework.data.repository.Repository;

public interface CityRepository extends Repository<City, Long> {

	Mono<City> findByNameAndStateAllIgnoringCase(String name, String state);

}
```

```kotlin [Kotlin]
import org.springframework.data.repository.Repository
import reactor.core.publisher.Mono

interface CityRepository : Repository<City, Long> {

	fun findByNameAndStateAllIgnoringCase(name: String, state: String): Mono<City>

}
```
:::

::: tip TIP
We have barely scratched the surface of Spring Data R2DBC. For complete details, see the [Spring Data R2DBC reference documentation](https://docs.spring.io/spring-data/relational/reference/2026.0).
:::
