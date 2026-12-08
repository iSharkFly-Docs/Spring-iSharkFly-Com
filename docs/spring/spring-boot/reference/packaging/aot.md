# JVM 的预先处理（AOT） {#packaging.aot}

使用 AOT 生成的初始化代码运行应用程序对启动时间有益。
首先，你需要确保正在构建的 jar 包含 AOT 生成的代码。

::: info 注意
AOT 缓存和 Spring 的 AOT 可以结合使用以进一步改善启动时间。
:::

对于 Maven，这意味着你应该使用 `-Pnative` 构建以激活 `native` profile：

```shell
$ mvn -Pnative package
```

对于 Gradle，你需要确保构建包含 `org.springframework.boot.aot` 插件。

当 JAR 构建完成后，使用 `spring.aot.enabled` 系统属性设置为 `true` 运行它。例如：

```shell
$ java -Dspring.aot.enabled=true -jar myapplication.jar

........ Starting AOT-processed MyApplication ...
```

请注意，使用预先处理有一些缺点。
它意味着以下限制：

- 类路径是固定的，在构建时完全定义

- 应用程序中定义的 bean 在运行时不能更改，这意味着：

  - Spring [`@Profile`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Profile.html) 注解和特定于 profile 的配置[有限制](/spring/spring-boot/how-to/aot#howto.aot.conditions)。
  - 不支持在创建 bean 时更改的属性（例如，[`@ConditionalOnProperty`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnProperty.html) 和 `.enabled` 属性）。

要了解有关预先处理的更多信息，请参阅[理解 Spring 预先处理](/spring/spring-boot/reference/packaging/native-image/introducing-graalvm-native-images#packaging.native-image.introducing-graalvm-native-images.understanding-aot-processing)部分。
