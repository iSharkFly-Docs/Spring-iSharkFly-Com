# Deprecated Application Properties {#appendix.deprecated-application-properties}

The following deprecated properties can be specified inside your `application.properties` file, inside your `application.yaml` file, or as command line switches.
Support for these properties will be removed in a future release and you should migrate away from them.

:::: tip TIP
Spring Boot includes a useful `spring-boot-properties-migrator` tool to help you migrate away from deprecated properties.
To use the property migrator tool, add the following dependency to your project:

::: code-group
```xml [Maven]
<dependency>
	<groupId>org.springframework.boot</groupId>
	<artifactId>spring-boot-properties-migrator</artifactId>
	<scope>runtime</scope>
</dependency>
```

```gradle [Gradle]
runtimeOnly("org.springframework.boot:spring-boot-properties-migrator")
```
:::

Once added as a dependency to your project, the tool will not only analyze your application’s environment and print diagnostics at startup, but also temporarily migrate properties at runtime for you.

Remember to remove the dependency when your migration is complete.
::::

::: info NOTE
The rest of this page is generated when Spring Boot builds its documentation and is not part of the source repository. See [the published page](https://docs.spring.io/spring-boot/4.1/appendix/deprecated-application-properties/.html) for the complete content.
:::
