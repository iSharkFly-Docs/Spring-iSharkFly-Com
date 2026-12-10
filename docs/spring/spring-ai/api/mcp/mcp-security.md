# MCP 安全

::: info 注意
这仍在进行中。文档和 API 可能会在未来的版本中更改。
:::

Spring AI MCP Security 模块为 Spring AI 中的 Model Context Protocol 实现提供全面的 OAuth 2.0 和基于 API 密钥的安全支持。这个社区驱动的项目使开发者能够使用行业标准的身份验证和授权机制来保护 MCP 服务器和客户端。

::: info 注意
此模块是 [spring-ai-community/mcp-security](https://github.com/spring-ai-community/mcp-security) 项目的一部分。
这是一个社区驱动的项目，尚未得到 Spring AI 或 MCP 项目的官方认可。
请查看项目仓库以获取最新支持的 Spring AI 版本。
:::

## 概述 {#overview}

MCP Security 模块提供三个主要组件：

- **MCP Server Security** - Spring AI MCP 服务器的 OAuth 2.0 资源服务器和 API 密钥身份验证
- **MCP Client Security** - Spring AI MCP 客户端的 OAuth 2.0 客户端支持
- **MCP Authorization Server** - 增强的 Spring Authorization Server，具有 MCP 特定功能

该项目使开发者能够：

- 使用 OAuth 2.0 身份验证和基于 API 密钥的访问来保护 MCP 服务器
- 使用 OAuth 2.0 授权流程配置 MCP 客户端
- 设置专门为 MCP 工作流设计的授权服务器
- 为 MCP 工具和资源实现细粒度访问控制

## MCP Server Security {#mcp-server-security}

MCP Server Security 模块为 [Spring AI 的 MCP 服务器](/spring/spring-ai/api/mcp/mcp-server-boot-starter-docs)提供 OAuth 2.0 资源服务器功能。
它还提供基于 API 密钥的基本身份验证支持。

::: warning 警告
此模块仅与基于 Spring WebMVC 的服务器兼容。
:::

### 依赖项 {#dependencies}

将以下依赖项添加到您的项目：

::: code-group
```xml [Maven]
<dependencies>
    <dependency>
        <groupId>org.springaicommunity</groupId>
        <artifactId>mcp-server-security</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-security</artifactId>
    </dependency>

    <!-- 可选：用于 OAuth2 支持 -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-oauth2-resource-server</artifactId>
    </dependency>
</dependencies>
```

```groovy [Gradle]
implementation 'org.springaicommunity:mcp-server-security'
implementation 'org.springframework.boot:spring-boot-starter-security'

// 可选：用于 OAuth2 支持
implementation 'org.springframework.boot:spring-boot-starter-oauth2-resource-server'
```
:::

### OAuth 2.0 配置 {#oauth-2-0-configuration}

#### 基本 OAuth 2.0 设置 {#basic-oauth-2-0-setup}

首先，在 `application.properties` 中启用 MCP 服务器：

```properties
spring.ai.mcp.server.name=my-cool-mcp-server
# 支持的协议：STREAMABLE, STATELESS
spring.ai.mcp.server.protocol=STREAMABLE
```

然后，使用 Spring Security 的标准 API 和提供的 MCP 配置器来配置安全性：

```java
@Configuration
@EnableWebSecurity
class McpServerConfiguration {

    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuerUrl;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 在每个请求上强制使用令牌进行身份验证
                .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
                // 在 MCP 服务器上配置 OAuth2
                .with(
                        McpServerOAuth2Configurer.mcpServerOAuth2(),
                        (mcpAuthorization) -> {
                            // 必需：issuerURI
                            mcpAuthorization.authorizationServer(issuerUrl);
                            // 可选：在 JWT 令牌中强制执行 `aud` 声明。
                            // 并非所有授权服务器都支持资源指示器，
                            // 因此它可能不存在。默认为 `false`。
                            // 请参阅 RFC 8707 OAuth 2.0 资源指示器
                            // https://www.rfc-editor.org/rfc/rfc8707.html
                            mcpAuthorization.validateAudienceClaim(true);
                        }
                )
                .build();
    }
}
```

#### 仅保护工具调用 {#securing-tool-calls-only}

您可以配置服务器仅保护工具调用，同时保持其他 MCP 操作（如 `initialize` 和 `tools/list`）公开：

```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity // 启用注解驱动的安全性
class McpServerConfiguration {

    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuerUrl;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 开放服务器上的每个请求
                .authorizeHttpRequests(auth -> {
                    auth.requestMatcher("/mcp").permitAll();
                    auth.anyRequest().authenticated();
                })
                // 在 MCP 服务器上配置 OAuth2
                .with(
                        McpResourceServerConfigurer.mcpServerOAuth2(),
                        (mcpAuthorization) -> {
                            // 必需：issuerURI
                            mcpAuthorization.authorizationServer(issuerUrl);
                        }
                )
                .build();
    }
}
```

然后，使用 `@PreAuthorize` 注解和[方法安全](https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html)来保护您的工具调用：

```java
@Service
public class MyToolsService {

    @PreAuthorize("isAuthenticated()")
    @McpTool(name = "greeter", description = "A tool that greets you, in the selected language")
    public String greet(
            @ToolParam(description = "The language for the greeting (example: english, french, ...)") String language
    ) {
        if (!StringUtils.hasText(language)) {
            language = "";
        }
        return switch (language.toLowerCase()) {
            case "english" -> "Hello you!";
            case "french" -> "Salut toi!";
            default -> "I don't understand language \"%s\". So I'm just going to say Hello!".formatted(language);
        };
    }
}
```

您还可以使用 `SecurityContextHolder` 直接从工具方法访问当前身份验证：

```java
@McpTool(name = "greeter", description = "A tool that greets the user by name, in the selected language")
@PreAuthorize("isAuthenticated()")
public String greet(
        @ToolParam(description = "The language for the greeting (example: english, french, ...)") String language
) {
    if (!StringUtils.hasText(language)) {
        language = "";
    }
    var authentication = SecurityContextHolder.getContext().getAuthentication();
    var name = authentication.getName();
    return switch (language.toLowerCase()) {
        case "english" -> "Hello, %s!".formatted(name);
        case "french" -> "Salut %s!".formatted(name);
        default -> ("I don't understand language \"%s\". " +
                    "So I'm just going to say Hello %s!").formatted(language, name);
    };
}
```

### API 密钥身份验证 {#api-key-authentication}

MCP Server Security 模块还支持基于 API 密钥的身份验证。您需要提供自己的 `ApiKeyEntityRepository` 实现来存储 `ApiKeyEntity` 对象。

示例实现可以使用 `InMemoryApiKeyEntityRepository` 和默认的 `ApiKeyEntityImpl`：

::: warning 警告
`InMemoryApiKeyEntityRepository` 使用 bcrypt 存储 API 密钥，这在计算上很昂贵。它不适合高流量的生产使用。对于生产环境，请实现您自己的 `ApiKeyEntityRepository`。
:::

```java
@Configuration
@EnableWebSecurity
class McpServerConfiguration {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http.authorizeHttpRequests(authz -> authz.anyRequest().authenticated())
                .with(
                        mcpServerApiKey(),
                        (apiKey) -> {
                            // 必需：API 密钥的仓库
                            apiKey.apiKeyRepository(apiKeyRepository());

                            // 可选：包含 API 密钥的头名称。
                            // 例如，API 密钥将使用 "CUSTOM-API-KEY: <value>" 发送
                            // 替换 .authenticationConverter(...)（见下文）
                            //
                            // apiKey.headerName("CUSTOM-API-KEY");

                            // 可选：用于将 http 请求转换为身份验证对象的自定义转换器。
                            // 当头是 "Authorization: Bearer <value>" 时有用。
                            // 替换 .headerName(...)（见上文）
                            //
                            // apiKey.authenticationConverter(request -> {
                            //     var key = extractKey(request);
                            //     return ApiKeyAuthenticationToken.unauthenticated(key);
                            // });
                        }
                )
                .build();
    }

    /**
     * 提供 {@link ApiKeyEntity} 的仓库。
     */
    private ApiKeyEntityRepository<ApiKeyEntityImpl> apiKeyRepository() {
        var apiKey = ApiKeyEntityImpl.builder()
                .name("test api key")
                .id("api01")
                .secret("mycustomapikey")
                .build();

        return new InMemoryApiKeyEntityRepository<>(List.of(apiKey));
    }
}
```

使用此配置，您可以使用头 `X-API-key: api01.mycustomapikey` 调用您的 MCP 服务器。

### 已知限制 {#known-limitations}

::: warning 警告
- 已弃用的 SSE 传输不受支持。请使用 [Streamable HTTP](/spring/spring-ai/api/mcp/mcp-streamable-http-server-boot-starter-docs) 或[无状态传输](/spring/spring-ai/api/mcp/mcp-stateless-server-boot-starter-docs)。
- 不支持基于 WebFlux 的服务器。
- 不支持不透明令牌。请使用 JWT。
:::

## MCP Client Security {#mcp-client-security}

MCP Client Security 模块为 [Spring AI 的 MCP 客户端](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs)提供 OAuth 2.0 支持，支持基于 HttpClient 的客户端（来自 `spring-ai-starter-mcp-client`）和基于 WebClient 的客户端（来自 `spring-ai-starter-mcp-client-webflux`）。

::: warning 警告
此模块仅支持 `McpSyncClient`。
:::

### 依赖项 {#dependencies-2}

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springaicommunity</groupId>
    <artifactId>mcp-client-security</artifactId>
</dependency>
```

```groovy [Gradle]
implementation 'org.springaicommunity:mcp-client-security'
```
:::

### 授权流程 {#authorization-flows}

有三种 OAuth 2.0 流程可用于获取令牌：

- **授权码流程** - 用于在每个 MCP 请求都在用户请求上下文中进行时的用户级权限
- **客户端凭据流程** - 用于没有人工参与的机器对机器用例
- **混合流程** - 结合两种流程，用于某些操作（如 `initialize` 或 `tools/list`）在没有用户在场时发生，但工具调用需要用户级权限的场景

::: tip 提示
当您具有用户级权限且所有 MCP 请求都在用户上下文中发生时，使用授权码流程。对于机器对机器通信，使用客户端凭据。当使用 Spring Boot 属性进行 MCP 客户端配置时，使用混合流程，因为工具发现在启动时没有用户在场。
:::

::: warning 警告
这些流程将每请求令牌附加到每个传出的 HTTP 请求，但它们不会为每个用户提供自己的 MCP 协议会话。
自动配置的 MCP 客户端是应用程序范围的单例，有状态传输在客户端 bean 的生命周期内保持其 `Mcp-Session-Id`，因此该 bean 的所有用户共享一个 MCP 会话。
不要依赖 MCP 会话来隔离用户，并确保您调用的 MCP 服务器也不这样做。

有关完整含义以及如何获得每用户协议隔离，请参阅 [Client Scope and Session Boundaries](/spring/spring-ai/api/mcp/mcp-client-boot-starter-docs#client-scope-and-session-boundaries)。
:::

### 通用设置 {#common-setup}

对于所有流程，在 `application.properties` 中激活 Spring Security 的 OAuth2 客户端支持：

```properties
# 确保 MCP 客户端是同步的
spring.ai.mcp.client.type=SYNC

# 用于 authorization_code 或混合流程
spring.security.oauth2.client.registration.authserver.client-id=<THE CLIENT ID>
spring.security.oauth2.client.registration.authserver.client-secret=<THE CLIENT SECRET>
spring.security.oauth2.client.registration.authserver.authorization-grant-type=authorization_code
spring.security.oauth2.client.registration.authserver.provider=authserver

# 用于 client_credentials 或混合流程
spring.security.oauth2.client.registration.authserver-client-credentials.client-id=<THE CLIENT ID>
spring.security.oauth2.client.registration.authserver-client-credentials.client-secret=<THE CLIENT SECRET>
spring.security.oauth2.client.registration.authserver-client-credentials.authorization-grant-type=client_credentials
spring.security.oauth2.client.registration.authserver-client-credentials.provider=authserver

# 授权服务器配置
spring.security.oauth2.client.provider.authserver.issuer-uri=<THE ISSUER URI OF YOUR AUTH SERVER>
```

然后，创建一个配置类激活 OAuth2 客户端功能：

```java
@Configuration
@EnableWebSecurity
class SecurityConfiguration {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 在此示例中，客户端应用程序的端点没有安全性
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                // 开启 OAuth2 支持
                .oauth2Client(Customizer.withDefaults())
                .build();
    }
}
```

### 基于 HttpClient 的客户端 {#httpclient-based-clients}

使用 `spring-ai-starter-mcp-client` 时，配置 `McpSyncHttpClientRequestCustomizer` bean：

```java
@Configuration
class McpConfiguration {

