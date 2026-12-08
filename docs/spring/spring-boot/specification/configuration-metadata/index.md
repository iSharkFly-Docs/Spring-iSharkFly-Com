# 配置元数据 {#appendix.configuration-metadata}

Spring Boot jar 包含提供所有支持的配置属性详细信息的元数据文件。
这些文件旨在让 IDE 开发人员在用户处理 `application.properties` 或 `application.yaml` 文件时提供上下文帮助和"代码补全"。

大部分元数据文件是在编译时通过处理所有使用 [`@ConfigurationProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/context/properties/ConfigurationProperties.html) 注解的项目自动生成的。
对于边缘情况或更高级的用例，可以[获取外部类型的元数据](/spring/spring-boot/specification/configuration-metadata/annotation-processor#appendix.configuration-metadata.annotation-processor.automatic-metadata-generation.source)或[手动编写部分元数据](/spring/spring-boot/specification/configuration-metadata/annotation-processor#appendix.configuration-metadata.annotation-processor.adding-additional-metadata)。
