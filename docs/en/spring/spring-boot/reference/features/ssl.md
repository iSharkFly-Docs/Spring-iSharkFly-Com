# SSL {#features.ssl}

Spring Boot 提供了配置 SSL 信任材料的能力，这些材料可以应用于多种类型的连接以支持安全通信。
带有 `spring.ssl.bundle` 前缀的配置属性可用于指定命名的信任材料集及其相关信息。

## 使用 Java KeyStore 文件配置 SSL {#features.ssl.jks}

带有 `spring.ssl.bundle.jks` 前缀的配置属性可用于配置使用 Java `keytool` 实用程序创建并以 JKS 或 PKCS12 格式存储在 Java KeyStore 文件中的信任材料包。
每个包都有一个用户提供的名称，可用于引用该包。

当用于保护嵌入式 Web 服务器时，`keystore` 通常配置一个包含证书和私钥的 Java KeyStore，如下例所示：

::: code-group
```properties [Properties]
spring.ssl.bundle.jks.mybundle.key.alias=application
spring.ssl.bundle.jks.mybundle.keystore.location=classpath:application.p12
spring.ssl.bundle.jks.mybundle.keystore.password=secret
spring.ssl.bundle.jks.mybundle.keystore.type=PKCS12
```

```yaml [YAML]
    spring:
      ssl:
        bundle:
          jks:
            mybundle:
              key:
                alias: "application"
              keystore:
                location: "classpath:application.p12"
                password: "secret"
                type: "PKCS12"
```
:::

当用于保护客户端连接时，`truststore` 通常配置一个包含服务器证书的 Java KeyStore，如下例所示：

::: code-group
```properties [Properties]
spring.ssl.bundle.jks.mybundle.truststore.location=classpath:server.p12
spring.ssl.bundle.jks.mybundle.truststore.password=secret
```

```yaml [YAML]
    spring:
      ssl:
        bundle:
          jks:
            mybundle:
              truststore:
                location: "classpath:server.p12"
                password: "secret"
```
:::

::: tip 提示
可以提供其 [Base64 编码内容](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.conversion.base64)，而不是文件位置。
如果选择此选项，属性值应以 `base64:` 开头。
:::

