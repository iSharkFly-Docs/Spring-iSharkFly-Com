# Spring Boot AntLib模块 {#build-tool-plugins.antlib}

Spring Boot AntLib模块为Apache Ant提供基本的Spring Boot支持，你可以使用该模块创建可执行的jars。在`build.xml`添加额外的`spring-boot`命名空间就可以使用该模块了：

```xml
<project xmlns:ivy="antlib:org.apache.ivy.ant"
	xmlns:spring-boot="antlib:org.springframework.boot.ant"
	name="myapp" default="build">
	...
</project>
```

你需要记住使用 `-lib` 选项启动 Ant，如以下示例所示：

```shell
$ ant -lib <directory containing spring-boot-antlib-4.1.3.jar>
```

::: tip 提示
详细示例可参考[使用 Apache Ant 配合 `spring-boot-antlib`](/spring/spring-boot/reference/using/build-systems#using.build-systems.ant)。
:::

## Spring Boot Ant任务 {#build-tool-plugins.antlib.tasks}

一旦声明`spring-boot-antlib`命名空间，以下任务就可用了。

- [Using the “exejar” Task](/spring/spring-boot/build-tool-plugin/antlib#build-tool-plugins.antlib.tasks.exejar)
- [Using the “findmainclass” Task](/spring/spring-boot/build-tool-plugin/antlib#build-tool-plugins.antlib.findmainclass)

### 使用 “exejar” 任务 {#build-tool-plugins.antlib.tasks.exejar}

`exejar` 任务可用于创建 Spring Boot 可执行 jar，该任务支持以下属性：

| 属性 | 描述 | 必需 |
| --- | --- | --- |
| `destfile` | 要创建的目标 jar 文件 | 是 |
| `classes` | Java 类文件的根目录 | 是 |
| `start-class` | 要运行的主应用程序类 | 否 *（默认为找到的第一个声明 `main` 方法的类）* |

以下元素可以跟任务一块使用：

| 元素 | 描述 |
| --- | --- |
| `resources` | 一个或多个[资源集合](https://ant.apache.org/manual/Types/resources.html#collection)，描述应添加到所创建 jar 文件内容的一组[资源](https://ant.apache.org/manual/Types/resources.html)。 |
| `lib` | 一个或多个[资源集合](https://ant.apache.org/manual/Types/resources.html#collection)，应添加到构成应用程序运行时依赖类路径的 jar 库集合中。 |

### 示例 {#build-tool-plugins.antlib.tasks.examples}

本节展示两个 Ant 任务示例。

**指定 start-class**

```xml
<spring-boot:exejar destfile="target/my-application.jar"
		classes="target/classes" start-class="com.example.MyApplication">
	<resources>
		<fileset dir="src/main/resources" />
	</resources>
	<lib>
		<fileset dir="lib" />
	</lib>
</spring-boot:exejar>
```

**检测 start-class**

```xml
<exejar destfile="target/my-application.jar" classes="target/classes">
	<lib>
		<fileset dir="lib" />
	</lib>
</exejar>
```

## 使用 “findmainclass” 任务 {#build-tool-plugins.antlib.findmainclass}

`findmainclass` 任务是 `exejar` 内部用于定位声明 `main` 方法类的，如果构建需要，你可以直接使用该任务，支持属性如下：

| 属性 | 描述 | 必需 |
| --- | --- | --- |
| `classesroot` | Java 类文件的根目录 | 是 *（除非指定了 `mainclass`）* |
| `mainclass` | 可用于跳过 `main` 类搜索 | 否 |
| `property` | 应设置结果的 Ant 属性 | 否 *（如果未指定则会记录结果）* |

### 示例 {#build-tool-plugins.antlib.findmainclass.examples}

本节包含三个使用 `findmainclass` 的示例。

**查找并记录**

```xml
<findmainclass classesroot="target/classes" />
```

**查找并设置**

```xml
<findmainclass classesroot="target/classes" property="main-class" />
```

**覆盖并设置**

```xml
<findmainclass mainclass="com.example.MainClass" property="main-class" />
```
