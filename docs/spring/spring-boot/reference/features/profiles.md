# Profiles {#features.profiles}

Spring Profiles 提供了一种方法来隔离应用程序配置的各个部分，并使其仅在某些环境中可用。
任何 [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html)、[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 或 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 都可以用 [`@Profile`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Profile.html) 标记以限制其加载时机，如下例所示：

::: code-group
```java [Java]
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration(proxyBeanMethods = false)
@Profile("production")
public class ProductionConfiguration {

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.context.annotation.Configuration
import org.springframework.context.annotation.Profile

@Configuration(proxyBeanMethods = false)
@Profile("production")
class ProductionConfiguration {

	// ...

}
```
:::

::: info 注意
如果 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) beans 是通过 [`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) 而不是自动扫描注册的，则需要在具有 [`@EnableConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/EnableConfigurationProperties.html) 注解的 [`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html) 类上指定 [`@Profile`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Profile.html) 注解。
在 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 被扫描的情况下，可以在 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 类本身上指定 [`@Profile`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Profile.html)。
:::

以正常的Spring方式，你可以使用`spring.profiles.active`的[`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)属性来指定哪个配置生效。你可以使用通常的任何方式来指定该属性，例如，可以将它包含到`application.properties`中：

::: code-group
```properties [Properties]
spring.profiles.active=dev,hsqldb
```

```yaml [YAML]
spring:
  profiles:
    active: "dev,hsqldb"
```
:::

你也可以在命令行中使用以下开关指定它：`--spring.profiles.active=dev,hsqldb`。

如果没有激活的 profile，则会启用默认 profile。
默认 profile 的名称是 `default`，可以使用 `spring.profiles.default` [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html) 属性进行调整，如下例所示：

::: code-group
```properties [Properties]
spring.profiles.default=none
```

```yaml [YAML]
spring:
  profiles:
    default: "none"
```
:::

`spring.profiles.active` 和 `spring.profiles.default` 只能在非 profile 特定的文档中使用。
这意味着它们不能包含在 [profile 特定文件](/spring/spring-boot/reference/features/external-config#features.external-config.files.profile-specific)或由 `spring.config.activate.on-profile` [激活的文档](/spring/spring-boot/reference/features/external-config#features.external-config.files.activation-properties)中。

例如，第二个文档配置是无效的：

::: code-group
```properties [Properties]
spring.profiles.active=prod
#---
spring.config.activate.on-profile=prod
spring.profiles.active=metrics
```

```yaml [YAML]
# this document is valid
spring:
  profiles:
    active: "prod"
---
# this document is invalid
spring:
  config:
    activate:
      on-profile: "prod"
  profiles:
    active: "metrics"
```
:::

`spring.profiles.active`属性和其他属性一样都遵循相同的排列规则，优先级最高的[`PropertySource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/PropertySource.html)获胜，也就是说，你可以在`application.properties`中指定生效的配置，然后使用命令行开关替换它们。

::: tip 提示
有关属性源考虑顺序的更多详细信息，请参阅[“外部化配置”](/spring/spring-boot/reference/features/external-config#features.external-config.order)。
:::

:::: info 注意
默认情况下，Spring Boot 中的 profile 名称可以包含字母、数字或允许的字符（`-`、`_`、`.`、`+`、`@`）。
此外，它们只能以字母或数字开头和结尾。

此限制有助于防止常见的解析问题。
但是，如果您更喜欢更灵活的 profile 名称，可以在 `application.properties` 或 `application.yaml` 文件中将 `spring.profiles.validate` 设置为 `false`：

::: code-group
```properties [Properties]
spring.profiles.validate=false
```

```yaml [YAML]
spring:
  profiles:
    validate: false
```
:::
::::

## 添加激活的profiles {#features.profiles.adding-active-profiles}

有时，拥有**添加**到活动 profiles 而不是替换它们的属性是有用的。
`spring.profiles.include` 属性可用于在 `spring.profiles.active` 属性激活的 profiles 之上添加活动 profiles。
[`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 入口点还有一个用于设置其他 profiles 的 Java API。
请参阅 [`SpringApplication`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/SpringApplication.html) 中的 `setAdditionalProfiles()` 方法。

例如，当运行具有以下属性的应用程序时，即使使用 `--spring.profiles.active` 开关运行，common 和 local profiles 也会被激活：

::: code-group
```properties [Properties]
spring.profiles.include[0]=common
spring.profiles.include[1]=local
```

```yaml [YAML]
spring:
  profiles:
    include:
      - "common"
      - "local"
```
:::

::: info 注意
包含的 profiles 在任何 `spring.profiles.active` profiles 之前添加。
:::

::: tip 提示
`spring.profiles.include` 属性是为每个属性源处理的，因此列表的常规[复杂类型合并规则](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.merging-complex-types)不适用。
:::

::: warning 警告
与 `spring.profiles.active` 类似，`spring.profiles.include` 只能在非 profile 特定的文档中使用。
这意味着它不能包含在 [profile 特定文件](/spring/spring-boot/reference/features/external-config#features.external-config.files.profile-specific)或由 `spring.config.activate.on-profile` [激活的文档](/spring/spring-boot/reference/features/external-config#features.external-config.files.activation-properties)中。
:::

如果给定的 profile 是活动的，[下一节](/spring/spring-boot/reference/features/profiles#features.profiles.groups)中描述的 Profile 组也可用于添加活动 profiles。

## Profile 组 {#features.profiles.groups}

有时，您在应用程序中定义和使用的 profiles 过于细粒度，使用起来变得繁琐。
例如，您可能有 `proddb` 和 `prodmq` profiles，用于独立启用数据库和消息功能。

为了帮助解决这个问题，Spring Boot 允许您定义 profile 组。
Profile 组允许您为一组相关的 profiles 定义一个逻辑名称。

例如，我们可以创建一个由 `proddb` 和 `prodmq` profiles 组成的 `production` 组。

::: code-group
```properties [Properties]
spring.profiles.group.production[0]=proddb
spring.profiles.group.production[1]=prodmq
```

```yaml [YAML]
spring:
  profiles:
    group:
      production:
      - "proddb"
      - "prodmq"
```
:::

我们的应用程序现在可以使用 `--spring.profiles.active=production` 一次性启动并激活 `production`、`proddb` 和 `prodmq` profiles。

::: warning 警告
与 `spring.profiles.active` 和 `spring.profiles.include` 类似，`spring.profiles.group` 只能在非 profile 特定的文档中使用。
这意味着它不能包含在 [profile 特定文件](/spring/spring-boot/reference/features/external-config#features.external-config.files.profile-specific)或由 `spring.config.activate.on-profile` [激活的文档](/spring/spring-boot/reference/features/external-config#features.external-config.files.activation-properties)中。
:::

## 以编程方式设置profiles {#features.profiles.programmatically-setting-profiles}

在应用运行前，你可以通过调用`SpringApplication.setAdditionalProfiles(…)`方法，以编程的方式设置激活的配置，也可以使用Spring的[`ConfigurableEnvironment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/ConfigurableEnvironment.html)接口激活配置（profiles）。

## Profile-specific配置文件 {#features.profiles.profile-specific-configuration-files}

`application.properties`（或 `application.yaml`）的 Profile 特定变体以及通过 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 引用的文件都被视为文件并加载。
有关详细信息，请参阅 [Profile 特定文件](/spring/spring-boot/reference/features/external-config#features.external-config.files.profile-specific)。
