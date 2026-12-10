# 合并持久化单元 {#jpa.misc.merging-persistence-units}

Spring 支持使用多个持久化单元。然而有时，你可能希望将应用程序模块化，但仍确保所有这些模块都运行在单个持久化单元中。为了实现这一行为，Spring Data JPA 提供了一个 `PersistenceUnitManager` 实现，它会根据持久化单元的名称自动合并它们，如下例所示：

**使用 MergingPersistenceUnitManager**

```xml
<bean class="….LocalContainerEntityManagerFactoryBean">
  <property name="persistenceUnitManager">
    <bean class="….MergingPersistenceUnitManager" />
  </property>
</bean>
```

## 对 @Entity 类和 JPA 映射文件进行类路径扫描 {#jpa.misc.entity-scanning}

普通的 JPA 配置要求在 `orm.xml` 中列出所有通过注解映射的实体类，XML 映射文件也是如此。Spring Data JPA 提供了一个 `ClasspathScanningPersistenceUnitPostProcessor`，它需要配置一个基础包，并可选择接收一个映射文件名模式。随后，它会扫描给定包中带有 `@Entity` 或 `@MappedSuperclass` 注解的类，加载与文件名模式匹配的配置文件，并将它们交给 JPA 配置。该后置处理器必须按如下方式配置：

**使用 ClasspathScanningPersistenceUnitPostProcessor**

```xml
<bean class="….LocalContainerEntityManagerFactoryBean">
  <property name="persistenceUnitPostProcessors">
    <list>
      <bean class="org.springframework.data.jpa.support.ClasspathScanningPersistenceUnitPostProcessor">
        <constructor-arg value="com.acme.domain" />
        <property name="mappingFileNamePattern" value="**/*Mapping.xml" />
      </bean>
    </list>
  </property>
</bean>
```

::: info 注意
从 Spring 3.1 开始，可以直接在 `LocalContainerEntityManagerFactoryBean` 上配置要扫描的包，以启用对实体类的类路径扫描。详情请参阅 [JavaDoc](<https://docs.spring.io/spring-framework/docs/7.0.11/javadoc-api/org/springframework/orm/jpa/LocalContainerEntityManagerFactoryBean.html#setPackagesToScan(java.lang.String&#8230;&#8203;)$$>)。
:::