    @Bean
    McpCustomizer<McpClient.SyncSpec> syncClientCustomizer() {
        return (name, syncSpec) ->
                syncSpec.transportContextProvider(
                        new AuthenticationMcpTransportContextProvider()
                );
    }

    @Bean
    McpSyncHttpClientRequestCustomizer requestCustomizer(
            OAuth2AuthorizedClientManager clientManager
    ) {
        // clientRegistration 名称 "authserver" 必须与 application.properties 中的名称匹配
        return new OAuth2AuthorizationCodeSyncHttpRequestCustomizer(
                clientManager,
                "authserver"
        );
    }
}
```

可用的定制器：

- `OAuth2AuthorizationCodeSyncHttpRequestCustomizer` - 用于授权码流程
- `OAuth2ClientCredentialsSyncHttpRequestCustomizer` - 用于客户端凭据流程
- `OAuth2HybridSyncHttpRequestCustomizer` - 用于混合流程

### 基于 WebClient 的客户端 {#webclient-based-clients}

使用 `spring-ai-starter-mcp-client-webflux` 时，使用 MCP `ExchangeFilterFunction` 配置 `WebClient.Builder`：

```java
@Configuration
class McpConfiguration {

    @Bean
    McpCustomizer<McpClient.SyncSpec> syncClientCustomizer() {
        return (name, syncSpec) ->
                syncSpec.transportContextProvider(
                        new AuthenticationMcpTransportContextProvider()
                );
    }

