# JVM 的检查点和恢复 {#packaging.checkpoint-restore}

[Coordinated Restore at Checkpoint](https://wiki.openjdk.org/display/crac/Main)（CRaC）是一个 OpenJDK 项目，它定义了一个新的 Java API，允许你在 HotSpot JVM 上对应用程序进行检查点和恢复。
它基于 [CRIU](https://github.com/checkpoint-restore/criu)，一个在 Linux 上实现检查点/恢复功能的项目。

原理如下：你几乎像往常一样启动应用程序，但使用支持 CRaC 的 JDK 版本，如 [BellSoft Liberica JDK with CRaC](https://bell-sw.com/pages/downloads/?package=jdk-crac) 或 [Azul Zulu JDK with CRaC](https://www.azul.com/downloads/?package=jdk-crac#zulu)。
然后在某个时刻，可能是在通过执行所有常见代码路径来预热 JVM 的一些工作负载之后，你使用 API 调用、`jcmd` 命令、HTTP 端点或其他机制触发检查点。

然后将运行中的 JVM 的内存表示（包括其预热状态）序列化到磁盘，允许在稍后的某个时间点快速恢复，可能是在具有类似操作系统和 CPU 架构的另一台机器上。
恢复的进程保留 HotSpot JVM 的所有功能，包括运行时进一步的 JIT 优化。

基于 Spring Framework 提供的基础，Spring Boot 提供了对应用程序检查点和恢复的支持，并开箱即用地管理资源的生命周期，如套接字、文件和线程池（[在有限范围内](https://github.com/spring-projects/spring-lifecycle-smoke-tests/blob/ci/STATUS.adoc)）。
其他依赖项以及可能处理此类资源的应用程序代码需要额外的生命周期管理。

你可以在 [Spring Framework JVM 检查点恢复支持文档](https://docs.spring.io/spring-framework/reference/7.0/integration/checkpoint-restore.html)中找到有关两种支持模式（"按需检查点/恢复运行中的应用程序"和"启动时自动检查点/恢复"）、如何启用检查点和恢复支持以及一些指南的更多详情。
