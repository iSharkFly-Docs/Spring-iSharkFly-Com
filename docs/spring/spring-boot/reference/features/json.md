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

All [`@JacksonComponent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/JacksonComponent.html) beans in the [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) are automatically registered with Jackson.
Because [`@JacksonComponent`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/JacksonComponent.html) is meta-annotated with [`@Component`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Component.html), the usual component-scanning rules apply.

Spring Boot also provides [`ObjectValueSerializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/ObjectValueSerializer.html) and [`ObjectValueDeserializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/ObjectValueDeserializer.html) base classes that provide useful alternatives to the standard Jackson versions when serializing objects.
See [`ObjectValueSerializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/ObjectValueSerializer.html) and [`ObjectValueDeserializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/ObjectValueDeserializer.html) in the API documentation for details.

The example above can be rewritten to use [`ObjectValueSerializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/ObjectValueSerializer.html) and [`ObjectValueDeserializer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/ObjectValueDeserializer.html) as follows:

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

Jackson has support for mixins that can be used to mix additional annotations into those already declared on a target class.
Spring Boot’s Jackson auto-configuration will scan your application’s packages for classes annotated with [`@JacksonMixin`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/JacksonMixin.html) and register them with the auto-configured [`JsonMapper`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper.html).
The registration is performed by Spring Boot’s [`JacksonMixinModule`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/JacksonMixinModule.html).

## Jackson 2 {#features.json.jackson2}

Deprecated auto-configuration for Jackson 2 is provided by the `spring-boot-jackson2` module.
When this module is on the classpath a [`ObjectMapper`](https://javadoc.io/doc/com.fasterxml.jackson.core/jackson-databind/2.21.8/com/fasterxml/jackson/databind/ObjectMapper.html) bean is automatically configured.
Several `spring.jackson2.*` configuration properties are provided for customizing the configuration.
To take more control, define one or more [`Jackson2ObjectMapperBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson2/autoconfigure/Jackson2ObjectMapperBuilderCustomizer.html) beans.

When both Jackson 3 and Jackson 2 are present, various configuration properties can be used to indicate that Jackson 2 is preferred:

- `spring.graphql.rsocket.preferred-json-mapper`
- `spring.http.codecs.preferred-json-mapper` (used by Spring WebFlux and reactive HTTP clients)
- `spring.http.converters.preferred-json-mapper` (used by Spring MVC and imperative HTTP clients)
- `spring.rsocket.preferred-mapper`
- `spring.websocket.messaging.preferred-json-mapper`

In each case, set the relevant property to `jackson2` to indicate that Jackson 2 is preferred.

## Gson {#features.json.gson}

Auto-configuration for Gson is provided.
When Gson is on the classpath a [`Gson`](https://javadoc.io/doc/com.google.code.gson/gson/2.13.2/com/google/gson/Gson.html) bean is automatically configured.
Several `spring.gson.*` configuration properties are provided for customizing the configuration.
To take more control, one or more [`GsonBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/gson/autoconfigure/GsonBuilderCustomizer.html) beans can be used.

## JSON-B {#features.json.json-b}

Auto-configuration for JSON-B is provided.
When the JSON-B API and an implementation are on the classpath a [`Jsonb`](https://jakarta.ee/specifications/jsonb/3.0/apidocs/jakarta.json.bind/jakarta/json/bind/Jsonb.html) bean will be automatically configured.
The preferred JSON-B implementation is Eclipse Yasson for which dependency management is provided.

## Kotlin Serialization {#features.json.kotlin-serialization}

Auto-configuration for Kotlin Serialization is provided.
When `kotlinx-serialization-json` is on the classpath a [Json](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-json/kotlinx.serialization.json/-json/) bean is automatically configured.
Several `spring.kotlinx.serialization.json.*` configuration properties are provided for customizing the configuration.
