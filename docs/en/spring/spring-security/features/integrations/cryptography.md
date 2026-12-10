# Spring Security Crypto Module {#crypto}

<a id="spring-security-crypto-introduction"></a>

The Spring Security Crypto module provides support for symmetric encryption, key generation, and password encoding.
The code is distributed as part of the core module but has no dependencies on any other Spring Security (or Spring) code.

## Encryptors {#spring-security-crypto-encryption}

Spring Security provides [`AesGcmBytesEncryptor`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/crypto/encrypt/AesGcmBytesEncryptor.html) and [`AesCbcBytesEncryptor`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/crypto/encrypt/AesCbcBytesEncryptor.html) for constructing symmetric encryptors.
These can be used to encrypt data in raw `byte[]` form.
You can also construct [`TextEncryptor`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/crypto/encrypt/TextEncryptor.html) instances to encrypt text strings.
Encryptors are thread-safe.

::: info NOTE
Both `BytesEncryptor` and `TextEncryptor` are interfaces. `BytesEncryptor` has multiple implementations.
:::

### BytesEncryptor {#spring-security-crypto-encryption-bytes}

Use `AesGcmBytesEncryptor` to construct a BytesEncryptor with authenticated encryption:

::: code-group
```java [Java]
AesGcmBytesEncryptor.withPassword("password", "salt").build();
```

```kotlin [Kotlin]
AesGcmBytesEncryptor.withPassword("password", "salt").build()
```
:::

