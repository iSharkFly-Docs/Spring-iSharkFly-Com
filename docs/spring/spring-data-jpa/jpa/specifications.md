# Specification {#specifications}

JPA 的 Criteria API 允许你以编程方式构建查询。
Spring Data JPA 的 `Specification` 提供了一套小巧而专注的 API，用于表达针对实体的谓词，并可在多个仓库之间复用。
Specification 基于 Eric Evans 所著《领域驱动设计》（Domain Driven Design）一书中的规约（specification）概念，遵循相同的语义，提供了一套使用 JPA 定义查询条件的 API。
要支持 Specification，可以让你的仓库接口继承 `JpaSpecificationExecutor` 接口，如下所示：

```java
public interface CustomerRepository extends CrudRepository<Customer, Long>, JpaSpecificationExecutor<Customer> {
}
```

Specification 是使用 Criteria API 表达的针对实体的谓词。
Spring Data JPA 提供两个入口：

- [`PredicateSpecification`](#predicate-specification)：Spring Data JPA 4.0 引入的一个灵活且与查询类型无关的接口。
- [`Specification`](#specification-interfaces)（以及 `UpdateSpecification`、`DeleteSpecification`）：与特定查询类型绑定的变体。

## PredicateSpecification {#predicate-specification}

`PredicateSpecification` 接口以最少的依赖进行定义，从而支持广泛的函数式组合：

```java
public interface PredicateSpecification<T> {
  Predicate toPredicate(From<?, T> from, CriteriaBuilder builder);
}
```

Specification 可以很方便地用来构建一组可扩展的谓词，并与 `JpaRepository` 配合使用，从而无需为每一种所需的组合都声明一个查询（方法），如下例所示：

**Customer 的 Specification**

```java
class CustomerSpecs {

  static PredicateSpecification<Customer> isLongTermCustomer() {
    return (from, builder) -> {
      LocalDate date = LocalDate.now().minusYears(2);
      return builder.lessThan(from.get(Customer_.createdAt), date);
    };
  }

  static PredicateSpecification<Customer> hasSalesOfMoreThan(MonetaryAmount value) {
    return (from, builder) -> {
      // build predicate for sales > value
    };
  }
}
```

`Customer_` 类型是使用 JPA Metamodel 生成器生成的元模型类型（示例请参见 [Hibernate 实现的文档](https://docs.jboss.org/hibernate/jpamodelgen/1.0/reference/en-US/html_single/#whatisit)）。
因此，表达式 `Customer_.createdAt` 假定 `Customer` 有一个类型为 `LocalDate` 的 `createdAt` 属性。
除此之外，我们在业务需求的抽象层面上表达了一些条件，并创建了可执行的 `Specifications`。

直接在仓库中使用 Specification：

```java
List<Customer> customers = customerRepository.findAll(isLongTermCustomer());
```

Specification 在组合使用时最能体现其价值：

```java
MonetaryAmount amount = new MonetaryAmount(200.0, Currencies.DOLLAR);
List<Customer> customers = customerRepository.findAll(
  isLongTermCustomer().or(hasSalesOfMoreThan(amount))
);
```

## `Specification`、`UpdateSpecification`、`DeleteSpecification` {#specification-interfaces}

[`Specification`](https://docs.spring.io/spring-data/jpa/reference/4.1/api/java/org/springframework/data/jpa/domain/Specification.html) 接口已经存在了很长时间，并且受 Criteria API 的限制，它与特定的查询类型（select、update、delete）绑定。
这三个 Specification 接口的定义如下：

**Specification**

```java
public interface Specification<T> {
  Predicate toPredicate(Root<T> root, CriteriaQuery<?> query,
            CriteriaBuilder builder);
}
```

**UpdateSpecification**

```java
public interface UpdateSpecification<T> {
  Predicate toPredicate(Root<T> root, CriteriaUpdate<T> update,
            CriteriaBuilder builder);
}
```

**DeleteSpecification**

```java
public interface DeleteSpecification<T> {
  Predicate toPredicate(Root<T> root, CriteriaDelete<T> delete,
            CriteriaBuilder builder);
}
```

`Specification` 对象既可以直接构造，也可以通过复用 `PredicateSpecification` 实例来构造，如下例所示：

**Customer 的 Specification**

```java
public class CustomerSpecs {

  public static UpdateSpecification<Customer> updateLastnameByFirstnameAndLastname(String newLastName, String currentFirstname, String currentLastname) {
    return UpdateSpecification.<Customer>update((root, update, criteriaBuilder) -> {
      update.set("lastname", newLastName);
    }).where(hasFirstname(currentFirstname).and(hasLastname(currentLastname)));
  }

  public static PredicateSpecification<Customer> hasFirstname(String firstname) {
    return (root, builder) -> {
      return builder.equal(root.get("firstname"), firstname);
    };
  }

  public static PredicateSpecification<Customer> hasLastname(String lastname) {
    return (root, builder) -> {
      // build query here
    };
  }
}
```

## 流式 API {#specification-fluent}

`JpaSpecificationExecutor` 定义了流式查询方法，用于基于 `Specification` 实例灵活地执行查询：

1. 对于 `PredicateSpecification`：`findBy(PredicateSpecification<T> spec, Function<? super SpecificationFluentQuery<S>, R> queryFunction)`
2. 对于 `Specification`：`findBy(Specification<T> spec, Function<? super SpecificationFluentQuery<S>, R> queryFunction)`

与其他方法一样，它会执行从 `Specification` 派生出的查询。
不过，查询函数让你能够控制查询执行中那些无法以其他方式动态控制的方面。
你可以通过调用 `SpecificationFluentQuery` 的各种中间方法和终止方法来实现这一点。

**中间方法**

- `sortBy`：为结果指定排序。
  重复调用该方法会依次追加每个 `Sort`（注意，使用带排序的 `Pageable` 调用 `page(Pageable)` 会覆盖之前的任何排序）。
- `limit`：限制结果数量。
- `as`：指定要读取或投影到的类型。
- `project`：限制查询的属性。

**终止方法**

- `first`、`firstValue`：返回第一个值。`first` 返回 `Optional<T>`，如果查询没有任何结果则返回 `Optional.empty()`。`firstValue` 是其可为空的变体，无需使用 `Optional`。
- `one`、`oneValue`：返回唯一的值。`one` 返回 `Optional<T>`，如果查询没有任何结果则返回 `Optional.empty()`。`oneValue` 是其可为空的变体，无需使用 `Optional`。
  如果找到多个匹配项，则抛出 `IncorrectResultSizeDataAccessException`。
- `all`：以 `List<T>` 形式返回所有结果。
- `page(Pageable)`：以 `Page<T>` 形式返回所有结果。
- `slice(Pageable)`：以 `Slice<T>` 形式返回所有结果。
- `scroll(ScrollPosition)`：使用滚动（offset、keyset）以 `Window<T>` 形式获取结果。
- `stream()`：返回 `Stream<T>`，以流的方式处理结果，而不是物化为 `Collection`（参见 [`Stream` 语义](/spring/spring-data-jpa/repositories/query-return-types-reference#return-type.stream)）。
  该流是有状态的，使用后必须关闭。
- `count` 和 `exists`：返回匹配实体的数量，或者是否存在任何匹配项。

::: info 注意
中间方法和终止方法必须在查询函数内部调用。
:::

**使用流式 API 获取按 `lastname` 排序的投影 `Page`**

```java
Page<CustomerProjection> page = repository.findBy(spec,
    q -> q.as(CustomerProjection.class)
          .page(PageRequest.of(0, 20, Sort.by("lastname")))
);
```

**使用流式 API 获取按 `lastname` 排序的可能多个结果中的最后一个**

```java
Optional<Customer> match = repository.findBy(spec,
    q -> q.sortBy(Sort.by("lastname").descending())
          .first()
);
```
