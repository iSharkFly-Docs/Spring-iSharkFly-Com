# Dockerfiles {#packaging.container-images.dockerfiles}

虽然可以仅通过在 `Dockerfile` 中添加几行代码将 Spring Boot uber jar 转换为 Docker 镜像，但使用[分层功能](/spring/spring-boot/reference/packaging/container-images/efficient-images#packaging.container-images.efficient-images.layering)将产生优化的镜像。
当您创建包含层索引文件的 jar 时，`spring-boot-jarmode-tools` jar 将作为依赖项添加到您的 jar 中。
将此 jar 放在类路径上后，您可以以特殊模式启动应用程序，该模式允许引导代码运行与应用程序完全不同的内容，例如提取层的操作。

以下是使用 `tools` jar 模式启动 jar 的方法：

```shell
$ java -Djarmode=tools -jar my-app.jar
```

这将提供以下输出：

```
Usage:
  java -Djarmode=tools -jar my-app.jar

Available commands:
  extract      Extract the contents from the jar
  list-layers  List layers from the jar that can be extracted
  help         Help about any command
```

`extract` 命令可用于轻松地将应用程序拆分为要添加到 `Dockerfile` 的层。
以下是使用 `jarmode` 的 `Dockerfile` 示例。

```dockerfile
# Perform the extraction in a separate builder container
FROM bellsoft/liberica-openjre-debian:25-cds AS builder
WORKDIR /builder

# This points to the built jar file in the target folder
# Adjust this to 'build/libs/*.jar' if you're using Gradle
ARG JAR_FILE=target/*.jar

# Copy the jar file to the working directory and rename it to application.jar
COPY ${JAR_FILE} application.jar

# Extract the jar file using an efficient layout
RUN java -Djarmode=tools -jar application.jar extract --layers --destination extracted

# This is the runtime container
FROM bellsoft/liberica-openjre-debian:25-cds
WORKDIR /application

# Copy the extracted jar contents from the builder container into the working directory in the runtime container
# Every copy step creates a new docker layer
# This allows docker to only pull the changes it really needs
COPY --from=builder /builder/extracted/dependencies/ ./
COPY --from=builder /builder/extracted/spring-boot-loader/ ./
COPY --from=builder /builder/extracted/snapshot-dependencies/ ./
COPY --from=builder /builder/extracted/application/ ./
# Start the application jar - this is not the uber jar used by the builder
# This jar only contains application code and references to the extracted jar files
# This layout is efficient to start up and AOT cache (and CDS) friendly
ENTRYPOINT ["java", "-jar", "application.jar"]
```

假设上述 `Dockerfile` 位于当前目录中，您可以使用 `docker build .` 构建 Docker 镜像，或者可选地指定应用程序 jar 的路径，如以下示例所示：

```shell
$ docker build --build-arg JAR_FILE=path/to/myapp.jar .
```

这是一个多阶段 `Dockerfile`。
构建器阶段提取稍后需要的目录。
每个 `COPY` 命令都与 jarmode 提取的层相关。

当然，`Dockerfile` 可以在不使用 `jarmode` 的情况下编写。
您可以使用 `unzip` 和 `mv` 的某种组合将内容移动到正确的层，但 `jarmode` 简化了这一过程。
此外，`jarmode` 创建的布局开箱即用地对 AOT cache（和 CDS）友好。

## AOT cache {#packaging.container-images.dockerfiles.aot-cache}

如果您使用 Java 25 或更高版本，并希望额外启用 [AOT cache](/spring/spring-boot/reference/packaging/aot-cache#packaging.aot-cache.aot-cache)，可以使用此 `Dockerfile`：

```dockerfile
# Perform the extraction in a separate builder container
FROM bellsoft/liberica-openjre-debian:25-cds AS builder
WORKDIR /builder

# This points to the built jar file in the target folder
# Adjust this to 'build/libs/*.jar' if you're using Gradle
ARG JAR_FILE=target/*.jar

# Copy the jar file to the working directory and rename it to application.jar
COPY ${JAR_FILE} application.jar

# Extract the jar file using an efficient layout
RUN java -Djarmode=tools -jar application.jar extract --layers --destination extracted

# This is the runtime container
FROM bellsoft/liberica-openjre-debian:25-cds
WORKDIR /application

# Copy the extracted jar contents from the builder container into the working directory in the runtime container
# Every copy step creates a new docker layer
# This allows docker to only pull the changes it really needs
COPY --from=builder /builder/extracted/dependencies/ ./
COPY --from=builder /builder/extracted/spring-boot-loader/ ./
COPY --from=builder /builder/extracted/snapshot-dependencies/ ./
COPY --from=builder /builder/extracted/application/ ./

# Execute the AOT cache training run
RUN java -XX:AOTCacheOutput=app.aot -Dspring.context.exit=onRefresh -jar application.jar

# Start the application jar with AOT cache enabled - this is not the uber jar used by the builder
# This jar only contains application code and references to the extracted jar files
# This layout is efficient to start up and AOT cache friendly
ENTRYPOINT ["java", "-XX:AOTCache=app.aot", "-jar", "application.jar"]
```

这与上面的 `Dockerfile` 基本相同。
作为最后的步骤，它通过执行训练运行来创建 AOT cache 文件，并将 AOT cache 参数传递给 `java -jar`。

## CDS {#packaging.container-images.dockerfiles.cds}

::: info 注意
如果您使用 Java 24 或更高版本，请使用 AOT cache 而不是 CDS。
:::

如果您想额外启用 [CDS](/spring/spring-boot/reference/packaging/aot-cache#packaging.aot-cache.cds)，可以使用此 `Dockerfile`：

```dockerfile
# Perform the extraction in a separate builder container
FROM bellsoft/liberica-openjre-debian:25-cds AS builder
WORKDIR /builder

# This points to the built jar file in the target folder
# Adjust this to 'build/libs/*.jar' if you're using Gradle
ARG JAR_FILE=target/*.jar

# Copy the jar file to the working directory and rename it to application.jar
COPY ${JAR_FILE} application.jar

# Extract the jar file using an efficient layout
RUN java -Djarmode=tools -jar application.jar extract --layers --destination extracted

# This is the runtime container
FROM bellsoft/liberica-openjre-debian:25-cds
WORKDIR /application

# Copy the extracted jar contents from the builder container into the working directory in the runtime container
# Every copy step creates a new docker layer
# This allows docker to only pull the changes it really needs
COPY --from=builder /builder/extracted/dependencies/ ./
COPY --from=builder /builder/extracted/spring-boot-loader/ ./
COPY --from=builder /builder/extracted/snapshot-dependencies/ ./
COPY --from=builder /builder/extracted/application/ ./

# Execute the CDS training run
RUN java -XX:ArchiveClassesAtExit=application.jsa -Dspring.context.exit=onRefresh -jar application.jar

# Start the application jar with CDS enabled - this is not the uber jar used by the builder
# This jar only contains application code and references to the extracted jar files
# This layout is efficient to start up and CDS friendly
ENTRYPOINT ["java", "-XX:SharedArchiveFile=application.jsa", "-jar", "application.jar"]
```

这与上面的 `Dockerfile` 基本相同。
作为最后的步骤，它通过执行训练运行来创建 CDS 存档，并将 CDS 参数传递给 `java -jar`。

::: info 注意
如果您使用 Java 25 或更高版本，我们建议使用 AOT cache 而不是 CDS。
:::
