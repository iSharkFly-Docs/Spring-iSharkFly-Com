# 预先处理（AOT） {#howto.aot}

当人们使用 Spring Boot 应用程序的预先处理（AOT）时，经常会出现许多问题。
本节解答这些问题。

## 条件 {#howto.aot.conditions}

预先处理优化应用程序，并在构建时根据环境评估 [`@Conditional`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/context/annotation/Conditional.html) 注解。
[Profiles](/spring/spring-boot/reference/features/profiles) 是通过条件实现的，因此也会受到影响。

如果你希望在预先优化的应用程序中基于条件创建 bean，你必须在构建应用程序时设置环境。
在构建时预先处理期间创建的 bean 在运行应用程序时始终会被创建，且无法关闭。
为此，你可以设置在构建应用程序时应使用的 profiles。

对于 Maven，这可以通过设置 `spring-boot-maven-plugin:process-aot` 执行的 `profiles` 配置来实现：

```xml
<profile>
    <id>native</id>
    <build>
        <pluginManagement>
            <plugins>
                <plugin>
                    <groupId>org.springframework.boot</groupId>
                    <artifactId>spring-boot-maven-plugin</artifactId>
                    <executions>
                        <execution>
                            <id>process-aot</id>
                            <configuration>
                                <profiles>profile-a,profile-b</profiles>
                            </configuration>
                        </execution>
                    </executions>
                </plugin>
            </plugins>
        </pluginManagement>
    </build>
</profile>
```

对于 Gradle，你需要配置 `ProcessAot` 任务：

```gradle
tasks.withType(org.springframework.boot.gradle.tasks.aot.ProcessAot).configureEach {
    args('--spring.profiles.active=profile-a,profile-b')
}
```

在运行预先优化的应用程序时，仅更改不影响条件的配置属性的 profiles 不受限制地支持。
