# 持久化实体 {#jpa.entity-persistence}

本节介绍如何使用 Spring Data JPA 持久化（保存）实体。

## 保存实体 {#jpa.entity-persistence.saving-entities}

保存实体可以通过 `CrudRepository.save(…)` 方法完成。它使用底层的 JPA `EntityManager` 来持久化或合并给定的实体。如果该实体尚未被持久化，Spring Data JPA 会调用 `entityManager.persist(…)` 方法保存该实体；否则，它会调用 `entityManager.merge(…)` 方法。

### 实体状态检测策略 {#jpa.entity-persistence.saving-entities.strategies}

Spring Data JPA 提供了以下策略来检测实体是否为新实体：

1. 检查 Version 属性和 Id 属性（**默认**）：
      默认情况下，Spring Data JPA 首先检查是否存在非基本类型的 Version 属性。
      如果存在，当该属性的值为 `null` 时，实体被视为新实体。
      如果没有这样的 Version 属性，Spring Data JPA 会检查给定实体的标识符属性。
      如果标识符属性为 `null`，则认为该实体是新实体。
      否则，认为它不是新实体。
   与其他 Spring Data 模块不同，JPA 将 `0`（零）视为实体第一次插入时的版本，因此不能使用基本类型的版本属性来判断实体是否为新实体。
2. 实现 `Persistable`：如果实体实现了 `Persistable`，Spring Data JPA 会将新实体检测委托给该实体的 `isNew(…)` 方法。
   详情请参阅 [JavaDoc](https://docs.spring.io/spring-data/commons/reference/4.1/api/java/org/springframework/data/domain/Persistable.html)。
3. 实现 `EntityInformation`：你可以通过创建 `JpaRepositoryFactory` 的子类并相应地重写 `getEntityInformation(…)` 方法，来自定义 `SimpleJpaRepository` 实现中所使用的 `EntityInformation` 抽象。然后，你需要将 `JpaRepositoryFactory` 的自定义实现注册为 Spring bean。请注意，这种做法很少需要。详情请参阅 [`JavaDoc`](https://docs.spring.io/spring-data/jpa/reference/4.1/api/java/org/springframework/data/jpa/repository/support/JpaRepositoryFactory.html)。

对于使用手动分配标识符且没有版本属性的实体，选项 1 并不适用，因为这类实体的标识符始终不为 `null`。
在这种场景下，一种常见模式是使用一个公共基类，其中包含一个默认表示新实例的瞬态标志，并借助 JPA 生命周期回调在持久化操作时翻转该标志：

**用于手动分配标识符的实体的基类**

```java
@MappedSuperclass
public abstract class AbstractEntity<ID> implements Persistable<ID> {

  @Transient
  private boolean isNew = true; (1)

  @Override
  public boolean isNew() {
    return isNew; (2)
  }

  @PostPersist (3)
  @PostLoad
  void markNotNew() {
    this.isNew = false;
  }

  // More code…
}
```

1. 声明一个标志用于保存“新”状态。将其声明为瞬态（transient），以免被持久化到数据库。
2. 在 `Persistable.isNew()` 的实现中返回该标志，以便 Spring Data 仓库知道应调用 `EntityManager.persist()` 还是 `….merge()`。
3. 声明一个使用 JPA 实体回调的方法，以便在仓库调用 `save(…)` 之后或持久化提供者创建实例之后，将该标志切换为表示已存在的实体。
