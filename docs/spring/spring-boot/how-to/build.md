# 构建 {#howto.build}

Spring Boot 包含用于 Maven 和 Gradle 的构建插件。
本节回答关于这些插件的常见问题。

## 生成构建信息 {#howto.build.generate-info}

Maven 插件和 Gradle 插件都允许生成包含项目坐标、名称和版本的构建信息。
这些插件也可以通过配置添加额外的属性。
当存在这样的文件时，Spring Boot 会自动配置一个 [`BuildProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/info/BuildProperties.html) bean。

要使用 Maven 生成构建信息，请为 `build-info` 目标添加一个执行，如以下示例所示：

```xml
<build>
	<plugins>
		<plugin>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-maven-plugin</artifactId>
			<version>4.1.3</version>
			<executions>
				<execution>
					<goals>
						<goal>build-info</goal>
					</goals>
				</execution>
			</executions>
		</plugin>
	</plugins>
</build>
```

::: tip 提示
有关更多详情，请参阅 [Spring Boot Maven 插件文档](https://docs.spring.io/spring-boot/4.1/maven-plugin/build-info.html)。
:::

以下示例使用 Gradle 实现相同的效果：

```gradle
springBoot {
	buildInfo()
}
```

::: tip 提示
有关更多详情，请参阅 [Spring Boot Gradle 插件文档](https://docs.spring.io/spring-boot/4.1/gradle-plugin/integrating-with-actuator.html)。
:::

## 生成 Git 信息 {#howto.build.generate-git-info}

Maven 和 Gradle 都允许生成一个 `git.properties` 文件，其中包含项目构建时 `git` 源代码仓库状态的信息。

对于 Maven 用户，`spring-boot-starter-parent` POM 包含一个预配置的插件来生成 `git.properties` 文件。
要使用它，请在你的 POM 中添加以下 [`Git Commit Id Plugin`](https://github.com/git-commit-id/git-commit-id-maven-plugin) 声明：

```xml
<build>
	<plugins>
		<plugin>
			<groupId>io.github.git-commit-id</groupId>
			<artifactId>git-commit-id-maven-plugin</artifactId>
		</plugin>
	</plugins>
</build>
```

Gradle 用户可以通过使用 [`gradle-git-properties`](https://plugins.gradle.org/plugin/com.gorylenko.gradle-git-properties) 插件来实现相同的结果，如以下示例所示：

```gradle
plugins {
	id "com.gorylenko.gradle-git-properties" version "2.4.1"
}
```

Maven 和 Gradle 插件都允许配置包含在 `git.properties` 中的属性。

::: tip 提示
`git.properties` 中的提交时间应该匹配以下格式：`yyyy-MM-dd'T'HH:mm:ssZ`。
这是上面列出的两个插件的默认格式。
使用此格式可以将时间解析为 [`Date`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/Date.html)，并且当序列化为 JSON 时，其格式由 Jackson 的日期序列化配置设置控制。
:::

## 生成 CycloneDX SBOM {#howto.build.generate-cyclonedx-sbom}

Maven 和 Gradle 都允许在项目构建时生成 CycloneDX SBOM。

对于 Maven 用户，`spring-boot-starter-parent` POM 包含一个预配置的插件来生成 SBOM。
要使用它，请在你的 POM 中添加以下 [`cyclonedx-maven-plugin`](https://github.com/CycloneDX/cyclonedx-maven-plugin) 声明：

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.cyclonedx</groupId>
            <artifactId>cyclonedx-maven-plugin</artifactId>
        </plugin>
    </plugins>
</build>
```

Gradle 用户可以通过使用 [`cyclonedx-gradle-plugin`](https://github.com/CycloneDX/cyclonedx-gradle-plugin) 插件来实现相同的结果，如以下示例所示：

```gradle
plugins {
    id 'org.cyclonedx.bom' version '3.0.0'
}
```

## 自定义依赖版本 {#howto.build.customize-dependency-versions}

`spring-boot-dependencies` POM 管理常见依赖的版本。
Spring Boot 的 Maven 和 Gradle 插件允许使用构建属性自定义这些托管的依赖版本。

::: warning 警告
每个 Spring Boot 版本都是针对这组特定的第三方依赖进行设计和测试的。
覆盖版本可能会导致兼容性问题。
:::

要使用 Maven 覆盖依赖版本，请参阅 Maven 插件文档中的 [maven-plugin:using.adoc](https://docs.spring.io/spring-boot/4.1/maven-plugin/using.html)。

要在 Gradle 中覆盖依赖版本，请参阅 Gradle 插件文档中的 [managing-dependencies.dependency-management-plugin.customizing](https://docs.spring.io/spring-boot/4.1/gradle-plugin/managing-dependencies.html#managing-dependencies.dependency-management-plugin.customizing)。

## 使用 Maven 创建可执行 JAR {#howto.build.create-an-executable-jar-with-maven}

`spring-boot-maven-plugin` 可用于创建可执行的 "fat" JAR。
如果你使用 `spring-boot-starter-parent` POM，你可以声明插件，你的 jar 将按以下方式重新打包：

```xml
<build>
	<plugins>
		<plugin>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-maven-plugin</artifactId>
		</plugin>
	</plugins>
</build>
```

如果你不使用父 POM，你仍然可以使用该插件。
但是，你必须额外添加一个 `<executions>` 部分，如下所示：

```xml
<build>
	<plugins>
		<plugin>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-maven-plugin</artifactId>
			<version>4.1.3</version>
			<executions>
				<execution>
					<goals>
						<goal>repackage</goal>
					</goals>
				</execution>
			</executions>
		</plugin>
	</plugins>
</build>
```

有关完整使用详情，请参阅[插件文档](https://docs.spring.io/spring-boot/4.1/maven-plugin/packaging.html#packaging.repackage-goal)。

## 将 Spring Boot 应用程序用作依赖 {#howto.build.use-a-spring-boot-application-as-dependency}

与 war 文件一样，Spring Boot 应用程序并不旨在用作依赖。
如果你的应用程序包含想要与其他项目共享的类，推荐的方法是将该代码移动到一个单独的模块中。
然后，你的应用程序和其他项目都可以依赖这个单独的模块。

如果你无法按照上述建议重新组织代码，则必须配置 Spring Boot 的 Maven 和 Gradle 插件以生成一个适合用作依赖的单独构件。
可执行归档文件不能用作依赖，因为[可执行 jar 格式](/spring/spring-boot/specification/executable-jar/nested-jars#appendix.executable-jar.nested-jars.jar-structure)将应用程序类打包在 `BOOT-INF/classes` 中。
这意味着当可执行 jar 用作依赖时，这些类无法被找到。

要生成两个构件，一个可用作依赖，另一个是可执行的，必须指定一个分类器。
此分类器应用于可执行归档文件的名称，保留默认归档文件用作依赖。

要在 Maven 中配置 `exec` 分类器，你可以使用以下配置：

```xml
<build>
	<plugins>
		<plugin>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-maven-plugin</artifactId>
			<configuration>
				<classifier>exec</classifier>
			</configuration>
		</plugin>
	</plugins>
</build>
```

## 在可执行 JAR 运行时提取特定库 {#howto.build.extract-specific-libraries-when-an-executable-jar-runs}

可执行 jar 中的大多数嵌套库不需要解压即可运行。
但是，某些库可能会有问题。
例如，JRuby 包含自己的嵌套 jar 支持，它假定 `jruby-complete.jar` 始终作为独立文件直接可用。

为了处理任何有问题的库，你可以标记特定的嵌套 jar，使其在可执行 jar 首次运行时自动解压。
这些嵌套 jar 将被写入由 `java.io.tmpdir` 系统属性标识的临时目录下。

::: warning 警告
应注意确保你的操作系统已配置为不会在应用程序仍在运行时删除已解压到临时目录的 jar。
:::

例如，要使用 Maven 插件指示 JRuby 应该被标记为解压，你可以添加以下配置：

```xml
<build>
	<plugins>
		<plugin>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-maven-plugin</artifactId>
			<configuration>
				<requiresUnpack>
					<dependency>
						<groupId>org.jruby</groupId>
						<artifactId>jruby-complete</artifactId>
					</dependency>
				</requiresUnpack>
			</configuration>
		</plugin>
	</plugins>
</build>
```

## 创建带有排除项的非可执行 JAR {#howto.build.create-a-nonexecutable-jar}

通常，如果你有一个可执行和一个非可执行 jar 作为两个独立的构建产物，可执行版本会包含库 jar 中不需要的额外配置文件。
例如，`application.yaml` 配置文件可能会从非可执行 JAR 中排除。

在 Maven 中，可执行 jar 必须是主构件，你可以为库添加一个带分类器的 jar，如下所示：

```xml
<build>
	<plugins>
		<plugin>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-maven-plugin</artifactId>
		</plugin>
		<plugin>
			<artifactId>maven-jar-plugin</artifactId>
			<executions>
				<execution>
					<id>lib</id>
					<phase>package</phase>
					<goals>
						<goal>jar</goal>
					</goals>
					<configuration>
						<classifier>lib</classifier>
						<excludes>
							<exclude>application.yaml</exclude>
						</excludes>
					</configuration>
				</execution>
			</executions>
		</plugin>
	</plugins>
</build>
```

## 远程调试使用 Maven 启动的 Spring Boot 应用程序 {#howto.build.remote-debug-maven}

要将远程调试器附加到使用 Maven 启动的 Spring Boot 应用程序，你可以使用 [maven 插件](https://docs.spring.io/spring-boot/4.1/maven-plugin/index.html)的 `jvmArguments` 属性。

有关更多详情，请参阅[此示例](https://docs.spring.io/spring-boot/4.1/maven-plugin/run.html#run.examples.debug)。

## 在不使用 spring-boot-antlib 的情况下使用 Ant 构建可执行归档文件 {#howto.build.build-an-executable-archive-with-ant-without-using-spring-boot-antlib}

要使用 Ant 构建，你需要获取依赖、编译，然后创建一个 jar 或 war 归档文件。
要使其可执行，你可以使用 `spring-boot-antlib` 模块，或者按照以下说明操作：

1. 如果你正在构建 jar，请将应用程序的类和资源打包在嵌套的 `BOOT-INF/classes` 目录中。
   如果你正在构建 war，请像往常一样将应用程序的类打包在嵌套的 `WEB-INF/classes` 目录中。
2. 对于 jar，将运行时依赖添加到嵌套的 `BOOT-INF/lib` 目录中；对于 war，添加到 `WEB-INF/lib` 中。
   记住**不要**压缩归档文件中的条目。
3. 对于 jar，将 `provided`（嵌入式容器）依赖添加到嵌套的 `BOOT-INF/lib` 目录中；对于 war，添加到 `WEB-INF/lib-provided` 中。
   记住**不要**压缩归档文件中的条目。
4. 在归档文件的根目录添加 `spring-boot-loader` 类（以便 `Main-Class` 可用）。
5. 在清单中使用适当的启动器（例如 [`JarLauncher`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/launch/JarLauncher.html) 用于 jar 文件）作为 `Main-Class` 属性，并指定它需要的其他属性作为清单条目——主要是通过设置 `Start-Class` 属性。

以下示例展示了如何使用 Ant 构建可执行归档文件：

```xml
<target name="build" depends="compile">
	<jar destfile="target/${ant.project.name}-${spring-boot.version}.jar" compress="false">
		<mappedresources>
			<fileset dir="target/classes" />
			<globmapper from="*" to="BOOT-INF/classes/*"/>
		</mappedresources>
		<mappedresources>
			<fileset dir="src/main/resources" erroronmissingdir="false"/>
			<globmapper from="*" to="BOOT-INF/classes/*"/>
		</mappedresources>
		<mappedresources>
			<fileset dir="${lib.dir}/runtime" />
			<globmapper from="*" to="BOOT-INF/lib/*"/>
		</mappedresources>
		<zipfileset src="${lib.dir}/loader/spring-boot-loader-jar-${spring-boot.version}.jar" />
		<manifest>
			<attribute name="Main-Class" value="org.springframework.boot.loader.launch.JarLauncher" />
			<attribute name="Start-Class" value="${start-class}" />
		</manifest>
	</jar>
</target>
```
