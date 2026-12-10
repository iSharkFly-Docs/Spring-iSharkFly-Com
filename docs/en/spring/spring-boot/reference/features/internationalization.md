# 国际化 {#features.internationalization}

Spring Boot 支持本地化消息，以便您的应用程序可以满足不同语言偏好的用户。
默认情况下，Spring Boot 在 classpath 的根目录中查找 `messages` 资源包。

::: info 注意
当配置的资源包的默认属性文件可用时（默认为 `messages.properties`），自动配置才适用。
如果您的资源包只包含特定语言的属性文件，则需要添加默认文件。
如果没有找到与任何配置的基本名称匹配的属性文件，将不会有自动配置的 [`MessageSource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/MessageSource.html)。
:::

资源包的基本名称以及其他几个属性可以使用 `spring.messages` 命名空间进行配置，如下例所示：

::: code-group
```properties [Properties]
spring.messages.basename=messages, config.i18n.messages
spring.messages.common-messages=classpath:my-common-messages.properties
spring.messages.fallback-to-system-locale=false
```

```yaml [YAML]
spring:
  messages:
    basename: "messages, config.i18n.messages"
    common-messages: "classpath:my-common-messages.properties"
    fallback-to-system-locale: false
```
:::

::: tip 提示
`spring.messages.basename` 属性支持位置列表，可以是包限定符或从 classpath 根目录解析的资源。
`spring.messages.common-messages` 属性支持属性文件资源列表。
:::

有关更多支持的选项，请参阅 [`MessageSourceProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/context/MessageSourceProperties.html)。
