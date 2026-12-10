# 常见问题 {#faq}

## 通用 {#faq.common}

- **我想获得更详细的日志信息，例如 `JpaRepository` 内部调用了哪些方法。该如何获取？**：你可以使用 Spring 提供的 `CustomizableTraceInterceptor`，如下例所示：

  ```xml
  <bean id="customizableTraceInterceptor" class="
    org.springframework.aop.interceptor.CustomizableTraceInterceptor">
    <property name="enterMessage" value="Entering $[methodName]($[arguments])"/>
    <property name="exitMessage" value="Leaving $[methodName](): $[returnValue]"/>
  </bean>

  <aop:config>
    <aop:advisor advice-ref="customizableTraceInterceptor"
      pointcut="execution(public * org.springframework.data.jpa.repository.JpaRepository+.*(..))"/>
  </aop:config>
  ```

## 审计 {#faq.auditing}

- **我想使用 Spring Data JPA 的审计功能，但数据库已经配置为在实体上设置修改日期和创建日期。如何防止 Spring Data 以编程方式设置日期？**：将 `auditing` 命名空间元素的 `set-dates` 属性设置为 `false`。
