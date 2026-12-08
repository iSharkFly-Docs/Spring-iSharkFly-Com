# 构建 {#howto.hotswapping}

Spring Boot supports hot swapping.
This section answers questions about how it works.

## 生成构建信息 {#howto.hotswapping.reload-static-content}

There are several options for hot reloading.
The recommended approach is to use [`spring-boot-devtools`](/spring/spring-boot/reference/using/devtools), as it provides additional development-time features, such as support for fast application restarts as well as sensible development-time configuration (such as template caching).
Devtools works by monitoring the classpath for changes.
This means that static resource changes must be "built" for the change to take effect.
By default, this happens automatically in Eclipse when you save your changes.
In IntelliJ IDEA, the Make Project command triggers the necessary build.
Due to the [default restart exclusions](/spring/spring-boot/reference/using/devtools#using.devtools.restart.excluding-resources), changes to static resources do not trigger a restart of your application.
Alternatively, running in an IDE (especially with debugging on) is a good way to do development (all modern IDEs allow reloading of static resources and usually also allow hot-swapping of Java class changes).

Finally, the [Maven and Gradle plugins](/spring/spring-boot/build-tool-plugin/) can be configured (see the `addResources` property) to support running from the command line with reloading of static files directly from source.
You can use that with an external css/js compiler process if you are writing that code with higher-level tools.

## 生成Git信息 {#howto.hotswapping.reload-templates}

Most of the templating technologies supported by Spring Boot include a configuration option to disable caching (described later in this document).
If you use the `spring-boot-devtools` module, these properties are [automatically configured](/spring/spring-boot/reference/using/devtools#using.devtools.property-defaults) for you at development time.

### Thymeleaf Templates {#howto.hotswapping.reload-templates.thymeleaf}

If you use Thymeleaf, set `spring.thymeleaf.cache` to `false`.
See [`ThymeleafAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-thymeleaf/src/main/java/org/springframework/boot/thymeleaf/autoconfigure/ThymeleafAutoConfiguration.java) for other Thymeleaf customization options.

### FreeMarker Templates {#howto.hotswapping.reload-templates.freemarker}

If you use FreeMarker, set `spring.freemarker.cache` to `false`.
See [`FreeMarkerAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-freemarker/src/main/java/org/springframework/boot/freemarker/autoconfigure/FreeMarkerAutoConfiguration.java) for other FreeMarker customization options.

::: info NOTE
Template caching for FreeMarker is not supported with WebFlux.
:::

### Groovy Templates {#howto.hotswapping.reload-templates.groovy}

If you use Groovy templates, set `spring.groovy.template.cache` to `false`.
See [`GroovyTemplateAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-groovy-templates/src/main/java/org/springframework/boot/groovy/template/autoconfigure/GroovyTemplateAutoConfiguration.java) for other Groovy customization options.

## 自定义依赖版本 {#howto.hotswapping.fast-application-restarts}

The `spring-boot-devtools` module includes support for automatic application restarts.
While not as fast as technologies such as [JRebel](https://www.jrebel.com/products/jrebel) it is usually significantly faster than a “cold start”.
You should probably give it a try before investigating some of the more complex reload options discussed later in this document.

For more details, see the [Developer Tools](/spring/spring-boot/reference/using/devtools) section.

## 使用Maven创建可执行JAR {#howto.hotswapping.reload-java-classes-without-restarting}

Many modern IDEs (Eclipse, IntelliJ IDEA, and others) support hot swapping of bytecode.
Consequently, if you make a change that does not affect class or method signatures, it should reload cleanly with no side effects.
