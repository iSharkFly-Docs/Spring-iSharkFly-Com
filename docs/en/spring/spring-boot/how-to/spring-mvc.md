# Spring MVC {#howto.spring-mvc}

Spring Boot 有许多包含 Spring MVC 的 starter。
请注意，某些 starter 包含对 Spring MVC 的依赖，而不是直接包含它。
本节回答有关 Spring MVC 和 Spring Boot 的常见问题。

## 编写 JSON REST 服务 {#howto.spring-mvc.write-json-rest-service}

只要 Jackson 3 在类路径上，Spring Boot 应用程序中的任何 Spring [`@RestController`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/RestController.html) 默认都应该渲染 JSON 响应，如以下示例所示：

::: code-group
```java [Java]
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class MyController {

	@RequestMapping("/thing")
	public MyThing thing() {
		return new MyThing();
	}

}
```

```kotlin [Kotlin]
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController

@RestController
class MyController {

	@RequestMapping("/thing")
	fun thing(): MyThing {
		return MyThing()
	}

}
```
:::

只要 `MyThing` 可以被 Jackson 3 序列化（对于普通 POJO 或 Groovy 对象为 true），那么 `http://localhost:8080/thing` 默认会提供它的 JSON 表示。
请注意，在浏览器中，你有时可能会看到 XML 响应，因为浏览器倾向于发送偏好 XML 的 accept 头。

## 编写XML REST服务 {#howto.spring-mvc.write-xml-rest-service}

如果classpath下存在Jackson XML扩展（`jackson-dataformat-xml`），它会被用来渲染XML响应，示例和JSON的非常相似。想要使用它，只需为你的项目添加以下依赖：

```xml
<dependency>
	<groupId>tools.jackson.dataformat</groupId>
	<artifactId>jackson-dataformat-xml</artifactId>
</dependency>
```

