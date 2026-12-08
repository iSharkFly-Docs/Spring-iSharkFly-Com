# Developing Your First GraalVM Native Application {#howto.native-image.developing-your-first-application}

There are two main ways to build a Spring Boot native image application:

- Using Spring Boot [support for Cloud Native Buildpacks](/spring/spring-boot/reference/packaging/container-images/cloud-native-buildpacks) with the [Paketo Java Native Image buildpack](https://paketo.io/docs/reference/java-native-image-reference/) to generate a lightweight container containing a native executable.
- Using GraalVM Native Build Tools to generate a native executable.

::: tip TIP
The easiest way to start a new native Spring Boot project is to go to [start.spring.io](https://start.spring.io), add the `GraalVM Native Support` dependency and generate the project.
The included `HELP.md` file will provide getting started hints.
:::

## Sample Application {#howto.native-image.developing-your-first-application.sample-application}

We need an example application that we can use to create our native image.
For our purposes, the simple "Hello World!" web application that’s covered in the [Developing Your First Spring Boot Application](/spring/spring-boot/tutorial/first-application/) section will suffice.

To recap, our main application code looks like this:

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

This application uses Spring MVC and embedded Tomcat, both of which have been tested and verified to work with GraalVM native images.

## Building a Native Image Using Buildpacks {#howto.native-image.developing-your-first-application.buildpacks}

Spring Boot supports building Docker images containing native executables, using Cloud Native Buildpacks (CNB) integration with both Maven and Gradle and the [Paketo Java Native Image buildpack](https://paketo.io/docs/reference/java-native-image-reference/).
This means you can just type a single command and quickly get a sensible image into your locally running Docker daemon.
The resulting image doesn’t contain a JVM, instead the native image is compiled statically.
This leads to smaller images.

::: info NOTE
The CNB builder used for the images is `paketobuildpacks/builder-noble-java-tiny:latest`.
It has a small footprint and reduced attack surface. It does not include a shell and contains a reduced set of system libraries.
If you need more tools in the resulting image, you can use `paketobuildpacks/ubuntu-noble-run:latest` as the **run** image.
:::

::: info NOTE
You have to build your application with at least JDK 25, because Buildpacks use the same GraalVM native-image version as the Java version used for compilation.
:::

### 系统要求 {#howto.native-image.developing-your-first-application.buildpacks.system-requirements}

Docker should be installed. See [Get Docker](https://docs.docker.com/installation/#installation) for more details.
[Configure it to allow non-root user](https://docs.docker.com/engine/install/linux-postinstall/#manage-docker-as-a-non-root-user) if you are on Linux.

::: info NOTE
You can run `docker run hello-world` (without `sudo`) to check the Docker daemon is reachable as expected.
Check the [Maven](https://docs.spring.io/spring-boot/4.1/maven-plugin/build-image.html#build-image.docker-daemon) or [Gradle](https://docs.spring.io/spring-boot/4.1/gradle-plugin/packaging-oci-image.html#build-image.docker-daemon) Spring Boot plugin documentation for more details.
:::

::: tip TIP
On macOS, it is recommended to increase the memory allocated to Docker to at least `8GB`, and potentially add more CPUs as well.
See this [Stack Overflow answer](https://stackoverflow.com/questions/44533319/how-to-assign-more-memory-to-docker-container/44533437#44533437) for more details.
On Microsoft Windows, make sure to enable the [Docker WSL 2 backend](https://docs.docker.com/docker-for-windows/wsl/) for better performance.
:::

### Using Maven {#howto.native-image.developing-your-first-application.buildpacks.maven}

To build a native image container using Maven you should ensure that your `pom.xml` file uses the `spring-boot-starter-parent` and the `org.graalvm.buildtools:native-maven-plugin`.
You should have a `<parent>` section that looks like this:

```xml
<parent>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-starter-parent</artifactId>
	<version>4.1.3</version>
</parent>
```

You additionally should have this in the `<build> <plugins>` section:

```xml
<plugin>
	<groupId>org.graalvm.buildtools</groupId>
	<artifactId>native-maven-plugin</artifactId>
</plugin>
```

The `spring-boot-starter-parent` declares a `native` profile that configures the executions that need to run in order to create a native image.
You can activate profiles using the `-P` flag on the command line.

::: tip TIP
If you don’t want to use `spring-boot-starter-parent` you’ll need to configure executions for the `process-aot` goal from Spring Boot’s plugin and the `add-reachability-metadata` goal from the Native Build Tools plugin.
:::

To build the image, you can run the `spring-boot:build-image` goal with the `native` profile active:

```shell
$ mvn -Pnative spring-boot:build-image
```

### Using Gradle {#howto.native-image.developing-your-first-application.buildpacks.gradle}

The Spring Boot Gradle plugin automatically configures AOT tasks when the GraalVM Native Image plugin is applied.
You should check that your Gradle build contains a `plugins` block that includes `org.graalvm.buildtools.native`.

As long as the `org.graalvm.buildtools.native` plugin is applied, the `bootBuildImage` task will generate a native image rather than a JVM one.
You can run the task using:

```shell
$ gradle bootBuildImage
```

### 运行示例 {#howto.native-image.developing-your-first-application.buildpacks.running}

Once you have run the appropriate build command, a Docker image should be available.
You can start your application using `docker run`:

```shell
$ docker run --rm -p 8080:8080 docker.io/library/myproject:0.0.1-SNAPSHOT
```

You should see output similar to the following:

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

::: info NOTE
The startup time differs from machine to machine, but it should be much faster than a Spring Boot application running on a JVM.
:::

如果使用浏览器打开[localhost:8080](http://localhost:8080)，你应该可以看到如下输出：

```
Hello World!
```

点击`ctrl-c`温雅地关闭应用程序。

## Building a Native Image using Native Build Tools {#howto.native-image.developing-your-first-application.native-build-tools}

If you want to generate a native executable directly without using Docker, you can use GraalVM Native Build Tools.
Native Build Tools are plugins shipped by GraalVM for both Maven and Gradle.
You can use them to perform a variety of GraalVM tasks, including generating a native image.

### Prerequisites {#howto.native-image.developing-your-first-application.native-build-tools.prerequisites}

To build a native image using the Native Build Tools, you’ll need a GraalVM distribution on your machine.
You can either download it manually on the [Liberica Native Image Kit page](https://bell-sw.com/pages/downloads/native-image-kit/#/nik-22-17), or you can use a download manager like SDKMAN!.

#### Linux and macOS {#howto.native-image.developing-your-first-application.native-build-tools.prerequisites.linux-macos}

To install the native image compiler on macOS or Linux, we recommend using SDKMAN!.
Get SDKMAN! from <https://sdkman.io> and install the Liberica GraalVM distribution by using the following commands:

```shell
$ sdk install java 25.r25-nik
$ sdk use java 25.r25-nik
```

Verify that the correct version has been configured by checking the output of `java -version`:

```shell
$ java -version
openjdk version "25" 2025-09-16 LTS
OpenJDK Runtime Environment Liberica-NIK-25.0.0-1 (build 25+37-LTS)
OpenJDK 64-Bit Server VM Liberica-NIK-25.0.0-1 (build 25+37-LTS, mixed mode, sharing)
```

#### Windows {#howto.native-image.developing-your-first-application.native-build-tools.prerequisites.windows}

On Windows, follow [these instructions](https://medium.com/graalvm/using-graalvm-and-native-image-on-windows-10-9954dc071311) to install either [GraalVM](https://www.graalvm.org/downloads/) or [Liberica Native Image Kit](https://bell-sw.com/pages/downloads/native-image-kit/#/nik-22-17) in version 25, the Visual Studio Build Tools and the Windows SDK.
Due to the [Windows related command-line maximum length](https://docs.microsoft.com/en-US/troubleshoot/windows-client/shell-experience/command-line-string-limitation), make sure to use x64 Native Tools Command Prompt instead of the regular Windows command line to run Maven or Gradle plugins.

### Using Maven {#howto.native-image.developing-your-first-application.native-build-tools.maven}

As with the [buildpacks support](/spring/spring-boot/how-to/native-image/developing-your-first-application#howto.native-image.developing-your-first-application.buildpacks.maven), you need to make sure that you’re using `spring-boot-starter-parent` in order to inherit the `native` profile and that the `org.graalvm.buildtools:native-maven-plugin` plugin is used.

With the `native` profile active, you can invoke the `native:compile` goal to trigger `native-image` compilation:

```shell
$ mvn -Pnative native:compile
```

The native image executable can be found in the `target` directory.

### Using Gradle {#howto.native-image.developing-your-first-application.native-build-tools.gradle}

When the Native Build Tools Gradle plugin is applied to your project, the Spring Boot Gradle plugin will automatically trigger the Spring AOT engine.
Task dependencies are automatically configured, so you can just run the standard `nativeCompile` task to generate a native image:

```shell
$ gradle nativeCompile
```

The native image executable can be found in the `build/native/nativeCompile` directory.

### 运行示例 {#howto.native-image.developing-your-first-application.native-build-tools.running}

At this point, your application should work. You can now start the application by running it directly:

::: code-group
```shell [Maven]
$ target/myproject
```

```shell [Gradle]
$ build/native/nativeCompile/myproject
```
:::

You should see output similar to the following:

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

::: info NOTE
The startup time differs from machine to machine, but it should be much faster than a Spring Boot application running on a JVM.
:::

如果使用浏览器打开[localhost:8080](http://localhost:8080)，你应该可以看到如下输出：

```
Hello World!
```

点击`ctrl-c`温雅地关闭应用程序。
