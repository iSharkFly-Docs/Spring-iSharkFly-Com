# 开发时服务 {#features.dev-services}

开发时服务提供在开发应用程序时运行所需的外部依赖。
它们仅用于开发期间，在应用程序部署时会被禁用。

Spring Boot 为两种开发时服务提供支持：Docker Compose 和 Testcontainers。
下面的章节将提供更多关于它们的详细信息。

## Docker Compose 支持 {#features.dev-services.docker-compose}

Docker Compose 是一种流行的技术，可用于定义和管理应用程序所需的多个服务容器。
通常在应用程序旁边创建一个 `compose.yml` 文件来定义和配置服务容器。

使用 Docker Compose 的典型工作流程是运行 `docker compose up`，让应用程序连接到已启动的服务进行开发，完成后运行 `docker compose down`。

`spring-boot-docker-compose` 模块可以包含在项目中，以提供使用 Docker Compose 处理容器的支持。
将模块依赖添加到你的构建中，如以下 Maven 和 Gradle 的示例所示：

**Maven**

```xml
<dependencies>
	<dependency>
		<groupId>org.springframework.boot</groupId>
		<artifactId>spring-boot-docker-compose</artifactId>
		<optional>true</optional>
	</dependency>
</dependencies>
```

**Gradle**

```gradle
dependencies {
	developmentOnly("org.springframework.boot:spring-boot-docker-compose")
}
```

当此模块作为依赖包含时，Spring Boot 将执行以下操作：

- 在工作目录中搜索 `compose.yml` 和其他常见的 compose 文件名
- 使用发现的 `compose.yml` 调用 `docker compose up`
- 为每个支持的容器创建服务连接 Bean
- 在应用程序关闭时调用 `docker compose stop`

如果启动应用程序时 Docker Compose 服务已经在运行，Spring Boot 将只为每个支持的容器创建服务连接 Bean。
它不会再次调用 `docker compose up`，也不会在应用程序关闭时调用 `docker compose stop`。

