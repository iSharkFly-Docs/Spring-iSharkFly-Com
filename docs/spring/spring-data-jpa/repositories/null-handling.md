# 仓库方法的空值处理 {#repositories.nullability}

返回单个聚合实例的仓库 CRUD 方法可以使用 `Optional` 来表示值可能不存在。
除此之外，Spring Data 还支持在查询方法上返回以下包装类型：

- `com.google.common.base.Optional`
- `scala.Option`
- `io.vavr.control.Option`

或者，查询方法也可以完全不使用包装类型。
此时，通过返回 `null` 来表示查询结果不存在。
返回集合、集合替代类型、包装类型和流的仓库方法保证永远不会返回 `null`，而是返回相应的空表示。
详情请参阅“[仓库查询返回类型](/spring/spring-data-jpa/repositories/query-return-types-reference)”。

## 可空性注解 {#repositories.nullability.annotations}

### JSpecify {#jspecify}

从 Spring Framework 7 和 Spring Data 4 开始，你可以使用 [JSpecify](https://jspecify.dev/docs/start-here/) 来表达仓库方法的可空性约束。
JSpecify 与 IntelliJ 和 Eclipse 集成良好，提供了一种对工具友好的方式，并可在运行时选择启用 `null` 检查，如下所示：

- [`@NullMarked`](https://jspecify.dev/docs/api/org/jspecify/annotations/NullMarked.html)：用于模块、包和类级别，声明参数和返回值的默认行为分别是既不接受也不产生 `null` 值。
- [`@NonNull`](https://jspecify.dev/docs/api/org/jspecify/annotations/NonNull.html)：用于类型级别，标注不得为 `null` 的参数或返回值（对于已被 `@NullMarked` 覆盖的参数和返回值则不需要）。
- [`@Nullable`](https://jspecify.dev/docs/api/org/jspecify/annotations/Nullable.html)：用于类型级别，标注可以为 `null` 的参数或返回值。
- [`@NullUnmarked`](https://jspecify.dev/docs/api/org/jspecify/annotations/NullUnmarked.html)：用于包、类和方法级别，用于回退可空性声明，并退出之前的 `@NullMarked`。
  在这种情况下，可空性变为未指定。

**通过 `package-info.java` 文件在包级别使用 `@NullMarked`**

```java
@NullMarked
package org.springframework.core;

import org.jspecify.annotations.NullMarked;
```

在属于该包的各个 Java 文件中，可空的类型用法需要使用
[`@Nullable`](https://jspecify.dev/docs/api/org/jspecify/annotations/Nullable.html) 显式定义。
建议将该注解紧挨着放在相关类型之前。

例如，用于字段：

```java
private @Nullable String fileEncoding;
```

或者用于方法参数和返回值：

```java
public static @Nullable String buildMessage(@Nullable String message,
                                            @Nullable Throwable cause) {
    // ...
}
```

重写方法时，可空性注解不会从超类方法继承。
这意味着，如果你只是想重写实现并保持相同的 API 可空性，则应重复声明这些可空性注解。

对于数组和可变参数，你需要能够区分元素的可空性与数组本身的可空性。
请注意
[Java 规范所定义](https://docs.oracle.com/javase/specs/jls/se17/html/jls-9.html#jls-9.7.4)的语法，它起初可能会让人感到意外：

- `@Nullable Object[] array` 表示单个元素可以为 null，但数组本身不能。
- `Object @Nullable [] array` 表示单个元素不能为 null，但数组本身可以。
- `@Nullable Object @Nullable [] array` 表示单个元素和数组都可以为 null。

Java 规范还要求，对于内部类型或全限定类型，使用 `@Target(ElementType.TYPE_USE)` 定义的注解（例如 JSpecify
`@Nullable`）应放在最后一个 `.` 之后：

- `Cache.@Nullable ValueWrapper`
- `jakarta.validation.@Nullable Validator`

在典型用例中，应该很少需要使用 [`@NonNull`](https://jspecify.dev/docs/api/org/jspecify/annotations/NonNull.html) 和
[`@NullUnmarked`](https://jspecify.dev/docs/api/org/jspecify/annotations/NullUnmarked.html)。

### Spring Framework 可空性注解与 JSR-305 注解 {#spring-framework-nullability-and-jsr-305-annotations}

你可以使用 [Spring Framework 的可空性注解](https://docs.spring.io/spring-framework/reference/7.0/core/null-safety.html)来表达仓库方法的可空性约束。

::: info 注意
从 Spring Framework 7 开始，Spring 的可空性注解已被弃用，转而推荐使用 JSpecify。
更多信息请参阅框架文档中的[从 Spring 空安全注解迁移到 JSpecify](https://docs.spring.io/spring-framework/reference/7.0/core/null-safety.html)。
:::

它们提供了一种对工具友好的方式，并可在运行时选择启用 `null` 检查，如下所示：

- [`@NonNullApi`](https://docs.spring.io/spring-framework/docs/7.0.11/javadoc-api/org/springframework/lang/NonNullApi.html)：用于包级别，声明参数和返回值的默认行为分别是既不接受也不产生 `null` 值。
- [`@NonNull`](https://docs.spring.io/spring-framework/docs/7.0.11/javadoc-api/org/springframework/lang/NonNull.html)：用于不得为 `null` 的参数或返回值（在 `@NonNullApi` 适用的参数和返回值上则不需要）。
- [`@Nullable`](https://docs.spring.io/spring-framework/docs/7.0.11/javadoc-api/org/springframework/lang/Nullable.html)：用于可以为 `null` 的参数或返回值。

Spring 注解使用 [JSR 305](https://jcp.org/en/jsr/detail?id=305) 注解（一个处于休眠状态但被广泛使用的 JSR）进行元注解。
JSR 305 元注解使工具厂商（例如 [IDEA](https://www.jetbrains.com/help/idea/nullable-and-notnull-annotations.html)、[Eclipse](https://help.eclipse.org/latest/index.jsp?topic=/org.eclipse.jdt.doc.user/tasks/task-using_external_null_annotations.htm) 和 [Kotlin](https://kotlinlang.org/docs/reference/java-interop.html#null-safety-and-platform-types)）能够以通用方式提供空安全支持，而无需硬编码对 Spring 注解的支持。
要为查询方法启用可空性约束的运行时检查，你需要在 `package-info.java` 中使用 Spring 的 `@NonNullApi`，在包级别激活非空性，如下例所示：

**在 `package-info.java` 中声明非空性**

```java
@org.springframework.lang.NonNullApi
package com.acme;
```

一旦设置了默认非空，仓库查询方法的调用就会在运行时进行可空性约束校验。
如果查询结果违反了所定义的约束，就会抛出异常。
当方法将返回 `null` 但被声明为不可为空时（在仓库所在的包上定义了该注解时，这就是默认行为），就会发生这种情况。
如果你想再次选择允许可空结果，可以在个别方法上有选择地使用 `@Nullable`。
使用本节开头提到的结果包装类型仍然可以按预期工作：空结果会被转换为表示“不存在”的值。

下例展示了刚才介绍的多种技术：

**使用不同的可空性约束**

```java
package com.acme;                                                       (1)

import org.springframework.lang.Nullable;

interface UserRepository extends Repository<User, Long> {

  User getByEmailAddress(EmailAddress emailAddress);                    (2)

  @Nullable
  User findByEmailAddress(@Nullable EmailAddress emailAddress);          (3)

  Optional<User> findOptionalByEmailAddress(EmailAddress emailAddress); (4)
}
```

1. 该仓库位于我们已定义非空行为的包（或子包）中。
2. 当查询没有产生结果时，抛出 `EmptyResultDataAccessException`。
   当传给该方法的 `emailAddress` 为 `null` 时，抛出 `IllegalArgumentException`。
3. 当查询没有产生结果时，返回 `null`。
   同时也接受 `null` 作为 `emailAddress` 的值。
4. 当查询没有产生结果时，返回 `Optional.empty()`。
   当传给该方法的 `emailAddress` 为 `null` 时，抛出 `IllegalArgumentException`。

## 基于 Kotlin 的仓库中的可空性 {#repositories.nullability.kotlin}

Kotlin 在语言层面内置了[可空性约束](https://kotlinlang.org/docs/reference/null-safety.html)的定义。
Kotlin 代码会编译为字节码，而字节码并不通过方法签名来表达可空性约束，而是通过编译进去的元数据来表达。
请确保在项目中包含 `kotlin-reflect` JAR，以便能够内省 Kotlin 的可空性约束。
Spring Data 仓库利用该语言机制来定义这些约束，从而应用相同的运行时检查，如下所示：

**在 Kotlin 仓库上使用可空性约束**

```kotlin
interface UserRepository : Repository<User, String> {

  fun findByUsername(username: String): User     (1)

  fun findByFirstname(firstname: String?): User? (2)
}
```

1. 该方法将参数和结果都定义为不可为空（Kotlin 的默认行为）。
   Kotlin 编译器会拒绝向该方法传递 `null` 的方法调用。
   如果查询产生空结果，则抛出 `EmptyResultDataAccessException`。
2. 该方法的 `firstname` 参数接受 `null`，并且在查询没有产生结果时返回 `null`。
