# Special Bean Types {#mvc-servlet-special-bean-types}

[See equivalent in the Reactive stack](/spring/spring-framework/web/webflux/dispatcher-handler#webflux-special-bean-types)

The `DispatcherServlet` delegates to special beans to process requests and render the
appropriate responses. By “special beans” we mean Spring-managed `Object` instances that
implement framework contracts. Those usually come with built-in contracts, but
you can customize their properties and extend or replace them.

The following table lists the special beans detected by the `DispatcherServlet`:

<a id="mvc-webappctx-special-beans-tbl"></a>

| Bean type | Explanation |
| --- | --- |
| `HandlerMapping` | Map a request to a handler along with a list of   [interceptors](/spring/spring-framework/web/webmvc/mvc-servlet/handlermapping-interceptor) for pre- and post-processing.   The mapping is based on some criteria, the details of which vary by `HandlerMapping`   implementation.<br><br>  The two main `HandlerMapping` implementations are `RequestMappingHandlerMapping`   (which supports `@RequestMapping` annotated methods) and `SimpleUrlHandlerMapping`   (which maintains explicit registrations of URI path patterns to handlers). |
| `HandlerAdapter` | Help the `DispatcherServlet` to invoke a handler mapped to a request, regardless of   how the handler is actually invoked. For example, invoking an annotated controller   requires resolving annotations. The main purpose of a `HandlerAdapter` is   to shield the `DispatcherServlet` from such details. |
| [`HandlerExceptionResolver`](/spring/spring-framework/web/webmvc/mvc-servlet/exceptionhandlers) | Strategy to resolve exceptions, possibly mapping them to handlers, to HTML error   views, or other targets. See [Exceptions](/spring/spring-framework/web/webmvc/mvc-servlet/exceptionhandlers). |
| [`ViewResolver`](/spring/spring-framework/web/webmvc/mvc-servlet/viewresolver) | Resolve logical `String`-based view names returned from a handler to an actual `View`   with which to render to the response. See [View Resolution](/spring/spring-framework/web/webmvc/mvc-servlet/viewresolver) and [View Technologies](/spring/spring-framework/web/webmvc-view). |
| [`LocaleResolver`](/spring/spring-framework/web/webmvc/mvc-servlet/localeresolver), [LocaleContextResolver](/spring/spring-framework/web/webmvc/mvc-servlet/localeresolver#mvc-timezone) | Resolve the `Locale` a client is using and possibly their time zone, in order to be able   to offer internationalized views. See [Locale](/spring/spring-framework/web/webmvc/mvc-servlet/localeresolver). |
| [`MultipartResolver`](/spring/spring-framework/web/webmvc/mvc-servlet/multipart) | Abstraction for parsing a multi-part request (for example, browser form file upload) with   the help of some multipart parsing library. See [Multipart Resolver](/spring/spring-framework/web/webmvc/mvc-servlet/multipart). |
| [`FlashMapManager`](/spring/spring-framework/web/webmvc/mvc-controller/ann-methods/flash-attributes) | Store and retrieve the “input” and the “output” `FlashMap` that can be used to pass   attributes from one request to another, usually across a redirect.   See [Flash Attributes](/spring/spring-framework/web/webmvc/mvc-controller/ann-methods/flash-attributes). |
