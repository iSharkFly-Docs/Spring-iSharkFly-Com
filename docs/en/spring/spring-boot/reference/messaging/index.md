# 消息 {#messaging}

Spring Framework 为消息系统集成提供了广泛的支持，从使用 [`JmsClient`](https://docs.spring.io/spring-framework/docs/7.0.x/javadoc-api/org/springframework/jms/core/JmsClient.html) 简化 JMS API 的使用，到完整的异步消息接收基础设施。
Spring AMQP 为高级消息队列协议（AMQP）提供了类似的功能集。
Spring Boot 还为 [`RabbitTemplate`](https://docs.spring.io/spring-amqp/docs/4.1.x/api/org/springframework/amqp/rabbit/core/RabbitTemplate.html) 和 RabbitMQ 提供了自动配置选项。
Spring WebSocket 原生支持 STOMP 消息传递，Spring Boot 通过 starter 和少量自动配置提供支持。
Spring Boot 还支持 Apache Kafka 和 Apache Pulsar。
