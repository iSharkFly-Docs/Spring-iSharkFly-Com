# 测试 {#testing}

Spring Boot 提供了许多实用工具和注解来帮助测试你的应用程序。

测试支持由两个通用模块提供 - `spring-boot-test` 包含核心组件，`spring-boot-test-autoconfigure` 支持测试的自动配置 - 以及几个专门的 `-test` 模块，为特定功能提供测试支持。

大多数开发者使用 `spring-boot-starter-test` 启动器，它导入了两个通用的 Spring Boot 测试模块以及 JUnit Jupiter、AssertJ、Hamcrest 和其他许多有用的库，还有适用于其特定应用程序的专门 `-test` 模块。

::: tip 提示
如果你有使用 JUnit 4 的测试，可以使用 JUnit 6 的 vintage 引擎来运行它们。
要使用 vintage 引擎，需要添加对 `junit-vintage-engine` 的依赖，如下例所示：

```xml
<dependency>
	<groupId>org.junit.vintage</groupId>
	<artifactId>junit-vintage-engine</artifactId>
	<scope>test</scope>
	<exclusions>
		<exclusion>
			<groupId>org.hamcrest</groupId>
			<artifactId>hamcrest-core</artifactId>
		</exclusion>
	</exclusions>
</dependency>
```
:::

`hamcrest-core` 被排除，取而代之的是 `spring-boot-starter-test` 中包含的 `org.hamcrest:hamcrest`。
