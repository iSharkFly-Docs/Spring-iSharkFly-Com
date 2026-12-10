# 投影 {#jpa.projections}

## 简介 {#introduction}

Spring Data 查询方法通常返回由仓库管理的聚合根的一个或多个实例。
不过，有时可能需要基于这些类型的某些属性来创建投影。
Spring Data 允许对专用的返回类型进行建模，从而更有选择性地获取所管理聚合的部分视图。

设想有如下示例所示的仓库和聚合根类型：

**示例聚合与仓库**

```java
class Person {

  @Id UUID id;
  String firstname, lastname;
  Address address;

  static class Address {
    String zipCode, city, street;
  }
}

interface PersonRepository extends Repository<Person, UUID> {

  Collection<Person> findByLastname(String lastname);
}
```

现在假设我们只想获取此人的姓名属性。
Spring Data 提供了哪些手段来实现这一点？
本章其余部分将回答这个问题。

::: info 注意
投影类型是位于实体类型层次结构之外的类型。
实体的超类以及实体实现的接口都位于该类型层次结构之内，因此返回超类型（或已实现的接口）时，返回的是完全实例化的实体实例。
:::

### 基于接口的投影 {#projections.interfaces}

将查询结果限制为仅包含姓名属性的最简单方法，是声明一个接口，为要读取的属性暴露访问器方法，如下例所示：

**用于获取部分属性的投影接口**

```java
interface NamesOnly {

  String getFirstname();
  String getLastname();
}
```

这里的关键在于，此处定义的属性与聚合根中的属性完全匹配。
这样就可以添加如下查询方法：

**在查询方法中使用基于接口的投影的仓库**

```java
interface PersonRepository extends Repository<Person, UUID> {

  Collection<NamesOnly> findByLastname(String lastname);
}
```

查询执行引擎会在运行时为返回的每个元素创建该接口的代理实例，并将对所暴露方法的调用转发给目标对象。

::: info 注意
在 `Repository` 中声明一个覆盖基础方法的方法（例如在 `CrudRepository`、特定存储的仓库接口或 `Simple…Repository` 中声明的方法），无论声明的返回类型是什么，都会调用基础方法。
请确保使用兼容的返回类型，因为基础方法不能用于投影。
某些存储模块支持通过 `@Query` 注解将被覆盖的基础方法转换为查询方法，从而可以用来返回投影。
:::

<a id="projections.interfaces.nested"></a>

投影可以递归使用。
如果还想包含部分 `Address` 信息，可以为其创建一个投影接口，并在 `getAddress()` 的声明中返回该接口，如下例所示：

**用于获取部分属性的投影接口**

```java
interface PersonSummary {

  String getFirstname();
  String getLastname();
  AddressSummary getAddress();

  interface AddressSummary {
    String getCity();
  }
}
```

方法调用时，会获取目标实例的 `address` 属性，并依次将其包装到一个投影代理中。

#### 封闭投影 {#projections.interfaces.closed}

如果投影接口的所有访问器方法都与目标聚合的属性相匹配，则该投影被视为封闭投影（closed projection）。
下面的示例（本章前面也用过）就是一个封闭投影：

**封闭投影**

```java
interface NamesOnly {

  String getFirstname();
  String getLastname();
}
```

如果使用封闭投影，Spring Data 可以优化查询执行，因为我们知道支撑投影代理所需的全部属性。
更多详细信息，请参阅参考文档中特定于模块的部分。

#### 开放投影 {#projections.interfaces.open}

投影接口中的访问器方法也可以通过 `@Value` 注解来计算新值，如下例所示：

<a id="projections.interfaces.open.simple"></a>

**开放投影**

```java
interface NamesOnly {

  @Value("#{target.firstname + ' ' + target.lastname}")
  String getFullName();
  …
}
```

支撑该投影的聚合根可通过 `target` 变量访问。
使用了 `@Value` 的投影接口就是开放投影（open projection）。
在这种情况下，Spring Data 无法应用查询执行优化，因为 SpEL 表达式可能使用聚合根的任意属性。

`@Value` 中使用的表达式不应过于复杂——应避免在 `String` 变量中编程。
对于非常简单的表达式，可以考虑改用默认方法（Java 8 引入），如下例所示：

<a id="projections.interfaces.open.default"></a>

**使用默认方法实现自定义逻辑的投影接口**

```java
interface NamesOnly {

  String getFirstname();
  String getLastname();

  default String getFullName() {
    return getFirstname().concat(" ").concat(getLastname());
  }
}
```

