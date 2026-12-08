# 进程监控 {#actuator.process-monitoring}

在 `spring-boot` 模块中，你可以找到两个用于创建进程监控常用文件的类：

- [`ApplicationPidFileWriter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/ApplicationPidFileWriter.html) 创建一个包含应用程序 PID 的文件（默认情况下，位于应用程序目录中，文件名为 `application.pid`）。
- [`WebServerPortFileWriter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/context/WebServerPortFileWriter.html) 创建一个（或多个）包含正在运行的 Web 服务器端口的文件（默认情况下，位于应用程序目录中，文件名为 `application.port`）。

默认情况下，这些写入器未被激活，但你可以启用它们：

- [扩展配置](/spring/spring-boot/reference/actuator/process-monitoring#actuator.process-monitoring.configuration)
- [以编程方式启用进程监控](/spring/spring-boot/reference/actuator/process-monitoring#actuator.process-monitoring.programmatically)

## 扩展配置 {#actuator.process-monitoring.configuration}

在`META-INF/spring.factories`文件中，你可以激活创建PID文件的`listener(s)`，示例：

```
org.springframework.context.ApplicationListener=\
org.springframework.boot.context.ApplicationPidFileWriter,\
org.springframework.boot.web.server.context.WebServerPortFileWriter
```

## 以编程方式启用进程监控 {#actuator.process-monitoring.programmatically}

你也可以通过调用`SpringApplication.addListeners(…)`方法并传递相应的[`Writer`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/io/Writer.html)对象来激活一个监听器，该方法允许你通过[`Writer`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/io/Writer.html)构造器自定义文件名和路径。
