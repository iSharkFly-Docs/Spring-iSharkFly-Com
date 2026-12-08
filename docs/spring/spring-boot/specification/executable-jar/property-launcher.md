# PropertiesLauncher 特性 {#appendix.executable-jar.property-launcher}

[`PropertiesLauncher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/launch/PropertiesLauncher.html) 有一些可以通过外部属性（系统属性、环境变量、清单条目或 `loader.properties`）启用的特殊功能。
下表描述了这些属性：

| 键 | 用途 |
| --- | --- |
| `loader.path` | 以逗号分隔的类路径，例如 `lib,$\{HOME}/app/lib`。较早的条目优先，就像 `javac` 命令行上的常规 `-classpath` 一样。 |
| `loader.home` | 用于解析 `loader.path` 中的相对路径。例如，给定 `loader.path=lib`，则 `${loader.home}/lib` 是一个类路径位置（以及该目录中的所有 jar 文件）。此属性还用于定位 `loader.properties` 文件，例如 `file:///opt/app`。默认为 `${user.dir}`。 |
| `loader.args` | main 方法的默认参数（以空格分隔）。 |
| `loader.main` | 要启动的主类名称（例如，`com.app.Application`）。 |
| `loader.config.name` | 属性文件的名称（例如，`launcher`）。默认为 `loader`。 |
| `loader.config.location` | 属性文件的路径（例如，`classpath:loader.properties`）。默认为 `loader.properties`。 |
| `loader.system` | 布尔标志，指示是否应将所有属性添加到系统属性中。默认为 `false`。 |

当指定为环境变量或清单条目时，应使用以下名称：

| 键 | 清单条目 | 环境变量 |
| --- | --- | --- |
| `loader.path` | `Loader-Path` | `LOADER_PATH` |
| `loader.home` | `Loader-Home` | `LOADER_HOME` |
| `loader.args` | `Loader-Args` | `LOADER_ARGS` |
| `loader.main` | `Start-Class` | `LOADER_MAIN` |
| `loader.config.location` | `Loader-Config-Location` | `LOADER_CONFIG_LOCATION` |
| `loader.system` | `Loader-System` | `LOADER_SYSTEM` |

::: tip 提示
构建插件在构建 uber jar 时会自动将 `Main-Class` 属性移动到 `Start-Class`。
如果你使用该功能，请使用 `Main-Class` 属性指定要启动的类名称，并省略 `Start-Class`。
:::

以下规则适用于使用 [`PropertiesLauncher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/launch/PropertiesLauncher.html)：

- `loader.properties` 首先在 `loader.home` 中搜索，然后在类路径根目录中搜索，最后在 `classpath:/BOOT-INF/classes` 中搜索。使用第一个存在该名称文件的位置。
- `loader.home` 仅在未指定 `loader.config.location` 时才是额外属性文件（覆盖默认值）的目录位置。
- `loader.path` 可以包含目录（递归扫描 jar 和 zip 文件）、归档路径、在归档内扫描 jar 文件的目录（例如，`dependencies.jar!/lib`）或通配符模式（用于默认 JVM 行为）。归档路径可以相对于 `loader.home` 或使用 `jar:file:` 前缀的文件系统中的任何位置。
- `loader.path`（如果为空）默认为 `BOOT-INF/lib`（表示本地目录或从归档运行时的嵌套目录）。因此，当未提供额外配置时，[`PropertiesLauncher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/launch/PropertiesLauncher.html) 的行为与 [`JarLauncher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/launch/JarLauncher.html) 相同。
- `loader.path` 不能用于配置 `loader.properties` 的位置（启动 [`PropertiesLauncher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/launch/PropertiesLauncher.html) 时用于搜索后者的类路径是 JVM 类路径）。
- 在使用之前，会对所有值从系统和环境变量以及属性文件本身进行占位符替换。
- 属性的搜索顺序（在多个位置查找有意义的情况下）是环境变量、系统属性、`loader.properties`、解压归档清单和归档清单。
