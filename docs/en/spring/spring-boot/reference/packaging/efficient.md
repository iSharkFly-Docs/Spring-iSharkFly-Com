# 高效部署 {#packaging.efficient}

## 解压可执行 jar {#packaging.efficient.unpacking}

你可以使用可执行 jar 运行应用程序，但从嵌套 jar 加载类会有少量启动成本。
根据 jar 的大小，从展开的结构运行应用程序更快，推荐在生产环境中使用。
某些 PaaS 实现也可能选择在运行前提取归档文件。
例如，Cloud Foundry 就是这样运作的。

Spring Boot 支持使用不同的布局将应用程序提取到目录中。
默认布局是最高效的，它对 [AOT 缓存](/spring/spring-boot/reference/packaging/aot-cache#packaging.aot-cache.aot-cache)（和 [CDS](/spring/spring-boot/reference/packaging/aot-cache#packaging.aot-cache.cds)）友好。

在这种布局中，库被提取到 `lib/` 文件夹，应用程序 jar 包含应用程序类和一个引用 `lib/` 文件夹中库的清单。

要解压可执行 jar，请运行此命令：

```shell
$ java -Djarmode=tools -jar my-app.jar extract
```

然后在生产环境中，你可以运行提取的 jar：

```shell
$ java -jar my-app/my-app.jar
```

启动后，运行可执行 jar 和运行提取的 jar 在执行时间上应该没有任何差异。

::: tip 提示
运行 `java -Djarmode=tools -jar my-app.jar help extract` 查看所有可能的选项。
:::
