# 按示例查询 {#query-by-example}

## 简介 {#query-by-example.introduction}

本章介绍按示例查询（Query by Example）并说明其用法。

按示例查询（QBE）是一种用户友好的查询技术，接口简单。
它支持动态创建查询，并且不需要你编写包含字段名的查询。
实际上，按示例查询完全不需要你使用特定于存储的查询语言来编写查询。

::: info 注意
本章讲解按示例查询的核心概念。
相关信息取自 Spring Data Commons 模块。
根据所用数据库的不同，对字符串匹配的支持可能有限。
:::

## 用法 {#query-by-example.usage}

按示例查询 API 由四部分组成：

- 探针（Probe）：字段已填充的领域对象的实际示例。
- `ExampleMatcher`：`ExampleMatcher` 包含如何匹配特定字段的详细信息。
  它可以在多个 Example 之间复用。
- `Example`：`Example` 由探针和 `ExampleMatcher` 组成。
  它用于创建查询。
- `FetchableFluentQuery`：`FetchableFluentQuery` 提供流式 API，允许对从 `Example` 派生的查询做进一步定制。
  使用流式 API 可以为查询指定排序、投影和结果处理方式。

按示例查询非常适合以下几种用例：

- 使用一组静态或动态约束查询数据存储。
- 频繁重构领域对象，而无需担心破坏现有查询。
- 独立于底层数据存储 API 进行工作。

按示例查询也有一些限制：

- 不支持嵌套或分组的属性约束，例如 `firstname = ?0 or (firstname = ?1 and lastname = ?2)`。
- 不支持匹配集合或 Map。
- 字符串匹配的支持特定于存储。
  根据所用数据库的不同，字符串匹配可以支持 starts/contains/ends/regex。
- 其他属性类型仅支持精确匹配。

开始使用按示例查询之前，需要先有一个领域对象。
首先，为你的仓库创建一个接口，如下例所示：

**示例 Person 对象**

```java
public class Person {

  @Id
  private String id;
  private String firstname;
  private String lastname;
  private Address address;

  // … getters and setters omitted
}
```

上面的示例展示了一个简单的领域对象。
可以用它来创建 `Example`。
默认情况下，值为 `null` 的字段会被忽略，字符串则按照特定于存储的默认方式进行匹配。

