# AOT 缓存 {#packaging.aot-cache}

AOT 缓存是一个 [JVM 功能](https://openjdk.org/jeps/483)，可以帮助减少 Java 应用程序的启动时间和内存占用。

如果你还没有使用 Java 25 或更高版本，你应该阅读有关 CDS 的部分。
CDS 是 AOT 缓存的前身，但工作原理类似。

::: info 注意
Spring Boot 同时支持 CDS 和 AOT 缓存，但是我们建议尽可能使用 AOT 缓存。
:::

## AOT 缓存 {#packaging.aot-cache.aot-cache}

::: info 注意
Spring Boot 支持 Java 25 及更高版本的 AOT 缓存。
如果你使用的是较早版本的 Java，则必须改用 CDS。
:::

要使用 AOT 缓存功能，你应该首先以提取形式对应用程序执行训练运行：

```shell
$ java -Djarmode=tools -jar my-app.jar extract --destination application
$ cd application
$ java -XX:AOTCacheOutput=app.aot -Dspring.context.exit=onRefresh -jar my-app.jar
```

这会创建一个 `app.aot` 缓存文件，只要应用程序未更新且使用相同的 Java 版本，该文件就可以重复使用。

要使用缓存文件，你需要在启动应用程序时添加一个额外的参数：

```shell
$ java -XX:AOTCache=app.aot -jar my-app.jar
```

::: info 注意
你必须将缓存文件与应用程序的提取形式一起使用，否则它没有效果。
:::

如果你想了解如何使用 Buildpacks 利用 AOT 缓存，请查看 [AOT 缓存操作指南](/spring/spring-boot/how-to/aot-cache)。

## CDS {#packaging.aot-cache.cds}

::: info 注意
如果你使用的是 Java 25 或更高版本，请使用 AOT 缓存而不是 CDS。
:::

要使用 CDS，你应该首先以提取形式对应用程序执行训练运行：

```shell
$ java -Djarmode=tools -jar my-app.jar extract --destination application
$ cd application
$ java -XX:ArchiveClassesAtExit=application.jsa -Dspring.context.exit=onRefresh -jar my-app.jar
```

这会创建一个 `application.jsa` 归档文件，只要应用程序未更新，该文件就可以重复使用。

要使用归档文件，你需要在启动应用程序时添加一个额外的参数：

```shell
$ java -XX:SharedArchiveFile=application.jsa -jar my-app.jar
```

::: info 注意
你必须将缓存文件与应用程序的提取形式一起使用，否则它没有效果。
:::

::: info 注意
有关 CDS 的更多详情，请参阅 [JDK 的类数据共享文档](https://docs.oracle.com/en/java/javase/17/vm/class-data-sharing.html)。
:::
