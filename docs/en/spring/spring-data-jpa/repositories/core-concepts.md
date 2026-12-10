# 核心概念 {#repositories.core-concepts}

Spring Data 仓库抽象中的核心接口是 `Repository`。
它以要管理的领域类以及该领域类的标识符类型作为类型参数。
该接口主要作为标记接口，用于捕获要处理的类型，并帮助你发现继承了它的接口。

::: tip 提示
Spring Data 将领域类型视为实体，更具体地说是聚合。
因此，你会在整个文档中看到“实体”一词，它可以与“领域类型”或“聚合”互换使用。

你可能已经注意到，引言中已经暗示了领域驱动的概念。
我们是在 DDD 的意义上来看待领域对象的。
领域对象拥有标识符（否则它们就是没有标识的值对象），在使用某些模式访问数据时，我们需要以某种方式引用标识符。
随着我们讨论仓库和查询方法，引用标识符的意义会变得更加明显。
:::

[`CrudRepository`](https://docs.spring.io/spring-data/commons/reference/4.1/api/java/org/springframework/data/repository/CrudRepository.html) 和 [`ListCrudRepository`](https://docs.spring.io/spring-data/commons/reference/4.1/api/java/org/springframework/data/repository/ListCrudRepository.html) 接口为所管理的实体类提供了完善的 CRUD 功能。

<a id="repositories.repository"></a>

**`CrudRepository` 接口**

```java
public interface CrudRepository<T, ID> extends Repository<T, ID> {

  <S extends T> S save(S entity);      (1)

  Optional<T> findById(ID primaryKey); (2)

  Iterable<T> findAll();               (3)

  long count();                        (4)

  void delete(T entity);               (5)

  boolean existsById(ID primaryKey);   (6)

  // … more functionality omitted.
}
```

1. 保存给定的实体。
2. 返回由给定 ID 标识的实体。
3. 返回所有实体。
4. 返回实体的数量。
5. 删除给定的实体。
6. 指示具有给定 ID 的实体是否存在。

该接口中声明的方法通常被称为 CRUD 方法。
`ListCrudRepository` 提供了等效的方法，但在 `CrudRepository` 的方法返回 `Iterable` 的地方，它们返回 `List`。

::: warning 重要
仓库接口隐含了一些保留方法，例如 `findById(ID identifier)`，它们针对的是领域类型的标识符属性，而不论该属性的名称是什么。
更多内容请参阅“[定义查询方法](/spring/spring-data-jpa/repositories/query-methods-details#repositories.query-methods.reserved-methods)”。

如果名为 `Id` 的属性并不指向标识符，你可以在查询方法上使用 `@Query` 注解来提供自定义查询。
采用这种方式很容易造成混淆，因此不推荐这样做，因为如果 `ID` 类型与 `Id` 属性的类型不一致，你很快就会遇到类型上的限制。
:::

::: info 注意
我们还提供了特定于持久化技术的抽象，例如 `JpaRepository` 或 `MongoRepository`。
这些接口继承了 `CrudRepository`，除了像 `CrudRepository` 这样相当通用、与持久化技术无关的接口之外，还公开了底层持久化技术的能力。
:::

除了 `CrudRepository` 之外，还有 [`PagingAndSortingRepository`](https://docs.spring.io/spring-data/commons/reference/4.1/api/java/org/springframework/data/repository/PagingAndSortingRepository.html) 和 [`ListPagingAndSortingRepository`](https://docs.spring.io/spring-data/commons/reference/4.1/api/java/org/springframework/data/repository/ListPagingAndSortingRepository.html)，它们添加了额外的方法，以便于对实体进行分页访问：

**`PagingAndSortingRepository` 接口**

```java
interface PagingAndSortingRepository<T, ID> extends Repository<T, ID> {

  Iterable<T> findAll(Sort sort);

  Page<T> findAll(Pageable pageable);
}
```

::: info 注意
扩展接口是否受支持取决于实际的存储模块。
虽然本文档介绍的是通用方案，但请确保你的存储模块支持你想要使用的接口。
:::

要以每页 20 条的大小访问 `User` 的第二页，可以这样做：

```java
PagingAndSortingRepository<User, Long> repository = // … get access to a bean
Page<User> users = repository.findAll(PageRequest.of(1, 20));
```

`ListPagingAndSortingRepository` 提供了等效的方法，但在 `PagingAndSortingRepository` 的方法返回 `Iterable` 的地方，它返回 `List`。

除了分页之外，滚动（scrolling）提供了更细粒度的访问方式，用于分块遍历较大的结果集。

除了查询方法之外，还可以对计数查询和删除查询进行查询派生。
以下列表展示了派生计数查询的接口定义：

**派生计数查询**

```java
interface UserRepository extends CrudRepository<User, Long> {

  long countByLastname(String lastname);
}
```

以下列表展示了派生删除查询的接口定义：

**派生删除查询**

```java
interface UserRepository extends CrudRepository<User, Long> {

  long deleteByLastname(String lastname);

  List<User> removeByLastname(String lastname);
}
```
