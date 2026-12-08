# Spring Boot AntLib模块 {#build-tool-plugins.antlib}

Spring Boot AntLib模块为Apache Ant提供基本的Spring Boot支持，你可以使用该模块创建可执行的jars。在`build.xml`添加额外的`spring-boot`命名空间就可以使用该模块了：

```xml
<project xmlns:ivy="antlib:org.apache.ivy.ant"
	xmlns:spring-boot="antlib:org.springframework.boot.ant"
	name="myapp" default="build">
	...
</project>
```

You need to remember to start Ant using the `-lib` option, as shown in the following example:

```shell
$ ant -lib <directory containing spring-boot-antlib-4.1.3.jar>
```

::: tip TIP
详细示例可参考[using Apache Ant with `spring-boot-antlib` ](/spring/spring-boot/reference/using/build-systems#using.build-systems.ant)。
:::

## Spring Boot Ant任务 {#build-tool-plugins.antlib.tasks}

一旦声明`spring-boot-antlib`命名空间，以下任务就可用了。

- [Using the “exejar” Task](/spring/spring-boot/build-tool-plugin/antlib#build-tool-plugins.antlib.tasks.exejar)
- [Using the “findmainclass” Task](/spring/spring-boot/build-tool-plugin/antlib#build-tool-plugins.antlib.findmainclass)

### Using the “exejar” Task {#build-tool-plugins.antlib.tasks.exejar}

`exejar`任务可用于创建Spring Boot可执行jar，该任务支持以下属性：

| Attribute | Description | Required |
| --- | --- | --- |
| `destfile` | The destination jar file to create | Yes |
| `classes` | The root directory of Java class files | Yes |
| `start-class` | The main application class to run | No *(the default is the first class found that declares a `main` method)* |

以下元素可以跟任务一块使用：

| Element | Description |
| --- | --- |
| `resources` | One or more [Resource Collections](https://ant.apache.org/manual/Types/resources.html#collection) describing a set of [Resources](https://ant.apache.org/manual/Types/resources.html) that should be added to the content of the created jar file. |
| `lib` | One or more [Resource Collections](https://ant.apache.org/manual/Types/resources.html#collection) that should be added to the set of jar libraries that make up the runtime dependency classpath of the application. |

### 示例 {#build-tool-plugins.antlib.tasks.examples}

This section shows two examples of Ant tasks.

**Specify start-class**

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

**Detect start-class**

```xml
<exejar destfile="target/my-application.jar" classes="target/classes">
	<lib>
		<fileset dir="lib" />
	</lib>
</exejar>
```

## Using the “findmainclass” Task {#build-tool-plugins.antlib.findmainclass}

`findmainclass`任务是`exejar`内部用于定位声明`main`方法类的，如果构建需要，你可以直接使用该任务，支持属性如下：

| Attribute | Description | Required |
| --- | --- | --- |
| `classesroot` | The root directory of Java class files | Yes *(unless `mainclass` is specified)* |
| `mainclass` | Can be used to short-circuit the `main` class search | No |
| `property` | The Ant property that should be set with the result | No *(result will be logged if unspecified)* |

### 示例 {#build-tool-plugins.antlib.findmainclass.examples}

This section contains three examples of using `findmainclass`.

**Find and log**

```xml
<findmainclass classesroot="target/classes" />
```

**Find and set**

```xml
<findmainclass classesroot="target/classes" property="main-class" />
```

**Override and set**

```xml
<findmainclass mainclass="com.example.MainClass" property="main-class" />
```
