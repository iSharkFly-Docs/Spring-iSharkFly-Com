# 锁定 {#locking}

要指定所使用的锁模式，可以在查询方法上使用 `@Lock` 注解，如下例所示：

**在查询方法上定义锁元数据**

```java
interface UserRepository extends Repository<User, Long> {

  // Plain query method
  @Lock(LockModeType.READ)
  List<User> findByLastname(String lastname);
}
```

该方法声明会使所触发的查询带有 `READ` 的 `LockModeType`。你也可以在仓库接口中重新声明 CRUD 方法并添加 `@Lock` 注解，从而为 CRUD 方法定义锁定，如下例所示：

**在 CRUD 方法上定义锁元数据**

```java
interface UserRepository extends Repository<User, Long> {

  // Redeclaration of a CRUD method
  @Lock(LockModeType.READ)
  List<User> findAll();
}
```
