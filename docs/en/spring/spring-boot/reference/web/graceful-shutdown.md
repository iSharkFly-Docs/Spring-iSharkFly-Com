# 优雅关闭 {#web.graceful-shutdown}

所有三种嵌入式 Web 服务器（Jetty、Reactor Netty 和 Tomcat）以及响应式和基于 servlet 的 Web 应用程序默认都启用优雅关闭。
它作为关闭应用程序上下文的一部分发生，并在停止 [`SmartLifecycle`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/SmartLifecycle.html) bean 的最早阶段执行。
此停止处理使用超时，提供一个宽限期，在此期间允许现有请求完成，但不允许新请求。

要配置超时期限，请配置 `spring.lifecycle.timeout-per-shutdown-phase` 属性，如以下示例所示：

::: code-group
```properties [Properties]
spring.lifecycle.timeout-per-shutdown-phase=20s
```

```yaml [YAML]
spring:
  lifecycle:
    timeout-per-shutdown-phase: "20s"
```
:::

::: warning 重要
如果你的 IDE 没有发送正确的 `SIGTERM` 信号，IDE 中的关闭可能是立即的而不是优雅的。
有关更多详情，请参阅你的 IDE 文档。
:::

## 在宽限期内拒绝请求 {#web.graceful-shutdown.rejecting-requests-during-the-grace-period}

不允许新请求的确切方式因所使用的 Web 服务器而异。
实现可能会在网络层停止接受请求，或者可能会返回具有特定 HTTP 状态码或 HTTP 头的响应。
持久连接的使用也可能改变停止接受请求的方式。

::: tip 提示
要了解有关 Web 服务器使用的特定方法的更多信息，请参阅 `shutDownGracefully` API 文档：[`TomcatWebServer.shutDownGracefully(GracefulShutdownCallback)`](<https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/tomcat/TomcatWebServer.html#shutDownGracefully(org.springframework.boot.web.server.GracefulShutdownCallback)>)、[`NettyWebServer.shutDownGracefully(GracefulShutdownCallback)`](<https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/reactor/netty/NettyWebServer.html#shutDownGracefully(org.springframework.boot.web.server.GracefulShutdownCallback)>)或 [`JettyWebServer.shutDownGracefully(GracefulShutdownCallback)`](<https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jetty/JettyWebServer.html#shutDownGracefully(org.springframework.boot.web.server.GracefulShutdownCallback)>)。
:::

Jetty、Reactor Netty 和 Tomcat 将在网络层停止接受新请求。

## 禁用优雅关闭 {#web.graceful-shutdown.disabling-graceful-shutdown}

要禁用优雅关闭，请配置 `server.shutdown` 属性，如以下示例所示：

::: code-group
```properties [Properties]
server.shutdown=immediate
```

```yaml [YAML]
server:
  shutdown: "immediate"
```
:::
