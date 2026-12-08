# 使用JTA处理分布式事务 {#io.jta}

Spring Boot 通过使用从 JNDI 检索的事务管理器来支持跨多个 XA 资源的分布式 JTA 事务。

当发现JTA环境时，Spring Boot将使用Spring的[`JtaTransactionManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/transaction/jta/JtaTransactionManager.html)来管理事务。自动配置的JMS，DataSource和JPA beans将被升级以支持XA事务。你可以使用标准的Spring idioms，比如[`@Transactional`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/transaction/annotation/Transactional.html)，来参与到一个分布式事务中。如果处于JTA环境，但仍想使用本地事务，你可以将`spring.jta.enabled`属性设置为`false`来禁用JTA自动配置功能。

## 使用J2EE管理的事务管理器 {#io.jta.jakartaee}

如果您将 Spring Boot 应用程序打包为 `war` 或 `ear` 文件并部署到 Jakarta EE 应用服务器，您可以使用应用服务器的内置事务管理器。
Spring Boot 通过查找常见的 JNDI 位置（`java:comp/UserTransaction`、`java:comp/TransactionManager` 等）来尝试自动配置事务管理器。
当使用应用服务器提供的事务服务时，通常还需要确保所有资源都由服务器管理并通过 JNDI 公开。
Spring Boot 通过在 JNDI 路径（`java:/JmsXA` 或 `java:/XAConnectionFactory`）查找 [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html) 来尝试自动配置 JMS，您可以使用 [`spring.datasource.jndi-name` 属性](/spring/spring-boot/reference/data/sql#data.sql.datasource.jndi)来配置您的 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html)。

## 混合XA和non-XA的JMS连接 {#io.jta.mixing-xa-and-non-xa-connections}

当使用 JTA 时，主要的 JMS [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html) Bean 支持 XA 并参与分布式事务。
您可以将其注入到 Bean 中而无需使用任何 [`@Qualifier`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/beans/factory/annotation/Qualifier.html)：

::: code-group
```java [Java]
import jakarta.jms.ConnectionFactory;

public class MyBean {

	public MyBean(ConnectionFactory connectionFactory) {
		// ...
	}

}
```

```kotlin [Kotlin]
import jakarta.jms.ConnectionFactory

@Suppress("UNUSED_PARAMETER")
class MyBean(connectionFactory: ConnectionFactory?)
```
:::

在某些情况下，您可能希望使用非 XA [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html) 处理某些 JMS 消息。
例如，您的 JMS 处理逻辑可能比 XA 超时时间更长。

如果您想使用非 XA [`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html)，可以使用 `nonXaJmsConnectionFactory` Bean：

::: code-group
```java [Java]
import jakarta.jms.ConnectionFactory;

import org.springframework.beans.factory.annotation.Qualifier;

public class MyBean {

	public MyBean(@Qualifier("nonXaJmsConnectionFactory") ConnectionFactory connectionFactory) {
		// ...
	}

}
```

```kotlin [Kotlin]
import jakarta.jms.ConnectionFactory
import org.springframework.beans.factory.annotation.Qualifier

@Suppress("UNUSED_PARAMETER")
class MyBean(@Qualifier("nonXaJmsConnectionFactory") connectionFactory: ConnectionFactory?)
```
:::

为了保持一致性，`jmsConnectionFactory` Bean 也可以使用 Bean 别名 `xaJmsConnectionFactory` 来获取：

::: code-group
```java [Java]
import jakarta.jms.ConnectionFactory;

import org.springframework.beans.factory.annotation.Qualifier;

public class MyBean {

	public MyBean(@Qualifier("xaJmsConnectionFactory") ConnectionFactory connectionFactory) {
		// ...
	}

}
```

```kotlin [Kotlin]
import jakarta.jms.ConnectionFactory
import org.springframework.beans.factory.annotation.Qualifier

@Suppress("UNUSED_PARAMETER")
class MyBean(@Qualifier("xaJmsConnectionFactory") connectionFactory: ConnectionFactory?)
```
:::

## 支持可替代的内嵌事务管理器 {#io.jta.supporting-embedded-transaction-manager}

[XAConnectionFactoryWrapper](http://github.com/spring-projects/spring-boot/tree/master/spring-boot/src/main/java/org/springframework/boot/jta/XAConnectionFactoryWrapper.java)和[XADataSourceWrapper](http://github.com/spring-projects/spring-boot/tree/master/spring-boot/src/main/java/org/springframework/boot/jta/XADataSourceWrapper.java)接口用于支持可替换的内嵌事务管理器。该接口用于包装[`XAConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/XAConnectionFactory.html)和[`XADataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/XADataSource.html) beans，并将它们暴露为普通的[`ConnectionFactory`](https://jakarta.ee/specifications/messaging/3.1/apidocs/jakarta.messaging/jakarta/jms/ConnectionFactory.html)和[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) beans，这样在分布式事务中可以透明使用。Spring Boot将使用注册到[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)的合适的XA包装器及[`JtaTransactionManager`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/transaction/jta/JtaTransactionManager.html) bean自动配置你的DataSource和JMS。
