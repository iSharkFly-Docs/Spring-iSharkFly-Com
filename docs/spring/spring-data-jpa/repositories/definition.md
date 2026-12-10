# 定义仓库接口 {#repositories.definition}

要定义仓库接口，首先需要定义一个针对特定领域类的仓库接口。
该接口必须继承 `Repository`，并以领域类和 ID 类型作为类型参数。
如果想为该领域类型暴露 CRUD 方法，可以继承 `CrudRepository` 或其某个变体，而不是 `Repository`。

## 微调仓库定义 {#repositories.definition-tuning}

有几种方式可以着手编写你的仓库接口。

典型的做法是继承 `CrudRepository`，它为你提供了 CRUD 功能的方法。
CRUD 代表创建（Create）、读取（Read）、更新（Update）、删除（Delete）。
在 3.0 版本中，我们还引入了 `ListCrudRepository`，它与 `CrudRepository` 非常相似，但对于返回多个实体的方法，它返回的是 `List` 而不是 `Iterable`，你可能会觉得这样更易于使用。

如果你使用的是响应式存储，可以根据所用的响应式框架选择 `ReactiveCrudRepository` 或 `RxJava3CrudRepository`。

如果你使用的是 Kotlin，可以选择利用 Kotlin 协程的 `CoroutineCrudRepository`。

此外，如果需要能够指定 `Sort` 抽象（对于第一种情况，还可以指定 `Pageable` 抽象）的方法，可以继承 `PagingAndSortingRepository`、`ReactiveSortingRepository`、`RxJava3SortingRepository` 或 `CoroutineSortingRepository`。
请注意，各种排序仓库不再像 3.0 之前的 Spring Data 版本那样继承各自对应的 CRUD 仓库。
因此，如果你想同时拥有两者的功能，就需要同时继承这两个接口。

如果不想继承 Spring Data 的接口，也可以使用 `@RepositoryDefinition` 注解你的仓库接口。
继承某个 CRUD 仓库接口会暴露一整套用于操作实体的方法。
如果你希望有选择地暴露方法，可以将想要暴露的方法从 CRUD 仓库复制到你的领域仓库中。
这样做时，你可以更改方法的返回类型。
Spring Data 会尽可能遵循你指定的返回类型。
例如，对于返回多个实体的方法，你可以选择 `Iterable<T>`、`List<T>`、`Collection<T>` 或 VAVR 列表。

如果应用中的许多仓库都应具有相同的一组方法，你可以定义自己的基础接口供它们继承。
这样的接口必须使用 `@NoRepositoryBean` 注解。
这可以防止 Spring Data 尝试直接为其创建实例，并因为该接口仍包含泛型类型变量、无法确定该仓库对应的实体而失败。

以下示例展示了如何有选择地暴露 CRUD 方法（本例中为 `findById` 和 `save`）：

**有选择地暴露 CRUD 方法**

```java
@NoRepositoryBean
interface MyBaseRepository<T, ID> extends Repository<T, ID> {

  Optional<T> findById(ID id);

  <S extends T> S save(S entity);
}

interface UserRepository extends MyBaseRepository<User, Long> {
  User findByEmailAddress(EmailAddress emailAddress);
}
```

在前面的示例中，你为所有领域仓库定义了一个公共基础接口，并暴露了 `findById(…)` 和 `save(…)`。这些方法会被路由到 Spring Data 为你所选存储提供的基础仓库实现中（例如，如果使用 JPA，实现类就是 `SimpleJpaRepository`），因为它们与 `CrudRepository` 中的方法签名相匹配。
因此，`UserRepository` 现在可以保存用户、按 ID 查找单个用户，并触发一个按电子邮件地址查找 `Users` 的查询。

::: info 注意
中间仓库接口使用了 `@NoRepositoryBean` 注解。
请确保为所有 Spring Data 不应在运行时为其创建实例的仓库接口添加该注解。
:::

## 在多个 Spring Data 模块中使用仓库 {#repositories.multiple-modules}

在应用中只使用一个 Spring Data 模块会让事情变得简单，因为所定义范围内的所有仓库接口都会绑定到该 Spring Data 模块。
有时，应用需要使用多个 Spring Data 模块。
在这种情况下，仓库定义必须能够区分不同的持久化技术。
当 Spring Data 在类路径上检测到多个仓库工厂时，它会进入严格仓库配置模式。
严格配置会依据仓库或领域类的详细信息，来决定某个仓库定义绑定到哪个 Spring Data 模块：

