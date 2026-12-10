# 安装Spring Boot应用 {#howto.deployment.installing}

除了直接使用 `java -jar` 运行 Spring Boot 应用程序外，还可以将它们作为服务运行。

## 安装为Systemd服务 {#howto.deployment.installing.system-d}

`systemd` 是 System V init 系统的继任者，现在被许多现代 Linux 发行版使用。
Spring Boot 应用程序可以使用 `systemd` 的 'service' 脚本来启动。

假设你有一个打包为 uber jar 的 Spring Boot 应用程序位于 `/var/myapp`，要将其安装为 `systemd` 服务，请创建一个名为 `myapp.service` 的脚本并将其放置在 `/etc/systemd/system` 目录中。
以下脚本提供了一个示例：

```
[Unit]
Description=myapp
After=syslog.target network.target

[Service]
User=myapp
Group=myapp

Type=exec
ExecStart=/path/to/java/home/bin/java -jar /var/myapp/myapp.jar
WorkingDirectory=/var/myapp
SuccessExitStatus=143

[Install]
WantedBy=multi-user.target
```

::: warning 重要
请记住为你的应用程序更改 `Description`、`User`、`Group`、`ExecStart` 和 `WorkingDirectory` 字段。
:::

::: info 注意
`ExecStart` 字段不声明脚本操作命令，这意味着默认使用 `run` 命令。
:::

运行应用程序的用户、PID 文件和控制台日志文件由 `systemd` 本身管理，因此必须使用 'service' 脚本中的适当字段进行配置。
有关更多详细信息，请参阅 [service unit 配置手册页](https://www.freedesktop.org/software/systemd/man/systemd.service.html)。

使用以下命令标识应用自动在系统boot上启动：

```shell
$ systemctl enable myapp.service
```

运行 `man systemctl` 获取更多详细信息。

## Microsoft Windows服务 {#howto.deployment.installing.windows-services}

Spring Boot 应用程序可以使用 [`winsw`](https://github.com/kohsuke/winsw) 作为 Windows 服务启动。

一个（[单独维护的示例](https://github.com/snicoll/spring-boot-daemon)）逐步描述了如何为你的 Spring Boot 应用程序创建 Windows 服务。