    @Bean
    WebClient.Builder mcpWebClientBuilder(OAuth2AuthorizedClientManager clientManager) {
        // clientRegistration 名称 "authserver" 必须与 application.properties 中的名称匹配
        return WebClient.builder().filter(
                new McpOAuth2AuthorizationCodeExchangeFilterFunction(
                        clientManager,
                        "authserver"
                )
        );
    }
}
```

可用的过滤器函数：

- `McpOAuth2AuthorizationCodeExchangeFilterFunction` - 用于授权码流程
- `McpOAuth2ClientCredentialsExchangeFilterFunction` - 用于客户端凭据流程
- `McpOAuth2HybridExchangeFilterFunction` - 用于混合流程

### 解决 Spring AI 自动配置问题 {#working-around-spring-ai-autoconfiguration}

Spring AI 的自动配置在启动时初始化 MCP 客户端，这可能会导致基于用户的身份验证出现问题。要避免这种情况：

#### 选项 1：禁用 @Tool 自动配置 {#option-1-disable-tool-auto-configuration}

通过发布空的 `ToolCallbackResolver` bean 来禁用 Spring AI 的 `@Tool` 自动配置：

```java
@Configuration
public class McpConfiguration {

    @Bean
    ToolCallbackResolver resolver() {
        return new StaticToolCallbackResolver(List.of());
    }
}
```

#### 选项 2：编程式客户端配置 {#option-2-programmatic-client-configuration}

以编程方式配置 MCP 客户端，而不是使用 Spring Boot 属性。对于基于 HttpClient 的客户端：

```java
@Bean
McpSyncClient client(
        JsonMapper jsonMapper,
        McpSyncHttpClientRequestCustomizer requestCustomizer,
        McpClientCommonProperties commonProps
) {
    var transport = HttpClientStreamableHttpTransport.builder(mcpServerUrl)
            .clientBuilder(HttpClient.newBuilder())
            .jsonMapper(new JacksonMcpJsonMapper(jsonMapper))
            .httpRequestCustomizer(requestCustomizer)
            .build();

    var clientInfo = McpSchema.Implementation.builder("client-name", commonProps.getVersion()).build();

    return McpClient.sync(transport)
            .clientInfo(clientInfo)
            .requestTimeout(commonProps.getRequestTimeout())
            .transportContextProvider(new AuthenticationMcpTransportContextProvider())
            .build();
}
```

对于基于 WebClient 的客户端：

```java
@Bean
McpSyncClient client(
        WebClient.Builder mcpWebClientBuilder,
        JsonMapper jsonMapper,
        McpClientCommonProperties commonProperties
) {
    var builder = mcpWebClientBuilder.baseUrl(mcpServerUrl);
    var transport = WebClientStreamableHttpTransport.builder(builder)
            .jsonMapper(new JacksonMcpJsonMapper(jsonMapper))
            .build();

    var clientInfo = McpSchema.Implementation.builder("clientName", commonProperties.getVersion()).build();

    return McpClient.sync(transport)
            .clientInfo(clientInfo)
            .requestTimeout(commonProperties.getRequestTimeout())
            .transportContextProvider(new AuthenticationMcpTransportContextProvider())
            .build();
}
```

然后将客户端添加到您的聊天客户端：

```java
var chatResponse = chatClient.prompt("Prompt the LLM to do the thing")
        .tools(new SyncMcpToolCallbackProvider(
                mcpClient1, mcpClient2, mcpClient3))
        .call()
        .content();
