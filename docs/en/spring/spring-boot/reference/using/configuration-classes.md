# 配置类 {#using.configuration-classes}

Spring Boot 倾向于使用基于 Java 的配置。
虽然可以将 [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 与 XML 源一起使用，但我们通常建议您的主要配置源是一个单独的 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类。
通常，定义 `main` 方法的类是作为主要 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 的良好候选。

::: tip 提示
互联网上发布了许多使用 XML 配置的 Spring 配置示例。
如果可能的话，尽量使用等效的基于 Java 的配置。
搜索 `Enable*` 注解可能是一个好的起点。
:::

## 导入其他配置类 {#using.configuration-classes.importing-additional-configuration}

你不需要将所有的[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)放进一个单独的类，[`@Import`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Import.html)注解可以用来导入其他配置类。另外，你也可以使用[`@ComponentScan`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/ComponentScan.html)注解自动收集所有Spring组件，包括[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)类。

## 导入XML配置 {#using.configuration-classes.importing-xml-configuration}

如果必须使用XML配置，建议你仍旧从一个[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)类开始，然后使用[`@ImportResource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/ImportResource.html)注解加载XML配置文件。
