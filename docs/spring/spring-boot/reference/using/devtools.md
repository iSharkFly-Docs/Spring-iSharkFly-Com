# 开发者工具 {#using.devtools}

Spring Boot includes an additional set of tools that can make the application development experience a little more pleasant.
The `spring-boot-devtools` module can be included in any project to provide additional development-time features.
To include devtools support, add the module dependency to your build, as shown in the following listings for Maven and Gradle:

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

::: danger CAUTION
Devtools might cause classloading issues, in particular in multi-module projects.
[Diagnosing Classloading Issues](/spring/spring-boot/reference/using/devtools#using.devtools.diagnosing-classloading-issues) explains how to diagnose and solve them.
:::

::: info NOTE
Developer tools are automatically disabled when running a fully packaged application.
If your application is launched from `java -jar` or if it is started from a special classloader, then it is considered a “production application”.
You can control this behavior by using the `spring.devtools.restart.enabled` system property.
To enable devtools, irrespective of the classloader used to launch your application, set the `-Dspring.devtools.restart.enabled=true` system property.
This must not be done in a production environment where running devtools is a security risk.
To disable devtools, exclude the dependency or set the `-Dspring.devtools.restart.enabled=false` system property.
:::

::: tip TIP
Flagging the dependency as optional in Maven or using the `developmentOnly` configuration in Gradle (as shown above) prevents devtools from being transitively applied to other modules that use your project.
:::

::: tip TIP
Repackaged archives do not contain devtools by default.
If you want to use a [certain remote devtools feature](/spring/spring-boot/reference/using/devtools#using.devtools.remote-applications), you need to include it.
When using the Maven plugin, opt-in for optional dependencies by setting the `includeOptional` property to `true`.
You also need to set the `excludeDevtools` property to `false`.
When using the Gradle plugin, [configure the task’s classpath to include the `developmentOnly` configuration](https://docs.spring.io/spring-boot/4.1/gradle-plugin/packaging.html#packaging-executable.configuring.including-development-only-dependencies).
:::

## Diagnosing Classloading Issues {#using.devtools.diagnosing-classloading-issues}

As described in the [Restart vs Reload](/spring/spring-boot/reference/using/devtools#using.devtools.restart.restart-vs-reload) section, restart functionality is implemented by using two classloaders.
For most applications, this approach works well.
However, it can sometimes cause classloading issues, in particular in multi-module projects.

To diagnose whether the classloading issues are indeed caused by devtools and its two classloaders, [try disabling restart](/spring/spring-boot/reference/using/devtools#using.devtools.restart.disable).
If this solves your problems, [customize the restart classloader](/spring/spring-boot/reference/using/devtools#using.devtools.restart.customizing-the-classload) to include your entire project.

## 默认属性 {#using.devtools.property-defaults}

Several of the libraries supported by Spring Boot use caches to improve performance.
For example, [template engines](/spring/spring-boot/reference/web/servlet#web.servlet.spring-mvc.template-engines) cache compiled templates to avoid repeatedly parsing template files.
Also, Spring MVC can add HTTP caching headers to responses when serving static resources.

While caching is very beneficial in production, it can be counter-productive during development, preventing you from seeing the changes you just made in your application.
For this reason, spring-boot-devtools disables the caching options by default.

Cache options are usually configured by settings in your `application.properties` file.
For example, Thymeleaf offers the `spring.thymeleaf.cache` property.

The same applies for tracing probability that’s set to 100% as the default may not log all traces used for testing.

Rather than needing to set these properties manually, the `spring-boot-devtools` module automatically applies sensible development-time configuration.

The following table lists all the properties that are applied:

::: info NOTE
The rest of this page is generated when Spring Boot builds its documentation and is not part of the source repository. See [the published page](https://docs.spring.io/spring-boot/4.1/reference/using/devtools.html) for the complete content.
:::

::: info NOTE
If you do not want property defaults to be applied you can set `spring.devtools.add-properties` to `false` in your `application.properties`.
:::

Because you need more information about web requests while developing Spring MVC and Spring WebFlux applications, developer tools suggests you to enable `DEBUG` logging for the `web` logging group.
This will give you information about the incoming request, which handler is processing it, the response outcome, and other details.
If you wish to log all request details (including potentially sensitive information), you can turn on the `spring.mvc.log-request-details` or `spring.http.codecs.log-request-details` configuration properties.

## 自动重启 {#using.devtools.restart}

如果应用使用`spring-boot-devtools`，则只要classpath下的文件有变动，它就会自动重启。这在使用IDE时非常有用，因为可以很快得到代码改变的反馈。默认情况下，classpath下任何指向文件夹的实体都会被监控，注意一些资源的修改比如静态assets，视图模板不需要重启应用。

::: info Triggering a restart
As DevTools monitors classpath resources, the only way to trigger a restart is to update the classpath.
Whether you’re using an IDE or one of the build plugins, the modified files have to be recompiled to trigger a restart.
The way in which you cause the classpath to be updated depends on the tool that you are using:

- In Eclipse, saving a modified file causes the classpath to be updated and triggers a restart.
- In IntelliJ IDEA, building the project (`Build 0 Build Project`) has the same effect.
- If using a build plugin, running `mvn compile` for Maven or `gradle build` for Gradle will trigger a restart.
:::

::: info NOTE
If you are restarting with Maven or Gradle using the build plugin you must leave the `forking` set to `enabled`.
If you disable forking, the isolated application classloader used by devtools will not be created and restarts will not operate properly.
:::

::: tip TIP
If you use JRebel, automatic restarts are disabled in favor of dynamic class reloading.
Other devtools features (such as property overrides) can still be used.
:::

::: info NOTE
DevTools依赖应用上下文的shutdown钩子来关闭处于重启过程的应用，如果禁用shutdown钩子（`SpringApplication.setRegisterShutdownHook(false)`），它将不能正常工作。
:::

::: info NOTE
DevTools needs to customize the [`ResourceLoader`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/io/ResourceLoader.html) used by the [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html).
If your application provides one already, it is going to be wrapped.
Direct override of the `getResource` method on the [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) is not supported.
:::

::: danger CAUTION
Automatic restart is not supported when using AspectJ weaving.
:::

<a id="using.devtools.restart.restart-vs-reload"></a>

::: info Restart vs Reload
**Restart vs Reload** Spring Boot提供的重启技术是通过使用两个类加载器实现的。没有变化的类（比如那些第三方jars）会加载进一个基础（basic）classloader，正在开发的类会加载进一个重启（restart）classloader。当应用重启时，restart类加载器会被丢弃，并创建一个新的。这种方式意味着应用重启通常比冷启动（cold starts）快很多，因为基础类加载器已经可用，并且populated（意思是基础类加载器加载的类比较多？）。

If you find that restarts are not quick enough for your applications or you encounter classloading issues, you could consider reloading technologies such as [JRebel](https://jrebel.com/software/jrebel/) from ZeroTurnaround.
These work by rewriting classes as they are loaded to make them more amenable to reloading.
:::

### Logging Changes in Condition Evaluation {#using.devtools.restart.logging-condition-delta}

By default, each time your application restarts, a report showing the condition evaluation delta is logged.
The report shows the changes to your application’s auto-configuration as you make changes such as adding or removing beans and setting configuration properties.

To disable the logging of the report, set the following property:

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

If you need to *completely* disable restart support (for example, because it does not work with a specific library), you need to set the `spring.devtools.restart.enabled` [`System`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/System.html) property to `false` before calling `SpringApplication.run(...)`, as shown in the following example:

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

If you work with an IDE that continuously compiles changed files, you might prefer to trigger restarts only at specific times.
To do so, you can use a “trigger file”, which is a special file that must be modified when you want to actually trigger a restart check.

::: info NOTE
Any update to the file will trigger a check, but restart only actually occurs if Devtools has detected it has something to do.
:::

To use a trigger file, set the `spring.devtools.restart.trigger-file` property to the name (excluding any path) of your trigger file.
The trigger file must appear somewhere on your classpath.

For example, if you have a project with the following structure:

```
src
+- main
   +- resources
      +- .reloadtrigger
```

Then your `trigger-file` property would be:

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

Restarts will now only happen when the `src/main/resources/.reloadtrigger` is updated.

::: tip TIP
你可能想将`spring.devtools.restart.trigger-file`属性设置为[全局设置](/spring/spring-boot/reference/using/devtools#using.devtools.globalsettings)，这样所有的工程表现都会相同。
:::

Some IDEs have features that save you from needing to update your trigger file manually.
[Spring Tools for Eclipse](https://spring.io/tools) and [IntelliJ IDEA (Ultimate Edition)](https://www.jetbrains.com/idea/) both have such support.
With Spring Tools, you can use the “reload” button from the console view (as long as your `trigger-file` is named `.reloadtrigger`).
For IntelliJ IDEA, you can follow the [instructions in their documentation](https://www.jetbrains.com/help/idea/spring-boot.html#application-update-policies).

### 自定义restart类加载器 {#using.devtools.restart.customizing-the-classload}

As described earlier in the [Restart vs Reload](/spring/spring-boot/reference/using/devtools#using.devtools.restart.restart-vs-reload) section, restart functionality is implemented by using two classloaders.
If this causes issues, you can diagnose the problem by using the `spring.devtools.restart.enabled` system property, and if the app works with restart switched off, you might need to customize what gets loaded by which classloader.

By default, any open project in your IDE is loaded with the “restart” classloader, and any regular `.jar` file is loaded with the “base” classloader.
The same is true if you use `mvn spring-boot:run` or `gradle bootRun`: the project containing your [`@SpringBootApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/SpringBootApplication.html) is loaded with the “restart” classloader, and everything else with the “base” classloader.
The classpath is printed on the console when you start the app, which can help to identify any problematic entries.
Classes used reflectively, especially annotations, can be loaded into the parent (fixed) classloader on startup before the application classes which use them, and this might lead to them not being detected by Spring in the application.

You can instruct Spring Boot to load parts of your project with a different classloader by creating a `META-INF/spring-devtools.properties` file.
The `spring-devtools.properties` file can contain properties prefixed with `restart.exclude` and `restart.include`.
The `include` elements are items that should be pulled up into the “restart” classloader, and the `exclude` elements are items that should be pushed down into the “base” classloader.
The value of the property is a regex pattern that is applied to the classpath passed to the JVM on startup.
Here is an example where some local class files are excluded and some extra libraries are included in the restart class loader:

```properties
restart.exclude.companycommonlibs="/mycorp-common-[\\w\\d-\\.]/(build|bin|out|target)/"
restart.include.projectcommon="/mycorp-myproj-[\\w\\d-\\.]+\\.jar"
```

::: info NOTE
All property keys must be unique.
As long as a property starts with `restart.include.` or `restart.exclude.` it is considered.
:::

::: tip TIP
All `META-INF/spring-devtools.properties` from the classpath are loaded.
You can package files inside your project, or in the libraries that the project consumes.
System properties can not be used, only the properties file.
:::

### 已知限制 {#using.devtools.restart.limitations}

重启功能不能跟使用标准[`ObjectInputStream`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/io/ObjectInputStream.html)反序列化的对象工作，如果需要反序列化数据，你可能需要使用Spring的[`ConfigurableObjectInputStream`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/ConfigurableObjectInputStream.html)，并结合`Thread.currentThread().getContextClassLoader()`。

不幸的是，一些第三方库反序列化时没有考虑上下文类加载器，如果发现这样的问题，你需要请求原作者给处理下。

## LiveReload {#using.devtools.livereload}

::: warning WARNING
Given its decrease in popularity and support, the LiveReload feature is deprecated as of Spring Boot 4.1.0 with no replacement.
:::

`spring-boot-devtools`模块包含一个内嵌的LiveReload服务器，它可以在资源改变时触发浏览器刷新。LiveReload浏览器扩展可以免费从[livereload.com](http://livereload.com/extensions/)站点获取，支持Chrome，Firefox，Safari等浏览器。

If you want to start the LiveReload server when your application runs, you can set the `spring.devtools.livereload.enabled` property to `true`.

::: info NOTE
每次只能运行一个LiveReload服务器，如果你在IDE中启动多个应用，只有第一个能够获得动态加载功能。
:::

::: warning WARNING
To trigger LiveReload when a file changes, [Automatic Restart](/spring/spring-boot/reference/using/devtools#using.devtools.restart) must be enabled.
:::

## 全局设置 {#using.devtools.globalsettings}

You can configure global devtools settings by adding any of the following files to the `$HOME/.config/spring-boot` directory:

1. `spring-boot-devtools.properties`
2. `spring-boot-devtools.yaml`
3. `spring-boot-devtools.yml`

Any properties added to these files apply to *all* Spring Boot applications on your machine that use devtools.
For example, to configure restart to always use a [trigger file](/spring/spring-boot/reference/using/devtools#using.devtools.restart.triggerfile), you would add the following property to your `spring-boot-devtools` file:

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

By default, `$HOME` is the user’s home directory.
To customize this location, set the `SPRING_DEVTOOLS_HOME` environment variable or the `spring.devtools.home` system property.

::: info NOTE
If devtools configuration files are not found in `$HOME/.config/spring-boot`, the root of the `$HOME` directory is searched for the presence of a `.spring-boot-devtools.properties` file.
This allows you to share the devtools global configuration with applications that are on an older version of Spring Boot that does not support the `$HOME/.config/spring-boot` location.
:::

::: info NOTE
Profiles are not supported in devtools properties/yaml files.

Any profiles activated in `.spring-boot-devtools.properties` will not affect the loading of [profile-specific configuration files](/spring/spring-boot/reference/features/external-config#features.external-config.files.profile-specific).
Profile specific filenames (of the form `spring-boot-devtools-<profile>.properties`) and `spring.config.activate.on-profile` documents in both YAML and Properties files are not supported.
:::

### Configuring File System Watcher {#using.devtools.globalsettings.configuring-file-system-watcher}

[`FileSystemWatcher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/devtools/filewatch/FileSystemWatcher.html) works by polling the class changes with a certain time interval, and then waiting for a predefined quiet period to make sure there are no more changes.
Since Spring Boot relies entirely on the IDE to compile and copy files into the location from where Spring Boot can read them, you might find that there are times when certain changes are not reflected when devtools restarts the application.
If you observe such problems constantly, try increasing the `spring.devtools.restart.poll-interval` and `spring.devtools.restart.quiet-period` parameters to the values that fit your development environment:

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

The monitored classpath directories are now polled every 2 seconds for changes, and a 1 second quiet period is maintained to make sure there are no additional class changes.

## 远程应用 {#using.devtools.remote-applications}

The Spring Boot developer tools are not limited to local development.
You can also use several features when running applications remotely.
Remote support is opt-in as enabling it can be a security risk.
It should only be enabled when running on a trusted network or when secured with SSL.
If neither of these options is available to you, you should not use DevTools' remote support.
You should never enable support on a production deployment.

To enable it, you need to make sure that `devtools` is included in the repackaged archive, as shown in the following listing:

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

::: info NOTE
Optional dependencies are not included by default, which explains why `includeOptional` is also present.
:::

Then you need to set the `spring.devtools.remote.secret` property.
Like any important password or secret, the value should be unique and strong such that it cannot be guessed or brute-forced.

远程devtools支持分两部分：一个是接收连接的服务端端点，另一个是运行在IDE里的客户端应用。如果设置`spring.devtools.remote.secret`属性，服务端组件会自动启用，客户端组件必须手动启动。

::: info NOTE
Remote devtools is not supported for Spring WebFlux applications.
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
- Add `0` to the `Program arguments` (or whatever your remote URL is).

A running remote client might resemble the following listing:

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

On a slower development environment, it may happen that the quiet period is not enough, and the changes in the classes may be split into batches.
The server is restarted after the first batch of class changes is uploaded.
The next batch can’t be sent to the application, since the server is restarting.

This is typically manifested by a warning in the [`RemoteSpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/devtools/RemoteSpringApplication.html) logs about failing to upload some of the classes, and a consequent retry.
But it may also lead to application code inconsistency and failure to restart after the first batch of changes is uploaded.
If you observe such problems constantly, try increasing the `spring.devtools.restart.poll-interval` and `spring.devtools.restart.quiet-period` parameters to the values that fit your development environment.
See the [Configuring File System Watcher](/spring/spring-boot/reference/using/devtools#using.devtools.globalsettings.configuring-file-system-watcher) section for configuring these properties.

::: info NOTE
文件只有在远程客户端运行时才监控。如果你在启动远程客户端之前改变一个文件，它是不会被发布到远程server的。
:::
