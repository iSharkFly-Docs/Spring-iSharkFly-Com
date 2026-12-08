# 运行应用程序 {#using.running-your-application}

将应用打包成jar，并使用内嵌HTTP服务器的一个最大好处是，你可以像其他方式那样运行你的应用程序。调试Spring Boot应用也很简单，你都不需要任何特殊IDE插件或扩展！

::: info NOTE
The options below are best suited for running an application locally for development.
For production deployment, see [Packaging Your Application for Production](/spring/spring-boot/reference/using/packaging-for-production).
:::

::: info NOTE
本章节只覆盖基于jar的打包，如果选择将应用打包成war文件，你最好参考相关的服务器和IDE文档。
:::

## 从IDE中运行 {#using.running-your-application.from-an-ide}

You can run a Spring Boot application from your IDE as a Java application.
However, you first need to import your project.
Import steps vary depending on your IDE and build system.
Most IDEs can import Maven projects directly.
For example, Eclipse users can select `Import...` → `Existing Maven Projects` from the `File` menu.

If you cannot directly import your project into your IDE, you may be able to generate IDE metadata by using a build plugin.
Maven includes plugins for [Eclipse](https://maven.apache.org/plugins/maven-eclipse-plugin/) and [IntelliJ IDEA](https://maven.apache.org/plugins/maven-idea-plugin/).
Gradle offers plugins for [various IDEs](https://docs.gradle.org/current/userguide/userguide.html).

::: tip TIP
If you accidentally run a web application twice, you see a “Port already in use” error.
Spring Tools users can use the `Relaunch` button rather than the `Run` button to ensure that any existing instance is closed.
:::

## 作为一个打包后的应用运行 {#using.running-your-application.as-a-packaged-application}

如果使用Spring Boot Maven或Gradle插件创建一个可执行jar，你可以使用`java -jar`运行应用。例如：

```shell
$ java -jar target/myapplication-0.0.1-SNAPSHOT.jar
```

It is also possible to run a packaged application with remote debugging support enabled.
Doing so lets you attach a debugger to your packaged application, as shown in the following example:

```shell
$ java -agentlib:jdwp=server=y,transport=dt_socket,address=8000,suspend=n \
       -jar target/myapplication-0.0.1-SNAPSHOT.jar
```

## 使用Maven插件运行 {#using.running-your-application.with-the-maven-plugin}

The Spring Boot Maven plugin includes a `run` goal that can be used to quickly compile and run your application.
Applications run in an exploded form, as they do in your IDE.
The following example shows a typical Maven command to run a Spring Boot application:

```shell
$ mvn spring-boot:run
```

You might also want to use the `MAVEN_OPTS` operating system environment variable, as shown in the following example:

```shell
$ export MAVEN_OPTS=-Xmx1024m
```

## 使用Gradle插件运行 {#using.running-your-application.with-the-gradle-plugin}

The Spring Boot Gradle plugin also includes a `bootRun` task that can be used to run your application in an exploded form.
The `bootRun` task is added whenever you apply the `org.springframework.boot` and `java` plugins and is shown in the following example:

```shell
$ gradle bootRun
```

You might also want to use the `JAVA_OPTS` operating system environment variable, as shown in the following example:

```shell
$ export JAVA_OPTS=-Xmx1024m
```

## 热交换 {#using.running-your-application.hot-swapping}

Since Spring Boot applications are plain Java applications, JVM hot-swapping should work out of the box.
JVM hot swapping is somewhat limited with the bytecode that it can replace.
For a more complete solution, [JRebel](https://www.jrebel.com/products/jrebel) can be used.

The `spring-boot-devtools` module also includes support for quick application restarts.
See the [Hot Swapping](/spring/spring-boot/how-to/hotswapping) section in  “How-to Guides” for details.
