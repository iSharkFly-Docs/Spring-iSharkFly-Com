# Cloud Native Buildpacks {#packaging.container-images.buildpacks}

可以使用 [Cloud Native Buildpacks](https://buildpacks.io) 直接从 Maven 或 Gradle 插件构建 Docker 镜像。
如果您曾经使用过 Cloud Foundry 或 Heroku 等应用程序平台，那么您可能已经使用过 buildpack。
Buildpacks 是平台的一部分，它获取您的应用程序并将其转换为平台可以实际运行的内容。
例如，Cloud Foundry 的 Java buildpack 会注意到您正在推送 `.jar` 文件，并自动添加相关的 JRE。

使用 Cloud Native Buildpacks，您可以创建与 Docker 兼容的镜像，可以在任何地方运行。
Spring Boot 直接为 Maven 和 Gradle 包含 buildpack 支持。
这意味着您只需键入一个命令即可快速将合理的镜像放入本地运行的 Docker 守护进程。

有关如何将 buildpacks 与 [Maven](https://docs.spring.io/spring-boot/4.1/maven-plugin/build-image.html#build-image) 和 [Gradle](https://docs.spring.io/spring-boot/4.1/gradle-plugin/packaging-oci-image.html) 一起使用，请参阅各个插件文档。

::: info 注意
[Paketo Spring Boot buildpack](https://github.com/paketo-buildpacks/spring-boot) 支持 `layers.idx` 文件，因此应用于它的任何[层自定义](/spring/spring-boot/reference/packaging/container-images/efficient-images#packaging.container-images.efficient-images.layering)都将反映在 buildpacks 创建的镜像中。
:::

::: info 注意
为了实现可重现的构建和容器镜像缓存，buildpacks 可以操作应用程序资源元数据（例如文件的"最后修改"信息）。
您应确保您的应用程序在运行时不依赖该元数据。
Spring Boot 在提供静态资源时可以使用该信息，但可以通过 `spring.web.resources.cache.use-last-modified` 禁用它。
:::
