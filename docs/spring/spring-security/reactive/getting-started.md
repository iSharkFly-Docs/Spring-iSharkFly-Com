# Getting Started with WebFlux Applications {#getting-started}

This section covers the minimum setup for how to use Spring Security with Spring Boot in a reactive application.

::: info NOTE
The completed application can be found [in our samples repository](https://github.com/spring-projects/spring-security-samples/tree/main/reactive/webflux/java/hello-security).
For your convenience, you can download a minimal Reactive Spring Boot + Spring Security application by [clicking here](https://start.spring.io/starter.zip?type=maven-project&amp;language=java&amp;packaging=jar&amp;jvmVersion=1.8&amp;groupId=example&amp;artifactId=hello-security&amp;name=hello-security&amp;description=Hello%20Security&amp;packageName=example.hello-security&amp;dependencies=webflux,security).
:::

## Updating Dependencies {#dependencies}

You can add Spring Security to your Spring Boot project by adding `spring-boot-starter-security`.

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>
```

```groovy [Gradle]
    implementation 'org.springframework.boot:spring-boot-starter-security'
```
:::

## Starting Hello Spring Security Boot {#servlet-hello-starting}

You can now [run the Spring Boot application](https://docs.spring.io/spring-boot/4.1.0/reference/using/running-your-application.html#using.running-your-application.with-the-maven-plugin) by using the Maven Plugin’s `run` goal.
The following example shows how to do so (and the beginning of the output from doing so):

::: code-group
```bash [Maven]
$ ./mvnw spring-boot:run
...
INFO 23689 --- [  restartedMain] .s.s.UserDetailsServiceAutoConfiguration :

Using generated security password: 8e557245-73e2-4286-969a-ff57fe326336

...
```

```bash [Gradle]
$ ./gradlew bootRun
...
INFO 23689 --- [  restartedMain] .s.s.UserDetailsServiceAutoConfiguration :

Using generated security password: 8e557245-73e2-4286-969a-ff57fe326336

...
```
:::

## Authenticating {#authenticating}

You can access the application at <http://localhost:8080/> which will redirect the browser to the default log in page. You can provide the default username of `user` with the randomly generated password that is logged to the console. The browser is then taken to the originally requested page.

To log out you can visit <http://localhost:8080/logout> and then confirming you wish to log out.

## Spring Boot Auto Configuration {#auto-configuration}

Spring Boot automatically adds Spring Security which requires all requests be authenticated. It also generates a user with a randomly generated password that is logged to the console which can be used to authenticate using form or basic authentication.
