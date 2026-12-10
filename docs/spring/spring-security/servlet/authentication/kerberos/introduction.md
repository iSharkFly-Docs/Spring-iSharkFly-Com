# Introduction {#introduction}

Spring Security Kerberos 7.1.3 is built and tested with JDK 17,
Spring Security 7.1.3 and Spring Framework 7.0.11.

The dependency coordinates changed with Spring Security 7:

::: code-group
```xml [Maven]
<dependencies>
	<!-- ... other dependency elements ... -->
	<dependency>
		<groupId>org.springframework.security</groupId>
		<artifactId>spring-security-kerberos-core</artifactId>
	</dependency>
	<dependency>
		<groupId>org.springframework.security</groupId>
		<artifactId>spring-security-kerberos-web</artifactId>
	</dependency>
</dependencies>
```

```groovy [Gradle]
dependencies {
	implementation "org.springframework.security:spring-security-kerberos-core"
	implementation "org.springframework.security:spring-security-kerberos-web"
}
```
:::
