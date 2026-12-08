# 构建系统 {#using.build-systems}

强烈建议你选择一个支持依赖管理，能消费发布到"Maven中央仓库"的artifacts的构建系统，比如Maven或Gradle。使用其他构建系统也是可以的，比如Ant，但它们可能得不到很好的支持。

## 依赖管理 {#using.build-systems.dependency-management}

Spring Boot每次发布时都会提供一个它所支持的精选依赖列表。实际上，在构建配置里你不需要提供任何依赖的版本，因为Spring Boot已经替你管理好了。当更新Spring Boot时，那些依赖也会一起更新。

::: info NOTE
You can still specify a version and override Spring Boot’s recommendations if you need to do so.
:::

精选列表包括所有能够跟Spring Boot一起使用的Spring模块及第三方库，该列表可以在材料清单\(spring-boot-dependencies\)获取到，也可以找到一些支持Maven和Gradle的资料。

::: warning WARNING
Spring Boot每次发布都关联一个Spring框架的基础版本，所以强烈建议你不要自己指定Spring版本。
:::

## Maven {#using.build-systems.maven}

To learn about using Spring Boot with Maven, see the documentation for Spring Boot’s Maven plugin:

- [Reference](https://docs.spring.io/spring-boot/4.1/maven-plugin/index.html)
- [API](https://docs.spring.io/spring-boot/4.1/maven-plugin/api/java/index.html)

## Gradle {#using.build-systems.gradle}

To learn about using Spring Boot with Gradle, see the documentation for Spring Boot’s Gradle plugin:

- [Reference](https://docs.spring.io/spring-boot/4.1/gradle-plugin/index.html)
- [API](https://docs.spring.io/spring-boot/4.1/gradle-plugin/api/java/index.html)

## Ant {#using.build-systems.ant}

It is possible to build a Spring Boot project using Apache Ant+Ivy.
The `spring-boot-antlib` “AntLib” module is also available to help Ant create executable jars.

To declare dependencies, a typical `ivy.xml` file looks something like the following example:

```xml
<ivy-module version="2.0">
	<info organisation="org.springframework.boot" module="spring-boot-sample-ant" />
	<configurations>
		<conf name="compile" description="everything needed to compile this module" />
		<conf name="runtime" extends="compile" description="everything needed to run this module" />
	</configurations>
	<dependencies>
		<dependency org="org.springframework.boot" name="spring-boot-starter"
			rev="${spring-boot.version}" conf="compile" />
	</dependencies>
</ivy-module>
```

A typical `build.xml` looks like the following example:

```xml
<project
	xmlns:ivy="antlib:org.apache.ivy.ant"
	xmlns:spring-boot="antlib:org.springframework.boot.ant"
	name="myapp" default="build">

	<property name="spring-boot.version" value="4.1.3" />

	<target name="resolve" description="--> retrieve dependencies with ivy">
		<ivy:retrieve pattern="lib/[conf]/[artifact]-[type]-[revision].[ext]" />
	</target>

	<target name="classpaths" depends="resolve">
		<path id="compile.classpath">
			<fileset dir="lib/compile" includes="*.jar" />
		</path>
	</target>

	<target name="init" depends="classpaths">
		<mkdir dir="build/classes" />
	</target>

	<target name="compile" depends="init" description="compile">
		<javac srcdir="src/main/java" destdir="build/classes" classpathref="compile.classpath" />
	</target>

	<target name="build" depends="compile">
		<spring-boot:exejar destfile="build/myapp.jar" classes="build/classes">
			<spring-boot:lib>
				<fileset dir="lib/runtime" />
			</spring-boot:lib>
		</spring-boot:exejar>
	</target>
</project>
```

::: tip TIP
If you do not want to use the `spring-boot-antlib` module, see the [Build an Executable Archive From Ant without Using spring-boot-antlib](/spring/spring-boot/how-to/build#howto.build.build-an-executable-archive-with-ant-without-using-spring-boot-antlib) section of “How-to Guides”.
:::

## Starters {#using.build-systems.starters}

Starters是一个依赖描述符的集合，你可以将它包含进项目中，这样添加依赖就非常方便。你可以获取所有Spring及相关技术的一站式服务，而不需要翻阅示例代码，拷贝粘贴大量的依赖描述符。例如，如果你想使用Spring和JPA进行数据库访问，只需要在项目中包含`spring-boot-starter-data-jpa`依赖，然后你就可以开始了。

该starters包含很多搭建，快速运行项目所需的依赖，并提供一致的，可管理传递性的依赖集。

::: info What is in a name
All **official** starters follow a similar naming pattern; `0`, where `1` is a particular type of application.
This naming structure is intended to help when you need to find a starter.
The Maven integration in many IDEs lets you search dependencies by name.
For example, with the appropriate Eclipse or Spring Tools plugin installed, you can press `ctrl-space` in the POM editor and type “spring-boot-starter” for a complete list.

As explained in the [Creating Your Own Starter](/spring/spring-boot/reference/features/developing-auto-configuration#features.developing-auto-configuration.custom-starter) section, third party starters should not start with `spring-boot`, as it is reserved for official Spring Boot artifacts.
Rather, a third-party starter typically starts with the name of the project.
For example, a third-party starter project called `thirdpartyproject` would typically be named `thirdpartyproject-spring-boot-starter`.
:::

以下应用程序starters是Spring Boot在`org.springframework.boot` group下提供的：

::: info Spring Boot application starters
The rest of this page is generated when Spring Boot builds its documentation and is not part of the source repository. See [the published page](https://docs.spring.io/spring-boot/4.1/reference/using/build-systems.html) for the complete content.
:::

除了应用程序starters，以下starters可用于添加[production ready](/spring/spring-boot/how-to/actuator)的功能：

**Spring Boot production starters**

最后，Spring Boot还包含一些用于排除或交换某些特定技术方面的starters：

**Spring Boot technical starters**

To learn how to swap technical facets, please see the how-to documentation for [swapping web server](/spring/spring-boot/how-to/webserver#howto.webserver.use-another) and [logging system](/spring/spring-boot/how-to/logging#howto.logging.log4j).

::: tip TIP
查看GitHub上位于`spring-boot-starters`模块内的[README文件](https://github.com/spring-projects/spring-boot/tree/main/starter/README.adoc)，可以获取到一个社区贡献的其他starters列表。
:::
