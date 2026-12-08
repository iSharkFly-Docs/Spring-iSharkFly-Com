# 开发你的第一个Spring Boot应用 {#getting-started.first-application}

本节介绍如何开发一个简单的 “Hello World!” Web 应用程序，该程序突出了 Spring Boot 的一些关键特性。
你可以选择 Maven 或 Gradle 作为构建系统。

::: tip 提示
[spring.io](https://spring.io) 网站包含许多使用 Spring Boot 的”入门”[指南](https://spring.io/guides)。
如果你需要解决特定问题，请先查看那里。

你可以通过访问 <https://start.spring.io> 并从依赖搜索器中选择 “Web” starter 来跳过以下步骤。
这样做会生成一个新的项目结构，让你可以[立即开始编码](/spring/spring-boot/tutorial/first-application/#getting-started.first-application.code)。
查看 [start.spring.io 用户指南](https://github.com/spring-io/start.spring.io/blob/main/USING.adoc) 获取更多详情。
:::

::: info 注意
本教程提供了构建你第一个 Spring Boot 应用程序的步骤。
你不需要了解 Java，但是如果你是那种喜欢先学习基础知识的人，你可能想在开始之前先查看 <https://dev.java/learn/>。
:::

## 前提条件 {#getting-started.first-application.prerequisites}

在我们开始之前，打开终端并运行以下命令以确保你安装了有效版本的 Java：

```shell
$ java -version
openjdk version "17.0.18" 2026-01-20 LTS
OpenJDK Runtime Environment (build 17.0.18+10-LTS)
OpenJDK 64-Bit Server VM (build 17.0.18+10-LTS, mixed mode, sharing)
```

::: info NOTE
该示例需要创建单独的文件夹，后续的操作建立在你已创建一个合适的文件夹，并且它是你的“当前目录”。
:::

### Maven {#getting-started.first-application.prerequisites.maven}

如果你想使用 Maven，请确保已安装 Maven：

```shell
$ mvn -v
Apache Maven 3.9.12 (848fbb4bf2d427b72bdb2471c22fced7ebd9a7a1)
Maven home: /Users/developer/.sdkman/candidates/maven/current
Java version: 17.0.18, vendor: BellSoft, runtime: /Users/developer/.sdkman/candidates/java/17.0.18-librca
```

### Gradle {#getting-started.first-application.prerequisites.gradle}

如果你想使用 Gradle，请确保已安装 Gradle：

```shell
$ gradle --version

------------------------------------------------------------
Gradle 8.14.4
------------------------------------------------------------

Build time:    2026-01-23 16:30:23 UTC
Revision:      ad5ff774b4b0e9a8a0cf1a14ca70d7230003c3ad

Kotlin:        2.0.21
Groovy:        3.0.25
Ant:           Apache Ant(TM) version 1.10.15 compiled on August 25 2024
Launcher JVM:  17.0.18 (BellSoft 17.0.18+10-LTS)
Daemon JVM:    /Users/developer/.sdkman/candidates/java/17.0.18-librca (no JDK specified, using current Java home)
OS:            Mac OS X 26.3 aarch64
```

## 使用 Maven 设置项目 {#getting-started.first-application.pom}

让我们以创建一个Maven `pom.xml`文件作为开始吧，因为`pom.xml`是构建项目的处方！打开你最喜欢的文本编辑器，并添加以下内容：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
	xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
	<modelVersion>4.0.0</modelVersion>
    <parent>
		<groupId>org.springframework.boot</groupId>
		<artifactId>spring-boot-starter-parent</artifactId>
		<version>4.1.3</version>
	</parent>
	<groupId>com.example</groupId>
	<artifactId>myproject</artifactId>
	<version>0.0.1-SNAPSHOT</version>

	<!-- Additional lines to be added here... -->

</project>
```

上面的配置应该能给你一个可工作的构建。

这样一个可工作的构建就完成了，你可以通过运行 `mvn package` 测试它（暂时忽略"jar 将是空的-没有包含任何内容！"的警告）。

::: info 注意
此时，你可以将项目导入 IDE（大多数现代 Java IDE 都内置了对 Maven 的支持）。
为简单起见，我们在此示例中继续使用纯文本编辑器。
:::

## 使用 Gradle 设置项目 {#getting-started.first-application.gradle}

我们需要从创建 Gradle `build.gradle` 文件开始。
`build.gradle` 是用于构建项目的构建脚本。
打开你喜欢的文本编辑器并添加以下内容：

```gradle
plugins {
	id 'java'
	id 'org.springframework.boot' version '4.1.3'
	id 'io.spring.dependency-management' version '1.1.7'
}

group = 'com.example'
version = '0.0.1-SNAPSHOT'

java {
	toolchain {
		languageVersion = JavaLanguageVersion.of(17)
	}
}

repositories {
	mavenCentral()
}

dependencies {
}
```

上面的配置应该能给你一个可工作的构建。
你可以通过运行 `gradle classes` 来测试它。

::: info 注意
此时，你可以将项目导入 IDE（大多数现代 Java IDE 都内置了对 Gradle 的支持）。
为简单起见，我们在此示例中继续使用纯文本编辑器。
:::

## 添加classpath依赖 {#getting-started.first-application.dependencies}

Spring Boot 提供了许多 starters，让你可以将 jar 添加到类路径中。
Starters 提供了在开发特定类型的应用程序时可能需要的依赖。

### Maven {#getting-started.first-application.dependencies.maven}

大多数 Spring Boot 应用程序在 POM 的 `parent` 部分使用 `spring-boot-starter-parent`。
`spring-boot-starter-parent` 是一个特殊的 starter，提供有用的 Maven 默认值。
它还提供了一个 [`dependency-management`](/spring/spring-boot/reference/using/build-systems#using.build-systems.dependency-management) 部分，这样你就可以省略”受管理”依赖的 `version` 标签。

由于我们正在开发一个 Web 应用程序，我们添加一个 `spring-boot-starter-webmvc` 依赖。
在此之前，我们可以通过运行以下命令来查看当前的情况：

```shell
$ mvn dependency:tree

[INFO] com.example:myproject:jar:0.0.1-SNAPSHOT
```

`mvn dependency:tree` 命令打印项目依赖的树形表示。
你可以看到 `spring-boot-starter-parent` 本身不提供任何依赖。
要添加必要的依赖，编辑你的 `pom.xml` 并在 `parent` 部分下面添加 `spring-boot-starter-webmvc` 依赖：

```xml
<dependencies>
	<dependency>
		<groupId>org.springframework.boot</groupId>
		<artifactId>spring-boot-starter-webmvc</artifactId>
	</dependency>
</dependencies>
```

如果再次运行`mvn dependency:tree`，你将看到现在多了一些其他依赖，包括Tomcat web服务器和Spring Boot自身。

### Gradle {#getting-started.first-application.dependencies.gradle}

大多数 Spring Boot 应用程序使用 `org.springframework.boot` Gradle 插件。
此插件提供有用的默认值和 Gradle 任务。
`io.spring.dependency-management` Gradle 插件提供[依赖管理](/spring/spring-boot/reference/using/build-systems#using.build-systems.dependency-management)，这样你就可以省略”受管理”依赖的 `version` 标签。

由于我们正在开发一个 Web 应用程序，我们添加一个 `spring-boot-starter-webmvc` 依赖。
在此之前，我们可以通过运行以下命令来查看当前的情况：

```shell
$ gradle dependencies

> Task :dependencies

------------------------------------------------------------
Root project 'myproject'
------------------------------------------------------------
```

`gradle dependencies` 命令打印项目依赖的树形表示。
现在，项目没有任何依赖。
要添加必要的依赖，编辑你的 `build.gradle` 并在 `dependencies` 部分添加 `spring-boot-starter-webmvc` 依赖：

```gradle
dependencies {
	implementation 'org.springframework.boot:spring-boot-starter-webmvc'
}
```

如果再次运行 `gradle dependencies`，你会看到现在多了一些其他依赖，包括 Tomcat Web 服务器和 Spring Boot 本身。

## 编写代码 {#getting-started.first-application.code}

要完成我们的应用程序，我们需要创建一个 Java 文件。
默认情况下，Maven 和 Gradle 从 `src/main/java` 编译源代码，所以你需要创建该目录结构，然后添加一个名为 `src/main/java/com/example/MyApplication.java` 的文件，包含以下代码：

::: code-group
```java [Java]
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@SpringBootApplication
public class MyApplication {

	@RequestMapping("/")
	String home() {
		return "Hello World!";
	}

	public static void main(String[] args) {
		SpringApplication.run(MyApplication.class, args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
@SpringBootApplication
class MyApplication {

	@RequestMapping("/")
	fun home() = "Hello World!"

}

fun main(args: Array<String>) {
	runApplication<MyApplication>(*args)
}
```
:::

虽然这里的代码不多，但实际上发生了很多事情。
我们将在接下来的几节中逐步介绍重要的部分。

### @RestController和@RequestMapping注解 {#getting-started.first-application.code.mvc-annotations}

我们 `MyApplication` 类上的第一个注解是 [`@RestController`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/RestController.html)。
这被称为*构造型*注解。
它为阅读代码的人和 Spring 提供了该类扮演特定角色的提示。
在本例中，我们的类是一个 Web [`@Controller`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Controller.html)，因此 Spring 在处理传入的 Web 请求时会考虑它。

[`@RequestMapping`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/RequestMapping.html)注解提供路由信息，它告诉Spring任何来自"/"路径的HTTP请求都应该被映射到`home`方法。[`@RestController`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/RestController.html)注解告诉Spring以字符串的形式渲染结果，并直接返回给调用者。

::: tip TIP
[`@RestController`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/RestController.html)和[`@RequestMapping`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/RequestMapping.html)是Spring MVC中的注解（它们不是Spring Boot的特定部分），具体参考Spring文档的[MVC章节](https://docs.spring.io/spring-framework/reference/7.0/web/webmvc.html)。
:::

### @EnableAutoConfiguration注解 {#getting-started.first-application.code.spring-boot-application}

第二个类级注解是 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html)。
这个注解被称为*元注解*，它组合了 [`@SpringBootConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringBootConfiguration.html)、[`@EnableAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/EnableAutoConfiguration.html) 和 [`@ComponentScan`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/ComponentScan.html)。

其中，我们最感兴趣的注解是 [`@EnableAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/EnableAutoConfiguration.html)。
[`@EnableAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/EnableAutoConfiguration.html) 告诉 Spring Boot 根据你添加的 jar 依赖来”猜测”你想如何配置 Spring。
由于 `spring-boot-starter-webmvc` 添加了 Tomcat 和 Spring MVC，自动配置假设你正在开发一个 Web 应用程序并相应地设置 Spring。

::: info Starters and Auto-configuration
**Starters和Auto-Configuration**：Auto-configuration设计成可以跟"Starters"一起很好的使用，但这两个概念没有直接的联系。你可以自由地挑选starters以外的jar依赖，Spring Boot仍会尽最大努力去自动配置你的应用。
:::

### main方法 {#getting-started.first-application.code.main-method}

我们应用程序的最后一部分是 `main` 方法。
这是一个遵循 Java 应用程序入口点约定的标准方法。
我们的 main 方法通过调用 `run` 委托给 Spring Boot 的 [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 类。
[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 引导我们的应用程序，启动 Spring，进而启动自动配置的 Tomcat Web 服务器。
我们需要将 `MyApplication.class` 作为参数传递给 `run` 方法，以告诉 [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 哪个是主要的 Spring 组件。
`args` 数组也被传递以暴露任何命令行参数。

## 运行示例 {#getting-started.first-application.run}

### Maven {#getting-started.first-application.run.maven}

到此，示例应用可以工作了。由于使用了`spring-boot-starter-parent` POM，这样我们就有了一个非常有用的run目标来启动程序。在项目根目录下输入`mvn spring-boot:run`启动应用：

```shell
$ mvn spring-boot:run

  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/
 :: Spring Boot ::  (v4.1.3)
....... . . .
....... . . . (log output here)
....... . . .
........ Started MyApplication in 0.906 seconds (process running for 6.514)
```

如果使用浏览器打开[localhost:8080](http://localhost:8080)，你应该可以看到如下输出：

```
Hello World!
```

点击`ctrl-c`温雅地关闭应用程序。

### Gradle {#getting-started.first-application.run.gradle}

此时，你的应用程序应该可以工作了。
由于你使用了 `org.springframework.boot` Gradle 插件，你有一个有用的 `bootRun` 目标可以用来启动应用程序。
在项目根目录下输入 `gradle bootRun` 来启动应用程序。
你应该看到类似以下的输出：

```shell
$ gradle bootRun

  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/
 :: Spring Boot ::  (v4.1.3)
....... . . .
....... . . . (log output here)
....... . . .
........ Started MyApplication in 0.906 seconds (process running for 6.514)
```

如果使用浏览器打开[localhost:8080](http://localhost:8080)，你应该可以看到如下输出：

```
Hello World!
```

点击`ctrl-c`温雅地关闭应用程序。

## 创建一个可执行jar {#getting-started.first-application.executable-jar}

我们通过创建一个可以在生产环境中运行的完全自包含的可执行 jar 文件来结束我们的示例。
可执行 jar（有时称为”uber jar”或”fat jar”）是包含编译后的类以及代码运行所需的所有 jar 依赖的归档文件。

::: info 可执行 jar 和 Java
Java 没有提供加载嵌套 jar 文件（本身包含在 jar 中的 jar 文件）的标准方式。如果你想分发一个自包含的应用程序，这可能会有问题。

为了解决这个问题，许多开发者使用”uber” jar。
uber jar 将应用程序所有依赖的所有类打包到一个归档文件中。
这种方法的问题是很难看到你的应用程序中有哪些库。
如果在多个 jar 中使用相同的文件名（但内容不同），也可能会有问题。

Spring Boot 采用[不同的方法](/spring/spring-boot/specification/executable-jar/)，让你可以直接嵌套 jar。
:::

### Maven {#getting-started.first-application.executable-jar.maven}

为了创建可执行的jar，我们需要将`spring-boot-maven-plugin`添加到`pom.xml`中，在dependencies节点后面插入以下内容：

```xml
<build>
	<plugins>
		<plugin>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-maven-plugin</artifactId>
		</plugin>
	</plugins>
</build>
```

::: info NOTE
`spring-boot-starter-parent` POM包含绑定到repackage目标的`<executions>`配置。如果不使用parent POM，你需要自己声明该配置，具体参考[插件文档](https://docs.spring.io/spring-boot/4.1/maven-plugin/getting-started.html)。
:::

保存`pom.xml`，并从命令行运行`mvn package`：

```shell
$ mvn package

[INFO] Scanning for projects...
[INFO]
[INFO] ------------------------------------------------------------------------
[INFO] Building myproject 0.0.1-SNAPSHOT
[INFO] ------------------------------------------------------------------------
[INFO] .... ..
[INFO] --- maven-jar-plugin:2.4:jar (default-jar) @ myproject ---
[INFO] Building jar: /Users/developer/example/spring-boot-example/target/myproject-0.0.1-SNAPSHOT.jar
[INFO]
[INFO] --- spring-boot-maven-plugin:4.1.3:repackage (default) @ myproject ---
[INFO] ------------------------------------------------------------------------
[INFO] BUILD SUCCESS
[INFO] ------------------------------------------------------------------------
```

如果你查看 `target` 目录，你应该看到 `myproject-0.0.1-SNAPSHOT.jar`。
该文件大小应该约为 18 MB。
如果你想查看里面的内容，可以使用 `jar tvf`，如下所示：

```shell
$ jar tvf target/myproject-0.0.1-SNAPSHOT.jar
```

在该目录下，你应该还能看到一个很小的名为`myproject-0.0.1-SNAPSHOT.jar.original`的文件，这是在Spring Boot重新打包前，Maven创建的原始jar文件。

可以使用`java -jar`命令运行该应用程序：

```shell
$ java -jar target/myproject-0.0.1-SNAPSHOT.jar

  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/
 :: Spring Boot ::  (v4.1.3)
....... . . .
....... . . . (log output here)
....... . . .
........ Started MyApplication in 0.497 seconds (process running for 0.651)
```

如上所述，点击`ctrl-c`可以温雅地退出应用。

### Gradle {#getting-started.first-application.executable-jar.gradle}

要创建可执行 jar，我们需要从命令行运行 `gradle bootJar`，如下所示：

```shell
$ gradle bootJar

BUILD SUCCESSFUL in 639ms
3 actionable tasks: 3 executed
```

如果你查看 `build/libs` 目录，你应该看到 `myproject-0.0.1-SNAPSHOT.jar`。
该文件大小应该约为 18 MB。
如果你想查看里面的内容，可以使用 `jar tvf`，如下所示：

```shell
$ jar tvf build/libs/myproject-0.0.1-SNAPSHOT.jar
```

可以使用`java -jar`命令运行该应用程序：

```shell
$ java -jar build/libs/myproject-0.0.1-SNAPSHOT.jar

  .   ____          _            __ _ _
 /\\ / ___'_ __ _ _(_)_ __  __ _ \ \ \ \
( ( )\___ | '_ | '_| | '_ \/ _` | \ \ \ \
 \\/  ___)| |_)| | | | | || (_| |  ) ) ) )
  '  |____| .__|_| |_|_| |_\__, | / / / /
 =========|_|==============|___/=/_/_/_/
 :: Spring Boot ::  (v{version-spring-boot})
....... . . .
....... . . . (log output here)
....... . . .
........ Started MyApplication in 0.484 seconds (process running for 0.642)
```

如上所述，点击`ctrl-c`可以温雅地退出应用。