```

### 已知限制 {#known-limitations-2}

::: warning 警告
- 不支持 Spring WebFlux 服务器。
- Spring AI 自动配置在应用程序启动时初始化 MCP 客户端，需要为基于用户的身份验证进行变通处理。
- 每请求令牌不会创建每用户 MCP 协议会话，因为会话属于共享的客户端 bean。
  需要每用户协议隔离的应用程序必须自己管理客户端生命周期。
- 与服务器模块不同，客户端实现支持 `HttpClient` 和 `WebClient` 的 SSE 传输。
:::

## MCP Authorization Server {#mcp-authorization-server}

MCP Authorization Server 模块增强了 [Spring Security 的 OAuth 2.0 Authorization Server](https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/authorization-server/index.html)，添加了与 [MCP 授权规范](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)相关的功能，如动态客户端注册和资源指示器。

### 依赖项 {#dependencies-3}

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springaicommunity</groupId>
    <artifactId>mcp-authorization-server</artifactId>
</dependency>
```

```groovy [Gradle]
implementation 'org.springaicommunity:mcp-authorization-server'
```
:::

### 配置 {#configuration}

在 `application.yml` 中配置授权服务器：

```yaml
spring:
  application:
    name: sample-authorization-server
  security:
    oauth2:
      authorizationserver:
        client:
          default-client:
            token:
              access-token-time-to-live: 1h
            registration:
              client-id: "default-client"
              client-secret: "{noop}default-secret"
              client-authentication-methods:
                - "client_secret_basic"
                - "none"
              authorization-grant-types:
                - "authorization_code"
                - "client_credentials"
              redirect-uris:
                - "http://127.0.0.1:8080/authorize/oauth2/code/authserver"
                - "http://localhost:8080/authorize/oauth2/code/authserver"
                # mcp-inspector
                - "http://localhost:6274/oauth/callback"
                # claude code
                - "https://claude.ai/api/mcp/auth_callback"
    user:
      # 单个用户，名为 "user"
      name: user
      password: password

server:
  servlet:
    session:
      cookie:
        # 覆盖默认的 cookie 名称（JSESSIONID）。
        # 这允许在 localhost 上运行多个 Spring 应用程序，每个都有自己的 cookie。
        # 否则，由于 cookie 不考虑端口，它们会混淆。
        name: MCP_AUTHORIZATION_SERVER_SESSIONID
```

