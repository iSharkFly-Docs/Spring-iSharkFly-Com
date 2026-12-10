# WebSocket Security {#nsa-websocket-security}

Spring Security 4.0+ provides support for authorizing messages.
One concrete example of where this is useful is to provide authorization in WebSocket based applications.

## &lt;websocket-message-broker&gt; {#nsa-websocket-message-broker}

The websocket-message-broker element has two different modes.
If the [websocket-message-broker@id](#nsa-websocket-message-broker-id) is not specified, then it will do the following things:

- Ensure that any SimpAnnotationMethodMessageHandler has the AuthenticationPrincipalArgumentResolver registered as a custom argument resolver.
  This allows the use of `@AuthenticationPrincipal` to resolve the principal of the current `Authentication`
- Ensures that the SecurityContextChannelInterceptor is automatically registered for the clientInboundChannel.
  This populates the SecurityContextHolder with the user that is found in the Message
- Ensures that a ChannelSecurityInterceptor is registered with the clientInboundChannel.
  This allows authorization rules to be specified for a message.
- Ensures that a CsrfChannelInterceptor is registered with the clientInboundChannel.
  This ensures that only requests from the original domain are enabled.
- Ensures that a CsrfTokenHandshakeInterceptor is registered with WebSocketHttpRequestHandler, TransportHandlingSockJsService, or DefaultSockJsService.
  This ensures that the expected CsrfToken from the HttpServletRequest is copied into the WebSocket Session attributes.

If additional control is necessary, the id can be specified and a ChannelSecurityInterceptor will be assigned to the specified id.
All the wiring with Spring’s messaging infrastructure can then be done manually.
This is more cumbersome, but provides greater control over the configuration.

### &lt;websocket-message-broker&gt; Attributes {#nsa-websocket-message-broker-attributes}

<a id="nsa-websocket-message-broker-id"></a>

- **id** A bean identifier, used for referring to the ChannelSecurityInterceptor bean elsewhere in the context.
  If specified, Spring Security requires explicit configuration within Spring Messaging.
  If not specified, Spring Security will automatically integrate with the messaging infrastructure as described in [nsa-websocket-message-broker](#nsa-websocket-message-broker)

<a id="nsa-websocket-message-broker-same-origin-disabled"></a>

- **same-origin-disabled** Disables the requirement for CSRF token to be present in the Stomp headers (default false).
  Changing the default is useful if it is necessary to allow other origins to make SockJS connections.

<a id="nsa-websocket-message-broker-authorization-manager-ref"></a>

- **authorization-manager-ref** Use this `AuthorizationManager` instance; when set, `use-authorization-manager` is ignored and assumed to be `true`

<a id="nsa-websocket-message-broker-use-authorization-manager"></a>

- **use-authorization-manager** Use `AuthorizationManager` API instead of `SecurityMetadataSource` API (defaults to true).

<a id="nsa-websocket-message-broker-security-context-holder-strategy-ref"></a>

- **security-context-holder-strategy-ref** Use this `SecurityContextHolderStrategy` (note only supported in conjunction with the `AuthorizationManager` API)

### Child Elements of &lt;websocket-message-broker&gt; {#nsa-websocket-message-broker-children}

- [expression-handler](/spring/spring-security/servlet/appendix/namespace/http#nsa-expression-handler)
- [intercept-message](#nsa-intercept-message)

## &lt;intercept-message&gt; {#nsa-intercept-message}

Defines an authorization rule for a message.

### Parent Elements of &lt;intercept-message&gt; {#nsa-intercept-message-parents}

- [websocket-message-broker](#nsa-websocket-message-broker)

### &lt;intercept-message&gt; Attributes {#nsa-intercept-message-attributes}

<a id="nsa-intercept-message-pattern"></a>

- **pattern** An ant based pattern that matches on the Message destination.
  For example, "/**" matches any Message with a destination; "/admin/**" matches any Message that has a destination that starts with "/admin/\*\*".

<a id="nsa-intercept-message-type"></a>

- **type** The type of message to match on.
  Valid values are defined in SimpMessageType (i.e. CONNECT, CONNECT_ACK, HEARTBEAT, MESSAGE, SUBSCRIBE, UNSUBSCRIBE, DISCONNECT, DISCONNECT_ACK, OTHER).

<a id="nsa-intercept-message-access"></a>

- **access** The expression used to secure the Message.
  For example, "denyAll" will deny access to all of the matching Messages; "permitAll" will grant access to all of the matching Messages; "hasRole('ADMIN') requires the current user to have the role 'ROLE_ADMIN' for the matching Messages.