`AesGcmBytesEncryptor` uses 256-bit AES encryption with Galois Counter Mode (GCM), providing [authenticated encryption](https://en.wikipedia.org/wiki/Authenticated_encryption) (AEAD).
It derives the secret key using PKCS #5’s PBKDF2 (Password-Based Key Derivation Function #2).
The password used to generate the SecretKey should be kept in a secure place and not be shared.
The salt is used to prevent dictionary attacks against the key in the event your encrypted data is compromised.
A 16-byte random initialization vector is also applied so each encrypted message is unique.

The provided salt should be in hex-encoded String form, be random, and be at least 8 bytes in length.
You can generate such a salt by using a `KeyGenerator`:

::: code-group
```java [Java]
String salt = KeyGenerators.string().generateKey(); // generates a random 8-byte salt that is then hex-encoded
```

```kotlin [Kotlin]
val salt = KeyGenerators.string().generateKey() // generates a random 8-byte salt that is then hex-encoded
```
:::

Users who require CBC mode may use `AesCbcBytesEncryptor`:

::: code-group
```java [Java]
AesCbcBytesEncryptor.withPassword("password", "salt").build();
```

```kotlin [Kotlin]
AesCbcBytesEncryptor.withPassword("password", "salt").build()
```
:::

This mode is not [authenticated](https://en.wikipedia.org/wiki/Authenticated_encryption) and does not provide any
guarantees about the authenticity of the data.
For a more secure alternative, users should prefer `AesGcmBytesEncryptor`.

### TextEncryptor {#spring-security-crypto-encryption-text}

Use `AesCbcBytesEncryptor` to encrypt text data:

::: code-group
```java [Java]
AesCbcBytesEncryptor.withPassword("password", "salt").build();
```

```kotlin [Kotlin]
AesCbcBytesEncryptor.withPassword("password", "salt").build()
```
:::

`AesCbcBytesEncryptor` encrypts data as raw bytes.
You can hex-encode the result for easy storage on the filesystem or in the database.

::: info NOTE
Queryable text encryption (encrypting such that the same plaintext always produces the same ciphertext) is no longer recommended, as it relies on a fixed initialization vector and does not provide adequate security.
Instead, look to your data store for a mechanism to query encrypted data.
:::

## Key Generators {#spring-security-crypto-keygenerators}

The [`KeyGenerators`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/crypto/keygen/KeyGenerators.html) class provides a number of convenience factory methods for constructing different types of key generators.
By using this class, you can create a [`BytesKeyGenerator`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/crypto/keygen/BytesKeyGenerator.html) to generate `byte[]` keys.
You can also construct a [`StringKeyGenerator`](https://docs.spring.io/spring-security/site/docs/7.1.3/api/org/springframework/security/crypto/keygen/StringKeyGenerator.html) to generate string keys.
`KeyGenerators` is a thread-safe class.

### BytesKeyGenerator {#byteskeygenerator}

You can use the `KeyGenerators.secureRandom` factory methods to generate a `BytesKeyGenerator` backed by a `SecureRandom` instance:

::: code-group
```java [Java]
BytesKeyGenerator generator = KeyGenerators.secureRandom();
byte[] key = generator.generateKey();
```

```kotlin [Kotlin]
val generator = KeyGenerators.secureRandom()
val key = generator.generateKey()
```
:::

The default key length is 8 bytes.
A `KeyGenerators.secureRandom` variant provides control over the key length:

::: code-group
```java [Java]
KeyGenerators.secureRandom(16);
```

```kotlin [Kotlin]
KeyGenerators.secureRandom(16)
```
:::

Use the `KeyGenerators.shared` factory method to construct a BytesKeyGenerator that always returns the same key on every invocation:

::: code-group
```java [Java]
KeyGenerators.shared(16);
```

```kotlin [Kotlin]
KeyGenerators.shared(16)
```
:::

### StringKeyGenerator {#stringkeygenerator}

You can use the `KeyGenerators.string` factory method to construct an 8-byte, `SecureRandom` `KeyGenerator` that hex-encodes each key as a `String`:

::: code-group
```java [Java]
KeyGenerators.string();
```

```kotlin [Kotlin]
KeyGenerators.string()
```
:::

## Password Encoding {#spring-security-crypto-passwordencoders}

The password package of the `spring-security-crypto` module provides support for encoding passwords.
`PasswordEncoder` is the central service interface and has the following signature:

```java
public interface PasswordEncoder {
	String encode(CharSequence rawPassword);

	boolean matches(CharSequence rawPassword, String encodedPassword);

	default boolean upgradeEncoding(String encodedPassword) {
		return false;
	}
}
```

The `matches` method returns true if the `rawPassword`, once encoded, equals the `encodedPassword`.
This method is designed to support password-based authentication schemes.

The `BCryptPasswordEncoder` implementation uses the widely supported “bcrypt” algorithm to hash the passwords.
Bcrypt uses a random 16-byte salt value and is a deliberately slow algorithm, to hinder password crackers.
You can tune the amount of work it does by using the `strength` parameter, which takes a value from 4 to 31.
The higher the value, the more work has to be done to calculate the hash.
The default value is `10`.
You can change this value in your deployed system without affecting existing passwords, as the value is also stored in the encoded hash.
The following example uses the `BCryptPasswordEncoder`:

::: code-group
```java [Java]
// Create an encoder with strength 16
BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(16);
String result = encoder.encode("myPassword");
assertTrue(encoder.matches("myPassword", result));
```

```kotlin [Kotlin]
// Create an encoder with strength 16
val encoder = BCryptPasswordEncoder(16)
val result: String = encoder.encode("myPassword")
assertTrue(encoder.matches("myPassword", result))
```
:::

The `Pbkdf2PasswordEncoder` implementation uses PBKDF2 algorithm to hash the passwords.
To defeat password cracking, PBKDF2 is a deliberately slow algorithm and should be tuned to take about .5 seconds to verify a password on your system.
The following system uses the `Pbkdf2PasswordEncoder`:

::: code-group
```java [Java]
// Create an encoder with all the defaults
Pbkdf2PasswordEncoder encoder = Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8();
String result = encoder.encode("myPassword");
assertTrue(encoder.matches("myPassword", result));
```

```kotlin [Kotlin]
// Create an encoder with all the defaults
val encoder = Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8()
val result: String = encoder.encode("myPassword")
assertTrue(encoder.matches("myPassword", result))
```
:::
