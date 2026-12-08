# 开发你的第一个Spring Boot应用 {#getting-started.first-application}

This section describes how to develop a small “Hello World!” web application that highlights some of Spring Boot’s key features.
You can choose between Maven or Gradle as the build system.

::: tip TIP
The [spring.io](https://spring.io) website contains many “Getting Started” [guides](https://spring.io/guides) that use Spring Boot.
If you need to solve a specific problem, check there first.

You can shortcut the steps below by going to <https://start.spring.io> and choosing the "Web" starter from the dependencies searcher.
Doing so generates a new project structure so that you can [start coding right away](/spring/spring-boot/tutorial/first-application/#getting-started.first-application.code).
Check the [start.spring.io user guide](https://github.com/spring-io/start.spring.io/blob/main/USING.adoc) for more details.
:::

::: info NOTE
This tutorial provides steps that you can follow to build your first Spring Boot application.
You don’t need to know Java, however, if you’re the kind of person that prefers learning the fundamentals first, you might want to check out <https://dev.java/learn/> before you begin.
:::

## Prerequisites {#getting-started.first-application.prerequisites}

Before we begin, open a terminal and run the following commands to ensure that you have a valid version of Java installed:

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

If you want to use Maven, ensure that you have Maven installed:

```shell
$ mvn -v
Apache Maven 3.9.12 (848fbb4bf2d427b72bdb2471c22fced7ebd9a7a1)
Maven home: /Users/developer/.sdkman/candidates/maven/current
Java version: 17.0.18, vendor: BellSoft, runtime: /Users/developer/.sdkman/candidates/java/17.0.18-librca
```

### Gradle {#getting-started.first-application.prerequisites.gradle}

If you want to use Gradle, ensure that you have Gradle installed:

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

## Setting Up the Project With Maven {#getting-started.first-application.pom}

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

The preceding listing should give you a working build.

这样一个可工作的构建就完成了，你可以通过运行`mvn package`测试它（暂时忽略"jar将是空的-没有包含任何内容！"的警告）。

::: info NOTE
At this point, you could import the project into an IDE (most modern Java IDEs include built-in support for Maven).
For simplicity, we continue to use a plain text editor for this example.
:::

## Setting Up the Project With Gradle {#getting-started.first-application.gradle}

We need to start by creating a Gradle `build.gradle` file.
The `build.gradle` is the build script that is used to build your project.
Open your favorite text editor and add the following:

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

The preceding listing should give you a working build.
You can test it by running `gradle classes`.

::: info NOTE
At this point, you could import the project into an IDE (most modern Java IDEs include built-in support for Gradle).
For simplicity, we continue to use a plain text editor for this example.
:::

## 添加classpath依赖 {#getting-started.first-application.dependencies}

Spring Boot provides a number of starters that let you add jars to your classpath.
Starters provide dependencies that you are likely to need when developing a specific type of application.

### Maven {#getting-started.first-application.dependencies.maven}

Most Spring Boot applications use the `spring-boot-starter-parent` in the `parent` section of the POM.
The `spring-boot-starter-parent` is a special starter that provides useful Maven defaults.
It also provides a [`dependency-management`](/spring/spring-boot/reference/using/build-systems#using.build-systems.dependency-management) section so that you can omit `version` tags for “blessed” dependencies.

Since we are developing a web application, we add a `spring-boot-starter-webmvc` dependency.
Before that, we can look at what we currently have by running the following command:

```shell
$ mvn dependency:tree

[INFO] com.example:myproject:jar:0.0.1-SNAPSHOT
```

The `mvn dependency:tree` command prints a tree representation of your project dependencies.
You can see that `spring-boot-starter-parent` provides no dependencies by itself.
To add the necessary dependencies, edit your `pom.xml` and add the `spring-boot-starter-webmvc` dependency immediately below the `parent` section:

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

Most Spring Boot applications use the `org.springframework.boot` Gradle plugin.
This plugin provides useful defaults and Gradle tasks.
The `io.spring.dependency-management` Gradle plugin provides [dependency management](/spring/spring-boot/reference/using/build-systems#using.build-systems.dependency-management) so that you can omit `version` tags for “blessed” dependencies.

Since we are developing a web application, we add a `spring-boot-starter-webmvc` dependency.
Before that, we can look at what we currently have by running the following command:

```shell
$ gradle dependencies

> Task :dependencies

------------------------------------------------------------
Root project 'myproject'
------------------------------------------------------------
```

The `gradle dependencies` command prints a tree representation of your project dependencies.
Right now, the project has no dependencies.
To add the necessary dependencies, edit your `build.gradle` and add the `spring-boot-starter-webmvc` dependency in the `dependencies` section:

```gradle
dependencies {
	implementation 'org.springframework.boot:spring-boot-starter-webmvc'
}
```

If you run `gradle dependencies` again, you see that there are now a number of additional dependencies, including the Tomcat web server and Spring Boot itself.

## 编写代码 {#getting-started.first-application.code}

To finish our application, we need to create a single Java file.
By default, Maven and Gradle compile sources from `src/main/java`, so you need to create that directory structure and then add a file named `src/main/java/com/example/MyApplication.java` to contain the following code:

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

Although there is not much code here, quite a lot is going on.
We step through the important parts in the next few sections.

### @RestController和@RequestMapping注解 {#getting-started.first-application.code.mvc-annotations}

The first annotation on our `MyApplication` class is [`@RestController`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/RestController.html).
This is known as a *stereotype* annotation.
It provides hints for people reading the code and for Spring that the class plays a specific role.
In this case, our class is a web [`@Controller`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Controller.html), so Spring considers it when handling incoming web requests.

[`@RequestMapping`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/RequestMapping.html)注解提供路由信息，它告诉Spring任何来自"/"路径的HTTP请求都应该被映射到`home`方法。[`@RestController`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/RestController.html)注解告诉Spring以字符串的形式渲染结果，并直接返回给调用者。

::: tip TIP
[`@RestController`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/RestController.html)和[`@RequestMapping`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/RequestMapping.html)是Spring MVC中的注解（它们不是Spring Boot的特定部分），具体参考Spring文档的[MVC章节](https://docs.spring.io/spring-framework/reference/7.0/web/webmvc.html)。
:::

### @EnableAutoConfiguration注解 {#getting-started.first-application.code.spring-boot-application}

The second class-level annotation is [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html).
This annotation is known as a *meta-annotation*, it combines [`@SpringBootConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringBootConfiguration.html), [`@EnableAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/EnableAutoConfiguration.html) and [`@ComponentScan`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/ComponentScan.html).

Of those, the annotation we’re most interested in here is [`@EnableAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/EnableAutoConfiguration.html).
[`@EnableAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/EnableAutoConfiguration.html) tells Spring Boot to “guess” how you want to configure Spring, based on the jar dependencies that you have added.
Since `spring-boot-starter-webmvc` added Tomcat and Spring MVC, the auto-configuration assumes that you are developing a web application and sets up Spring accordingly.

::: info Starters and Auto-configuration
**Starters和Auto-Configuration**：Auto-configuration设计成可以跟"Starters"一起很好的使用，但这两个概念没有直接的联系。你可以自由地挑选starters以外的jar依赖，Spring Boot仍会尽最大努力去自动配置你的应用。
:::

### main方法 {#getting-started.first-application.code.main-method}

The final part of our application is the `main` method.
This is a standard method that follows the Java convention for an application entry point.
Our main method delegates to Spring Boot’s [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) class by calling `run`.
[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) bootstraps our application, starting Spring, which, in turn, starts the auto-configured Tomcat web server.
We need to pass `MyApplication.class` as an argument to the `run` method to tell [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) which is the primary Spring component.
The `args` array is also passed through to expose any command-line arguments.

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

At this point, your application should work.
Since you used the `org.springframework.boot` Gradle plugin, you have a useful `bootRun` goal that you can use to start the application.
Type `gradle bootRun` from the root project directory to start the application.
You should see output similar to the following:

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

We finish our example by creating a completely self-contained executable jar file that we could run in production.
Executable jars (sometimes called “uber jars” or “fat jars”) are archives containing your compiled classes along with all of the jar dependencies that your code needs to run.

::: info Executable jars and Java
让我们通过创建一个完全自包含，并可以在生产环境运行的可执行jar来结束示例吧！可执行jars（有时被称为胖jars "fat jars"）是包含编译后的类及代码运行所需依赖jar的存档。

To solve this problem, many developers use “uber” jars.
An uber jar packages all the classes from all the application’s dependencies into a single archive.
The problem with this approach is that it becomes hard to see which libraries are in your application.
It can also be problematic if the same filename is used (but with different content) in multiple jars.

Spring Boot takes a [different approach](/spring/spring-boot/specification/executable-jar/) and lets you actually nest jars directly.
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

If you look in the `target` directory, you should see `myproject-0.0.1-SNAPSHOT.jar`.
The file should be around 18 MB in size.
If you want to peek inside, you can use `jar tvf`, as follows:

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

To create an executable jar, we need to run `gradle bootJar` from the command line, as follows:

```shell
$ gradle bootJar

BUILD SUCCESSFUL in 639ms
3 actionable tasks: 3 executed
```

If you look in the `build/libs` directory, you should see `myproject-0.0.1-SNAPSHOT.jar`.
The file should be around 18 MB in size.
If you want to peek inside, you can use `jar tvf`, as follows:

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
