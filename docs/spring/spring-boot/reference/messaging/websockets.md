# WebSockets {#messaging.websockets}

Spring Boot 为嵌入式 Tomcat 和 Jetty 提供 WebSockets 自动配置。
如果你将 war 文件部署到独立容器，Spring Boot 假定容器负责其 WebSocket 支持的配置。

Spring Framework 为 MVC Web 应用程序提供了[丰富的 WebSocket 支持](https://docs.spring.io/spring-framework/reference/7.0/web/websocket.html)，可以通过 `spring-boot-starter-websocket` 模块轻松访问。

WebSocket 支持也适用于[响应式 Web 应用程序](https://docs.spring.io/spring-framework/reference/7.0/web/webflux-websocket.html)，并需要在 `spring-boot-starter-webflux` 旁边包含 WebSocket API：

```xml
<dependency>
	<groupId>jakarta.websocket</groupId>
	<artifactId>jakarta.websocket-api</artifactId>
</dependency>
```
