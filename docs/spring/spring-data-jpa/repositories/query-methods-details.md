# 定义查询方法 {#repositories.query-methods.details}

仓库代理有两种方式根据方法名推导出特定存储的查询：

- 直接从方法名推导查询。
- 使用手动定义的查询。

可用的选项取决于实际使用的存储。
不过，必须有一种策略来决定实际创建什么样的查询。
下一节将介绍可用的选项。

## 查询查找策略 {#repositories.query-methods.query-lookup-strategies}

仓库基础设施可使用以下策略来解析查询。
使用 XML 配置时，你可以在命名空间中通过 `query-lookup-strategy` 属性配置策略。
使用 Java 配置时，你可以使用 `EnableJpaRepositories` 注解的 `queryLookupStrategy` 属性。
某些策略可能不被特定的数据存储所支持。

- `CREATE` 尝试根据查询方法名构造特定存储的查询。
  一般做法是从方法名中去掉一组已知的前缀，然后解析方法名的其余部分。
  你可以在“[查询创建](/spring/spring-data-jpa/repositories/query-methods-details#repositories.query-methods.query-creation)”中进一步了解查询的构造。
- `USE_DECLARED_QUERY` 尝试查找已声明的查询，如果找不到则抛出异常。
  查询可以通过某处的注解定义，也可以通过其他方式声明。
  请参阅具体存储的文档，了解该存储可用的选项。
  如果仓库基础设施在启动时找不到该方法已声明的查询，则会失败。
- `CREATE_IF_NOT_FOUND`（默认）组合了 `CREATE` 和 `USE_DECLARED_QUERY`。
  它首先查找已声明的查询，如果没有找到，则创建一个基于方法名的自定义查询。
  这是默认的查找策略，因此在你未进行任何显式配置时就会使用它。
  它既支持通过方法名快速定义查询，也支持根据需要引入已声明的查询来对这些查询进行自定义调优。

## 查询创建 {#repositories.query-methods.query-creation}

Spring Data 仓库基础设施内置的查询构建机制，可用于针对仓库的实体构建带约束条件的查询。

以下示例展示了如何创建多个查询：

**根据方法名创建查询**

```java
interface PersonRepository extends Repository<Person, Long> {

  List<Person> findByEmailAddressAndLastname(EmailAddress emailAddress, String lastname);

  // Enables the distinct flag for the query
  List<Person> findDistinctPeopleByLastnameOrFirstname(String lastname, String firstname);
  List<Person> findPeopleDistinctByLastnameOrFirstname(String lastname, String firstname);

  // Enabling ignoring case for an individual property
  List<Person> findByLastnameIgnoreCase(String lastname);
  // Enabling ignoring case for all suitable properties
  List<Person> findByLastnameAndFirstnameAllIgnoreCase(String lastname, String firstname);

  // Enabling static ORDER BY for a query
  List<Person> findByLastnameOrderByFirstnameAsc(String lastname);
  List<Person> findByLastnameOrderByFirstnameDesc(String lastname);
}
```

查询方法名的解析分为主语（subject）和谓词（predicate）两部分。
第一部分（`find…By`、`exists…By`）定义查询的主语，第二部分构成谓词。
引导子句（主语）可以包含更多表达式。
`find`（或其他引导关键字）与 `By` 之间的任何文本都被视为描述性文本，除非使用了结果限制关键字，例如用 `Distinct` 为要创建的查询设置 distinct 标志，或者用 [`Top`/`First` 限制查询结果](#repositories.limit-query-result)。

附录中包含了[查询方法主语关键字的完整列表](/spring/spring-data-jpa/repositories/query-keywords-reference#appendix.query.method.subject)，以及[包括排序和大小写修饰符在内的查询方法谓词关键字](/spring/spring-data-jpa/repositories/query-keywords-reference#appendix.query.method.predicate)。
不过，第一个 `By` 充当分隔符，用于标识实际条件谓词的开始。
在最基本的层面上，你可以为实体属性定义条件，并用 `And` 和 `Or` 将它们连接起来。

解析方法的实际结果取决于你为之创建查询的持久化存储。
不过，有一些通用的事项需要注意：

- 表达式通常是属性遍历与可连接的运算符的组合。
  你可以用 `AND` 和 `OR` 组合属性表达式。
  属性表达式还支持 `Between`、`LessThan`、`GreaterThan` 和 `Like` 等运算符。
  支持的运算符因数据存储而异，因此请查阅参考文档的相应部分。
- 方法解析器支持为单个属性（例如 `findByLastnameIgnoreCase(…)`）或为某个类型中所有支持忽略大小写的属性（通常是 `String` 实例，例如 `findByLastnameAndFirstnameAllIgnoreCase(…)`）设置 `IgnoreCase` 标志。
  是否支持忽略大小写可能因存储而异，因此请查阅参考文档中与特定存储查询方法相关的章节。
- 你可以通过在查询方法后追加一个引用某属性的 `OrderBy` 子句并提供排序方向（`Asc` 或 `Desc`）来应用静态排序。
  要创建支持动态排序的查询方法，请参阅“[分页](/spring/spring-data-jpa/repositories/query-methods-details#repositories.special-parameters)”。

## 保留方法名 {#repositories.query-methods.reserved-methods}

虽然派生的仓库方法按名称绑定到属性，但对于从基础仓库继承的、以 *标识符* 属性为目标的某些方法名，这一规则存在一些例外。
这些 *保留方法*，例如 `CrudRepository#findById`（或直接写作 `findById`），无论声明的方法中使用的实际属性名是什么，都以 *标识符* 属性为目标。

考虑下面这个领域类型，它有一个通过 `@Id` 标记为标识符的属性 `pk`，以及一个名为 `id` 的属性。
在这种情况下，你需要特别注意查找方法的命名，因为它们可能与预定义的签名冲突：

```java
class User {
  @Id Long pk;                          (1)

  Long id;                              (2)

  // …
}

interface UserRepository extends Repository<User, Long> {

  Optional<User> findById(Long id);     (3)

  Optional<User> findByPk(Long pk);     (4)

  Optional<User> findUserById(Long id); (5)
}
```

1. 标识符属性（主键）。
2. 名为 `id` 的属性，但它不是标识符。
3. 以 `pk` 属性（即标记了 `@Id`、被视为标识符的属性）为目标，因为它引用的是 `CrudRepository` 基础仓库方法。
   因此，它并不是像 `id` 这个属性名所暗示的那样是一个派生查询，因为它属于 *保留方法* 之一。
4. 按名称以 `pk` 属性为目标，因为它是一个派生查询。
5. 通过在 `find` 和 `by` 之间使用描述性标记来以 `id` 属性为目标，从而避免与 *保留方法* 冲突。

这一特殊行为不仅针对查找方法，也适用于 `exists` 和 `delete` 方法。
有关方法列表，请参阅“[仓库查询关键字](/spring/spring-data-jpa/repositories/query-keywords-reference#appendix.query.method.reserved)”。

## 属性表达式 {#repositories.query-methods.query-property-expressions}

属性表达式只能引用受管实体的直接属性，如前面的示例所示。
在创建查询时，你已经确保了解析出的属性是受管领域类的属性。
不过，你也可以通过遍历嵌套属性来定义约束条件。
考虑以下方法签名：

```java
List<Person> findByAddressZipCode(ZipCode zipCode);
```

假设 `Person` 有一个包含 `ZipCode` 的 `Address`。
在这种情况下，该方法会创建 `x.address.zipCode` 属性遍历。
解析算法首先将整个部分（`AddressZipCode`）解释为属性，并在领域类中查找具有该名称（首字母小写）的属性。
如果成功，算法就使用该属性。
如果失败，算法会从右侧按驼峰形式的各部分将源拆分为头部和尾部，并尝试查找对应的属性——在我们的示例中，就是 `AddressZip` 和 `Code`。
如果算法找到了与头部对应的属性，就取出尾部并从那里继续向下构建树，按照刚才描述的方式拆分尾部。
如果第一次拆分不匹配，算法会将拆分点左移（`Address`、`ZipCode`）并继续。

虽然这在大多数情况下都能正常工作，但算法仍有可能选错属性。
假设 `Person` 类还有一个 `addressZip` 属性。
算法会在第一轮拆分时就匹配成功，从而选择错误的属性并失败（因为 `addressZip` 的类型很可能没有 `code` 属性）。

为了解决这种歧义，你可以在方法名中使用 `_` 来手动定义遍历点。
因此，我们的方法名将如下所示：

```java
List<Person> findByAddress_ZipCode(ZipCode zipCode);
```

::: info 注意
由于我们将下划线（`_`）视为保留字符，因此强烈建议遵循标准的 Java 命名约定（即在属性名中不使用下划线，而是使用驼峰命名）。
:::

::: danger 小心
**以下划线开头的字段名：**

字段名可能以下划线开头，例如 `String \_name`。
请确保保留 `_`，如 `\_name`，并使用双下划线 `_` 来拆分嵌套路径，如 `user__name`。

**全大写的字段名：**

全大写的字段名可以直接使用。
如果涉及嵌套路径，则需要通过 `_` 拆分，如 `USER_name`。

**第二个字母为大写的字段名：**

由一个小写字母开头、紧跟一个大写字母组成的字段名（例如 `String qCode`），可以通过以两个大写字母开头的形式来解析，如 `QCode`。
请注意可能存在的路径歧义。

**路径歧义：**

在下面的示例中，属性 `qCode` 和 `q` 的这种组合（其中 `q` 包含一个名为 `code` 的属性）会给路径 `QCode` 带来歧义。

```java
record Container(String qCode, Code q) {}
record Code(String code) {}
```

由于会优先考虑与属性的直接匹配，因此不会考虑任何可能的嵌套路径，算法会选择 `qCode` 字段。
要选择 `q` 中的 `code` 字段，需要使用下划线写法 `Q_Code`。
:::

## 返回集合或 Iterable 的仓库方法 {#repositories.collections-and-iterables}

返回多个结果的查询方法可以使用标准的 Java `Iterable`、`List` 和 `Set`。
除此之外，我们还支持返回 Spring Data 的 `Streamable`（`Iterable` 的自定义扩展），以及 [Vavr](https://www.vavr.io/) 提供的集合类型。
有关所有可能的[查询方法返回类型](/spring/spring-data-jpa/repositories/query-return-types-reference#appendix.query.return.types)，请参阅附录中的说明。

### 使用 Streamable 作为查询方法的返回类型 {#repositories.collections-and-iterables.streamable}

你可以使用 `Streamable` 来替代 `Iterable` 或任何集合类型。
它提供了便捷方法来访问非并行的 `Stream`（`Iterable` 中没有），并且可以直接对元素进行 `….filter(…)` 和 `….map(…)`，以及将 `Streamable` 与其他 `Streamable` 连接起来：

**使用 Streamable 组合查询方法的结果**

```java
interface PersonRepository extends Repository<Person, Long> {
  Streamable<Person> findByFirstnameContaining(String firstname);
  Streamable<Person> findByLastnameContaining(String lastname);
}

Streamable<Person> result = repository.findByFirstnameContaining("av")
  .and(repository.findByLastnameContaining("ea"));
```

### 返回自定义的 Streamable 包装类型 {#repositories.collections-and-iterables.streamable-wrapper}

为集合提供专用的包装类型是一种常用模式，用于为返回多个元素的查询结果提供 API。
通常，使用这些类型的方式是：调用返回类集合类型的仓库方法，然后手动创建包装类型的实例。
你可以省去这一额外步骤，因为只要满足以下条件，Spring Data 就允许你将这些包装类型用作查询方法的返回类型：

1. 该类型实现了 `Streamable`。
2. 该类型公开了一个以 `Streamable` 为参数的构造函数，或名为 `of(…)` 或 `valueOf(…)` 的静态工厂方法。

以下清单展示了一个示例：

```java
class Product {                                         (1)
  MonetaryAmount getPrice() { … }
}

@RequiredArgsConstructor(staticName = "of")
class Products implements Streamable<Product> {         (2)

  private final Streamable<Product> streamable;

  public MonetaryAmount getTotal() {                    (3)
    return streamable.stream()
      .map(Product::getPrice)
      .reduce(Money.of(0), MonetaryAmount::add);
  }

  @Override
  public Iterator<Product> iterator() {                 (4)
    return streamable.iterator();
  }
}

interface ProductRepository extends Repository<Product, Long> {
  Products findAllByDescriptionContaining(String text); (5)
}
```

1. 一个 `Product` 实体，它公开了访问商品价格的 API。
2. `Streamable<Product>` 的包装类型，可以通过 `Products.of(…)`（使用 Lombok 注解生成的工厂方法）构造。
   使用接收 `Streamable<Product>` 的标准构造函数也同样可以。
3. 该包装类型公开了额外的 API，用于基于 `Streamable<Product>` 计算新值。
4. 实现 `Streamable` 接口，并委托给实际结果。
5. 包装类型 `Products` 可以直接用作查询方法的返回类型。
   你无需返回 `Streamable<Product>` 后再在仓库客户端中于查询之后手动包装它。

### 对 Vavr 集合的支持 {#repositories.collections-and-iterables.vavr}

[Vavr](https://www.vavr.io/) 是一个在 Java 中践行函数式编程理念的库。
它附带了一组自定义集合类型，你可以将其用作查询方法的参数类型和返回类型，如下表所示：

| Vavr 集合类型 | 使用的 Vavr 实现类型 | 有效的 Java 源类型 |
| --- | --- | --- |
| `io.vavr.collection.Seq` | `io.vavr.collection.List` | `java.util.Iterable` |
| `io.vavr.collection.Set` | `io.vavr.collection.LinkedHashSet` | `java.util.Iterable` |
| `io.vavr.collection.Map` | `io.vavr.collection.LinkedHashMap` | `java.util.Map` |

你可以将第一列中的类型（或其子类型）用作查询方法的返回类型，并根据实际查询结果的 Java 类型（第三列），获得第二列中的类型作为实现类型。
或者，你也可以声明 `Traversable`（相当于 Vavr 中的 `Iterable`），然后我们会根据实际返回值推导出实现类。
也就是说，`java.util.List` 会被转换为 Vavr 的 `List` 或 `Seq`，`java.util.Set` 会变成 Vavr 的 `LinkedHashSet` `Set`，依此类推。

Vavr 类型也可以作为查询方法的参数。
如果仓库方法的参数使用了上述某种类型（或 `Traversable`），Spring Data 会在运行查询之前自动将其解包为对应的 Java 原生类型。

例如，声明为 `findAllByIdIn(io.vavr.collection.List<Long> ids)` 的派生查询方法接受一个 Vavr `List`，并将其解包为 `java.util.List`，以便正确绑定到 `IN` 子句。
Vavr 的 `Option` 参数也会类似地被解包为其内部的值（或 `null`）。

## 流式查询结果 {#repositories.query-streaming}

你可以使用 `Stream<T>` 作为返回类型，以增量方式处理查询方法的结果。
这里并不是简单地将查询结果包装在 `Stream` 中，而是使用特定数据存储的方法来执行流式处理，如下例所示：

**使用 Java 8 `Stream<T>` 以流的方式获取查询结果**

```java
@Query("select u from User u")
Stream<User> findAllByCustomQueryAndStream();

Stream<User> readAllByFirstnameNotNull();

@Query("select u from User u")
Stream<User> streamAllPaged(Pageable pageable);
```

::: info 注意
`Stream` 可能封装了底层特定数据存储的资源，因此使用后必须关闭。
你可以使用 `close()` 方法手动关闭 `Stream`，也可以使用 `try`-with-resources 块，如下例所示：
:::

**在 `try-with-resources` 块中处理 `Stream<T>` 结果**

```java
try (Stream<User> stream = repository.findAllByCustomQueryAndStream()) {
  stream.forEach(…);
}
```

::: info 注意
目前并非所有 Spring Data 模块都支持将 `Stream<T>` 作为返回类型。
:::

## 异步查询结果 {#repositories.query-async}

你可以使用 [Spring 的异步方法执行能力](https://docs.spring.io/spring-framework/reference/7.0/integration/scheduling.html)来异步运行仓库查询。
这意味着方法在调用后会立即返回，而实际查询则在提交给 Spring `TaskExecutor` 的任务中执行。
异步查询不同于响应式查询，两者不应混用。
有关响应式支持的更多详情，请参阅特定存储的文档。
以下示例展示了一些异步查询：

```java
@Async
Future<User> findByFirstname(String firstname);               (1)

@Async
CompletableFuture<User> findOneByFirstname(String firstname); (2)
```

1. 使用 `java.util.concurrent.Future` 作为返回类型。
2. 使用 `java.util.concurrent.CompletableFuture` 作为返回类型。

## 分页、迭代大型结果、排序与限制 {#repositories.special-parameters}

要在查询中处理参数，请像前面示例中那样定义方法参数。
除此之外，基础设施还能识别某些特定类型，例如 `Pageable`、`Sort` 和 `Limit`，从而动态地为查询应用分页、排序和限制。
以下示例演示了这些功能：

**在查询方法中使用 `Pageable`、`Slice`、`ScrollPosition`、`Sort` 和 `Limit`**

```java
Page<User> findByLastname(String lastname, Pageable pageable);

Slice<User> findByLastname(String lastname, Pageable pageable);

Window<User> findTop10ByLastname(String lastname, ScrollPosition position, Sort sort);

List<User> findByLastname(String lastname, Sort sort);

List<User> findByLastname(String lastname, Sort sort, Limit limit);

List<User> findByLastname(String lastname, Pageable pageable);
```

::: warning 重要
接收 `Sort`、`Pageable` 和 `Limit` 的 API 要求传入方法的值不能为 `null`。
如果你不想应用任何排序或分页，请使用 `Sort.unsorted()`、`Pageable.unpaged()` 和 `Limit.unlimited()`。
:::

第一个方法允许你向查询方法传入一个 `org.springframework.data.domain.Pageable` 实例，从而为静态定义的查询动态添加分页。
`Page` 知道可用元素和页面的总数。
它是通过基础设施触发一次 count 查询来计算总数的。
由于这可能开销较大（取决于所使用的存储），你可以改为返回 `Slice`。
`Slice` 只知道是否还有下一个 `Slice` 可用，这在遍历较大的结果集时可能已经足够。

排序选项同样通过 `Pageable` 实例处理。
如果你只需要排序，可以在方法中添加一个 `org.springframework.data.domain.Sort` 参数。
如你所见，也可以返回 `List`。
在这种情况下，不会创建构建实际 `Page` 实例所需的额外元数据（这也意味着不会发出原本需要的额外 count 查询）。
而是仅将查询限制为查找给定范围内的实体。

::: info 注意
要获知整个查询会产生多少页，必须额外触发一次 count 查询。
默认情况下，该查询由你实际触发的查询推导而来。
:::

::: warning 重要
特殊参数在一个查询方法中只能使用一次。<br>
上述某些特殊参数是互斥的。
请参考以下无效参数组合列表。

| 参数 | 示例 | 原因 |
| --- | --- | --- |
| `Pageable` 与 `Sort` | `findBy...(Pageable page, Sort sort)` | `Pageable` 已定义了 `Sort` |
| `Pageable` 与 `Limit` | `findBy...(Pageable page, Limit limit)` | `Pageable` 已定义了限制。 |

`Top` 关键字可以与 `Pageable` 一起使用：`Top` 定义结果的总最大数量，而 `Pageable` 参数可能会进一步减少该数量。
:::

### 哪种方法合适？ {#repositories.scrolling.guidance}

Spring Data 抽象所提供的价值，或许最能通过下表列出的各种可能的查询方法返回类型体现出来。
该表展示了你可以从查询方法返回哪些类型

**消费大型查询结果**

| 方法 | 获取的数据量 | 查询结构 | 约束 |
| --- | --- | --- | --- |
| [`List<T>`](#repositories.collections-and-iterables) | 全部结果。 | 单次查询。 | 查询结果可能耗尽所有内存。获取全部数据可能非常耗时。 |
| [`Streamable<T>`](#repositories.collections-and-iterables.streamable) | 全部结果。 | 单次查询。 | 查询结果可能耗尽所有内存。获取全部数据可能非常耗时。 |
| [`Stream<T>`](#repositories.query-streaming) | 根据 `Stream` 的消费情况分块获取（逐条或分批）。 | 单次查询，通常使用游标。 | 流在使用后必须关闭，以避免资源泄漏。 |
| `Flux<T>` | 根据 `Flux` 的消费情况分块获取（逐条或分批）。 | 单次查询，通常使用游标。 | 存储模块必须提供响应式基础设施。 |
| `Slice<T>` | 在 `Pageable.getOffset()` 处获取 `Pageable.getPageSize() + 1` 条 | 一次到多次查询，从 `Pageable.getOffset()` 开始获取数据并应用限制。 | `Slice` 只能导航到下一个 `Slice`。<br><br>- `Slice` 会提供是否还有更多数据可获取的信息。 - 当偏移量过大时，基于偏移量的查询会变得低效，因为数据库仍然需要物化完整的结果。 |
| 基于偏移量的 `Window<T>` | 在 `OffsetScrollPosition.getOffset()` 处获取 `limit + 1` 条 | 一次到多次查询，从 `OffsetScrollPosition.getOffset()` 开始获取数据并应用限制。 | `Window` 只能导航到下一个 `Window`。<br><br>- `Window` 会提供是否还有更多数据可获取的信息。 - 当偏移量过大时，基于偏移量的查询会变得低效，因为数据库仍然需要物化完整的结果。 |
| `Page<T>` | 在 `Pageable.getOffset()` 处获取 `Pageable.getPageSize()` 条 | 一次到多次查询，从 `Pageable.getOffset()` 开始并应用限制。此外，可能还需要执行 `COUNT(…)` 查询来确定元素总数。 | 通常需要执行开销较大的 `COUNT(…)` 查询。<br><br>- 当偏移量过大时，基于偏移量的查询会变得低效，因为数据库仍然需要物化完整的结果。 |
| 基于键集（Keyset）的 `Window<T>` | 使用改写后的 `WHERE` 条件获取 `limit + 1` 条 | 一次到多次查询，从 `KeysetScrollPosition.getKeys()` 开始获取数据并应用限制。 | `Window` 只能导航到下一个 `Window`。<br><br>- `Window` 会提供是否还有更多数据可获取的信息。 - 基于键集的查询需要合适的索引结构才能高效查询。 - 当基于键集的查询结果包含 `null` 值时，大多数数据存储都无法很好地工作。 - 结果中必须公开所有排序键，这要求投影可能需要选择比实际投影所需更多的属性。 |

### 分页与排序 {#repositories.paging-and-sorting}

你可以使用属性名定义简单的排序表达式。
你可以将多个表达式连接起来，把多个条件组合成一个表达式。

**定义排序表达式**

```java
Sort sort = Sort.by("firstname").ascending()
  .and(Sort.by("lastname").descending());
```

如需以更类型安全的方式定义排序表达式，可以从要定义排序表达式的类型开始，并使用方法引用来定义要排序的属性。

**使用类型安全的 API 定义排序表达式**

```java
TypedSort<Person> person = Sort.sort(Person.class);

Sort sort = person.by(Person::getFirstname).ascending()
  .and(person.by(Person::getLastname).descending());
```

::: info 注意
`TypedSort.by(…)` 使用了运行时代理（通常借助 CGlib），在使用 GraalVM Native Image 等工具时，这可能会干扰原生镜像的编译。
:::

如果你的存储实现支持 Querydsl，你还可以使用生成的元模型类型来定义排序表达式：

**使用 Querydsl API 定义排序表达式**

```java
QSort sort = QSort.by(QPerson.firstname.asc())
  .and(QSort.by(QPerson.lastname.desc()));
```

### 限制查询结果 {#repositories.limit-query-result}

除了分页之外，还可以使用专门的 `Limit` 参数来限制结果数量。
你也可以使用 `First` 或 `Top` 关键字来限制查询方法的结果，这两个关键字可以互换使用，但不能与 `Limit` 参数混用。
你可以在 `Top` 或 `First` 后追加一个可选的数值，以指定要返回的最大结果数量。
如果省略该数值，则假定结果数量为 1。
以下示例展示了如何限制查询的结果数量：

**使用 `Top` 和 `First` 限制查询的结果数量**

```java
List<User> findByLastname(String lastname, Limit limit);

User findFirstByOrderByLastnameAsc();

User findTopByLastnameOrderByAgeDesc(String lastname);

Page<User> queryFirst10ByLastname(String lastname, Pageable pageable);

Slice<User> findTop3By(Pageable pageable);

List<User> findFirst10ByLastname(String lastname, Sort sort);

List<User> findTop10ByLastname(String lastname, Pageable pageable);
```

对于支持 distinct 查询的数据存储，限制表达式也支持 `Distinct` 关键字。
此外，对于将结果集限制为单个实例的查询，还支持使用 `Optional` 关键字包装结果。

如果对限制查询应用了分页或切片（slicing），则分页（以及可用页数的计算）会在受限的结果范围内进行。

::: info 注意
将结果限制与使用 `Sort` 参数的动态排序结合使用，可以让你编写查询最小的“K”个元素以及最大的“K”个元素的查询方法。
:::
