# JSON {#features.json}

Spring Boot 提供了与以下 JSON 映射库的集成：

- Jackson 3
- Jackson 2
- Gson
- JSON-B
- Kotlin Serialization

Jackson 3 是首选和默认的库。

对 Jackson 2 的支持已弃用，将在未来的 Spring Boot 4.x 版本中删除。
它纯粹是为了便于从 Jackson 2 迁移到 Jackson 3，不应长期依赖它。

## Jackson 3 {#features.json.jackson}

提供了 Jackson 3 的自动配置，Jackson 是 `spring-boot-starter-json` 的一部分。
当 Jackson 在 classpath 上时，会自动配置一个 [`JsonMapper`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper.html) bean。
提供了几个配置属性用于[自定义 [`JsonMapper`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper.html) 的配置](/spring/spring-boot/how-to/spring-mvc#howto.spring-mvc.customize-jackson-jsonmapper)。

### 自定义JSON序列化器和反序列化器 {#features.json.jackson.custom-serializers-and-deserializers}

如果您使用 Jackson 来序列化和反序列化 JSON 数据，您可能想要编写自己的 [`ValueSerializer`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/ValueSerializer.html) 和 [`ValueDeserializer`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/ValueDeserializer.html) 类。
自定义序列化器通常[通过模块向 Jackson 注册](https://github.com/FasterXML/jackson-docs/wiki/JacksonHowToCustomSerializers)，但 Spring Boot 提供了一个替代的 [`@JacksonComponent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/JacksonComponent.html) 注解，使直接注册 Spring Beans 更加容易。

您可以直接在 [`ValueSerializer`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/ValueSerializer.html)、[`ValueDeserializer`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/ValueDeserializer.html) 或 [`KeyDeserializer`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/KeyDeserializer.html) 实现上使用 [`@JacksonComponent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/JacksonComponent.html) 注解。
您也可以在包含序列化器/反序列化器作为内部类的类上使用它，如下例所示：

::: code-group
```java [Java]
import tools.jackson.core.JsonGenerator;
import tools.jackson.core.JsonParser;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.SerializationContext;
import tools.jackson.databind.ValueDeserializer;
import tools.jackson.databind.ValueSerializer;

import org.springframework.boot.jackson.JacksonComponent;

@JacksonComponent
public class MyJacksonComponent {

	public static class Serializer extends ValueSerializer<MyObject> {

		@Override
		public void serialize(MyObject value, JsonGenerator jgen, SerializationContext context) {
			jgen.writeStartObject();
			jgen.writeStringProperty("name", value.getName());
			jgen.writeNumberProperty("age", value.getAge());
			jgen.writeEndObject();
		}

	}

	public static class Deserializer extends ValueDeserializer<MyObject> {

		@Override
		public MyObject deserialize(JsonParser jsonParser, DeserializationContext ctxt) {
			JsonNode tree = jsonParser.readValueAsTree();
			String name = tree.get("name").stringValue();
			int age = tree.get("age").intValue();
			return new MyObject(name, age);
		}

	}

}
```

```kotlin [Kotlin]
import tools.jackson.core.JsonGenerator
import tools.jackson.core.JsonParser
import tools.jackson.databind.DeserializationContext
import tools.jackson.databind.JsonNode
import tools.jackson.databind.SerializationContext
import tools.jackson.databind.ValueDeserializer
import tools.jackson.databind.ValueSerializer

import org.springframework.boot.jackson.JacksonComponent

@JacksonComponent
class MyJacksonComponent {

	class Serializer : ValueSerializer<MyObject>() {
		override fun serialize(value: MyObject, jgen: JsonGenerator, serializers: SerializationContext) {
			jgen.writeStartObject()
			jgen.writeStringProperty("name", value.name)
			jgen.writeNumberProperty("age", value.age)
			jgen.writeEndObject()
		}
	}

	class Deserializer : ValueDeserializer<MyObject>() {
		override fun deserialize(jsonParser: JsonParser, ctxt: DeserializationContext): MyObject {
			val tree = jsonParser.readValueAsTree<JsonNode>()
			val name = tree["name"].stringValue()
			val age = tree["age"].intValue()
			return MyObject(name, age)
		}
	}

}
```
:::

[`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 中的所有 [`@JacksonComponent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/JacksonComponent.html) Bean 都会自动注册到 Jackson。
因为 [`@JacksonComponent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/JacksonComponent.html) 使用 [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html) 作为元注解，所以通常的组件扫描规则适用。

Spring Boot 还提供了 [`ObjectValueSerializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/ObjectValueSerializer.html) 和 [`ObjectValueDeserializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/ObjectValueDeserializer.html) 基类，它们在序列化对象时提供了对标准 Jackson 版本有用的替代方案。
有关详细信息，请参阅 API 文档中的 [`ObjectValueSerializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/ObjectValueSerializer.html) 和 [`ObjectValueDeserializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/ObjectValueDeserializer.html)。

上面的示例可以重写为使用 [`ObjectValueSerializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/ObjectValueSerializer.html) 和 [`ObjectValueDeserializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/ObjectValueDeserializer.html)，如下所示：

::: code-group
```java [Java]
import tools.jackson.core.JsonGenerator;
import tools.jackson.core.JsonParser;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.SerializationContext;

import org.springframework.boot.jackson.JacksonComponent;
import org.springframework.boot.jackson.ObjectValueDeserializer;
import org.springframework.boot.jackson.ObjectValueSerializer;

@JacksonComponent
public class MyJacksonComponent {

	public static class Serializer extends ObjectValueSerializer<MyObject> {

		@Override
		protected void serializeObject(MyObject value, JsonGenerator jgen, SerializationContext context) {
			jgen.writeStringProperty("name", value.getName());
			jgen.writeNumberProperty("age", value.getAge());
		}

	}

	public static class Deserializer extends ObjectValueDeserializer<MyObject> {

		@Override
		protected MyObject deserializeObject(JsonParser jsonParser, DeserializationContext context, JsonNode tree) {
			String name = nullSafeValue(tree.get("name"), String.class);
			int age = nullSafeValue(tree.get("age"), Integer.class);
			return new MyObject(name, age);
		}

	}

}
```

```kotlin [Kotlin]
package org.springframework.boot.docs.features.json.jackson.customserializersanddeserializers.`object`

import tools.jackson.core.JsonGenerator
import tools.jackson.core.JsonParser
import tools.jackson.databind.DeserializationContext
import tools.jackson.databind.JsonNode
import tools.jackson.databind.SerializationContext

import org.springframework.boot.jackson.JacksonComponent;
import org.springframework.boot.jackson.ObjectValueDeserializer
import org.springframework.boot.jackson.ObjectValueSerializer

@JacksonComponent
class MyJacksonComponent {

	class Serializer : ObjectValueSerializer<MyObject>() {
		override fun serializeObject(value: MyObject, jgen: JsonGenerator, context: SerializationContext) {
			jgen.writeStringProperty("name", value.name)
			jgen.writeNumberProperty("age", value.age)
		}
	}

	class Deserializer : ObjectValueDeserializer<MyObject>() {
		override fun deserializeObject(jsonParser: JsonParser, context: DeserializationContext,
				tree: JsonNode): MyObject {
			val name = nullSafeValue(tree["name"], String::class.java) ?: throw IllegalStateException("name is null")
			val age = nullSafeValue(tree["age"], Int::class.java) ?: throw IllegalStateException("age is null")
			return MyObject(name, age)
		}
	}

}
```
:::

### Mixins {#features.json.jackson.mixins}

Jackson 支持 mixin，可用于将额外的注解混合到目标类上已声明的注解中。
Spring Boot 的 Jackson 自动配置将扫描你应用程序的包，查找用 [`@JacksonMixin`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/JacksonMixin.html) 注解的类，并将它们注册到自动配置的 [`JsonMapper`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper.html) 中。
注册由 Spring Boot 的 [`JacksonMixinModule`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/JacksonMixinModule.html) 执行。

## Jackson 2 {#features.json.jackson2}

`spring-boot-jackson2` 模块提供了已弃用的 Jackson 2 自动配置。
当此模块在 classpath 上时，会自动配置一个 [`ObjectMapper`](https://javadoc.io/doc/com.fasterxml.jackson.core/jackson-databind/2.21.8/com/fasterxml/jackson/databind/ObjectMapper.html) Bean。
提供了几个 `spring.jackson2.*` 配置属性用于自定义配置。
要获得更多控制，请定义一个或多个 [`Jackson2ObjectMapperBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson2/autoconfigure/Jackson2ObjectMapperBuilderCustomizer.html) Bean。

当 Jackson 3 和 Jackson 2 都存在时，可以使用各种配置属性来指示首选 Jackson 2：

- `spring.graphql.rsocket.preferred-json-mapper`
- `spring.http.codecs.preferred-json-mapper`（用于 Spring WebFlux 和响应式 HTTP 客户端）
- `spring.http.converters.preferred-json-mapper`（用于 Spring MVC 和命令式 HTTP 客户端）
- `spring.rsocket.preferred-mapper`
- `spring.websocket.messaging.preferred-json-mapper`

在每种情况下，将相关属性设置为 `jackson2` 以指示首选 Jackson 2。

## Gson {#features.json.gson}

提供了 Gson 的自动配置。
当 Gson 在 classpath 上时，会自动配置一个 [`Gson`](https://javadoc.io/doc/com.google.code.gson/gson/2.13.2/com/google/gson/Gson.html) Bean。
提供了几个 `spring.gson.*` 配置属性用于自定义配置。
要获得更多控制，可以使用一个或多个 [`GsonBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/gson/autoconfigure/GsonBuilderCustomizer.html) Bean。

## JSON-B {#features.json.json-b}

提供了 JSON-B 的自动配置。
当 JSON-B API 和实现在 classpath 上时，会自动配置一个 [`Jsonb`](https://jakarta.ee/specifications/jsonb/3.0/apidocs/jakarta.json.bind/jakarta/json/bind/Jsonb.html) Bean。
首选的 JSON-B 实现是 Eclipse Yasson，为其提供了依赖管理。

## Kotlin Serialization {#features.json.kotlin-serialization}

提供了 Kotlin Serialization 的自动配置。
当 `kotlinx-serialization-json` 在 classpath 上时，会自动配置一个 [Json](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-json/kotlinx.serialization.json/-json/) Bean。
提供了几个 `spring.kotlinx.serialization.json.*` 配置属性用于自定义配置。
