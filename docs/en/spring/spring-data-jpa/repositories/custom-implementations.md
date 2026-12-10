# 自定义仓库实现 {#repositories.custom-implementations}

Spring Data 提供了多种方式，只需少量编码即可创建查询方法。
但如果这些方式无法满足你的需求，你也可以为仓库方法提供自己的自定义实现。
本节介绍如何实现这一点。

## 自定义单个仓库 {#repositories.single-repository-behavior}

要为仓库添加自定义功能，必须先为该自定义功能定义一个片段（fragment）接口及其实现，如下所示：

**自定义仓库功能的接口**

```java
interface CustomizedUserRepository {
  void someCustomMethod(User user);
}
```

**自定义仓库功能的实现**

```java
class CustomizedUserRepositoryImpl implements CustomizedUserRepository {

  @Override
  public void someCustomMethod(User user) {
    // Your custom implementation
  }
}
```

::: info 注意
与片段接口相对应的类名中，最重要的部分是 `Impl` 后缀。
你可以通过设置 `@Enable<StoreModule>Repositories(repositoryImplementationPostfix = …)` 来自定义特定存储的后缀。
:::

::: warning 警告
过去，Spring Data 自定义仓库实现的发现遵循一种
[命名模式](https://docs.spring.io/spring-data/commons/docs/1.9.0.RELEASE/reference/html/#repositories.single-repository-behaviour)，
即根据仓库推导出自定义实现的类名，这实际上只允许存在一个自定义实现。

位于仓库接口同一包中、名称为 *仓库接口名* 加 *实现后缀* 的类型，
会被视为自定义实现，并作为自定义实现来处理。
遵循该命名的类可能会导致意外的行为。

我们认为这种单一自定义实现的命名方式已被弃用，建议不要再使用该模式。
请改为迁移到基于片段的编程模型。
:::

实现本身并不依赖 Spring Data，可以是一个普通的 Spring bean。
因此，你可以使用标准的依赖注入方式注入对其他 bean（例如 `JdbcTemplate`）的引用、参与切面等。

然后，你可以让仓库接口继承该片段接口，如下所示：

**修改你的仓库接口**

```java
interface UserRepository extends CrudRepository<User, Long>, CustomizedUserRepository {

  // Declare query methods here
}
```

让仓库接口继承片段接口，即可将 CRUD 功能与自定义功能组合起来，并提供给客户端使用。

Spring Data 仓库是通过片段来实现的，这些片段构成了仓库组合（repository composition）。
片段包括基础仓库、功能切面（例如 [Querydsl](/spring/spring-data-jpa/repositories/core-extensions#core.extensions.querydsl)），以及自定义接口及其实现。
每当你向仓库接口添加一个接口时，就相当于添加了一个片段来增强该组合。
基础仓库和仓库切面的实现由各个 Spring Data 模块提供。

以下示例展示了自定义接口及其实现：

**片段及其实现**

```java
interface HumanRepository {
  void someHumanMethod(User user);
}

class HumanRepositoryImpl implements HumanRepository {

  @Override
  public void someHumanMethod(User user) {
    // Your custom implementation
  }
}

interface ContactRepository {

  void someContactMethod(User user);

  User anotherContactMethod(User user);
}

class ContactRepositoryImpl implements ContactRepository {

  @Override
  public void someContactMethod(User user) {
    // Your custom implementation
  }

  @Override
  public User anotherContactMethod(User user) {
    // Your custom implementation
  }
}
```

以下示例展示了一个继承 `CrudRepository` 的自定义仓库接口：

**修改你的仓库接口**

```java
interface UserRepository extends CrudRepository<User, Long>, HumanRepository, ContactRepository {

  // Declare query methods here
}
```

仓库可以由多个自定义实现组合而成，这些实现按照声明顺序导入。
自定义实现的优先级高于基础实现和仓库切面。
这种顺序使你可以覆盖基础仓库和切面的方法，并在两个片段提供相同方法签名时消除歧义。
仓库片段并不局限于在单个仓库接口中使用。
多个仓库可以使用同一个片段接口，从而让你在不同仓库之间复用自定义逻辑。

以下示例展示了一个仓库片段及其实现：

**覆盖 `save(…)` 的片段**

```java
interface CustomizedSave<T> {
  <S extends T> S save(S entity);
}

class CustomizedSaveImpl<T> implements CustomizedSave<T> {

  @Override
  public <S extends T> S save(S entity) {
    // Your custom implementation
  }
}
```

以下示例展示了一个使用上述仓库片段的仓库：

**自定义的仓库接口**

```java
interface UserRepository extends CrudRepository<User, Long>, CustomizedSave<User> {
}

interface PersonRepository extends CrudRepository<Person, Long>, CustomizedSave<Person> {
}
```

### 配置 {#repositories.configuration}

仓库基础设施会扫描发现仓库所在包及其子包中的类，尝试自动检测自定义实现片段。
这些类需要遵循追加后缀的命名约定，后缀默认为 `Impl`。

以下示例展示了一个使用默认后缀的仓库，以及一个为后缀设置自定义值的仓库：

**配置示例**

::: code-group
```java [Java]
@EnableJpaRepositories(repositoryImplementationPostfix = "MyPostfix")
class Configuration { … }
```

```xml [XML]
<repositories base-package="com.acme.repository" />

<repositories base-package="com.acme.repository" repository-impl-postfix="MyPostfix" />
```
:::

上例中的第一个配置会尝试查找名为 `com.acme.repository.CustomizedUserRepositoryImpl` 的类作为自定义仓库实现。
第二个示例会尝试查找 `com.acme.repository.CustomizedUserRepositoryMyPostfix`。

#### 歧义的解决 {#repositories.single-repository-behaviour.ambiguity}

如果在不同的包中找到多个类名匹配的实现，Spring Data 会使用 bean 名称来确定使用哪一个。

对于前面展示的 `CustomizedUserRepository`，给定以下两个自定义实现时，会使用第一个实现。
它的 bean 名称是 `customizedUserRepositoryImpl`，与片段接口（`CustomizedUserRepository`）加上后缀 `Impl` 的名称相匹配。

**解决有歧义的实现**

```java
package com.acme.impl.one;

class CustomizedUserRepositoryImpl implements CustomizedUserRepository {

  // Your custom implementation
}
```

```java
package com.acme.impl.two;

@Component("specialCustomImpl")
class CustomizedUserRepositoryImpl implements CustomizedUserRepository {

  // Your custom implementation
}
```

如果你在 `UserRepository` 接口上标注 `@Component("specialCustom")`，那么该 bean 名称加上 `Impl` 就与 `com.acme.impl.two` 中为仓库实现定义的名称相匹配，于是会使用它而不是第一个实现。

#### 手动装配 {#repositories.manual-wiring}

如果你的自定义实现只使用基于注解的配置和自动装配，那么前面展示的方式就能很好地工作，因为它会像其他任何 Spring bean 一样被处理。
如果你的实现片段 bean 需要特殊的装配，你可以声明该 bean，并按照[上一节](/spring/spring-data-jpa/repositories/custom-implementations#repositories.single-repository-behaviour.ambiguity)中描述的约定为其命名。
这样，基础设施就会按名称引用这个手动定义的 bean 定义，而不是自行创建一个。
以下示例展示了如何手动装配自定义实现：

**手动装配自定义实现**

::: code-group
```java [Java]
class MyClass {
  MyClass(@Qualifier("userRepositoryImpl") UserRepository userRepository) {
    …
  }
}
```

```xml [XML]
<repositories base-package="com.acme.repository" />

<beans:bean id="userRepositoryImpl" class="…">
  <!-- further configuration -->
</beans:bean>
```
:::

#### 通过 spring.factories 注册片段 {#repositories.spring-factories}

正如在 [repositories.configuration](#repositories.configuration) 一节中提到的，基础设施只会在仓库的基础包（base-package）内自动检测片段。
因此，位于其他位置或希望由外部归档包提供的片段，如果它们不共享一个公共命名空间，就不会被发现。
在 `spring.factories` 中注册片段可以绕过这一限制，具体如下一节所述。

假设你希望为组织提供一些可在多个仓库中使用的自定义搜索功能，并借助文本搜索索引来实现。

首先，你只需要一个片段接口。
注意其中的泛型参数 `<T>`，它用于使片段与仓库的领域类型保持一致。

**片段接口**

```java
package com.acme.search;

public interface SearchExtension<T> {

    List<T> search(String text, Limit limit);
}
```

假设实际的全文搜索功能由一个 `SearchService` 提供，它作为 `Bean` 注册在上下文中，因此你可以在 `SearchExtension` 实现中使用它。
运行搜索所需的只是集合（或索引）名称，以及一个将搜索结果转换为实际领域对象的对象映射器，大致如下所示。

**片段实现**

```java
package com.acme.search;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Limit;
import org.springframework.data.repository.core.RepositoryMethodContext;

class DefaultSearchExtension<T> implements SearchExtension<T> {

    private final SearchService service;

    DefaultSearchExtension(SearchService service) {
        this.service = service;
    }

    @Override
    public List<T> search(String text, Limit limit) {
        return search(RepositoryMethodContext.getContext(), text, limit);
    }

    List<T> search(RepositoryMethodContext metadata, String text, Limit limit) {

        Class<T> domainType = metadata.getRepository().getDomainType();

        String indexName = domainType.getSimpleName().toLowerCase();
        List<String> jsonResult = service.search(indexName, text, 0, limit.max());

        return jsonResult.stream().map(…).collect(toList());
    }
}
```

在上面的示例中，`RepositoryMethodContext.getContext()` 用于获取实际方法调用的元数据。
`RepositoryMethodContext` 公开了与仓库相关的信息，例如领域类型。
在本例中，我们使用仓库的领域类型来确定要搜索的索引名称。

公开调用元数据的开销较大，因此默认是禁用的。
要访问 `RepositoryMethodContext.getContext()`，你需要通知负责创建实际仓库的仓库工厂公开方法元数据。

**标记接口**

为片段实现添加 `RepositoryMetadataAccess` 标记接口，会触发基础设施，为使用该片段的仓库启用元数据公开。

```java
package com.acme.search;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Limit;
import org.springframework.data.repository.core.support.RepositoryMetadataAccess;
import org.springframework.data.repository.core.RepositoryMethodContext;

class DefaultSearchExtension<T> implements SearchExtension<T>, RepositoryMetadataAccess {

    // ...
}
```

**Bean 后置处理器**

`exposeMetadata` 标志可以通过 `BeanPostProcessor` 直接在仓库工厂 bean 上设置。

```java
import org.springframework.beans.factory.config.BeanPostProcessor;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.repository.core.support.RepositoryFactoryBeanSupport;

@Configuration
class MyConfiguration {

    @Bean
    static BeanPostProcessor exposeMethodMetadata() {

        return new BeanPostProcessor() {

            @Override
            public Object postProcessBeforeInitialization(Object bean, String beanName) {

                if(bean instanceof RepositoryFactoryBeanSupport<?,?,?> factoryBean) {
                    factoryBean.setExposeMetadata(true);
                }
                return bean;
            }
        };
    }
}
```

请不要直接复制粘贴上述代码，而应结合你的实际用例进行考虑，你的场景可能需要更细粒度的方式，因为上述代码会直接在每个仓库上启用该标志。

片段声明和实现都准备好之后，你就可以在 `META-INF/spring.factories` 文件中注册该扩展，并在需要时进行打包。

**在 `META-INF/spring.factories` 中注册片段**

```properties
com.acme.search.SearchExtension=com.acme.search.DefaultSearchExtension
```

现在就可以使用你的扩展了：只需将该接口添加到你的仓库中即可。

**使用扩展**

```java
package io.my.movies;

import com.acme.search.SearchExtension;
import org.springframework.data.repository.CrudRepository;

interface MovieRepository extends CrudRepository<Movie, String>, SearchExtension<Movie> {

}
```

## 自定义基础仓库 {#repositories.customize-base-repository}

当你希望自定义基础仓库的行为、使所有仓库都受到影响时，[上一节](/spring/spring-data-jpa/repositories/custom-implementations#repositories.manual-wiring)中描述的方式需要对每个仓库接口进行定制。
如果想改为一次性修改所有仓库的行为，你可以创建一个继承特定持久化技术的仓库基类的实现。
该类随后会作为仓库代理的自定义基类，如下例所示：

**自定义仓库基类**

```java
class MyRepositoryImpl<T, ID>
  extends SimpleJpaRepository<T, ID> {

  private final EntityManager entityManager;

  MyRepositoryImpl(JpaEntityInformation entityInformation,
                          EntityManager entityManager) {
    super(entityInformation, entityManager);

    // Keep the EntityManager around to used from the newly introduced methods.
    this.entityManager = entityManager;
  }

  @Override
  @Transactional
  public <S extends T> S save(S entity) {
    // implementation goes here
  }
}
```

::: danger 小心
该类需要具有特定存储的仓库工厂实现所使用的那个父类构造函数。
如果仓库基类有多个构造函数，请覆盖接收 `EntityInformation` 以及特定存储基础设施对象（例如 `EntityManager` 或模板类）的那个构造函数。
:::

最后一步是让 Spring Data 基础设施感知到自定义的仓库基类。
在配置中，你可以通过 `repositoryBaseClass` 来实现，如下例所示：

**配置自定义仓库基类**

::: code-group
```java [Java]
@Configuration
@EnableJpaRepositories(repositoryBaseClass = MyRepositoryImpl.class)
class ApplicationConfiguration { … }
```

```xml [XML]
<repositories base-package="com.acme.repository"
     base-class="….MyRepositoryImpl" />
```
:::

## 自定义仓库工厂 {#repositories.customize-repository-factory}

通过 [`RepositoryFactoryCustomizer`](https://docs.spring.io/spring-data/commons/reference/4.1/api/java/org/springframework/data/repository/core/support/RepositoryFactoryCustomizer.html) 自定义[仓库工厂](https://docs.spring.io/spring-data/commons/reference/4.1/api/java/org/springframework/data/repository/core/support/RepositoryFactorySupport.html)，可以直接访问参与仓库实例创建的各个组件。
当你希望调整代理创建的某些方面，而又不想引入一个完全自定义的仓库工厂 bean 时，这一机制非常有用。
以下示例演示了如何注册额外的监听器和代理通知器（advisor）：

```java
factoryBean.addRepositoryFactoryCustomizer(repositoryFactory -> {
	repositoryFactory.addInvocationListener(…);
	repositoryFactory.addQueryCreationListener(…);

	repositoryFactory.addRepositoryProxyPostProcessor((factory, repositoryInformation) -> factory.addAdvice(…));
});
```

`RepositoryFactoryCustomizer` 与特定的仓库工厂 bean 相关联，最好通过 `BeanPostProcessor` 进行关联，以便只影响特定的仓库。
注意，定制器 bean 不会被自动应用，以防止产生意外的装配，这一点在多仓库配置或同时使用多个 Spring Data 模块时尤为重要。

## 自定义仓库工厂 Bean {#repositories.customize-repository-factory-bean}

自定义仓库创建过程最强大的方式是提供一个自定义的仓库工厂 bean，通常是 [`RepositoryFactorySupport`](https://docs.spring.io/spring-data/commons/reference/4.1/api/java/org/springframework/data/repository/core/support/RepositoryFactorySupport.html)、
[`TransactionalRepositoryFactoryBeanSupport`](https://docs.spring.io/spring-data/commons/reference/4.1/api/java/org/springframework/data/repository/core/support/TransactionalRepositoryFactoryBeanSupport.html) 或特定存储的仓库工厂 bean 的子类。

自定义仓库工厂 bean 使你能够完全改变仓库的创建过程，并完全访问底层的仓库工厂。

注意，这种方式需要付出的工作量最大，通常只有在你希望改变仓库创建的核心方面时才需要。
此外，你还需要考虑仓库元数据的推导，它用于识别查询方法、基础实现方法和自定义实现。
以下概述列出了关键方面：

- `repositoryBaseClass`：仓库基类定义了哪些方法由基类实现，以及哪些方法需要通过切面或自定义实现进行额外处理。
- `repositoryFragmentsContributor`：[`RepositoryFragmentsContributor`](https://docs.spring.io/spring-data/commons/reference/4.1/api/java/org/springframework/data/repository/core/support/RepositoryFragmentsContributor.html) 允许在收集完所有标准片段之后，向仓库组合中贡献内容。
  存储模块使用这一机制来添加 Querydsl 或按示例查询（Query by Example）支持等功能。
  它也可作为第三方扩展的 SPI。
- `exposeMetadata`：控制是否可以通过 `RepositoryMethodContext.getContext()` 获取[调用元数据](#expose-repository-metadata)。

## 在自定义实现中使用 `JpaContext` {#jpa.misc.jpa-context}

当使用多个 `EntityManager` 实例和[自定义仓库实现](/spring/spring-data-jpa/repositories/custom-implementations#repositories.custom-implementations)时，你需要将正确的 `EntityManager` 装配到仓库实现类中。你可以通过在 `@PersistenceContext` 注解中显式指定 `EntityManager` 的名称来实现；如果 `EntityManager` 是通过 `@Autowired` 注入的，则可以使用 `@Qualifier`。

从 Spring Data JPA 1.9 开始，Spring Data JPA 提供了一个名为 `JpaContext` 的接口，它允许你按受管领域类获取 `EntityManager`，前提是该领域类只由应用程序中的某一个 `EntityManager` 实例管理。以下示例展示了如何在自定义仓库中使用 `JpaContext`：

**在自定义仓库实现中使用 `JpaContext`**

```java
class UserRepositoryImpl implements UserRepositoryCustom {

  private final EntityManager em;

  @Autowired
  public UserRepositoryImpl(JpaContext context) {
    this.em = context.getEntityManagerByManagedType(User.class);
  }

  …
}
```

这种方式的优点是，如果领域类型被分配给其他持久化单元，无需修改仓库就能更改对持久化单元的引用。
