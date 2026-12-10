# 向量搜索 {#vector-search}

随着生成式 AI 的兴起，向量数据库在数据库领域获得了强劲的发展势头。
这类数据库能够高效地存储和查询高维向量，非常适合语义搜索、推荐系统和自然语言理解等任务。

向量搜索是一种通过比较向量表示（也称为嵌入，embedding）来检索语义相似数据的技术，而不是依赖传统的精确匹配查询。
这种方式能够构建超越基于关键字检索的智能、上下文感知型应用程序。

在 Spring Data 的语境下，向量搜索为构建智能、上下文感知型应用程序开辟了新的可能，尤其是在自然语言处理、推荐系统和生成式 AI 等领域。
通过使用熟悉的仓库抽象对基于向量的查询进行建模，Spring Data 让开发者能够以 Spring Data 编程模型的简洁性和一致性，无缝集成支持向量、基于相似度的数据库。

要使用 Hibernate 向量搜索，需要在项目中添加以下依赖。

下例展示了如何在 Maven 和 Gradle 中设置依赖：

**Maven**

```xml
<dependencies>
    <dependency>
      <groupId>org.hibernate.orm</groupId>
      <artifactId>hibernate-vector</artifactId>
      <version>${hibernate.version}</version>
    </dependency>
</dependencies>
```

**Gradle**

```groovy
dependencies {
    implementation 'org.hibernate.orm:hibernate-vector:${hibernateVersion}'
}
```

::: info 注意
虽然可以在查询中使用 `Vector` 类型，但不能在领域模型中使用它，因为 Hibernate 要求向量类型为 float 或 double 数组。
:::

## 向量模型 {#vector-search.model}

为了以类型安全且符合习惯的方式支持向量搜索，Spring Data 引入了以下核心抽象：

