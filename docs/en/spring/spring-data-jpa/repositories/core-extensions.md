# Spring Data 扩展 {#core.extensions}

本节介绍一组 Spring Data 扩展，它们使 Spring Data 能够在各种上下文中使用。
目前，大部分集成都是面向 Spring MVC 的。

## Querydsl 扩展 {#core.extensions.querydsl}

[Querydsl](http://www.querydsl.com/) 是一个框架，它通过流式 API 来构建静态类型的类 SQL 查询。

::: info 注意
Querydsl 的维护工作已经放缓，以至于社区已在 OpenFeign 下 fork 了该项目，地址为 <https://github.com/OpenFeign/querydsl>（groupId 为 `io.github.openfeign.querydsl`）。
Spring Data 会尽力支持该 fork。
:::

一些 Spring Data 模块通过 `QuerydslPredicateExecutor` 提供了与 Querydsl 的集成，如下例所示：

**QuerydslPredicateExecutor 接口**

```java
public interface QuerydslPredicateExecutor<T> {

  Optional<T> findById(Predicate predicate);  (1)

  Iterable<T> findAll(Predicate predicate);   (2)

  long count(Predicate predicate);            (3)

  boolean exists(Predicate predicate);        (4)

  // … more functionality omitted.
}
```

1. 查找并返回与 `Predicate` 匹配的单个实体。
2. 查找并返回与 `Predicate` 匹配的所有实体。
3. 返回与 `Predicate` 匹配的实体数量。
4. 返回是否存在与 `Predicate` 匹配的实体。

要使用 Querydsl 支持，请在你的仓库接口上继承 `QuerydslPredicateExecutor`，如下例所示：

**仓库上的 Querydsl 集成**

```java
interface UserRepository extends CrudRepository<User, Long>, QuerydslPredicateExecutor<User> {
}
```

前面的示例让你可以使用 Querydsl 的 `Predicate` 实例编写类型安全的查询，如下例所示：

```java
Predicate predicate = user.firstname.equalsIgnoreCase("dave")
	.and(user.lastname.startsWithIgnoreCase("mathews"));

userRepository.findAll(predicate);
```

### 设置注解处理 {#jpa.repositories.queries.type-safe.apt}

要在 Spring Data JPA 中使用 Querydsl，你需要在构建系统中设置用于生成 `Q` 类的注解处理。
虽然你可以手动编写 `Q` 类，但建议使用 Querydsl 注解处理器来为你生成它们，以使 `Q` 类与你的领域模型保持同步。

大多数 Spring Data 用户并不使用 Querydsl，因此对于不会从 Querydsl 中受益的项目，强制要求额外的依赖是没有意义的。
因此，你需要在构建系统中激活注解处理。

以下示例展示了如何通过在 Maven 和 Gradle 中添加依赖并修改编译器配置来设置注解处理：

**Maven**

```xml
<dependencies>
    <dependency>
        <groupId>com.querydsl</groupId>
        <artifactId>querydsl-jpa</artifactId>
        <version>${querydslVersion}</version>
        <classifier>jakarta</classifier>
    </dependency>
</dependencies>

<build>
    <plugins>
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-compiler-plugin</artifactId>
            <configuration>
                <annotationProcessorPaths>
                    <!-- Explicit opt-in required via annotationProcessors or
                        annotationProcessorPaths on Java 22+, see https://bugs.openjdk.org/browse/JDK-8306819 -->
                    <annotationProcessorPath>
                        <groupId>com.querydsl</groupId>
                        <artifactId>querydsl-apt</artifactId>
                        <version>${querydslVersion}</version>
                        <classifier>jakarta</classifier>
                    </annotationProcessorPath>
                    <annotationProcessorPath>
                        <groupId>jakarta.persistence</groupId>
                        <artifactId>jakarta.persistence-api</artifactId>
                    </annotationProcessorPath>
                </annotationProcessorPaths>

                <!-- Recommended: Some IDE's might require this configuration to include generated sources for IDE usage -->
                <generatedTestSourcesDirectory>target/generated-test-sources</generatedTestSourcesDirectory>
                <generatedSourcesDirectory>target/generated-sources</generatedSourcesDirectory>
            </configuration>
        </plugin>
    </plugins>
</build>
```

**Gradle**

```groovy
dependencies {

    implementation 'com.querydsl:querydsl-jpa:${querydslVersion}:jakarta'
    annotationProcessor 'com.querydsl:querydsl-apt:${querydslVersion}:jakarta'
    annotationProcessor 'jakarta.persistence:jakarta.persistence-api'

    testAnnotationProcessor 'com.querydsl:querydsl-apt:${querydslVersion}:jakarta'
    testAnnotationProcessor 'jakarta.persistence:jakarta.persistence-api'
}
```

**Maven（OpenFeign）**

```xml
<dependencies>
    <dependency>
        <groupId>io.github.openfeign.querydsl</groupId>
        <artifactId>querydsl-jpa</artifactId>
        <version>${querydslVersion}</version>
    </dependency>
</dependencies>

<build>
    <plugins>
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-compiler-plugin</artifactId>
            <configuration>
                <annotationProcessorPaths>
                    <!-- Explicit opt-in required via annotationProcessors or
                            annotationProcessorPaths on Java 22+, see https://bugs.openjdk.org/browse/JDK-8306819 -->
                    <annotationProcessorPath>
                        <groupId>io.github.openfeign.querydsl</groupId>
                        <artifactId>querydsl-apt</artifactId>
                        <version>${querydslVersion}</version>
                        <classifier>jpa</classifier>
                    </annotationProcessorPath>
                    <annotationProcessorPath>
                        <groupId>jakarta.persistence</groupId>
                        <artifactId>jakarta.persistence-api</artifactId>
                    </annotationProcessorPath>
                </annotationProcessorPaths>
                <!-- Recommended: Some IDE's might require this configuration to include generated sources for IDE usage -->
                <generatedTestSourcesDirectory>target/generated-test-sources</generatedTestSourcesDirectory>
                <generatedSourcesDirectory>target/generated-sources</generatedSourcesDirectory>
            </configuration>
        </plugin>
    </plugins>
</build>
```

**Gradle（OpenFeign）**

```groovy
dependencies {

    implementation "io.github.openfeign.querydsl:querydsl-jpa:${querydslVersion}"
    annotationProcessor "io.github.openfeign.querydsl:querydsl-apt:${querydslVersion}:jpa"
    annotationProcessor 'jakarta.persistence:jakarta.persistence-api'

    testAnnotationProcessor "io.github.openfeign.querydsl:querydsl-apt:${querydslVersion}:jpa"
    testAnnotationProcessor 'jakarta.persistence:jakarta.persistence-api'
}
```

请注意，上面的设置展示的是最简单的用法，省略了你的项目可能需要的其他选项或依赖。

## Web 支持 {#core.web}

支持仓库编程模型的 Spring Data 模块附带了多种 Web 支持。
与 Web 相关的组件要求类路径上存在 Spring MVC 的 JAR。
其中一些甚至提供了与 [Spring HATEOAS](https://github.com/spring-projects/spring-hateoas) 的集成。
通常，可以在 JavaConfig 配置类中使用 `@EnableSpringDataWebSupport` 注解来启用集成支持，如下例所示：

::: code-group
```java [Java]
@Configuration
@EnableWebMvc
@EnableSpringDataWebSupport
class WebConfiguration {}
```

```xml [XML]
<bean class="org.springframework.data.web.config.SpringDataWebConfiguration" />

<!-- If you use Spring HATEOAS, register this one *instead* of the former -->
<bean class="org.springframework.data.web.config.HateoasAwareSpringDataWebConfiguration" />
```
:::

`@EnableSpringDataWebSupport` 注解会注册一些组件。
我们将在本节后面讨论它们。
它还会检测类路径上是否存在 Spring HATEOAS，如果存在，也会为其注册集成组件。

### 基本 Web 支持 {#core.web.basic}

[上一节](/spring/spring-data-jpa/repositories/core-extensions#core.web)中展示的配置会注册一些基本组件：

- [使用 `DomainClassConverter` 类](/spring/spring-data-jpa/repositories/core-extensions#core.web.basic.domain-class-converter)，让 Spring MVC 能够从请求参数或路径变量中解析由仓库管理的领域类实例。
- [`HandlerMethodArgumentResolver`](/spring/spring-data-jpa/repositories/core-extensions#core.web.basic.paging-and-sorting) 实现，让 Spring MVC 能够从请求参数中解析 `Pageable` 和 `Sort` 实例。
- [Jackson 模块](/spring/spring-data-jpa/repositories/core-extensions#core.web.basic.jackson-mappers)，根据所使用的 Spring Data 模块，用于序列化/反序列化 `Point` 和 `Distance` 等类型，或特定于存储的类型。

#### 使用 `DomainClassConverter` 类 {#core.web.basic.domain-class-converter}

`DomainClassConverter` 类让你可以直接在 Spring MVC 控制器方法签名中使用领域类型，这样就无需通过仓库手动查找实例，如下例所示：

**在方法签名中使用领域类型的 Spring MVC 控制器**

```java
@Controller
@RequestMapping("/users")
class UserController {

  @RequestMapping("/{id}")
  String showUserForm(@PathVariable("id") User user, Model model) {

    model.addAttribute("user", user);
    return "userForm";
  }
}
```

该方法直接接收一个 `User` 实例，无需进一步查找。
解析该实例的方式是：让 Spring MVC 先将路径变量转换为领域类的 `id` 类型，最终通过调用为该领域类型注册的仓库实例上的 `findById(…)` 来访问该实例。

::: info 注意
目前，仓库必须实现 `CrudRepository` 才有资格被发现并用于转换。
:::

#### 用于 Pageable 和 Sort 的 HandlerMethodArgumentResolver {#core.web.basic.paging-and-sorting}

[上一节](/spring/spring-data-jpa/repositories/core-extensions#core.web.basic.domain-class-converter)中展示的配置片段还会注册一个 `PageableHandlerMethodArgumentResolver` 以及一个 `SortHandlerMethodArgumentResolver` 实例。
该注册使 `Pageable` 和 `Sort` 成为有效的控制器方法参数，如下例所示：

**使用 Pageable 作为控制器方法参数**

```java
@Controller
@RequestMapping("/users")
class UserController {

  private final UserRepository repository;

  UserController(UserRepository repository) {
    this.repository = repository;
  }

  @RequestMapping
  String showUsers(Model model, Pageable pageable) {

    model.addAttribute("users", repository.findAll(pageable));
    return "users";
  }
}
```

上述方法签名会使 Spring MVC 尝试使用以下默认配置从请求参数中派生出一个 `Pageable` 实例：

**为 `Pageable` 实例解析的请求参数**

|   |   |
| --- | --- |
| `page` | 要获取的页码。从 0 开始计数，默认为 0。 |
| `size` | 要获取的页面大小。默认为 20。 |
| `sort` | 需要排序的属性，格式为 `property,property(,ASC\|DESC)(,IgnoreCase)`。默认排序方向为区分大小写的升序。如果你想切换排序方向或大小写敏感性，请使用多个 `sort` 参数——例如 `?sort=firstname&sort=lastname,asc&sort=city,ignorecase`。 |

::: warning 重要
从请求参数解析出的 `Sort.Order` 实例只是普通的传输对象，原样携带属性名，不会针对领域模型进行任何校验。应用程序有责任校验这些值，以防止意外的排序。
:::

要自定义此行为，请分别注册一个实现了 `PageableHandlerMethodArgumentResolverCustomizer` 接口或 `SortHandlerMethodArgumentResolverCustomizer` 接口的 Bean。
它的 `customize()` 方法会被调用，让你可以更改设置，如下例所示：

```java
@Bean SortHandlerMethodArgumentResolverCustomizer sortCustomizer() {
    return s -> s.setPropertyDelimiter("<-->");
}
```

如果设置现有 `MethodArgumentResolver` 的属性不足以满足你的需求，可以继承 `SpringDataWebConfiguration` 或启用了 HATEOAS 的等效类，重写 `pageableResolver()` 或 `sortResolver()` 方法，并导入你自定义的配置文件，而不是使用 `@Enable` 注解。

如果你需要从请求中解析多个 `Pageable` 或 `Sort` 实例（例如用于多个表格），可以使用 Spring 的 `@Qualifier` 注解来区分它们。
此时请求参数必须以 `${qualifier}_` 作为前缀。
以下示例展示了相应的方法签名：

```java
String showUsers(Model model,
      @Qualifier("thing1") Pageable first,
      @Qualifier("thing2") Pageable second) { … }
```

你需要填充 `thing1_page`、`thing2_page` 等参数。

传入方法的默认 `Pageable` 等同于 `PageRequest.of(0, 20)`，但你可以在 `Pageable` 参数上使用 `@PageableDefault` 注解对其进行自定义。

### 为 `Page` 创建 JSON 表示 {#core.web.page}

Spring MVC 控制器最终尝试向客户端渲染 Spring Data 分页的表示形式是很常见的。
虽然可以直接从处理器方法返回 `Page` 实例，让 Jackson 原样渲染它们，但我们强烈建议不要这样做，因为其底层实现类 `PageImpl` 是一个领域类型。
这意味着我们可能出于无关的原因想要或必须更改其 API，而这些更改可能会以破坏性的方式改变最终的 JSON 表示。

从 Spring Data 3.1 开始，我们通过输出一条描述该问题的警告日志来提示这一问题。
我们仍然最终推荐利用[与 Spring HATEOAS 的集成](/spring/spring-data-jpa/repositories/core-extensions#core.web.pageables)，以一种完全稳定且支持超媒体的方式渲染分页，使客户端能够轻松地在分页间导航。
但从 3.3 版本开始，Spring Data 提供了一种使用方便、且无需引入 Spring HATEOAS 的分页渲染机制。

#### 使用 Spring Data 的 `PagedModel` {#core.web.page.paged-model}

该支持的核心是 Spring HATEOAS `PagedModel` 的一个简化版本（Spring Data 版本位于 `org.springframework.data.web` 包中）。
它可以用来包装 `Page` 实例，生成一个简化的表示形式，该表示形式沿用了 Spring HATEOAS 所确立的结构，但省略了导航链接。

```java
import org.springframework.data.web.PagedModel;

@Controller
class MyController {

  private final MyRepository repository;

  // Constructor omitted

  @GetMapping("/page")
  PagedModel<?> page(Pageable pageable) {
    return new PagedModel<>(repository.findAll(pageable)); (1)
  }
}
```

1. 将 `Page` 实例包装为 `PagedModel`。

这将生成如下所示的 JSON 结构：

```javascript
{
  "content" : [
     … // Page content rendered here
  ],
  "page" : {
    "size" : 20,
    "totalElements" : 30,
    "totalPages" : 2,
    "number" : 0
  }
}
```

注意该文档包含一个 `page` 字段，用于公开基本的分页元数据。

#### 全局启用简化的 `Page` 渲染 {#core.web.page.config}

如果你不想修改所有现有的控制器来添加映射步骤以返回 `PagedModel` 而不是 `Page`，可以通过如下调整 `@EnableSpringDataWebSupport` 来启用将 `PageImpl` 实例自动转换为 `PagedModel` 的功能：

```java
@EnableSpringDataWebSupport(pageSerializationMode = VIA_DTO)
class MyConfiguration { }
```

这样你的控制器仍然可以返回 `Page` 实例，它们会被自动渲染为简化的表示形式：

```java
@Controller
class MyController {

  private final MyRepository repository;

  // Constructor omitted

  @GetMapping("/page")
  Page<?> page(Pageable pageable) {
    return repository.findAll(pageable);
  }
}
```

#### `Page` 和 `Slice` 的超媒体支持 {#core.web.pageables}

Spring HATEOAS 附带了一个表示模型类（`PagedModel`/`SlicedModel`），它可以用必要的 `Page`/`Slice` 元数据以及链接来丰富 `Page` 或 `Slice` 实例的内容，让客户端可以轻松地在分页间导航。
`Page` 到 `PagedModel` 的转换由 Spring HATEOAS `RepresentationModelAssembler` 接口的一个实现完成，即 `PagedResourcesAssembler`。
类似地，`Slice` 实例可以使用 `SlicedResourcesAssembler` 转换为 `SlicedModel`。
以下示例展示了如何将 `PagedResourcesAssembler` 用作控制器方法参数，`SlicedResourcesAssembler` 的用法与之完全相同：

**使用 PagedResourcesAssembler 作为控制器方法参数**

```java
@Controller
class PersonController {

  private final PersonRepository repository;

  // Constructor omitted

  @GetMapping("/people")
  HttpEntity<PagedModel<Person>> people(Pageable pageable,
    PagedResourcesAssembler assembler) {

    Page<Person> people = repository.findAll(pageable);
    return ResponseEntity.ok(assembler.toModel(people));
  }
}
```

如上例所示启用该配置后，`PagedResourcesAssembler` 就可以用作控制器方法参数。
在其上调用 `toModel(…)` 会产生以下效果：

- `Page` 的内容成为 `PagedModel` 实例的内容。
- `PagedModel` 对象会附加一个 `PageMetadata` 实例，并使用来自 `Page` 和底层 `Pageable` 的信息填充它。
- 根据分页的状态，`PagedModel` 可能会附加 `prev` 和 `next` 链接。
  这些链接指向该方法所映射的 URI。
  添加到方法中的分页参数与 `PageableHandlerMethodArgumentResolver` 的设置相匹配，以确保这些链接稍后可以被解析。

假设数据库中有 30 个 `Person` 实例。
现在你可以发起一个请求（`GET http://localhost:8080/people`），并看到类似如下的输出：

```javascript
{ "links" : [
    { "rel" : "next", "href" : "http://localhost:8080/persons?page=1&size=20" }
  ],
  "content" : [
     … // 20 Person instances rendered here
  ],
  "page" : {
    "size" : 20,
    "totalElements" : 30,
    "totalPages" : 2,
    "number" : 0
  }
}
```

::: warning 警告
此处展示的 JSON 封装格式并不遵循任何正式规定的结构，也不保证稳定，我们可能随时更改它。
强烈建议启用以 Spring HATEOAS 所支持的、支持超媒体的官方媒体类型进行渲染，例如 [HAL](https://docs.spring.io/spring-hateoas/docs/current/reference/html/#mediatypes.hal)。
这些可以通过其 `@EnableHypermediaSupport` 注解激活。
更多信息请参阅 [Spring HATEOAS 参考文档](https://docs.spring.io/spring-hateoas/docs/current/reference/html/#configuration.at-enable)。
:::

装配器生成了正确的 URI，并且还采用了默认配置，以便将参数解析为下一个请求的 `Pageable`。
这意味着，如果你更改了该配置，链接会自动遵循这一更改。
默认情况下，装配器指向调用它的控制器方法，但你可以通过传入一个自定义的 `Link` 作为构建分页链接的基础来对其进行自定义，这需要使用 `PagedResourcesAssembler.toModel(…)` 方法的重载版本。

### Spring Data Jackson 模块 {#core.web.basic.jackson-mappers}

核心模块以及部分特定于存储的模块附带了一组 Jackson 模块，用于 Spring Data 领域中使用的类型，例如 `org.springframework.data.geo.Distance` 和 `org.springframework.data.geo.Point`。<br>
一旦启用了 [Web 支持](/spring/spring-data-jpa/repositories/core-extensions#core.web)，并且类路径上存在 `tools.jackson.databind.ObjectMapper`（Jackson 3），就会导入这些模块。

::: info 注意
`tools.jackson.databind` 是 Jackson 3 的包前缀。
Jackson 2 使用的是 `com.fasterxml.jackson.databind`。
对 Jackson 2 的支持已被弃用，并将在未来的版本中移除；升级说明请参阅 [Jackson 3 迁移指南](https://github.com/FasterXML/jackson/wiki/Jackson-Release-3.0)。
:::

在初始化期间，`SpringDataJackson3Modules`（例如 `SpringDataJackson3Configuration`）会被基础设施获取，从而使所声明的 `tools.jackson.databind.JacksonModule` 可供 Jackson 的 `ObjectMapper` 使用。

以下领域类型的数据绑定 mixin 由通用基础设施注册。

```
org.springframework.data.geo.Distance
org.springframework.data.geo.Point
org.springframework.data.geo.Box
org.springframework.data.geo.Circle
org.springframework.data.geo.Polygon
```

::: info 注意
各个模块可能会提供额外的 `SpringDataJackson3Modules`。<br>
更多详细信息请参阅特定于存储的章节。
:::

### Web 数据绑定支持 {#core.web.binding}

你可以使用 Spring Data 投影（在[投影](/spring/spring-data-jpa/repositories/projections)中介绍）来绑定传入的请求负载，可以使用 [JSONPath](https://goessner.net/articles/JsonPath/) 表达式（需要 [Jayway JsonPath](https://github.com/json-path/JsonPath)）或 [XPath](https://www.w3.org/TR/xpath-31/) 表达式（需要 [XmlBeam](https://xmlbeam.org/)），如下例所示：

**使用 JSONPath 或 XPath 表达式绑定 HTTP 负载**

```java
@ProjectedPayload
public interface UserPayload {

  @XBRead("//firstname")
  @JsonPath("$..firstname")
  String getFirstname();

  @XBRead("/lastname")
  @JsonPath({ "$.lastname", "$.user.lastname" })
  String getLastname();
}
```

你可以将上例中展示的类型用作 Spring MVC 处理器方法参数，或者在 `RestTemplate` 的某个方法上通过 `ParameterizedTypeReference` 使用它。
上述方法声明会尝试在给定文档中的任意位置查找 `firstname`。
`lastname` 的 XML 查找是在传入文档的顶层进行的。
其 JSON 变体会首先尝试查找顶层的 `lastname`，但如果前者没有返回值，还会尝试查找嵌套在 `user` 子文档中的 `lastname`。
这样一来，源文档结构的变化可以很容易地得到缓解，而无需客户端调用所公开的方法（这通常是基于类的负载绑定的一个缺点）。

如[投影](/spring/spring-data-jpa/repositories/projections)中所述，支持嵌套投影。
如果方法返回一个复杂的非接口类型，则使用 Jackson 的 `ObjectMapper` 来映射最终的值。

对于 Spring MVC，只要 `@EnableSpringDataWebSupport` 处于激活状态，并且类路径上存在所需的依赖，必要的转换器就会被自动注册。
如需与 `RestTemplate` 一起使用，请手动注册 `ProjectingJacksonHttpMessageConverter`（JSON）或 `XmlBeamHttpMessageConverter`。

更多信息请参阅官方 [Spring Data Examples 仓库](https://github.com/spring-projects/spring-data-examples)中的 [Web 投影示例](https://github.com/spring-projects/spring-data-examples/tree/main/web/projection)。

::: info 注意
默认情况下，类集合属性的绑定上限为 1024 个条目。你可以通过 `spring.properties` 文件或系统属性设置 `spring.data.web.projection.collection-limit` 属性来覆盖此限制。
:::

### Querydsl Web 支持 {#core.web.type-safe}

对于集成了 [Querydsl](http://www.querydsl.com/) 的存储，你可以从 `Request` 查询字符串中包含的属性派生查询。

考虑以下查询字符串：

```text
?firstname=Dave&lastname=Matthews
```

对于前面示例中的 `User` 对象，你可以使用 `QuerydslPredicateArgumentResolver` 将查询字符串解析为以下值：

```text
QUser.user.firstname.eq("Dave").and(QUser.user.lastname.eq("Matthews"))
```

::: info 注意
当在类路径上发现 Querydsl 时，该功能会与 `@EnableSpringDataWebSupport` 一起自动启用。
:::

在方法签名中添加 `@QuerydslPredicate` 会提供一个现成可用的 `Predicate`，你可以使用 `QuerydslPredicateExecutor` 来执行它。

::: tip 提示
类型信息通常从方法的返回类型中解析。
由于该信息不一定与领域类型相匹配，因此使用 `QuerydslPredicate` 的 `root` 属性可能是个好主意。
:::

以下示例展示了如何在方法签名中使用 `@QuerydslPredicate`：

```java
@Controller
class UserController {

  @Autowired UserRepository repository;

  @RequestMapping(value = "/", method = RequestMethod.GET)
  String index(Model model, @QuerydslPredicate(root = User.class) Predicate predicate,    (1)
          Pageable pageable, @RequestParam MultiValueMap<String, String> parameters) {

    model.addAttribute("users", repository.findAll(predicate, pageable));

    return "index";
  }
}
```

1. 将查询字符串参数解析为与 `User` 匹配的 `Predicate`。

默认绑定如下：

- 简单属性上的 `Object` 绑定为 `eq`。
- 类集合属性上的 `Object` 绑定为 `contains`。
- 简单属性上的 `Collection` 绑定为 `in`。

你可以通过 `@QuerydslPredicate` 的 `bindings` 属性自定义这些绑定，或者利用 Java 8 的 `default methods` 并向仓库接口添加 `QuerydslBinderCustomizer` 方法，如下所示：

```java
interface UserRepository extends CrudRepository<User, String>,
                                 QuerydslPredicateExecutor<User>,                (1)
                                 QuerydslBinderCustomizer<QUser> {               (2)

  @Override
  default void customize(QuerydslBindings bindings, QUser user) {

    bindings.bind(user.username).first((path, value) -> path.contains(value))    (3)
    bindings.bind(String.class)
      .first((StringPath path, String value) -> path.containsIgnoreCase(value)); (4)
    bindings.excluding(user.password);                                           (5)
  }
}
```

1. `QuerydslPredicateExecutor` 提供了针对 `Predicate` 的特定查找方法。
2. 定义在仓库接口上的 `QuerydslBinderCustomizer` 会被自动获取，并作为 `@QuerydslPredicate(bindings=...)` 的快捷方式。
3. 将 `username` 属性的绑定定义为简单的 `contains` 绑定。
4. 将 `String` 属性的默认绑定定义为不区分大小写的 `contains` 匹配。
5. 将 `password` 属性排除在 `Predicate` 解析之外。

::: tip 提示
你可以注册一个持有默认 Querydsl 绑定的 `QuerydslBinderCustomizerDefaults` Bean，它会在应用来自仓库或 `@QuerydslPredicate` 的特定绑定之前生效。
:::

## 仓库填充器 {#core.repository-populators}

如果你使用 Spring JDBC 模块，可能已经熟悉了使用 SQL 脚本填充 `DataSource` 的支持。
在仓库层面也有类似的抽象，不过它不使用 SQL 作为数据定义语言，因为它必须与存储无关。
因此，填充器支持使用 XML（通过 Spring 的 OXM 抽象）和 JSON（通过 Jackson）来定义用于填充仓库的数据。

假设你有一个名为 `data.json` 的文件，内容如下：

**以 JSON 定义的数据**

```javascript
[ { "_class" : "com.acme.Person",
 "firstname" : "Dave",
  "lastname" : "Matthews" },
  { "_class" : "com.acme.Person",
 "firstname" : "Carter",
  "lastname" : "Beauford" } ]
```

你可以使用 Spring Data Commons 中提供的仓库命名空间的填充器元素来填充你的仓库。
要将上述数据填充到你的 `PersonRepository` 中，请声明一个类似如下的填充器：

**声明 Jackson 仓库填充器**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<beans xmlns="http://www.springframework.org/schema/beans"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xmlns:repository="http://www.springframework.org/schema/data/repository"
  xsi:schemaLocation="http://www.springframework.org/schema/beans
    https://www.springframework.org/schema/beans/spring-beans.xsd
    http://www.springframework.org/schema/data/repository
    https://www.springframework.org/schema/data/repository/spring-repository.xsd">

  <repository:jackson2-populator locations="classpath:data.json" />

</beans>
```

上述声明会使 `data.json` 文件被读取，并由 Jackson 的 `ObjectMapper` 进行反序列化。

JSON 对象被反序列化成的类型是通过检查 JSON 文档的 `_class` 属性来确定的。
基础设施最终会选择合适的仓库来处理被反序列化的对象。

如果要改用 XML 来定义用于填充仓库的数据，可以使用 `unmarshaller-populator` 元素。
你可以将其配置为使用 Spring OXM 中可用的某一种 XML 编组器选项。
详细信息请参阅 [Spring 参考文档](https://docs.spring.io/spring-framework/reference/7.0/data-access/oxm.html)。
以下示例展示了如何使用 JAXB 对仓库填充器进行反编组：

**声明反编组仓库填充器（使用 JAXB）**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<beans xmlns="http://www.springframework.org/schema/beans"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xmlns:repository="http://www.springframework.org/schema/data/repository"
  xmlns:oxm="http://www.springframework.org/schema/oxm"
  xsi:schemaLocation="http://www.springframework.org/schema/beans
    https://www.springframework.org/schema/beans/spring-beans.xsd
    http://www.springframework.org/schema/data/repository
    https://www.springframework.org/schema/data/repository/spring-repository.xsd
    http://www.springframework.org/schema/oxm
    https://www.springframework.org/schema/oxm/spring-oxm.xsd">

  <repository:unmarshaller-populator locations="classpath:data.json"
    unmarshaller-ref="unmarshaller" />

  <oxm:jaxb2-marshaller contextPath="com.acme" />

</beans>
```
