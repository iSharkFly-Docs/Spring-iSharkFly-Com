# 使用 {#envers.usage}

现在，你可以使用 `RevisionRepository` 中的方法来查询实体的修订版本，如下面的测试用例所示：

```java
@ExtendWith(SpringExtension.class)
@Import(EnversDemoConfiguration.class) (1)
class EnversIntegrationTests {

	final PersonRepository repository;
	final TransactionTemplate tx;

	EnversIntegrationTests(@Autowired PersonRepository repository, @Autowired PlatformTransactionManager tm) {
		this.repository = repository;
		this.tx = new TransactionTemplate(tm);
	}

	@Test
	void testRepository() {

		Person updated = preparePersonHistory();

		Revisions<Long, Person> revisions = repository.findRevisions(updated.id);

		Iterator<Revision<Long, Person>> revisionIterator = revisions.iterator();

		checkNextRevision(revisionIterator, "John", RevisionType.INSERT);
		checkNextRevision(revisionIterator, "Jonny", RevisionType.UPDATE);
		checkNextRevision(revisionIterator, null, RevisionType.DELETE);
		assertThat(revisionIterator.hasNext()).isFalse();

	}

	/**
    * Checks that the next element in the iterator is a Revision entry referencing a Person
    * with the given name after whatever change brought that Revision into existence.
    * <p>
    * As a side effect the Iterator gets advanced by one element.
    *
    * @param revisionIterator the iterator to be tested.
    * @param name the expected name of the Person referenced by the Revision.
    * @param revisionType the type of the revision denoting if it represents an insert, update or delete.
    */
	private void checkNextRevision(Iterator<Revision<Long, Person>> revisionIterator, String name,
			RevisionType revisionType) {

		assertThat(revisionIterator.hasNext()).isTrue();
		Revision<Long, Person> revision = revisionIterator.next();
		assertThat(revision.getEntity().name).isEqualTo(name);
		assertThat(revision.getMetadata().getRevisionType()).isEqualTo(revisionType);
	}

	/**
    * Creates a Person with a couple of changes so it has a non-trivial revision history.
    * @return the created Person.
    */
	private Person preparePersonHistory() {

		Person john = new Person();
		john.setName("John");

		// create
		Person saved = tx.execute(__ -> repository.save(john));
		assertThat(saved).isNotNull();

		saved.setName("Jonny");

		// update
		Person updated = tx.execute(__ -> repository.save(saved));
		assertThat(updated).isNotNull();

		// delete
		tx.executeWithoutResult(__ -> repository.delete(updated));
		return updated;
	}
}
```

1. 这里引用的是前面（[配置](/spring/spring-data-jpa/envers/configuration#envers.configuration)一节中）介绍的应用上下文配置。

## 更多资源 {#envers.resources}

你可以下载 [Spring Data Examples 仓库中的 Spring Data Envers 示例](https://github.com/spring-projects/spring-data-examples)并动手试用，以了解该库的工作方式。

你还应该查看 [`RevisionRepository` 的 Javadoc](https://docs.spring.io/spring-data/commons/reference/4.1/api/java/org/springframework/data/repository/history/RevisionRepository.html) 以及相关类。

你可以[在 Stackoverflow 上使用 `spring-data-envers` 标签](https://stackoverflow.com/questions/tagged/spring-data-envers)提问。

[Spring Data Envers 的源代码和问题跟踪器托管在 GitHub 上](https://github.com/spring-projects/spring-data-jpa)（作为 Spring Data JPA 的一个模块）。
