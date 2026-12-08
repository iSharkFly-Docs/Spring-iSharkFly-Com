# 基于 JMX 的监控和管理 {#actuator.jmx}

Java Management Extensions (JMX) 提供了一种标准机制来监控和管理应用程序。
默认情况下，此功能未启用。
你可以通过将 `spring.jmx.enabled` 配置属性设置为 `true` 来开启它。
Spring Boot 将最合适的 [`MBeanServer`](https://docs.oracle.com/en/java/javase/17/docs/api/java.management/javax/management/MBeanServer.html) 作为 ID 为 `mbeanServer` 的 Bean 暴露出来。
任何使用 Spring JMX 注解（`@org.springframework.jmx.export.annotation.ManagedResource`、[`@ManagedAttribute`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jmx/export/annotation/ManagedAttribute.html) 或 [`@ManagedOperation`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jmx/export/annotation/ManagedOperation.html)）标注的 Bean 都会暴露给它。

如果你的平台提供了标准的 [`MBeanServer`](https://docs.oracle.com/en/java/javase/17/docs/api/java.management/javax/management/MBeanServer.html)，Spring Boot 会使用它，如有必要则默认使用 VM [`MBeanServer`](https://docs.oracle.com/en/java/javase/17/docs/api/java.management/javax/management/MBeanServer.html)。
如果以上都失败，将创建一个新的 [`MBeanServer`](https://docs.oracle.com/en/java/javase/17/docs/api/java.management/javax/management/MBeanServer.html)。

::: info 注意
`spring.jmx.enabled` 仅影响 Spring 提供的管理 Bean。
启用其他库（例如 [Log4j2](https://logging.apache.org/log4j/2.x/manual/jmx.html) 或 [Quartz](https://javadoc.io/doc/org.quartz-scheduler/quartz/2.5.2/constant-values.html#org.quartz.impl.StdSchedulerFactory.PROP_SCHED_JMX_EXPORT)）提供的管理 Bean 是独立的。
:::

有关更多详情，请参阅 [`JmxAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/core/spring-boot-autoconfigure/src/main/java/org/springframework/boot/autoconfigure/jmx/JmxAutoConfiguration.java) 类。

默认情况下，Spring Boot 还会在 `org.springframework.boot` 域下将管理端点作为 JMX MBean 暴露。
要完全控制 JMX 域中的端点注册，请考虑注册你自己的 [`EndpointObjectNameFactory`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/actuate/endpoint/jmx/EndpointObjectNameFactory.html) 实现。

## 自定义 MBean 名称 {#actuator.jmx.custom-mbean-names}

MBean 的名称通常由端点的 `id` 生成。
例如，`health` 端点暴露为 `org.springframework.boot:type=Endpoint,name=Health`。

如果你的应用程序包含多个 Spring [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html)，你可能会发现名称冲突。
要解决此问题，可以将 `spring.jmx.unique-names` 属性设置为 `true`，以确保 MBean 名称始终唯一。

你还可以自定义端点暴露的 JMX 域。
以下设置展示了在 `application.properties` 中执行此操作的示例：

::: code-group
```properties [Properties]
spring.jmx.unique-names=true
management.endpoints.jmx.domain=com.example.myapp
```

```yaml [YAML]
spring:
  jmx:
    unique-names: true
management:
  endpoints:
    jmx:
      domain: "com.example.myapp"
```
:::

## 禁用 JMX 端点 {#actuator.jmx.disable-jmx-endpoints}

如果不想通过 JMX 暴露端点，可以将 `management.endpoints.jmx.exposure.exclude` 属性设置为 `*`，如以下示例所示：

::: code-group
```properties [Properties]
management.endpoints.jmx.exposure.exclude=*
```

```yaml [YAML]
management:
  endpoints:
    jmx:
      exposure:
        exclude: "*"
```
:::
