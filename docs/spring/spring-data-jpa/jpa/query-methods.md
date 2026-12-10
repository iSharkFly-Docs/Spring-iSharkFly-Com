# JPA 查询方法 {#jpa.query-methods}

本节介绍使用 Spring Data JPA 创建查询的各种方式。

## 查询查找策略 {#jpa.sample-app.finders.strategies}

JPA 模块支持以字符串形式手动定义查询，也支持从方法名派生查询。

对于使用谓词 `IsStartingWith`、`StartingWith`、`StartsWith`、`IsEndingWith`、`EndingWith`、`EndsWith`、
`IsNotContaining`、`NotContaining`、`NotContains`、`IsContaining`、`Containing`、`Contains` 的派生查询，其相应的参数会被清理（sanitize）。
也就是说，如果参数中确实包含被 `LIKE` 识别为通配符的字符，这些字符会被转义，从而只作为字面量进行匹配。
所使用的转义字符可以通过设置 `@EnableJpaRepositories` 注解的 `escapeCharacter` 来配置。
请对比 [使用值表达式](/spring/spring-data-jpa/jpa/query-methods#jpa.query.spel-expressions)。

### 声明式查询 {#jpa.query-methods.declared-queries}

尽管从方法名派生查询相当方便，但你可能会遇到这样的情况：方法名解析器不支持你想使用的关键字，或者方法名会变得不必要地冗长难看。此时，你可以通过命名约定使用 JPA 命名查询（更多信息请参阅 [使用 JPA 命名查询](/spring/spring-data-jpa/jpa/query-methods#jpa.query-methods.named-queries)），或者用 `@Query` 注解你的查询方法（详情请参阅 [使用 `@Query`](/spring/spring-data-jpa/jpa/query-methods#jpa.query-methods.at-query)）。

## 查询创建 {#jpa.query-methods.query-creation}

一般来说，JPA 的查询创建机制如 [查询方法](https://docs.spring.io/spring-data/commons/reference/4.1/repositories/query-methods.html) 中所述的方式工作。下面的示例展示了一个 JPA 查询方法会被转换成什么：

**从方法名创建查询**

```java
public interface UserRepository extends Repository<User, Long> {

  List<User> findByEmailAddressAndLastname(String emailAddress, String lastname);
}
```

我们使用 JPQL 创建查询，该查询会被转换为：`select u from User u where u.emailAddress = ?1 and u.lastname = ?2`。Spring Data JPA 会执行属性检查并遍历嵌套属性，如 [属性表达式](/spring/spring-data-jpa/repositories/query-methods-details#repositories.query-methods.query-property-expressions) 中所述。

下表描述了 JPA 支持的关键字，以及包含该关键字的方法会被转换成什么：

**方法名中支持的关键字**

| 关键字 | 示例 | JPQL 片段 |
| --- | --- | --- |
| `Distinct` | `findDistinctByLastnameAndFirstname` | `select distinct ... where x.lastname = ?1 and x.firstname = ?2` |
| `And` | `findByLastnameAndFirstname` | `… where x.lastname = ?1 and x.firstname = ?2` |
| `Or` | `findByLastnameOrFirstname` | `… where x.lastname = ?1 or x.firstname = ?2` |
| `Is`, `Equals` | `findByFirstname`,`findByFirstnameIs`,`findByFirstnameEquals` | `… where x.firstname = ?1`（如果参数为 `null`，则为 `… where x.firstname IS NULL`） |
| `Between` | `findByStartDateBetween` | `… where x.startDate between ?1 and ?2` |
| `LessThan` | `findByAgeLessThan` | `… where x.age < ?1` |
| `LessThanEqual` | `findByAgeLessThanEqual` | `… where x.age \<= ?1` |
| `GreaterThan` | `findByAgeGreaterThan` | `… where x.age > ?1` |
| `GreaterThanEqual` | `findByAgeGreaterThanEqual` | `… where x.age >= ?1` |
| `After` | `findByStartDateAfter` | `… where x.startDate > ?1` |
| `Before` | `findByStartDateBefore` | `… where x.startDate < ?1` |
| `IsNull`, `Null` | `findByAge(Is)Null` | `… where x.age is null` |
| `IsNotNull`, `NotNull` | `findByAge(Is)NotNull` | `… where x.age is not null` |
| `Like` | `findByFirstnameLike` | `… where x.firstname like ?1` |
| `NotLike` | `findByFirstnameNotLike` | `… where x.firstname not like ?1` |
| `StartingWith` | `findByFirstnameStartingWith` | `… where x.firstname like ?1`（绑定的参数末尾追加 `%`） |
| `EndingWith` | `findByFirstnameEndingWith` | `… where x.firstname like ?1`（绑定的参数开头添加 `%`） |
| `Containing` | `findByFirstnameContaining` | `… where x.firstname like ?1`（绑定的参数两端用 `%` 包裹） |
| `OrderBy` | `findByAgeOrderByLastnameDesc` | `… where x.age = ?1 order by x.lastname desc` |
| `Not` | `findByLastnameNot` | `… where x.lastname <> ?1`（如果参数为 `null`，则为 `… where x.lastname IS NOT NULL`） |
| `In` | `findByAgeIn(Collection<Age> ages)` | `… where x.age in ?1` |
| `NotIn` | `findByAgeNotIn(Collection<Age> ages)` | `… where x.age not in ?1` |
| `True` | `findByActiveTrue()` | `… where x.active = true` |
| `False` | `findByActiveFalse()` | `… where x.active = false` |
| `IgnoreCase` | `findByFirstnameIgnoreCase` | `… where UPPER(x.firstname) = UPPER(?1)` |

::: info 注意
`In` 和 `NotIn` 也接受 `Collection` 的任意子类、数组或可变参数作为参数。同一逻辑运算符的其他语法形式，请查阅 [仓库查询关键字](/spring/spring-data-jpa/repositories/query-keywords-reference)。
:::

::: warning 警告
`DISTINCT` 可能比较棘手，并不总能产生你期望的结果。
例如，`select distinct u from User u` 产生的结果与 `select distinct u.lastname from User u` 完全不同。
在第一种情况下，由于包含了 `User.id`，不会有任何重复，因此你会得到整张表，并且结果是 `User` 对象。

而后一个查询会把关注点缩小到 `User.lastname` 上，找出该表中所有不重复的姓氏。
这也会产生 `List<String>` 结果集，而不是 `List<User>` 结果集。

`countDistinctByLastname(String lastname)` 也可能产生意外的结果。
Spring Data JPA 会派生出 `select count(distinct u.id) from User u where u.lastname = ?1`。
同样，由于 `u.id` 不会出现任何重复，该查询会统计所有具有所绑定姓氏的用户。
这与 `countByLastname(String lastname)` 是一样的！

那么这个查询到底有什么意义？是为了查找具有给定姓氏的人数？还是为了查找具有所绑定姓氏的 *不同* 人数？
还是为了查找 *不同姓氏* 的数量？（最后这个是完全不同的查询！）
使用 `distinct` 有时需要手写查询并使用 `@Query` 来最好地获取你想要的信息，因为你可能还需要一个投影
来承接结果集。
:::

### 基于注解的配置 {#jpa.query-methods.named-queries.annotation-based-configuration}

基于注解的配置的优点是不需要编辑另一个配置文件，从而降低维护工作量。为此付出的代价是，每新增一个查询声明都需要重新编译领域类。

**基于注解的命名查询配置**

```java
@Entity
@NamedQuery(name = "User.findByEmailAddress",
  query = "select u from User u where u.emailAddress = ?1")
public class User {

}
```

## 使用 JPA 命名查询 {#jpa.query-methods.named-queries}

::: info 注意
这些示例使用了 `<named-query />` 元素和 `@NamedQuery` 注解。这些配置元素中的查询必须使用 JPA 查询语言定义。当然，你也可以使用 `<named-native-query />` 或 `@NamedNativeQuery`。这些元素允许你用原生 SQL 定义查询，但会失去数据库平台无关性。
:::

### XML 命名查询定义 {#jpa.query-methods.named-queries.xml-named-query-definition}

要使用 XML 配置，请将所需的 `<named-query />` 元素添加到位于类路径 `META-INF` 文件夹下的 `orm.xml` JPA 配置文件中。通过使用某种既定的命名约定，可以启用命名查询的自动调用。更多详情见下文。

**XML 命名查询配置**

```xml
<named-query name="User.findByLastname">
  <query>select u from User u where u.lastname = ?1</query>
</named-query>
```

该查询有一个特殊的名称，用于在运行时解析它。

### 声明接口 {#jpa.query-methods.named-queries.declaring-interfaces}

要使用这些命名查询，请按如下方式定义 `UserRepository`：

**在 UserRepository 中声明查询方法**

```java
public interface UserRepository extends JpaRepository<User, Long> {

  List<User> findByLastname(String lastname);

  User findByEmailAddress(String emailAddress);
}
```

Spring Data 会尝试将对这些方法的调用解析为命名查询，名称以所配置领域类的简单名称开头，后跟以点号分隔的方法名。
因此，前面的示例会使用之前定义的命名查询，而不是尝试从方法名创建查询。

## 使用 `@Query` {#jpa.query-methods.at-query}

使用命名查询为实体声明查询是一种可行的方法，在查询数量较少时效果很好。由于查询本身与运行它们的 Java 方法相关联，你实际上可以使用 Spring Data JPA 的 `@Query` 注解将查询直接绑定到方法上，而不是将它们注解到领域类上。这样可以使领域类摆脱持久化相关的信息，并将查询与仓库接口放在一起。

注解在查询方法上的查询优先于使用 `@NamedQuery` 定义的查询或在 `orm.xml` 中声明的命名查询。

下面的示例展示了使用 `@Query` 注解创建的查询：

**使用 `@Query` 在查询方法上声明查询**

```java
public interface UserRepository extends JpaRepository<User, Long> {

  @Query("select u from User u where u.emailAddress = ?1")
  User findByEmailAddress(String emailAddress);
}
```

### 使用高级 `LIKE` 表达式 {#jpa.query-methods.at-query.advanced-like}

对于使用 `@Query` 手动定义的查询，其运行机制允许在查询定义中使用高级 `LIKE` 表达式，如下例所示：

**@Query 中的高级 `like` 表达式**

```java
public interface UserRepository extends JpaRepository<User, Long> {

  @Query("select u from User u where u.firstname like %?1")
  List<User> findByFirstnameEndsWith(String firstname);
}
```

在前面的示例中，`LIKE` 分隔字符（`%`）会被识别，查询会被转换为有效的 JPQL 查询（移除 `%`）。运行查询时，传递给方法调用的参数会用先前识别出的 `LIKE` 模式进行补充。

### 原生查询 {#jpa.query-methods.at-query.native}

使用 `@NativeQuery` 注解可以运行原生查询，如下例所示：

**使用 `@NativeQuery` 在查询方法上声明原生查询**

```java
public interface UserRepository extends JpaRepository<User, Long> {

  @NativeQuery(value = "SELECT * FROM USERS WHERE EMAIL_ADDRESS = ?1")
  User findByEmailAddress(String emailAddress);
}
```

::: info 注意
`@NativeQuery` 注解主要是 `@Query(nativeQuery=true)` 的组合注解，但它还提供了额外的属性，例如 `sqlResultSetMapping`，以便利用 JPA 的 `@SqlResultSetMapping(…)`。
:::

::: info 注意
Spring Data 可以为分页和排序重写简单查询。
更复杂的查询则需要类路径上有 [JSqlParser](https://github.com/JSQLParser/JSqlParser)，或者在代码中声明 `countQuery`。
更多详情请参见下面的示例。
:::

**使用 `@NativeQuery` 在查询方法上为分页声明原生计数查询**

```java
public interface UserRepository extends JpaRepository<User, Long> {

  @NativeQuery(value = "SELECT * FROM USERS WHERE LASTNAME = ?1",
    countQuery = "SELECT count(*) FROM USERS WHERE LASTNAME = ?1")
  Page<User> findByLastname(String lastname, Pageable pageable);
}
```

类似的方法也适用于命名原生查询：为查询复制一份并添加 `.count` 后缀即可。不过，你可能需要为计数查询注册一个结果集映射。

除了获取映射后的结果，原生查询还允许你通过选择 `Map` 容器作为方法的返回类型，从数据库读取原始的 `Tuple`。
结果 Map 包含表示实际数据库列名及其值的键值对。

**返回原始列名/值对的原生查询**

```java
interface UserRepository extends JpaRepository<User, Long> {

  @NativeQuery("SELECT * FROM USERS WHERE EMAIL_ADDRESS = ?1")
  Map<String, Object> findRawMapByEmail(String emailAddress);      (1)

  @NativeQuery("SELECT * FROM USERS WHERE LASTNAME = ?1")
  List<Map<String, Object>> findRawMapByLastname(String lastname); (2)
}
```

1. 由 `Tuple` 支撑的单个 `Map` 结果。
2. 由多个 `Tuple` 支撑的多个 `Map` 结果。

::: info 注意
基于字符串的 Tuple 查询仅受 Hibernate 支持。
Eclipselink 仅支持基于 Criteria 的 Tuple 查询。
:::

### 查询内省与重写 {#jpa.query-methods.query-introspection-rewriting}

Spring Data JPA 提供了丰富的功能，可用于运行各种形式的查询。
具体来说，对于一个声明的查询，Spring Data JPA 可以：

- 内省查询的投影，并为接口投影运行 tuple 查询
- 如果查询使用构造器表达式，则使用 DTO 投影；当查询声明了实体别名或只是多个表达式的 multi-select 时，重写投影
- 应用动态排序
- 派生 `COUNT` 查询

为此，我们提供了专门针对 HQL（Hibernate）和 EQL（EclipseLink）方言的查询解析器，因为这些方言定义明确。
而 SQL 在不同方言之间存在相当大的差异。
因此，Spring Data 永远不可能支持所有复杂程度的查询。
我们并不是通用的 SQL 解析库，而是一个通过简化查询执行来提高开发者生产力的库。
我们内置的 SQL 查询增强器仅支持对简单查询进行内省和 `COUNT` 查询派生。
更复杂的查询则需要使用 [JSqlParser](https://github.com/JSQLParser/JSqlParser)，或者通过 `@Query(countQuery=…)` 提供 `COUNT` 查询。
如果类路径上有 JSqlParser，Spring Data JPA 会将其用于原生查询。

如需对选择进行细粒度控制，可以使用 `@EnableJpaRepositories` 配置 [`QueryEnhancerSelector`](https://docs.spring.io/spring-data/jpa/reference/4.1/api/java/org/springframework/data/jpa/repository/query/QueryEnhancerSelector.html)：

**使用 JavaConfig 配置 Spring Data JPA 仓库**

```java
@Configuration
@EnableJpaRepositories(queryEnhancerSelector = MyQueryEnhancerSelector.class)
class ApplicationConfig {
  // …
}
```

`QueryEnhancerSelector` 是一个策略接口，用于根据具体查询选择 [`QueryEnhancer`](https://docs.spring.io/spring-data/jpa/reference/4.1/api/java/org/springframework/data/jpa/repository/query/QueryEnhancer.html)。
如果需要，你也可以提供自己的 `QueryEnhancer` 实现。

### 应用 QueryRewriter {#jpa.query-methods.query-rewriter}

有时，无论你尝试应用多少特性，似乎都无法让 Spring Data JPA 在查询发送到 `EntityManager` 之前对其应用你想要的所有处理。

你可以在查询发送到 `EntityManager` 之前拿到它并对其进行“重写”。
也就是说，你可以在最后一刻做任何修改。
查询重写会应用于实际查询，并在适用时应用于计数查询。
计数查询经过了优化，因此要么不需要，要么通过其他方式获取计数，例如在存在外围事务时从 Hibernate 的 `SelectionQuery` 派生。

**使用 `@Query` 和 `@NativeQuery` 声明 QueryRewriter**

```java
public interface MyRepository extends JpaRepository<User, Long> {

		@NativeQuery(value = "select original_user_alias.* from SD_USER original_user_alias",
				queryRewriter = MyQueryRewriter.class)
		List<User> findByNativeQuery(String param);

		@Query(value = "select original_user_alias from User original_user_alias",
                queryRewriter = MyQueryRewriter.class)
		List<User> findByNonNativeQuery(String param);
}
```

此示例同时展示了一个原生（纯 SQL）重写器和一个 JPQL 查询，二者使用同一个 `QueryRewriter`。
在这种情况下，Spring Data JPA 会在应用上下文中查找已注册的相应类型的 bean。

你可以像这样编写查询重写器：

**`QueryRewriter` 示例**

```java
public class MyQueryRewriter implements QueryRewriter {

     @Override
     public String rewrite(String query, Sort sort) {
         return query.replaceAll("original_user_alias", "rewritten_user_alias");
     }
}
```

你必须确保 `QueryRewriter` 已注册到应用上下文中，无论是通过使用 Spring Framework 的某个
基于 `@Component` 的注解，还是将其作为 `@Configuration` 类中 `@Bean` 方法的一部分。

另一种选择是让仓库本身实现该接口。

**提供 `QueryRewriter` 的仓库**

```java
public interface MyRepository extends JpaRepository<User, Long>, QueryRewriter {

		@Query(value = "select original_user_alias.* from SD_USER original_user_alias",
                nativeQuery = true,
				queryRewriter = MyRepository.class)
		List<User> findByNativeQuery(String param);

		@Query(value = "select original_user_alias from User original_user_alias",
                queryRewriter = MyRepository.class)
		List<User> findByNonNativeQuery(String param);

		@Override
		default String rewrite(String query, Sort sort) {
			return query.replaceAll("original_user_alias", "rewritten_user_alias");
		}
}
```

根据你使用 `QueryRewriter` 所做的事情，可能建议使用多个重写器，并分别注册到应用上下文中。

::: info 注意
在基于 CDI 的环境中，Spring Data JPA 会在 `BeanManager` 中搜索你对
`QueryRewriter` 的实现的实例。
:::

## 使用 Sort {#jpa.query-methods.sorting}

排序可以通过提供 `PageRequest` 或直接使用 `Sort` 来完成。`Sort` 的 `Order` 实例中实际使用的属性需要与你的领域模型匹配，这意味着它们需要解析为查询中使用的某个属性或别名。JPQL 将其定义为状态字段路径表达式（state field path expression）。

::: info 注意
使用任何不可引用的路径表达式都会导致 `Exception`。
:::

不过，将 `Sort` 与 [`@Query`](/spring/spring-data-jpa/jpa/query-methods#jpa.query-methods.at-query) 一起使用时，可以在 `ORDER BY` 子句中混入未经路径检查、包含函数的 `Order` 实例。之所以可行，是因为 `Order` 会被追加到给定的查询字符串之后。默认情况下，Spring Data JPA 会拒绝任何包含函数调用的 `Order` 实例，但你可以使用 `JpaSort.unsafe` 添加可能不安全的排序。

下面的示例使用了 `Sort` 和 `JpaSort`，其中包括 `JpaSort` 上的 unsafe 选项：

**使用 `Sort` 和 `JpaSort`**

```java
public interface UserRepository extends JpaRepository<User, Long> {

  @Query("select u from User u where u.lastname like ?1%")
  List<User> findByAndSort(String lastname, Sort sort);

  @Query("select u.id, LENGTH(u.firstname) as fn_len from User u where u.lastname like ?1%")
  List<Object[]> findByAsArrayAndSort(String lastname, Sort sort);
}

repo.findByAndSort("lannister", Sort.by("firstname"));                (1)
repo.findByAndSort("stark", Sort.by("LENGTH(firstname)"));            (2)
repo.findByAndSort("targaryen", JpaSort.unsafe("LENGTH(firstname)")); (3)
repo.findByAsArrayAndSort("bolton", Sort.by("fn_len"));               (4)
```

1. 指向领域模型中属性的有效 `Sort` 表达式。
2. 包含函数调用的无效 `Sort`。
   会抛出异常。
3. 包含显式 *不安全* `Order` 的有效 `Sort`。
4. 指向带别名函数的有效 `Sort` 表达式。

### JpaSort.unsafe(…) 的限制 {#jpasort-unsafe-limitations}

`JpaSort.unsafe(…)` 以两种模式运行：

- 与派生查询或基于字符串的查询一起使用时，排序字符串会被追加到查询之后。
- 与按示例查询（Query by Example）或 Specification（使用 `CriteriaQuery`）一起使用时，排序表达式会被解析并作为表达式添加到 `CriteriaQuery` 中。
- `JpaSort.JpaOrder.withUnsafe(…)` 会创建一个新的 `JpaSort`，将当前的排序方向、大小写敏感性和 null 处理方式应用于给定的属性。
  查询表达式可以包含函数调用、各种子句（例如 `CASE WHEN`、算术表达式）或属性路径。
  排序转换不支持子查询表达式、`TREAT` 和 `CAST`。

## 滚动遍历大型查询结果 {#jpa.query-methods.scroll}

在处理大型数据集时，[滚动](/spring/spring-data-jpa/repositories/query-methods-details#repositories.scrolling) 可以帮助你高效地处理这些结果，而无需将所有结果加载到内存中。

你有多种方式来消费大型查询结果：

1. [分页](/spring/spring-data-jpa/repositories/query-methods-details#repositories.paging-and-sorting)。
   你已经在上一章中了解了 `Pageable` 和 `PageRequest`。
2. [基于偏移量的滚动](/spring/spring-data-jpa/repositories/query-methods-details#repositories.scrolling.offset)。
   这是一种比分页更轻量的方式，因为它不需要结果总数。
3. [基于键集的滚动](/spring/spring-data-jpa/repositories/query-methods-details#repositories.scrolling.keyset)。
   这种方式通过 [利用数据库索引，避免了基于偏移量获取结果的缺点](https://use-the-index-luke.com/no-offset)。

关于针对你的具体场景 [最适合使用哪种方式](/spring/spring-data-jpa/repositories/query-methods-details#repositories.scrolling.guidance)，请阅读更多内容。

你可以将 Scroll API 用于查询方法、[Query-by-Example](/spring/spring-data-jpa/repositories/query-by-example) 和 [Querydsl](/spring/spring-data-jpa/repositories/core-extensions#core.extensions.querydsl)。

::: info 注意
目前尚不支持使用基于字符串的查询方法进行滚动。
使用存储过程 `@Procedure` 查询方法同样不支持滚动。
:::

## 使用命名参数 {#jpa.named-parameters}

默认情况下，Spring Data JPA 使用基于位置的参数绑定，如前面所有示例所示。
这使得查询方法在涉及参数位置的重构时容易出错。
为了解决这个问题，你可以使用 `@Param` 注解为方法参数指定一个具体名称，并在查询中绑定该名称，如下例所示：

**使用命名参数**

```java
public interface UserRepository extends JpaRepository<User, Long> {

  @Query("select u from User u where u.firstname = :firstname or u.lastname = :lastname")
  User findByLastnameOrFirstname(@Param("lastname") String lastname,
                                 @Param("firstname") String firstname);
}
```

::: info 注意
方法参数的顺序根据它们在所定义查询中的顺序进行了调换。
:::

::: info 注意
从版本 4 开始，Spring 完全支持基于 `-parameters` 编译器标志的 Java 8 参数名发现。在构建中使用此标志作为调试信息的替代方案，即可对命名参数省略 `@Param` 注解。
:::

## 模板化查询与表达式 {#jpa.query.spel-expressions}

我们支持在使用 `@Query` 手动定义的查询中使用受限的表达式。
运行查询时，这些表达式会基于一组预定义的变量进行求值。

::: info 注意
如果你不熟悉值表达式，请参阅 [值表达式基础](/spring/spring-data-jpa/jpa/value-expressions)，了解 SpEL 表达式和属性占位符。
:::

Spring Data JPA 支持一个名为 `entityName` 的模板变量。
其用法为 `select x from #{#entityName} x`。
它会插入与给定仓库关联的领域类型的 `entityName`。
`entityName` 的解析规则如下：
\* 如果领域类型在 `@Entity` 注解上设置了 name 属性，则使用该名称。
\* 否则，使用领域类型的简单类名。

下面的示例演示了在查询字符串中使用 `#{#entityName}` 表达式的一个用例：你希望定义一个包含查询方法和手动定义查询的仓库接口：

**在仓库查询方法中使用 SpEL 表达式：entityName**

```java
@Entity
public class User {

  @Id
  @GeneratedValue
  Long id;

  String lastname;
}

public interface UserRepository extends JpaRepository<User,Long> {

  @Query("select u from #{#entityName} u where u.lastname = ?1")
  List<User> findByLastname(String lastname);
}
```

为了避免在 `@Query` 注解的查询字符串中写明实际的实体名称，你可以使用 `#{#entityName}` 变量。

::: info 注意
`entityName` 可以通过 `@Entity` 注解进行自定义。
SpEL 表达式不支持 `orm.xml` 中的自定义。
:::

当然，你也可以直接在查询声明中使用 `User`，但那样的话你还需要同时修改查询。
对 `#entityName` 的引用能够感知将来可能将 `User` 类重新映射为其他实体名称的情况（例如，通过使用 `@Entity(name = "MyUser")`）。

在查询字符串中使用 `#{#entityName}` 表达式的另一个用例是：你希望定义一个通用的仓库接口，并为具体的领域类型定义专门的仓库接口。
为了不在具体接口上重复定义自定义查询方法，你可以在通用仓库接口的 `@Query` 注解的查询字符串中使用实体名称表达式，如下例所示：

**在仓库查询方法中使用 SpEL 表达式：带继承的 entityName**

```java
@MappedSuperclass
public abstract class AbstractMappedType {
  …
  String attribute;
}

@Entity
public class ConcreteType extends AbstractMappedType { … }

@NoRepositoryBean
public interface MappedTypeRepository<T extends AbstractMappedType>
  extends Repository<T, Long> {

  @Query("select t from #{#entityName} t where t.attribute = ?1")
  List<T> findAllByAttribute(String attribute);
}

public interface ConcreteRepository
  extends MappedTypeRepository<ConcreteType> { … }
```

在前面的示例中，`MappedTypeRepository` 接口是若干继承自 `AbstractMappedType` 的领域类型的公共父接口。
它还定义了通用的 `findAllByAttribute(…)` 方法，该方法可用于专门仓库接口的实例。
如果你现在在 `ConcreteRepository` 上调用 `findAllByAttribute(…)`，查询就会变成 `select t from ConcreteType t where t.attribute = ?1`。

你还可以使用表达式来控制方法参数。
在这些表达式中，实体名称不可用，但参数可用。
可以通过名称或索引访问它们，如下例所示。

**在仓库查询方法中使用值表达式：访问参数**

```java
@Query("select u from User u where u.firstname = ?1 and u.firstname=?#{[0]} and u.emailAddress = ?#{principal.emailAddress}")
List<User> findByFirstnameAndCurrentUserWithCustomQuery(String firstname);
```

对于 `like` 条件，人们经常希望在字符串类型参数的开头或结尾追加 `%`。
这可以通过在绑定参数标记或 SpEL 表达式的前面或后面加上 `%` 来实现。
下面的示例同样演示了这一点。

**在仓库查询方法中使用值表达式：通配符快捷方式**

```java
@Query("select u from User u where u.lastname like %:#{[0]}% and u.lastname like %:lastname%")
List<User> findByLastnameWithSpelExpression(@Param("lastname") String lastname);
```

当 `like` 条件使用的值来自不安全的来源时，应当对这些值进行清理，使其不能包含任何通配符，从而防止攻击者选取超出其权限范围的数据。
为此，SpEL 上下文中提供了 `escape(String)` 方法。
它会在第一个参数中所有 `_` 和 `%` 的实例前加上第二个参数中的单个字符作为前缀。
结合 JPQL 和标准 SQL 中 `like` 表达式可用的 `escape` 子句，可以轻松地清理绑定参数。

**在仓库查询方法中使用值表达式：清理输入值**

```java
@Query("select u from User u where u.firstname like %?#{escape([0])}% escape ?#{escapeCharacter()}")
List<User> findContainingEscaped(String namePart);
```

在仓库接口中有了这个方法声明后，`findContainingEscaped("Peter_")` 会找到 `Peter_Parker`，但不会找到 `Peter Parker`。
所使用的转义字符可以通过设置 `@EnableJpaRepositories` 注解的 `escapeCharacter` 来配置。
注意，SpEL 上下文中可用的 `escape(String)` 方法只会转义 SQL 和 JPQL 的标准通配符 `_` 和 `%`。
如果底层数据库或 JPA 实现支持其他通配符，这些通配符不会被转义。

**在仓库查询方法中使用值表达式：配置属性**

```java
@Query("select u from User u where u.applicationName = ?${spring.application.name:unknown}")
List<User> findContainingEscaped(String namePart);
```

如果你希望在运行时从 `Environment` 解析某个属性，也可以在查询方法中引用配置属性名称，包括回退值。
该属性在查询执行时进行求值。
通常，属性占位符会解析为类似字符串的值。

## 其他方法 {#jpa.query.other-methods}

Spring Data JPA 提供了许多构建查询的方式。
但有时，你的查询可能过于复杂，以上提供的技术无法应对。
在这种情况下，可以考虑：

- 如果你还没有这样做，可以直接使用 [`@Query`](/spring/spring-data-jpa/jpa/query-methods#jpa.query-methods.at-query) 自己编写查询。

- 如果这仍不能满足你的需求，可以考虑实现一个 [自定义实现](/spring/spring-data-jpa/repositories/custom-implementations)。这让你可以在仓库中注册一个方法，而实现则完全由你决定。这使你能够：

  - 直接与 `EntityManager` 交互（编写纯 HQL/JPQL/EQL/原生 SQL 或使用 **Criteria API**）
  - 利用 Spring Framework 的 `JdbcTemplate`（原生 SQL）
  - 使用其他第三方数据库工具包。

- 另一种选择是将查询放到数据库中，然后使用 Spring Data JPA 的 [`@StoredProcedure` 注解](/spring/spring-data-jpa/jpa/stored-procedures)；如果是数据库函数，则使用 [`@Query` 注解](/spring/spring-data-jpa/jpa/query-methods#jpa.query-methods.at-query) 并通过 `CALL` 调用它。

当你需要最大程度地控制查询，同时仍希望由 Spring Data JPA 提供资源管理时，这些策略可能最为有效。

## 修改查询 {#jpa.modifying-queries}

前面的所有章节都介绍了如何声明查询来访问给定的实体或实体集合。
你可以使用 [Spring Data 仓库的自定义实现](https://docs.spring.io/spring-data/commons/reference/4.1/repositories/custom-implementations.html) 中介绍的自定义方法机制来添加自定义的修改行为。
这种方法适用于实现全面的自定义功能；而对于只需要参数绑定的修改查询，你可以通过在查询方法上添加 `@Modifying` 注解来实现，如下例所示：

**声明修改查询**

```java
@Modifying
@Query("update User u set u.firstname = ?1 where u.lastname = ?2")
int setFixedFirstnameFor(String firstname, String lastname);
```

这样做会将注解在该方法上的查询作为更新查询而非选择查询来触发。由于执行修改查询后 `EntityManager` 中可能包含过时的实体，我们不会自动清除它（详情请参阅 `EntityManager.clear()` 的 [JavaDoc](https://jakarta.ee/specifications/persistence/3.2/apidocs/jakarta.persistence/jakarta/persistence/EntityManager.html)），因为这实际上会丢弃 `EntityManager` 中所有仍待处理的未刷新更改。
如果你希望自动清除 `EntityManager`，可以将 `@Modifying` 注解的 `clearAutomatically` 属性设置为 `true`。

`@Modifying` 注解仅在与 `@Query` 注解结合使用时才有意义。
派生查询方法或自定义方法不需要此注解。

### 派生删除查询 {#jpa.modifying-queries.derived-delete}

Spring Data JPA 还支持派生删除查询，让你不必显式声明 JPQL 查询，如下例所示：

**使用派生删除查询**

```java
interface UserRepository extends Repository<User, Long> {

  void deleteByRoleId(long roleId);

  @Modifying
  @Query("delete from User u where u.role.id = ?1")
  void deleteInBulkByRoleId(long roleId);
}
```

尽管 `deleteByRoleId(…)` 方法看起来与 `deleteInBulkByRoleId(…)` 产生的结果基本相同，但这两个方法声明在运行方式上存在一个重要区别。
顾名思义，后一个方法会对数据库发出单条 JPQL 查询（即注解中定义的那条）。
这意味着，即使是当前已加载的 `User` 实例也不会触发生命周期回调。

为了确保生命周期回调真正被调用，对 `deleteByRoleId(…)` 的调用会先运行一个查询，然后逐个删除返回的实例，以便持久化提供者能够在这些实体上真正调用 `@PreRemove` 回调。

实际上，派生删除查询是运行查询然后对结果调用 `CrudRepository.delete(Iterable<User> users)` 的快捷方式，并使其行为与 `CrudRepository` 中其他 `delete(…)` 方法的实现保持一致。

::: info 注意
删除大量对象时，你需要考虑性能影响，以确保有足够的可用内存。
所有结果对象在删除之前都会被加载到内存中，并保存在会话中，直到刷新或事务完成。
:::

## 应用查询提示 {#jpa.query-hints}

要将 JPA 查询提示应用于仓库接口中声明的查询，可以使用 `@QueryHints` 注解。
它接受一个 JPA `@QueryHint` 注解数组，以及一个布尔标志，用于在应用分页时禁用对额外触发的计数查询应用这些提示，如下例所示：

**在仓库方法上使用 QueryHints**

```java
public interface UserRepository extends Repository<User, Long> {

  @QueryHints(value = { @QueryHint(name = "name", value = "value")},
              forCounting = false)
  Page<User> findByLastname(String lastname, Pageable pageable);
}
```

前面的声明会对实际查询应用所配置的 `@QueryHint`，但不会将其应用于为计算总页数而触发的计数查询。

::: info 注意
使用 Java `Stream<T>` 时，请结合你的 JPA 提供者和 JDBC 驱动查看 [`Stream` 语义与资源处理](/spring/spring-data-jpa/repositories/query-return-types-reference#return-type.stream)，尤其要考虑提供者特定的获取行为以及驱动的 fetch-size 设置。
:::

### 为查询添加注释 {#jpa.query-hints.comments}

有时，你需要根据数据库性能来调试某个查询。
数据库管理员给你看的查询可能与你使用 `@Query` 编写的查询看起来 **非常** 不同，或者
与你所设想的 Spring Data JPA 为自定义查找方法或按示例查询生成的查询完全不一样。

为了让这个过程更轻松，你可以通过应用 `@Meta` 注解，向几乎任何 JPA 操作（无论是查询还是其他操作）
插入自定义注释。

**将 `@Meta` 注解应用于仓库操作**

```java
public interface RoleRepository extends JpaRepository<Role, Integer> {

	@Meta(comment = "find roles by name")
	List<Role> findByName(String name);

	@Override
	@Meta(comment = "find roles using QBE")
	<S extends Role> List<S> findAll(Example<S> example);

	@Meta(comment = "count roles for a given name")
	long countByName(String name);

	@Override
	@Meta(comment = "exists based on QBE")
	<S extends Role> boolean exists(Example<S> example);
}
```

这个示例仓库既有自定义查找方法，也有对从 `JpaRepository` 继承的操作的重写。
无论哪种方式，`@Meta` 注解都可以让你添加一个 `comment`，它会在查询发送到数据库之前被插入到查询中。

还需要注意的是，此功能并不仅限于查询。它还扩展到了 `count` 和 `exists` 操作。
虽然这里没有展示，但它也扩展到了某些 `delete` 操作。

::: warning 重要
尽管我们已尝试在所有可能的地方应用此功能，但底层 `EntityManager` 的某些操作并不支持注释。例如，`entityManager.createQuery()` 被明确记录为支持注释，但 `entityManager.find()` 操作则不支持。
:::

JPQL 日志和 SQL 日志都不是 JPA 中的标准，因此每个提供者都需要自定义配置，如下面各节所示。

#### 激活 Hibernate 注释 {#activating-hibernate-comments}

要在 Hibernate 中激活查询注释，必须将 `hibernate.use_sql_comments` 设置为 `true`。

如果你使用基于 Java 的配置，可以这样做：

**基于 Java 的 JPA 配置**

```java
@Bean
public Properties jpaProperties() {

	Properties properties = new Properties();
	properties.setProperty("hibernate.use_sql_comments", "true");
	return properties;
}
```

如果你有 `persistence.xml` 文件，可以在其中进行设置：

**基于 `persistence.xml` 的配置**

```xml
<persistence-unit name="my-persistence-unit">

   ...registered classes...

	<properties>
		<property name="hibernate.use_sql_comments" value="true" />
	</properties>
</persistence-unit>
```

最后，如果你使用的是 Spring Boot，则可以在 `application.properties` 文件中进行设置：

**基于 Spring Boot 属性的配置**

```
spring.jpa.properties.hibernate.use_sql_comments=true
```

#### 激活 EclipseLink 注释 {#activating-eclipselink-comments}

要在 EclipseLink 中激活查询注释，必须将 `eclipselink.logging.level.sql` 设置为 `FINE`。

如果你使用基于 Java 的配置，可以这样做：

**基于 Java 的 JPA 配置**

```java
@Bean
public Properties jpaProperties() {

	Properties properties = new Properties();
	properties.setProperty("eclipselink.logging.level.sql", "FINE");
	return properties;
}
```

如果你有 `persistence.xml` 文件，可以在其中进行设置：

**基于 `persistence.xml` 的配置**

```xml
<persistence-unit name="my-persistence-unit">

   ...registered classes...

	<properties>
		<property name="eclipselink.logging.level.sql" value="FINE" />
	</properties>
</persistence-unit>
```

最后，如果你使用的是 Spring Boot，则可以在 `application.properties` 文件中进行设置：

**基于 Spring Boot 属性的配置**

```
spring.jpa.properties.eclipselink.logging.level.sql=FINE
```

## 配置 Fetch 图与 Load 图 {#jpa.entity-graph}

JPA 2.1 规范引入了对指定 Fetch 图和 Load 图的支持，我们也通过 `@EntityGraph` 注解提供支持，它允许你引用 `@NamedEntityGraph` 定义。你可以在实体上使用该注解来配置所生成查询的获取计划。获取的类型（`Fetch` 或 `Load`）可以通过 `@EntityGraph` 注解的 `type` 属性进行配置。更多参考请参阅 JPA 2.1 规范 3.7.4 节。

下面的示例展示了如何在实体上定义命名实体图：

**在实体上定义命名实体图。**

```java
@Entity
@NamedEntityGraph(name = "GroupInfo.detail",
  attributeNodes = @NamedAttributeNode("members"))
public class GroupInfo {

  // default fetch mode is lazy.
  @ManyToMany
  List<GroupMember> members = new ArrayList<GroupMember>();

  …
}
```

下面的示例展示了如何在仓库查询方法上引用命名实体图：

**在仓库查询方法上引用命名实体图定义。**

```java
public interface GroupRepository extends CrudRepository<GroupInfo, String> {

  @EntityGraph(value = "GroupInfo.detail", type = EntityGraphType.LOAD)
  GroupInfo getByGroupName(String name);

}
```

也可以使用 `@EntityGraph` 定义临时（ad hoc）实体图。所提供的 `attributePaths` 会被转换为相应的 `EntityGraph`，而无需在领域类型上显式添加 `@NamedEntityGraph`，如下例所示：

**在仓库查询方法上使用临时实体图定义**

```java
public interface GroupRepository extends CrudRepository<GroupInfo, String> {

  @EntityGraph(attributePaths = { "members" })
  GroupInfo getByGroupName(String name);

}
```

## 滚动 {#repositories.scrolling}

滚动是一种更细粒度的方式，用于分块遍历较大的结果集。
滚动由稳定排序、滚动类型（基于偏移量或基于键集的滚动）以及结果限制组成。
你可以使用属性名定义简单的排序表达式，并通过查询派生使用 [`Top` 或 `First` 关键字](/spring/spring-data-jpa/repositories/query-methods-details#repositories.limit-query-result) 定义静态的结果限制。
你可以连接多个表达式，将多个条件收集到一个表达式中。

滚动查询返回一个 `Window<T>`，通过它可以获取元素的滚动位置以获取下一个 `Window<T>`，直到你的应用程序消费完整个查询结果。
与通过获取下一批结果来消费 Java `Iterator<List<…>>` 类似，查询结果滚动允许你通过 `Window.positionAt(…)` 访问 `ScrollPosition`，如下例所示：

```java
Window<User> users = repository.findFirst10ByLastnameOrderByFirstname("Doe", ScrollPosition.offset());
do {

  for (User u : users) {
    // consume the user
  }

  if (users.isLast() || users.isEmpty()) {
    break;
  }

  // obtain the next Scroll
  users = repository.findFirst10ByLastnameOrderByFirstname("Doe", users.positionAt(users.size() - 1));
} while (!users.isEmpty());
```

::: info 注意
`ScrollPosition` 标识元素在整个查询结果中的确切位置。
查询执行将位置参数视为 *排他的*，结果将从给定位置 *之后* 开始。
`ScrollPosition#offset()` 和 `ScrollPosition#keyset()` 是 `ScrollPosition` 的特殊形式，表示滚动操作的开始。
:::

::: info 注意
上面的示例展示了静态排序和限制。
你也可以定义接受 `Sort` 对象的查询方法，以定义更复杂的排序顺序或按请求进行排序。
同样，提供 `Limit` 对象可以让你按请求定义动态限制，而不是应用静态限制。
关于动态排序和限制的更多内容，请阅读 [查询方法详解](/spring/spring-data-jpa/repositories/query-methods-details#repositories.special-parameters)。
:::

通过消费 `Window` 实例进行滚动需要相当多的条件判断才能达到最优的数据库往返次数，并且很快就会变成一项重复性的工作，而使用 `WindowIterator` 可以简化这项工作。

`WindowIterator` 提供了一个工具，无需检查是否存在下一个 `Window` 以及应用 `ScrollPosition`，从而简化了跨多个 `Window` 的滚动。

```java
WindowIterator<User> users = WindowIterator.of(position -> repository.findFirst10ByLastnameOrderByFirstname("Doe", position))
  .startingAt(ScrollPosition.offset());

while (users.hasNext()) {
  User u = users.next();
  // consume the user
}
```

### 使用偏移量滚动 {#repositories.scrolling.offset}

与分页类似，偏移量滚动使用一个偏移量计数器来跳过若干结果，让数据源只返回从给定偏移量开始的结果。
这种简单的机制避免了将大量结果发送到客户端应用程序。
然而，大多数数据库需要先物化完整的查询结果，然后服务器才能返回结果。

**在仓库查询方法中使用 `OffsetScrollPosition`**

```java
interface UserRepository extends Repository<User, Long> {

  Window<User> findFirst10ByLastnameOrderByFirstname(String lastname, OffsetScrollPosition position);
}

WindowIterator<User> users = WindowIterator.of(position -> repository.findFirst10ByLastnameOrderByFirstname("Doe", position))
  .startingAt(OffsetScrollPosition.initial()); (1)
```

1. 从无偏移量开始，以包含位置 `0` 处的元素。

::: danger 小心
`ScrollPosition.offset()` 和 `ScrollPosition.offset(0L)` 之间存在区别。
前者表示滚动操作的开始，不指向任何特定偏移量；而后者标识结果的第一个元素（位于位置 `0`）。
由于滚动的 *排他* 特性，使用 `ScrollPosition.offset(0)` 会跳过第一个元素，相当于偏移量 `1`。
:::

### 使用键集过滤滚动 {#repositories.scrolling.keyset}

基于偏移量的滚动需要大多数数据库先物化整个结果，然后服务器才能返回它。
因此，虽然客户端只能看到所请求结果的一部分，但服务器需要构建完整的结果，这会造成额外的负载。

键集过滤（Keyset-Filtering）通过利用数据库的内置能力来获取结果子集，旨在降低单个查询的计算和 I/O 需求。
这种方式维护一组键，通过将键传入查询来恢复滚动，从而有效地修正你的过滤条件。

键集过滤的核心思想是使用稳定的排序顺序开始获取结果。
当你想滚动到下一个数据块时，会获得一个 `ScrollPosition`，用于在已排序的结果中重建位置。
`ScrollPosition` 捕获了当前 `Window` 中最后一个实体的键集。
为了运行查询，重建过程会重写条件子句，使其包含所有排序字段和主键，以便数据库能够利用潜在的索引来运行查询。
数据库只需从给定的键集位置构建一个小得多的结果，而无需完全物化一个大型结果，然后再跳过结果直到到达特定的偏移量。

::: warning 警告
键集过滤要求键集属性（用于排序的属性）不可为 null。
之所以有此限制，是因为比较运算符对 `null` 值的处理因存储而异，并且需要针对有索引的数据源运行查询。
在可为 null 的属性上进行键集过滤会导致意外的结果。
:::

**在仓库查询方法中使用 `KeysetScrollPosition`**

```java
interface UserRepository extends Repository<User, Long> {

  Window<User> findFirst10ByLastnameOrderByFirstname(String lastname, KeysetScrollPosition position);
}

WindowIterator<User> users = WindowIterator.of(position -> repository.findFirst10ByLastnameOrderByFirstname("Doe", position))
  .startingAt(ScrollPosition.keyset()); (1)
```

1. 从最开始处开始，不应用额外的过滤。

当数据库中包含与排序字段匹配的索引时，键集过滤的效果最佳，因此静态排序效果很好。
应用键集过滤的滚动查询要求查询返回排序顺序中使用的属性，并且这些属性必须映射到返回的实体中。

你可以使用接口投影和 DTO 投影，但请确保包含所有用于排序的属性，以避免键集提取失败。

指定 `Sort` 顺序时，只需包含与查询相关的排序属性即可；
如果不想，你无需确保查询结果唯一。
键集查询机制会通过包含主键（或复合主键的其余部分）来修正你的排序顺序，以确保每个查询结果都是唯一的。
