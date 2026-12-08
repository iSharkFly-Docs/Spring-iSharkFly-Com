# 系统要求 {#getting-started.system-requirements}

Spring Boot 4.1.3 至少需要 [Java 17](https://www.java.com)，并且兼容到 Java 27（含）的版本。
同时还需要 [Spring Framework 7.0.11](https://docs.spring.io/spring-framework/reference/7.0/) 或更高版本。

对第三方项目的支持可能有额外的或更高的要求。
请参阅相关支持的文档以获取更多详情。

明确的构建工具的支持，请参考下面的构建工具：

| Build Tool | Version |
| --- | --- |
| Maven | 3.6.3 or later |
| Gradle | Gradle 8.x (8.14 or later) and 9.x |

## Servlet容器 {#getting-started.system-requirements.servlet-containers}

Spring Boot 支持以下嵌入式 Servlet 容器：

| Name | Servlet Version |
| --- | --- |
| Tomcat 11.0.x | 6.1 |
| Jetty 12.1.x | 6.1 |

你也可以将 Spring Boot 应用程序部署到任何兼容 Servlet 6.1+ 的容器中。

## GraalVM 原生镜像 {#getting-started.system-requirements.graal}

Spring Boot 应用程序可以使用 GraalVM 25 或更高版本[转换为原生镜像](/spring/spring-boot/reference/packaging/native-image/introducing-graalvm-native-images)。

可以使用 [native build tools](https://github.com/graalvm/native-build-tools) Gradle/Maven 插件或 GraalVM 提供的 `native-image` 工具来创建镜像。
你也可以使用 [native-image Paketo buildpack](https://github.com/paketo-buildpacks/native-image) 来创建原生镜像。

支持以下版本：

| Name | Version |
| --- | --- |
| GraalVM Community | 25 |
| Native Build Tools | 1.1.18 |
