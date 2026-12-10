# Testcontainers {#testcontainers}

Spring AI 提供 Spring Boot 自动配置，用于建立与通过 Testcontainers 运行的模型服务或向量存储的连接。要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-spring-boot-testcontainers</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-spring-boot-testcontainers'
}
```

::: tip 提示
参考 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 章节将 Spring AI BOM 添加到您的构建文件中。
:::

## 服务连接 {#service-connections}

`spring-ai-spring-boot-testcontainers` 模块提供以下服务连接工厂：

| Connection Details | Matched on |
| --- | --- |
| `AwsOpenSearchConnectionDetails` | `LocalStackContainer` 类型的容器 |
| `ChromaConnectionDetails` | `ChromaDBContainer` 类型的容器 |
| `McpSseClientConnectionDetails` | `DockerMcpGatewayContainer` 类型的容器 |
| `MilvusServiceClientConnectionDetails` | `MilvusContainer` 类型的容器 |
| `OllamaConnectionDetails` | `OllamaContainer` 类型的容器 |
| `OpenSearchConnectionDetails` | `OpenSearchContainer` 类型的容器 |
| `QdrantConnectionDetails` | `QdrantContainer` 类型的容器 |
| `TypesenseConnectionDetails` | `TypesenseContainer` 类型的容器 |
| `WeaviateConnectionDetails` | `WeaviateContainer` 类型的容器 |

Spring Boot 模块 `spring-boot-testcontainers` 提供了更多服务连接。请参阅 [Testcontainers Service Connections](https://docs.spring.io/spring-boot/reference/testing/testcontainers.html#testing.testcontainers.service-connections) 文档页面获取完整列表。
