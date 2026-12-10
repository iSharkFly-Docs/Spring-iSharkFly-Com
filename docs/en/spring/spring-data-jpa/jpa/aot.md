# 预先（AOT）优化 {#aot}

本章介绍 Spring Data 的预先（Ahead of Time，AOT）优化，它构建在 [Spring 的预先优化](https://docs.spring.io/spring-framework/reference/7.0/core/aot.html)之上。

## 最佳实践 {#aot.bestpractices}

### 为领域类型添加注解 {#annotate-your-domain-types}

在应用启动期间，Spring 会扫描类路径中的领域类，以便对实体进行早期处理。
通过为领域类型添加 Spring Data 存储特定的 `@Table`、`@Document` 或 `@Entity` 注解，可以辅助初始的实体扫描，并确保这些类型被注册到 `ManagedTypes` 中以生成运行时提示（Runtime Hints）。
在原生镜像（native image）环境下无法进行类路径扫描，因此 Spring 必须使用 `ManagedTypes` 作为初始的实体集合。

## 预先代码生成 {#aot.code-gen}

预先代码生成并不局限于与 GraalVM Native Image 一起使用，在常规部署中同样能带来好处，有助于优化 JVM 上的启动性能。

::: info 注意
启用 AOT 优化后，某些决策（例如数据库方言）将在构建时被固定下来，并按原样包含在应用配置中。
:::

如果启用了预先编译，Spring Data 可以（取决于实际使用的模块）在构建的 AOT 阶段贡献以下若干组件：

- 生成的类型/属性访问器（Type/Property Accessor）的字节码
- 已定义仓库接口的源代码
- JSON 格式的仓库元数据

以上各项默认均已启用。
不过，用户可以通过以下选项对配置进行微调。

|   |   |
| --- | --- |
| `spring.aot.data.accessors.enabled` | 布尔标志，用于控制是否贡献生成的类型/属性访问器的字节码 |
| `spring.aot.data.accessors.include` | 以逗号分隔的全限定类名（FQCN）列表，用于指定要为哪些类型贡献生成的类型/属性访问器的字节码。支持匹配包名的 Ant 风格包含模式（例如 `example.springdata.**`）或按类型名包含。如果某个类型同时被包含规则和排除规则匹配，则包含规则优先，该类型被视为包含。 |
| `spring.aot.data.accessors.exclude` | 以逗号分隔的全限定类名（FQCN）列表，用于指定要跳过为哪些类型贡献生成的类型/属性访问器的字节码。支持匹配包名的 Ant 风格排除模式（例如 `example.springdata.**`）或按类型名排除。如果某个类型同时被包含规则和排除规则匹配，则包含规则优先，该类型被视为包含。 |
| `spring.aot.repositories.enabled` | 布尔标志，用于控制是否贡献仓库接口的源代码 |
| `spring.aot.[module-name].repositories.enabled` | 布尔标志，用于控制是否为特定模块（例如 `cassandra`、`jdbc`、`jpa`、`mongodb`）贡献仓库接口的源代码 |
| `spring.aot.repositories.metadata.enabled` | 布尔标志，用于控制是否贡献包含查询方法和实际查询字符串的 JSON 仓库元数据。要求启用 `spring.aot.repositories.enabled`。 |

## 预先仓库 {#aot.repositories}

::: info 注意
预先仓库仅适用于某些模块的命令式（非响应式）仓库接口。
判定哪些查询方法符合条件的标准因实现模块而异。
:::

AOT 仓库是对 AOT 处理的扩展，它会预先生成符合条件的查询方法实现。
对开发者而言，查询方法在调用时实际执行的底层查询是不透明的。
AOT 仓库会根据构建时已知的派生查询、注解查询和命名查询来贡献查询方法实现。
这项优化将查询方法的处理从运行时转移到构建时，由于无需在每次应用启动时以反射方式分析查询方法，因此可以显著提升性能。

生成的 AOT 仓库片段遵循 `<Repository FQCN>Impl__AotRepository` 的命名规则，并与仓库接口位于同一个包中。

::: warning 警告
请将 AOT 仓库类视为内部优化。
不要在代码中直接使用它们，因为其生成方式和实现细节可能会在未来版本中发生变化。
:::

### 仓库元数据 {#aot.repositories.json}

AOT 处理会内省查询方法，并收集有关仓库查询的元数据。
Spring Data 将这些元数据存储在 JSON 文件中，文件以源仓库命名，并位于同一个包中。
仓库 JSON 元数据包含有关查询和片段的详细信息。
以下仓库对应的示例如下所示：

::: code-group
```json [Metadata]
{
  "name": "example.springdata.UserRepository",
  "module": "JDBC",
  "type": "IMPERATIVE",
  "methods": [
    {
      "name": "findBy",
      "signature": "public abstract java.util.List<example.springdata.User> example.springdata.UserRepository.findBy()",
      "query": {
        "query": "SELECT * FROM User"
      }
    },
    {
      "name": "findByLastnameStartingWith",
      "signature": "public abstract org.springframework.data.domain.Page<example.springdata.User> example.springdata.UserRepository.findByLastnameStartingWith(java.lang.String,org.springframework.data.domain.Pageable)",
      "query": {
        "query": "SELECT * FROM User u WHERE lastname LIKE :lastname",
        "count-query": "SELECT COUNT(*) FROM User WHERE lastname LIKE :lastname"
      }
    },
    {
      "name": "findByEmailAddress",
      "signature": "public abstract example.springdata.User example.springdata.UserRepository.findByEmailAddress(java.lang.String)",
      "query": {
        "query": "select * from User where emailAddress = ?1"
      }
    },
```

```java [Repository]
interface UserRepository extends CrudRepository<User, Integer> {

  List<User> findBy();

  Page<User> findByLastnameStartingWith(String lastname, Pageable page);

  @Query("select * from User where emailAddress = ?1")
  User findByEmailAddress(String username);
}
```
:::

::: info 注意
是否生成 JSON 元数据可以通过 `spring.aot.repositories.metadata.enabled` 标志来控制。
:::

## 原生镜像运行时提示 {#aot.hints}

与常规 JVM 运行时相比，以原生镜像方式运行应用需要额外的信息。
Spring Data 会在 AOT 处理期间为原生镜像的使用贡献[运行时提示](https://docs.spring.io/spring-framework/reference/7.0/core/aot.html#aot.hints)。
这些提示主要包括：

- 审计

- 用于记录类路径扫描结果的 `ManagedTypes`

- 仓库

  - 针对实体、返回类型和 Spring Data 注解的反射提示
  - 仓库片段
  - Querydsl `Q` 类
  - Kotlin 协程支持

- Web 支持（针对 `PagedModel` 的 Jackson 提示）

## JPA 预先仓库 {#aot.repositories.jpa}

AOT 仓库会筛选出适合进行 AOT 处理的方法。
这些通常是所有未由[实现片段](/spring/spring-data-jpa/repositories/custom-implementations)支持的查询方法。

::: info 注意
AOT 处理会避免访问数据库。
因此，它会初始化一个内存中的 Hibernate 实例来收集元数据。
Hibernate 配置所需的类型由我们的 AOT 元数据收集器确定。
如果存在 `PersistenceManagedTypes` bean，我们会优先使用它，否则回退到 `PersistenceUnitInfo` 或我们自己发现的类型。
如果我们的类型扫描无法满足你的场景，可以通过配置 `spring.aot.jpa.repositories.use-entitymanager=true` 属性来启用直接使用 `EntityManagerFactory`。
:::

**支持的特性**

- 派生查询方法、`@Query`/`@NativeQuery` 以及命名查询方法
- 使用 `@Procedure` 注解的存储过程查询方法
- 返回 `void` 或 `int` 的 `@Modifying` 方法
- `@QueryHints` 支持
- 分页、`Slice`、`Stream` 和 `Optional` 返回类型
- 排序查询重写
- 接口投影和 DTO 投影
- 值表达式（这需要一些反射信息。
  请注意，使用值表达式需要对表达式进行解析，并需要上下文信息来对表达式求值）

**限制**

- AOT 处理需要 Hibernate。
- `QueryRewriter` 必须是无参类。尚不支持 `QueryRewriter` bean。
- 尚不支持接受 `ScrollPosition` 的方法（例如 `Keyset` 分页）。
- 尚不支持自定义集合返回类型（例如 `io.vavr.collection`、`org.eclipse.collections`）。

**排除的方法**

- `CrudRepository`、Querydsl、按示例查询（Query by Example）以及其他基础接口的方法，因为它们的实现由基类或相应的片段提供

- 实现过于复杂的方法

  - 接受 `ScrollPosition` 的方法（例如 `Keyset` 分页）
  - 动态投影
