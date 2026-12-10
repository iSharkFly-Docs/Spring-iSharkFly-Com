# 从聚合根发布事件 {#core.domain-events}

由仓库管理的实体是聚合根。
在领域驱动设计（Domain-Driven Design）应用中，这些聚合根通常会发布领域事件。
Spring Data 提供了一个名为 `@DomainEvents` 的注解，你可以将其用在聚合根的某个方法上，从而尽可能简化事件的发布，如下例所示：

**从聚合根暴露领域事件**

```java
class AnAggregateRoot {

    @DomainEvents (1)
    Collection<Object> domainEvents() {
        // … return events you want to get published here
    }

    @AfterDomainEventPublication (2)
    void callbackMethod() {
       // … potentially clean up domain events list
    }
}
```

1. 使用 `@DomainEvents` 的方法既可以返回单个事件实例，也可以返回事件集合。
   该方法不能接收任何参数。
2. 所有事件发布完成后，会调用带有 `@AfterDomainEventPublication` 注解的方法。
   你可以用它来清理待发布的事件列表（以及其他用途）。

每次调用以下 Spring Data 仓库方法之一时，都会调用这些方法：

- `save(…)`、`saveAll(…)`
- `delete(…)`、`deleteAll(…)`、`deleteAllInBatch(…)`、`deleteInBatch(…)`

请注意，这些方法都以聚合根实例作为参数。
这就是 `deleteById(…)` 明显不在其中的原因：其实现可能会选择发出一条删除该实例的查询，因此我们从一开始就无法访问该聚合实例。
