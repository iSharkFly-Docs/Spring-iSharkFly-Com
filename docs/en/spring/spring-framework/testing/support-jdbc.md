# JDBC Testing Support {#integration-testing-support-jdbc}

## JdbcTestUtils {#integration-testing-support-jdbc-test-utils}

The `org.springframework.test.jdbc` package contains `JdbcTestUtils`, which is a
collection of JDBC-related utility functions intended to simplify standard database
testing scenarios. Specifically, `JdbcTestUtils` provides the following static utility
methods.

- `countRowsInTable(..)`: Counts the number of rows in the given table.
- `countRowsInTableWhere(..)`: Counts the number of rows in the given table by using the
  provided `WHERE` clause.
- `deleteFromTables(..)`: Deletes all rows from the specified tables.
- `deleteFromTableWhere(..)`: Deletes rows from the given table by using the provided
  `WHERE` clause.
- `dropTables(..)`: Drops the specified tables.

::: tip TIP
[`AbstractTransactionalJUnit4SpringContextTests`](/spring/spring-framework/testing/testcontext-framework/support-classes#testcontext-support-classes-junit4)
and [`AbstractTransactionalTestNGSpringContextTests`](/spring/spring-framework/testing/testcontext-framework/support-classes#testcontext-support-classes-testng)
provide convenience methods that delegate to the aforementioned methods in
`JdbcTestUtils`.
:::

## Embedded Databases {#integration-testing-support-jdbc-embedded-database}

The `spring-jdbc` module provides support for configuring and launching an embedded
database, which you can use in integration tests that interact with a database.
For details, see [Embedded Database Support](/spring/spring-framework/data-access/jdbc/embedded-database-support)
 and [Testing Data Access
Logic with an Embedded Database](/spring/spring-framework/data-access/jdbc/embedded-database-support#jdbc-embedded-database-dao-testing).
