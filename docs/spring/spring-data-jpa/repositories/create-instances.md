# 配置 {#jpa.configuration}

本节介绍通过以下任一方式配置 Spring Data JPA：

- “[基于注解的配置](#jpa.java-config)”（Java 配置）
- “[Spring 命名空间](#repositories.create-instances.xml)”（XML 配置）

## 基于注解的配置 {#jpa.java-config}

Spring Data JPA 仓库支持既可以通过 JavaConfig 激活，也可以通过自定义 XML 命名空间激活，如下例所示：

**使用 JavaConfig 的 Spring Data JPA 仓库**

```java
@Configuration
@EnableJpaRepositories
@EnableTransactionManagement
class ApplicationConfig {

  @Bean
  public DataSource dataSource() {

    EmbeddedDatabaseBuilder builder = new EmbeddedDatabaseBuilder();
    return builder.setType(EmbeddedDatabaseType.HSQL).build();
  }

  @Bean
  public LocalContainerEntityManagerFactoryBean entityManagerFactory() {

    HibernateJpaVendorAdapter vendorAdapter = new HibernateJpaVendorAdapter();
    vendorAdapter.setGenerateDdl(true);

    LocalContainerEntityManagerFactoryBean factory = new LocalContainerEntityManagerFactoryBean();
    factory.setJpaVendorAdapter(vendorAdapter);
    factory.setPackagesToScan("com.acme.domain");
    factory.setDataSource(dataSource());
    return factory;
  }

  @Bean
  public PlatformTransactionManager transactionManager(EntityManagerFactory entityManagerFactory) {

    JpaTransactionManager txManager = new JpaTransactionManager();
    txManager.setEntityManagerFactory(entityManagerFactory);
    return txManager;
  }
}
```

::: info 注意
你必须创建 `LocalContainerEntityManagerFactoryBean`，而不是直接创建 `EntityManagerFactory`，因为前者除了创建 `EntityManagerFactory` 之外，还会参与异常转换机制。
:::

上述配置类使用 `spring-jdbc` 的 `EmbeddedDatabaseBuilder` API 搭建了一个嵌入式 HSQL 数据库。随后，Spring Data 会创建一个 `EntityManagerFactory`，并使用 Hibernate 作为示例持久化提供者。这里声明的最后一个基础设施组件是 `JpaTransactionManager`。最后，该示例使用 `@EnableJpaRepositories` 注解激活 Spring Data JPA 仓库，该注解实质上具有与 XML 命名空间相同的属性。如果没有配置基础包，则使用配置类所在的包。

## Spring 命名空间 {#repositories.create-instances.xml}

Spring Data 的 JPA 模块包含一个允许定义仓库 bean 的自定义命名空间。它还包含一些 JPA 特有的功能和元素属性。通常，可以使用 `repositories` 元素来设置 JPA 仓库，如下例所示：

**使用命名空间设置 JPA 仓库**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<beans xmlns="http://www.springframework.org/schema/beans"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xmlns:jpa="http://www.springframework.org/schema/data/jpa"
  xsi:schemaLocation="http://www.springframework.org/schema/beans
    https://www.springframework.org/schema/beans/spring-beans.xsd
    http://www.springframework.org/schema/data/jpa
    https://www.springframework.org/schema/data/jpa/spring-jpa.xsd">

  <jpa:repositories base-package="com.acme.repositories" />

</beans>
```

::: tip 提示
JavaConfig 和 XML 哪个更好？XML 是很久以前配置 Spring 的方式。在 Java、record 类型、注解等快速发展的今天，新项目通常会尽可能多地使用纯 Java。虽然目前没有移除 XML 支持的计划，但某些最新功能可能无法通过 XML 使用。
:::

使用 `repositories` 元素会为所有带有 `@Repository` 注解的 bean 激活持久化异常转换，从而将 JPA 持久化提供者抛出的异常转换为 Spring 的 `DataAccessException` 层次结构。

### 自定义命名空间属性 {#jpa.namespace.custom-namespace-attributes}

除了 `repositories` 元素的默认属性之外，JPA 命名空间还提供了额外的属性，让你能够更细致地控制仓库的设置：

**`repositories` 元素的 JPA 专属自定义属性**

|   |   |
| --- | --- |
| `entity-manager-factory-ref` | 显式装配要与 `repositories` 元素所检测到的仓库一起使用的 `EntityManagerFactory`。通常在应用程序中使用多个 `EntityManagerFactory` bean 时使用。如果未配置，Spring Data 会自动在 `ApplicationContext` 中查找名为 `entityManagerFactory` 的 `EntityManagerFactory` bean。 |
| `transaction-manager-ref` | 显式装配要与 `repositories` 元素所检测到的仓库一起使用的 `PlatformTransactionManager`。通常只有在配置了多个事务管理器或 `EntityManagerFactory` bean 时才需要。默认使用当前 `ApplicationContext` 中定义的唯一一个 `PlatformTransactionManager`。 |

::: info 注意
如果没有显式定义 `transaction-manager-ref`，Spring Data JPA 要求存在一个名为 `transactionManager` 的 `PlatformTransactionManager` bean。
:::

## 引导模式 {#jpa.bootstrap-mode}

默认情况下，Spring Data JPA 仓库是普通的 Spring bean。
它们是单例作用域的，并且会被立即初始化。
在启动期间，它们就已经与 JPA `EntityManager` 交互，用于校验和元数据分析。
Spring Framework 支持在后台线程中初始化 JPA `EntityManagerFactory`，因为在 Spring 应用中该过程通常会占用相当多的启动时间。
为了有效利用这种后台初始化，我们需要确保 JPA 仓库尽可能晚地初始化。

从 Spring Data JPA 2.1 开始，你可以（通过 `@EnableJpaRepositories` 注解或 XML 命名空间）配置 `BootstrapMode`，它可以取以下值：

- `DEFAULT`（默认）——除非显式使用 `@Lazy` 注解，否则仓库会被立即实例化。
  只有在没有客户端 bean 需要该仓库实例时，延迟化才会生效，因为客户端 bean 的需要会导致仓库 bean 被初始化。
- `LAZY`——隐式地将所有仓库 bean 声明为延迟加载，并且还会创建延迟初始化代理以注入到客户端 bean 中。
  这意味着，如果客户端 bean 只是将实例存储在字段中，而在初始化期间不使用该仓库，那么仓库就不会被实例化。
  仓库实例会在首次与仓库交互时被初始化和校验。
- `DEFERRED`——与 `LAZY` 的运作方式基本相同，但会在响应 `ContextRefreshedEvent` 时触发仓库初始化，以便在应用程序完全启动之前对仓库进行校验。

### 建议 {#jpa.bootstrap-mode.recommendations}

如果你没有使用异步 JPA 引导，请坚持使用默认引导模式。

如果你以异步方式引导 JPA，`DEFERRED` 是一个合理的默认选择，因为它可以确保只有当 `EntityManagerFactory` 的设置本身比初始化所有其他应用组件耗时更长时，Spring Data JPA 的引导才会等待它。
同时，它仍能确保在应用程序发出已启动信号之前，仓库已被正确初始化和校验。

`LAZY` 是测试场景和本地开发的不错选择。
一旦你确信仓库能够正确引导，或者在测试应用程序其他部分的情况下，对所有仓库执行校验可能会不必要地增加启动时间。
这同样适用于本地开发，此时你只访问应用程序中可能只需要初始化单个仓库的部分。
