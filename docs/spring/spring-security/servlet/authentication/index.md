# Authentication {#servlet-authentication}

Spring Security provides comprehensive support for [Authentication](/spring/spring-security/features/authentication/#authentication).
We start by discussing the overall [Servlet Authentication Architecture](/spring/spring-security/servlet/authentication/architecture).
As you might expect, this section is more abstract describing the architecture without much discussion on how it applies to concrete flows.

If you prefer, you can refer to [Authentication Mechanisms](#servlet-authentication-mechanisms) for concrete ways in which users can authenticate.
These sections focus on specific ways you may want to authenticate and point back at the architecture sections to describe how the specific flows work.

## Authentication Mechanisms {#servlet-authentication-mechanisms}

- [Username and Password](/spring/spring-security/servlet/authentication/passwords/#servlet-authentication-unpwd) - how to authenticate with a username/password
- [OAuth 2.0 Login](/spring/spring-security/servlet/oauth2/login/#oauth2login) - OAuth 2.0 Log In with OpenID Connect and non-standard OAuth 2.0 Login (i.e. GitHub)
- [SAML 2.0 Login](/spring/spring-security/servlet/saml2/#servlet-saml2) - SAML 2.0 Log In
- [Central Authentication Server (CAS)](/spring/spring-security/servlet/authentication/cas#servlet-cas) - Central Authentication Server (CAS) Support
- [Remember Me](/spring/spring-security/servlet/authentication/rememberme#servlet-rememberme) - how to remember a user past session expiration
- [JAAS Authentication](/spring/spring-security/servlet/authentication/jaas#servlet-jaas) - authenticate with JAAS
- [Pre-Authentication Scenarios](/spring/spring-security/servlet/authentication/preauth#servlet-preauth) - authenticate with an external mechanism such as [SiteMinder](https://www.siteminder.com/) or Java EE security but still use Spring Security for authorization and protection against common exploits.
- [X509 Authentication](/spring/spring-security/servlet/authentication/x509#servlet-x509) - X509 Authentication
