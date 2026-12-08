# Spring Boot安装 {#getting-started.installing}

Spring Boot can be used with “classic” Java development tools or installed as a command line tool.
Either way, you need [Java SDK v17](https://www.java.com) or higher.
Before you begin, you should check your current Java installation by using the following command:

```shell
$ java -version
```

If you are new to Java development or if you want to experiment with Spring Boot, you might want to try the [Spring Boot CLI](/spring/spring-boot/installing#getting-started.installing.cli) (Command Line Interface) first.
Otherwise, read on for “classic” installation instructions.

## 为Java开发者准备的安装指南 {#getting-started.installing.java}

You can use Spring Boot in the same way as any standard Java library.
To do so, include the appropriate `0` files on your classpath.
Spring Boot does not require any special tools integration, so you can use any IDE or text editor.
Also, there is nothing special about a Spring Boot application, so you can run and debug a Spring Boot application as you would any other Java program.

尽管可以拷贝Spring Boot jars，但我们还是建议你使用支持依赖管理的构建工具，比如Maven或Gradle。

### Maven安装 {#getting-started.installing.java.maven}

Spring Boot is compatible with Apache Maven 3.6.3 or later.
If you do not already have Maven installed, you can follow the instructions at <https://maven.apache.org>.

::: tip TIP
On many operating systems, Maven can be installed with a package manager.
If you use OSX Homebrew, try `brew install maven`.
Ubuntu users can run `sudo apt-get install maven`.
Windows users with [Chocolatey](https://chocolatey.org/) can run `choco install maven` from an elevated (administrator) prompt.
:::

Spring Boot dependencies use the `org.springframework.boot` group id.
Typically, your Maven POM file inherits from the `spring-boot-starter-parent` project and declares dependencies to one or more [starters](/spring/spring-boot/reference/using/build-systems#using.build-systems.starters).
Spring Boot also provides an optional [Maven plugin](https://docs.spring.io/spring-boot/4.1/maven-plugin/index.html) to create executable jars.

More details on getting started with Spring Boot and Maven can be found in the [maven-plugin:getting-started.adoc](https://docs.spring.io/spring-boot/4.1/maven-plugin/getting-started.html) section of the Maven plugin’s reference guide.

### Gradle安装 {#getting-started.installing.java.gradle}

Spring Boot is compatible with Gradle 8.x (8.14 or later) or 9.x.
If you do not already have Gradle installed, you can follow the instructions at <https://gradle.org>.

Spring Boot的依赖可通过groupId `org.springframework.boot`来声明。通常，你的项目将声明一个或多个[“Starter POMs”](/spring/spring-boot/reference/using/build-systems#using.build-systems.starters)依赖。Spring Boot提供了一个很有用的[Gradle插件](https://docs.spring.io/spring-boot/4.1/gradle-plugin/index.html)，可以用来简化依赖声明，创建可执行jars。

::: info Gradle Wrapper
The Gradle Wrapper provides a nice way of “obtaining” Gradle when you need to build a project.
It is a small script and library that you commit alongside your code to bootstrap the build process.
See <https://docs.gradle.org/current/userguide/gradle_wrapper.html> for details.
:::

More details on getting started with Spring Boot and Gradle can be found in the [gradle-plugin:getting-started.adoc](https://docs.spring.io/spring-boot/4.1/gradle-plugin/getting-started.html) section of the Gradle plugin’s reference guide.

## Spring Boot CLI安装 {#getting-started.installing.cli}

The Spring Boot CLI (Command Line Interface) is a command line tool that you can use to quickly prototype with Spring.

You do not need to use the CLI to work with Spring Boot, but it is a quick way to get a Spring application off the ground without an IDE.

### 手动安装 {#getting-started.installing.cli.manual-installation}

You can download the Spring CLI distribution from one of the following locations:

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

If you develop features for the CLI and want access to the version you built, use the following commands:

```shell
$ sdk install springboot dev /path/to/spring-boot/spring-boot-cli/target/spring-boot-cli-4.1.3-bin/spring-4.1.3/
$ sdk default springboot dev
$ spring --version
Spring CLI v4.1.3
```

这将会安装一个名叫dev的本地spring实例，它指向你的目标构建位置，所以每次你重新构建Spring Boot，spring都会更新为最新的。

You can see it by running the following command:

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

If you are on a Mac and use [Homebrew](https://brew.sh/), you can install the Spring Boot CLI by using the following commands:

```shell
$ brew tap spring-io/tap
$ brew install spring-boot
```

Homebrew将把spring安装到`/usr/local/bin`下。

::: info NOTE
如果该方案不可用，可能是因为你的brew版本太老了。你只需执行`brew update`并重试即可。
:::

### 使用MacPorts进行安装 {#getting-started.installing.cli.macports}

If you are on a Mac and use [MacPorts](https://www.macports.org/), you can install the Spring Boot CLI by using the following command:

```shell
$ sudo port install spring-boot-cli
```

### 命令行实现 {#getting-started.installing.cli.completion}

The Spring Boot CLI includes scripts that provide command completion for the [BASH](https://en.wikipedia.org/wiki/Bash_%28Unix_shell%29) and [zsh](https://en.wikipedia.org/wiki/Z_shell) shells.
You can `source` the script named `spring` (`_spring` for zsh) or put it in your personal or system-wide bash completion initialization.
On a Debian system, the system-wide scripts are in `<installation location>/shell-completion/<bash|zsh>` and all scripts in that directory are executed when a new shell starts.
For example, to run the script manually if you have installed by using SDKMAN!, use the following commands:

```shell
$ . ~/.sdkman/candidates/springboot/current/shell-completion/bash/spring
$ spring <HIT TAB HERE>
  encodepassword  help  init  shell  version
```

::: info NOTE
如果你使用Homebrew或MacPorts安装Spring Boot CLI，命令行实现脚本会自动注册到你的shell。
:::

### Windows Scoop Installation {#getting-started.installing.cli.scoop}

If you are on a Windows and use [Scoop](https://scoop.sh/), you can install the Spring Boot CLI by using the following commands:

```shell
$ scoop bucket add extras
$ scoop install springboot
```

Scoop installs `spring` to `~/scoop/apps/springboot/current/bin`.

::: info NOTE
If you do not see the app manifest, your installation of scoop might be out-of-date.
In that case, run `scoop update` and try again.
:::