1. 如果仓库定义[继承了特定于模块的仓库](#repositories.multiple-modules.types)，那么它就是该 Spring Data 模块的有效候选者。
2. 如果领域类[使用了特定于模块的类型注解](#repositories.multiple-modules.annotations)，那么它就是该 Spring Data 模块的有效候选者。
   Spring Data 模块既接受第三方注解（例如 JPA 的 `@Entity`），也提供自己的注解（例如 Spring Data MongoDB 和 Spring Data Elasticsearch 的 `@Document`）。

以下示例展示了一个使用特定于模块的接口（本例中为 JPA）的仓库：

<a id="repositories.multiple-modules.types"></a>

**使用特定于模块的接口定义仓库**

```java
interface MyRepository extends JpaRepository<User, Long> { }

@NoRepositoryBean
interface MyBaseRepository<T, ID> extends JpaRepository<T, ID> { … }

interface UserRepository extends MyBaseRepository<User, Long> { … }
```

`MyRepository` 和 `UserRepository` 在其类型层次结构中继承了 `JpaRepository`。
它们是 Spring Data JPA 模块的有效候选者。

以下示例展示了一个使用通用接口的仓库：

**使用通用接口定义仓库**

```java
interface AmbiguousRepository extends Repository<User, Long> { … }

@NoRepositoryBean
interface MyBaseRepository<T, ID> extends CrudRepository<T, ID> { … }

interface AmbiguousUserRepository extends MyBaseRepository<User, Long> { … }
```

`AmbiguousRepository` 和 `AmbiguousUserRepository` 在其类型层次结构中只继承了 `Repository` 和 `CrudRepository`。
在只使用一个 Spring Data 模块时这没有问题，但在使用多个模块时，就无法区分这些仓库应绑定到哪个具体的 Spring Data 模块。

以下示例展示了一个使用带注解领域类的仓库：

<a id="repositories.multiple-modules.annotations"></a>

**使用带注解的领域类定义仓库**

```java
interface PersonRepository extends Repository<Person, Long> { … }

@Entity
class Person { … }

interface UserRepository extends Repository<User, Long> { … }

@Document
class User { … }
```

`PersonRepository` 引用了 `Person`，而 `Person` 使用了 JPA 的 `@Entity` 注解，因此该仓库显然属于 Spring Data JPA。`UserRepository` 引用了 `User`，而 `User` 使用了 Spring Data MongoDB 的 `@Document` 注解。

以下反例展示了一个使用混合注解领域类的仓库：

**使用混合注解的领域类定义仓库**

```java
interface JpaPersonRepository extends Repository<Person, Long> { … }

interface MongoDBPersonRepository extends Repository<Person, Long> { … }

@Entity
@Document
class Person { … }
```

此示例展示了一个同时使用 JPA 注解和 Spring Data MongoDB 注解的领域类。
它定义了两个仓库：`JpaPersonRepository` 和 `MongoDBPersonRepository`。
一个用于 JPA，另一个用于 MongoDB。
Spring Data 无法再区分这两个仓库，从而导致未定义的行为。

严格仓库配置会使用[仓库类型详情](#repositories.multiple-modules.types)和[区分领域类注解](#repositories.multiple-modules.annotations)来识别特定 Spring Data 模块的仓库候选者。
在同一个领域类型上使用多个特定于持久化技术的注解是可行的，这样可以在多种持久化技术之间复用领域类型。
但是，此时 Spring Data 将无法再确定与仓库绑定的唯一模块。

区分仓库的最后一种方式是限定仓库的基础包（base package）范围。
基础包定义了扫描仓库接口定义的起点，这意味着仓库定义需要位于相应的包中。
默认情况下，注解驱动的配置使用配置类所在的包。
[基于 XML 的配置中的基础包](/spring/spring-data-jpa/repositories/create-instances#repositories.create-instances.xml)是必需的。

以下示例展示了基础包的注解驱动配置：

**基础包的注解驱动配置**

```java
@EnableJpaRepositories(basePackages = "com.acme.repositories.jpa")
@EnableMongoRepositories(basePackages = "com.acme.repositories.mongo")
class Configuration { … }
```
