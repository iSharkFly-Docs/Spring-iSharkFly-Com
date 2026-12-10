# 启动可执行 Jar {#appendix.executable-jar.launching}

[`Launcher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/launch/Launcher.html) 类是一个特殊的引导类，用作可执行 jar 的主入口点。
它是 jar 文件中的实际 `Main-Class`，用于设置适当的 [`ClassLoader`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/ClassLoader.html) 并最终调用你的 `main()` 方法。

有三个 launcher 子类（[`JarLauncher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/launch/JarLauncher.html)、[`WarLauncher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/launch/WarLauncher.html) 和 [`PropertiesLauncher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/launch/PropertiesLauncher.html)）。
它们的目的是从嵌套 jar 文件或目录中的 war 文件加载资源（`.class` 文件等）（而不是显式在类路径上的资源）。
对于 [`JarLauncher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/launch/JarLauncher.html) 和 [`WarLauncher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/launch/WarLauncher.html)，嵌套路径是固定的。
[`JarLauncher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/launch/JarLauncher.html) 在 `BOOT-INF/lib/` 中查找，[`WarLauncher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/launch/WarLauncher.html) 在 `WEB-INF/lib/` 和 `WEB-INF/lib-provided/` 中查找。
如果需要，你可以在这些位置添加额外的 jar。

[`PropertiesLauncher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/launch/PropertiesLauncher.html) 默认在应用程序归档的 `BOOT-INF/lib/` 中查找。
你可以通过在 `loader.properties` 中设置名为 `LOADER_PATH` 或 `loader.path` 的环境变量（以逗号分隔的目录、归档或归档内目录列表）来添加其他位置。

## Launcher 清单 {#appendix.executable-jar.launching.manifest}

你需要在 `META-INF/MANIFEST.MF` 的 `Main-Class` 属性中指定适当的 [`Launcher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/launch/Launcher.html)。
你想要启动的实际类（即包含 `main` 方法的类）应该在 `Start-Class` 属性中指定。

以下示例展示了可执行 jar 文件的典型 `MANIFEST.MF`：

```manifest
Main-Class: org.springframework.boot.loader.launch.JarLauncher
Start-Class: com.mycompany.project.MyApplication
```

对于 war 文件，应该如下所示：

```manifest
Main-Class: org.springframework.boot.loader.launch.WarLauncher
Start-Class: com.mycompany.project.MyApplication
```

::: info 注意
你不需要在清单文件中指定 `Class-Path` 条目。
类路径是从嵌套 jar 推断出来的。
:::
