# 端点 {#actuator.endpoints}

Actuator 端点允许你监控应用程序并与之交互。
Spring Boot 包含许多内置端点，并允许你添加自己的端点。
例如，`health` 端点提供基本的应用程序健康信息。

你可以[控制访问](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.controlling-access)每个单独的端点，并[通过 HTTP 或 JMX 暴露它们（使其可远程访问）](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.exposing)。
当端点的访问被允许且已暴露时，该端点被视为可用。
内置端点仅在可用时才会自动配置。
大多数应用程序选择通过 HTTP 暴露，其中端点的 ID 和 `/actuator` 前缀映射到 URL。
例如，默认情况下，`health` 端点映射到 `/actuator/health`。

::: tip 提示
要了解更多关于 Actuator 端点及其请求和响应格式的信息，请参阅 [API 文档](https://docs.spring.io/spring-boot/4.1/api/rest/actuator/index.html)。
:::

以下端点都是可用的：

| ID | 描述 |
| --- | --- |
| `auditevents` | 暴露当前应用程序的审计事件信息。需要一个 [`AuditEventRepository`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/audit/AuditEventRepository.html) Bean。 |
| `beans` | 显示应用程序中所有 Spring Bean 的完整列表。 |
| `caches` | 暴露可用的缓存。 |
| `conditions` | 显示在配置和自动配置类上评估的条件及其匹配或不匹配的原因。 |
| `configprops` | 显示所有 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 的整理列表。需要进行[脱敏处理](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.sanitization)。 |
| `env` | 暴露 Spring [`ConfigurableEnvironment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/ConfigurableEnvironment.html) 中的属性。需要进行[脱敏处理](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.sanitization)。 |
| `flyway` | 显示已应用的任何 Flyway 数据库迁移。需要一个或多个 [`Flyway`](https://javadoc.io/doc/org.flywaydb/flyway-core/12.4.0/org/flywaydb/core/Flyway.html) Bean。 |
| `health` | 显示应用程序健康信息。 |
| `httpexchanges` | 显示 HTTP 交换信息（默认显示最近 100 个 HTTP 请求-响应交换）。需要一个 [`HttpExchangeRepository`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/web/exchanges/HttpExchangeRepository.html) Bean。 |
| `info` | 显示任意应用程序信息。 |
| `integrationgraph` | 显示 Spring Integration 图。需要依赖 `spring-integration-core`。 |
| `loggers` | 显示和修改应用程序中日志记录器的配置。 |
| `liquibase` | 显示已应用的任何 Liquibase 数据库迁移。需要一个或多个 `Liquibase` Bean。 |
| `metrics` | 显示当前应用程序的”指标”信息，以诊断应用程序记录的指标。 |
| `mappings` | 显示所有 [`@RequestMapping`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/RequestMapping.html) 路径的整理列表。 |
| `quartz` | 显示 Quartz Scheduler 作业的信息。需要进行[脱敏处理](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.sanitization)。 |
| `scheduledtasks` | 显示应用程序中的计划任务。 |
| `sessions` | 允许从 Spring Session 支持的会话存储中检索和删除用户会话。需要使用 Spring Session 的基于 servlet 的 Web 应用程序。 |
| `shutdown` | 允许应用程序优雅关闭。仅在使用 jar 打包时有效。默认禁用。 |
| `startup` | 显示 [`ApplicationStartup`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/metrics/ApplicationStartup.html) 收集的[启动步骤数据](/spring/spring-boot/reference/features/spring-application#features.spring-application.startup-tracking)。需要将 [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 配置为使用 [`BufferingApplicationStartup`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/metrics/buffering/BufferingApplicationStartup.html)。 |
| `threaddump` | 执行线程转储。 |

如果你的应用程序是 Web 应用程序（Spring MVC、Spring WebFlux 或 Jersey），你可以使用以下附加端点：

| ID | 描述 |
| --- | --- |
| `heapdump` | 返回堆转储文件。在 HotSpot JVM 上，返回 `HPROF` 格式文件。在 OpenJ9 JVM 上，返回 `PHD` 格式文件。 |
| `logfile` | 返回日志文件的内容（如果设置了 `logging.file.name` 或 `logging.file.path` 属性）。支持使用 HTTP `Range` 头来检索日志文件内容的一部分。 |
| `prometheus` | 以 Prometheus 服务器可以抓取的格式暴露指标。需要依赖 `micrometer-registry-prometheus`。 |

## 控制端点访问 {#actuator.endpoints.controlling-access}

默认情况下，除了 `shutdown` 和 `heapdump` 之外，所有端点的访问都是不受限制的。
要配置端点的允许访问，请使用其 `management.endpoint.<id>.access` 属性。
以下示例允许对 `shutdown` 端点的不受限制访问：

::: code-group
```properties [Properties]
management.endpoint.shutdown.access=unrestricted
```

```yaml [YAML]
management:
  endpoint:
    shutdown:
      access: unrestricted
```
:::

如果你更喜欢选择性启用而非选择性禁用访问，请将 `management.endpoints.access.default` 属性设置为 `none`，并使用各个端点的 `access` 属性来选择性启用。
以下示例允许对 `loggers` 端点的只读访问，并拒绝对所有其他端点的访问：

::: code-group
```properties [Properties]
management.endpoints.access.default=none
management.endpoint.loggers.access=read-only
```

```yaml [YAML]
management:
  endpoints:
    access:
      default: none
  endpoint:
    loggers:
      access: read-only
```
:::

::: info 注意
不可访问的端点会从应用程序上下文中完全移除。
如果你只想更改端点暴露的技术，请改用 [`include` 和 `exclude` 属性](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.exposing)。
:::

### 限制访问 {#actuator.endpoints.controlling-access.limiting}

可以使用 `management.endpoints.access.max-permitted` 属性限制应用程序范围内的端点访问。
此属性优先于默认访问或单个端点的访问级别。
将其设置为 `none` 可使所有端点不可访问。
将其设置为 `read-only` 可仅允许对端点的读取访问。

对于 [`@Endpoint`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/Endpoint.html)、[`@JmxEndpoint`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/jmx/annotation/JmxEndpoint.html) 和 [`@WebEndpoint`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/web/annotation/WebEndpoint.html)，读取访问等同于使用 [`@ReadOperation`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/ReadOperation.html) 注解的端点方法。
对于 [`@ControllerEndpoint`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/web/annotation/ControllerEndpoint.html) 和 [`@RestControllerEndpoint`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/web/annotation/RestControllerEndpoint.html)，读取访问等同于可以处理 `GET` 和 `HEAD` 请求的请求映射。
对于 [`@ServletEndpoint`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/web/annotation/ServletEndpoint.html)，读取访问等同于 `GET` 和 `HEAD` 请求。

## 暴露端点 {#actuator.endpoints.exposing}

默认情况下，只有 health 端点通过 HTTP 和 JMX 暴露。
由于端点可能包含敏感信息，你应该仔细考虑何时暴露它们。

要更改暴露哪些端点，请使用以下特定于技术的 `include` 和 `exclude` 属性：

| 属性 | 默认值 |
| --- | --- |
| `management.endpoints.jmx.exposure.exclude` |  |
| `management.endpoints.jmx.exposure.include` | `health` |
| `management.endpoints.web.exposure.exclude` |  |
| `management.endpoints.web.exposure.include` | `health` |

`include` 属性列出要暴露的端点 ID。
`exclude` 属性列出不应暴露的端点 ID。
`exclude` 属性优先于 `include` 属性。
你可以使用端点 ID 列表配置 `include` 和 `exclude` 属性。

例如，要仅通过 JMX 暴露 `health` 和 `info` 端点，请使用以下属性：

::: code-group
```properties [Properties]
management.endpoints.jmx.exposure.include=health,info
```

```yaml [YAML]
management:
  endpoints:
    jmx:
      exposure:
        include: "health,info"
```
:::

`*` 可用于选择所有端点。
例如，要通过 HTTP 暴露除 `env` 和 `beans` 端点之外的所有内容，请使用以下属性：

::: code-group
```properties [Properties]
management.endpoints.web.exposure.include=*
management.endpoints.web.exposure.exclude=env,beans
```

```yaml [YAML]
management:
  endpoints:
    web:
      exposure:
        include: "*"
        exclude: "env,beans"
```
:::

::: info 注意
`*` 在 YAML 中有特殊含义，所以如果你想包含（或排除）所有端点，请确保添加引号。
:::

::: info 注意
如果你的应用程序是公开暴露的，我们强烈建议你同时[保护你的端点](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.security)。
:::

::: tip 提示
如果你想实现自己的端点暴露策略，可以注册一个 [`EndpointFilter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/EndpointFilter.html) Bean。
:::

## 安全 {#actuator.endpoints.security}

出于安全目的，默认情况下只有 `/health` 端点通过 HTTP 暴露。
你可以使用 `management.endpoints.web.exposure.include` 属性来配置暴露的端点。

::: info 注意
在设置 `management.endpoints.web.exposure.include` 之前，请确保暴露的 actuator 不包含敏感信息，或通过将它们放在防火墙后面来保护，或通过 Spring Security 等方式保护。
:::

如果 Spring Security 在类路径上且没有其他 [`SecurityFilterChain`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/SecurityFilterChain.html) Bean 存在，除 `/health` 之外的所有 actuator 都由 Spring Boot 自动配置保护。
如果你定义了自定义的 [`SecurityFilterChain`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/SecurityFilterChain.html) Bean，Spring Boot 自动配置会退出，让你完全控制 actuator 访问规则。

如果你希望为 HTTP 端点配置自定义安全性（例如，只允许具有特定角色的用户访问它们），Spring Boot 提供了一些方便的 [`RequestMatcher`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/util/matcher/RequestMatcher.html) 对象，你可以与 Spring Security 结合使用。

典型的 Spring Security 配置可能如下所示：

::: code-group
```java [Java]
import org.springframework.boot.security.autoconfigure.actuate.web.servlet.EndpointRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

import static org.springframework.security.config.Customizer.withDefaults;

@Configuration(proxyBeanMethods = false)
public class MySecurityConfiguration {

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) {
		http.securityMatcher(EndpointRequest.toAnyEndpoint());
		http.authorizeHttpRequests((requests) -> requests.anyRequest().hasRole("ENDPOINT_ADMIN"));
		http.httpBasic(withDefaults());
		return http.build();
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.security.autoconfigure.actuate.web.servlet.EndpointRequest
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.config.Customizer.withDefaults
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.web.SecurityFilterChain

@Configuration(proxyBeanMethods = false)
class MySecurityConfiguration {

	@Bean
	fun securityFilterChain(http: HttpSecurity): SecurityFilterChain {
		http.securityMatcher(EndpointRequest.toAnyEndpoint()).authorizeHttpRequests { requests ->
			requests.anyRequest().hasRole("ENDPOINT_ADMIN")
		}
		http.httpBasic(withDefaults())
		return http.build()
	}

}
```
:::

上面的示例使用 `EndpointRequest.toAnyEndpoint()` 来匹配对任何端点的请求，然后确保所有端点都需要 `ENDPOINT_ADMIN` 角色。
[`EndpointRequest`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/security/autoconfigure/actuate/web/servlet/EndpointRequest.html) 上还有其他几种匹配器方法可用。
有关详细信息，请参阅 [API 文档](https://docs.spring.io/spring-boot/4.1/api/rest/actuator/index.html)。

::: info 注意
匹配 Actuator 端点时，`EndpointRequest.to("endpoint")` 会考虑端点根路径及其所有子路径，即使端点没有声明嵌套路由，也会有效匹配 `"/actuator/endpoint/**"`。
:::

如果你在防火墙后部署应用程序，你可能更希望所有 actuator 端点都可以在不需要身份验证的情况下访问。
你可以通过更改 `management.endpoints.web.exposure.include` 属性来实现，如下所示：

::: code-group
```properties [Properties]
management.endpoints.web.exposure.include=*
```

```yaml [YAML]
management:
  endpoints:
    web:
      exposure:
        include: "*"
```
:::

此外，如果存在 Spring Security，你需要添加自定义安全配置以允许对端点的未经身份验证的访问，如以下示例所示：

::: code-group
```java [Java]
import org.springframework.boot.security.autoconfigure.actuate.web.servlet.EndpointRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration(proxyBeanMethods = false)
public class MySecurityConfiguration {

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) {
		http.securityMatcher(EndpointRequest.toAnyEndpoint());
		http.authorizeHttpRequests((requests) -> requests.anyRequest().permitAll());
		return http.build();
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.security.autoconfigure.actuate.web.servlet.EndpointRequest
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.web.SecurityFilterChain

@Configuration(proxyBeanMethods = false)
class MySecurityConfiguration {

	@Bean
	fun securityFilterChain(http: HttpSecurity): SecurityFilterChain {
		http.securityMatcher(EndpointRequest.toAnyEndpoint()).authorizeHttpRequests { requests ->
			requests.anyRequest().permitAll()
		}
		return http.build()
	}

}
```
:::

::: info 注意
在上面的两个示例中，配置仅适用于 actuator 端点。
由于存在任何 [`SecurityFilterChain`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/SecurityFilterChain.html) Bean 时，Spring Boot 的安全配置会完全退出，因此你需要配置额外的 [`SecurityFilterChain`](https://docs.spring.io/spring-security/reference/7.1/api/java/org/springframework/security/web/SecurityFilterChain.html) Bean，其规则适用于应用程序的其余部分。
:::

### 跨站请求伪造保护 {#actuator.endpoints.security.csrf}

由于 Spring Boot 依赖于 Spring Security 的默认设置，CSRF 保护默认是开启的。
这意味着当使用默认安全配置时，需要 `POST`（shutdown 和 loggers 端点）、`PUT` 或 `DELETE` 的 actuator 端点会收到 403（禁止）错误。

::: info 注意
我们建议仅在创建供非浏览器客户端使用的服务时才完全禁用 CSRF 保护。
:::

你可以在 [Spring Security 参考指南](https://docs.spring.io/spring-security/reference/7.1/features/exploits/csrf.html)中找到有关 CSRF 保护的更多信息。

## 配置端点 {#actuator.endpoints.caching}

端点自动缓存不带任何参数的读取操作的响应。
要配置端点缓存响应的时间长度，请使用其 `cache.time-to-live` 属性。
以下示例将 `beans` 端点的缓存生存时间设置为 10 秒：

::: code-group
```properties [Properties]
management.endpoint.beans.cache.time-to-live=10s
```

```yaml [YAML]
management:
  endpoint:
    beans:
      cache:
        time-to-live: "10s"
```
:::

::: info 注意
`management.endpoint.<name>` 前缀唯一标识正在配置的端点。
:::

## 敏感值脱敏处理 {#actuator.endpoints.sanitization}

`/env`、`/configprops` 和 `/quartz` 端点返回的信息可能包含敏感内容，因此默认情况下值总是被完全脱敏（替换为 `******`）。

只有在以下情况下才能以未脱敏的形式查看值：

- `show-values` 属性已设置为 `never` 以外的值
- 没有应用自定义的 [`SanitizingFunction`](/spring/spring-boot/how-to/actuator#howto.actuator.customizing-sanitization) Bean

可以为可脱敏的端点将 `show-values` 属性配置为以下值之一：

- `never` - 值总是被完全脱敏（替换为 `******`）
- `always` - 向所有用户显示值（只要没有应用 [`SanitizingFunction`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/SanitizingFunction.html) Bean）
- `when-authorized` - 仅向授权用户显示值（只要没有应用 [`SanitizingFunction`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/SanitizingFunction.html) Bean）

对于 HTTP 端点，如果用户已通过身份验证并拥有端点 roles 属性配置的角色，则该用户被视为已授权。
默认情况下，任何经过身份验证的用户都被视为已授权。

对于 JMX 端点，所有用户始终被视为已授权。

以下示例允许所有拥有 `admin` 角色的用户以原始形式查看 `/env` 端点的值。
未授权的用户或没有 `admin` 角色的用户将只能看到脱敏后的值。

::: code-group
```properties [Properties]
management.endpoint.env.show-values=when-authorized
management.endpoint.env.roles=admin
```

```yaml [YAML]
management:
  endpoint:
    env:
      show-values: when-authorized
      roles: "admin"
```
:::

::: info 注意
此示例假设没有定义 [`SanitizingFunction`](/spring/spring-boot/how-to/actuator#howto.actuator.customizing-sanitization) Bean。
:::

## Actuator Web 端点的超媒体支持 {#actuator.endpoints.hypermedia}

添加了一个带有指向所有端点链接的”发现页面”。
默认情况下，”发现页面”可在 `/actuator` 上访问。

要禁用”发现页面”，请将以下属性添加到你的应用程序属性中：

::: code-group
```properties [Properties]
management.endpoints.web.discovery.enabled=false
```

```yaml [YAML]
management:
  endpoints:
    web:
      discovery:
        enabled: false
```
:::

当配置了自定义管理上下文路径时，”发现页面”会自动从 `/actuator` 移动到管理上下文的根路径。
例如，如果管理上下文路径是 `/management`，发现页面可从 `/management` 访问。
当管理上下文路径设置为 `/` 时，发现页面被禁用以防止与其他映射冲突。

## CORS 支持 {#actuator.endpoints.cors}

[跨源资源共享](https://en.wikipedia.org/wiki/Cross-origin_resource_sharing)（CORS）是一个 [W3C 规范](https://www.w3.org/TR/cors/)，允许你以灵活的方式指定授权哪种跨域请求。
如果你使用 Spring MVC 或 Spring WebFlux，你可以配置 Actuator 的 Web 端点来支持这种场景。

CORS 支持默认是禁用的，只有在设置了 `management.endpoints.web.cors.allowed-origins` 属性后才会启用。
以下配置允许来自 `example.com` 域的 `GET` 和 `POST` 调用：

::: code-group
```properties [Properties]
management.endpoints.web.cors.allowed-origins=https://example.com
management.endpoints.web.cors.allowed-methods=GET,POST
```

```yaml [YAML]
management:
  endpoints:
    web:
      cors:
        allowed-origins: "https://example.com"
        allowed-methods: "GET,POST"
```
:::

::: tip 提示
有关选项的完整列表，请参阅 [`CorsEndpointProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/autoconfigure/endpoint/web/CorsEndpointProperties.html)。
:::

## JSON {#actuator.endpoints.json}

处理 JSON 时，使用 Jackson 进行序列化和反序列化。
默认情况下，使用隔离的 [`JsonMapper`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper.html)。
这种隔离意味着它不与应用程序的 `JsonMapper` 共享相同的配置，也不受 `spring.jackson.*` 属性的影响。
要禁用此行为并配置 Actuator 使用应用程序的 `JsonMapper`，请将 `management.endpoints.jackson.isolated-json-mapper` 设置为 `false`。
或者，你可以定义自己的 [`EndpointJsonMapper`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/jackson/EndpointJsonMapper.html) Bean，该 Bean 生成满足你需求的 `JsonMapper`。
然后 Actuator 将使用它进行 JSON 处理。

## 实现自定义端点 {#actuator.endpoints.implementing-custom}

如果你添加了带有 [`@Endpoint`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/Endpoint.html) 注解的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)，任何带有 [`@ReadOperation`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/ReadOperation.html)、[`@WriteOperation`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/WriteOperation.html) 或 [`@DeleteOperation`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/DeleteOperation.html) 注解的方法都会自动通过 JMX 暴露，在 Web 应用程序中也会通过 HTTP 暴露。
可以使用 Jersey、Spring MVC 或 Spring WebFlux 通过 HTTP 暴露端点。
如果 Jersey 和 Spring MVC 都可用，则使用 Spring MVC。

以下示例暴露了一个返回自定义对象的读取操作：

::: code-group
```java [Java]
@ReadOperation
public CustomData getData() {
	return new CustomData("test", 5);
}
```

```kotlin [Kotlin]
@ReadOperation
fun getData(): CustomData {
	return CustomData("test", 5)
}
```
:::

你还可以使用 [`@JmxEndpoint`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/jmx/annotation/JmxEndpoint.html) 或 [`@WebEndpoint`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/web/annotation/WebEndpoint.html) 编写特定于技术的端点。
这些端点仅限于各自的技术。
例如，[`@WebEndpoint`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/web/annotation/WebEndpoint.html) 仅通过 HTTP 暴露，而不通过 JMX 暴露。

你可以使用 [`@EndpointWebExtension`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/web/annotation/EndpointWebExtension.html) 和 [`@EndpointJmxExtension`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/jmx/annotation/EndpointJmxExtension.html) 编写特定于技术的扩展。
这些注解允许你提供特定于技术的操作来增强现有端点。
一个端点最多可以有一个每种类型的扩展。

最后，如果你需要访问特定于 Web 框架的功能，可以实现 servlet 或 Spring [`@Controller`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Controller.html) 和 [`@RestController`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/RestController.html) 端点，但代价是它们无法通过 JMX 或使用不同的 Web 框架访问。

### 接收输入 {#actuator.endpoints.implementing-custom.input}

端点上的操作通过其参数接收输入。
当通过 Web 暴露时，这些参数的值取自 URL 的查询参数和 JSON 请求体。
当通过 JMX 暴露时，参数映射到 MBean 操作的参数。
参数默认是必需的。
可以通过使用 JSpecify 的 [`@Nullable`](https://jspecify.dev/docs/api/org/jspecify/annotations/Nullable.html) 注解使它们成为可选的。
也支持 Kotlin 空安全。

你可以将 JSON 请求体中的每个根属性映射到端点的参数。
考虑以下 JSON 请求体：

```json
{
	"name": "test",
	"counter": 42
}
```

你可以使用它来调用接受 `String name` 和 `int counter` 参数的写入操作，如以下示例所示：

::: code-group
```java [Java]
@WriteOperation
public void updateData(String name, int counter) {
	// injects "test" and 42
}
```

```kotlin [Kotlin]
@WriteOperation
fun updateData(name: String?, counter: Int) {
	// injects "test" and 42
}
```
:::

::: tip 提示
因为端点是与技术无关的，所以方法签名中只能指定简单类型。
特别是，不支持声明具有定义 `name` 和 `counter` 属性的 [`CustomData`](https://javadoc.io/doc/org.liquibase/liquibase-core/5.0.4/liquibase/report/CustomData.html) 类型的单个参数。
:::

::: info 注意
要让输入映射到操作方法的参数，实现端点的 Java 代码应使用 `-parameters` 编译。
对于 Kotlin 代码，请查看 Spring Framework 参考的[建议](https://docs.spring.io/spring-framework/reference/7.0/languages/kotlin/classes-interfaces.html)。
如果你使用 Spring Boot 的 Gradle 插件或使用 Maven 和 `spring-boot-starter-parent`，这将自动发生。
:::

#### 输入类型转换 {#actuator.endpoints.implementing-custom.input.conversion}

如有必要，传递给端点操作方法的参数会自动转换为所需的类型。
在调用操作方法之前，通过 JMX 或 HTTP 接收的输入使用 [`ApplicationConversionService`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/convert/ApplicationConversionService.html) 实例以及任何带有 [`@EndpointConverter`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/EndpointConverter.html) 限定的 [`Converter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/convert/converter/Converter.html) 或 [`GenericConverter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/convert/converter/GenericConverter.html) Bean 转换为所需的类型。

### 自定义 Web 端点 {#actuator.endpoints.implementing-custom.web}

[`@Endpoint`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/Endpoint.html)、[`@WebEndpoint`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/web/annotation/WebEndpoint.html) 或 [`@EndpointWebExtension`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/web/annotation/EndpointWebExtension.html) 上的操作使用 Jersey、Spring MVC 或 Spring WebFlux 自动通过 HTTP 暴露。
如果 Jersey 和 Spring MVC 都可用，则使用 Spring MVC。

#### Web 端点请求谓词 {#actuator.endpoints.implementing-custom.web.request-predicates}

为 Web 暴露端点上的每个操作自动生成请求谓词。

#### 路径 {#actuator.endpoints.implementing-custom.web.path-predicates}

谓词的路径由端点的 ID 和 Web 暴露端点的基本路径确定。
默认基本路径是 `/actuator`。
例如，ID 为 `sessions` 的端点在谓词中使用 `/actuator/sessions` 作为其路径。

你可以通过使用 [`@Selector`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/Selector.html) 注解操作方法的一个或多个参数来进一步自定义路径。
这样的参数作为路径变量添加到路径谓词中。
当调用端点操作时，变量的值会传递给操作方法。
如果你想捕获所有剩余的路径元素，可以在最后一个参数上添加 `@Selector(Match=ALL_REMAINING)` 并使其成为与 `String[]` 转换兼容的类型。

#### HTTP 方法 {#actuator.endpoints.implementing-custom.web.method-predicates}

谓词的 HTTP 方法由操作类型确定，如下表所示：

| 操作 | HTTP 方法 |
| --- | --- |
| [`@ReadOperation`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/ReadOperation.html) | `GET` |
| [`@WriteOperation`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/WriteOperation.html) | `POST` |
| [`@DeleteOperation`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/DeleteOperation.html) | `DELETE` |

#### Consumes {#actuator.endpoints.implementing-custom.web.consumes-predicates}

对于使用请求体的 [`@WriteOperation`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/WriteOperation.html)（HTTP `POST`），谓词的 `consumes` 子句是 `application/vnd.spring-boot.actuator.v2+json, application/json`。
对于所有其他操作，`consumes` 子句为空。

#### Produces {#actuator.endpoints.implementing-custom.web.produces-predicates}

谓词的 `produces` 子句可以由 [`@DeleteOperation`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/DeleteOperation.html)、[`@ReadOperation`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/ReadOperation.html) 和 [`@WriteOperation`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/WriteOperation.html) 注解的 `produces` 属性确定。
该属性是可选的。
如果不使用，`produces` 子句会自动确定。

如果操作方法返回 `void` 或 [`Void`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/lang/Void.html)，`produces` 子句为空。
如果操作方法返回 [`Resource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/io/Resource.html)，`produces` 子句是 `application/octet-stream`。
对于所有其他操作，`produces` 子句是 `application/vnd.spring-boot.actuator.v2+json, application/json`。

#### Web 端点响应状态 {#actuator.endpoints.implementing-custom.web.response-status}

端点操作的默认响应状态取决于操作类型（读取、写入或删除）以及操作返回的内容（如果有）。

如果 [`@ReadOperation`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/ReadOperation.html) 返回值，响应状态将为 200（OK）。
如果不返回值，响应状态将为 404（Not Found）。

如果 [`@WriteOperation`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/WriteOperation.html) 或 [`@DeleteOperation`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/annotation/DeleteOperation.html) 返回值，响应状态将为 200（OK）。
如果不返回值，响应状态将为 204（No Content）。

如果在没有必需参数或参数无法转换为所需类型的情况下调用操作，则不会调用操作方法，响应状态将为 400（Bad Request）。

#### Web 端点范围请求 {#actuator.endpoints.implementing-custom.web.range-requests}

你可以使用 HTTP 范围请求来请求 HTTP 资源的一部分。
使用 Spring MVC 或 Spring Web Flux 时，返回 [`Resource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/io/Resource.html) 的操作自动支持范围请求。

::: info 注意
使用 Jersey 时不支持范围请求。
:::

#### Web 端点安全性 {#actuator.endpoints.implementing-custom.web.security}

Web 端点或特定于 Web 的端点扩展上的操作可以接收当前的 [`Principal`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/security/Principal.html) 或 [`SecurityContext`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/SecurityContext.html) 作为方法参数。
前者通常与 [`@Nullable`](https://jspecify.dev/docs/api/org/jspecify/annotations/Nullable.html) 结合使用，为已认证和未认证的用户提供不同的行为。
后者通常用于通过其 `isUserInRole(String)` 方法执行授权检查。

## 健康信息 {#actuator.endpoints.health}

你可以使用健康信息来检查正在运行的应用程序的状态。
监控软件经常使用它来在生产系统出现故障时向某人发出警报。
`health` 端点暴露的信息取决于 `management.endpoint.health.show-details` 和 `management.endpoint.health.show-components` 属性，这些属性可以配置为以下值之一：

| 名称 | 描述 |
| --- | --- |
| `never` | 从不显示详情。 |
| `when-authorized` | 仅向授权用户显示详情。可以使用 `management.endpoint.health.roles` 配置授权角色。 |
| `always` | 向所有用户显示详情。 |

默认值是 `never`。
当用户拥有端点角色中的一个或多个时，该用户被视为已授权。
如果端点没有配置角色（默认），所有经过身份验证的用户都被视为已授权。
你可以使用 `management.endpoint.health.roles` 属性配置角色。

::: info 注意
如果你已保护应用程序并希望使用 `always`，你的安全配置必须允许已认证和未认证的用户访问健康端点。
:::

健康信息从 [`HealthContributorRegistry`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/registry/HealthContributorRegistry.html) 的内容中收集（默认情况下，包括在 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 中定义的所有 [`HealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthContributor.html) 实例）。
Spring Boot 包含许多自动配置的 [`HealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthContributor.html) Bean，你也可以编写自己的。

[`HealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthContributor.html) 可以是 [`HealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthIndicator.html) 或 [`CompositeHealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/CompositeHealthContributor.html)。
[`HealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthIndicator.html) 提供实际的健康信息，包括 [`Status`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/Status.html)。
[`CompositeHealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/CompositeHealthContributor.html) 提供其他 [`HealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthContributor.html) 实例的组合。
组合在一起，贡献者形成一个树结构来表示整体系统健康状况。

默认情况下，最终的系统健康状况由 [`StatusAggregator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/actuate/endpoint/StatusAggregator.html) 派生，它根据有序的状态列表对每个 [`HealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthIndicator.html) 的状态进行排序。
排序列表中的第一个状态用作整体健康状态。
如果没有 [`HealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthIndicator.html) 返回 [`StatusAggregator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/actuate/endpoint/StatusAggregator.html) 已知的状态，则使用 `UNKNOWN` 状态。

::: tip 提示
你可以使用 [`HealthContributorRegistry`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/registry/HealthContributorRegistry.html) 在运行时注册和取消注册健康指示器。
:::

### 自动配置的 HealthIndicator {#actuator.endpoints.health.auto-configured-health-indicators}

在适当的情况下，Spring Boot 会自动配置下表中列出的 [`HealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthIndicator.html) Bean。
你也可以通过配置 `management.health.key.enabled` 来启用或禁用选定的指示器，其中 `key` 在下表中列出：

| 键 | 名称 | 描述 |
| --- | --- | --- |
| `cassandra` | [`CassandraDriverHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/cassandra/health/CassandraDriverHealthIndicator.html) | 检查 Cassandra 数据库是否正常运行。 |
| `couchbase` | [`CouchbaseHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/couchbase/health/CouchbaseHealthIndicator.html) | 检查 Couchbase 集群是否正常运行。 |
| `db` | [`DataSourceHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jdbc/health/DataSourceHealthIndicator.html) | 检查是否可以获取到 [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 的连接。 |
| `diskspace` | [`DiskSpaceHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/application/DiskSpaceHealthIndicator.html) | 检查磁盘空间不足。 |
| `elasticsearch` | [`ElasticsearchRestClientHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/elasticsearch/health/ElasticsearchRestClientHealthIndicator.html) | 检查 Elasticsearch 集群是否正常运行。 |
| `hazelcast` | [`HazelcastHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/hazelcast/health/HazelcastHealthIndicator.html) | 检查 Hazelcast 服务器是否正常运行。 |
| `jms` | [`JmsHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jms/health/JmsHealthIndicator.html) | 检查 JMS broker 是否正常运行。 |
| `ldap` | [`LdapHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ldap/health/LdapHealthIndicator.html) | 检查 LDAP 服务器是否正常运行。 |
| `mail` | [`MailHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/mail/health/MailHealthIndicator.html) | 检查邮件服务器是否正常运行。 |
| `mongodb` | [`MongoHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/mongodb/health/MongoHealthIndicator.html) | 检查 Mongo 数据库是否正常运行。 |
| `neo4j` | [`Neo4jHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/neo4j/health/Neo4jHealthIndicator.html) | 检查 Neo4j 数据库是否正常运行。 |
| `ping` | [`PingHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/PingHealthIndicator.html) | 始终响应 `UP`。 |
| `rabbit` | [`RabbitHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/amqp/health/RabbitHealthIndicator.html) | 检查 Rabbit 服务器是否正常运行。 |
| `redis` | [`DataRedisHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/redis/health/DataRedisHealthIndicator.html) | 检查 Redis 服务器是否正常运行。 |
| `ssl` | [`SslHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/application/SslHealthIndicator.html) | 检查 SSL 证书是否正常。 |

::: tip 提示
你可以通过设置 `management.health.defaults.enabled` 属性来禁用所有这些指示器。
:::

::: tip 提示
`ssl` [`HealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthIndicator.html) 有一个名为 `management.health.ssl.certificate-validity-warning-threshold` 的"警告阈值"属性。
你可以使用此阈值为自己提供足够的提前时间来轮换即将过期的证书。
如果 SSL 证书将在此阈值定义的期限内失效，[`HealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthIndicator.html) 将在其响应的详情部分报告此信息，其中 `details.validChains.certificates.[*].validity.status` 的值将为 `WILL_EXPIRE_SOON`。
:::

默认启用其他 [`HealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthIndicator.html) Bean：

| 键 | 名称 | 描述 |
| --- | --- | --- |
| `livenessstate` | [`LivenessStateHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/application/LivenessStateHealthIndicator.html) | 暴露”Liveness”应用程序可用性状态。 |
| `readinessstate` | [`ReadinessStateHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/application/ReadinessStateHealthIndicator.html) | 暴露”Readiness”应用程序可用性状态。 |

这些可以通过使用 `management.endpoint.health.probes.enabled` 配置属性来禁用。

### 编写自定义 HealthIndicator {#actuator.endpoints.health.writing-custom-health-indicators}

你可以注册实现HealthIndicator接口的Spring beans来提供自定义健康信息。你需要实现`health()`方法，并返回一个[`Health`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/Health.html)响应，该响应需要包含一个`status`和其他用于展示的详情。

::: code-group
```java [Java]
import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.HealthIndicator;
import org.springframework.stereotype.Component;

@Component
public class MyHealthIndicator implements HealthIndicator {

	@Override
	public Health health() {
		int errorCode = check();
		if (errorCode != 0) {
			return Health.down().withDetail("Error Code", errorCode).build();
		}
		return Health.up().build();
	}

	private int check() {
		// perform some specific health check
		return /**/ 0;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.health.contributor.Health
import org.springframework.boot.health.contributor.HealthIndicator
import org.springframework.stereotype.Component

@Component
class MyHealthIndicator : HealthIndicator {

	override fun health(): Health {
		val errorCode = check()
		if (errorCode != 0) {
			return Health.down().withDetail("Error Code", errorCode).build()
		}
		return Health.up().build()
	}

	private fun check(): Int {
		// perform some specific health check
		return  /**/ 0
	}

}
```
:::

::: info NOTE
对于给定[`HealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthIndicator.html)的标识是bean name去掉[`HealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthIndicator.html)后缀剩下的部分。在以上示例中，可以在`my`的实体中获取健康信息。
:::

::: tip 提示
健康指示器通常通过 HTTP 调用，需要在任何连接超时之前响应。
Spring Boot 将为任何响应时间超过 10 秒的健康指示器记录警告消息。
如果你想配置此阈值，可以使用 `management.endpoint.health.logging.slow-indicator-threshold` 属性。
:::

除了 Spring Boot 预定义的 [`Status`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/Status.html) 类型之外，[`Health`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/Health.html) 可以返回表示新系统状态的自定义 [`Status`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/Status.html)。
在这种情况下，你还需要提供 [`StatusAggregator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/actuate/endpoint/StatusAggregator.html) 接口的自定义实现，或者必须使用 `management.endpoint.health.status.order` 配置属性配置默认实现。

例如，假设一个新的，代码为`FATAL`的[`Status`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/Status.html)被用于你的一个[`HealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthIndicator.html)实现中。为了配置严重性级别，你需要将以下配置添加到application属性文件中：

::: code-group
```properties [Properties]
management.endpoint.health.status.order=fatal,down,out-of-service,unknown,up
```

```yaml [YAML]
management:
  endpoint:
    health:
      status:
        order: "fatal,down,out-of-service,unknown,up"
```
:::

响应中的 HTTP 状态码反映整体健康状态。
默认情况下，`OUT_OF_SERVICE` 和 `DOWN` 映射到 503。
任何未映射的健康状态，包括 `UP`，映射到 200。
如果你通过 HTTP 访问健康端点，你可能还想注册自定义状态映射。
配置自定义映射会禁用 `DOWN` 和 `OUT_OF_SERVICE` 的默认映射。
如果你想保留默认映射，必须在任何自定义映射旁边显式配置它们。
例如，以下属性将 `FATAL` 映射到 503（服务不可用）并保留 `DOWN` 和 `OUT_OF_SERVICE` 的默认映射：

::: code-group
```properties [Properties]
management.endpoint.health.status.http-mapping.down=503
management.endpoint.health.status.http-mapping.fatal=503
management.endpoint.health.status.http-mapping.out-of-service=503
```

```yaml [YAML]
management:
  endpoint:
    health:
      status:
        http-mapping:
          down: 503
          fatal: 503
          out-of-service: 503
```
:::

::: tip 提示
如果你需要更多控制，可以定义自己的 [`HttpCodeStatusMapper`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/actuate/endpoint/HttpCodeStatusMapper.html) Bean。
:::

下表显示了内置状态的默认状态映射：

| 状态 | 映射 |
| --- | --- |
| `DOWN` | `SERVICE_UNAVAILABLE`（`503`） |
| `OUT_OF_SERVICE` | `SERVICE_UNAVAILABLE`（`503`） |
| `UP` | 默认无映射，因此 HTTP 状态为 `200` |
| `UNKNOWN` | 默认无映射，因此 HTTP 状态为 `200` |

### 响应式健康指示器 {#actuator.endpoints.health.reactive-health-indicators}

对于响应式应用程序，例如使用 Spring WebFlux 的应用程序，[`ReactiveHealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/ReactiveHealthContributor.html) 提供了一个非阻塞的获取应用程序健康状况的契约。
与传统的 [`HealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthContributor.html) 类似，健康信息从 [`ReactiveHealthContributorRegistry`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/registry/ReactiveHealthContributorRegistry.html) 的内容中收集（默认情况下，包括在 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 中定义的所有 [`HealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthContributor.html) 和 [`ReactiveHealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/ReactiveHealthContributor.html) 实例）。
不检查响应式 API 的常规 [`HealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthContributor.html) 实例在弹性调度器上执行。

::: tip 提示
在响应式应用程序中，你应该使用 [`ReactiveHealthContributorRegistry`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/registry/ReactiveHealthContributorRegistry.html) 在运行时注册和取消注册健康指示器。
如果你需要注册常规的 [`HealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthContributor.html)，你应该用 `ReactiveHealthContributor#adapt` 包装它。
:::

要从响应式 API 提供自定义健康信息，你可以注册实现 [`ReactiveHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/ReactiveHealthIndicator.html) 接口的 Spring Bean。
以下代码显示了一个示例 [`ReactiveHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/ReactiveHealthIndicator.html) 实现：

::: code-group
```java [Java]
import reactor.core.publisher.Mono;

import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.ReactiveHealthIndicator;
import org.springframework.stereotype.Component;

@Component
public class MyReactiveHealthIndicator implements ReactiveHealthIndicator {

	@Override
	public Mono<Health> health() {
		return doHealthCheck().onErrorResume((exception) ->
			Mono.just(new Health.Builder().down(exception).build()));
	}

	private Mono<Health> doHealthCheck() {
		// perform some specific health check
		return /**/ null;
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.health.contributor.Health
import org.springframework.boot.health.contributor.ReactiveHealthIndicator
import org.springframework.stereotype.Component
import reactor.core.publisher.Mono

@Component
class MyReactiveHealthIndicator : ReactiveHealthIndicator {

	override fun health(): Mono<Health> {
		return doHealthCheck().onErrorResume { exception: Throwable ->
			Mono.just(Health.Builder().down(exception).build())
		}
	}

	private fun doHealthCheck(): Mono<Health> {
		// perform some specific health check
		return  /**/ Mono.empty()
	}

}
```
:::

::: tip 提示
要自动处理错误，请考虑从 [`AbstractReactiveHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/AbstractReactiveHealthIndicator.html) 扩展。
:::

### 自动配置的 ReactiveHealthIndicator {#actuator.endpoints.health.auto-configured-reactive-health-indicators}

在适当的情况下，Spring Boot 会自动配置以下 [`ReactiveHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/ReactiveHealthIndicator.html) Bean：

| 键 | 名称 | 描述 |
| --- | --- | --- |
| `cassandra` | [`CassandraDriverReactiveHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/cassandra/health/CassandraDriverReactiveHealthIndicator.html) | 检查 Cassandra 数据库是否正常运行。 |
| `couchbase` | [`CouchbaseReactiveHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/couchbase/health/CouchbaseReactiveHealthIndicator.html) | 检查 Couchbase 集群是否正常运行。 |
| `elasticsearch` | [`DataElasticsearchReactiveHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/elasticsearch/health/DataElasticsearchReactiveHealthIndicator.html) | 检查 Elasticsearch 集群是否正常运行。 |
| `mongodb` | [`MongoReactiveHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/mongodb/health/MongoReactiveHealthIndicator.html) | 检查 Mongo 数据库是否正常运行。 |
| `neo4j` | [`Neo4jReactiveHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/neo4j/health/Neo4jReactiveHealthIndicator.html) | 检查 Neo4j 数据库是否正常运行。 |
| `r2dbc` | [`ConnectionFactoryHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/r2dbc/health/ConnectionFactoryHealthIndicator.html) | 检查是否可以获取到 [`ConnectionFactory`](https://r2dbc.io/spec/1.0.0.RELEASE/api/io/r2dbc/spi/ConnectionFactory.html) 的连接。 |
| `redis` | [`DataRedisReactiveHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/data/redis/health/DataRedisReactiveHealthIndicator.html) | 检查 Redis 服务器是否正常运行。 |

::: tip 提示
如有必要，响应式指示器会替换常规指示器。
此外，任何未显式处理的 [`HealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthIndicator.html) 都会自动包装。
:::

### 健康组 {#actuator.endpoints.health.groups}

有时将健康指示器组织成组以用于不同目的很有用。

要创建健康指示器组，你可以使用 `management.endpoint.health.group.<name>` 属性并指定要 `include` 或 `exclude` 的健康指示器 ID 列表。
例如，要创建一个仅包含数据库指示器的组，你可以定义以下内容：

::: code-group
```properties [Properties]
management.endpoint.health.group.custom.include=db
```

```yaml [YAML]
management:
  endpoint:
    health:
      group:
        custom:
          include: "db"
```
:::

然后你可以通过访问 `http://localhost:8080/actuator/health/custom` 来检查结果。

类似地，要创建一个从组中排除数据库指示器并包含所有其他指示器的组，你可以定义以下内容：

::: code-group
```properties [Properties]
management.endpoint.health.group.custom.exclude=db
```

```yaml [YAML]
management:
  endpoint:
    health:
      group:
        custom:
          exclude: "db"
```
:::

默认情况下，如果健康组包含或排除不存在的健康指示器，启动将失败。
要禁用此行为，请将 `management.endpoint.health.validate-group-membership` 设置为 `false`。

默认情况下，组继承与系统健康相同的 [`StatusAggregator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/actuate/endpoint/StatusAggregator.html) 和 [`HttpCodeStatusMapper`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/actuate/endpoint/HttpCodeStatusMapper.html) 设置。
但是，你也可以在每个组的基础上定义这些设置。
如果需要，你还可以覆盖 `show-details` 和 `roles` 属性：

::: code-group
```properties [Properties]
management.endpoint.health.group.custom.show-details=when-authorized
management.endpoint.health.group.custom.roles=admin
management.endpoint.health.group.custom.status.order=fatal,up
management.endpoint.health.group.custom.status.http-mapping.fatal=500
management.endpoint.health.group.custom.status.http-mapping.out-of-service=500
```

```yaml [YAML]
management:
  endpoint:
    health:
      group:
        custom:
          show-details: "when-authorized"
          roles: "admin"
          status:
            order: "fatal,up"
            http-mapping:
              fatal: 500
              out-of-service: 500
```
:::

::: tip 提示
如果你需要注册自定义的 [`StatusAggregator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/actuate/endpoint/StatusAggregator.html) 或 [`HttpCodeStatusMapper`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/actuate/endpoint/HttpCodeStatusMapper.html) Bean 以供组使用，可以使用 `@Qualifier("groupname")`。
:::

健康组还可以包含/排除 [`CompositeHealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/CompositeHealthContributor.html)。
你也可以只包含/排除 [`CompositeHealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/CompositeHealthContributor.html) 的某个特定组件。
这可以通过使用组件的完全限定名称来完成，如下所示：

```properties
management.endpoint.health.group.custom.include="test/primary"
management.endpoint.health.group.custom.exclude="test/primary/b"
```

在上面的示例中，`custom` 组将包含名为 `primary` 的 [`HealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthContributor.html)，它是组合 `test` 的一个组件。
这里，`primary` 本身也是一个组合，名为 `b` 的 [`HealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthContributor.html) 将从 `custom` 组中排除。

健康组可以在主端口或管理端口上的附加路径上提供。
这在 Kubernetes 等云环境中很有用，在这些环境中，出于安全目的，为 actuator 端点使用单独的管理端口是很常见的。
使用单独的端口可能导致不可靠的健康检查，因为即使健康检查成功，主应用程序也可能无法正常工作。
可以为健康组配置附加路径，如下所示：

```properties
management.endpoint.health.group.live.additional-path="server:/healthz"
```

这将使 `live` 健康组在主服务器端口的 `/healthz` 上可用。
前缀是必需的，必须是 `server:`（代表主服务器端口）或 `management:`（代表管理端口，如果已配置）。
路径必须是单个路径段。

### DataSource 健康检查 {#actuator.endpoints.health.datasource}

[`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) 健康指示器显示标准数据源和路由数据源 Bean 的健康状态。
路由数据源的健康状态包括其每个目标数据源的健康状态。
在健康端点的响应中，路由数据源的每个目标都使用其路由键命名。
如果你不想在指示器的输出中包含路由数据源，请将 `management.health.db.ignore-routing-data-sources` 设置为 `true`。

## Kubernetes 探针 {#actuator.endpoints.kubernetes-probes}

部署在 Kubernetes 上的应用程序可以通过[容器探针](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#container-probes)提供有关其内部状态的信息。
根据[你的 Kubernetes 配置](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/)，kubelet 会调用这些探针并对结果做出反应。

默认情况下，Spring Boot 管理你的[应用程序可用性](/spring/spring-boot/reference/features/spring-application#features.spring-application.application-availability)状态。
如果部署在 Kubernetes 环境中，actuator 会从 [`ApplicationAvailability`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/availability/ApplicationAvailability.html) 接口收集”Liveness”和”Readiness”信息，并在专用的[健康指示器](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.health.auto-configured-health-indicators)中使用该信息：[`LivenessStateHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/application/LivenessStateHealthIndicator.html) 和 [`ReadinessStateHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/application/ReadinessStateHealthIndicator.html)。
这些指示器显示在全局健康端点（`”/actuator/health”`）上。
它们还通过使用[健康组](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.health.groups)作为单独的 HTTP 探针公开：`”/actuator/health/liveness”` 和 `”/actuator/health/readiness”`。

然后你可以使用以下端点信息配置你的 Kubernetes 基础设施：

```yaml
livenessProbe:
  httpGet:
    path: "/actuator/health/liveness"
    port: <actuator-port>
  failureThreshold: ...
  periodSeconds: ...

readinessProbe:
  httpGet:
    path: "/actuator/health/readiness"
    port: <actuator-port>
  failureThreshold: ...
  periodSeconds: ...
```

::: info 注意
`<actuator-port>` 应设置为 actuator 端点可用的端口。
它可以是主 Web 服务器端口，或者如果已设置 `"management.server.port"` 属性，则为单独的管理端口。
:::

这些健康组会自动启用。
你可以使用 `management.endpoint.health.probes.enabled` 配置属性来禁用它们。

::: info 注意
如果应用程序启动时间超过配置的 liveness 周期，Kubernetes [建议使用 `"startupProbe"` 作为可能的解决方案](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#when-should-you-use-a-startup-probe)。
一般来说，这里不一定需要 `"startupProbe"`，因为 `"readinessProbe"` 在所有启动任务完成之前都会失败。
这意味着你的应用程序在准备就绪之前不会接收流量。
但是，如果你的应用程序启动时间很长，请考虑[配置一个 `"startupProbe"`](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/#define-startup-probes)，使用 liveness HTTP 探针来确保 Kubernetes 不会在应用程序启动过程中将其终止。
有关[探针在应用程序生命周期中的行为方式](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.kubernetes-probes.lifecycle)，请参阅相关部分。
:::

如果你的 Actuator 端点部署在单独的管理上下文中，这些端点不会使用与主应用程序相同的 Web 基础设施（端口、连接池、框架组件）。
在这种情况下，即使主应用程序无法正常工作（例如，它无法接受新连接），探针检查也可能成功。
因此，最好将 `liveness` 和 `readiness` 健康组在主服务器端口上可用。
这可以通过设置以下属性来完成：

```properties
management.endpoint.health.probes.add-additional-paths=true
```

这将使 `liveness` 组在主服务器端口的 `/livez` 可用，`readiness` 组在 `/readyz` 可用。
可以使用每个组的 `additional-path` 属性自定义路径，详情请参阅[健康组](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.health.groups)。

### 使用 Kubernetes 探针检查外部状态 {#actuator.endpoints.kubernetes-probes.external-state}

Actuator 将”liveness”和”readiness”探针配置为健康组。
这意味着所有[健康组功能](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.health.groups)都可用于它们。
例如，你可以配置额外的健康指示器：

::: code-group
```properties [Properties]
management.endpoint.health.group.readiness.include=readinessState,customCheck
```

```yaml [YAML]
management:
  endpoint:
    health:
      group:
        readiness:
          include: "readinessState,customCheck"
```
:::

默认情况下，Spring Boot 不会将其他健康指示器添加到这些组中。

“liveness”探针不应该依赖外部系统的健康检查。
如果[应用程序的 liveness 状态](/spring/spring-boot/reference/features/spring-application#features.spring-application.application-availability.liveness)出现问题，Kubernetes 会尝试通过重启应用程序实例来解决该问题。
这意味着如果外部系统（例如数据库、Web API 或外部缓存）发生故障，Kubernetes 可能会重启所有应用程序实例并导致级联故障。

对于”readiness”探针，检查外部系统的选择必须由应用程序开发人员仔细考虑。
因此，Spring Boot 不会在 readiness 探针中包含任何额外的健康检查。
如果[应用程序实例的 readiness 状态](/spring/spring-boot/reference/features/spring-application#features.spring-application.application-availability.readiness)为未就绪，Kubernetes 不会将流量路由到该实例。
某些外部系统可能不被应用程序实例共享，在这种情况下它们可以包含在 readiness 探针中。
其他外部系统可能对应用程序不是必需的（应用程序可能有熔断器和降级方案），在这种情况下它们绝对不应该被包含。
不幸的是，被所有应用程序实例共享的外部系统是很常见的，你必须做出判断：将其包含在 readiness 探针中并预期在外部服务宕机时应用程序将停止服务，或者将其排除并在更高层处理故障，也许通过在调用方使用熔断器。

::: info 注意
如果应用程序的所有实例都未就绪，`type=ClusterIP` 或 `NodePort` 的 Kubernetes Service 不会接受任何传入连接。
不会有 HTTP 错误响应（503 等），因为没有连接。
`type=LoadBalancer` 的服务可能会也可能不会接受连接，这取决于提供商。
具有显式 [ingress](https://kubernetes.io/docs/concepts/services-networking/ingress/) 的服务也会以取决于实现的方式响应——ingress 服务本身必须决定如何处理来自下游的连接被拒绝。
在负载均衡器和 ingress 的情况下，HTTP 503 是很可能的。
:::

此外，如果应用程序使用 Kubernetes [自动伸缩](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/)，它可能会对从负载均衡器中移除的应用程序做出不同的反应，这取决于其自动伸缩器配置。

### 应用程序生命周期和探针状态 {#actuator.endpoints.kubernetes-probes.lifecycle}

Kubernetes 探针支持的一个重要方面是它与应用程序生命周期的一致性。
[`AvailabilityState`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/availability/AvailabilityState.html)（即应用程序的内存中内部状态）
与实际探针（暴露该状态）之间存在显著差异。
根据应用程序生命周期的阶段，探针可能不可用。

Spring Boot 在[启动和关闭期间发布应用程序事件](/spring/spring-boot/reference/features/spring-application#features.spring-application.application-events-and-listeners)，
探针可以监听这些事件并暴露 [`AvailabilityState`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/availability/AvailabilityState.html) 信息。

下表显示了不同阶段的 [`AvailabilityState`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/availability/AvailabilityState.html) 和 HTTP 连接器的状态。

当 Spring Boot 应用程序启动时：

| 启动阶段 | LivenessState | ReadinessState | HTTP 服务器 | 备注 |
| --- | --- | --- | --- | --- |
| 正在启动 | `BROKEN` | `REFUSING_TRAFFIC` | 未启动 | Kubernetes 检查"liveness"探针，如果花费时间过长则重启应用程序。 |
| 已启动 | `CORRECT` | `REFUSING_TRAFFIC` | 拒绝请求 | 应用程序上下文已刷新。应用程序执行启动任务，尚未接收流量。 |
| 就绪 | `CORRECT` | `ACCEPTING_TRAFFIC` | 接受请求 | 启动任务已完成。应用程序正在接收流量。 |

当 Spring Boot 应用程序关闭时：

| 关闭阶段 | Liveness State | Readiness State | HTTP 服务器 | 备注 |
| --- | --- | --- | --- | --- |
| 运行中 | `CORRECT` | `ACCEPTING_TRAFFIC` | 接受请求 | 已请求关闭。 |
| 优雅关闭 | `CORRECT` | `REFUSING_TRAFFIC` | 拒绝新请求 | 如果启用，[优雅关闭会处理进行中的请求](/spring/spring-boot/reference/web/graceful-shutdown)。HTTP 探针也停止接受流量，因此可用性状态在外部不易获得。 |
| 关闭完成 | N/A | N/A | 服务器已关闭 | 应用程序上下文已关闭，应用程序已关闭。 |

::: tip 提示
有关 Kubernetes 部署的更多信息，请参阅 [Kubernetes 容器生命周期](/spring/spring-boot/how-to/deployment/cloud#howto.deployment.cloud.kubernetes.container-lifecycle)。
特别是，它描述了如何使用 `preStop` 钩子，在 Kubernetes 终止应用程序之前给它时间优雅关闭。
:::

## 应用信息 {#actuator.endpoints.info}

应用信息暴露从在你的 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 中定义的所有 [`InfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/InfoContributor.html) Bean 中收集的各种信息。
Spring Boot 包含许多自动配置的 [`InfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/InfoContributor.html) Bean，你也可以编写自己的。

### 自动配置的InfoContributors {#actuator.endpoints.info.auto-configured-info-contributors}

在适当的情况下，Spring 会自动配置以下 [`InfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/InfoContributor.html) Bean：

| ID | 名称 | 描述 | 前提条件 |
| --- | --- | --- | --- |
| `build` | [`BuildInfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/BuildInfoContributor.html) | 暴露构建信息。 | 存在 `META-INF/build-info.properties` 资源。 |
| `env` | [`EnvironmentInfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/EnvironmentInfoContributor.html) | 暴露 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 中名称以 `info.` 开头的任何属性。 | 无。 |
| `git` | [`GitInfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/GitInfoContributor.html) | 暴露 git 信息。 | 存在 `git.properties` 资源。 |
| `java` | [`JavaInfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/JavaInfoContributor.html) | 暴露 Java 运行时信息。 | 无。 |
| `os` | [`OsInfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/OsInfoContributor.html) | 暴露操作系统信息。 | 无。 |
| `process` | [`ProcessInfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/ProcessInfoContributor.html) | 暴露进程信息。 | 无。 |
| `ssl` | [`SslInfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/SslInfoContributor.html) | 暴露 SSL 证书信息。 | 已配置 [SSL Bundle](/spring/spring-boot/reference/features/ssl#features.ssl.bundles)。 |

每个贡献者是否启用由其 `management.info.<id>.enabled` 属性控制。
不同的贡献者对此属性有不同的默认值，具体取决于它们的前提条件和暴露的信息性质。

由于没有指示应该启用它们的前提条件，`env`、`java`、`os` 和 `process` 贡献者默认是禁用的。`ssl` 贡献者的前提条件是已配置 [SSL Bundle](/spring/spring-boot/reference/features/ssl#features.ssl.bundles)，但它默认也是禁用的。
可以通过将其 `management.info.<id>.enabled` 属性设置为 `true` 来启用它们。

`build` 和 `git` 信息贡献者默认是启用的。
可以通过将其 `management.info.<id>.enabled` 属性设置为 `false` 来禁用它们。
或者，要禁用所有通常默认启用的贡献者，请将 `management.info.defaults.enabled` 属性设置为 `false`。

### 自定义应用info信息 {#actuator.endpoints.info.custom-application-information}

当 `env` 贡献者启用时，你可以通过设置 `info.*` Spring 属性来自定义 `info` 端点暴露的数据。
`info` 键下的所有 [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 属性都会自动暴露。
例如，你可以将以下设置添加到 `application.properties` 文件中：

::: code-group
```properties [Properties]
info.app.encoding=UTF-8
info.app.java.source=17
info.app.java.target=17
```

```yaml [YAML]
info:
  app:
    encoding: "UTF-8"
    java:
      source: "17"
      target: "17"
```
:::

:::: tip 提示
你也可以在[构建时展开 info 属性](/spring/spring-boot/how-to/properties-and-configuration#howto.properties-and-configuration.expand-properties)，而不是硬编码这些值。

假设你使用 Maven，你可以将前面的示例重写如下：

::: code-group
```properties [Properties]
info.app.encoding=@project.build.sourceEncoding@
info.app.java.source=@java.version@
info.app.java.target=@java.version@
```

```yaml [YAML]
info:
  app:
    encoding: "@project.build.sourceEncoding@"
    java:
      source: "@java.version@"
      target: "@java.version@"
```
:::
::::

### Git提交信息 {#actuator.endpoints.info.git-commit-information}

`info` 端点的另一个有用功能是能够在项目构建时发布有关 `git` 源代码仓库状态的信息。
如果 [`GitProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/info/GitProperties.html) Bean 可用，你可以使用 `info` 端点暴露这些属性。

::: tip TIP
如果classpath根目录存在`git.properties`文件，Spring Boot将自动配置[`GitProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/info/GitProperties.html) bean。查看[Generate git information](/spring/spring-boot/how-to/build#howto.build.generate-git-info)获取更多详细信息。
:::

默认情况下，端点暴露 `git.branch`、`git.commit.id` 和 `git.commit.time` 属性（如果存在）。
如果你不希望端点响应中包含这些属性中的任何一个，需要将它们从 `git.properties` 文件中排除。
如果你想显示完整的 git 信息（即 `git.properties` 的完整内容），请使用 `management.info.git.mode` 属性，如下所示：

::: code-group
```properties [Properties]
management.info.git.mode=full
```

```yaml [YAML]
management:
  info:
    git:
      mode: "full"
```
:::

要完全禁用 `info` 端点的 git 提交信息，请将 `management.info.git.enabled` 属性设置为 `false`，如下所示：

::: code-group
```properties [Properties]
management.info.git.enabled=false
```

```yaml [YAML]
management:
  info:
    git:
      enabled: false
```
:::

### 构建信息 {#actuator.endpoints.info.build-information}

如果 [`BuildProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/info/BuildProperties.html) Bean 可用，`info` 端点还可以发布有关你的构建的信息。
如果类路径中存在 `META-INF/build-info.properties` 文件，就会发生这种情况。

::: tip 提示
Maven 和 Gradle 插件都可以生成该文件。
有关更多详情，请参阅[生成构建信息](/spring/spring-boot/how-to/build#howto.build.generate-info)。
:::

### Java 信息 {#actuator.endpoints.info.java-information}

`info` 端点发布有关你的 Java 运行时环境的信息，有关更多详情，请参阅 [`JavaInfo`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/info/JavaInfo.html)。

### 操作系统信息 {#actuator.endpoints.info.os-information}

`info` 端点发布有关你的操作系统的信息，有关更多详情，请参阅 [`OsInfo`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/info/OsInfo.html)。

### 进程信息 {#actuator.endpoints.info.process-information}

`info` 端点发布有关你的进程的信息，有关更多详情，请参阅 [`ProcessInfo`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/info/ProcessInfo.html)。

### SSL 信息 {#actuator.endpoints.info.ssl-information}

`info` 端点发布有关你的 SSL 证书的信息（通过 [SSL Bundles](/spring/spring-boot/reference/features/ssl#features.ssl.bundles) 配置），有关更多详情，请参阅 [`SslInfo`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/info/SslInfo.html)。

### 编写自定义的InfoContributors {#actuator.endpoints.info.writing-custom-info-contributors}

要提供自定义应用信息，你可以注册实现 [`InfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/InfoContributor.html) 接口的 Spring Bean。

以下示例贡献了一个带有单个值的 `example` 条目：

::: code-group
```java [Java]
import java.util.Collections;

import org.springframework.boot.actuate.info.Info;
import org.springframework.boot.actuate.info.InfoContributor;
import org.springframework.stereotype.Component;

@Component
public class MyInfoContributor implements InfoContributor {

	@Override
	public void contribute(Info.Builder builder) {
		builder.withDetail("example", Collections.singletonMap("key", "value"));
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.actuate.info.Info
import org.springframework.boot.actuate.info.InfoContributor
import org.springframework.stereotype.Component
import java.util.Collections

@Component
class MyInfoContributor : InfoContributor {

	override fun contribute(builder: Info.Builder) {
		builder.withDetail("example", Collections.singletonMap("key", "value"))
	}

}
```
:::

如果点击`info`端点，你应该可以看到包含以下实体的响应：

```json
{
	"example": {
		"key" : "value"
	}
}
```

## 软件物料清单 (SBOM) {#actuator.endpoints.sbom}

`sbom` 端点暴露[软件物料清单](https://en.wikipedia.org/wiki/Software_supply_chain)。
CycloneDX SBOM 可以自动检测，但其他格式也可以手动配置。

`sbom` actuator 端点将暴露一个名为"application"的 SBOM，它描述了你的应用程序的内容。

::: tip 提示
要在项目构建时自动生成 CycloneDX SBOM，请参阅[生成 CycloneDX SBOM](/spring/spring-boot/how-to/build#howto.build.generate-cyclonedx-sbom) 部分。
:::

### 其他 SBOM 格式 {#actuator.endpoints.sbom.other-formats}

如果你想以不同的格式发布 SBOM，有一些可用的配置属性。

配置属性 `management.endpoint.sbom.application.location` 设置应用程序 SBOM 的位置。
例如，将其设置为 `classpath:sbom.json` 将使用类路径上 `/sbom.json` 资源的内容。

CycloneDX、SPDX 和 Syft 格式的 SBOM 的媒体类型会自动检测。
要覆盖自动检测的媒体类型，请使用配置属性 `management.endpoint.sbom.application.media-type`。

### 额外的 SBOM {#actuator.endpoints.sbom.additional}

actuator 端点可以处理多个 SBOM。
要添加 SBOM，请使用配置属性 `management.endpoint.sbom.additional`，如以下示例所示：

::: code-group
```properties [Properties]
management.endpoint.sbom.additional.system.location=optional:file:/system.spdx.json
management.endpoint.sbom.additional.system.media-type=application/spdx+json
```

```yaml [YAML]
management:
  endpoint:
    sbom:
      additional:
        system:
          location: "optional:file:/system.spdx.json"
          media-type: "application/spdx+json"
```
:::

这将添加一个名为"system"的 SBOM，它存储在 `/system.spdx.json` 中。
如果文件不存在，可以使用 `optional:` 前缀来防止启动失败。
