# 审计 {#auditing}

## 基础 {#auditing.basics}

Spring Data 提供了完善的支持，能够透明地跟踪是谁创建或修改了实体，以及修改发生的时间。
要使用该功能，你需要为实体类配备审计元数据，这些元数据可以通过注解定义，也可以通过实现接口来定义。
此外，还必须通过注解配置或 XML 配置来启用审计，以注册所需的基础设施组件。
配置示例请参阅特定存储的相关章节。

::: info 注意
仅跟踪创建日期和修改日期的应用，无需让其实体实现 [`AuditorAware`](#auditing.auditor-aware)。
:::

### 基于注解的审计元数据 {#auditing.annotations}

我们提供了 `@CreatedBy` 和 `@LastModifiedBy` 用于记录创建或修改实体的用户，以及 `@CreatedDate` 和 `@LastModifiedDate` 用于记录修改发生的时间。

**一个被审计的实体**

```java
class Customer {

  @CreatedBy
  private User user;

  @CreatedDate
  private Instant createdDate;

  // … further properties omitted
}
```

如你所见，可以根据想要记录的信息有选择地使用这些注解。
用于记录修改时间的注解可以用在以下类型的属性上：JDK8 日期和时间类型、`long`、`Long`，以及旧版 Java 的 `Date` 和 `Calendar`。

时间由 `org.springframework.data.auditing.DateTimeProvider` 实例提供。
默认情况下是 `CurrentDateTimeProvider`。
可以在启用审计时通过 `dateTimeProviderRef` 属性来更改，或者在 `ApplicationContext` 中提供专门的 `AuditingHandler` 或 `DateTimeProvider` bean。

审计元数据不一定非要放在根级实体中，也可以添加到嵌入对象中（取决于实际使用的存储），如下面的代码片段所示。

**嵌入实体中的审计元数据**

```java
class Customer {

  private AuditMetadata auditingMetadata;

  // … further properties omitted
}

class AuditMetadata {

  @CreatedBy
  private User user;

  @CreatedDate
  private Instant createdDate;

}
```

### 基于接口的审计元数据 {#auditing.interfaces}

如果你不想使用注解来定义审计元数据，可以让领域类实现 `Auditable` 接口。该接口为所有审计属性提供了 setter 方法。

### `AuditorAware` {#auditing.auditor-aware}

如果你使用了 `@CreatedBy` 或 `@LastModifiedBy`，审计基础设施需要以某种方式知晓当前的主体（principal）。为此，我们提供了 `AuditorAware<T>` SPI 接口，你需要实现该接口，以告知基础设施当前与应用交互的用户或系统是谁。泛型类型 `T` 定义了使用 `@CreatedBy` 或 `@LastModifiedBy` 注解的属性必须是什么类型。

以下示例展示了该接口的一个实现，它使用了 Spring Security 的 `Authentication` 对象：

**基于 Spring Security 的 `AuditorAware` 实现**

```java
class SpringSecurityAuditorAware implements AuditorAware<User> {

  @Override
  public Optional<User> getCurrentAuditor() {

    return Optional.ofNullable(SecurityContextHolder.getContext())
            .map(SecurityContext::getAuthentication)
            .filter(Authentication::isAuthenticated)
            .map(Authentication::getPrincipal)
            .map(User.class::cast);
  }
}
```

该实现访问由 Spring Security 提供的 `Authentication` 对象，并查找你在 `UserDetailsService` 实现中创建的自定义 `UserDetails` 实例。这里我们假设你通过 `UserDetails` 实现暴露领域用户，但根据找到的 `Authentication`，你也可以从任何地方查找该用户。

### `ReactiveAuditorAware` {#auditing.reactive-auditor-aware}

在使用响应式基础设施时，你可能希望利用上下文信息来提供 `@CreatedBy` 或 `@LastModifiedBy` 信息。
我们提供了 `ReactiveAuditorAware<T>` SPI 接口，你需要实现该接口，以告知基础设施当前与应用交互的用户或系统是谁。泛型类型 `T` 定义了使用 `@CreatedBy` 或 `@LastModifiedBy` 注解的属性必须是什么类型。

以下示例展示了该接口的一个实现，它使用了响应式 Spring Security 的 `Authentication` 对象：

**基于 Spring Security 的 `ReactiveAuditorAware` 实现**

```java
class SpringSecurityAuditorAware implements ReactiveAuditorAware<User> {

  @Override
  public Mono<User> getCurrentAuditor() {

    return ReactiveSecurityContextHolder.getContext()
                .mapNotNull(SecurityContext::getAuthentication)
                .filter(Authentication::isAuthenticated)
                .mapNotNull(Authentication::getPrincipal)
                .map(User.class::cast);
  }
}
```

该实现访问由 Spring Security 提供的 `Authentication` 对象，并查找你在 `UserDetailsService` 实现中创建的自定义 `UserDetails` 实例。这里我们假设你通过 `UserDetails` 实现暴露领域用户，但根据找到的 `Authentication`，你也可以从任何地方查找该用户。

此外还有一个便利的基类 `AbstractAuditable`，你可以继承它，从而无需手动实现接口方法。但这样做会增加领域类与 Spring Data 之间的耦合，而这可能是你希望避免的。通常更推荐使用基于注解的方式来定义审计元数据，因为它侵入性更低、也更灵活。

## 通用审计配置 {#jpa.auditing.configuration}

Spring Data JPA 自带一个实体监听器，可用于触发审计信息的采集。首先，你必须在 `orm.xml` 文件中注册 `AuditingEntityListener`，使其用于持久化上下文中的所有实体，如下例所示：

**审计配置 orm.xml**

```xml
<persistence-unit-metadata>
  <persistence-unit-defaults>
    <entity-listeners>
      <entity-listener class="….data.jpa.domain.support.AuditingEntityListener" />
    </entity-listeners>
  </persistence-unit-defaults>
</persistence-unit-metadata>
```

你也可以使用 `@EntityListeners` 注解，按实体逐个启用 `AuditingEntityListener`，如下所示：

```java
@Entity
@EntityListeners(AuditingEntityListener.class)
public class MyEntity {

}
```

::: info 注意
审计功能要求类路径中存在 `spring-aspects.jar`。
:::

在适当修改 `orm.xml` 并将 `spring-aspects.jar` 放到类路径中之后，只需在配置中添加 Spring Data JPA 的 `auditing` 命名空间元素即可激活审计功能，如下所示：

**使用 XML 配置激活审计**

```xml
<jpa:auditing auditor-aware-ref="yourAuditorAwareBean" />
```

从 Spring Data JPA 1.5 开始，你可以通过在配置类上添加 `@EnableJpaAuditing` 注解来启用审计。你仍然需要修改 `orm.xml` 文件，并将 `spring-aspects.jar` 放到类路径中。以下示例展示了如何使用 `@EnableJpaAuditing` 注解：

**使用 Java 配置激活审计**

```java
@Configuration
@EnableJpaAuditing
class Config {

  @Bean
  public AuditorAware<AuditableUser> auditorProvider() {
    return new AuditorAwareImpl();
  }
}
```

如果你向 `ApplicationContext` 暴露了一个 `AuditorAware` 类型的 bean，审计基础设施会自动获取它，并用它来确定要设置到领域类型上的当前用户。如果在 `ApplicationContext` 中注册了多个实现，可以通过显式设置 `@EnableJpaAuditing` 的 `auditorAwareRef` 属性来选择要使用的实现。
