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

::: info NOTE
The `management.endpoint.<name>` prefix uniquely identifies the endpoint that is being configured.
:::

## Sanitize Sensitive Values {#actuator.endpoints.sanitization}

Information returned by the `/env`, `/configprops` and `/quartz` endpoints can be sensitive, so by default values are always fully sanitized (replaced by `******`).

Values can only be viewed in an unsanitized form when:

- The `show-values` property has been set to something other than `never`
- No custom [`SanitizingFunction`](/spring/spring-boot/how-to/actuator#howto.actuator.customizing-sanitization) beans apply

The `show-values` property can be configured for sanitizable endpoints to one of the following values:

- `never`  - values are always fully sanitized (replaced by `******`)
- `always` - values are shown to all users (as long as no [`SanitizingFunction`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/SanitizingFunction.html) bean applies)
- `when-authorized` - values are shown only to authorized users (as long as no [`SanitizingFunction`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/SanitizingFunction.html) bean applies)

For HTTP endpoints, a user is considered to be authorized if they have authenticated and have the roles configured by the endpoint’s roles property.
By default, any authenticated user is authorized.

For JMX endpoints, all users are always authorized.

The following example allows all users with the `admin` role to view values from the `/env` endpoint in their original form.
Unauthorized users, or users without the `admin` role, will see only sanitized values.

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

### Health Groups {#actuator.endpoints.health.groups}

It is sometimes useful to organize health indicators into groups that you can use for different purposes.

To create a health indicator group, you can use the `management.endpoint.health.group.<name>` property and specify a list of health indicator IDs to `include` or `exclude`.
For example, to create a group that includes only database indicators you can define the following:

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

You can then check the result by hitting `http://localhost:8080/actuator/health/custom`.

Similarly, to create a group that excludes the database indicators from the group and includes all the other indicators, you can define the following:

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

By default, startup will fail if a health group includes or excludes a health indicator that does not exist.
To disable this behavior set `management.endpoint.health.validate-group-membership` to `false`.

By default, groups inherit the same [`StatusAggregator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/actuate/endpoint/StatusAggregator.html) and [`HttpCodeStatusMapper`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/actuate/endpoint/HttpCodeStatusMapper.html) settings as the system health.
However, you can also define these on a per-group basis.
You can also override the `show-details` and `roles` properties if required:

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

::: tip TIP
You can use `@Qualifier("groupname")` if you need to register custom [`StatusAggregator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/actuate/endpoint/StatusAggregator.html) or [`HttpCodeStatusMapper`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/actuate/endpoint/HttpCodeStatusMapper.html) beans for use with the group.
:::

A health group can also include/exclude a [`CompositeHealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/CompositeHealthContributor.html).
You can also include/exclude only a certain component of a [`CompositeHealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/CompositeHealthContributor.html).
This can be done using the fully qualified name of the component as follows:

```properties
management.endpoint.health.group.custom.include="test/primary"
management.endpoint.health.group.custom.exclude="test/primary/b"
```

In the example above, the `custom` group will include the [`HealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthContributor.html) with the name `primary` which is a component of the composite `test`.
Here, `primary` itself is a composite and the [`HealthContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/contributor/HealthContributor.html) with the name `b` will be excluded from the `custom` group.

Health groups can be made available at an additional path on either the main or management port.
This is useful in cloud environments such as Kubernetes, where it is quite common to use a separate management port for the actuator endpoints for security purposes.
Having a separate port could lead to unreliable health checks because the main application might not work properly even if the health check is successful.
The health group can be configured with an additional path as follows:

```properties
management.endpoint.health.group.live.additional-path="server:/healthz"
```

This would make the `live` health group available on the main server port at `/healthz`.
The prefix is mandatory and must be either `server:` (represents the main server port) or `management:` (represents the management port, if configured.)
The path must be a single path segment.

### DataSource Health {#actuator.endpoints.health.datasource}

The [`DataSource`](https://docs.oracle.com/en/java/javase/17/docs/api/java.sql/javax/sql/DataSource.html) health indicator shows the health of both standard data sources and routing data source beans.
The health of a routing data source includes the health of each of its target data sources.
In the health endpoint’s response, each of a routing data source’s targets is named by using its routing key.
If you prefer not to include routing data sources in the indicator’s output, set `management.health.db.ignore-routing-data-sources` to `true`.

## Kubernetes Probes {#actuator.endpoints.kubernetes-probes}

Applications deployed on Kubernetes can provide information about their internal state with [Container Probes](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#container-probes).
Depending on [your Kubernetes configuration](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/), the kubelet calls those probes and reacts to the result.

By default, Spring Boot manages your [Application Availability](/spring/spring-boot/reference/features/spring-application#features.spring-application.application-availability) state.
If deployed in a Kubernetes environment, actuator gathers the “Liveness” and “Readiness” information from the [`ApplicationAvailability`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/availability/ApplicationAvailability.html) interface and uses that information in dedicated [health indicators](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.health.auto-configured-health-indicators): [`LivenessStateHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/application/LivenessStateHealthIndicator.html) and [`ReadinessStateHealthIndicator`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/health/application/ReadinessStateHealthIndicator.html).
These indicators are shown on the global health endpoint (`"/actuator/health"`).
They are also exposed as separate HTTP Probes by using [health groups](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.health.groups): `"/actuator/health/liveness"` and `"/actuator/health/readiness"`.

You can then configure your Kubernetes infrastructure with the following endpoint information:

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

::: info NOTE
`<actuator-port>` should be set to the port that the actuator endpoints are available on.
It could be the main web server port or a separate management port if the `"management.server.port"` property has been set.
:::

These health groups are automatically enabled.
You can disable them by using the `management.endpoint.health.probes.enabled` configuration property.

::: info NOTE
If an application takes longer to start than the configured liveness period, Kubernetes [mentions the `"startupProbe"` as a possible solution](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#when-should-you-use-a-startup-probe).
Generally speaking, the `"startupProbe"` is not necessarily needed here as the `"readinessProbe"` fails until all startup tasks are done.
This means your application will not receive traffic until it is ready.
However, if your application takes a long time to start, consider [configuring a `"startupProbe"`](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/#define-startup-probes) that uses the liveness HTTP probe to make sure that Kubernetes won’t kill your application while it is in the process of starting.
See the section that describes [how probes behave during the application lifecycle](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.kubernetes-probes.lifecycle).
:::

If your Actuator endpoints are deployed on a separate management context, the endpoints do not use the same web infrastructure (port, connection pools, framework components) as the main application.
In this case, a probe check could be successful even if the main application does not work properly (for example, it cannot accept new connections).
For this reason, it is a good idea to make the `liveness` and `readiness` health groups available on the main server port.
This can be done by setting the following property:

```properties
management.endpoint.health.probes.add-additional-paths=true
```

This would make the `liveness` group available at `/livez` and the `readiness` group available at `/readyz` on the main server port.
Paths can be customized using the `additional-path` property on each group, see [health groups](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.health.groups) for details.

### Checking External State With Kubernetes Probes {#actuator.endpoints.kubernetes-probes.external-state}

Actuator configures the “liveness” and “readiness” probes as Health Groups.
This means that all the [health groups features](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.health.groups) are available for them.
You can, for example, configure additional Health Indicators:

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

By default, Spring Boot does not add other health indicators to these groups.

The “liveness” probe should not depend on health checks for external systems.
If the [liveness state of an application](/spring/spring-boot/reference/features/spring-application#features.spring-application.application-availability.liveness) is broken, Kubernetes tries to solve that problem by restarting the application instance.
This means that if an external system (such as a database, a Web API, or an external cache) fails, Kubernetes might restart all application instances and create cascading failures.

As for the “readiness” probe, the choice of checking external systems must be made carefully by the application developers.
For this reason, Spring Boot does not include any additional health checks in the readiness probe.
If the [readiness state of an application instance](/spring/spring-boot/reference/features/spring-application#features.spring-application.application-availability.readiness) is unready, Kubernetes does not route traffic to that instance.
Some external systems might not be shared by application instances, in which case they could be included in a readiness probe.
Other external systems might not be essential to the application (the application could have circuit breakers and fallbacks), in which case they definitely should not be included.
Unfortunately, an external system that is shared by all application instances is common, and you have to make a judgement call: Include it in the readiness probe and expect that the application is taken out of service when the external service is down or leave it out and deal with failures higher up the stack, perhaps by using a circuit breaker in the caller.

::: info NOTE
If all instances of an application are unready, a Kubernetes Service with `type=ClusterIP` or `NodePort` does not accept any incoming connections.
There is no HTTP error response (503 and so on), since there is no connection.
A service with `type=LoadBalancer` might or might not accept connections, depending on the provider.
A service that has an explicit [ingress](https://kubernetes.io/docs/concepts/services-networking/ingress/) also responds in a way that depends on the implementation — the ingress service itself has to decide how to handle the “connection refused” from downstream.
HTTP 503 is quite likely in the case of both load balancer and ingress.
:::

Also, if an application uses Kubernetes [autoscaling](https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/), it may react differently to applications being taken out of the load-balancer, depending on its autoscaler configuration.

### Application Lifecycle and Probe States {#actuator.endpoints.kubernetes-probes.lifecycle}

An important aspect of the Kubernetes Probes support is its consistency with the application lifecycle.
There is a significant difference between the [`AvailabilityState`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/availability/AvailabilityState.html) (which is the in-memory, internal state of the application)
and the actual probe (which exposes that state).
Depending on the phase of application lifecycle, the probe might not be available.

Spring Boot publishes [application events during startup and shutdown](/spring/spring-boot/reference/features/spring-application#features.spring-application.application-events-and-listeners),
and probes can listen to such events and expose the [`AvailabilityState`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/availability/AvailabilityState.html) information.

The following tables show the [`AvailabilityState`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/availability/AvailabilityState.html) and the state of HTTP connectors at different stages.

When a Spring Boot application starts:

| Startup phase | LivenessState | ReadinessState | HTTP server | Notes |
| --- | --- | --- | --- | --- |
| Starting | `BROKEN` | `REFUSING_TRAFFIC` | Not started | Kubernetes checks the "liveness" Probe and restarts the application if it takes too long. |
| Started | `CORRECT` | `REFUSING_TRAFFIC` | Refuses requests | The application context is refreshed. The application performs startup tasks and does not receive traffic yet. |
| Ready | `CORRECT` | `ACCEPTING_TRAFFIC` | Accepts requests | Startup tasks are finished. The application is receiving traffic. |

When a Spring Boot application shuts down:

| Shutdown phase | Liveness State | Readiness State | HTTP server | Notes |
| --- | --- | --- | --- | --- |
| Running | `CORRECT` | `ACCEPTING_TRAFFIC` | Accepts requests | Shutdown has been requested. |
| Graceful shutdown | `CORRECT` | `REFUSING_TRAFFIC` | New requests are rejected | If enabled, [graceful shutdown processes in-flight requests](/spring/spring-boot/reference/web/graceful-shutdown). HTTP probes also stop accepting traffic, so the availability states are not readily available externally. |
| Shutdown complete | N/A | N/A | Server is shut down | The application context is closed and the application is shut down. |

::: tip TIP
See [Kubernetes Container Lifecycle](/spring/spring-boot/how-to/deployment/cloud#howto.deployment.cloud.kubernetes.container-lifecycle) for more information about Kubernetes deployment.
In particular, it describes how to use the `preStop` hook to give your application time to shut down gracefully before Kubernetes kills it.
:::

## 应用信息 {#actuator.endpoints.info}

Application information exposes various information collected from all [`InfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/InfoContributor.html) beans defined in your [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html).
Spring Boot includes a number of auto-configured [`InfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/InfoContributor.html) beans, and you can write your own.

### 自动配置的InfoContributors {#actuator.endpoints.info.auto-configured-info-contributors}

When appropriate, Spring auto-configures the following [`InfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/InfoContributor.html) beans:

| ID | Name | Description | Prerequisites |
| --- | --- | --- | --- |
| `build` | [`BuildInfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/BuildInfoContributor.html) | Exposes build information. | A `META-INF/build-info.properties` resource. |
| `env` | [`EnvironmentInfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/EnvironmentInfoContributor.html) | Exposes any property from the [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) whose name starts with `info.`. | None. |
| `git` | [`GitInfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/GitInfoContributor.html) | Exposes git information. | A `git.properties` resource. |
| `java` | [`JavaInfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/JavaInfoContributor.html) | Exposes Java runtime information. | None. |
| `os` | [`OsInfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/OsInfoContributor.html) | Exposes Operating System information. | None. |
| `process` | [`ProcessInfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/ProcessInfoContributor.html) | Exposes process information. | None. |
| `ssl` | [`SslInfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/SslInfoContributor.html) | Exposes SSL certificate information. | An [SSL Bundle](/spring/spring-boot/reference/features/ssl#features.ssl.bundles) configured. |

Whether an individual contributor is enabled is controlled by its `management.info.<id>.enabled` property.
Different contributors have different defaults for this property, depending on their prerequisites and the nature of the information that they expose.

With no prerequisites to indicate that they should be enabled, the `env`, `java`, `os`, and `process` contributors are disabled by default. The `ssl` contributor has a prerequisite of having an [SSL Bundle](/spring/spring-boot/reference/features/ssl#features.ssl.bundles) configured but it is disabled by default.
Each can be enabled by setting its `management.info.<id>.enabled` property to `true`.

The `build` and `git` info contributors are enabled by default.
Each can be disabled by setting its `management.info.<id>.enabled` property to `false`.
Alternatively, to disable every contributor that is usually enabled by default, set the `management.info.defaults.enabled` property to `false`.

### 自定义应用info信息 {#actuator.endpoints.info.custom-application-information}

When the `env` contributor is enabled, you can customize the data exposed by the `info` endpoint by setting `info.*` Spring properties.
All [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) properties under the `info` key are automatically exposed.
For example, you could add the following settings to your `application.properties` file:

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

:::: tip TIP
Rather than hardcoding those values, you could also [expand info properties at build time](/spring/spring-boot/how-to/properties-and-configuration#howto.properties-and-configuration.expand-properties).

Assuming you use Maven, you could rewrite the preceding example as follows:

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

Another useful feature of the `info` endpoint is its ability to publish information about the state of your `git` source code repository when the project was built.
If a [`GitProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/info/GitProperties.html) bean is available, you can use the `info` endpoint to expose these properties.

::: tip TIP
如果classpath根目录存在`git.properties`文件，Spring Boot将自动配置[`GitProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/info/GitProperties.html) bean。查看[Generate git information](/spring/spring-boot/how-to/build#howto.build.generate-git-info)获取更多详细信息。
:::

By default, the endpoint exposes `git.branch`, `git.commit.id`, and `git.commit.time` properties, if present.
If you do not want any of these properties in the endpoint response, they need to be excluded from the `git.properties` file.
If you want to display the full git information (that is, the full content of `git.properties`), use the `management.info.git.mode` property, as follows:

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

To disable the git commit information from the `info` endpoint completely, set the `management.info.git.enabled` property to `false`, as follows:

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

If a [`BuildProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/info/BuildProperties.html) bean is available, the `info` endpoint can also publish information about your build.
This happens if a `META-INF/build-info.properties` file is available in the classpath.

::: tip TIP
The Maven and Gradle plugins can both generate that file.
See [Generate Build Information](/spring/spring-boot/how-to/build#howto.build.generate-info) for more details.
:::

### Java Information {#actuator.endpoints.info.java-information}

The `info` endpoint publishes information about your Java runtime environment, see [`JavaInfo`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/info/JavaInfo.html) for more details.

### OS Information {#actuator.endpoints.info.os-information}

The `info` endpoint publishes information about your Operating System, see [`OsInfo`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/info/OsInfo.html) for more details.

### Process Information {#actuator.endpoints.info.process-information}

The `info` endpoint publishes information about your process, see [`ProcessInfo`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/info/ProcessInfo.html) for more details.

### SSL Information {#actuator.endpoints.info.ssl-information}

The `info` endpoint publishes information about your SSL certificates (that are configured through [SSL Bundles](/spring/spring-boot/reference/features/ssl#features.ssl.bundles)), see [`SslInfo`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/info/SslInfo.html) for more details.

### 编写自定义的InfoContributors {#actuator.endpoints.info.writing-custom-info-contributors}

To provide custom application information, you can register Spring beans that implement the [`InfoContributor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/info/InfoContributor.html) interface.

The following example contributes an `example` entry with a single value:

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

## Software Bill of Materials (SBOM) {#actuator.endpoints.sbom}

The `sbom` endpoint exposes the [Software Bill of Materials](https://en.wikipedia.org/wiki/Software_supply_chain).
CycloneDX SBOMs can be auto-detected, but other formats can be manually configured, too.

The `sbom` actuator endpoint will then expose an SBOM called "application", which describes the contents of your application.

::: tip TIP
To automatically generate a CycloneDX SBOM at project build time, please see the [Generate a CycloneDX SBOM](/spring/spring-boot/how-to/build#howto.build.generate-cyclonedx-sbom) section.
:::

### Other SBOM formats {#actuator.endpoints.sbom.other-formats}

If you want to publish an SBOM in a different format, there are some configuration properties which you can use.

The configuration property `management.endpoint.sbom.application.location` sets the location for the application SBOM.
For example, setting this to `classpath:sbom.json` will use the contents of the `/sbom.json` resource on the classpath.

The media type for SBOMs in CycloneDX, SPDX and Syft format is detected automatically.
To override the auto-detected media type, use the configuration property `management.endpoint.sbom.application.media-type`.

### Additional SBOMs {#actuator.endpoints.sbom.additional}

The actuator endpoint can handle multiple SBOMs.
To add SBOMs, use the configuration property `management.endpoint.sbom.additional`, as shown in this example:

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

This will add an SBOM called "system", which is stored in `/system.spdx.json`.
The `optional:` prefix can be used to prevent a startup failure if the file doesn’t exist.
