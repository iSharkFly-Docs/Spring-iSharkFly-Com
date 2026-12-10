# 运行应用程序 {#using.running-your-application}

将应用打包成jar，并使用内嵌HTTP服务器的一个最大好处是，你可以像其他方式那样运行你的应用程序。调试Spring Boot应用也很简单，你都不需要任何特殊IDE插件或扩展！

::: info 注意
下面的选项最适合在本地运行应用程序进行开发。
对于生产部署，请参阅[打包应用程序用于生产](/spring/spring-boot/reference/using/packaging-for-production)。
:::

::: info NOTE
本章节只覆盖基于jar的打包，如果选择将应用打包成war文件，你最好参考相关的服务器和IDE文档。
:::

## 从IDE中运行 {#using.running-your-application.from-an-ide}

你可以从 IDE 中将 Spring Boot 应用程序作为 Java 应用程序运行。
但是，你首先需要导入你的项目。
导入步骤因你的 IDE 和构建系统而异。
大多数 IDE 可以直接导入 Maven 项目。
例如，Eclipse 用户可以从 `File` 菜单选择 `Import...` → `Existing Maven Projects`。

如果你无法直接将项目导入到 IDE 中，你可以使用构建插件生成 IDE 元数据。
Maven 包含用于 [Eclipse](https://maven.apache.org/plugins/maven-eclipse-plugin/) 和 [IntelliJ IDEA](https://maven.apache.org/plugins/maven-idea-plugin/) 的插件。
Gradle 为[各种 IDE](https://docs.gradle.org/current/userguide/userguide.html) 提供插件。

::: tip 提示
如果你不小心运行了两次 Web 应用程序，你会看到”Port already in use”错误。
Spring Tools 用户可以使用 `Relaunch` 按钮而不是 `Run` 按钮来确保关闭任何现有实例。
:::

## 作为一个打包后的应用运行 {#using.running-your-application.as-a-packaged-application}

如果使用Spring Boot Maven或Gradle插件创建一个可执行jar，你可以使用`java -jar`运行应用。例如：

```shell
$ java -jar target/myapplication-0.0.1-SNAPSHOT.jar
```

也可以运行启用了远程调试支持的打包应用程序。
这样做可以让你将调试器附加到打包的应用程序，如以下示例所示：

```shell
$ java -agentlib:jdwp=server=y,transport=dt_socket,address=8000,suspend=n \
       -jar target/myapplication-0.0.1-SNAPSHOT.jar
```

## 使用Maven插件运行 {#using.running-your-application.with-the-maven-plugin}

Spring Boot Maven 插件包含一个 `run` 目标，可用于快速编译和运行你的应用程序。
应用程序以展开形式运行，就像在 IDE 中一样。
以下示例展示了运行 Spring Boot 应用程序的典型 Maven 命令：

```shell
$ mvn spring-boot:run
```

你可能还想使用 `MAVEN_OPTS` 操作系统环境变量，如以下示例所示：

```shell
$ export MAVEN_OPTS=-Xmx1024m
```

## 使用Gradle插件运行 {#using.running-your-application.with-the-gradle-plugin}

Spring Boot Gradle 插件还包含一个 `bootRun` 任务，可用于以展开形式运行你的应用程序。
当你应用 `org.springframework.boot` 和 `java` 插件时会添加 `bootRun` 任务，如以下示例所示：

```shell
$ gradle bootRun
```

你可能还想使用 `JAVA_OPTS` 操作系统环境变量，如以下示例所示：

```shell
$ export JAVA_OPTS=-Xmx1024m
```

## 热交换 {#using.running-your-application.hot-swapping}

由于 Spring Boot 应用程序是普通的 Java 应用程序，JVM 热交换应该开箱即用。
JVM 热交换在其可以替换的字节码方面有一定限制。
对于更完整的解决方案，可以使用 [JRebel](https://www.jrebel.com/products/jrebel)。

`spring-boot-devtools` 模块还包括对快速应用程序重启的支持。
有关详细信息，请参阅”操作指南”中的[热交换](/spring/spring-boot/how-to/hotswapping)部分。