有关支持的完整属性集，请参阅 [`JksSslBundleProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/ssl/JksSslBundleProperties.html)。

::: info 注意
如果你使用环境变量来配置包，包的名称[总是转换为小写](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.relaxed-binding.maps-from-environment-variables)。
:::

## 使用 PEM 编码证书配置 SSL {#features.ssl.pem}

带有 `spring.ssl.bundle.pem` 前缀的配置属性可用于配置 PEM 编码文本形式的信任材料包。
每个包都有一个用户提供的名称，可用于引用该包。

当用于保护嵌入式 Web 服务器时，`keystore` 通常配置证书和私钥，如下例所示：

::: code-group
```properties [Properties]
spring.ssl.bundle.pem.mybundle.keystore.certificate=classpath:application.crt
spring.ssl.bundle.pem.mybundle.keystore.private-key=classpath:application.key
```

```yaml [YAML]
    spring:
      ssl:
        bundle:
          pem:
            mybundle:
              keystore:
                certificate: "classpath:application.crt"
                private-key: "classpath:application.key"
```
:::

当用于保护客户端连接时，`truststore` 通常配置服务器证书，如下例所示：

::: code-group
```properties [Properties]
spring.ssl.bundle.pem.mybundle.truststore.certificate=classpath:server.crt
```

```yaml [YAML]
    spring:
      ssl:
        bundle:
          pem:
            mybundle:
              truststore:
                certificate: "classpath:server.crt"
```
:::

:::: tip 提示
可以提供其 [Base64 编码内容](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.conversion.base64)，而不是文件位置。
如果选择此选项，属性值应以 `base64:` 开头。

PEM 内容也可以直接用于 `certificate` 和 `private-key` 属性。
如果属性值包含 `BEGIN` 和 `END` 标记，则它们将被视为 PEM 内容而不是资源位置。

以下示例展示了如何定义 truststore 证书：

::: code-group
```properties [Properties]
spring.ssl.bundle.pem.mybundle.truststore.certificate=-----BEGIN CERTIFICATE-----\n\
  MIID1zCCAr+gAwIBAgIUNM5QQv8IzVQsgSmmdPQNaqyzWs4wDQYJKoZIhvcNAQEL\n\
  BQAwezELMAkGA1UEBhMCWFgxEjAQBgNVBAgMCVN0YXRlTmFtZTERMA8GA1UEBwwI\n\
  ...\n\
  V0IJjcmYjEZbTvpjFKznvaFiOUv+8L7jHQ1/Yf+9c3C8gSjdUfv88m17pqYXd+Ds\n\
  HEmfmNNjht130UyjNCITmLVXyy5p35vWmdf95U3uEbJSnNVtXH8qRmN9oK9mUpDb\n\
  ngX6JBJI7fw7tXoqWSLHNiBODM88fUlQSho8\n\
  -----END CERTIFICATE-----
```

```yaml [YAML]
    spring:
      ssl:
        bundle:
          pem:
            mybundle:
              truststore:
                certificate: |
                  -----BEGIN CERTIFICATE-----
                  MIID1zCCAr+gAwIBAgIUNM5QQv8IzVQsgSmmdPQNaqyzWs4wDQYJKoZIhvcNAQEL
                  BQAwezELMAkGA1UEBhMCWFgxEjAQBgNVBAgMCVN0YXRlTmFtZTERMA8GA1UEBwwI
                  ...
                  V0IJjcmYjEZbTvpjFKznvaFiOUv+8L7jHQ1/Yf+9c3C8gSjdUfv88m17pqYXd+Ds
                  HEmfmNNjht130UyjNCITmLVXyy5p35vWmdf95U3uEbJSnNVtXH8qRmN9oK9mUpDb
                  ngX6JBJI7fw7tXoqWSLHNiBODM88fUlQSho8
                  -----END CERTIFICATE-----
```
:::
::::

有关支持的完整属性集，请参阅 [`PemSslBundleProperties`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/autoconfigure/ssl/PemSslBundleProperties.html)。

::: info 注意
如果你使用环境变量来配置包，包的名称[总是转换为小写](/spring/spring-boot/reference/features/external-config#features.external-config.typesafe-configuration-properties.relaxed-binding.maps-from-environment-variables)。
:::

## 应用 SSL Bundles {#features.ssl.applying}

使用属性配置后，SSL bundles 可以在 Spring Boot 自动配置的各种类型连接的配置属性中按名称引用。
有关更多信息，请参阅[嵌入式 Web 服务器](/spring/spring-boot/how-to/webserver#howto.webserver.configure-ssl)、[数据技术](/spring/spring-boot/reference/data/)和 [REST 客户端](/spring/spring-boot/reference/io/rest-client)部分。

## 使用 SSL Bundles {#features.ssl.bundles}

Spring Boot 自动配置一个 [`SslBundles`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ssl/SslBundles.html) 类型的 Bean，提供对使用 `spring.ssl.bundle` 属性配置的每个命名包的访问。

可以从自动配置的 [`SslBundles`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ssl/SslBundles.html) Bean 中检索 [`SslBundle`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ssl/SslBundle.html)，并用于创建在客户端库中配置 SSL 连接的对象。
[`SslBundle`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ssl/SslBundle.html) 提供了获取这些 SSL 对象的分层方法：

- `getStores()` 提供对 key store 和 trust store [`KeyStore`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/security/KeyStore.html) 实例以及任何所需的 key store 密码的访问。
- `getManagers()` 提供对 [`KeyManagerFactory`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/javax/net/ssl/KeyManagerFactory.html) 和 [`TrustManagerFactory`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/javax/net/ssl/TrustManagerFactory.html) 实例以及它们创建的 [`KeyManager`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/javax/net/ssl/KeyManager.html) 和 [`TrustManager`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/javax/net/ssl/TrustManager.html) 数组的访问。
- `createSslContext()` 提供了一种获取新 [`SSLContext`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/javax/net/ssl/SSLContext.html) 实例的便捷方法。

此外，[`SslBundle`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ssl/SslBundle.html) 提供有关正在使用的密钥、要使用的协议以及应应用于 SSL 引擎的任何选项的详细信息。

以下示例展示了如何检索 [`SslBundle`](https://docs.spring.io/spring-boot/4.1.3/api/java/org/springframework/boot/ssl/SslBundle.html) 并使用它创建 [`SSLContext`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/javax/net/ssl/SSLContext.html)：

::: code-group
```java [Java]
import javax.net.ssl.SSLContext;

import org.springframework.boot.ssl.SslBundle;
import org.springframework.boot.ssl.SslBundles;
import org.springframework.stereotype.Component;

@Component
public class MyComponent {

	@SuppressWarnings("unused")
	public MyComponent(SslBundles sslBundles) {
		SslBundle sslBundle = sslBundles.getBundle("mybundle");
		SSLContext sslContext = sslBundle.createSslContext();
		// do something with the created sslContext
	}

}
```

```kotlin [Kotlin]
import org.springframework.boot.ssl.SslBundles
import org.springframework.stereotype.Component

@Component
@Suppress("UNUSED_VARIABLE")
class MyComponent(sslBundles: SslBundles) {

    init {
        val sslBundle = sslBundles.getBundle("mybundle")
        val sslContext = sslBundle.createSslContext()
        // do something with the created sslContext
    }

}
```
:::

## 重新加载 SSL bundles {#features.ssl.reloading}

当密钥材料更改时，可以重新加载 SSL bundles。
使用该包的组件必须与可重新加载的 SSL bundles 兼容。
目前以下组件是兼容的：

- Tomcat Web 服务器
- Netty Web 服务器

要启用重新加载，你需要通过配置属性选择加入，如下例所示：

::: code-group
```properties [Properties]
spring.ssl.bundle.pem.mybundle.reload-on-update=true
spring.ssl.bundle.pem.mybundle.keystore.certificate=file:/some/directory/application.crt
spring.ssl.bundle.pem.mybundle.keystore.private-key=file:/some/directory/application.key
```

```yaml [YAML]
    spring:
      ssl:
        bundle:
          pem:
            mybundle:
              reload-on-update: true
              keystore:
                certificate: "file:/some/directory/application.crt"
                private-key: "file:/some/directory/application.key"
```
:::

然后文件监视器会监视这些文件，如果它们发生更改，SSL bundle 将被重新加载。
这反过来会触发使用组件的重新加载，例如 Tomcat 会在启用 SSL 的连接器中轮换证书。

你可以使用 `spring.ssl.bundle.watch.file.quiet-period` 属性配置文件监视器的静默期（以确保没有更多更改）。

### 使用 Let’s Encrypt 重新加载 SSL Bundles {#features.ssl.reloading.lets-encrypt}

如果你使用由 [Let’s Encrypt](https://letsencrypt.org/) 颁发并由外部工具（如 [Certbot](https://certbot.eff.org/)）续期的证书，你可以配置一个 PEM bundle 来使用生成的文件并启用重新加载。
Certbot 通常将这些文件存储在 `/etc/letsencrypt/live/` 下以你的域名命名的目录中。
以下示例展示了如何为 `example.com` 配置 PEM bundle：

::: code-group
```properties [Properties]
spring.ssl.bundle.pem.webserver.reload-on-update=true
spring.ssl.bundle.pem.webserver.keystore.certificate=file:/etc/letsencrypt/live/example.com/fullchain.pem
spring.ssl.bundle.pem.webserver.keystore.private-key=file:/etc/letsencrypt/live/example.com/privkey.pem
server.ssl.bundle=webserver
```

```yaml [YAML]
    spring:
      ssl:
        bundle:
          pem:
            webserver:
              reload-on-update: true
              keystore:
                certificate: "file:/etc/letsencrypt/live/example.com/fullchain.pem"
                private-key: "file:/etc/letsencrypt/live/example.com/privkey.pem"
    server:
      ssl:
        bundle: "webserver"
```
:::

Spring Boot 不会请求或续期 Let’s Encrypt 证书。
当 Certbot 或另一个 ACME 客户端更新配置的文件时，SSL bundle 会被重新加载。
兼容的使用者（如 Tomcat 和 Netty Web 服务器）可以在不重启应用程序的情况下使用更新的证书。

`/etc/letsencrypt/live` 中的文件通常是指向 `/etc/letsencrypt/archive` 中文件的符号链接。
文件监视器会跟随符号链接，以便对目标文件的更新可以触发重新加载。