::: tip 提示
重新打包的归档文件默认不包含 Spring Boot 的 Docker Compose。
如果你想使用此支持，需要包含它。
使用 Maven 插件时，将 `excludeDockerCompose` 属性设置为 `false`。
使用 Gradle 插件时，[配置任务的 classpath 以包含 `developmentOnly` 配置](https://docs.spring.io/spring-boot/4.1/gradle-plugin/packaging.html#packaging-executable.configuring.including-development-only-dependencies)。
:::

### 先决条件 {#features.dev-services.docker-compose.prerequisites}

你需要在 path 中有 `docker` 和 `docker compose`（或 `docker-compose`）CLI 应用程序。
支持的最低 Docker Compose 版本是 2.2.0。

### 服务连接 {#features.dev-services.docker-compose.service-connections}

服务连接是与任何远程服务的连接。
Spring Boot 的自动配置可以使用服务连接的详细信息来建立与远程服务的连接。
这样做时，连接详细信息优先于任何与连接相关的配置属性。

使用 Spring Boot 的 Docker Compose 支持时，服务连接建立到容器映射的端口。

::: info 注意
Docker Compose 通常以这样的方式使用：容器内的端口映射到你计算机上的临时端口。
例如，Postgres 服务器可能在容器内使用端口 5432 运行，但在本地映射到完全不同的端口。
服务连接将始终发现并使用本地映射的端口。
:::

服务连接是通过使用容器的镜像名称建立的。
目前支持以下服务连接：

| Connection Details | Matched on |
| --- | --- |
| [`ActiveMQConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/activemq/autoconfigure/ActiveMQConnectionDetails.html) | Containers named "symptoma/activemq", "apache/activemq-classic" or "apache/activemq" |
| [`ArtemisConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/artemis/autoconfigure/ArtemisConnectionDetails.html) | Containers named "apache/activemq-artemis" or "apache/artemis" |
| [`CassandraConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/cassandra/autoconfigure/CassandraConnectionDetails.html) | Containers named "cassandra" |
| [`ElasticsearchConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/elasticsearch/autoconfigure/ElasticsearchConnectionDetails.html) | Containers named "elasticsearch" or "elasticsearch/elasticsearch" |
| [`HazelcastConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/hazelcast/autoconfigure/HazelcastConnectionDetails.html) | Containers named "hazelcast/hazelcast". |
| [`JdbcConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/autoconfigure/JdbcConnectionDetails.html) | Containers named "clickhouse/clickhouse-server", "gvenzl/oracle-free", "gvenzl/oracle-xe", "mariadb", "mssql/server", "mysql", or "postgres" |
| [`LdapConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ldap/autoconfigure/LdapConnectionDetails.html) | Containers named "osixia/openldap", "lldap/lldap" |
| [`MongoConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/mongodb/autoconfigure/MongoConnectionDetails.html) | Containers named "mongo" |
| [`Neo4jConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/neo4j/autoconfigure/Neo4jConnectionDetails.html) | Containers named "neo4j" |
| [`OtlpLoggingConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/opentelemetry/autoconfigure/logging/otlp/OtlpLoggingConnectionDetails.html) | Containers named "otel/opentelemetry-collector-contrib", "grafana/otel-lgtm" |
| [`OtlpMetricsConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/metrics/autoconfigure/export/otlp/OtlpMetricsConnectionDetails.html) | Containers named "otel/opentelemetry-collector-contrib", "grafana/otel-lgtm" |
| [`OtlpTracingConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/micrometer/tracing/opentelemetry/autoconfigure/otlp/OtlpTracingConnectionDetails.html) | Containers named "otel/opentelemetry-collector-contrib", "grafana/otel-lgtm" |
| [`PulsarConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/pulsar/autoconfigure/PulsarConnectionDetails.html) | Containers named "apachepulsar/pulsar" |
| [`R2dbcConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/r2dbc/autoconfigure/R2dbcConnectionDetails.html) | Containers named "clickhouse/clickhouse-server", "gvenzl/oracle-free", "gvenzl/oracle-xe", "mariadb", "mssql/server", "mysql", or "postgres" |
| [`RabbitConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/autoconfigure/RabbitConnectionDetails.html) | Containers named "rabbitmq" with container port 5672 mapped |
| [`RabbitStreamConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/autoconfigure/RabbitStreamConnectionDetails.html) | Containers named "rabbitmq" with container port 5552 mapped, or port 5551 mapped when SSL is configured |
| [`DataRedisConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/redis/autoconfigure/DataRedisConnectionDetails.html) | Containers named "redis", "redis/redis-stack" or "redis/redis-stack-server" |
| [`ZipkinConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/zipkin/autoconfigure/ZipkinConnectionDetails.html) | Containers named "openzipkin/zipkin". |

### SSL 支持 {#features.dev-services.docker-compose.ssl}

一些镜像开箱即用地启用了 SSL，或者你可能想为容器启用 SSL 以镜像你的生产设置。
Spring Boot 支持为受支持的服务连接配置 SSL。
请注意，你仍然需要自己在容器内运行的服务上启用 SSL，此功能仅在你的应用程序的客户端配置 SSL。

以下服务连接支持 SSL：

- Cassandra
- Elasticsearch
- MongoDB
- OpenTelemetry (OTLP logging, metrics, and tracing)
- RabbitMQ
- RabbitMQ Streams
- Redis

要为服务启用 SSL 支持，你可以使用[服务标签](https://docs.docker.com/reference/compose-file/services/#labels)。

对于基于 JKS 的 keystore 和 truststore，你可以使用以下容器标签：

- `org.springframework.boot.sslbundle.jks.key.alias`
- `org.springframework.boot.sslbundle.jks.key.password`
- `org.springframework.boot.sslbundle.jks.options.ciphers`
- `org.springframework.boot.sslbundle.jks.options.enabled-protocols`
- `org.springframework.boot.sslbundle.jks.protocol`
- `org.springframework.boot.sslbundle.jks.keystore.type`
- `org.springframework.boot.sslbundle.jks.keystore.provider`
- `org.springframework.boot.sslbundle.jks.keystore.location`
- `org.springframework.boot.sslbundle.jks.keystore.password`
- `org.springframework.boot.sslbundle.jks.truststore.type`
- `org.springframework.boot.sslbundle.jks.truststore.provider`
- `org.springframework.boot.sslbundle.jks.truststore.location`
- `org.springframework.boot.sslbundle.jks.truststore.password`

这些标签与 [SSL bundles](/spring/spring-boot/reference/features/ssl#features.ssl.jks) 可用的属性相对应。

对于基于 PEM 的 keystore 和 truststore，你可以使用以下容器标签：

- `org.springframework.boot.sslbundle.pem.key.alias`
- `org.springframework.boot.sslbundle.pem.key.password`
- `org.springframework.boot.sslbundle.pem.options.ciphers`
- `org.springframework.boot.sslbundle.pem.options.enabled-protocols`
- `org.springframework.boot.sslbundle.pem.protocol`
- `org.springframework.boot.sslbundle.pem.keystore.type`
- `org.springframework.boot.sslbundle.pem.keystore.certificate`
- `org.springframework.boot.sslbundle.pem.keystore.private-key`
- `org.springframework.boot.sslbundle.pem.keystore.private-key-password`
- `org.springframework.boot.sslbundle.pem.truststore.type`
- `org.springframework.boot.sslbundle.pem.truststore.certificate`
- `org.springframework.boot.sslbundle.pem.truststore.private-key`
- `org.springframework.boot.sslbundle.pem.truststore.private-key-password`

这些标签与 [SSL bundles](/spring/spring-boot/reference/features/ssl#features.ssl.pem) 可用的属性相对应。

以下示例为 redis 容器启用 SSL：

```yaml
services:
  redis:
    image: 'redis:latest'
    ports:
      - '6379'
    secrets:
      - ssl-ca
      - ssl-key
      - ssl-cert
    command: 'redis-server --tls-port 6379 --port 0 --tls-cert-file /run/secrets/ssl-cert --tls-key-file /run/secrets/ssl-key --tls-ca-cert-file /run/secrets/ssl-ca'
    labels:
      - 'org.springframework.boot.sslbundle.pem.keystore.certificate=client.crt'
      - 'org.springframework.boot.sslbundle.pem.keystore.private-key=client.key'
      - 'org.springframework.boot.sslbundle.pem.truststore.certificate=ca.crt'
secrets:
  ssl-ca:
    file: 'ca.crt'
  ssl-key:
    file: 'server.key'
  ssl-cert:
    file: 'server.crt'
```

### 自定义镜像 {#features.dev-services.docker-compose.custom-images}

有时你可能需要使用自己版本的镜像来提供服务。
只要自定义镜像的行为方式与标准镜像相同，你就可以使用任何自定义镜像。
具体来说，标准镜像支持的任何环境变量也必须在你的自定义镜像中使用。

如果你的镜像使用不同的名称，你可以在 `compose.yml` 文件中使用标签，以便 Spring Boot 可以提供服务连接。
使用名为 `org.springframework.boot.service-connection` 的标签来提供服务名称。

例如：

```yaml
services:
  redis:
    image: 'mycompany/mycustomredis:7.0'
    ports:
      - '6379'
    labels:
      org.springframework.boot.service-connection: redis
```

### 跳过特定容器 {#features.dev-services.docker-compose.skipping}

如果你在 `compose.yml` 中定义了一个不想连接到应用程序的容器镜像，你可以使用标签来忽略它。
任何带有 `org.springframework.boot.ignore` 标签的容器都将被 Spring Boot 忽略。

例如：

```yaml
services:
  redis:
    image: 'redis:7.0'
    ports:
      - '6379'
    labels:
      org.springframework.boot.ignore: true
```

### 使用特定的 Compose 文件 {#features.dev-services.docker-compose.specific-file}

如果你的 compose 文件不在与应用程序相同的目录中，或者名称不同，你可以在 `application.properties` 或 `application.yaml` 中使用 `spring.docker.compose.file` 来指向不同的文件。
属性可以定义为精确路径或相对于应用程序的路径。

例如：

::: code-group
```properties [Properties]
spring.docker.compose.file=../my-compose.yml
```

```yaml [YAML]
spring:
  docker:
    compose:
      file: "../my-compose.yml"
```
:::

### 等待容器就绪 {#features.dev-services.docker-compose.readiness}

Docker Compose 启动的容器可能需要一些时间才能完全就绪。
检查就绪状态的推荐方法是在 `compose.yml` 文件中的服务定义下添加 `healthcheck` 部分。

由于 `compose.yml` 文件中省略 `healthcheck` 配置并不少见，Spring Boot 也会直接检查服务就绪状态。
默认情况下，当可以建立到其映射端口的 TCP/IP 连接时，容器被认为是就绪的。

你可以通过在 `compose.yml` 文件中添加 `org.springframework.boot.readiness-check.tcp.disable` 标签来按容器禁用此功能。

例如：

```yaml
services:
  redis:
    image: 'redis:7.0'
    ports:
      - '6379'
    labels:
      org.springframework.boot.readiness-check.tcp.disable: true
```

你也可以在 `application.properties` 或 `application.yaml` 文件中更改超时值：

::: code-group
```properties [Properties]
spring.docker.compose.readiness.tcp.connect-timeout=10s
spring.docker.compose.readiness.tcp.read-timeout=5s
```

```yaml [YAML]
spring:
  docker:
    compose:
      readiness:
        tcp:
          connect-timeout: 10s
          read-timeout: 5s
```
:::

可以使用 `spring.docker.compose.readiness.timeout` 配置总体超时时间。

### 控制 Docker Compose 生命周期 {#features.dev-services.docker-compose.lifecycle}

默认情况下，Spring Boot 在你的应用程序启动时调用 `docker compose up`，在关闭时调用 `docker compose stop`。
如果你希望使用不同的生命周期管理，可以使用 `spring.docker.compose.lifecycle-management` 属性。

支持以下值：

- `none` - 不启动或停止 Docker Compose
- `start-only` - 在应用程序启动时启动 Docker Compose 并保持运行
- `start-and-stop` - 在应用程序启动时启动 Docker Compose，并在 JVM 退出时停止

此外，你可以使用 `spring.docker.compose.start.command` 属性来更改使用 `docker compose up` 还是 `docker compose start`。
`spring.docker.compose.stop.command` 允许你配置使用 `docker compose down` 还是 `docker compose stop`。

你还可以向 Docker Compose 命令传递额外的参数。
`spring.docker.compose.arguments` 属性允许你指定传递给所有 Docker Compose 命令的参数。
`spring.docker.compose.start.arguments` 属性允许你指定仅传递给 up（或 start）命令的参数，而 `spring.docker.compose.stop.arguments` 属性允许你指定仅传递给 down（或 stop）命令的参数。

以下示例展示了如何配置生命周期管理：

::: code-group
```properties [Properties]
spring.docker.compose.lifecycle-management=start-and-stop
spring.docker.compose.arguments[0]=--project-name=myapp
spring.docker.compose.arguments[1]=--progress=auto
spring.docker.compose.start.command=up
spring.docker.compose.start.arguments[0]=--build
spring.docker.compose.start.arguments[1]=--force-recreate
spring.docker.compose.stop.command=down
spring.docker.compose.stop.timeout=1m
spring.docker.compose.stop.arguments[0]=--volumes
spring.docker.compose.stop.arguments[1]=--remove-orphans
```

```yaml [YAML]
spring:
  docker:
    compose:
      lifecycle-management: start-and-stop
      arguments:
        - "--project-name=myapp"
        - "--progress=auto"
      start:
        command: up
        arguments:
          - "--build"
          - "--force-recreate"
      stop:
        command: down
        timeout: 1m
        arguments:
          - "--volumes"
          - "--remove-orphans"
```
:::

### 激活 Docker Compose Profiles {#features.dev-services.docker-compose.profiles}

Docker Compose profiles 类似于 Spring profiles，它们允许你为特定环境调整 Docker Compose 配置。
如果你想激活特定的 Docker Compose profile，可以在 `application.properties` 或 `application.yaml` 文件中使用 `spring.docker.compose.profiles.active` 属性：

::: code-group
```properties [Properties]
spring.docker.compose.profiles.active=myprofile
```

```yaml [YAML]
spring:
  docker:
    compose:
      profiles:
        active: "myprofile"
```
:::

### 在测试中使用 Docker Compose {#features.dev-services.docker-compose.tests}

默认情况下，运行测试时 Spring Boot 的 Docker Compose 支持是禁用的。

要在测试中启用 Docker Compose 支持，请将 `spring.docker.compose.skip.in-tests` 设置为 `false`。

使用 Gradle 时，你还需要将 `spring-boot-docker-compose` 依赖的配置从 `developmentOnly` 更改为 `testAndDevelopmentOnly`：

**Gradle**

```gradle
dependencies {
	testAndDevelopmentOnly("org.springframework.boot:spring-boot-docker-compose")
}
```

## Testcontainers 支持 {#features.dev-services.testcontainers}

除了[使用 Testcontainers 进行集成测试](/spring/spring-boot/reference/testing/testcontainers#testing.testcontainers)之外，还可以在开发时使用它们。
下面的章节将提供更多相关详细信息。

### 在开发时使用 Testcontainers {#features.dev-services.testcontainers.at-development-time}

这种方法允许开发人员快速启动应用程序依赖的服务容器，无需手动配置数据库服务器等内容。
以这种方式使用 Testcontainers 提供了类似于 Docker Compose 的功能，只是你的容器配置是用 Java 而不是 YAML 编写的。

要在开发时使用 Testcontainers，你需要使用 “test” classpath 而不是 “main” 来启动应用程序。
这将允许你访问所有声明的测试依赖，并为你提供一个编写测试配置的自然位置。

要创建应用程序的可测试启动版本，你应该在 `src/test` 目录中创建一个 “Application” 类。
例如，如果你的主应用程序在 `src/main/java/com/example/MyApplication.java`，你应该创建 `src/test/java/com/example/TestMyApplication.java`

`TestMyApplication` 类可以使用 `SpringApplication.from(...)` 方法来启动真正的应用程序：

::: code-group
```java [Java]
import org.springframework.boot.SpringApplication;

public class TestMyApplication {

	public static void main(String[] args) {
		SpringApplication.from(MyApplication::main).run(args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.fromApplication

fun main(args: Array<String>) {
	fromApplication<MyApplication>().run(*args)
}
```
:::

你还需要定义要与应用程序一起启动的 [`Container`](https://javadoc.io/doc/org.testcontainers/testcontainers/2.0.5/org/testcontainers/containers/Container.html) 实例。
要做到这一点，你需要确保 `spring-boot-testcontainers` 模块已作为 `test` 依赖添加。
完成后，你可以创建一个 [`@TestConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/test/context/TestConfiguration.html) 类，为你要启动的容器声明 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法。

你还可以在 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法上添加 [`@ServiceConnection`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/ServiceConnection.html) 注解，以创建 [`ConnectionDetails`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/service/connection/ConnectionDetails.html) Bean。
有关支持的技术的详细信息，请参阅[服务连接](/spring/spring-boot/reference/testing/testcontainers#testing.testcontainers.service-connections)部分。

典型的 Testcontainers 配置如下所示：

::: code-group
```java [Java]
import org.testcontainers.neo4j.Neo4jContainer;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;

@TestConfiguration(proxyBeanMethods = false)
public class MyContainersConfiguration {

	@Bean
	@ServiceConnection
	public Neo4jContainer neo4jContainer() {
		return new Neo4jContainer("neo4j:5");
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.boot.testcontainers.service.connection.ServiceConnection
import org.springframework.context.annotation.Bean
import org.testcontainers.neo4j.Neo4jContainer

@TestConfiguration(proxyBeanMethods = false)
class MyContainersConfiguration {

	@Bean
	@ServiceConnection
	fun neo4jContainer(): Neo4jContainer {
		return Neo4jContainer("neo4j:5")
	}

}
```
:::

::: info 注意
[`Container`](https://javadoc.io/doc/org.testcontainers/testcontainers/2.0.5/org/testcontainers/containers/Container.html) Bean 的生命周期由 Spring Boot 自动管理。
容器将自动启动和停止。
:::

::: tip 提示
你可以使用 `spring.testcontainers.beans.startup` 属性来更改容器的启动方式。
默认使用 `sequential`（顺序）启动，但如果你希望并行启动多个容器，也可以选择 `parallel`（并行）。
:::

定义好测试配置后，你可以使用 `with(...)` 方法将其附加到测试启动器：

::: code-group
```java [Java]
import org.springframework.boot.SpringApplication;

public class TestMyApplication {

	public static void main(String[] args) {
		SpringApplication.from(MyApplication::main).with(MyContainersConfiguration.class).run(args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.fromApplication
import org.springframework.boot.with

fun main(args: Array<String>) {
	fromApplication<MyApplication>().with(MyContainersConfiguration::class).run(*args)
}
```
:::

你现在可以像启动任何常规 Java `main` 方法应用程序一样启动 `TestMyApplication`，以启动你的应用程序及其运行所需的容器。

::: tip 提示
你可以使用 Maven 目标 `spring-boot:test-run` 或 Gradle 任务 `bootTestRun` 从命令行执行此操作。
:::

#### 在开发时贡献动态属性 {#features.dev-services.testcontainers.at-development-time.dynamic-properties}

如果你想在开发时从你的 [`Container`](https://javadoc.io/doc/org.testcontainers/testcontainers/2.0.5/org/testcontainers/containers/Container.html) [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法贡献动态属性，请定义一个额外的 [`DynamicPropertyRegistrar`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/context/DynamicPropertyRegistrar.html) Bean。
注册器应该使用 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法定义，该方法注入属性来源的容器作为参数。
这种安排确保在使用属性之前容器已经启动。

典型的配置如下所示：

::: code-group
```java [Java]
import org.testcontainers.mongodb.MongoDBContainer;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.test.context.DynamicPropertyRegistrar;

@TestConfiguration(proxyBeanMethods = false)
public class MyContainersConfiguration {

	@Bean
	public MongoDBContainer mongoDbContainer() {
		return new MongoDBContainer("mongo:5.0");
	}

	@Bean
	public DynamicPropertyRegistrar mongoDbProperties(MongoDBContainer container) {
		return (properties) -> {
			properties.add("spring.mongodb.host", container::getHost);
			properties.add("spring.mongodb.port", container::getFirstMappedPort);
		};
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.context.annotation.Bean
import org.springframework.test.context.DynamicPropertyRegistrar;
import org.testcontainers.mongodb.MongoDBContainer

@TestConfiguration(proxyBeanMethods = false)
class MyContainersConfiguration {

	@Bean
	fun mongoDbContainer(): MongoDBContainer {
		return MongoDBContainer("mongo:5.0")
	}

	@Bean
	fun mongoDbProperties(container: MongoDBContainer): DynamicPropertyRegistrar {
		return DynamicPropertyRegistrar { properties ->
			properties.add("spring.mongodb.host") { container.host }
			properties.add("spring.mongodb.port") { container.firstMappedPort }
		}
	}

}
```
:::

::: info 注意
建议尽可能使用 [`@ServiceConnection`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/ServiceConnection.html)，但是，对于尚不支持 [`@ServiceConnection`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/ServiceConnection.html) 的技术，动态属性可以作为有用的后备方案。
:::

#### 导入 Testcontainers 声明类 {#features.dev-services.testcontainers.at-development-time.importing-container-declarations}

使用 Testcontainers 时的一个常见模式是将 [`Container`](https://javadoc.io/doc/org.testcontainers/testcontainers/2.0.5/org/testcontainers/containers/Container.html) 实例声明为静态字段。
这些字段通常直接定义在测试类上。
它们也可以在父类或测试实现的接口上声明。

例如，以下 `MyContainers` 接口声明了 `mongo` 和 `neo4j` 容器：

::: code-group
```java [Java]
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.mongodb.MongoDBContainer;
import org.testcontainers.neo4j.Neo4jContainer;

import org.springframework.boot.testcontainers.service.connection.ServiceConnection;

public interface MyContainers {

	@Container
	@ServiceConnection
	MongoDBContainer mongoContainer = new MongoDBContainer("mongo:5.0");

	@Container
	@ServiceConnection
	Neo4jContainer neo4jContainer = new Neo4jContainer("neo4j:5");

}
```

```kotlin [Kotlin]
import org.springframework.boot.testcontainers.service.connection.ServiceConnection
import org.testcontainers.junit.jupiter.Container
import org.testcontainers.mongodb.MongoDBContainer
import org.testcontainers.neo4j.Neo4jContainer

interface MyContainers {

	companion object {

		@Container
		@ServiceConnection
		@JvmField
		val mongoContainer = MongoDBContainer("mongo:5.0")

		@Container
		@ServiceConnection
		@JvmField
		val neo4jContainer = Neo4jContainer("neo4j:5")

	}

}
```
:::

如果你已经以这种方式定义了容器，或者你只是喜欢这种风格，你可以导入这些声明类，而不是将容器定义为 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 方法。
要做到这一点，请将 [`@ImportTestcontainers`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/context/ImportTestcontainers.html) 注解添加到你的测试配置类：

::: code-group
```java [Java]
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.context.ImportTestcontainers;

@TestConfiguration(proxyBeanMethods = false)
@ImportTestcontainers(MyContainers.class)
public class MyContainersConfiguration {

}
```

```kotlin [Kotlin]
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.boot.testcontainers.context.ImportTestcontainers

@TestConfiguration(proxyBeanMethods = false)
@ImportTestcontainers(MyContainers::class)
class MyContainersConfiguration
```
:::

::: tip 提示
如果你不打算使用[服务连接功能](/spring/spring-boot/reference/testing/testcontainers#testing.testcontainers.service-connections)，而想使用 [`@DynamicPropertySource`](/spring/spring-boot/reference/testing/testcontainers#testing.testcontainers.dynamic-properties)，请从 [`Container`](https://javadoc.io/doc/org.testcontainers/testcontainers/2.0.5/org/testcontainers/containers/Container.html) 字段中移除 [`@ServiceConnection`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/testcontainers/service/connection/ServiceConnection.html) 注解。
你还可以将 [`@DynamicPropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/test/context/DynamicPropertySource.html) 注解的方法添加到你的声明类中。
:::

#### 在开发时与 Testcontainers 一起使用 DevTools {#features.dev-services.testcontainers.at-development-time.devtools}

使用 devtools 时，你可以用 [`@RestartScope`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/devtools/restart/RestartScope.html) 注解 Bean 和 Bean 方法。
当 devtools 重启应用程序时，这些 Bean 不会被重新创建。
这对于 [`Container`](https://javadoc.io/doc/org.testcontainers/testcontainers/2.0.5/org/testcontainers/containers/Container.html) Bean 特别有用，因为它们在应用程序重启后仍保持其状态。

::: code-group
```java [Java]
import org.testcontainers.mongodb.MongoDBContainer;

import org.springframework.boot.devtools.restart.RestartScope;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;

@TestConfiguration(proxyBeanMethods = false)
public class MyContainersConfiguration {

	@Bean
	@RestartScope
	@ServiceConnection
	public MongoDBContainer mongoDbContainer() {
		return new MongoDBContainer("mongo:5.0");
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.devtools.restart.RestartScope
import org.springframework.boot.test.context.TestConfiguration
import org.springframework.boot.testcontainers.service.connection.ServiceConnection
import org.springframework.context.annotation.Bean
import org.testcontainers.mongodb.MongoDBContainer

@TestConfiguration(proxyBeanMethods = false)
class MyContainersConfiguration {

	@Bean
	@RestartScope
	@ServiceConnection
	fun mongoDbContainer(): MongoDBContainer {
		return MongoDBContainer("mongo:5.0")
	}

}
```
:::

::: warning 警告
如果你使用 Gradle 并想使用此功能，你需要将 `spring-boot-devtools` 依赖的配置从 `developmentOnly` 更改为 `testAndDevelopmentOnly`。
使用默认的 `developmentOnly` 作用域，`bootTestRun` 任务将不会捕获代码中的更改，因为 devtools 未激活。
:::