这种方式要求你能够完全基于投影接口上暴露的其他访问器方法来实现逻辑。
第二种更灵活的方式是在 Spring bean 中实现自定义逻辑，然后从 SpEL 表达式中调用它，如下例所示：

<a id="projections.interfaces.open.bean-reference"></a>

**示例 Person 对象**

```java
@Component
class MyBean {

  String getFullName(Person person) {
    …
  }
}

interface NamesOnly {

  @Value("#{@myBean.getFullName(target)}")
  String getFullName();
  …
}
```

注意 SpEL 表达式是如何引用 `myBean`、调用 `getFullName(…)` 方法并将投影目标作为方法参数传入的。
由 SpEL 表达式求值支撑的方法也可以使用方法参数，并在表达式中引用这些参数。
方法参数可以通过名为 `args` 的 `Object` 数组获取。
下例展示了如何从 `args` 数组中获取方法参数：

**示例 Person 对象**

```java
interface NamesOnly {

  @Value("#{args[0] + ' ' + target.firstname + '!'}")
  String getSalutation(String prefix);
}
```

同样，对于更复杂的表达式，应当使用 Spring bean，并让表达式调用其方法，如[前文](#projections.interfaces.open.bean-reference)所述。

#### 可空包装器 {#projections.interfaces.nullable-wrappers}

投影接口中的 getter 可以使用可空包装器来提高空值安全性。
目前支持的包装器类型有：

- `java.util.Optional`
- `com.google.common.base.Optional`
- `scala.Option`
- `io.vavr.control.Option`

**使用可空包装器的投影接口**

```java
interface NamesOnly {

  Optional<String> getFirstname();
}
```

如果底层投影值不为 `null`，则使用包装器类型的“存在值”表示形式返回值。
如果支撑值为 `null`，则 getter 方法返回所用包装器类型的空表示形式。

### 基于类的投影（DTO） {#projections.dtos}

定义投影的另一种方式是使用值类型 DTO（数据传输对象），由其持有需要获取的字段所对应的属性。
这些 DTO 类型的使用方式与投影接口完全相同，只是不会发生代理，也不能应用嵌套投影。

如果存储通过限制要加载的字段来优化查询执行，则要加载的字段由所暴露构造函数的参数名决定。

下例展示了一个用于投影的 DTO：

**用于投影的 DTO**

```java
record NamesOnly(String firstname, String lastname) {
}
```

Java Record 非常适合用来定义 DTO 类型，因为它们遵循值语义：
所有字段都是 `private final`，并且会自动生成 `equals(…)`/`hashCode()`/`toString()` 方法。
此外，也可以使用任何定义了待投影属性的类。

#### 动态投影 {#projection.dynamic}

到目前为止，我们一直把投影类型用作返回类型或集合的元素类型。
不过，你可能希望在调用时再选择要使用的类型（这使其成为动态的）。
要应用动态投影，请使用如下例所示的查询方法：

**使用动态投影参数的仓库**

```java
interface PersonRepository extends Repository<Person, UUID> {

  <T> Collection<T> findByLastname(String lastname, Class<T> type);
}
```

这样，该方法既可以按原样获取聚合，也可以在应用投影后获取，如下例所示：

**使用带动态投影的仓库**

```java
void someMethod(PersonRepository people) {

  Collection<Person> aggregates =
    people.findByLastname("Matthews", Person.class);

  Collection<NamesOnly> aggregates =
    people.findByLastname("Matthews", NamesOnly.class);
}
```

::: info 注意
系统会检查 `Class` 类型的查询参数是否符合动态投影参数的条件。
如果查询的实际返回类型等于 `Class` 参数的泛型参数类型，则匹配的 `Class` 参数不能在查询或 SpEL 表达式中使用。
如果想将 `Class` 参数用作查询实参，请确保使用不同的泛型参数，例如 `Class<?>`。
:::

::: info 注意
使用[基于类的投影](#projections.dtos)时，类型必须只声明一个构造函数，以便 Spring Data 能够确定其输入属性。
如果类定义了多个构造函数，则在没有进一步提示的情况下，无法将该类型用于 DTO 投影。
这种情况下，请按下文所示，使用 `@PersistenceCreator` 注解所需的构造函数，以便 Spring Data 能够确定要选择哪些属性：

```java
public class NamesOnly {

  private final String firstname;
  private final String lastname;

  protected NamesOnly() { }

  @PersistenceCreator
  public NamesOnly(String firstname, String lastname) {
      this.firstname = firstname;
      this.lastname = lastname;
  }

  // ...
}
```
:::

## 在 JPA 中使用投影 {#using-projections-with-jpa}

在 JPA 中可以通过多种方式使用投影。
根据所用技术和查询类型的不同，需要考虑特定的注意事项。

Spring Data JPA 通常使用 `Tuple` 查询来为[基于接口的投影](#projections.interfaces)构造接口代理。

### 派生查询 {#derived-queries}

查询派生通过内省返回类型，同时支持基于类的投影和接口投影。
基于类的投影使用 JPA 的实例化机制（构造函数表达式）来创建投影实例。

投影将选择范围限制为目标实体的顶层属性。
任何解析为连接（join）的嵌套属性都会选择整个嵌套属性，从而导致完整的连接被实例化。

### 基于字符串的查询 {#string-based-queries}

对基于字符串的查询的支持涵盖 JPQL 查询（`@Query`）和原生查询（`@NativeQuery`）。

#### JPQL 查询 {#jpql-queries}

JPA 使用 JPQL 返回[基于类的投影](#projections.dtos)的机制是**构造函数表达式**。
因此，查询必须定义一个构造函数表达式，例如 `SELECT new com.example.NamesOnly(u.firstname, u.lastname) from User u`。
（注意 DTO 类型要使用全限定名！）该 JPQL 表达式同样可以用在 `@Query` 注解中，也可以用在定义命名查询的任何地方。
作为变通方案，你可以使用带 `ResultSetMapping` 的命名查询，或 Hibernate 特有的 [`ResultListTransformer`](https://docs.hibernate.org/orm/7.4/javadocs/org/hibernate/query/ResultListTransformer.html)。

如果查询选择的是主实体或一组选择项，Spring Data JPA 可以帮助将查询重写为构造函数表达式。

##### DTO 投影的 JPQL 查询重写 {#dto-projection-jpql-query-rewriting}

JPQL 查询允许选择根对象、单个属性，以及通过构造函数表达式选择 DTO 对象。
使用构造函数表达式会迅速给查询增加大量文本，使实际查询难以阅读。
为方便起见，Spring Data JPA 可以为你的 JPQL 查询引入构造函数表达式。

考虑以下查询：

**投影查询**

```java
interface UserRepository extends Repository<User, Long> {

  @Query("SELECT u FROM User u WHERE u.lastname = :lastname")                       (1)
  List<UserDto> findByLastname(String lastname);

  @Query("SELECT u.firstname, u.lastname FROM User u WHERE u.lastname = :lastname") (2)
  List<UserDto> findMultipleColumnsByLastname(String lastname);
}

record UserDto(String firstname, String lastname){}
```

1. 选择顶层实体。
   该查询会被重写为 `SELECT new UserDto(u.firstname, u.lastname) FROM User u WHERE u.lastname = :lastname`。
2. 多选 `firstname` 和 `lastname` 属性。
   该查询会被重写为 `SELECT new UserDto(u.firstname, u.lastname) FROM User u WHERE u.lastname = :lastname`。

::: warning 警告
JPQL 构造函数表达式中不得包含所选列的别名，并且查询重写不会替你移除这些别名。
对于依赖返回的 `Tuple` 中列名的基于接口的投影，`SELECT u as user, count(u.roles) as roleCount FROM User u …` 是有效的查询；但在请求 DTO 时，同样的写法就是无效的，此时必须写成 `SELECT u, count(u.roles) FROM User u …`。<br>
有些持久化提供程序对此可能比较宽松，有些则不然。
:::

返回 DTO 投影类型（位于领域类型层次结构之外的 Java 类型）的仓库查询方法会进行查询重写。
如果带 `@Query` 注解的查询已经使用了构造函数表达式，Spring Data 就会退让，不再应用 DTO 构造函数表达式重写。

请确保 DTO 类型为投影提供了全参构造函数，否则查询将会失败。

#### 原生查询 {#native-queries}

使用[基于类的投影](#projections.dtos)时，根据具体用例，需要多做一些考虑：

- 如果结果类型的属性直接映射到结果（列的顺序及其类型与构造函数参数匹配），则可以直接将查询结果类型声明为 DTO 类型，无需进一步提示（或通过动态投影使用 DTO 类）。
- 如果属性不匹配或需要转换，请通过 JPA 的注解使用 `@SqlResultSetMapping` 将结果集映射到 DTO，并通过 `@NativeQuery(resultSetMapping = "…")` 提供结果映射名称。
