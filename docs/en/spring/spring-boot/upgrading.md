# 升级 Spring Boot {#upgrading}

关于如何从早期版本的 Spring Boot 升级的说明，请参阅项目 [wiki](https://github.com/spring-projects/spring-boot/wiki)。
按照[发布说明](https://github.com/spring-projects/spring-boot/wiki#release-notes)部分中的链接找到你要升级到的版本。

升级说明始终是发布说明中的第一项。
如果你落后了多个版本，请确保同时查看你跳过的版本的发布说明。

## 从 1.x 升级 {#upgrading.from-1x}

如果你正在从 Spring Boot `1.x` 版本升级，请查看项目 wiki 上的[迁移指南](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-2.0-Migration-Guide)，其中提供了升级到 Spring Boot 2.x 的详细说明。
还请查看[发布说明](https://github.com/spring-projects/spring-boot/wiki#release-notes)，了解每个版本的”新功能和亮点”列表。

## 从 2.x 升级 {#upgrading.from-2x}

如果你正在从 Spring Boot `2.x` 版本升级，请查看项目 wiki 上的[迁移指南](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide)，其中提供了详细的升级说明。
还请查看[发布说明](https://github.com/spring-projects/spring-boot/wiki#release-notes)，了解每个版本的”新功能和亮点”列表。

## 从 3.x 升级 {#upgrading.from-3x}

如果你正在从 Spring Boot `3.x` 版本升级，请查看项目 wiki 上的[迁移指南](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)，其中提供了详细的升级说明。
还请查看[发布说明](https://github.com/spring-projects/spring-boot/wiki#release-notes)，了解每个版本的”新功能和亮点”列表。

## 升级到新功能版本 {#upgrading.to-feature}

在升级到新功能版本时，某些属性可能已被重命名或删除。
Spring Boot 提供了一种方式来分析你的应用程序环境并在启动时打印诊断信息，同时也可以在运行时为你临时迁移属性。
要启用该功能，请将以下依赖添加到你的项目中：

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-properties-migrator</artifactId>
	<scope>runtime</scope>
</dependency>
```

::: warning 警告
较晚添加到环境中的属性，例如使用 [`@PropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/PropertySource.html) 时，将不会被考虑在内。
:::

::: info 注意
完成迁移后，请确保从项目依赖中删除此模块。
:::

## Spring Boot CLI安装 {#upgrading.cli}

想要升级一个已安装的CLI，你需要使用合适的包管理命令，例如`brew upgrade`；如果是手动安装CLI，按照[standard instructions](/spring/spring-boot/installing#getting-started.installing.cli.manual-installation)操作并记得更新你的PATH环境变量以移除任何老的引用。
