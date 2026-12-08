# 开发你的第一个 GraalVM Native 应用 {#howto.native-image.developing-your-first-application}

有两种主要方式来构建 Spring Boot Native Image 应用：

- 使用 Spring Boot [对 Cloud Native Buildpacks 的支持](/spring/spring-boot/reference/packaging/container-images/cloud-native-buildpacks) 配合 [Paketo Java Native Image buildpack](https://paketo.io/docs/reference/java-native-image-reference/) 来生成一个包含 Native 可执行文件的轻量级容器。
- 使用 GraalVM Native Build Tools 来生成 Native 可执行文件。

::: tip 提示
开始一个新的 Native Spring Boot 项目最简单的方式是访问 [start.spring.io](https://start.spring.io)，添加 `GraalVM Native Support` 依赖并生成项目。
包含的 `HELP.md` 文件将提供入门提示。
:::

## 示例应用 {#howto.native-image.developing-your-first-application.sample-application}

我们需要一个示例应用来创建我们的 Native Image。
对于我们的目的，[开发你的第一个 Spring Boot 应用](/spring/spring-boot/tutorial/first-application/) 章节中介绍的简单 "Hello World!" Web 应用就足够了。

简要回顾一下，我们的主应用代码如下：

```java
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

这个应用使用了 Spring MVC 和内嵌的 Tomcat，这两者都已经过测试并验证可以与 GraalVM Native Image 一起工作。

## 使用 Buildpacks 构建 Native Image {#howto.native-image.developing-your-first-application.buildpacks}

Spring Boot 支持使用 Cloud Native Buildpacks (CNB) 构建包含 Native 可执行文件的 Docker 镜像，它与 Maven 和 Gradle 以及 [Paketo Java Native Image buildpack](https://paketo.io/docs/reference/java-native-image-reference/) 集成。
这意味着你只需输入一个命令就可以快速将一个合理的镜像放入本地运行的 Docker 守护进程中。
生成的镜像不包含 JVM，而是将 Native Image 静态编译。
这会产生更小的镜像。

::: info 注意
用于镜像的 CNB 构建器是 `paketobuildpacks/builder-noble-java-tiny:latest`。
它占用空间小且攻击面减少。它不包含 shell 且只包含精简的系统库集合。
如果你需要在生成的镜像中使用更多工具，可以使用 `paketobuildpacks/ubuntu-noble-run:latest` 作为 **run** 镜像。
:::

::: info 注意
你必须使用至少 JDK 25 来构建应用，因为 Buildpacks 使用与编译时使用的 Java 版本相同的 GraalVM native-image 版本。
:::

### 系统要求 {#howto.native-image.developing-your-first-application.buildpacks.system-requirements}

应该安装 Docker。详情请参阅 [Get Docker](https://docs.docker.com/installation/#installation)。
如果你使用的是 Linux，请[配置允许非 root 用户使用](https://docs.docker.com/engine/install/linux-postinstall/#manage-docker-as-a-non-root-user)。

::: info 注意
你可以运行 `docker run hello-world`（不带 `sudo`）来检查 Docker 守护进程是否按预期可访问。
查看 [Maven](https://docs.spring.io/spring-boot/4.1/maven-plugin/build-image.html#build-image.docker-daemon) 或 [Gradle](https://docs.spring.io/spring-boot/4.1/gradle-plugin/packaging-oci-image.html#build-image.docker-daemon) Spring Boot 插件文档了解更多详情。
:::

::: tip 提示
在 macOS 上，建议将分配给 Docker 的内存增加到至少 `8GB`，并可能增加更多 CPU。
详情请参阅这个 [Stack Overflow 答案](https://stackoverflow.com/questions/44533319/how-to-assign-more-memory-to-docker-container/44533437#44533437)。
在 Microsoft Windows 上，确保启用 [Docker WSL 2 backend](https://docs.docker.com/docker-for-windows/wsl/) 以获得更好的性能。
:::

### 使用 Maven {#howto.native-image.developing-your-first-application.buildpacks.maven}

要使用 Maven 构建 Native Image 容器，你应该确保你的 `pom.xml` 文件使用 `spring-boot-starter-parent` 和 `org.graalvm.buildtools:native-maven-plugin`。
你应该有一个如下所示的 `<parent>` 部分：

```xml
<parent>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-parent</artifactId>
	<version>4.1.3</version>
</parent>
```

你还应该在 `<build> <plugins>` 部分添加以下内容：

```xml
<plugin>
	<groupId>org.graalvm.buildtools</groupId>
	<artifactId>native-maven-plugin</artifactId>
</plugin>
```

`spring-boot-starter-parent` 声明了一个 `native` profile，它配置了创建 Native Image 所需运行的执行。
你可以在命令行上使用 `-P` 标志来激活 profile。

::: tip 提示
如果你不想使用 `spring-boot-starter-parent`，你需要为 Spring Boot 插件的 `process-aot` 目标和 Native Build Tools 插件的 `add-reachability-metadata` 目标配置执行。
:::

要构建镜像，你可以在激活 `native` profile 的情况下运行 `spring-boot:build-image` 目标：

```shell
$ mvn -Pnative spring-boot:build-image
```

### 使用 Gradle {#howto.native-image.developing-your-first-application.buildpacks.gradle}

当应用 GraalVM Native Image 插件时，Spring Boot Gradle 插件会自动配置 AOT 任务。
你应该检查你的 Gradle 构建是否包含一个包含 `org.graalvm.buildtools.native` 的 `plugins` 块。

只要应用了 `org.graalvm.buildtools.native` 插件，`bootBuildImage` 任务将生成 Native Image 而不是 JVM 镜像。
你可以使用以下命令运行该任务：

```shell
$ gradle bootBuildImage
```

### 运行示例 {#howto.native-image.developing-your-first-application.buildpacks.running}

一旦你运行了适当的构建命令，Docker 镜像应该就可用了。
你可以使用 `docker run` 启动你的应用：

```shell
$ docker run --rm -p 8080:8080 docker.io/library/myproject:0.0.1-SNAPSHOT
```

你应该看到类似以下的输出：

```shell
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
........ Started MyApplication in 0.08 seconds (process running for 0.095)
```

::: info 注意
启动时间因机器而异，但应该比在 JVM 上运行的 Spring Boot 应用快得多。
:::

如果使用浏览器打开[localhost:8080](http://localhost:8080)，你应该可以看到如下输出：

```
Hello World!
```

点击`ctrl-c`温雅地关闭应用程序。

## 使用 Native Build Tools 构建 Native Image {#howto.native-image.developing-your-first-application.native-build-tools}

如果你想直接生成 Native 可执行文件而不使用 Docker，可以使用 GraalVM Native Build Tools。
Native Build Tools 是 GraalVM 为 Maven 和 Gradle 提供的插件。
你可以使用它们执行各种 GraalVM 任务，包括生成 Native Image。

### 先决条件 {#howto.native-image.developing-your-first-application.native-build-tools.prerequisites}

要使用 Native Build Tools 构建 Native Image，你需要在机器上安装 GraalVM 发行版。
你可以在 [Liberica Native Image Kit 页面](https://bell-sw.com/pages/downloads/native-image-kit/#/nik-22-17) 手动下载，或者使用 SDKMAN! 等下载管理器。

#### Linux 和 macOS {#howto.native-image.developing-your-first-application.native-build-tools.prerequisites.linux-macos}

要在 macOS 或 Linux 上安装 Native Image 编译器，我们推荐使用 SDKMAN!。
从 <https://sdkman.io> 获取 SDKMAN! 并使用以下命令安装 Liberica GraalVM 发行版：

```shell
$ sdk install java 25.r25-nik
$ sdk use java 25.r25-nik
```

通过检查 `java -version` 的输出来验证是否已配置正确的版本：

```shell
$ java -version
openjdk version "25" 2025-09-16 LTS
OpenJDK Runtime Environment Liberica-NIK-25.0.0-1 (build 25+37-LTS)
OpenJDK 64-Bit Server VM Liberica-NIK-25.0.0-1 (build 25+37-LTS, mixed mode, sharing)
```

#### Windows {#howto.native-image.developing-your-first-application.native-build-tools.prerequisites.windows}

在 Windows 上，按照[这些说明](https://medium.com/graalvm/using-graalvm-and-native-image-on-windows-10-9954dc071311)安装 25 版本的 [GraalVM](https://www.graalvm.org/downloads/) 或 [Liberica Native Image Kit](https://bell-sw.com/pages/downloads/native-image-kit/#/nik-22-17)、Visual Studio Build Tools 和 Windows SDK。
由于 [Windows 相关的命令行最大长度](https://docs.microsoft.com/en-US/troubleshoot/windows-client/shell-experience/command-line-string-limitation) 限制，请确保使用 x64 Native Tools Command Prompt 而不是常规的 Windows 命令行来运行 Maven 或 Gradle 插件。

### 使用 Maven {#howto.native-image.developing-your-first-application.native-build-tools.maven}

与 [buildpacks 支持](/spring/spring-boot/how-to/native-image/developing-your-first-application#howto.native-image.developing-your-first-application.buildpacks.maven) 一样，你需要确保使用 `spring-boot-starter-parent` 以继承 `native` profile，并且使用 `org.graalvm.buildtools:native-maven-plugin` 插件。

激活 `native` profile 后，你可以调用 `native:compile` 目标来触发 `native-image` 编译：

```shell
$ mvn -Pnative native:compile
```

Native Image 可执行文件可以在 `target` 目录中找到。

### 使用 Gradle {#howto.native-image.developing-your-first-application.native-build-tools.gradle}

当 Native Build Tools Gradle 插件应用到你的项目时，Spring Boot Gradle 插件会自动触发 Spring AOT 引擎。
任务依赖会自动配置，所以你只需运行标准的 `nativeCompile` 任务即可生成 Native Image：

```shell
$ gradle nativeCompile
```

Native Image 可执行文件可以在 `build/native/nativeCompile` 目录中找到。

### 运行示例 {#howto.native-image.developing-your-first-application.native-build-tools.running}

此时，你的应用应该可以工作了。你现在可以通过直接运行来启动应用：

::: code-group
```shell [Maven]
$ target/myproject
```

```shell [Gradle]
$ build/native/nativeCompile/myproject
```
:::

你应该看到类似以下的输出：

```shell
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
........ Started MyApplication in 0.08 seconds (process running for 0.095)
```

::: info 注意
启动时间因机器而异，但应该比在 JVM 上运行的 Spring Boot 应用快得多。
:::

如果使用浏览器打开[localhost:8080](http://localhost:8080)，你应该可以看到如下输出：

```
Hello World!
```

点击`ctrl-c`温雅地关闭应用程序。
