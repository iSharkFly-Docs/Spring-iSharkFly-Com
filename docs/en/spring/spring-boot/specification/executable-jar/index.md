# 可执行 Jar 格式 {#appendix.executable-jar}

`spring-boot-loader` 模块允许 Spring Boot 支持可执行 jar 和 war 文件。
如果你使用 Maven 插件或 Gradle 插件，可执行 jar 会自动生成，通常你不需要了解它们工作原理的细节。

如果你需要从不同的构建系统创建可执行 jar，或者你只是对底层技术感兴趣，本附录会提供一些背景知识。
