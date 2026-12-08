# AOT 缓存 {#howto.aot-cache}

本节包含有关在 Spring Boot 应用程序中使用 AOT 缓存的信息。
有关 Spring Boot 对 AOT 缓存支持的概述，请参阅 [AOT 缓存](/spring/spring-boot/reference/packaging/aot-cache)。

## 使用 AOT 缓存和 Buildpacks 打包应用程序 {#howto.aot-cache.buildpacks}

Spring Boot 的 [Cloud Native Buildpacks 支持](/spring/spring-boot/reference/packaging/container-images/cloud-native-buildpacks)与 [Paketo Java buildpack](https://paketo.io/docs/reference/java-reference) 及其 [Spring Boot 支持](https://paketo.io/docs/reference/java-reference/#spring-boot-applications)可用于生成包含 AOT 缓存优化应用程序的 Docker 镜像。

要在生成的 Docker 镜像中启用 AOT 缓存，你必须使用 Java 25 或更高版本，并且在构建镜像时应将 buildpack 环境变量 `BP_JVM_AOTCACHE_ENABLED` 设置为 `true`，如 [Maven 插件](https://docs.spring.io/spring-boot/4.1/maven-plugin/build-image.html#build-image.examples.builder-configuration)和 [Gradle 插件](https://docs.spring.io/spring-boot/4.1/gradle-plugin/packaging-oci-image.html#build-image.examples.builder-configuration)文档中所述。
这将导致 buildpack 对应用程序进行训练运行，将 AOT 缓存保存在镜像中，并在启动应用程序时使用 AOT 缓存。

Paketo Buildpack for Spring Boot [文档](https://github.com/paketo-buildpacks/spring-boot?tab=readme-ov-file#configuration)包含有关可通过 builder 环境变量启用的其他配置选项的信息，例如 `TRAINING_RUN_JAVA_TOOL_OPTIONS`，它允许仅为 AOT 缓存训练运行覆盖默认的 `JAVA_TOOL_OPTIONS`。

## 使用 AOT 缓存和 Dockerfiles 打包应用程序 {#howto.aot-cache.dockerfiles}

如果你不想使用 Cloud Native Buildpacks，可以通过 `Dockerfile` 使用 AOT 缓存（或 CDS）。
有关更多信息，请参阅 [Dockerfiles 参考文档](/spring/spring-boot/reference/packaging/container-images/dockerfiles#packaging.container-images.dockerfiles.aot-cache)。

## 在训练运行期间防止远程服务交互 {#howto.aot-cache.training-run-configuration}

在执行训练运行时，可能需要自定义 Spring Boot 应用程序配置，以防止在 Spring 生命周期启动之前发生与远程服务的连接。
这通常发生在早期数据库交互中，可以通过相关配置来处理，该配置可以默认应用于你的应用程序（或专门用于训练运行）以防止此类交互，请参阅[相关文档](https://github.com/spring-projects/spring-lifecycle-smoke-tests/blob/main/README.adoc#training-run-configuration)。
