# 安装Spring Boot应用 {#howto.deployment.installing}

In addition to running Spring Boot applications by using `java -jar` directly, it is also possible to run them as services.

## 安装为Systemd服务 {#howto.deployment.installing.system-d}

`systemd` is the successor of the System V init system and is now being used by many modern Linux distributions.
Spring Boot applications can be launched by using `systemd` ‘service’ scripts.

Assuming that you have a Spring Boot application packaged as an uber jar in `/var/myapp`, to install it as a `systemd` service, create a script named `myapp.service` and place it in `/etc/systemd/system` directory.
The following script offers an example:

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

::: warning IMPORTANT
Remember to change the `Description`, `User`, `Group`, `ExecStart` and `WorkingDirectory` fields for your application.
:::

::: info NOTE
The `ExecStart` field does not declare the script action command, which means that the `run` command is used by default.
:::

The user that runs the application, the PID file, and the console log file are managed by `systemd` itself and therefore must be configured by using appropriate fields in the ‘service’ script.
Consult the [service unit configuration man page](https://www.freedesktop.org/software/systemd/man/systemd.service.html) for more details.

使用以下命令标识应用自动在系统boot上启动：

```shell
$ systemctl enable myapp.service
```

Run `man systemctl` for more details.

## Microsoft Windows服务 {#howto.deployment.installing.windows-services}

A Spring Boot application can be started as a Windows service by using [`winsw`](https://github.com/kohsuke/winsw).

A ([separately maintained sample](https://github.com/snicoll/spring-boot-daemon)) describes step-by-step how you can create a Windows service for your Spring Boot application.
