# 可执行 Jar 限制 {#appendix.executable-jar.restrictions}

在使用 Spring Boot Loader 打包的应用程序时，你需要考虑以下限制：

<a id="appendix.executable-jar-zip-entry-compression"></a>

- Zip 条目压缩：
  嵌套 jar 的 [`ZipEntry`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/zip/ZipEntry.html) 必须使用 [`ZipEntry.STORED`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/zip/ZipEntry.html#STORED) 方法保存。
  这是必需的，以便我们可以直接定位到嵌套 jar 中的单个内容。
  嵌套 jar 文件本身的内容仍然可以压缩，外部 jar 中的任何其他条目也可以压缩。

<a id="appendix.executable-jar-system-classloader"></a>

- 系统类加载器：
  已启动的应用程序在加载类时应该使用 `Thread.getContextClassLoader()`（大多数库和框架默认都是这样做的）。
  尝试使用 `ClassLoader.getSystemClassLoader()` 加载嵌套 jar 类会失败。
  `java.util.Logging` 始终使用系统类加载器。
  因此，你应该考虑使用不同的日志实现。
