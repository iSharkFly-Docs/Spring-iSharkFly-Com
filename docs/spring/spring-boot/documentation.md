# Documentation Overview {#documentation}

This section provides a brief overview of Spring Boot reference documentation.
It serves as a map for the rest of the document.

## 第一步 {#documentation.first-steps}

If you are getting started with Spring Boot or 'Spring' in general, start with the following topics:

* 从零开始：[概述](/spring/spring-boot/)｜[要求](/spring/spring-boot/system-requirements)｜[安装](/spring/spring-boot/installing)
* 教程：[第一部分](/spring/spring-boot/tutorial/first-application/)｜[第二部分](/spring/spring-boot/tutorial/first-application/#getting-started.first-application.code)
* 运行示例：[第一部分](/spring/spring-boot/tutorial/first-application/#getting-started.first-application.run)｜[第二部分](/spring/spring-boot/tutorial/first-application/#getting-started.first-application.executable-jar)

## 从Spring Boot早期版本升级 {#documentation.upgrading}

You should always ensure that you are running a [supported version](https://github.com/spring-projects/spring-boot/wiki/Supported-Versions) of Spring Boot.

Depending on the version that you are upgrading to, you can find some additional tips here:

- **From 1.x to 2.x:** [Upgrading from 1.x](/spring/spring-boot/upgrading#upgrading.from-1x)
- **From 2.x:** [Upgrading from 2.x](/spring/spring-boot/upgrading#upgrading.from-2x)
- **From 3.x:** [Upgrading from 3.x](/spring/spring-boot/upgrading#upgrading.from-3x)
- **To a new feature release:** [Upgrading to New Feature Release](/spring/spring-boot/upgrading#upgrading.to-feature)
- **Spring Boot CLI:** [Upgrading the Spring Boot CLI](/spring/spring-boot/upgrading#upgrading.cli)

## 使用Spring Boot {#documentation.using}

准备好使用Spring Boot了？[我们已经为你铺好道路](/spring/spring-boot/reference/using/).

* 构建系统：[Maven](/spring/spring-boot/reference/using/build-systems#using.build-systems.maven)｜[Gradle](/spring/spring-boot/reference/using/build-systems#using.build-systems.gradle)｜[Ant](/spring/spring-boot/reference/using/build-systems#using.build-systems.ant)｜[Starters](/spring/spring-boot/reference/using/build-systems#using.build-systems.starters)
* 最佳实践：[代码结构](/spring/spring-boot/reference/using/structuring-your-code)｜[@Configuration](/spring/spring-boot/reference/using/configuration-classes)｜[@EnableAutoConfiguration](/spring/spring-boot/reference/using/auto-configuration)｜[Beans和依赖注入](/spring/spring-boot/reference/using/spring-beans-and-dependency-injection)
* 运行代码：[IDE](/spring/spring-boot/reference/using/running-your-application#using.running-your-application.from-an-ide)｜[Packaged](/spring/spring-boot/reference/using/running-your-application#using.running-your-application.as-a-packaged-application)｜[Maven](/spring/spring-boot/reference/using/running-your-application#using.running-your-application.with-the-maven-plugin)｜[Gradle](/spring/spring-boot/reference/using/running-your-application#using.running-your-application.with-the-gradle-plugin)
* 应用打包：[产品级jars](/spring/spring-boot/reference/using/packaging-for-production)
* Spring Boot命令行：[使用CLI](/spring/spring-boot/cli/)

## 了解Spring Boot特性 {#documentation.features}

Need more details about Spring Boot’s core features?
[The following content is for you](/spring/spring-boot/reference/features/):

- **Spring Application:** [SpringApplication](/spring/spring-boot/reference/features/spring-application)
- **External Configuration:** [External Configuration](/spring/spring-boot/reference/features/external-config)
- **Profiles:** [Profiles](/spring/spring-boot/reference/features/profiles)
- **Logging:** [Logging](/spring/spring-boot/reference/features/logging)

## Web {#documentation.web}

If you develop Spring Boot web applications, take a look at the following content:

- **Servlet Web Applications:** [Spring MVC](/spring/spring-boot/reference/web/servlet)
- **Reactive Web Applications:** [Spring Webflux](/spring/spring-boot/reference/web/reactive)
- **Graceful Shutdown:** [Graceful Shutdown](/spring/spring-boot/reference/web/graceful-shutdown)
- **Spring Security:** [Default Security Configuration](/spring/spring-boot/reference/web/spring-security)
- **Spring Session:** [Auto-configuration for Spring Session](/spring/spring-boot/reference/web/spring-session)
- **Spring HATEOAS:** [Auto-configuration for Spring HATEOAS](/spring/spring-boot/reference/web/spring-hateoas)

## Data {#documentation.data}

If your application deals with a datastore, you can see how to configure that here:

- **SQL:** [Configuring a SQL Datastore](/spring/spring-boot/reference/data/sql)
- **NOSQL:** [Auto-configuration for NOSQL stores such as Redis](/spring/spring-boot/reference/data/nosql)

## 消息 {#documentation.messaging}

If your application uses any messaging protocol, see one or more of the following sections:

- **JMS:** [Auto-configuration for ActiveMQ and Artemis](/spring/spring-boot/reference/messaging/jms)
- **AMQP:** [Auto-configuration for RabbitMQ](/spring/spring-boot/reference/messaging/amqp)
- **Kafka:** [Auto-configuration for Spring Kafka](/spring/spring-boot/reference/messaging/kafka)
- **Pulsar:** [Auto-configuration for Spring for Apache Pulsar](/spring/spring-boot/reference/messaging/pulsar)
- **RSocket:** [Auto-configuration for Spring Framework’s RSocket Support](/spring/spring-boot/reference/messaging/rsocket)
- **Spring Integration:** [Auto-configuration for Spring Integration](/spring/spring-boot/reference/messaging/spring-integration)

## IO {#documentation.io}

If your application needs IO capabilities, see one or more of the following sections:

- **Caching:** [Caching support with EhCache](/spring/spring-boot/reference/io/caching)
- **Quartz:** [Quartz Scheduling](/spring/spring-boot/reference/io/quartz)
- **Mail:** [Sending Email](/spring/spring-boot/reference/io/email)
- **Validation:** [JSR-303 Validation](/spring/spring-boot/reference/io/validation)
- **REST Clients:** [Calling REST Services with RestTemplate and WebClient](/spring/spring-boot/reference/io/rest-client)
- **Webservices:** [Auto-configuration for Spring Web Services](/spring/spring-boot/reference/io/webservices)
- **JTA:** [Distributed Transactions with JTA](/spring/spring-boot/reference/io/jta)

## Container Images {#documentation.container-images}

Spring Boot provides first-class support for building efficient container images. You can read more about it here:

- **Efficient Container Images:** [Tips to optimize container images such as Docker images](/spring/spring-boot/reference/packaging/container-images/efficient-images)
- **Dockerfiles:** [Building container images using dockerfiles](/spring/spring-boot/reference/packaging/container-images/dockerfiles)
- **Cloud Native Buildpacks:** [Support for Cloud Native Buildpacks with Maven and Gradle](/spring/spring-boot/reference/packaging/container-images/cloud-native-buildpacks)

## 迁移到生产环境 {#documentation.actuator}

当你准备将Spring Boot应用发布到生产环境时，我们提供了一些你[可能喜欢的技巧](/spring/spring-boot/how-to/actuator)！

- **Management endpoints:** [Overview](/spring/spring-boot/reference/actuator/endpoints)
- **Connection options:** [HTTP](/spring/spring-boot/reference/actuator/monitoring) | [JMX](/spring/spring-boot/reference/actuator/jmx)
- **Monitoring:** [Metrics](/spring/spring-boot/reference/actuator/metrics) | [Auditing](/spring/spring-boot/reference/actuator/auditing) | [HTTP Exchanges](/spring/spring-boot/reference/actuator/http-exchanges) | [Process](/spring/spring-boot/reference/actuator/process-monitoring)

## Optimizing for Production {#documentation.packaging}

Spring Boot applications can be optimized for production using technologies described in these sections:

- **Efficient Deployments:** [Unpacking the Executable JAR](/spring/spring-boot/reference/packaging/efficient#packaging.efficient.unpacking)
- **GraalVM Native Images:** [Introduction](/spring/spring-boot/reference/packaging/native-image/introducing-graalvm-native-images) | [Advanced Topics](/spring/spring-boot/reference/packaging/native-image/advanced-topics) | [Getting Started](/spring/spring-boot/how-to/native-image/developing-your-first-application) | [Testing](/spring/spring-boot/how-to/native-image/testing-native-applications)
- **AOT cache:** [Overview](/spring/spring-boot/reference/packaging/aot-cache)
- **Checkpoint and Restore** [Overview](/spring/spring-boot/reference/packaging/checkpoint-restore)

## 高级主题 {#documentation.advanced}

Finally, we have a few topics for more advanced users:

- **Spring Boot Applications Deployment:** [Cloud Deployment](/spring/spring-boot/how-to/deployment/cloud) | [OS Service](/spring/spring-boot/how-to/deployment/installing)
- **Build tool plugins:** [Maven](https://docs.spring.io/spring-boot/4.1/maven-plugin/index.html) | [Gradle](https://docs.spring.io/spring-boot/4.1/gradle-plugin/index.html)
- **Appendix:** [Application Properties](/spring/spring-boot/appendix/application-properties/) | [Configuration Metadata](/spring/spring-boot/specification/configuration-metadata/) | [Auto-configuration Classes](/spring/spring-boot/appendix/auto-configuration-classes/) | [Test Auto-configuration Annotations](/spring/spring-boot/appendix/test-auto-configuration/) | [Executable Jars](/spring/spring-boot/specification/executable-jar/) | [Dependency Versions](/spring/spring-boot/appendix/dependency-versions/)
