# 部署到云端 {#howto.deployment.cloud}

对于大多数流行云PaaS（平台即服务）提供商，Spring Boot的可执行jars就是为它们准备的。这些提供商往往要求你自己提供容器，它们只负责管理应用的进程（不特别针对Java应用程序），所以它们需要一些中间层来将你的应用适配到云概念中的一个运行进程。

两个流行的云提供商，Heroku和Cloud Foundry，采取一个打包（'buildpack'）方法。为了启动你的应用程序，不管需要什么，buildpack都会将它们打包到你的部署代码：它可能是一个JDK和一个java调用，也可能是一个内嵌的webserver，或者是一个成熟的应用服务器。buildpack是可插拔的，但你最好尽可能少的对它进行自定义设置。这可以减少不受你控制的功能范围，最小化部署和生产环境的发散。

理想情况下，你的应用就像一个Spring Boot可执行jar，所有运行需要的东西都打包到它内部。

本章节我们将看到在"Getting Started"章节开发的简单应用是怎么在云端运行的。

## 安全注意事项 {#howto.deployment.cloud.security}

只有当应用程序从受信任的HTTP代理接收流量，并且只能从受信任的网络直接访问时，才应启用对[转发头](/spring/spring-boot/how-to/webserver#howto.webserver.use-behind-a-proxy-server)的支持。
在云平台上运行时，转发头会自动启用。
这基于平台会确保各个应用实例只能从受信任的网络直接访问的假设。
如果你的特定平台不是这种情况，请将`server.forward-headers-strategy`设置为`none`。

## Cloud Foundry {#howto.deployment.cloud.cloud-foundry}

如果不指定其他打包方式，Cloud Foundry会启用它提供的默认打包方式。Cloud Foundry的[Java buildpack](https://github.com/cloudfoundry/java-buildpack)对Spring应用有出色的支持，包括Spring Boot。你可以部署独立的可执行jar应用，也可以部署传统的`.war`形式的应用。

一旦你构建应用（比如，使用`mvn clean package`）并[安装`cf`命令行工具](https://docs.cloudfoundry.org/cf-cli/install-go-cli.html)，你可以使用下面的`cf push`命令（将路径指向你编译后的`.jar`）来部署应用。在发布应用前，确保[你已登陆cf命令行客户端](https://docs.cloudfoundry.org/cf-cli/getting-started.html#login)。

```shell
$ cf push acloudyspringtime -p target/demo-0.0.1-SNAPSHOT.jar
```

::: info 注意
在上面的示例中，我们用`acloudyspringtime`替代你给`cf`作为应用名称的任何值。
:::

查看[`cf push`文档](http://docs.cloudfoundry.org/devguide/installcf/whats-new-v6.html#push)获取更多可选项。如果相同目录下存在[manifest.yml](http://docs.cloudfoundry.org/devguide/deploy-apps/manifest.html)，Cloud Foundry会使用它。

此时，`cf`开始上传你的应用，产生类似以下示例的输出：

```
Uploading acloudyspringtime... OK
Preparing to start acloudyspringtime... OK
-----> Downloaded app package (398.9M)
-----> Java Buildpack Version: v3.12 (offline) | https://github.com/cloudfoundry/java-buildpack.git#6f25b7e
-----> Downloading Open Jdk JRE
       Expanding Open Jdk JRE to .java-buildpack/open_jdk_jre (1.6s)
-----> Downloading Open JDK Like Memory Calculator 2.0.2_RELEASE from https://java-buildpack.cloudfoundry.org/memory-calculator/trusty/x86_64/memory-calculator-2.0.2_RELEASE.tar.gz (found in cache)
       Memory Settings: -Xss349K -Xmx681574K -XX:MaxMetaspaceSize=104857K -Xms681574K -XX:MetaspaceSize=104857K
-----> Downloading Container Certificate Trust Store 1.0.0_RELEASE from https://java-buildpack.cloudfoundry.org/container-certificate-trust-store/container-certificate-trust-store-1.0.0_RELEASE.jar (found in cache)
       Adding certificates to .java-buildpack/container_certificate_trust_store/truststore.jks (0.6s)
-----> Downloading Spring Auto Reconfiguration 1.10.0_RELEASE from https://java-buildpack.cloudfoundry.org/auto-reconfiguration/auto-reconfiguration-1.10.0_RELEASE.jar (found in cache)
Checking status of app 'acloudyspringtime'...
  0 of 1 instances running (1 starting)
  ...
  0 of 1 instances running (1 starting)
  ...
  0 of 1 instances running (1 starting)
  ...
  1 of 1 instances running (1 running)

App started
```

恭喜！应用现在处于运行状态！

应用启动后，你可以使用`cf apps`命令来验证已部署应用的状态，如以下示例所示：

```shell
$ cf apps
Getting applications in ...
OK

name                 requested state   instances   memory   disk   urls
...
acloudyspringtime    started           1/1         512M     1G     acloudyspringtime.cfapps.io
...
```

一旦Cloud Foundry确认你的应用已部署，你应该能够在给定的URI上找到该应用。
在上面的示例中，你可以在`\https://acloudyspringtime.cfapps.io/`找到它。

### 绑定服务 {#howto.deployment.cloud.cloud-foundry.binding-to-services}

默认情况下，运行应用的元数据和服务连接信息被暴露为应用的环境变量（比如`$VCAP_SERVICES`），采用这种架构的原因是因为Cloud Foundry多语言特性（任何语言和平台都支持作为buildpack），进程级别的环境变量是语言无关（language agnostic）的。

环境变量并不总是有利于设计最简单的API，所以Spring Boot自动提取它们，然后将这些数据导入能够通过Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)抽象访问的属性里：

::: code-group
```java [Java]
import org.springframework.context.EnvironmentAware;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

@Component
public class MyBean implements EnvironmentAware {

	@SuppressWarnings("unused")
	private String instanceId;

	@Override
	public void setEnvironment(Environment environment) {
		this.instanceId = environment.getProperty("vcap.application.instance_id");
	}

	// ...

}
```

```kotlin [Kotlin]
import org.springframework.context.EnvironmentAware
import org.springframework.core.env.Environment
import org.springframework.stereotype.Component

@Component
class MyBean : EnvironmentAware {

	private var instanceId: String? = null

	override fun setEnvironment(environment: Environment) {
		instanceId = environment.getProperty("vcap.application.instance_id")
	}

	// ...

}
```
:::

所有Cloud Foundry属性都以`vcap`为前缀。
你可以使用`vcap`属性来访问应用信息（如应用的公共URL）和服务信息（如数据库凭据）。
查看[`CloudFoundryVcapEnvironmentPostProcessor`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/cloud/CloudFoundryVcapEnvironmentPostProcessor.html) API文档获取完整详情。

::: tip 提示
[Java CFEnv](https://github.com/pivotal-cf/java-cfenv/)项目更适合配置DataSource等任务。
:::

## Kubernetes {#howto.deployment.cloud.kubernetes}

Spring Boot通过检查环境中的`"*_SERVICE_HOST"`和`"*_SERVICE_PORT"`变量来自动检测Kubernetes部署环境。
你可以使用`spring.main.cloud-platform`配置属性覆盖此检测。

Spring Boot帮助你[管理应用的状态](/spring/spring-boot/reference/features/spring-application#features.spring-application.application-availability)并使用[Actuator的HTTP Kubernetes探针](/spring/spring-boot/reference/actuator/endpoints#actuator.endpoints.kubernetes-probes)导出它。

### Kubernetes容器生命周期 {#howto.deployment.cloud.kubernetes.container-lifecycle}

当Kubernetes删除应用实例时，关闭过程涉及多个子系统并发执行：关闭钩子、注销服务、从负载均衡器中移除实例......
由于此关闭处理是并行发生的（以及分布式系统的特性），存在一个时间窗口，在此期间流量可能被路由到已经开始关闭处理的Pod。

你可以在preStop处理程序中配置一个sleep执行来避免请求被路由到已经开始关闭的Pod。
这个sleep应该足够长以使新请求停止被路由到该Pod，其持续时间因部署而异。
延迟时间应该至少与处理正在进行的请求所需的最长时间一样长。
你不应该仅依赖Spring Boot的优雅关闭周期，因为在应用关闭期间平台将无法获取任何存活数据。

如果你使用的是Kubernetes 1.32或更高版本，可以在Pod的配置文件中使用PodSpec配置preStop处理程序，如下所示：

```yaml
spec:
  containers:
  - name: "example-container"
    image: "example-image"
    lifecycle:
      preStop:
        sleep:
          seconds: 10
```

如果你还没有使用Kubernetes 1.32，可以使用`exec`命令来调用`sleep`。

```yaml
spec:
  containers:
  - name: "example-container"
    image: "example-image"
    lifecycle:
      preStop:
        exec:
          command: ["sh", "-c", "sleep 10"]
```

::: info 注意
容器需要有一个shell才能使此方法生效。
:::

一旦pre-stop钩子完成，SIGTERM将被发送到容器，[优雅关闭](/spring/spring-boot/reference/web/graceful-shutdown)将开始，允许任何剩余的正在进行的请求完成。

::: info 注意
当Kubernetes向Pod发送SIGTERM信号时，它会等待一个指定的时间，称为终止宽限期（默认为30秒）。
如果容器在宽限期后仍在运行，它们将收到SIGKILL信号并被强制移除。
如果Pod关闭时间超过30秒（可能是因为你增加了`spring.lifecycle.timeout-per-shutdown-phase`），请确保通过在Pod YAML中设置`terminationGracePeriodSeconds`选项来增加终止宽限期。
:::

## Heroku {#howto.deployment.cloud.heroku}

Heroku是另外一个流行的Paas平台，你可以提供一个`Procfile`来定义Heroku的构建过程，它提供部署应用所需的指令。Heroku为Java应用分配一个端口，确保能够路由到外部URI。

你必须配置你的应用监听正确的端口，下面是用于我们的starter REST应用的`Procfile`：

```
web: java -Dserver.port=$PORT -jar target/demo-0.0.1-SNAPSHOT.jar
```

Spring Boot使`-D`参数作为可从Spring [`Environment`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/core/env/Environment.html)实例访问的属性可用。
`server.port`配置属性被传递给嵌入式Tomcat或Jetty实例，然后在启动时使用该端口。
`$PORT`环境变量由Heroku PaaS分配给我们。

这就是你需要做的所有内容，对于Heroku部署来说，经常做的工作就是使用`git push`将代码推送到生产环境。

```shell
$ git push heroku main
```

这将产生以下结果：

```
Initializing repository, done.
Counting objects: 95, done.
Delta compression using up to 8 threads.
Compressing objects: 100% (78/78), done.
Writing objects: 100% (95/95), 8.66 MiB | 606.00 KiB/s, done.
Total 95 (delta 31), reused 0 (delta 0)

-----> Java app detected
-----> Installing OpenJDK... done
-----> Installing Maven... done
-----> Installing settings.xml... done
-----> Executing: mvn -B -DskipTests=true clean install

       [INFO] Scanning for projects...
       Downloading: https://repo.spring.io/...
       Downloaded: https://repo.spring.io/... (818 B at 1.8 KB/sec)
		....
       Downloaded: https://s3pository.heroku.com/jvm/... (152 KB at 595.3 KB/sec)
       [INFO] Installing /tmp/build_0c35a5d2-a067-4abc-a232-14b1fb7a8229/target/...
       [INFO] Installing /tmp/build_0c35a5d2-a067-4abc-a232-14b1fb7a8229/pom.xml ...
       [INFO] ------------------------------------------------------------------------
       [INFO] BUILD SUCCESS
       [INFO] ------------------------------------------------------------------------
       [INFO] Total time: 59.358s
       [INFO] Finished at: Fri Mar 07 07:28:25 UTC 2014
       [INFO] Final Memory: 20M/493M
       [INFO] ------------------------------------------------------------------------

-----> Discovering process types
       Procfile declares types -> web

-----> Compressing... done, 70.4MB
-----> Launching... done, v6
       https://agile-sierra-1405.herokuapp.com/ deployed to Heroku

To git@heroku.com:agile-sierra-1405.git
 * [new branch]      main -> main
```

你的应用现在应该已在Heroku上启动并运行了。
更多详情，请参阅[将Spring Boot应用部署到Heroku](https://devcenter.heroku.com/articles/deploying-spring-boot-apps-to-heroku)。

## OpenShift {#howto.deployment.cloud.openshift}

[OpenShift](https://www.openshift.com/)有很多资源描述如何部署Spring Boot应用，包括：

- [使用S2I构建器](https://blog.openshift.com/using-openshift-enterprise-grade-spring-boot-deployments/)
- [在Wildfly上作为传统web应用运行](https://blog.openshift.com/using-spring-boot-on-openshift/)
- [OpenShift Commons简报](https://blog.openshift.com/openshift-commons-briefing-96-cloud-native-applications-spring-rhoar/)

## Amazon Web Services (AWS) {#howto.deployment.cloud.aws}

Amazon Web Services提供了多种适合运行Spring Boot应用的选项，可以作为容器、传统web应用（war）或自包含的可执行jar文件。
流行的选项包括：

- Amazon Elastic Container Service (ECS)
- AWS Elastic Beanstalk

### Amazon Elastic Container Service (ECS) {#howto.deployment.cloud.aws.ecs}

官方[Amazon ECS开发者指南](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html)提供了平台功能的全面概述，并包含[入门指南](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/getting-started.html)，引导你完成让容器启动和运行所需的步骤。

::: info 注意
Spring Boot应用可以使用[容器镜像](/spring/spring-boot/reference/packaging/container-images/)中描述的技术打包到Docker容器中。
:::

除了开发者指南外，AWS还提供了一个[专题指南](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/create-container-image.html)，用于使用AWS Fargate在Amazon ECS上部署容器化Java服务。

::: tip 提示
Spring Boot通过检查环境中的`AWS_EXECUTION_ENV`变量来自动检测AWS ECS部署环境。
你可以使用`spring.main.cloud-platform`配置属性覆盖此检测。
:::

### AWS Elastic Beanstalk {#howto.deployment.cloud.aws.beanstalk}

如官方[Elastic Beanstalk Java指南](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/create_deploy_Java.html)所述，部署Java应用有两个主要选项。
你可以使用"Tomcat平台"或"Java SE平台"。

#### 使用Tomcat平台 {#howto.deployment.cloud.aws.beanstalk.tomcat-platform}

此选项适用于生成war文件的Spring Boot项目。
请遵循官方指南和[Tomcat上的Java教程](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/tomcat-quickstart.html)。

::: info 注意
为Spring Boot应用创建可部署的war文件在[传统部署](/spring/spring-boot/how-to/deployment/traditional-deployment)中有描述。
:::

#### 使用Java SE平台 {#howto.deployment.cloud.aws.beanstalk.java-se-platform}

此选项适用于生成jar文件并运行嵌入式web容器的Spring Boot项目。
请遵循官方指南和[Java教程](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/java-quickstart.html)。
还有社区提供的教程，如[这个](https://www.baeldung.com/spring-boot-deploy-aws-beanstalk)。

## Boxfuse和Amazon Web Services {#howto.deployment.cloud.boxfuse}

[CloudCaptain](https://cloudcaptain.sh/)通过将你的Spring Boot可执行jar或war转换为最小的VM镜像来工作，该镜像可以不加修改地部署到VirtualBox或AWS上。
CloudCaptain与Spring Boot深度集成，使用Spring Boot配置文件中的信息自动配置端口和健康检查URL。
CloudCaptain在它生成的镜像以及它配置的所有资源（实例、安全组、弹性负载均衡器等）中都利用了这些信息。

一旦你创建了[CloudCaptain账户](https://console.cloudcaptain.sh)，将其连接到你的AWS账户，安装了最新版本的CloudCaptain客户端，并确保应用已由Maven或Gradle构建（例如，使用`mvn clean package`），你可以使用类似以下的命令将Spring Boot应用部署到AWS：

```shell
$ boxfuse run myapp-1.0.jar -env=prod
```

更多选项可查看[`boxfuse run`文档](https://boxfuse.com/docs/commandline/run.html)，如果当前目录存在一个[boxfuse.conf](https://boxfuse.com/docs/commandline/#configuration)文件，Boxfuse将使用它。

::: tip 提示
默认情况下，CloudCaptain在启动时激活名为`boxfuse`的Spring profile。
如果你的可执行jar或war包含[`application-boxfuse.properties`](https://cloudcaptain.sh/docs/payloads/springboot.html#configuration)文件，CloudCaptain将基于其中包含的属性进行配置。
:::

此时，CloudCaptain为你的应用创建镜像，上传它，并在AWS上配置和启动必要的资源，产生类似以下示例的输出：

```
Fusing Image for myapp-1.0.jar ...
Image fused in 00:06.838s (53937 K) -> axelfontaine/myapp:1.0
Creating axelfontaine/myapp ...
Pushing axelfontaine/myapp:1.0 ...
Verifying axelfontaine/myapp:1.0 ...
Creating Elastic IP ...
Mapping myapp-axelfontaine.boxfuse.io to 52.28.233.167 ...
Waiting for AWS to create an AMI for axelfontaine/myapp:1.0 in eu-central-1 (this may take up to 50 seconds) ...
AMI created in 00:23.557s -> ami-d23f38cf
Creating security group boxfuse-sg_axelfontaine/myapp:1.0 ...
Launching t2.micro instance of axelfontaine/myapp:1.0 (ami-d23f38cf) in eu-central-1 ...
Instance launched in 00:30.306s -> i-92ef9f53
Waiting for AWS to boot Instance i-92ef9f53 and Payload to start at https://52.28.235.61/ ...
Payload started in 00:29.266s -> https://52.28.235.61/
Remapping Elastic IP 52.28.233.167 to i-92ef9f53 ...
Waiting 15s for AWS to complete Elastic IP Zero Downtime transition ...
Deployment completed successfully. axelfontaine/myapp:1.0 is up and running at https://myapp-axelfontaine.boxfuse.io/
```

你的应用现在应该已经在AWS上启动并运行了。

请参阅关于[在EC2上部署Spring Boot应用](https://cloudcaptain.sh/blog/spring-boot-ec2.html)的博客文章以及[CloudCaptain Spring Boot集成文档](https://cloudcaptain.sh/docs/payloads/springboot.html)来开始使用Maven构建运行应用。

## Azure {#howto.deployment.cloud.azure}

这个[入门指南](https://spring.io/guides/gs/spring-boot-for-azure/)引导你将Spring Boot应用部署到[Azure Spring Cloud](https://azure.microsoft.com/en-us/services/spring-cloud/)或[Azure App Service](https://docs.microsoft.com/en-us/azure/app-service/overview)。

## Google Cloud {#howto.deployment.cloud.google}

Google Cloud有多个可用于启动Spring Boot应用的选项。
最容易入门的可能是App Engine，但你也可以找到在Container Engine中使用容器运行Spring Boot的方法，或在Compute Engine中使用虚拟机运行。

要将你的第一个应用部署到App Engine标准环境，请按照[这个教程](https://codelabs.developers.google.com/codelabs/cloud-app-engine-springboot#0)操作。

或者，App Engine Flex要求你创建一个`app.yaml`文件来描述应用所需的资源。
通常，你将此文件放在`src/main/appengine`中，它应该类似于以下文件：

```yaml
service: "default"

runtime: "java17"
env: "flex"

handlers:
- url: "/.*"
  script: "this field is required, but ignored"

manual_scaling:
  instances: 1

health_check:
  enable_health_check: false

env_variables:
  ENCRYPT_KEY: "your_encryption_key_here"
```

你可以通过将项目ID添加到构建配置中来部署应用（例如，使用Maven插件），如以下示例所示：

```xml
<plugin>
	<groupId>com.google.cloud.tools</groupId>
	<artifactId>appengine-maven-plugin</artifactId>
	<version>2.4.4</version>
	<configuration>
		<project>myproject</project>
	</configuration>
</plugin>
```

然后使用`mvn appengine:deploy`部署（你需要先进行身份验证，否则构建会失败）。
