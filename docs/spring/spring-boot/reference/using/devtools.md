# 开发者工具 {#using.devtools}

Spring Boot 包含一组额外的工具，可以使应用程序开发体验更加愉快。
`spring-boot-devtools` 模块可以包含在任何项目中，以提供额外的开发时功能。
要包含 devtools 支持，请将模块依赖项添加到构建中，如下面的 Maven 和 Gradle 列表所示：

**Maven**

```xml
<dependencies>
	<dependency>
		<groupId>org.springframework.boot</groupId>
		<artifactId>spring-boot-devtools</artifactId>
		<optional>true</optional>
	</dependency>
</dependencies>
```

**Gradle**

```gradle
dependencies {
	developmentOnly("org.springframework.boot:spring-boot-devtools")
}
```

::: danger 警告
Devtools 可能会导致类加载问题，特别是在多模块项目中。
[诊断类加载问题](/spring/spring-boot/reference/using/devtools#using.devtools.diagnosing-classloading-issues)解释了如何诊断和解决这些问题。
:::

::: info 注意
当运行完全打包的应用程序时，开发者工具会自动禁用。
如果您的应用程序是从 `java -jar` 启动的，或者是从特殊的类加载器启动的，那么它被视为”生产应用程序”。
您可以使用 `spring.devtools.restart.enabled` 系统属性来控制此行为。
要启用 devtools，无论使用哪个类加载器来启动您的应用程序，请设置 `-Dspring.devtools.restart.enabled=true` 系统属性。
这在生产环境中不应该这样做，因为运行 devtools 存在安全风险。
要禁用 devtools，请排除依赖项或设置 `-Dspring.devtools.restart.enabled=false` 系统属性。
:::

::: tip 提示
在 Maven 中将依赖项标记为 optional，或在 Gradle 中使用 `developmentOnly` 配置（如上所示），可以防止 devtools 被传递应用到使用您项目的其他模块。
:::

::: tip 提示
默认情况下，重新打包的归档文件不包含 devtools。
如果您想使用[某些远程 devtools 功能](/spring/spring-boot/reference/using/devtools#using.devtools.remote-applications)，您需要包含它。
使用 Maven 插件时，通过将 `includeOptional` 属性设置为 `true` 来选择包含可选依赖项。
您还需要将 `excludeDevtools` 属性设置为 `false`。
使用 Gradle 插件时，[配置任务的 classpath 以包含 `developmentOnly` 配置](https://docs.spring.io/spring-boot/4.1/gradle-plugin/packaging.html#packaging-executable.configuring.including-development-only-dependencies)。
:::

## 诊断类加载问题 {#using.devtools.diagnosing-classloading-issues}

如[重启与重新加载](/spring/spring-boot/reference/using/devtools#using.devtools.restart.restart-vs-reload)部分所述，重启功能是通过使用两个类加载器实现的。
对于大多数应用程序，这种方法工作良好。
但是，它有时会导致类加载问题，特别是在多模块项目中。

要诊断类加载问题是否确实是由 devtools 及其两个类加载器引起的，[尝试禁用重启](/spring/spring-boot/reference/using/devtools#using.devtools.restart.disable)。
如果这解决了您的问题，请[自定义重启类加载器](/spring/spring-boot/reference/using/devtools#using.devtools.restart.customizing-the-classload)以包含您的整个项目。

## 默认属性 {#using.devtools.property-defaults}

Spring Boot 支持的几个库使用缓存来提高性能。
例如，[模板引擎](/spring/spring-boot/reference/web/servlet#web.servlet.spring-mvc.template-engines)缓存编译后的模板以避免重复解析模板文件。
此外，Spring MVC 在提供静态资源时可以向响应添加 HTTP 缓存头。

虽然缓存在生产中非常有益，但在开发过程中可能适得其反，会阻止您看到刚刚在应用程序中所做的更改。
因此，spring-boot-devtools 默认禁用缓存选项。

缓存选项通常通过 `application.properties` 文件中的设置来配置。
例如，Thymeleaf 提供了 `spring.thymeleaf.cache` 属性。

同样适用于设置为 100% 的追踪概率，因为默认值可能不会记录用于测试的所有追踪。

`spring-boot-devtools` 模块会自动应用合理的开发时配置，而无需手动设置这些属性。

下表列出了所有应用的属性：

::: info 注意
本页的其余部分是在 Spring Boot 构建其文档时生成的，不是源代码仓库的一部分。请参阅[已发布的页面](https://docs.spring.io/spring-boot/4.1/reference/using/devtools.html)获取完整内容。
:::

::: info 注意
如果您不想应用属性默认值，可以在 `application.properties` 中将 `spring.devtools.add-properties` 设置为 `false`。
:::

因为在开发 Spring MVC 和 Spring WebFlux 应用程序时您需要更多关于 Web 请求的信息，开发者工具建议您为 `web` 日志组启用 `DEBUG` 日志。
这将为您提供有关传入请求、正在处理它的处理器、响应结果和其他详细信息。
如果您希望记录所有请求详细信息（包括可能敏感的信息），可以打开 `spring.mvc.log-request-details` 或 `spring.http.codecs.log-request-details` 配置属性。

## 自动重启 {#using.devtools.restart}

如果应用使用`spring-boot-devtools`，则只要classpath下的文件有变动，它就会自动重启。这在使用IDE时非常有用，因为可以很快得到代码改变的反馈。默认情况下，classpath下任何指向文件夹的实体都会被监控，注意一些资源的修改比如静态assets，视图模板不需要重启应用。

::: info Triggering a restart
As DevTools monitors classpath resources, the only way to trigger a restart is to update the classpath.
Whether you’re using an IDE or one of the build plugins, the modified files have to be recompiled to trigger a restart.
The way in which you cause the classpath to be updated depends on the tool that you are using:

- In Eclipse, saving a modified file causes the classpath to be updated and triggers a restart.
- In IntelliJ IDEA, building the project (`Build -> Build Project`）具有相同的效果。
- 如果使用构建插件，为 Maven 运行 `mvn compile` 或为 Gradle 运行 `gradle build` 将触发重启。
:::

::: info 注意
如果您使用构建插件通过 Maven 或 Gradle 重启，必须将 `forking` 设置为 `enabled`。
如果您禁用 forking，devtools 使用的隔离应用程序类加载器将不会被创建，重启将无法正常运行。
:::

::: tip 提示
如果您使用 JRebel，自动重启将被禁用，转而使用动态类重新加载。
其他 devtools 功能（例如属性覆盖）仍然可以使用。
:::

::: info NOTE
DevTools依赖应用上下文的shutdown钩子来关闭处于重启过程的应用，如果禁用shutdown钩子（`SpringApplication.setRegisterShutdownHook(false)`），它将不能正常工作。
:::

::: info 注意
DevTools 需要自定义 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 使用的 [`ResourceLoader`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/io/ResourceLoader.html)。
如果您的应用程序已经提供了一个，它将被包装。
不支持在 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 上直接覆盖 `getResource` 方法。
:::

::: danger 警告
使用 AspectJ 织入时不支持自动重启。
:::

<a id="using.devtools.restart.restart-vs-reload"></a>

::: info Restart vs Reload
**Restart vs Reload** Spring Boot提供的重启技术是通过使用两个类加载器实现的。没有变化的类（比如那些第三方jars）会加载进一个基础（basic）classloader，正在开发的类会加载进一个重启（restart）classloader。当应用重启时，restart类加载器会被丢弃，并创建一个新的。这种方式意味着应用重启通常比冷启动（cold starts）快很多，因为基础类加载器已经可用，并且populated（意思是基础类加载器加载的类比较多？）。

如果您发现重启对于您的应用程序不够快，或者遇到类加载问题，您可以考虑使用 ZeroTurnaround 的 [JRebel](https://jrebel.com/software/jrebel/) 等重新加载技术。
这些技术通过在类加载时重写类来使它们更适合重新加载。
:::

### 记录条件评估变化 {#using.devtools.restart.logging-condition-delta}

默认情况下，每次应用程序重启时，都会记录显示条件评估增量的报告。
该报告显示了当您进行更改（例如添加或删除 beans 以及设置配置属性）时应用程序自动配置的变化。

要禁用报告的记录，请设置以下属性：

::: code-group
```properties [Properties]
spring.devtools.restart.log-condition-evaluation-delta=false
```

```yaml [YAML]
spring:
  devtools:
    restart:
      log-condition-evaluation-delta: false
```
:::

### 排除资源 {#using.devtools.restart.excluding-resources}

某些资源的变化没必要触发重启，比如Thymeleaf模板可以随时编辑。默认情况下，位于`/META-INF/maven`，`/META-INF/resources`，`/resources`，`/static`，`/public`或`/templates`下的资源变更不会触发重启，但会触发实时加载（live reload）。你可以使用`spring.devtools.restart.exclude`属性自定义这些排除规则，比如，为了只排除`/static`和`/public`，你可以这样设置：

::: code-group
```properties [Properties]
spring.devtools.restart.exclude=static/**,public/**
```

```yaml [YAML]
spring:
  devtools:
    restart:
      exclude: "static/**,public/**"
```
:::

::: tip TIP
如果你想保留默认属性，并添加其他的排除规则，可以使用`spring.devtools.restart.additional-exclude`属性作为代替。
:::

### 查看其他路径 {#using.devtools.restart.watching-additional-paths}

如果想让应用在改变没有位于classpath下的文件时也会重启或重新加载，你可以使用`spring.devtools.restart.additional-paths`属性来配置监控变化的额外路径。你可以使用上面描述过的`spring.devtools.restart.exclude`属性去控制额外路径下的变化是否触发一个完整重启或只是一个实时重新加载。

### 禁用重启 {#using.devtools.restart.disable}

如果不想使用重启特性，你可以通过`spring.devtools.restart.enabled`属性来禁用它，通常情况下可以在`application.properties`文件中设置（依旧会初始化重启类加载器，但它不会监控文件变化）。

如果您需要*完全*禁用重启支持（例如，因为它与特定库不兼容），您需要在调用 `SpringApplication.run(...)` 之前将 `spring.devtools.restart.enabled` [`System`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/System.html) 属性设置为 `false`，如下例所示：

::: code-group
```java [Java]
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class MyApplication {

	public static void main(String[] args) {
		System.setProperty("spring.devtools.restart.enabled", "false");
		SpringApplication.run(MyApplication.class, args);
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class MyApplication

fun main(args: Array<String>) {
	System.setProperty("spring.devtools.restart.enabled", "false")
	runApplication<MyApplication>(*args)
}
```
:::

### 使用触发器文件 {#using.devtools.restart.triggerfile}

如果您使用的 IDE 会持续编译更改的文件，您可能更喜欢只在特定时间触发重启。
为此，您可以使用”触发器文件”，这是一个特殊的文件，当您想要实际触发重启检查时必须修改它。

::: info 注意
对文件的任何更新都会触发检查，但只有当 Devtools 检测到有事情要做时，重启才会实际发生。
:::

要使用触发器文件，请将 `spring.devtools.restart.trigger-file` 属性设置为触发器文件的名称（不包括任何路径）。
触发器文件必须出现在您的 classpath 中的某个位置。

例如，如果您有一个具有以下结构的项目：

```
src
+- main
   +- resources
      +- .reloadtrigger
```

那么您的 `trigger-file` 属性将是：

::: code-group
```properties [Properties]
spring.devtools.restart.trigger-file=.reloadtrigger
```

```yaml [YAML]
spring:
  devtools:
    restart:
      trigger-file: ".reloadtrigger"
```
:::

现在只有当 `src/main/resources/.reloadtrigger` 被更新时才会重启。

::: tip TIP
你可能想将`spring.devtools.restart.trigger-file`属性设置为[全局设置](/spring/spring-boot/reference/using/devtools#using.devtools.globalsettings)，这样所有的工程表现都会相同。
:::

一些 IDE 具有可以让您无需手动更新触发器文件的功能。
[Spring Tools for Eclipse](https://spring.io/tools) 和 [IntelliJ IDEA（旗舰版）](https://www.jetbrains.com/idea/) 都有这样的支持。
使用 Spring Tools，您可以使用控制台视图中的”reload”按钮（只要您的 `trigger-file` 命名为 `.reloadtrigger`）。
对于 IntelliJ IDEA，您可以按照[其文档中的说明](https://www.jetbrains.com/help/idea/spring-boot.html#application-update-policies)进行操作。

### 自定义restart类加载器 {#using.devtools.restart.customizing-the-classload}

如前面[重启与重新加载](/spring/spring-boot/reference/using/devtools#using.devtools.restart.restart-vs-reload)部分所述，重启功能是通过使用两个类加载器实现的。
如果这导致问题，您可以使用 `spring.devtools.restart.enabled` 系统属性来诊断问题，如果应用程序在关闭重启时正常工作，您可能需要自定义哪个类加载器加载什么内容。

默认情况下，IDE 中任何打开的项目都使用”restart”类加载器加载，任何常规 `.jar` 文件都使用”base”类加载器加载。
如果您使用 `mvn spring-boot:run` 或 `gradle bootRun` 也是如此：包含您的 [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) 的项目使用”restart”类加载器加载，其他所有内容使用”base”类加载器加载。
启动应用程序时，classpath 会打印在控制台上，这可以帮助识别任何有问题的条目。
反射使用的类，尤其是注解，可能在启动时加载到父（固定）类加载器中，早于使用它们的应用程序类，这可能导致 Spring 在应用程序中无法检测到它们。

您可以通过创建 `META-INF/spring-devtools.properties` 文件来指示 Spring Boot 使用不同的类加载器加载项目的部分内容。
`spring-devtools.properties` 文件可以包含以 `restart.exclude` 和 `restart.include` 为前缀的属性。
`include` 元素是应该提升到”restart”类加载器的项目，`exclude` 元素是应该推到”base”类加载器的项目。
属性的值是一个正则表达式模式，应用于启动时传递给 JVM 的 classpath。
以下是一个示例，其中一些本地类文件被排除，一些额外的库被包含在 restart 类加载器中：

```properties
restart.exclude.companycommonlibs="/mycorp-common-[\\w\\d-\\.]/(build|bin|out|target)/"
restart.include.projectcommon="/mycorp-myproj-[\\w\\d-\\.]+\\.jar"
```

::: info 注意
所有属性键必须是唯一的。
只要属性以 `restart.include.` 或 `restart.exclude.` 开头就会被考虑。
:::

::: tip 提示
classpath 中的所有 `META-INF/spring-devtools.properties` 都会被加载。
您可以将文件打包在项目中，或者在项目使用的库中。
不能使用系统属性，只能使用属性文件。
:::

### 已知限制 {#using.devtools.restart.limitations}

重启功能不能跟使用标准[`ObjectInputStream`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/io/ObjectInputStream.html)反序列化的对象工作，如果需要反序列化数据，你可能需要使用Spring的[`ConfigurableObjectInputStream`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/ConfigurableObjectInputStream.html)，并结合`Thread.currentThread().getContextClassLoader()`。

不幸的是，一些第三方库反序列化时没有考虑上下文类加载器，如果发现这样的问题，你需要请求原作者给处理下。

## LiveReload {#using.devtools.livereload}

::: warning 警告
由于其受欢迎程度和支持的下降，LiveReload 功能自 Spring Boot 4.1.0 起已弃用，且没有替代方案。
:::

`spring-boot-devtools`模块包含一个内嵌的LiveReload服务器，它可以在资源改变时触发浏览器刷新。LiveReload浏览器扩展可以免费从[livereload.com](http://livereload.com/extensions/)站点获取，支持Chrome，Firefox，Safari等浏览器。

如果您希望在应用程序运行时启动 LiveReload 服务器，可以将 `spring.devtools.livereload.enabled` 属性设置为 `true`。

::: info NOTE
每次只能运行一个LiveReload服务器，如果你在IDE中启动多个应用，只有第一个能够获得动态加载功能。
:::

::: warning 警告
要在文件更改时触发 LiveReload，必须启用[自动重启](/spring/spring-boot/reference/using/devtools#using.devtools.restart)。
:::

## 全局设置 {#using.devtools.globalsettings}

您可以通过将以下任一文件添加到 `$HOME/.config/spring-boot` 目录来配置全局 devtools 设置：

1. `spring-boot-devtools.properties`
2. `spring-boot-devtools.yaml`
3. `spring-boot-devtools.yml`

添加到这些文件的任何属性都适用于您机器上使用 devtools 的*所有* Spring Boot 应用程序。
例如，要配置重启始终使用[触发器文件](/spring/spring-boot/reference/using/devtools#using.devtools.restart.triggerfile)，您需要将以下属性添加到您的 `spring-boot-devtools` 文件中：

::: code-group
```properties [Properties]
spring.devtools.restart.trigger-file=.reloadtrigger
```

```yaml [YAML]
spring:
  devtools:
    restart:
      trigger-file: ".reloadtrigger"
```
:::

默认情况下，`$HOME` 是用户的主目录。
要自定义此位置，请设置 `SPRING_DEVTOOLS_HOME` 环境变量或 `spring.devtools.home` 系统属性。

::: info 注意
如果在 `$HOME/.config/spring-boot` 中找不到 devtools 配置文件，则会在 `$HOME` 目录的根目录中搜索 `.spring-boot-devtools.properties` 文件。
这允许您与不支持 `$HOME/.config/spring-boot` 位置的旧版本 Spring Boot 应用程序共享 devtools 全局配置。
:::

::: info 注意
devtools 属性/yaml 文件中不支持 Profiles。

在 `.spring-boot-devtools.properties` 中激活的任何 profiles 都不会影响[特定配置文件](/spring/spring-boot/reference/features/external-config#features.external-config.files.profile-specific)的加载。
不支持特定 profile 的文件名（形式为 `spring-boot-devtools-<profile>.properties`）以及 YAML 和 Properties 文件中的 `spring.config.activate.on-profile` 文档。
:::

### 配置文件系统监视器 {#using.devtools.globalsettings.configuring-file-system-watcher}

[`FileSystemWatcher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/devtools/filewatch/FileSystemWatcher.html) 通过以特定时间间隔轮询类更改来工作，然后等待预定义的静默期以确保没有更多更改。
由于 Spring Boot 完全依赖 IDE 来编译和复制文件到 Spring Boot 可以读取的位置，您可能会发现有时某些更改在 devtools 重启应用程序时没有反映出来。
如果您经常观察到此类问题，请尝试将 `spring.devtools.restart.poll-interval` 和 `spring.devtools.restart.quiet-period` 参数增加到适合您开发环境的值：

::: code-group
```properties [Properties]
spring.devtools.restart.poll-interval=2s
spring.devtools.restart.quiet-period=1s
```

```yaml [YAML]
spring:
  devtools:
    restart:
      poll-interval: "2s"
      quiet-period: "1s"
```
:::

现在每 2 秒轮询一次受监控的 classpath 目录以检查更改，并保持 1 秒的静默期以确保没有额外的类更改。

## 远程应用 {#using.devtools.remote-applications}

Spring Boot 开发者工具不仅限于本地开发。
您还可以在远程运行应用程序时使用多个功能。
远程支持是选择性的，因为启用它可能存在安全风险。
仅应在受信任的网络上运行或使用 SSL 保护时启用它。
如果这两个选项都不可用，您不应该使用 DevTools 的远程支持。
您永远不应该在生产部署中启用支持。

要启用它，您需要确保 `devtools` 包含在重新打包的归档文件中，如下列表所示：

```xml
<build>
	<plugins>
		<plugin>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-maven-plugin</artifactId>
			<configuration>
				<includeOptional>true</includeOptional>
				<excludeDevtools>false</excludeDevtools>
			</configuration>
		</plugin>
	</plugins>
</build>
```

::: info 注意
默认情况下不包含可选依赖项，这就是为什么 `includeOptional` 也存在的原因。
:::

然后您需要设置 `spring.devtools.remote.secret` 属性。
与任何重要的密码或秘密一样，该值应该是唯一且强的，以便不能被猜测或暴力破解。

远程devtools支持分两部分：一个是接收连接的服务端端点，另一个是运行在IDE里的客户端应用。如果设置`spring.devtools.remote.secret`属性，服务端组件会自动启用，客户端组件必须手动启动。

::: info 注意
Spring WebFlux 应用程序不支持远程 devtools。
:::

### 运行远程客户端应用 {#using.devtools.remote-applications.client}

The remote client application is designed to be run from within your IDE.
You need to run [`RemoteSpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/devtools/RemoteSpringApplication.html) with the same classpath as the remote project that you connect to.
The application’s single required argument is the remote URL to which it connects.

For example, if you are using Eclipse or Spring Tools and you have a project named `my-app` that you have deployed to Cloud Foundry, you would do the following:

- Select `Run Configurations...` from the `Run` menu.
- Create a new `Java Application` “launch configuration”.
- Browse for the `my-app` project.
- Use [`RemoteSpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/devtools/RemoteSpringApplication.html) as the main class.
- Add `https://myapp.cfapps.io` to the `Program arguments` (or whatever your remote URL is).

运行中的远程客户端可能类似于以下列表：

```
# (generated when building the documentation)
```

::: info NOTE
因为远程客户端使用的classpath跟真实应用相同，所以它能直接读取应用配置，这就是`spring.devtools.remote.secret`如何被读取和传递给服务器做验证的。
:::

::: tip TIP
强烈建议使用`https://`作为连接协议，这样传输通道是加密的，密码也不会被截获。
:::

::: tip TIP
如果需要使用代理连接远程应用，你需要配置`spring.devtools.remote.proxy.host`和`spring.devtools.remote.proxy.port`属性。
:::

### 远程更新 {#using.devtools.remote-applications.update}

远程客户端将监听应用的classpath变化，任何更新的资源都会发布到远程应用，并触发重启，这在你使用云服务迭代某个特性时非常有用。通常远程更新和重启比完整rebuild和deploy快多了。

在较慢的开发环境中，可能会发生静默期不够的情况，类中的更改可能会被分成批次。
服务器在第一批类更改上传后重新启动。
下一批无法发送到应用程序，因为服务器正在重启。

这通常表现为 [`RemoteSpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/devtools/RemoteSpringApplication.html) 日志中关于无法上传某些类的警告以及随后的重试。
但这也可能导致应用程序代码不一致以及在第一批更改上传后无法重启。
如果您经常观察到此类问题，请尝试将 `spring.devtools.restart.poll-interval` 和 `spring.devtools.restart.quiet-period` 参数增加到适合您开发环境的值。
请参阅[配置文件系统监视器](/spring/spring-boot/reference/using/devtools#using.devtools.globalsettings.configuring-file-system-watcher)部分来配置这些属性。

::: info NOTE
文件只有在远程客户端运行时才监控。如果你在启动远程客户端之前改变一个文件，它是不会被发布到远程server的。
:::