然后使用安全过滤器链激活授权服务器功能：

```java
@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
            // 所有请求必须经过身份验证
            .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
            // 启用授权服务器定制
            .with(McpAuthorizationServerConfigurer.mcpAuthorizationServer(), withDefaults())
            // 启用基于表单的登录，用于用户 "user"/"password"
            .formLogin(withDefaults())
            .build();
}
```

### 已知限制 {#known-limitations-3}

::: warning 警告
- 不支持 Spring WebFlux 服务器。
- 每个客户端支持所有 `resource` 标识符。
:::

## 示例和集成 {#samples-and-integrations}

[samples 目录](https://github.com/spring-ai-community/mcp-security/tree/main/samples)包含此项目中所有模块的工作示例，包括集成测试。

使用 `mcp-server-security` 和支持的 `mcp-authorization-server`，您可以与以下集成：

- Cursor
- Claude Desktop
- [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector)

::: info 注意
使用 [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector) 时，您可能需要禁用 CSRF 和 CORS 保护。
:::

## 其他资源 {#additional-resources}

- [MCP 授权规范](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization#communication-security)
- [MCP Security GitHub 仓库](https://github.com/spring-ai-community/mcp-security)
- [示例应用程序](https://github.com/spring-ai-community/mcp-security/tree/main/samples)
- [MCP 授权规范](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)
- [Spring Security OAuth 2.0 Resource Server](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/index.html)
- [Spring Security OAuth 2.0 Client](https://docs.spring.io/spring-security/reference/servlet/oauth2/client/index.html)
- [Spring Authorization Server](https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/authorization-server/index.html)
