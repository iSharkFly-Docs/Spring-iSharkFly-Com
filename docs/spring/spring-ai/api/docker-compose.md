# Docker Compose {#docker-compose}

Spring AI 提供 Spring Boot 自动配置，用于建立与通过 Docker Compose 运行的模型服务或向量存储的连接。要启用它，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-spring-boot-docker-compose</artifactId>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-spring-boot-docker-compose'
}
```

::: tip 提示
参考 [依赖管理](/spring/spring-ai/getting-started#dependency-management) 章节将 Spring AI BOM 添加到您的构建文件中。
:::

## 服务连接 {#service-connections}

`spring-ai-spring-boot-docker-compose` 模块提供以下服务连接工厂：

|   |   |
| --- | --- |
| Connection Details | Matched on |
| `AwsOpenSearchConnectionDetails` | 名为 `localstack/localstack` 的容器 |
| `ChromaConnectionDetails` | 名为 `chromadb/chroma`、`ghcr.io/chroma-core/chroma` 的容器 |
| `MilvusServiceClientConnectionDetails` | 名为 `milvusdb/milvus` 的容器 |
| `OllamaConnectionDetails` | 名为 `ollama/ollama` 的容器 |
| `OpenSearchConnectionDetails` | 名为 `opensearchproject/opensearch` 的容器 |
| `QdrantConnectionDetails` | 名为 `qdrant/qdrant` 的容器 |
| `TypesenseConnectionDetails` | 名为 `typesense/typesense` 的容器 |
| `WeaviateConnectionDetails` | 名为 `semitechnologies/weaviate`、`cr.weaviate.io/semitechnologies/weaviate` 的容器 |
| `McpSseClientConnectionDetails` | 名为 `docker/mcp-gateway` 的容器 |

Spring Boot 模块 `spring-boot-docker-compose` 提供了更多服务连接。请参阅 [Docker Compose Support](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose) 文档页面获取完整列表。
