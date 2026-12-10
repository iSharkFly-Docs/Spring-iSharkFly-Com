# 热交换 {#howto.hotswapping}

Spring Boot 支持热交换。
本节回答关于它如何工作的问题。

## 重新加载静态内容 {#howto.hotswapping.reload-static-content}

有几个热重载选项。
推荐的方法是使用 [`spring-boot-devtools`](/spring/spring-boot/reference/using/devtools)，因为它提供了额外的开发时功能，如支持快速应用程序重启以及合理的开发时配置（如模板缓存）。
Devtools 通过监控类路径的变化来工作。
这意味着必须"构建"静态资源更改才能使更改生效。
默认情况下，在 Eclipse 中保存更改时会自动发生这种情况。
在 IntelliJ IDEA 中，Make Project 命令会触发必要的构建。
由于[默认重启排除](/spring/spring-boot/reference/using/devtools#using.devtools.restart.excluding-resources)，静态资源的更改不会触发应用程序重启。
或者，在 IDE 中运行（特别是开启调试时）是进行开发的好方法（所有现代 IDE 都允许重新加载静态资源，通常也允许热交换 Java 类更改）。

最后，可以配置 [Maven 和 Gradle 插件](/spring/spring-boot/build-tool-plugin/)（参见 `addResources` 属性）来支持从命令行运行，并直接从源重新加载静态文件。
如果你使用更高级的工具编写代码，可以将其与外部 css/js 编译器进程一起使用。

## 重新加载模板 {#howto.hotswapping.reload-templates}

Spring Boot 支持的大多数模板技术都包含禁用缓存的配置选项（本文档稍后会描述）。
如果你使用 `spring-boot-devtools` 模块，这些属性会在开发时为你[自动配置](/spring/spring-boot/reference/using/devtools#using.devtools.property-defaults)。

### Thymeleaf 模板 {#howto.hotswapping.reload-templates.thymeleaf}

如果你使用 Thymeleaf，请将 `spring.thymeleaf.cache` 设置为 `false`。
有关其他 Thymeleaf 自定义选项，请参阅 [`ThymeleafAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-thymeleaf/src/main/java/org/springframework/boot/thymeleaf/autoconfigure/ThymeleafAutoConfiguration.java)。

### FreeMarker 模板 {#howto.hotswapping.reload-templates.freemarker}

如果你使用 FreeMarker，请将 `spring.freemarker.cache` 设置为 `false`。
有关其他 FreeMarker 自定义选项，请参阅 [`FreeMarkerAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-freemarker/src/main/java/org/springframework/boot/freemarker/autoconfigure/FreeMarkerAutoConfiguration.java)。

::: info 注意
FreeMarker 的模板缓存在 WebFlux 中不受支持。
:::

### Groovy 模板 {#howto.hotswapping.reload-templates.groovy}

如果你使用 Groovy 模板，请将 `spring.groovy.template.cache` 设置为 `false`。
有关其他 Groovy 自定义选项，请参阅 [`GroovyTemplateAutoConfiguration`](https://github.com/spring-projects/spring-boot/tree/v4.1.3/module/spring-boot-groovy-templates/src/main/java/org/springframework/boot/groovy/template/autoconfigure/GroovyTemplateAutoConfiguration.java)。

## 快速应用程序重启 {#howto.hotswapping.fast-application-restarts}

`spring-boot-devtools` 模块包含对自动应用程序重启的支持。
虽然不如 [JRebel](https://www.jrebel.com/products/jrebel) 等技术快，但通常比”冷启动”快得多。
在研究本文档稍后讨论的一些更复杂的重载选项之前，你可能应该先试试它。

有关更多详情，请参阅[开发者工具](/spring/spring-boot/reference/using/devtools)部分。

## 在不重启的情况下重新加载 Java 类 {#howto.hotswapping.reload-java-classes-without-restarting}

许多现代 IDE（Eclipse、IntelliJ IDEA 等）支持字节码热交换。
因此，如果你进行的更改不影响类或方法签名，它应该可以干净地重新加载而没有副作用。