::: info 注意
属性是否被纳入按示例查询的条件取决于其可空性。
使用基本类型（`int`、`double`、…）的属性始终会被包含，除非 [`ExampleMatcher` 忽略了该属性路径](#query-by-example.matchers)。
:::

Example 可以通过 `of` 工厂方法构建，也可以通过 [`ExampleMatcher`](#query-by-example.matchers) 构建。`Example` 是不可变的。
下面的清单展示了一个简单的 Example：

**简单 Example**

```java
Person person = new Person();                         (1)
person.setFirstname("Dave");                          (2)

Example<Person> example = Example.of(person);         (3)
```

1. 创建领域对象的新实例。
2. 设置要查询的属性。
3. 创建 `Example`。

可以通过仓库来执行示例查询。
为此，需要让你的仓库接口继承 `QueryByExampleExecutor<T>`。
下面的清单展示了 `QueryByExampleExecutor` 接口的部分内容：

**`QueryByExampleExecutor`**

```java
public interface QueryByExampleExecutor<T> {

  <S extends T> S findOne(Example<S> example);

  <S extends T> Iterable<S> findAll(Example<S> example);

  // … more functionality omitted.
}
```

## Example 匹配器 {#query-by-example.matchers}

Example 并不局限于默认设置。
可以使用 `ExampleMatcher` 为字符串匹配、null 处理以及特定属性的设置指定自己的默认值，如下例所示：

**自定义匹配的 Example 匹配器**

```java
Person person = new Person();                          (1)
person.setFirstname("Dave");                           (2)

ExampleMatcher matcher = ExampleMatcher.matching()     (3)
  .withIgnorePaths("lastname")                         (4)
  .withIncludeNullValues()                             (5)
  .withStringMatcher(StringMatcher.ENDING);            (6)

Example<Person> example = Example.of(person, matcher); (7)
```

1. 创建领域对象的新实例。
2. 设置属性。
3. 创建一个期望所有值都匹配的 `ExampleMatcher`。
   即使不做进一步配置，它在这一阶段也已可用。
4. 构造一个新的 `ExampleMatcher`，忽略 `lastname` 属性路径。
5. 构造一个新的 `ExampleMatcher`，忽略 `lastname` 属性路径并包含 null 值。
6. 构造一个新的 `ExampleMatcher`，忽略 `lastname` 属性路径、包含 null 值并执行后缀字符串匹配。
7. 基于领域对象和配置好的 `ExampleMatcher` 创建一个新的 `Example`。

默认情况下，`ExampleMatcher` 期望探针上设置的所有值都匹配。
如果想获取与隐式定义的任一谓词匹配的结果，请使用 `ExampleMatcher.matchingAny()`。

可以为单个属性指定行为（例如 "firstname" 和 "lastname"，对于嵌套属性则为 "address.city"）。
可以通过匹配选项和大小写敏感性对其进行调整，如下例所示：

**配置匹配器选项**

```java
ExampleMatcher matcher = ExampleMatcher.matching()
  .withMatcher("firstname", endsWith())
  .withMatcher("lastname", startsWith().ignoreCase());
}
```

配置匹配器选项的另一种方式是使用 lambda（Java 8 引入）。
这种方式会创建一个回调，由实现者修改匹配器。
无需返回匹配器，因为配置选项保存在匹配器实例中。
下例展示了一个使用 lambda 的匹配器：

**使用 lambda 配置匹配器选项**

```java
ExampleMatcher matcher = ExampleMatcher.matching()
  .withMatcher("firstname", match -> match.endsWith())
  .withMatcher("firstname", match -> match.startsWith());
}
```

由 `Example` 创建的查询使用的是配置的合并视图。
默认匹配设置可以在 `ExampleMatcher` 级别设定，而单独的设置可以应用到特定的属性路径上。
在 `ExampleMatcher` 上设置的配置会被属性路径设置继承，除非属性路径上显式定义了这些配置。
属性路径上的设置优先级高于默认设置。
下表描述了各种 `ExampleMatcher` 设置的作用范围：

**`ExampleMatcher` 设置的作用范围**

| 设置 | 作用范围 |
| --- | --- |
| null 处理 | `ExampleMatcher` |
| 字符串匹配 | `ExampleMatcher` 和属性路径 |
| 忽略属性 | 属性路径 |
| 大小写敏感性 | `ExampleMatcher` 和属性路径 |
| 值转换 | 属性路径 |

## 流式 API {#query-by-example.fluent}

`QueryByExampleExecutor` 定义了流式查询方法，可通过 `findBy(Example<S> example, Function<FluentQuery.FetchableFluentQuery<S>, R> queryFunction)` 基于 `Example` 实例灵活地执行查询。

与其他方法一样，它执行的是从 `Example` 派生的查询。
不过，查询函数允许你控制查询执行中那些在其他情况下无法动态控制的方面。
这可以通过调用 `FetchableFluentQuery` 的各种中间方法和终止方法来实现。

**中间方法**

- `sortBy`：为结果应用排序。
  重复调用该方法会追加每个 `Sort`（注意，使用已排序 `Pageable` 的 `page(Pageable)` 会覆盖之前的任何排序）。
- `limit`：限制结果数量。
- `as`：指定要读取或投影成的类型。
- `project`：限制查询的属性。

**终止方法**

- `first`、`firstValue`：返回第一个值。`first` 返回 `Optional<T>`，如果查询没有产生任何结果，则返回 `Optional.empty()`。`firstValue` 是其可空变体，无需使用 `Optional`。
- `one`、`oneValue`：返回唯一的值。`one` 返回 `Optional<T>`，如果查询没有产生任何结果，则返回 `Optional.empty()`。`oneValue` 是其可空变体，无需使用 `Optional`。
  如果找到多个匹配项，则抛出 `IncorrectResultSizeDataAccessException`。
- `all`：以 `List<T>` 形式返回所有结果。
- `page(Pageable)`：以 `Page<T>` 形式返回所有结果。
- `slice(Pageable)`：以 `Slice<T>` 形式返回所有结果。
- `scroll(ScrollPosition)`：使用滚动（偏移量、键集）以 `Window<T>` 形式获取结果。
- `stream()`：返回 `Stream<T>` 以延迟处理结果。
  该流是有状态的，使用后必须关闭。
- `count` 和 `exists`：返回匹配实体的数量，或返回是否存在任何匹配。

::: info 注意
中间方法和终止方法必须在查询函数内调用。
:::

**使用流式 API 获取按 `lastname` 排序的投影 `Page`**

```java
Page<CustomerProjection> page = repository.findBy(example,
    q -> q.as(CustomerProjection.class)
          .page(PageRequest.of(0, 20, Sort.by("lastname")))
);
```

**使用流式 API 获取可能有多个结果中按 `lastname` 排序的最后一个**

```java
Optional<Customer> match = repository.findBy(example,
    q -> q.sortBy(Sort.by("lastname").descending())
          .first()
);
```

<a id="query-by-example.running"></a>

在 Spring Data JPA 中，可以将按示例查询与仓库结合使用，如下例所示：

**使用仓库进行按示例查询**

```java
public interface PersonRepository extends JpaRepository<Person, String> { … }

public class PersonService {

  @Autowired PersonRepository personRepository;

  public List<Person> findPeople(Person probe) {
    return personRepository.findAll(Example.of(probe));
  }
}
```

属性说明符接受属性名（例如 `firstname` 和 `lastname`）。可以用点号将属性串联起来进行导航（`address.city`）。还可以通过匹配选项和大小写敏感性对其进行调整。

下表列出了可用的各种 `StringMatcher` 选项，以及将其用于名为 `firstname` 的字段时的结果：

**`StringMatcher` 选项**

| 匹配方式 | 逻辑结果 |
| --- | --- |
| `DEFAULT`（区分大小写） | `firstname = ?0` |
| `DEFAULT`（不区分大小写） | `LOWER(firstname) = LOWER(?0)` |
| `EXACT`（区分大小写） | `firstname = ?0` |
| `EXACT`（不区分大小写） | `LOWER(firstname) = LOWER(?0)` |
| `STARTING`（区分大小写） | `firstname like ?0 + '%'` |
| `STARTING`（不区分大小写） | `LOWER(firstname) like LOWER(?0) + '%'` |
| `ENDING`（区分大小写） | `firstname like '%' + ?0` |
| `ENDING`（不区分大小写） | `LOWER(firstname) like '%' + LOWER(?0)` |
| `CONTAINING`（区分大小写） | `firstname like '%' + ?0 + '%'` |
| `CONTAINING`（不区分大小写） | `LOWER(firstname) like '%' + LOWER(?0) + '%'` |

::: info 注意
JPA 不支持正则表达式匹配。
:::
