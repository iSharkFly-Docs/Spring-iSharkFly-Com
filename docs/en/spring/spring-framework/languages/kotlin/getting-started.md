# Getting Started {#kotlin-getting-started}

The easiest way to learn how to build a Spring application with Kotlin is to follow
[the dedicated tutorial](https://spring.io/guides/tutorials/spring-boot-kotlin/).

## `start.spring.io` {#start-spring-io}

The easiest way to start a new Spring Framework project in Kotlin is to create a new Spring
Boot project on [start.spring.io](https://start.spring.io/#!language=kotlin&amp;type=gradle-project-kotlin).

## Choosing the Web Flavor {#choosing-the-web-flavor}

Spring Framework comes with two different web stacks: [Spring MVC](/spring/spring-framework/web/webmvc#mvc) and
[Spring WebFlux](/spring/spring-framework/testing/unit#mock-objects-web-reactive).

Spring WebFlux is recommended if you want to create applications that will deal with latency,
long-lived connections or streaming scenarios.

For other use cases, especially if you are using blocking technologies such as JPA, Spring
MVC is the recommended choice.
