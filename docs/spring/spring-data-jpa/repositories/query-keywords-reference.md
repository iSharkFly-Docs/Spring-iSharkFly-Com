# 仓库查询关键字 {#repository-query-keywords}

## 支持的查询方法主语关键字 {#appendix.query.method.subject}

下表列出了 Spring Data 仓库查询派生机制通常支持的、用于表达谓词的主语关键字。
请查阅特定存储的文档以获取所支持关键字的确切列表，因为此处列出的某些关键字可能在特定存储中不受支持。

**查询主语关键字**

| 关键字 | 描述 |
| --- | --- |
| `find…By`、`read…By`、`get…By`、`query…By`、`search…By`、`stream…By` | 通用查询方法，通常返回仓库类型、`Collection` 或 `Streamable` 子类型，或者 `Page`、`GeoResults` 等结果包装器或任何其他特定于存储的结果包装器。可以用作 `findBy…`、`findMyDomainTypeBy…`，或与其他关键字组合使用。 |
| `exists…By` | 存在性投影，通常返回 `boolean` 结果。 |
| `count…By` | 计数投影，返回数值结果。 |
| `delete…By`、`remove…By` | 删除查询方法，不返回结果（`void`）或返回删除数量。 |
| `…First<number>…`、`…Top<number>…` | 将查询结果限制为前 `<number>` 个结果。该关键字可以出现在主语中 `find`（及其他关键字）与 `by` 之间的任意位置。 |
| `…Distinct…` | 使用去重查询，只返回唯一结果。请查阅特定存储的文档以确认是否支持该功能。该关键字可以出现在主语中 `find`（及其他关键字）与 `by` 之间的任意位置。 |

## 保留方法 {#appendix.query.method.reserved}

下表列出了使用预定义功能（如 `CrudRepository` 中所定义）的保留方法。
这些方法会直接在仓库代理背后（特定于存储）的实现上调用。
另请参阅“[定义查询方法](/spring/spring-data-jpa/repositories/query-methods-details#repositories.query-methods.reserved-methods)”。

**保留方法**

|   |
| --- |
| `deleteAllById(Iterable<ID> identifiers)` |
| `deleteById(ID identifier)` |
| `existsById(ID identifier)` |
| `findAllById(Iterable<ID> identifiers)` |
| `findById(ID identifier)` |

## 支持的查询方法谓词关键字与修饰符 {#appendix.query.method.predicate}

下表列出了 Spring Data 仓库查询派生机制通常支持的谓词关键字。
不过，请查阅特定存储的文档以获取所支持关键字的确切列表，因为此处列出的某些关键字可能在特定存储中不受支持。

**查询谓词关键字**

| 逻辑关键字 | 关键字表达式 |
| --- | --- |
| `AND` | `And` |
| `OR` | `Or` |
| `AFTER` | `After`, `IsAfter` |
| `BEFORE` | `Before`, `IsBefore` |
| `CONTAINING` | `Containing`, `IsContaining`, `Contains` |
| `BETWEEN` | `Between`, `IsBetween` |
| `ENDING_WITH` | `EndingWith`, `IsEndingWith`, `EndsWith` |
| `EXISTS` | `Exists` |
| `FALSE` | `False`, `IsFalse` |
| `GREATER_THAN` | `GreaterThan`, `IsGreaterThan` |
| `GREATER_THAN_EQUALS` | `GreaterThanEqual`, `IsGreaterThanEqual` |
| `IN` | `In`, `IsIn` |
| `IS` | `Is`, `Equals`,（或不使用关键字） |
| `IS_EMPTY` | `IsEmpty`, `Empty` |
| `IS_NOT_EMPTY` | `IsNotEmpty`, `NotEmpty` |
| `IS_NOT_NULL` | `NotNull`, `IsNotNull` |
| `IS_NULL` | `Null`, `IsNull` |
| `LESS_THAN` | `LessThan`, `IsLessThan` |
| `LESS_THAN_EQUAL` | `LessThanEqual`, `IsLessThanEqual` |
| `LIKE` | `Like`, `IsLike` |
| `NEAR` | `Near`, `IsNear` |
| `NOT` | `Not`, `IsNot` |
| `NOT_IN` | `NotIn`, `IsNotIn` |
| `NOT_LIKE` | `NotLike`, `IsNotLike` |
| `REGEX` | `Regex`, `MatchesRegex`, `Matches` |
| `STARTING_WITH` | `StartingWith`, `IsStartingWith`, `StartsWith` |
| `TRUE` | `True`, `IsTrue` |
| `WITHIN` | `Within`, `IsWithin` |

除了过滤谓词之外，还支持以下修饰符：

**查询谓词修饰符关键字**

| 关键字 | 描述 |
| --- | --- |
| `IgnoreCase`、`IgnoringCase` | 与谓词关键字一起使用，进行不区分大小写的比较。 |
| `AllIgnoreCase`、`AllIgnoringCase` | 对所有合适的属性忽略大小写。可用在查询方法谓词中的任意位置。 |
| `OrderBy…` | 指定静态排序顺序，后跟属性路径和排序方向（例如 `OrderByFirstnameAscLastnameDesc`）。 |
