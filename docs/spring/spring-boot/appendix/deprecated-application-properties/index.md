# 已弃用的应用程序属性 {#appendix.deprecated-application-properties}

以下已弃用的属性可以在 `application.properties` 文件、`application.yaml` 文件中或作为命令行开关指定。
对这些属性的支持将在未来版本中移除，你应该迁移使用其他属性。

:::: tip 提示
Spring Boot 包含一个有用的 `spring-boot-properties-migrator` 工具来帮助你从已弃用的属性迁移。
要使用属性迁移工具，请将以下依赖添加到你的项目中：

::: code-group
```xml [Maven]
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-properties-migrator</artifactId>
	<scope>runtime</scope>
</dependency>
```

```gradle [Gradle]
runtimeOnly("org.springframework.boot:spring-boot-properties-migrator")
```
:::

一旦将其作为依赖添加到项目中，该工具不仅会分析你的应用程序环境并在启动时打印诊断信息，还会在运行时为你临时迁移属性。

迁移完成后记得移除该依赖。
::::

::: info 注意
本页的其余部分是在 Spring Boot 构建其文档时生成的，不是源代码仓库的一部分。请参阅[已发布的页面](https://docs.spring.io/spring-boot/4.1/appendix/deprecated-application-properties/.html)获取完整内容。
:::
