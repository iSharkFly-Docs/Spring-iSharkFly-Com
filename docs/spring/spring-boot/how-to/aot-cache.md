# AOT Cache {#howto.aot-cache}

This section includes information about using AOT cache with Spring Boot applications.
For an overview of Spring Boot support for AOT cache, see [AOT Cache](/spring/spring-boot/reference/packaging/aot-cache).

## Packaging an Application Using AOT Cache and Buildpacks {#howto.aot-cache.buildpacks}

Spring Boot’s [support for Cloud Native Buildpacks](/spring/spring-boot/reference/packaging/container-images/cloud-native-buildpacks) along with the [Paketo Java buildpack](https://paketo.io/docs/reference/java-reference) and its [Spring Boot support](https://paketo.io/docs/reference/java-reference/#spring-boot-applications) can be used to generate a Docker image containing an AOT Cache-optimized application.

To enable the AOT Cache in a generated Docker image, you have to use Java 25 or later, and the buildpack environment variable `BP_JVM_AOTCACHE_ENABLED` should be set to `true` when building the image as described in the [Maven plugin](https://docs.spring.io/spring-boot/4.1/maven-plugin/build-image.html#build-image.examples.builder-configuration) and [Gradle plugin](https://docs.spring.io/spring-boot/4.1/gradle-plugin/packaging-oci-image.html#build-image.examples.builder-configuration) documentation.
This will cause the buildpack to do a training run of the application, save the AOT Cache in the image, and use the AOT Cache when launching the application.

The Paketo Buildpack for Spring Boot [documentation](https://github.com/paketo-buildpacks/spring-boot?tab=readme-ov-file#configuration) has information on other configuration options that can be enabled with builder environment variables, like `TRAINING_RUN_JAVA_TOOL_OPTIONS` that allows to override the default `JAVA_TOOL_OPTIONS`, only for the AOT Cache training run.

## Packaging an Application Using AOT Cache and Dockerfiles {#howto.aot-cache.dockerfiles}

If you don’t want to use Cloud Native Buildpacks, it is possible to use AOT cache (or CDS) with a `Dockerfile`.
For more information about that, please see the [Dockerfiles reference documentation](/spring/spring-boot/reference/packaging/container-images/dockerfiles#packaging.container-images.dockerfiles.aot-cache).

## Preventing Remote Services Interaction During the Training Run {#howto.aot-cache.training-run-configuration}

When performing the training run, it may be needed to customize the Spring Boot application configuration to prevent connections to remote services that may happen before the Spring lifecycle is started.
This can typically happen with early database interactions and can be handled via related configuration that can be applied by default to your application (or specifically to the training run) to prevent such interactions, see [related documentation](https://github.com/spring-projects/spring-lifecycle-smoke-tests/blob/main/README.adoc#training-run-configuration).
