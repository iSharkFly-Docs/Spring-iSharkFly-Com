# 对其他构建系统的支持 {#build-tool-plugins.other-build-systems}

如果想使用除了Maven和Gradle之外的构建工具，你可能需要开发自己的插件。可执行jars需要遵循一个特定格式，并且一些实体需要以不压缩的方式写入（详情查看附录中的[可执行jar格式](/spring/spring-boot/specification/executable-jar/#appendix.executable-jar)章节）。

Spring Boot Maven和Gradle插件在实际生成jars的过程中会使用`spring-boot-loader-tools`，如果需要，你也可以自由地使用该library。

## 重新打包存档 {#build-tool-plugins.other-build-systems.repackaging-archives}

要重新打包现有的归档文件使其成为自包含的可执行归档，请使用 [`Repackager`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/tools/Repackager.html)。
[`Repackager`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/tools/Repackager.html) 类接受一个引用现有 jar 或 war 归档的构造函数参数。
使用两个可用的 `repackage()` 方法之一来替换原始文件或写入新目标。
在运行之前还可以在 repackager 上配置各种设置。

## 内嵌库 {#build-tool-plugins.other-build-systems.nested-libraries}

在重新打包归档时，你可以使用 [`Libraries`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/tools/Libraries.html) 接口包含对依赖文件的引用。
我们这里不提供 [`Libraries`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/tools/Libraries.html) 的任何具体实现，因为它们通常是特定于构建系统的。

如果存档已经包含libraries，你可以使用[`Libraries.NONE`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/tools/Libraries.html#NONE)。

## 查找main类 {#build-tool-plugins.other-build-systems.finding-main-class}

如果你没有使用`Repackager.setMainClass()`指定一个main类，该repackager将使用[ASM](https://asm.ow2.io/)去读取class文件，然后尝试查找一个合适的，具有`public static void main(String[] args)`方法的类。如果发现多个候选者，将会抛出异常。

## repackage 实现示例 {#build-tool-plugins.other-build-systems.example-repackage-implementation}

以下示例展示了一个典型的 repackage 实现：

::: code-group
```java [Java]
import java.io.File;
import java.io.IOException;
import java.util.List;

import org.springframework.boot.loader.tools.Library;
import org.springframework.boot.loader.tools.LibraryCallback;
import org.springframework.boot.loader.tools.LibraryScope;
import org.springframework.boot.loader.tools.Repackager;

public class MyBuildTool {

	public void build() throws IOException {
		File sourceJarFile = /**/ null;
		Repackager repackager = new Repackager(sourceJarFile);
		repackager.setBackupSource(false);
		repackager.repackage(this::getLibraries);
	}

	private void getLibraries(LibraryCallback callback) throws IOException {
		// Build system specific implementation, callback for each dependency
		for (File nestedJar : getCompileScopeJars()) {
			callback.library(new Library(nestedJar, LibraryScope.COMPILE));
		}
		// ...
	}

	private List<File> getCompileScopeJars() {
		return /**/ null;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.loader.tools.Library
import org.springframework.boot.loader.tools.LibraryCallback
import org.springframework.boot.loader.tools.LibraryScope
import org.springframework.boot.loader.tools.Repackager
import java.io.File
import java.io.IOException

class MyBuildTool {

	@Throws(IOException::class)
	fun build() {
		val sourceJarFile: File =  /**/File(".")
		val repackager = Repackager(sourceJarFile)
		repackager.setBackupSource(false)
		repackager.repackage { callback: LibraryCallback -> getLibraries(callback) }
	}

	@Throws(IOException::class)
	private fun getLibraries(callback: LibraryCallback) {
		// Build system specific implementation, callback for each dependency
		for (nestedJar in getCompileScopeJars()) {
			callback.library(Library(nestedJar, LibraryScope.COMPILE))
		}
		// ...
	}

	private fun getCompileScopeJars(): List<File> {
		return  /**/ listOf()
	}

}
```
:::
