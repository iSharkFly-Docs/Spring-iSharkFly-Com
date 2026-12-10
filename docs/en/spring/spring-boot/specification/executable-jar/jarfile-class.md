# Spring Boot 的 "NestedJarFile" 类 {#appendix.executable-jar.jarfile-class}

用于支持加载嵌套 jar 的核心类是 [`NestedJarFile`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/jar/NestedJarFile.html)。
它允许你从嵌套的子 jar 数据中加载 jar 内容。
首次加载时，每个 [`JarEntry`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/jar/JarEntry.html) 的位置都会映射到外部 jar 的物理文件偏移量，如下例所示：

```
myapp.jar
+-------------------+-------------------------+
| /BOOT-INF/classes | /BOOT-INF/lib/mylib.jar |
|+-----------------+||+-----------+----------+|
||     A.class      |||  B.class  |  C.class ||
|+-----------------+||+-----------+----------+|
+-------------------+-------------------------+
 ^                    ^           ^
 0063                 3452        3980
```

前面的示例展示了如何在 `myapp.jar` 的 `/BOOT-INF/classes` 中位置 `0063` 处找到 `A.class`。
来自嵌套 jar 的 `B.class` 实际上可以在 `myapp.jar` 的位置 `3452` 处找到，`C.class` 在位置 `3980` 处。

有了这些信息，我们可以通过定位到外部 jar 的适当部分来加载特定的嵌套条目。
我们不需要解压归档，也不需要将所有条目数据读入内存。

## 与标准 Java "JarFile" 的兼容性 {#appendix.executable-jar.jarfile-class.compatibility}

Spring Boot Loader 力求与现有代码和库保持兼容。
[`NestedJarFile`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/loader/jar/NestedJarFile.html) 继承自 [`JarFile`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/jar/JarFile.html)，应该可以作为直接替代使用。

支持形如 `jar:nested:/path/myjar.jar/!BOOT-INF/lib/mylib.jar!/B.class` 的嵌套 JAR URL，并打开与 [`JarURLConnection`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/net/JarURLConnection.html) 兼容的连接。
这些可以与 Java 的 [`URLClassLoader`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/net/URLClassLoader.html) 一起使用。