如果 Jackson 的 XML 扩展不可用而 JAXB 可用，则可以渲染 XML，但需要额外将 `MyThing` 注解为 [`@XmlRootElement`](https://jakarta.ee/specifications/xml-binding/4.0/apidocs/jakarta.xml.bind/jakarta/xml/bind/annotation/XmlRootElement.html)，如以下示例所示：

::: code-group
```java [Java]
import jakarta.xml.bind.annotation.XmlRootElement;

@XmlRootElement
public class MyThing {

	private String name;

	public String getName() {
		return this.name;
	}

	public void setName(String name) {
		this.name = name;
	}

}
```

```kotlin [Kotlin]
import jakarta.xml.bind.annotation.XmlRootElement

@XmlRootElement
class MyThing {

	var name: String? = null

}
```
:::

你需要确保 JAXB 库是项目的一部分，例如通过添加：

```xml
<dependency>
	<groupId>org.glassfish.jaxb</groupId>
	<artifactId>jaxb-runtime</artifactId>
</dependency>
```

::: info NOTE
想要服务器渲染XML而不是JSON，你可能需要发送一个`Accept: text/xml`头部（或使用浏览器）。
:::

## 自定义Jackson ObjectMapper {#howto.spring-mvc.customize-jackson-jsonmapper}

你可以使用环境配置 [`JsonMapper`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper.html)。
Jackson 提供了大量的开/关功能，可用于配置其处理的各个方面。
这些功能在 Jackson 的几个枚举中描述，它们映射到环境中的属性：

| Enum | Property | Values |
| --- | --- | --- |
| [`DateTimeFeature`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/cfg/DateTimeFeature.html) | `spring.jackson.datatype.datetime.<feature_name>` | `true`, `false` |
| [`EnumFeature`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/cfg/EnumFeature.html) | `spring.jackson.datatype.enum.<feature_name>` | `true`, `false` |
| [`JsonNodeFeature`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/cfg/JsonNodeFeature.html) | `spring.jackson.datatype.json-node.<feature_name>` | `true`, `false` |
| [`JsonInclude$Include`](https://javadoc.io/doc/com.fasterxml.jackson.core/jackson-annotations/3.1.8/com/fasterxml/jackson/annotation/JsonInclude$Include.html) | `spring.jackson.default-property-inclusion` | `always`, `non_null`, `non_absent`, `non_default`, `non_empty` |
| [`DeserializationFeature`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/DeserializationFeature.html) | `spring.jackson.deserialization.<feature_name>` | `true`, `false` |
| [`JsonReadFeature`](https://javadoc.io/doc/tools.jackson.core/jackson-core/3.1.8/tools.jackson.core/tools/jackson/core/json/JsonReadFeature.html) | `spring.jackson.json.read.<feature_name>` | `true`, `false` |
| [`JsonWriteFeature`](https://javadoc.io/doc/tools.jackson.core/jackson-core/3.1.8/tools.jackson.core/tools/jackson/core/json/JsonWriteFeature.html) | `spring.jackson.json.write.<feature_name>` | `true`, `false` |
| [`MapperFeature`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/MapperFeature.html) | `spring.jackson.mapper.<feature_name>` | `true`, `false` |
| [`SerializationFeature`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/SerializationFeature.html) | `spring.jackson.serialization.<feature_name>` | `true`, `false` |

例如，设置`spring.jackson.serialization.indent_output=true`可以美化打印输出（pretty print）。注意，由于[松散绑定](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.relaxed-binding)的使用，`indent_output`不必匹配对应的枚举常量`INDENT_OUTPUT`。

这种基于环境的配置应用于自动配置的 [`JsonMapper$Builder`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper$Builder.html) bean，并应用于使用该 builder 创建的任何 mapper，包括自动配置的 [`JsonMapper`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper.html) bean。

为了在处理以前使用 Jackson 2 的应用程序时简化迁移，可以将自动配置的 `JsonMapper` 配置为使用尽可能接近 Spring Boot 用于 Jackson 2 的默认值。要启用这些默认值，请将 `spring.jackson.use-jackson2-defaults` 设置为 `true`。

上下文的 [`JsonMapper$Builder`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper$Builder.html) 可以通过一个或多个 [`JsonMapperBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/autoconfigure/JsonMapperBuilderCustomizer.html) bean 来自定义。
这些 customizer bean 可以排序（Boot 自己的 customizer 顺序为 0），允许在 Boot 自定义之前和之后应用额外的自定义。
此外，builder 使用的 `JsonFactory` 以及它创建的 mapper 可以通过一个或多个 [`JsonFactoryBuilderCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/jackson/autoconfigure/JsonFactoryBuilderCustomizer.html) bean 来自定义。
还可以使用各种 `spring.jackson.factory` 属性来配置工厂。

任何 [`JacksonModule`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/JacksonModule.html) 类型的 bean 都会自动注册到自动配置的 [`JsonMapper$Builder`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper$Builder.html)，并应用于它创建的任何 [`JsonMapper`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper.html) 实例。
这提供了一种应用程序范围的机制，用于在向应用程序添加新功能时贡献自定义模块。

默认情况下，任何参与 Java `ServiceLoader` 机制的模块都会被找到并添加到自动配置的 [`JsonMapper$Builder`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper$Builder.html)。要禁用此行为，请将 `spring.jackson.find-and-add-modules` 设置为 `false`。

如果你想完全替换默认的 [`JsonMapper`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper.html)，可以定义该类型的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)，或者如果你更喜欢基于 builder 的方法，可以定义 [`JsonMapper$Builder`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper$Builder.html) [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)。
定义 [`JsonMapper`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper.html) bean 时，建议将其标记为 [`@Primary`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Primary.html)，因为它将替换的自动配置的 [`JsonMapper`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper.html) 是 [`@Primary`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Primary.html) 的。
请注意，无论哪种情况，这样做都会禁用 [`JsonMapper`](https://javadoc.io/doc/tools.jackson.core/jackson-databind/3.1.8/tools.jackson.databind/tools/jackson/databind/json/JsonMapper.html) 的所有自动配置。

如果你提供任何 [`JacksonJsonHttpMessageConverter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/converter/json/JacksonJsonHttpMessageConverter.html) 类型的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)，它们会替换 MVC 配置中的默认值。
你还可以声明 [`ServerHttpMessageConvertersCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/converter/autoconfigure/ServerHttpMessageConvertersCustomizer.html) bean 来添加转换器或覆盖特定的默认转换器，如 [HttpMessageConverters](/spring/spring-boot/reference/web/servlet#web.servlet.spring-mvc.message-converters) 中所述。

有关更多详情，请参阅[自定义 @ResponseBody 渲染](/spring/spring-boot/how-to/spring-mvc#howto.spring-mvc.customize-responsebody-rendering)部分和 [`WebMvcAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-webmvc/src/main/java/org/springframework/boot/webmvc/autoconfigure/WebMvcAutoConfiguration.java) 源代码。

## 自定义@ResponseBody渲染 {#howto.spring-mvc.customize-responsebody-rendering}

Spring 使用 [`HttpMessageConverters`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/converter/HttpMessageConverters.html) 来渲染 [`@ResponseBody`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/ResponseBody.html)（或来自 [`@RestController`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/RestController.html) 的响应）。
你可以通过在 Spring Boot 上下文中添加适当类型的 bean 来贡献额外的转换器。
如果你添加的 bean 是默认情况下本来就会包含的类型（例如用于 JSON 转换的 [`JacksonJsonHttpMessageConverter`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/http/converter/json/JacksonJsonHttpMessageConverter.html)），它会替换默认值。
要获得更多控制，请声明 [`ServerHttpMessageConvertersCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/converter/autoconfigure/ServerHttpMessageConvertersCustomizer.html) bean，它允许你选择是在默认转换器之前添加转换器还是覆盖特定的默认转换器。
客户端使用的转换器是单独配置的，使用 [`ClientHttpMessageConvertersCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/http/converter/autoconfigure/ClientHttpMessageConvertersCustomizer.html) bean。

与普通 MVC 用法一样，你提供的任何 [`WebMvcConfigurer`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/config/annotation/WebMvcConfigurer.html) bean 也可以通过覆盖 `configureMessageConverters` 方法来贡献转换器。
但是，与普通 MVC 不同，你只能提供你需要的额外转换器（因为 Spring Boot 使用相同的机制来贡献其默认值）。
最后，如果你通过提供自己的 [`@EnableWebMvc`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/config/annotation/EnableWebMvc.html) 配置来选择退出默认的 Spring Boot MVC 配置，你可以完全控制并使用 [`WebMvcConfigurationSupport`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/config/annotation/WebMvcConfigurationSupport.html) 的 `getMessageConverters` 手动完成所有操作。

更多详情可参考WebMvcAutoConfiguration源码。

## 处理Multipart文件上传 {#howto.spring-mvc.multipart-file-uploads}

Spring Boot 采用 servlet 5 [`Part`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/http/Part.html) API 来支持文件上传。
默认情况下，Spring Boot 配置 Spring MVC 每个文件最大 1MB，单个请求中文件数据最大 10MB。
你可以通过使用 [`MultipartProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/servlet/autoconfigure/MultipartProperties.html) 类中暴露的属性来覆盖这些值、中间数据存储的位置（例如 `/tmp` 目录）以及数据刷新到磁盘的阈值。
例如，如果你想指定文件大小不受限制，请将 `spring.servlet.multipart.max-file-size` 属性设置为 `-1`。

当你想要接收multipart编码文件数据作为Spring MVC控制器（controller）处理方法中被[`@RequestParam`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/RequestParam.html)注解的[`MultipartFile`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/multipart/MultipartFile.html)类型的参数时，multipart支持就非常有用了。

更多详情可参考MultipartAutoConfiguration源码。

::: info 注意
建议使用容器内置的 multipart 上传支持，而不是引入额外的依赖如 Apache Commons File Upload。
:::

## 关闭Spring MVC DispatcherServlet {#howto.spring-mvc.switch-off-dispatcherservlet}

默认情况下，所有内容都从应用程序的根目录（`/`）提供。
如果你想映射到不同的路径，可以按如下方式配置：

::: code-group
```properties [Properties]
spring.mvc.servlet.path=/mypath
```

```yaml [YAML]
spring:
  mvc:
    servlet:
      path: "/mypath"
```
:::

如果你有额外的 servlet，你可以为每个 servlet 声明一个 [`Servlet`](https://jakarta.ee/specifications/servlet/6.1/apidocs/jakarta.servlet/jakarta/servlet/Servlet.html) 或 [`ServletRegistrationBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/servlet/ServletRegistrationBean.html) 类型的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html)，Spring Boot 会将它们透明地注册到容器。
也可以使用 [`@ServletRegistration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/servlet/ServletRegistration.html) 作为基于注解的 [`ServletRegistrationBean`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/web/servlet/ServletRegistrationBean.html) 替代方案。
因为 servlet 是以这种方式注册的，它们可以映射到 [`DispatcherServlet`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/DispatcherServlet.html) 的子上下文而不调用它。

自己配置 [`DispatcherServletPath`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/autoconfigure/DispatcherServletPath.html) 是不常见的，但如果你确实需要这样做，还必须提供 [`DispatcherServletPath`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/autoconfigure/DispatcherServletPath.html) 类型的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 来提供自定义 [`DispatcherServlet`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/DispatcherServlet.html) 的路径。

## 关闭默认的MVC配置 {#howto.spring-mvc.switch-off-default-configuration}

完全控制MVC配置的最简单方式是提供你自己的被[`@EnableWebMvc`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/config/annotation/EnableWebMvc.html)注解的[`@Configuration`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Configuration.html)，这样所有的MVC配置都逃不出你的掌心。

## 自定义ViewResolvers {#howto.spring-mvc.customize-view-resolvers}

[`ViewResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/ViewResolver.html) 是 Spring MVC 的核心组件，它将 [`@Controller`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Controller.html) 中的视图名称转换为实际的 [`View`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/View.html) 实现。
请注意，视图解析器主要用于 UI 应用程序，而不是 REST 风格的服务（[`View`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/View.html) 不用于渲染 [`@ResponseBody`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/bind/annotation/ResponseBody.html)）。
有许多 [`ViewResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/ViewResolver.html) 实现可供选择，Spring 本身并不限定你应该使用哪些。
另一方面，Spring Boot 会根据它在类路径和应用程序上下文中找到的内容为你安装一个或两个。
[`DispatcherServlet`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/DispatcherServlet.html) 使用它在应用程序上下文中找到的所有解析器，依次尝试每个解析器直到获得结果。
如果你添加自己的解析器，你必须注意顺序以及你的解析器添加在哪个位置。

[`WebMvcAutoConfiguration`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/webmvc/autoconfigure/WebMvcAutoConfiguration.html) 将以下 [`ViewResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/ViewResolver.html) bean 添加到你的上下文：

- 名为 ‘defaultViewResolver’ 的 [`InternalResourceViewResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/view/InternalResourceViewResolver.html)。
  它定位可以使用 `DefaultServlet` 渲染的物理资源（包括静态资源和 JSP 页面，如果你使用它们）。
  它对视图名称应用前缀和后缀，然后在 servlet 上下文中查找具有该路径的物理资源（默认值都是空的，但可以通过 `spring.mvc.view.prefix` 和 `spring.mvc.view.suffix` 进行外部配置）。
  你可以通过提供相同类型的 bean 来覆盖它。
- 名为 ‘beanNameViewResolver’ 的 [`BeanNameViewResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/view/BeanNameViewResolver.html)。
  这是视图解析器链中的一个有用成员，它获取与正在解析的 [`View`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/View.html) 同名的任何 bean。
  不需要覆盖或替换它。
- 名为 ‘viewResolver’ 的 [`ContentNegotiatingViewResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/view/ContentNegotiatingViewResolver.html) 仅在实际存在 [`View`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/View.html) 类型的 bean 时才添加。
  这是一个复合解析器，委托给所有其他解析器并尝试找到与客户端发送的 ‘Accept’ HTTP 头匹配的结果。
  有一篇关于 [`ContentNegotiatingViewResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/view/ContentNegotiatingViewResolver.html) 的有用[博客](https://spring.io/blog/2013/06/03/content-negotiation-using-views)，你可能想学习以了解更多，你也可以查看源代码了解详情。
  你可以通过定义名为 ‘viewResolver’ 的 bean 来关闭自动配置的 [`ContentNegotiatingViewResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/view/ContentNegotiatingViewResolver.html)。
- 如果你使用 Thymeleaf，你还有一个名为 ‘thymeleafViewResolver’ 的 [`ThymeleafViewResolver`](https://www.thymeleaf.org/apidocs/thymeleaf-spring6/3.1.7.RELEASE/org/thymeleaf/spring6/view/ThymeleafViewResolver.html)。
  它通过在视图名称周围添加前缀和后缀来查找资源。
  前缀是 `spring.thymeleaf.prefix`，后缀是 `spring.thymeleaf.suffix`。
  前缀和后缀的默认值分别是 ‘classpath:/templates/’ 和 ‘.html’。
  你可以通过提供同名的 bean 来覆盖 [`ThymeleafViewResolver`](https://www.thymeleaf.org/apidocs/thymeleaf-spring6/3.1.7.RELEASE/org/thymeleaf/spring6/view/ThymeleafViewResolver.html)。
- 如果你使用 FreeMarker，你还有一个名为 ‘freeMarkerViewResolver’ 的 [`FreeMarkerViewResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/view/freemarker/FreeMarkerViewResolver.html)。
  它通过在视图名称周围添加前缀和后缀在加载器路径（外部化为 `spring.freemarker.templateLoaderPath`，默认值为 ‘classpath:/templates/’）中查找资源。
  前缀外部化为 `spring.freemarker.prefix`，后缀外部化为 `spring.freemarker.suffix`。
  前缀和后缀的默认值分别是空和 ‘.ftlh’。
  你可以通过提供同名的 bean 来覆盖 [`FreeMarkerViewResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/view/freemarker/FreeMarkerViewResolver.html)。
  可以通过定义 [`FreeMarkerVariablesCustomizer`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/freemarker/autoconfigure/FreeMarkerVariablesCustomizer.html) 类型的 bean 来自定义 FreeMarker 变量。
- 如果你使用 Groovy 模板（实际上，如果 `groovy-templates` 在你的类路径上），你还有一个名为 ‘groovyMarkupViewResolver’ 的 [`GroovyMarkupViewResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/view/groovy/GroovyMarkupViewResolver.html)。
  它通过在视图名称周围添加前缀和后缀（外部化为 `spring.groovy.template.prefix` 和 `spring.groovy.template.suffix`）在加载器路径中查找资源。
  前缀和后缀的默认值分别是 ‘classpath:/templates/’ 和 ‘.tpl’。
  你可以通过提供同名的 bean 来覆盖 [`GroovyMarkupViewResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/view/groovy/GroovyMarkupViewResolver.html)。
- 如果你使用 Mustache，你还有一个名为 ‘mustacheViewResolver’ 的 [`MustacheViewResolver`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/mustache/servlet/view/MustacheViewResolver.html)。
  它通过在视图名称周围添加前缀和后缀来查找资源。
  前缀是 `spring.mustache.prefix`，后缀是 `spring.mustache.suffix`。
  前缀和后缀的默认值分别是 ‘classpath:/templates/’ 和 ‘.mustache’。
  你可以通过提供同名的 bean 来覆盖 [`MustacheViewResolver`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/mustache/servlet/view/MustacheViewResolver.html)。

更多详情可参考以下部分：

- [`WebMvcAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-webmvc/src/main/java/org/springframework/boot/webmvc/autoconfigure/WebMvcAutoConfiguration.java)
- [`ThymeleafAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-thymeleaf/src/main/java/org/springframework/boot/thymeleaf/autoconfigure/ThymeleafAutoConfiguration.java)
- [`FreeMarkerAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-freemarker/src/main/java/org/springframework/boot/freemarker/autoconfigure/FreeMarkerAutoConfiguration.java)
- [`GroovyTemplateAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-groovy-templates/src/main/java/org/springframework/boot/groovy/template/autoconfigure/GroovyTemplateAutoConfiguration.java)

## 改变AuthenticationManager并添加用户账号 {#howto.spring-mvc.customize-whitelabel-error-page}

如果你在浏览器客户端遇到服务器错误，Spring Boot 会安装一个 ‘whitelabel’ 错误页面供你查看（消费 JSON 和其他媒体类型的机器客户端应该会看到带有正确错误代码的合理响应）。

::: info 注意
将 `spring.web.error.whitelabel.enabled` 设置为 `false` 可以关闭默认错误页面。
这样做会恢复你正在使用的 servlet 容器的默认值。
请注意，Spring Boot 仍然会尝试解析错误视图，所以你可能应该添加自己的错误页面而不是完全禁用它。
:::

用你自己的页面覆盖错误页面取决于你使用的模板技术。
例如，如果你使用 Thymeleaf，可以添加一个 `error.html` 模板。
如果你使用 FreeMarker，可以添加一个 `error.ftlh` 模板。
通常，你需要一个以 `error` 名称解析的 [`View`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/View.html)，或者一个处理 `/error` 路径的 [`@Controller`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/stereotype/Controller.html)。
除非你替换了某些默认配置，否则你应该在 [`ApplicationContext`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/ApplicationContext.html) 中找到一个 [`BeanNameViewResolver`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/web/servlet/view/BeanNameViewResolver.html)，所以一个名为 `error` 的 [`@Bean`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Bean.html) 是实现这一点的一种方式。
更多选项可参考 [`ErrorMvcAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-webmvc/src/main/java/org/springframework/boot/webmvc/autoconfigure/error/ErrorMvcAutoConfiguration.java)。

另请参阅[错误处理](/spring/spring-boot/reference/web/servlet#web.servlet.spring-mvc.error-handling)部分，了解如何在 servlet 容器中注册处理程序的详细信息。
