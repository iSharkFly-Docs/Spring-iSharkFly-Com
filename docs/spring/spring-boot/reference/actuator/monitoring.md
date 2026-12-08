# 基于 HTTP 的监控和管理 {#actuator.monitoring}

如果你正在开发 Web 应用程序，Spring Boot Actuator 会自动配置所有启用的端点以通过 HTTP 暴露。
默认约定是使用端点的 `id` 加上 `/actuator` 前缀作为 URL 路径。
例如，`health` 暴露为 `/actuator/health`。

::: tip 提示
Actuator 原生支持 Spring MVC、Spring WebFlux 和 Jersey。
如果 Jersey 和 Spring MVC 都可用，则使用 Spring MVC。
:::

::: info 注意
Jackson 是获取正确 JSON 响应所必需的依赖，如 [API 文档](https://docs.spring.io/spring-boot/4.1/api/rest/actuator/index.html)中所述。
Spring MVC 和 Spring WebFlux 应使用 Jackson 3。
Jersey 尚无 Jackson 3 模块，因此你需要使用 Jackson 2。
:::

## 自定义管理端点路径 {#actuator.monitoring.customizing-management-server-context-path}

有时，自定义管理端点的前缀很有用。
例如，你的应用程序可能已经将 `/actuator` 用于其他目的。
你可以使用 `management.endpoints.web.base-path` 属性来更改管理端点的前缀，如以下示例所示：

::: code-group
```properties [Properties]
management.endpoints.web.base-path=/manage
```

```yaml [YAML]
management:
  endpoints:
    web:
      base-path: "/manage"
```
:::

上面的 `application.properties` 示例将端点从 `/actuator/\{id}` 更改为 `/manage/\{id}`（例如，`/manage/info`）。

::: info 注意
除非管理端口已配置为[使用不同的 HTTP 端口暴露端点](/spring/spring-boot/reference/actuator/monitoring#actuator.monitoring.customizing-management-server-port)，否则 `management.endpoints.web.base-path` 相对于 `server.servlet.context-path`（对于 servlet Web 应用程序）或 `spring.webflux.base-path`（对于响应式 Web 应用程序）。
如果配置了 `management.server.port`，则 `management.endpoints.web.base-path` 相对于 `management.server.base-path`。
:::

如果你想将端点映射到不同的路径，可以使用 `management.endpoints.web.path-mapping` 属性。

以下示例将 `/actuator/health` 重新映射到 `/healthcheck`：

::: code-group
```properties [Properties]
management.endpoints.web.base-path=/
management.endpoints.web.path-mapping.health=healthcheck
```

```yaml [YAML]
management:
  endpoints:
    web:
      base-path: "/"
      path-mapping:
        health: "healthcheck"
```
:::

## 自定义管理服务器端口 {#actuator.monitoring.customizing-management-server-port}

对于基于云的部署，使用默认 HTTP 端口暴露管理端点是明智的选择。
但是，如果你的应用程序在自己的数据中心内运行，你可能更愿意使用不同的 HTTP 端口来暴露端点。

你可以设置 `management.server.port` 属性来更改 HTTP 端口，如以下示例所示：

::: code-group
```properties [Properties]
management.server.port=8081
```

```yaml [YAML]
management:
  server:
    port: 8081
```
:::

::: info 注意
在 Cloud Foundry 上，默认情况下，应用程序仅在端口 8080 上接收 HTTP 和 TCP 路由的请求。
如果你想在 Cloud Foundry 上使用自定义管理端口，需要显式设置应用程序的路由以将流量转发到自定义端口。
:::

## 配置管理相关的 SSL {#actuator.monitoring.management-specific-ssl}

配置为使用自定义端口时，你还可以使用各种 `management.server.ssl.*` 属性为管理服务器配置其自己的 SSL。
例如，这样做可以让管理服务器通过 HTTP 可用，而主应用程序使用 HTTPS，如以下属性设置所示：

::: code-group
```properties [Properties]
server.port=8443
server.ssl.enabled=true
server.ssl.key-store=classpath:store.jks
server.ssl.key-password=secret
management.server.port=8080
management.server.ssl.enabled=false
```

```yaml [YAML]
server:
  port: 8443
  ssl:
    enabled: true
    key-store: "classpath:store.jks"
    key-password: "secret"
management:
  server:
    port: 8080
    ssl:
      enabled: false
```
:::

或者，主应用服务器和管理服务器都使用SSL，但key stores不一样：

::: code-group
```properties [Properties]
server.port=8443
server.ssl.enabled=true
server.ssl.key-store=classpath:main.jks
server.ssl.key-password=secret
management.server.port=8080
management.server.ssl.enabled=true
management.server.ssl.key-store=classpath:management.jks
management.server.ssl.key-password=secret
```

```yaml [YAML]
server:
  port: 8443
  ssl:
    enabled: true
    key-store: "classpath:main.jks"
    key-password: "secret"
management:
  server:
    port: 8080
    ssl:
      enabled: true
      key-store: "classpath:management.jks"
      key-password: "secret"
```
:::

## 自定义管理服务器地址 {#actuator.monitoring.customizing-management-server-address}

你可以通过设置 `management.server.address` 属性来自定义管理端点可用的地址。
如果你只想在内部网络或运维网络上监听，或者只想监听来自 `localhost` 的连接，这样做会很有用。

::: info 注意
只有当端口与主服务器端口不同时，才能在不同的地址上监听。
:::

以下 `application.properties` 示例不允许远程管理连接：

::: code-group
```properties [Properties]
management.server.port=8081
management.server.address=127.0.0.1
```

```yaml [YAML]
management:
  server:
    port: 8081
    address: "127.0.0.1"
```
:::

## 禁用 HTTP 端点 {#actuator.monitoring.disabling-http-endpoints}

如果不想通过 HTTP 暴露端点，可以将管理端口设置为 `-1`，如以下示例所示：

::: code-group
```properties [Properties]
management.server.port=-1
```

```yaml [YAML]
management:
  server:
    port: -1
```
:::

你也可以使用 `management.endpoints.web.exposure.exclude` 属性实现此目的，如以下示例所示：

::: code-group
```properties [Properties]
management.endpoints.web.exposure.exclude=*
```

```yaml [YAML]
management:
  endpoints:
    web:
      exposure:
        exclude: "*"
```
:::