- [`Vector`](#vector-search.model.vector)
- [`SearchResults<T>` 与 `SearchResult<T>`](#vector-search.model.search-result)
- [`Score`、`Similarity` 与评分函数](#vector-search.model.scoring)

### `Vector` {#vector-search.model.vector}

`Vector` 类型表示一个 n 维数值嵌入，通常由嵌入模型生成。
在 Spring Data 中，它被定义为对浮点数数组的轻量级包装，以确保不可变性和一致性。
该类型既可以用作搜索查询的输入，也可以作为领域实体的属性来存储关联的向量表示。

```java
Vector vector = Vector.of(0.23f, 0.11f, 0.77f);
```

在领域模型中使用 `Vector`，就无需再处理原始的数字数组或列表，从而以更类型安全、更具表达力的方式处理向量数据。
这一抽象还便于与各种向量数据库和库集成。
它还允许实现特定于厂商的优化，例如无法映射到标准浮点（[IEEE 754](https://en.wikipedia.org/wiki/IEEE_754) 中的 `float` 和 `double`）表示形式的二值向量或量化向量。
领域对象可以拥有一个向量属性，用于相似度搜索。
请看下面的示例：

```java
class Comment {

  @Id String id;
  String country;
  String comment;

  @Column(name = "the_embedding")
  @JdbcTypeCode(SqlTypes.VECTOR)
  @Array(length = 5)
  Vector embedding;

  // getters, setters, …
}
```

::: info 注意
将向量与领域对象关联后，向量会作为实体生命周期的一部分被加载和存储，这可能会给检索和持久化操作带来额外开销。
:::

### 搜索结果 {#vector-search.model.search-result}

`SearchResult<T>` 类型封装了向量相似度查询的结果。
它既包含匹配到的领域对象，也包含一个相关性评分，用于表示其与查询向量的匹配程度。
这一抽象提供了处理结果排序的结构化方式，使开发者能够方便地同时处理数据及其上下文相关性。

**在仓库搜索方法中使用 `SearchResults<T>`**

```java
interface CommentRepository extends Repository<Comment, String> {

  SearchResults<Comment> searchByCountryAndEmbeddingNear(String country, Vector vector, Score distance,
    Limit limit);

  @Query("""
      SELECT c, cosine_distance(c.embedding, :embedding) as distance FROM Comment c
      WHERE c.country = ?1
        AND cosine_distance(c.embedding, :embedding) <= :distance
      ORDER BY distance asc""")
  SearchResults<Comment> searchAnnotatedByCountryAndEmbeddingWithin(String country, Vector embedding,
      Score distance);
}

SearchResults<Comment> results = repository.searchByCountryAndEmbeddingNear("en", Vector.of(…), Score.of(0.9), Limit.of(10));
```

在此示例中，`searchByCountryAndEmbeddingNear` 方法返回一个 `SearchResults<Comment>` 对象，其中包含一组 `SearchResult<Comment>` 实例。
每个结果都包含匹配到的 `Comment` 实体及其相关性评分。

相关性评分是一个数值，表示匹配到的向量与查询向量的接近程度。
根据评分表示的是距离还是相似度，较高的评分既可能意味着更接近的匹配，也可能意味着更远的匹配。

用于计算该评分的评分函数可能因底层数据库、索引或输入参数而异。

### 评分、相似度与评分函数 {#vector-search.model.scoring}

`Score` 类型保存一个表示搜索结果相关性的数值。
它可以用来根据结果与查询向量的相似度对结果进行排序。
`Score` 类型通常是一个浮点数，其含义（越高越好还是越低越好）取决于所使用的具体相似度函数。
评分是向量搜索的副产品，并不是成功执行搜索操作所必需的。
评分值不属于领域模型，因此最好作为带外（out-of-band）数据来表示。

一般来说，评分由 `ScoringFunction` 计算得出。
实际用于计算该评分的评分函数可能取决于底层数据库，并可以从搜索索引或输入参数中获取。

Spring Data 为常用函数声明了常量，例如：

- **欧几里得距离（Euclidean Distance）**：计算 n 维空间中的直线距离，即各维差值平方和的平方根。
- **余弦相似度（Cosine Similarity）**：先计算点积，再除以两个向量长度的乘积进行归一化，以此衡量两个向量之间的夹角。
- **点积（Dot Product）**：计算逐元素乘积之和。

相似度函数的选择会同时影响搜索的性能和语义，并且通常由所使用的底层数据库或索引决定。
Spring Data 会适配数据库原生的评分函数能力，以及评分能否用于限制结果。

对于 PGvector 和 Oracle，Hibernate 会将距离函数调用转换为数据库原生函数。
其结果通常是一个距离值。
使用 `Similarity` 而不是 `Score` 时，Spring Data 会将距离评分归一化为 0 到 1 之间的相似度评分。评分越高，两个向量越相似。

**在仓库搜索方法中使用 `Score` 和 `Similarity`**

```java
interface CommentRepository extends Repository<Comment, String> {

  SearchResults<Comment> searchByEmbeddingNear(Vector vector, ScoringFunction function);

  SearchResults<Comment> searchByEmbeddingNear(Vector vector, Score score);

  SearchResults<Comment> searchByEmbeddingNear(Vector vector, Similarity similarity);

  SearchResults<Comment> searchByEmbeddingNear(Vector vector, Range<Similarity> range);
}

repository.searchByEmbeddingNear(Vector.of(…), ScoringFunction.cosine());                               (1)

repository.searchByEmbeddingNear(Vector.of(…), Score.of(0.9, ScoringFunction.cosine()));                (2)

repository.searchByEmbeddingNear(Vector.of(…), Similarity.of(0.9, ScoringFunction.cosine()));           (3)

repository.searchByEmbeddingNear(Vector.of(…), Similarity.between(0.5, 1, ScoringFunction.euclidean()));(4)
```

1. 执行搜索，应用余弦评分，返回与给定 `Vector` 相似的结果。
2. 执行搜索，使用余弦距离，返回评分为 `0.9` 或更小的结果。
3. 执行搜索并将评分归一化为相似度值。
   使用余弦评分，返回相似度为 `0.9` 或更大的结果。
4. 执行搜索并将评分归一化为相似度值。
   使用欧几里得评分，返回相似度介于 `0.5` 和 `1.0` 之间的结果。

::: info 注意
JPA 要求在创建 `Score` 或 `Similarity` 实例时提供 `ScoringFunction`，以选择评分函数。
:::

## 向量搜索方法 {#vector-search.methods}

向量搜索方法在仓库中定义，所用约定与标准的 Spring Data 查询方法相同。
这些方法返回 `SearchResults<T>`，并需要一个 `Vector` 参数来定义查询向量。
具体实现取决于底层数据存储的内部机制及其在向量搜索方面的能力。

::: info 注意
如果你刚接触 Spring Data 仓库，请务必先熟悉[仓库定义和查询方法的基础知识](/spring/spring-data-jpa/repositories/core-concepts)。
:::

一般来说，可以通过两种方式声明搜索方法：

- 查询派生
- 声明基于字符串的查询

向量搜索方法必须声明一个 `Vector` 参数来定义查询向量。

### 派生搜索方法 {#vector-search.method.derivation}

派生搜索方法使用方法名来派生查询。
声明搜索方法时，向量搜索支持以下关键字来执行向量搜索：

**查询谓词关键字**

| 逻辑关键字 | 关键字表达式 |
| --- | --- |
| `NEAR` | `Near`, `IsNear` |
| `WITHIN` | `Within`, `IsWithin` |

**在仓库搜索方法中使用 `Near` 和 `Within` 关键字**

```java
interface CommentRepository extends Repository<Comment, String> {

  SearchResults<Comment> searchByEmbeddingNear(Vector vector, Score score);

  SearchResults<Comment> searchByEmbeddingWithin(Vector vector, Range<Similarity> range);

  SearchResults<Comment> searchByCountryAndEmbeddingWithin(String country, Vector vector, Range<Similarity> range);
}
```

派生搜索方法可以在领域模型属性和向量参数上声明谓词。

派生搜索方法通常更易于阅读和维护，因为它们依靠方法名来表达查询意图。
不过，派生搜索方法要求你声明 `Score`、`Range<Score>` 或 `ScoringFunction` 作为 `Near`/`Within` 关键字的第二个参数，以便按评分限制搜索结果。

### 注解式搜索方法 {#vector-search.method.string}

注解式方法可以完全控制查询语义和参数。
与派生方法不同，它们不依赖方法名约定。

注解式搜索方法必须定义完整的 JPQL 查询来执行向量搜索。

**使用 `@Query` 搜索方法**

```java
interface CommentRepository extends Repository<Comment, String> {

  @Query("""
      SELECT c, cosine_distance(c.embedding, :embedding) as distance FROM Comment c
      WHERE c.country = ?1
        AND cosine_distance(c.embedding, :embedding) <= :distance
      ORDER BY distance asc""")
  SearchResults<Comment> searchAnnotatedByCountryAndEmbeddingWithin(String country, Vector embedding,
      Score distance);

  @Query("""
      SELECT c FROM Comment c
      WHERE c.country = ?1
        AND cosine_distance(c.embedding, :embedding) <= :distance
      ORDER BY cosine_distance(c.embedding, :embedding) asc""")
  List<Comment> findAnnotatedByCountryAndEmbeddingWithin(String country, Vector embedding, Score distance);
}
```

向量搜索方法不要求在其投影中包含评分或距离。
使用返回 `SearchResults` 的注解式搜索方法时，执行机制会假定：如果存在第二个投影列，则该列保存的是评分值。

由于对实际查询拥有更多控制权，Spring Data 对查询及其参数所能做的假设也就更少。
例如，`Similarity` 归一化会使用查询中的原生评分函数，将给定的相似度归一化为评分谓词值，反之亦然。
如果注解式查询没有定义评分等内容，则返回的 `SearchResult<T>` 中的评分值将为零。

### 排序 {#vector-search.method.sorting}

默认情况下，搜索结果按评分排序。
可以使用 `Sort` 参数覆盖排序方式：

**在仓库搜索方法中使用 `Sort`**

```java
interface CommentRepository extends Repository<Comment, String> {

  SearchResults<Comment> searchByEmbeddingNearOrderByCountry(Vector vector, Score score);

  SearchResults<Comment> searchByEmbeddingWithin(Vector vector, Score score, Sort sort);
}
```

请注意，自定义排序不允许将评分作为排序条件。
只能引用领域属性。
