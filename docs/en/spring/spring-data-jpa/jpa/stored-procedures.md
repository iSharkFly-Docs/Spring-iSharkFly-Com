# 存储过程 {#jpa.stored-procedures}

JPA 2.1 规范引入了通过 `StoredProcedureQuery` API 调用存储过程的支持。
我们引入了 `@Procedure` 注解，用于在仓库方法上声明存储过程元数据。

后续示例使用以下存储过程：

**HSQL DB 中 `plus1inout` 存储过程的定义。**

```sql
/;
DROP procedure IF EXISTS plus1inout
/;
CREATE procedure plus1inout (IN arg int, OUT res int)
BEGIN ATOMIC
 set res = arg + 1;
END
/;
```

可以在实体类型上使用 `NamedStoredProcedureQuery` 注解来配置存储过程的元数据。

<a id="jpa.stored-procedure-entity-metadata"></a>

**实体上的存储过程元数据定义。**

```java
@Entity
@NamedStoredProcedureQuery(name = "User.plus1", procedureName = "plus1inout", parameters = {
  @StoredProcedureParameter(mode = ParameterMode.IN, name = "arg", type = Integer.class),
  @StoredProcedureParameter(mode = ParameterMode.OUT, name = "res", type = Integer.class) })
public class User {}
```

请注意，`@NamedStoredProcedureQuery` 为存储过程提供了两个不同的名称。
`name` 是 JPA 使用的名称，`procedureName` 是存储过程在数据库中的名称。

你可以通过多种方式从仓库方法中引用存储过程。
要调用的存储过程可以直接通过 `@Procedure` 注解的 `value` 或 `procedureName` 属性来定义。
这会直接引用数据库中的存储过程，并忽略通过 `@NamedStoredProcedureQuery` 进行的任何配置。

或者，你也可以将 `@NamedStoredProcedureQuery.name` 属性指定为 `@Procedure.name` 属性。
如果 `value`、`procedureName` 和 `name` 都未配置，则使用仓库方法的名称作为 `name` 属性。

下例展示了如何引用显式映射的存储过程：

<a id="jpa.stored-procedure-reference"></a>

**引用数据库中名为“plus1inout”的显式映射存储过程。**

```java
@Procedure("plus1inout")
Integer explicitlyNamedPlus1inout(Integer arg);
```

下例与上一个示例等效，但使用了 `procedureName` 别名：

**通过 `procedureName` 别名引用数据库中名为“plus1inout”的隐式映射存储过程。**

```java
@Procedure(procedureName = "plus1inout")
Integer callPlus1InOut(Integer arg);
```

下例同样与前两个示例等效，但使用方法名代替显式的注解属性。

**通过方法名引用 `EntityManager` 中隐式映射的命名存储过程“User.plus1”。**

```java
@Procedure
Integer plus1inout(@Param("arg") Integer arg);
```

下例展示了如何通过引用 `@NamedStoredProcedureQuery.name` 属性来引用存储过程。

**引用 `EntityManager` 中显式映射的命名存储过程“User.plus1”。**

```java
@Procedure(name = "User.plus1")
Integer entityAnnotatedCustomNamedProcedurePlus1(@Param("arg") Integer arg);
```

如果被调用的存储过程只有一个输出参数，则该参数可以作为方法的返回值返回。
如果在 `@NamedStoredProcedureQuery` 注解中指定了多个输出参数，则可以将它们作为 `Map` 返回，其键为 `@NamedStoredProcedureQuery` 注解中给定的参数名。

::: info 注意
请注意，如果存储过程返回 `ResultSet`，则所有 `OUT` 参数都会被忽略，因为 Java 只能返回单个方法返回值，除非该方法声明了 `Map` 返回类型。
:::

下例展示了当存储过程有多个 `OUT` 参数并注册为 `@NamedStoredProcedureQuery` 时，如何获取多个 `OUT` 参数。需要通过 `@NamedStoredProcedureQuery` 注册来提供参数元数据。

**实体上的存储过程元数据定义。**

```java
@Entity
@NamedStoredProcedureQuery(name = "User.multiple_out_parameters", procedureName = "multiple_out_parameters", parameters = {
  @StoredProcedureParameter(mode = ParameterMode.IN, name = "arg", type = Integer.class),
  @StoredProcedureParameter(mode = ParameterMode.REF_CURSOR, name = "some_cursor", type = void.class),
  @StoredProcedureParameter(mode = ParameterMode.OUT, name = "res", type = Integer.class) })
public class User {}
```

**返回多个 OUT 参数**

```java
@Procedure(name = "User.multiple_out_parameters")
Map<String, Object> returnsMultipleOutParameters(@Param("arg") Integer arg);
```
