# 入门 {#jpa.getting-started}

快速搭建可用工作环境的一种简单方法是通过 [start.spring.io](https://start.spring.io/#!type=maven-project&amp;dependencies=h2,data-jpa) 创建基于 Spring 的项目，或者在 [Spring Tools](https://spring.io/tools) 中创建 Spring 项目。

## 示例仓库 {#jpa.examples-repo}

GitHub 上的 [spring-data-examples 仓库](https://github.com/spring-projects/spring-data-examples)托管了多个示例，你可以下载并动手试用，以了解该库的工作方式。

## Hello World {#jpa.hello-world}

让我们从一个简单的实体及其对应的仓库开始：

```java
@Entity
class Person {

  @Id @GeneratedValue(strategy = GenerationType.AUTO)
  private Long id;
  private String name;

  // getters and setters omitted for brevity
}

interface PersonRepository extends Repository<Person, Long> {

  Person save(Person person);

  Optional<Person> findById(long id);
}
```

创建要运行的主应用程序，如下例所示：

```java
@SpringBootApplication
public class DemoApplication {

  public static void main(String[] args) {
    SpringApplication.run(DemoApplication.class, args);
  }

  @Bean
  CommandLineRunner runner(PersonRepository repository) {
    return args -> {

      Person person = new Person();
      person.setName("John");

      repository.save(person);
      Person saved = repository.findById(person.getId()).orElseThrow(NoSuchElementException::new);
    };
  }
}
```

即使在这个简单的示例中，也有几点值得注意：

- 仓库实例是自动实现的。
  当它们作为 `@Bean` 方法的参数使用时，无需额外注解即可自动装配。
- 基础仓库继承自 `Repository`。
  我们建议你考虑要向应用程序暴露多少 API。
  更复杂的仓库接口有 `ListCrudRepository` 或 `JpaRepository`。
