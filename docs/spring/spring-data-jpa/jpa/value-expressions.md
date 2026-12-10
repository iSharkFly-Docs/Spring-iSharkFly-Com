# 值表达式基础 {#valueexpressions.fundamentals}

值表达式（Value Expression）是 [Spring 表达式语言（SpEL）](https://docs.spring.io/spring-framework/reference/7.0/core/expressions.html)与[属性占位符解析](https://docs.spring.io/spring-framework/reference/7.0/core/beans/annotation-config/value-annotations.html)的结合。
它既具备对编程式表达式进行强大求值的能力，又能简单地借助属性占位符解析，从 `Environment` 中获取配置属性等值。

表达式应当由可信输入（例如注解的值）来定义，而不应根据用户输入来确定。

## 作用范围 {#scope}

值表达式可在各类注解的上下文中使用。
Spring Data 主要在两类上下文中提供值表达式求值：

- **映射模型注解**：例如 `@Document`、`@Field`、`@Value`，以及那些自带映射模型及相应实体读取器（Entity Reader）的 Spring Data 模块（如 MongoDB、Elasticsearch、Cassandra、Neo4j）中的其他注解。
  构建在自带映射模型的类库之上的模块（JPA、LDAP）不支持在映射注解中使用值表达式。

  以下代码演示了如何在映射模型注解的上下文中使用表达式。

  **`@Document` 注解用法**

  ```java
  @Document("orders-#{tenantService.getOrderCollection()}-${tenant-config.suffix}")
  class Order {
    // …
  }
  ```

- **仓库查询方法**：主要通过 `@Query` 使用。

  以下代码演示了如何在仓库查询方法的上下文中使用表达式。

  **`@Query` 注解用法**

  ```java
  class OrderRepository extends Repository<Order, String> {

    @Query("select u from User u where u.tenant = ?${spring.application.name:unknown} and u.firstname like %?#{escape([0])}% escape ?#{escapeCharacter()}")
    List<Order> findContainingEscaped(String namePart);
  }
  ```

::: info 注意
请查阅你所用模块的文档，以确定实际的按名称/按索引参数绑定语法。
通常，表达式以 `:#{…}`/`:${…}` 或 `?#{…}`/`?${…}` 作为前缀。
:::

## 表达式语法 {#expression-syntax}

值表达式可以由单个 SpEL 表达式、单个属性占位符，或混合了包括字面量在内的多种表达式的复合表达式来定义。

**表达式示例**

```
#{tenantService.getOrderCollection()}                          (1)
#{(1+1) + '-hello-world'}                                      (2)
${tenant-config.suffix}                                        (3)
orders-${tenant-config.suffix}                                 (4)
#{tenantService.getOrderCollection()}-${tenant-config.suffix}  (5)
```

1. 使用单个 SpEL 表达式的值表达式。
2. 使用静态 SpEL 表达式的值表达式，求值结果为 `2-hello-world`。
3. 使用单个属性占位符的值表达式。
4. 由字面量 `orders-` 与属性占位符 `${tenant-config.suffix}` 组成的复合表达式。
5. 使用 SpEL、属性占位符和字面量的复合表达式。

::: info 注意
使用值表达式能为代码带来很大的灵活性。
但这样做需要在每次使用时对表达式求值，因此值表达式求值会对性能表现产生影响。
:::

[Spring 表达式语言（SpEL）](https://docs.spring.io/spring-framework/reference/7.0/core/expressions/language-ref.html)和[属性占位符解析](https://docs.spring.io/spring-framework/reference/7.0/core/beans/annotation-config/value-annotations.html)详细介绍了 SpEL 和属性占位符的语法与功能。

## 解析与求值 {#valueexpressions.api}

值表达式由 `ValueExpressionParser` API 进行解析。
`ValueExpression` 实例是线程安全的，可以缓存起来供后续使用，以避免重复解析。

以下示例展示了值表达式 API 的用法：

::: code-group
```java [Java]
ValueParserConfiguration configuration = SpelExpressionParser::new;
ValueEvaluationContext context = ValueEvaluationContext.of(environment, evaluationContext);

ValueExpressionParser parser = ValueExpressionParser.create(configuration);
ValueExpression expression = parser.parse("Hello, World");
Object result = expression.evaluate(context);
```

```kotlin [Kotlin]
val configuration = ValueParserConfiguration { SpelExpressionParser() }
val context = ValueEvaluationContext.of(environment, evaluationContext)

val parser = ValueExpressionParser.create(configuration)
val expression: ValueExpression = parser.parse("Hello, World")
val result: Any = expression.evaluate(context)
```
:::

## SpEL 表达式 {#valueexpressions.spel}

[SpEL 表达式](https://docs.spring.io/spring-framework/reference/7.0/core/expressions.html)采用模板风格，表达式需要包含在 `#{…}` 格式之中。
表达式使用由 `EvaluationContextProvider` 提供的 `EvaluationContext` 进行求值。
该上下文本身是一个功能强大的 `StandardEvaluationContext`，支持广泛的操作、对静态类型的访问以及上下文扩展。

::: info 注意
请确保只解析和求值来自可信来源（例如注解）的表达式。
接受用户提供的表达式可能会为利用应用上下文和你的系统打开入口，从而导致潜在的安全漏洞。
:::

### 扩展求值上下文 {#extending-the-evaluation-context}

`EvaluationContextProvider` 及其响应式变体 `ReactiveEvaluationContextProvider` 提供对 `EvaluationContext` 的访问。
`ExtensionAwareEvaluationContextProvider` 及其响应式变体 `ReactiveExtensionAwareEvaluationContextProvider` 是默认实现，它们从应用上下文（具体而言是 `ListableBeanFactory`）中确定上下文扩展。

扩展需实现 `EvaluationContextExtension` 或 `ReactiveEvaluationContextExtension`，以便为 `EvaluationContext` 填充：根对象、命名属性和函数（顶层方法）。

以下示例展示了一个提供根对象、属性、函数以及别名函数的上下文扩展。

::: code-group
```java [Java]
@Component
public class MyExtension implements EvaluationContextExtension {

    @Override
    public String getExtensionId() {
        return "my-extension";
    }

    @Override
    public Object getRootObject() {
        return new CustomExtensionRootObject();
    }

    @Override
    public Map<String, Object> getProperties() {

        Map<String, Object> properties = new HashMap<>();

        properties.put("key", "Hello");

        return properties;
    }

    @Override
    public Map<String, Function> getFunctions() {

        Map<String, Function> functions = new HashMap<>();

        try {
            functions.put("aliasedMethod", new Function(getClass().getMethod("extensionMethod")));
            return functions;
        } catch (Exception o_O) {
            throw new RuntimeException(o_O);
        }
    }

    public static String extensionMethod() {
        return "Hello World";
    }

    public static int add(int i1, int i2) {
        return i1 + i2;
    }

}

public class CustomExtensionRootObject {

	public boolean rootObjectInstanceMethod() {
		return true;
	}

}
```

```kotlin [Kotlin]
@Component
class MyExtension : EvaluationContextExtension {

    override fun getExtensionId(): String {
        return "my-extension"
    }

    override fun getRootObject(): Any? {
        return CustomExtensionRootObject()
    }

    override fun getProperties(): Map<String, Any> {
        val properties: MutableMap<String, Any> = HashMap()

        properties["key"] = "Hello"

        return properties
    }

    override fun getFunctions(): Map<String, Function> {
        val functions: MutableMap<String, Function> = HashMap()

        try {
            functions["aliasedMethod"] = Function(javaClass.getMethod("extensionMethod"))
            return functions
        } catch (o_O: Exception) {
            throw RuntimeException(o_O)
        }
    }

    companion object {
        fun extensionMethod(): String {
            return "Hello World"
        }

        fun add(i1: Int, i2: Int): Int {
            return i1 + i2
        }
    }
}

class CustomExtensionRootObject {
	fun rootObjectInstanceMethod(): Boolean {
		return true
	}
}
```
:::

注册上述扩展后，就可以使用它导出的方法、属性和根对象来对 SpEL 表达式求值：

**表达式求值示例**

```
#{add(1, 2)}                                             (1)
#{extensionMethod()}                                     (2)
#{aliasedMethod()}                                       (3)
#{key}                                                   (4)
#{rootObjectInstanceMethod()}                            (5)
```

1. 调用 `MyExtension` 声明的 `add` 方法，结果为 `3`，因为该方法将两个数值参数相加并返回其和。
2. 调用 `MyExtension` 声明的 `extensionMethod` 方法，结果为 `Hello World`。
3. 调用 `aliasedMethod` 方法。
   该方法以函数形式暴露，并重定向到 `MyExtension` 声明的 `extensionMethod` 方法，结果为 `Hello World`。
4. 对 `key` 属性求值，结果为 `Hello`。
5. 在根对象实例 `CustomExtensionRootObject` 上调用 `rootObjectInstanceMethod` 方法。

你可以在 [`SecurityEvaluationContextExtension`](https://github.com/spring-projects/spring-security/blob/main/data/src/main/java/org/springframework/security/data/repository/query/SecurityEvaluationContextExtension.java) 中找到实际使用的上下文扩展。

## 属性占位符 {#valueexpressions.property-placeholders}

采用 `${…}` 形式的属性占位符引用的属性，通常由 `PropertySource` 通过 `Environment` 提供。
属性可用于解析系统属性、应用配置文件、环境配置，或由密钥管理系统提供的属性源。
关于属性占位符的更多细节，请参阅 [Spring Framework 文档中关于 `@Value` 用法的说明](https://docs.spring.io/spring-framework/reference/7.0/core/beans/annotation-config/value-annotations.html#page-title)。
