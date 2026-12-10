# 事务性 {#transactions}

默认情况下，从 `CrudRepository` 继承的方法会继承 [`SimpleJpaRepository`](https://docs.spring.io/spring-data/jpa/reference/4.1/api/java/org/springframework/data/jpa/repository/support/SimpleJpaRepository.html) 的事务配置。
对于读操作，事务配置中的 `readOnly` 标志被设置为 `true`。
其他所有方法都使用普通的 `@Transactional` 进行配置，从而应用默认的事务配置。
由事务性仓库片段（fragment）支持的仓库方法，会继承实际片段方法上的事务属性。

如果你需要调整仓库中声明的某个方法的事务配置，请在你的仓库接口中重新声明该方法，如下所示：

**CRUD 的自定义事务配置**

```java
public interface UserRepository extends CrudRepository<User, Long> {

  @Override
  @Transactional(timeout = 10)
  public List<User> findAll();

  // Further query method declarations
}
```

这样做会使 `findAll()` 方法以 10 秒的超时时间运行，并且不带 `readOnly` 标志。

改变事务行为的另一种方式是使用（通常）涵盖多个仓库的门面（facade）或服务实现。其目的是为非 CRUD 操作定义事务边界。下例展示了如何为多个仓库使用这样的门面：

**使用门面为多个仓库调用定义事务**

```java
@Service
public class UserManagementImpl implements UserManagement {

  private final UserRepository userRepository;
  private final RoleRepository roleRepository;

  public UserManagementImpl(UserRepository userRepository,
    RoleRepository roleRepository) {
    this.userRepository = userRepository;
    this.roleRepository = roleRepository;
  }

  @Transactional
  public void addRoleToAllUsers(String roleName) {

    Role role = roleRepository.findByName(roleName);

    for (User user : userRepository.findAll()) {
      user.addRole(role);
      userRepository.save(user);
    }
  }
}
```

此示例会使对 `addRoleToAllUsers(…)` 的调用在事务中运行（参与已有事务，如果当前没有正在运行的事务则创建一个新事务）。此时仓库上的事务配置会被忽略，因为实际使用的事务配置由外层事务配置决定。请注意，你必须激活 `<tx:annotation-driven />` 或显式使用 `@EnableTransactionManagement`，才能使基于注解的门面配置生效。
此示例假定你使用了组件扫描。

请注意，从 JPA 的角度来看，对 `save` 的调用并非绝对必要，但为了与 Spring Data 提供的仓库抽象保持一致，仍应保留该调用。

## 事务性查询方法 {#transactional-query-methods}

声明的查询方法（包括默认方法）默认不会应用任何事务配置。
要以事务方式运行这些方法，请在你定义的仓库接口上使用 `@Transactional`，如下例所示：

**在查询方法上使用 @Transactional**

```java
@Transactional(readOnly = true)
interface UserRepository extends JpaRepository<User, Long> {

  List<User> findByLastname(String lastname);

  @Modifying
  @Transactional
  @Query("delete from User u where u.active = false")
  void deleteInactiveUsers();
}
```

通常，你会希望将 `readOnly` 标志设置为 `true`，因为大多数查询方法只读取数据。与此不同，`deleteInactiveUsers()` 使用了 `@Modifying` 注解并覆盖了事务配置。因此，该方法运行时 `readOnly` 标志被设置为 `false`。

::: info 注意
你可以为只读查询使用事务，并通过设置 `readOnly` 标志将其标记为只读。不过，这样做并不能检查你是否触发了修改型查询（尽管某些数据库会拒绝在只读事务中执行 `INSERT` 和 `UPDATE` 语句）。`readOnly` 标志实际上是作为提示传递给底层 JDBC 驱动，用于性能优化。此外，Spring 还会对底层 JPA 提供者进行一些优化。例如，与 Hibernate 一起使用时，如果你将事务配置为 `readOnly`，刷新模式会被设置为 `MANUAL`，从而使 Hibernate 跳过脏检查（这对大型对象树有明显的性能提升）。
:::

::: info 注意
虽然示例讨论的是在仓库上使用 `@Transactional`，但我们通常建议在开始一个工作单元时声明事务边界，以确保正确的一致性以及预期的事务参与方式。
:::
