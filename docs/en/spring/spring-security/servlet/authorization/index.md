# Authorization {#servlet-authorization}

Having established [how users will authenticate](/spring/spring-security/servlet/authentication/), you also need to configure your application’s authorization rules.

The advanced authorization capabilities within Spring Security represent one of the most compelling reasons for its popularity.
Irrespective of how you choose to authenticate (whether using a Spring Security-provided mechanism and provider or integrating with a container or other non-Spring Security authentication authority), the authorization services can be used within your application in a consistent and simple way.

You should consider attaching authorization rules to [request URIs](/spring/spring-security/servlet/authorization/authorize-http-requests) and [methods](/spring/spring-security/servlet/authorization/method-security) to begin.
In either case, you can listen and react to [authorization events](/spring/spring-security/servlet/authorization/events) that each authorization check publishes.
Below there is also wealth of detail about [how Spring Security authorization works](/spring/spring-security/servlet/authorization/architecture) and how, having established a basic model, it can be fine-tuned.

::: info NOTE
As of Spring Security 7, the Access API (`AccessDecisionManager`, `AccessDecisionVoter`, etc.) are moved to a legacy module, `spring-security-access`.
For new applications, there is no need to include the dependency.
For older applications that have not yet migrated to the Authorization API, this module is available to assist your continued migration efforts.
:::
