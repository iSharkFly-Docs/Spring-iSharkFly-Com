# Transaction Management {#transaction}

Comprehensive transaction support is among the most compelling reasons to use the Spring
Framework. The Spring Framework provides a consistent abstraction for transaction
management that delivers the following benefits:

- A consistent programming model across different transaction APIs, such as Java
  Transaction API (JTA), JDBC, Hibernate, and the Java Persistence API (JPA).
- Support for [declarative transaction management](/spring/spring-framework/data-access/transaction/declarative).
- A simpler API for [programmatic](/spring/spring-framework/data-access/transaction/programmatic) transaction management
  than complex transaction APIs, such as JTA.
- Excellent integration with Spring’s data access abstractions.

The following sections describe the Spring Framework’s transaction features and technologies:

- [Advantages of the Spring Framework’s transaction support model](/spring/spring-framework/data-access/transaction/motivation)
  describes why you would use the Spring Framework’s transaction abstraction instead of EJB
  Container-Managed Transactions (CMT) or choosing to drive transactions through a proprietary API.
- [Understanding the Spring Framework transaction abstraction](/spring/spring-framework/data-access/transaction/strategies)
  outlines the core classes and describes how to configure and obtain `DataSource` instances
  from a variety of sources.
- [Synchronizing resources with transactions](/spring/spring-framework/data-access/transaction/tx-resource-synchronization)
  describes how the application code ensures that resources are created, reused, and cleaned up properly.
- [Declarative transaction management](/spring/spring-framework/data-access/transaction/declarative) describes support for
  declarative transaction management.
- [Programmatic transaction management](/spring/spring-framework/data-access/transaction/programmatic) covers support for
  programmatic (that is, explicitly coded) transaction management.
- [Transaction bound event](/spring/spring-framework/data-access/transaction/event) describes how you could use application
  events within a transaction.

The chapter also includes discussions of best practices,
[application server integration](/spring/spring-framework/data-access/transaction/application-server-integration),
and [solutions to common problems](/spring/spring-framework/data-access/transaction/solutions-to-common-problems).
