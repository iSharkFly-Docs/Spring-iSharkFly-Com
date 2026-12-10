# 仓库查询返回类型 {#repository-query-return-types}

## 支持的查询返回类型 {#appendix.query.return.types}

下表列出了 Spring Data 仓库通常支持的返回类型。
不过，请查阅特定存储的文档以获取所支持返回类型的确切列表，因为此处列出的某些类型可能在特定存储中不受支持。

::: info 注意
地理空间类型（例如 `GeoResult`、`GeoResults` 和 `GeoPage`）仅适用于支持地理空间查询的数据存储。
某些存储模块可能会定义自己的结果包装类型。
:::

**查询返回类型**

| 返回类型 | 描述 |
| --- | --- |
| `void` | 表示没有返回值。 |
| 基本类型 | Java 基本类型。 |
| 包装类型 | Java 包装类型。 |
| `T` | 唯一实体。期望查询方法最多返回一个结果。如果未找到结果，则返回 `null`。多于一个结果会触发 `IncorrectResultSizeDataAccessException`。 |
| `Iterator<T>` | 一个 `Iterator`。 |
| `Collection<T>` | 一个 `Collection`。 |
| `List<T>` | 一个 `List`。 |
| `Optional<T>` | Java `Optional` 或 Guava `Optional`。期望查询方法最多返回一个结果。如果未找到结果，则返回 `Optional.empty()` 或 `Optional.absent()`。多于一个结果会触发 `IncorrectResultSizeDataAccessException`。 |
| `Option<T>` | Scala 或 Vavr 的 `Option` 类型。在语义上与前面介绍的 Java `Optional` 行为相同。 |
| `Stream<T>` | Java `Stream`。 |
| `Streamable<T>` | `Iterable` 的便捷扩展，直接提供对结果进行流式处理、映射、过滤、拼接等操作的方法。 |
| 实现了 `Streamable` 并接受 `Streamable` 作为构造函数或工厂方法参数的类型 | 提供以 `Streamable` 为参数的构造函数或 `….of(…)`/`….valueOf(…)` 工厂方法的类型。详情请参阅[返回自定义 Streamable 包装类型](/spring/spring-data-jpa/repositories/query-methods-details#repositories.collections-and-iterables.streamable-wrapper)。 |
| Vavr `Seq`、`List`、`Map`、`Set` | Vavr 集合类型，也可以用作查询方法参数。详情请参阅[对 Vavr 集合的支持](/spring/spring-data-jpa/repositories/query-methods-details#repositories.collections-and-iterables.vavr)。 |
| `Future<T>` | 一个 `Future`。要求方法带有 `@Async` 注解，并且需要启用 Spring 的异步方法执行能力。 |
| `CompletableFuture<T>` | 一个 `CompletableFuture`。要求方法带有 `@Async` 注解，并且需要启用 Spring 的异步方法执行能力。 |
| `Slice<T>` | 一个具有一定大小的数据块，并指示是否还有更多数据可用。需要一个 `Pageable` 方法参数。 |
| `Page<T>` | 带有附加信息（例如结果总数）的 `Slice`。需要一个 `Pageable` 方法参数。 |
| `Window<T>` | 从滚动查询中获得的结果 `Window`。提供 `ScrollPosition` 以发出下一次滚动查询。需要一个 `ScrollPosition` 方法参数。 |
| `GeoResult<T>` | 带有附加信息（例如到参考位置的距离）的结果条目。 |
| `GeoResults<T>` | 带有附加信息（例如到参考位置的平均距离）的 `GeoResult<T>` 列表。 |
| `GeoPage<T>` | 包含 `GeoResult<T>` 的 `Page`，带有例如到参考位置的平均距离等信息。 |
| `SearchResult<T>` | 带有附加信息（例如相对于参考搜索词的得分）的结果条目。 |
| `SearchResults<T>` | `SearchResult<T>` 的列表。 |
| `Mono<T>` | 使用响应式仓库发出零个或一个元素的 Project Reactor `Mono`。期望查询方法最多返回一个结果。如果未找到结果，则返回 `Mono.empty()`。多于一个结果会触发 `IncorrectResultSizeDataAccessException`。 |
| `Flux<T>` | 使用响应式仓库发出零个、一个或多个元素的 Project Reactor `Flux`。返回 `Flux` 的查询也可以发出无限数量的元素。 |
| `Single<T>` | 使用响应式仓库发出单个元素的 RxJava `Single`。期望查询方法最多返回一个结果。如果未找到结果，则发出错误信号（例如 `EmptyResultDataAccessException`）。多于一个结果会触发 `IncorrectResultSizeDataAccessException`。 |
| `Maybe<T>` | 使用响应式仓库发出零个或一个元素的 RxJava `Maybe`。期望查询方法最多返回一个结果。如果未找到结果，则返回 `Maybe.empty()`。多于一个结果会触发 `IncorrectResultSizeDataAccessException`。 |
| `Flowable<T>` | 使用响应式仓库发出零个、一个或多个元素的 RxJava `Flowable`。返回 `Flowable` 的查询也可以发出无限数量的元素。 |

## Java `Stream` {#return-type.stream}

使用 Java `Stream` 需要额外注意。
`Stream` 意味着要操作一个与可关闭资源（例如 JDBC `ResultSet` 或 `Statement`）相关联的有状态资源。
这些资源通常绑定到流本身及其外围事务。
因此，返回 `Stream<T>` 需要一个外围事务，以确保资源在上下文中正确可用（返回 JDBC `ResultSet` 时同样如此）。

请确保在使用后关闭 `Stream`，例如：

```java
@Transactional
public void processUsers() {
	try (Stream<User> users = repository.streamByFirstnameAndLastname("John", "Doe")) {
		// stream consumption
	}
}
```

请注意，使用 `Stream<T>` 并不能保证你的 JPA 提供者或 JDBC 驱动会进行增量获取。
若要以节省内存的方式处理大型结果集，请使用查询提示（query hint）来应用特定于提供者的获取大小（fetch-size）设置，并查阅 JPA 提供者和 JDBC 驱动的文档，了解所支持的取值及相关行为。
从 `Stream` 中消费对象会将实体关联到会话缓存，在这方面与任何集合类型并无不同。
