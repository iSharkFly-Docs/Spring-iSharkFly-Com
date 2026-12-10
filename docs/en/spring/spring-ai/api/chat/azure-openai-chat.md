# Azure OpenAI Chat

As of Spring AI `2.0.0-M5`, [OpenAI Chat](/spring/spring-ai/api/chat/openai-chat) should be use to access OpenAI models deployed on Azure / Microsoft Foundry.

## Custom Microsoft Entra credentials {#custom-microsoft-entra-credentials}

Use `AzureOpenAiCredentials` to authenticate with a custom Azure `TokenCredential`, such as a user-assigned managed identity:

```java
TokenCredential tokenCredential = new DefaultAzureCredentialBuilder()
    .managedIdentityClientId(clientId)
    .build();

OpenAiChatOptions options = OpenAiChatOptions.builder()
    .credential(AzureOpenAiCredentials.from(tokenCredential))
    .build();
```

Add `com.azure:azure-identity` to the application dependencies when using Microsoft Entra authentication.
