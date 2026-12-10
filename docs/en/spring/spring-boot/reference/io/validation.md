# 验证 {#io.validation}

只要类路径上存在 JSR-303 实现（如 Hibernate Validator，通常由 `spring-boot-starter-validation` 提供），Bean Validation 1.1 支持的方法验证功能就会自动启用。
这允许 bean 方法的参数和/或返回值使用 `jakarta.validation` 约束进行注解。
具有此类注解方法的目标类需要在类型级别使用 [`@Validated`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/validation/annotation/Validated.html) 注解，以便搜索其方法的内联约束注解。

例如，以下服务触发对第一个参数的验证，确保其大小在 8 到 10 之间：

::: code-group
```java [Java]
import jakarta.validation.constraints.Size;

import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;

@Service
@Validated
public class MyBean {

	public Archive findByCodeAndAuthor(@Size(min = 8, max = 10) String code, Author author) {
		return /**/ null;
	}

}
```

```kotlin [Kotlin]
import jakarta.validation.constraints.Size
import org.springframework.stereotype.Service
import org.springframework.validation.annotation.Validated

@Suppress("UNUSED_PARAMETER")
@Service
@Validated
class MyBean {

	fun findByCodeAndAuthor(code: @Size(min = 8, max = 10) String?, author: Author?): Archive? {
		return null
	}

}
```
:::

在解析约束消息中的 `{0}` 时使用应用程序的 [`MessageSource`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/MessageSource.html)。
这允许你使用[应用程序的 `messages.properties` 文件](/spring/spring-boot/reference/features/internationalization)来存放 Bean Validation 消息。
一旦参数被解析，消息插值将使用 Bean Validation 的默认插值器完成。

要自定义用于构建 [`ValidatorFactory`](https://jakarta.ee/specifications/bean-validation/3.1/apidocs/jakarta/validation/ValidatorFactory.html) 的 [`Configuration`](https://jakarta.ee/specifications/bean-validation/3.1/apidocs/jakarta/validation/Configuration.html)，请定义一个 [`ValidationConfigurationCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/validation/autoconfigure/ValidationConfigurationCustomizer.html) bean。
当定义了多个 customizer bean 时，它们会根据其 [`@Order`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/annotation/Order.html) 注解或 [`Ordered`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/Ordered.html) 实现按顺序调用。
