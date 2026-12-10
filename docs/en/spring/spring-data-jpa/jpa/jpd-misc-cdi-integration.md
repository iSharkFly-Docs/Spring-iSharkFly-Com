# CDI 集成 {#jpd.misc.cdi-integration}

仓库接口的实例通常由容器创建，而在使用 Spring Data 时，Spring 是最自然的选择。Spring 为创建 bean 实例提供了完善的支持，如[创建仓库实例](https://docs.spring.io/spring-data/commons/reference/4.1/repositories/create-instances.html)中所述。从 1.1.0 版本开始，Spring Data JPA 附带了一个自定义 CDI 扩展，允许在 CDI 环境中使用仓库抽象。该扩展是 JAR 的一部分。要激活它，只需将 Spring Data JPA 的 JAR 包含在类路径中。

现在，你可以通过为 `EntityManagerFactory` 和 `EntityManager` 实现 CDI Producer 来搭建基础设施，如下例所示：

```java
class EntityManagerFactoryProducer {

  @Produces
  @ApplicationScoped
  public EntityManagerFactory createEntityManagerFactory() {
    return Persistence.createEntityManagerFactory("my-persistence-unit");
  }

  public void close(@Disposes EntityManagerFactory entityManagerFactory) {
    entityManagerFactory.close();
  }

  @Produces
  @RequestScoped
  public EntityManager createEntityManager(EntityManagerFactory entityManagerFactory) {
    return entityManagerFactory.createEntityManager();
  }

  public void close(@Disposes EntityManager entityManager) {
    entityManager.close();
  }
}
```

所需的配置因 JavaEE 环境而异。你可能只需将 `EntityManager` 重新声明为 CDI bean 即可，如下所示：

```java
class CdiConfig {

  @Produces
  @RequestScoped
  @PersistenceContext
  public EntityManager entityManager;
}
```

在上例中，容器必须能够自行创建 JPA `EntityManagers`。该配置所做的只是将 JPA `EntityManager` 重新导出为 CDI bean。

Spring Data JPA CDI 扩展会将所有可用的 `EntityManager` 实例作为 CDI bean 获取，并在容器请求仓库类型的 bean 时，为 Spring Data 仓库创建代理。因此，获取 Spring Data 仓库实例只需声明一个 `@Inject` 属性即可，如下例所示：

```java
class RepositoryClient {

  @Inject
  PersonRepository repository;

  public void businessMethod() {
    List<Person> people = repository.findAll();
  }
}
```
