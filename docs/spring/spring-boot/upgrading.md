# Upgrading Spring Boot {#upgrading}

Instructions for how to upgrade from earlier versions of Spring Boot are provided on the project [wiki](https://github.com/spring-projects/spring-boot/wiki).
Follow the links in the [release notes](https://github.com/spring-projects/spring-boot/wiki#release-notes) section to find the version that you want to upgrade to.

Upgrading instructions are always the first item in the release notes.
If you are more than one release behind, please make sure that you also review the release notes of the versions that you jumped.

## Upgrading From 1.x {#upgrading.from-1x}

If you are upgrading from the `1.x` release of Spring Boot, check the [migration guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-2.0-Migration-Guide) on the project wiki that provides detailed upgrade instructions to upgrade to Spring Boot 2.x.
Check also the [release notes](https://github.com/spring-projects/spring-boot/wiki#release-notes) for a list of “new and noteworthy” features for each release.

## Upgrading From 2.x {#upgrading.from-2x}

If you are upgrading from the `2.x` release of Spring Boot, check the [migration guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-3.0-Migration-Guide) on the project wiki that provides detailed upgrade instructions.
Check also the [release notes](https://github.com/spring-projects/spring-boot/wiki#release-notes) for a list of “new and noteworthy” features for each release.

## Upgrading From 3.x {#upgrading.from-3x}

If you are upgrading from the `3.x` release of Spring Boot, check the [migration guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide) on the project wiki that provides detailed upgrade instructions.
Check also the [release notes](https://github.com/spring-projects/spring-boot/wiki#release-notes) for a list of “new and noteworthy” features for each release.

## Upgrading to a New Feature Release {#upgrading.to-feature}

When upgrading to a new feature release, some properties may have been renamed or removed.
Spring Boot provides a way to analyze your application’s environment and print diagnostics at startup, but also temporarily migrate properties at runtime for you.
To enable that feature, add the following dependency to your project:

```xml
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-properties-migrator</artifactId>
	<scope>runtime</scope>
</dependency>
```

::: warning WARNING
Properties that are added late to the environment, such as when using [`@PropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/PropertySource.html), will not be taken into account.
:::

::: info NOTE
Once you finish the migration, please make sure to remove this module from your project’s dependencies.
:::

## Spring Boot CLI安装 {#upgrading.cli}

想要升级一个已安装的CLI，你需要使用合适的包管理命令，例如`brew upgrade`；如果是手动安装CLI，按照[standard instructions](/spring/spring-boot/installing#getting-started.installing.cli.manual-installation)操作并记得更新你的PATH环境变量以移除任何老的引用。
