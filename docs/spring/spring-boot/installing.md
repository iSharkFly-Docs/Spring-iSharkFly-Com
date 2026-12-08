# Spring Boot安装 {#getting-started.installing}

Spring Boot 可以与”经典”的 Java 开发工具一起使用，也可以作为命令行工具安装。
无论哪种方式，你都需要 [Java SDK v17](https://www.java.com) 或更高版本。
在开始之前，你应该使用以下命令检查当前的 Java 安装：

```shell
$ java -version
```

如果你是 Java 开发新手，或者想尝试 Spring Boot，你可能想先试试 [Spring Boot CLI](/spring/spring-boot/installing#getting-started.installing.cli)（命令行界面）。
否则，请继续阅读”经典”安装说明。

## 为Java开发者准备的安装指南 {#getting-started.installing.java}

你可以像使用任何标准 Java 库一样使用 Spring Boot。
只需在类路径中包含相应的 jar 文件即可。
Spring Boot 不需要任何特殊的工具集成，因此你可以使用任何 IDE 或文本编辑器。
此外，Spring Boot 应用程序没有什么特别之处，你可以像运行和调试任何其他 Java 程序一样运行和调试 Spring Boot 应用程序。

尽管可以拷贝 Spring Boot jar 文件，但我们还是建议你使用支持依赖管理的构建工具，比如 Maven 或 Gradle。

### Maven安装 {#getting-started.installing.java.maven}

Spring Boot 兼容 Apache Maven 3.6.3 或更高版本。
如果你还没有安装 Maven，可以按照 <https://maven.apache.org> 上的说明进行安装。

::: tip 提示
在许多操作系统上，可以使用包管理器安装 Maven。
如果你使用 OSX Homebrew，试试 `brew install maven`。
Ubuntu 用户可以运行 `sudo apt-get install maven`。
使用 [Chocolatey](https://chocolatey.org/) 的 Windows 用户可以在提升的（管理员）提示符下运行 `choco install maven`。
:::

Spring Boot 依赖使用 `org.springframework.boot` 作为 group id。
通常，你的 Maven POM 文件继承自 `spring-boot-starter-parent` 项目，并声明一个或多个 [starters](/spring/spring-boot/reference/using/build-systems#using.build-systems.starters) 依赖。
Spring Boot 还提供了一个可选的 [Maven 插件](https://docs.spring.io/spring-boot/4.1/maven-plugin/index.html) 来创建可执行 jar。

有关使用 Spring Boot 和 Maven 入门的更多详情，可以在 Maven 插件参考指南的 [maven-plugin:getting-started.adoc](https://docs.spring.io/spring-boot/4.1/maven-plugin/getting-started.html) 章节中找到。

### Gradle安装 {#getting-started.installing.java.gradle}

Spring Boot 兼容 Gradle 8.x（8.14 或更高版本）或 9.x。
如果你还没有安装 Gradle，可以按照 <https://gradle.org> 上的说明进行安装。

Spring Boot的依赖可通过groupId `org.springframework.boot`来声明。通常，你的项目将声明一个或多个[“Starter POMs”](/spring/spring-boot/reference/using/build-systems#using.build-systems.starters)依赖。Spring Boot提供了一个很有用的[Gradle插件](https://docs.spring.io/spring-boot/4.1/gradle-plugin/index.html)，可以用来简化依赖声明，创建可执行jars。

::: info Gradle Wrapper
Gradle Wrapper 提供了一种很好的方式来在需要构建项目时”获取” Gradle。
它是一个小脚本和库，你可以将它与代码一起提交来引导构建过程。
详情请参阅 <https://docs.gradle.org/current/userguide/gradle_wrapper.html>。
:::

有关使用 Spring Boot 和 Gradle 入门的更多详情，可以在 Gradle 插件参考指南的 [gradle-plugin:getting-started.adoc](https://docs.spring.io/spring-boot/4.1/gradle-plugin/getting-started.html) 章节中找到。

## Spring Boot CLI安装 {#getting-started.installing.cli}

Spring Boot CLI（命令行界面）是一个命令行工具，你可以用它来快速使用 Spring 进行原型开发。

你不需要使用 CLI 来使用 Spring Boot，但它是一种在没有 IDE 的情况下快速启动 Spring 应用程序的方式。

### 手动安装 {#getting-started.installing.cli.manual-installation}

你可以从以下位置之一下载 Spring CLI 发行版：

- [spring-boot-cli-4.1.3-bin.zip](https://repo.maven.apache.org/maven2/org/springframework/boot/spring-boot-cli/4.1.3/spring-boot-cli-4.1.3-bin.zip)
- [spring-boot-cli-4.1.3-bin.tar.gz](https://repo.maven.apache.org/maven2/org/springframework/boot/spring-boot-cli/4.1.3/spring-boot-cli-4.1.3-bin.tar.gz)

Once downloaded, follow the [INSTALL.txt](https://raw.githubusercontent.com/spring-projects/spring-boot/v4.1.3/cli/spring-boot-cli/src/main/content/INSTALL.txt) instructions from the unpacked archive.
In summary, there is a `spring` script (`spring.bat` for Windows) in a `bin/` directory in the `.zip` file.
Alternatively, you can use `java -jar` with the `.jar` file (the script helps you to be sure that the classpath is set correctly).

### 使用SDKMAN进行安装 {#getting-started.installing.cli.sdkman}

SDKMAN（软件开发包管理器）可以对各种各样的二进制SDK包进行版本管理，包括Groovy和Spring Boot CLI。可以从[sdkman.io](http://sdkman.io/)下载SDKMAN，并使用以下命令安装Spring Boot：

```shell
$ sdk install springboot
$ spring --version
Spring CLI v4.1.3
```

如果你正在为 CLI 开发功能并想访问你构建的版本，请使用以下命令：

```shell
$ sdk install springboot dev /path/to/spring-boot/spring-boot-cli/target/spring-boot-cli-4.1.3-bin/spring-4.1.3/
$ sdk default springboot dev
$ spring --version
Spring CLI v4.1.3
```

这将会安装一个名叫dev的本地spring实例，它指向你的目标构建位置，所以每次你重新构建Spring Boot，spring都会更新为最新的。

你可以通过运行以下命令来查看它：

```shell
$ sdk ls springboot

================================================================================
Available Springboot Versions
================================================================================
> + dev
* 4.1.3

================================================================================
+ - local version
* - installed
> - currently in use
================================================================================
```

### 使用OSX Homebrew进行安装 {#getting-started.installing.cli.homebrew}

如果你使用 Mac 并且使用 [Homebrew](https://brew.sh/)，可以使用以下命令安装 Spring Boot CLI：

```shell
$ brew tap spring-io/tap
$ brew install spring-boot
```

Homebrew将把spring安装到`/usr/local/bin`下。

::: info NOTE
如果该方案不可用，可能是因为你的brew版本太老了。你只需执行`brew update`并重试即可。
:::

### 使用MacPorts进行安装 {#getting-started.installing.cli.macports}

如果你使用 Mac 并且使用 [MacPorts](https://www.macports.org/)，可以使用以下命令安装 Spring Boot CLI：

```shell
$ sudo port install spring-boot-cli
```

### 命令行实现 {#getting-started.installing.cli.completion}

Spring Boot CLI 包含为 [BASH](https://en.wikipedia.org/wiki/Bash_%28Unix_shell%29) 和 [zsh](https://en.wikipedia.org/wiki/Z_shell) shell 提供命令补全的脚本。
你可以 `source` 名为 `spring` 的脚本（zsh 使用 `_spring`），或者将其放入个人或系统级的 bash 补全初始化中。
在 Debian 系统上，系统级脚本位于 `<installation location>/shell-completion/<bash|zsh>`，该目录中的所有脚本在新 shell 启动时执行。
例如，如果你使用 SDKMAN! 安装，可以使用以下命令手动运行脚本：

```shell
$ . ~/.sdkman/candidates/springboot/current/shell-completion/bash/spring
$ spring <HIT TAB HERE>
  encodepassword  help  init  shell  version
```

::: info NOTE
如果你使用Homebrew或MacPorts安装Spring Boot CLI，命令行实现脚本会自动注册到你的shell。
:::

### 使用 Windows Scoop 安装 {#getting-started.installing.cli.scoop}

如果你使用 Windows 并且使用 [Scoop](https://scoop.sh/)，可以使用以下命令安装 Spring Boot CLI：

```shell
$ scoop bucket add extras
$ scoop install springboot
```

Scoop 将 `spring` 安装到 `~/scoop/apps/springboot/current/bin`。

::: info 注意
如果你看不到应用程序清单，你的 scoop 安装可能已过期。
在这种情况下，运行 `scoop update` 并重试。
:::
