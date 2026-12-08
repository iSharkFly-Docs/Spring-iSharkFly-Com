# 进程监控 {#actuator.process-monitoring}

In the `spring-boot` module, you can find two classes to create files that are often useful for process monitoring:

- [`ApplicationPidFileWriter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/ApplicationPidFileWriter.html) creates a file that contains the application PID (by default, in the application directory with a file name of `application.pid`).
- [`WebServerPortFileWriter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/server/context/WebServerPortFileWriter.html) creates a file (or files) that contain the ports of the running web server (by default, in the application directory with a file name of `application.port`).

By default, these writers are not activated, but you can enable them:

- [Extending Configuration](/spring/spring-boot/reference/actuator/process-monitoring#actuator.process-monitoring.configuration)
- [Programmatically Enabling Process Monitoring](/spring/spring-boot/reference/actuator/process-monitoring#actuator.process-monitoring.programmatically)

## Extending Configuration {#actuator.process-monitoring.configuration}

在`META-INF/spring.factories`文件中，你可以激活创建PID文件的`listener(s)`，示例：

```
org.springframework.context.ApplicationListener=\
org.springframework.boot.context.ApplicationPidFileWriter,\
org.springframework.boot.web.server.context.WebServerPortFileWriter
```

## Programmatically Enabling Process Monitoring {#actuator.process-monitoring.programmatically}

你也可以通过调用`SpringApplication.addListeners(…)`方法并传递相应的[`Writer`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/io/Writer.html)对象来激活一个监听器，该方法允许你通过[`Writer`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/io/Writer.html)构造器自定义文件名和路径。
