# ETL 管道

提取、转换和加载（ETL）框架是检索增强生成（RAG）用例中数据处理的核心。

ETL 管道协调从原始数据源到结构化向量存储的流程，确保数据以最佳格式供 AI 模型检索。

RAG 用例是通过从数据体中检索相关信息来增强生成模型的能力，以提高生成输出的质量和相关性。

## API 概述 {#api-overview}

ETL 管道创建、转换和存储 `Document` 实例。

![Spring AI Message API](/spring/spring-ai/images/spring-ai-document1-api.jpg)

`Document` 类包含文本、元数据以及可选的其他媒体类型，如图像、音频和视频。

ETL 管道有三个主要组件：

- `DocumentReader` 实现 `Supplier<List<Document>>`
- `DocumentTransformer` 实现 `Function<List<Document>, List<Document>>`
- `DocumentWriter` 实现 `Consumer<List<Document>>`

`Document` 类的内容是借助 `DocumentReader` 从 PDF、文本文件和其他文档类型创建的。

要构建一个简单的 ETL 管道，您可以将每种类型的实例链接在一起。

![etl pipeline](/spring/spring-ai/images/etl-pipeline.jpg)

假设我们有以下三种 ETL 类型的实例：

- `PagePdfDocumentReader` 是 `DocumentReader` 的实现
- `TokenTextSplitter` 是 `DocumentTransformer` 的实现
- `VectorStore` 是 `DocumentWriter` 的实现

要执行将数据基本加载到向量数据库以用于检索增强生成模式，请使用以下 Java 函数风格语法代码。

```java
vectorStore.accept(tokenTextSplitter.apply(pdfReader.get()));
```

或者，您可以使用更自然地表达领域的方法名称：

```java
vectorStore.write(tokenTextSplitter.split(pdfReader.read()));
```

## ETL 接口 {#etl-interfaces}

ETL 管道由以下接口和实现组成。
详细的 ETL 类图显示在 [etl-class-diagram](#etl-class-diagram) 部分。

### DocumentReader {#documentreader}

从不同来源提供文档源。

```java
public interface DocumentReader extends Supplier<List<Document>> {

    default List<Document> read() {
		return get();
	}
}
```

### DocumentTransformer {#documenttransformer}

作为处理工作流的一部分转换一批文档。

```java
public interface DocumentTransformer extends Function<List<Document>, List<Document>> {

    default List<Document> transform(List<Document> transform) {
		return apply(transform);
	}
}
```

### DocumentWriter {#documentwriter}

管理 ETL 过程的最后阶段，准备文档以供存储。

```java
public interface DocumentWriter extends Consumer<List<Document>> {

    default void write(List<Document> documents) {
		accept(documents);
	}
}
```

### ETL 类图 {#etl-class-diagram}

以下类图说明了 ETL 接口和实现。

![etl class diagram](/spring/spring-ai/images/etl-class-diagram.jpg)

## DocumentReaders {#documentreaders}

::: warning 警告
下面描述的大多数 `DocumentReader` 和 `DocumentWriter` 实现是使用 `Resource` 或资源模式构造的，并在内部使用 `DefaultResourceLoader` 或其变体来访问存储。应注意不要使用直接用户提供的 URL 构造此类实例，因为这会产生安全隐患。
:::

### JSON {#json}

`JsonReader` 处理 JSON 文档，将它们转换为 `Document` 对象列表。

#### 示例 {#example}

```java
@Component
class MyJsonReader {

	private final Resource resource;

    MyJsonReader(@Value("classpath:bikes.json") Resource resource) {
        this.resource = resource;
    }

	List<Document> loadJsonAsDocuments() {
        JsonReader jsonReader = new JsonReader(this.resource, "description", "content");
        return jsonReader.get();
	}
}
```

#### 构造函数选项 {#constructor-options}

`JsonReader` 提供了几个构造函数选项：

1. `JsonReader(Resource resource)`
2. `JsonReader(Resource resource, String... jsonKeysToUse)`
3. `JsonReader(Resource resource, JsonMetadataGenerator jsonMetadataGenerator, String... jsonKeysToUse)`

#### 参数 {#parameters}

- `resource`：指向 JSON 文件的 Spring `Resource` 对象。
- `jsonKeysToUse`：JSON 中应用作结果 `Document` 对象中文本内容的键数组。
- `jsonMetadataGenerator`：可选的 `JsonMetadataGenerator`，用于为每个 `Document` 创建元数据。

#### 行为 {#behavior}

`JsonReader` 按如下方式处理 JSON 内容：

- 它可以处理 JSON 数组和单个 JSON 对象。

- 对于每个 JSON 对象（无论是在数组中还是单个对象）：

  - 它根据指定的 `jsonKeysToUse` 提取内容。
  - 如果未指定键，它使用整个 JSON 对象作为内容。
  - 它使用提供的 `JsonMetadataGenerator`（如果未提供则使用空的）生成元数据。
  - 它使用提取的内容和元数据创建一个 `Document` 对象。

#### 使用 JSON Pointers {#using-json-pointers}

`JsonReader` 现在支持使用 JSON Pointers 检索 JSON 文档的特定部分。此功能允许您轻松从复杂的 JSON 结构中提取嵌套数据。

##### get 方法 {#the-53-method}

```java
public List<Document> get(String pointer)
```

此方法允许您使用 JSON Pointer 检索 JSON 文档的特定部分。

###### 参数 {#parameters-2}

- `pointer`：一个 JSON Pointer 字符串（如 RFC 6901 中定义的），用于定位 JSON 结构中的所需元素。

###### 返回值 {#return-value}

- 返回一个 `List<Document>`，包含从指针定位的 JSON 元素解析的文档。

###### 行为 {#behavior-2}

- 该方法使用提供的 JSON Pointer 导航到 JSON 结构中的特定位置。

- 如果指针有效并指向现有元素：

  - 对于 JSON 对象：它返回一个包含单个 Document 的列表。
  - 对于 JSON 数组：它返回一个 Document 列表，数组中的每个元素一个。

- 如果指针无效或指向不存在的元素，它会抛出 `IllegalArgumentException`。

###### 示例 {#example-2}

```java
JsonReader jsonReader = new JsonReader(resource, "description");
List<Document> documents = this.jsonReader.get("/store/books/0");
```

#### 示例 JSON 结构 {#example-json-structure}

```json
[
  {
    "id": 1,
    "brand": "Trek",
    "description": "A high-performance mountain bike for trail riding."
  },
  {
    "id": 2,
    "brand": "Cannondale",
    "description": "An aerodynamic road bike for racing enthusiasts."
  }
]
```

在此示例中，如果 `JsonReader` 配置了 `"description"` 作为 `jsonKeysToUse`，它将创建 `Document` 对象，其中内容是数组中每辆自行车的"description"字段的值。

#### 注意事项 {#notes}

- `JsonReader` 使用 Jackson 进行 JSON 解析。
- 它可以通过对数组使用流处理来高效处理大型 JSON 文件。
- 如果在 `jsonKeysToUse` 中指定了多个键，内容将是这些键值的连接。
- 读取器很灵活，可以通过自定义 `jsonKeysToUse` 和 `JsonMetadataGenerator` 来适应各种 JSON 结构。

### Text {#text}

`TextReader` 处理纯文本文档，将它们转换为 `Document` 对象列表。

#### 示例 {#example-3}

```java
@Component
class MyTextReader {

    private final Resource resource;

    MyTextReader(@Value("classpath:text-source.txt") Resource resource) {
        this.resource = resource;
    }

	List<Document> loadText() {
		TextReader textReader = new TextReader(this.resource);
		textReader.getCustomMetadata().put("filename", "text-source.txt");

		return textReader.read();
    }
}
```

#### 构造函数选项 {#constructor-options-2}

`TextReader` 提供两个构造函数选项：

1. `TextReader(String resourceUrl)`
2. `TextReader(Resource resource)`

#### 参数 {#parameters-3}

- `resourceUrl`：表示要读取的资源 URL 的字符串。
- `resource`：指向文本文件的 Spring `Resource` 对象。

#### 配置 {#configuration}

- `setCharset(Charset charset)`：设置用于读取文本文件的字符集。默认为 UTF-8。
- `getCustomMetadata()`：返回一个可变映射，您可以在其中添加文档的自定义元数据。

#### 行为 {#behavior-3}

`TextReader` 按如下方式处理文本内容：

- 它将文本文件的全部内容读入单个 `Document` 对象。

- 文件的内容成为 `Document` 的内容。

- 元数据自动添加到 `Document`：

  - `charset`：用于读取文件的字符集（默认："UTF-8"）。
  - `source`：源文本文件的文件名。

- 通过 `getCustomMetadata()` 添加的任何自定义元数据都包含在 `Document` 中。

#### 注意事项 {#notes-2}

- `TextReader` 将整个文件内容读入内存，因此可能不适合非常大的文件。
- 如果您需要将文本分割成更小的块，可以在读取文档后使用文本分割器，如 `TokenTextSplitter`：

```java
List<Document> documents = textReader.get();
List<Document> splitDocuments = TokenTextSplitter.builder().build().apply(this.documents);
```

- 读取器使用 Spring 的 `Resource` 抽象，允许它从各种来源（类路径、文件系统、URL 等）读取。
- 可以使用 `getCustomMetadata()` 方法向读取器创建的所有文档添加自定义元数据。

### HTML (JSoup) {#html-jsoup}

`JsoupDocumentReader` 使用 JSoup 库处理 HTML 文档，将它们转换为 `Document` 对象列表。

#### 依赖项 {#dependencies}

使用 Maven 或 Gradle 将依赖项添加到您的项目。

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-jsoup-document-reader</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-jsoup-document-reader'
}
```
:::

#### 示例 {#example-4}

```java
@Component
class MyHtmlReader {

    private final Resource resource;

    MyHtmlReader(@Value("classpath:/my-page.html") Resource resource) {
        this.resource = resource;
    }

    List<Document> loadHtml() {
        JsoupDocumentReaderConfig config = JsoupDocumentReaderConfig.builder()
            .selector("article p") // Extract paragraphs within <article> tags
            .charset("ISO-8859-1")  // Use ISO-8859-1 encoding
            .includeLinkUrls(true) // Include link URLs in metadata
            .metadataTags(List.of("author", "date")) // Extract author and date meta tags
            .additionalMetadata("source", "my-page.html") // Add custom metadata
            .build();

        JsoupDocumentReader reader = new JsoupDocumentReader(this.resource, config);
        return reader.get();
    }
}
```

`JsoupDocumentReaderConfig` 允许您自定义 `JsoupDocumentReader` 的行为：

- `charset`：指定 HTML 文档的字符编码（默认为"UTF-8"）。
- `selector`：JSoup CSS 选择器，指定从哪些元素提取文本（默认为"body"）。
- `separator`：用于连接多个选定元素文本的字符串（默认为"\\n"）。
- `allElements`：如果为 `true`，则从 `<body>` 元素提取所有文本，忽略 `selector`（默认为 `false`）。
- `groupByElement`：如果为 `true`，则为 `selector` 匹配的每个元素创建单独的 `Document`（默认为 `false`）。
- `includeLinkUrls`：如果为 `true`，则提取绝对链接 URL 并将其添加到元数据（默认为 `false`）。
- `metadataTags`：要从中提取内容的 `<meta>` 标签名称列表（默认为 `["description", "keywords"]`）。
- `additionalMetadata`：允许您向所有创建的 `Document` 对象添加自定义元数据。

#### 示例文档：my-page.html {#sample-document-my-page-html}

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>My Web Page</title>
    <meta name="description" content="A sample web page for Spring AI">
    <meta name="keywords" content="spring, ai, html, example">
    <meta name="author" content="John Doe">
    <meta name="date" content="2024-01-15">
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <header>
        <h1>Welcome to My Page</h1>
    </header>
    <nav>
        <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/about">About</a></li>
        </ul>
    </nav>
    <article>
        <h2>Main Content</h2>
        <p>This is the main content of my web page.</p>
        <p>It contains multiple paragraphs.</p>
        <a href="https://www.example.com">External Link</a>
    </article>
    <footer>
        <p>&copy; 2024 John Doe</p>
    </footer>
</body>
</html>
```

行为：

`JsoupDocumentReader` 处理 HTML 内容并根据配置创建 `Document` 对象：

- `selector` 确定用于文本提取的元素。
- 如果 `allElements` 为 `true`，`<body>` 中的所有文本都提取到单个 `Document` 中。
- 如果 `groupByElement` 为 `true`，每个匹配 `selector` 的元素创建单独的 `Document`。
- 如果 `allElements` 和 `groupByElement` 都不为 `true`，则匹配 `selector` 的所有元素的文本使用 `separator` 连接。
- 文档标题、指定 `<meta>` 标签的内容以及（可选）链接 URL 添加到 `Document` 元数据中。
- base URI 用于解析相对链接，将从 URL 资源中提取。

读取器保留所选元素的文本内容，但删除其中的任何 HTML 标签。

### Markdown {#markdown}

`MarkdownDocumentReader` 处理 Markdown 文档，将它们转换为 `Document` 对象列表。

#### 依赖项 {#dependencies-2}

使用 Maven 或 Gradle 将依赖项添加到您的项目。

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-markdown-document-reader</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-markdown-document-reader'
}
```
:::

#### 示例 {#example-5}

```java
@Component
class MyMarkdownReader {

    private final Resource resource;

    MyMarkdownReader(@Value("classpath:code.md") Resource resource) {
        this.resource = resource;
    }

    List<Document> loadMarkdown() {
        MarkdownDocumentReaderConfig config = MarkdownDocumentReaderConfig.builder()
            .withHorizontalRuleCreateDocument(true)
            .withIncludeCodeBlock(false)
            .withIncludeBlockquote(false)
            .withAdditionalMetadata("filename", "code.md")
            .build();

        MarkdownDocumentReader reader = new MarkdownDocumentReader(this.resource, config);
        return reader.get();
    }
}
```

`MarkdownDocumentReaderConfig` 允许您自定义 MarkdownDocumentReader 的行为：

- `horizontalRuleCreateDocument`：设置为 `true` 时，Markdown 中的水平线将创建新的 `Document` 对象。
- `includeCodeBlock`：设置为 `true` 时，代码块将包含在与周围文本相同的 `Document` 中。设置为 `false` 时，代码块创建单独的 `Document` 对象。
- `includeBlockquote`：设置为 `true` 时，引用块将包含在与周围文本相同的 `Document` 中。设置为 `false` 时，引用块创建单独的 `Document` 对象。
- `additionalMetadata`：允许您向所有创建的 `Document` 对象添加自定义元数据。

#### 示例文档：code.md {#sample-document-code-md}

````markdown
This is a Java sample application:

```java
package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class DemoApplication {
    public static void main(String[] args) {
        SpringApplication.run(DemoApplication.class, args);
    }
}
```

Markdown also provides the possibility to `use inline code formatting throughout` the entire sentence.

---

Another possibility is to set block code without specific highlighting:

```
./mvnw spring-javaformat:apply
```
````

行为：MarkdownDocumentReader 处理 Markdown 内容并根据配置创建 Document 对象：

- 标题成为 Document 对象中的元数据。
- 段落成为 Document 对象的内容。
- 代码块可以分离到自己的 Document 对象中，或与周围文本一起包含。
- 引用块可以分离到自己的 Document 对象中，或与周围文本一起包含。
- 水平线可用于将内容分割成单独的 Document 对象。

读取器在 Document 对象的内容中保留内联代码、列表和文本样式等格式。

### PDF Page {#pdf-page}

`PagePdfDocumentReader` 使用 Apache PdfBox 库解析 PDF 文档。

#### 依赖项 {#dependencies-3}

使用 Maven 或 Gradle 将依赖项添加到您的项目。

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-pdf-document-reader</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-pdf-document-reader'
}
```
:::

#### 示例 {#example-6}

```java
@Component
public class MyPagePdfDocumentReader {

	List<Document> getDocsFromPdf() {

		PagePdfDocumentReader pdfReader = new PagePdfDocumentReader("classpath:/sample1.pdf",
				PdfDocumentReaderConfig.builder()
					.withPageTopMargin(0)
					.withPageExtractedTextFormatter(ExtractedTextFormatter.builder()
						.withNumberOfTopTextLinesToDelete(0)
						.build())
					.withPagesPerDocument(1)
					.build());

		return pdfReader.read();
    }

}
```

### PDF Paragraph {#pdf-paragraph}

`ParagraphPdfDocumentReader` 使用 PDF 目录（如 TOC）信息将输入 PDF 分割成文本段落，并为每个段落输出单个 `Document`。
注意：并非所有 PDF 文档都包含 PDF 目录。

#### 依赖项 {#dependencies-4}

使用 Maven 或 Gradle 将依赖项添加到您的项目。

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-pdf-document-reader</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-pdf-document-reader'
}
```
:::

#### 示例 {#example-7}

```java
@Component
public class MyPagePdfDocumentReader {

	List<Document> getDocsFromPdfWithCatalog() {

        ParagraphPdfDocumentReader pdfReader = new ParagraphPdfDocumentReader("classpath:/sample1.pdf",
                PdfDocumentReaderConfig.builder()
                    .withPageTopMargin(0)
                    .withPageExtractedTextFormatter(ExtractedTextFormatter.builder()
                        .withNumberOfTopTextLinesToDelete(0)
                        .build())
                    .withPagesPerDocument(1)
                    .build());

	    return pdfReader.read();
    }
}
```

### Tika (DOCX, PPTX, HTML...) {#tika-docx-pptx-html}

`TikaDocumentReader` 使用 Apache Tika 从各种文档格式提取文本，如 PDF、DOC/DOCX、PPT/PPTX 和 HTML。有关支持格式的完整列表，请参阅 [Tika 文档](https://tika.apache.org/3.1.0/formats.html)。

#### 依赖项 {#dependencies-5}

使用 Maven 或 Gradle 将依赖项添加到您的项目。

::: code-group
```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-tika-document-reader</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-tika-document-reader'
}
```
:::

#### 示例 {#example-8}

```java
@Component
class MyTikaDocumentReader {

    private final Resource resource;

    MyTikaDocumentReader(@Value("classpath:/word-sample.docx")
                            Resource resource) {
        this.resource = resource;
    }

    List<Document> loadText() {
        TikaDocumentReader tikaDocumentReader = new TikaDocumentReader(this.resource);
        return tikaDocumentReader.read();
    }
}
```

#### 限制提取的文本 {#limiting-the-extracted-text}

提取的文本保存在内存中，因此读取器每个文档最多提取 `TikaDocumentReader.DEFAULT_MAX_CHARACTERS`（10,000,000）个字符，如果文档超过该限制则抛出 `IllegalStateException`。
这可以防止大型文档耗尽 JVM 堆。

该限制是绝对上限，补充了 Apache Tika 自己应用的保护。
Tika 会拒绝提取文本与其输入不成比例的文档，但该保护是相对于输入大小的，因此足够大的输入仍然可以扩展到任意数量的文本而不会触发它。

传递显式限制以读取更大的文档，或使用 `-1` 完全禁用限制。
由于提取的文本保存在内存中，禁用限制仅对来自受信任来源的文档是安全的。

```java
List<Document> loadText() {
    TikaDocumentReader tikaDocumentReader = new TikaDocumentReader(this.resource, 20_000_000,
            ExtractedTextFormatter.defaults());
    return tikaDocumentReader.read();
}
```

该限制限制的是提取的文本，而不是输入的大小。
当文档来自不受信任的来源时，还要限制输入本身的大小，例如使用 `spring.servlet.multipart.max-file-size` 属性用于上传。

## Transformers {#transformers}

### TextSplitter {#textsplitter}

`TextSplitter` 是一个抽象基类，帮助将文档分割以适应 AI 模型的上下文窗口。

### TokenTextSplitter {#tokentextsplitter}

`TokenTextSplitter` 是 `TextSplitter` 的实现，根据令牌数将文本分割成块。它支持可配置的编码类型（例如 `CL100K_BASE`、`P50K_BASE`、`O200K_BASE`），默认为 `CL100K_BASE`。

#### 用法 {#usage}

##### 基本用法 {#basic-usage}

```java
@Component
class MyTokenTextSplitter {

    public List<Document> splitDocuments(List<Document> documents) {
        TokenTextSplitter splitter = TokenTextSplitter.builder().build();
        return splitter.apply(documents);
    }

    public List<Document> splitCustomized(List<Document> documents) {
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(1000)
            .withMinChunkSizeChars(400)
            .withMinChunkLengthToEmbed(10)
            .withMaxNumChunks(5000)
            .withKeepSeparator(true)
            .build();
        return splitter.apply(documents);
    }
}
```

##### 自定义编码类型 {#custom-encoding-type}

您可以配置用于分词的编码类型。这在使用不同分词器的模型时很有用：

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withEncodingType(EncodingType.O200K_BASE)
    .withChunkSize(1000)
    .build();
```

##### 自定义标点符号 {#custom-punctuation-marks}

您可以自定义用于将文本分割成语义有意义的块的标点符号。这对于国际化特别有用：

```java
@Component
class MyInternationalTextSplitter {

    public List<Document> splitChineseText(List<Document> documents) {
        // Use Chinese punctuation marks
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(800)
            .withMinChunkSizeChars(350)
            .withPunctuationMarks(List.of('。', '？', '！', '；'))  // Chinese punctuation
            .build();

        return splitter.apply(documents);
    }

    public List<Document> splitWithCustomMarks(List<Document> documents) {
        // Mix of English and other punctuation marks
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(800)
            .withPunctuationMarks(List.of('.', '?', '!', '\n', ';', ':', '。'))
            .build();

        return splitter.apply(documents);
    }
}
```

##### 块重叠 {#chunk-overlap}

默认情况下，连续的块不共享文本。
落在块边界上的句子会被分割到两个块中，两个块都不完整地包含它。
设置块重叠可以让每个块以前一个块的最后几个令牌开始：

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withChunkSize(800)
    .withChunkOverlap(100)
    .build();
```

有了重叠，边界附近的文本（如"set the timeout to 30 seconds"）至少在一个块中完整出现，因此搜索可以找到它。
重叠计入块大小，因此块永远不会超过 `chunkSize`。
共享的令牌在它们出现的每个块中存储和嵌入一次，这会增加存储和嵌入成本。
重叠必须为零或更大，且小于 `chunkSize`。

#### 配置 {#configuration-2}

使用 `TokenTextSplitter.builder()` 创建实例。所有构造函数都已弃用，推荐使用构建器。

#### 参数 {#parameters-4}

- `encodingType`：要使用的分词器编码类型（默认：`CL100K_BASE`）。支持的值包括 `CL100K_BASE`、`P50K_BASE` 和 `O200K_BASE`。
- `chunkSize`：每个文本块的目标大小（以令牌为单位）（默认：800）。
- `chunkOverlap`：每个块从前一个块末尾重复的令牌数（默认：0，无重叠）。
- `minChunkSizeChars`：每个文本块的最小大小（以字符为单位）（默认：350）。
- `minChunkLengthToEmbed`：要包含的块的最小长度（默认：5）。
- `maxNumChunks`：从文本生成的最大块数（默认：10000）。
- `keepSeparator`：是否在块中保留分隔符（如换行符）（默认：true）。
- `punctuationMarks`：用作分割句子边界的字符列表（默认：`.`、`?`、`!`、`\n`）。

#### 行为 {#behavior-4}

`TokenTextSplitter` 按如下方式处理文本内容：

1. 它使用 CL100K_BASE 编码将输入文本编码为令牌。

2. 它根据 `chunkSize` 将编码后的文本分割成块。

3. 对于每个块：

   1. 它将块解码回文本。
   2. **仅当总令牌数超过块大小时**，它尝试在 `minChunkSizeChars` 之后找到合适的断点（使用配置的 `punctuationMarks`）。
   3. 如果找到断点，它在该点截断块。
   4. 它修剪块并根据 `keepSeparator` 设置可选地删除换行符。
   5. 如果结果块长于 `minChunkLengthToEmbed`，它被添加到输出。
   6. 下一个块从这个块结束的地方开始，或者当设置重叠时，从 `chunkOverlap` 个令牌之前开始。

4. 此过程继续，直到处理完所有令牌或达到 `maxNumChunks`。

5. 任何剩余文本如果长于 `minChunkLengthToEmbed` 则作为最终块添加。

::: warning 警告
基于标点符号的分割仅在令牌数超过块大小时应用。恰好匹配或小于块大小的文本作为单个块返回，不进行基于标点符号的截断。这可以防止对小文本进行不必要的分割。
:::

#### 示例 {#example-9}

```java
Document doc1 = new Document("This is a long piece of text that needs to be split into smaller chunks for processing.",
        Map.of("source", "example.txt"));
Document doc2 = new Document("Another document with content that will be split based on token count.",
        Map.of("source", "example2.txt"));

TokenTextSplitter splitter = TokenTextSplitter.builder().build();
List<Document> splitDocuments = splitter.apply(List.of(doc1, doc2));

for (Document doc : splitDocuments) {
    System.out.println("Chunk: " + doc.getContent());
    System.out.println("Metadata: " + doc.getMetadata());
}
```

#### 注意事项 {#notes-3}

- `TokenTextSplitter` 使用 `jtokkit` 库中的 CL100K_BASE 编码，与较新的 OpenAI 模型兼容。
- 分割器尝试通过在可能的情况下在句子边界断开来创建语义有意义的块。
- 原始文档的元数据被保留并复制到从该文档派生的所有块。
- 如果 `copyContentFormatter` 设置为 `true`（默认行为），原始文档的内容格式化器（如果设置）也会复制到派生的块。
- 此分割器对于为具有令牌限制的大型语言模型准备文本特别有用，确保每个块在模型的处理容量内。
- **自定义标点符号**：默认标点符号（`.`、`?`、`!`、`\n`）适用于英文文本。对于其他语言或专门内容，请使用构建器的 `withPunctuationMarks()` 方法自定义标点符号。
- **性能考虑**：虽然分割器可以处理任意数量的标点符号，但建议将列表保持在合理的小范围内（少于 20 个字符）以获得最佳性能，因为每个标记都会为每个块检查。
- **可扩展性**：`getLastPunctuationIndex(String)` 方法是 `protected` 的，允许子类覆盖标点符号检测逻辑以用于专门用例。
- **小文本处理**：从 2.0 版本开始，小文本（令牌数等于或低于块大小）不再在标点符号处分割，防止对已经在大小限制内的内容进行不必要的碎片化。

### ContentFormatTransformer {#contentformattransformer}

确保所有文档的内容格式一致。

### KeywordMetadataEnricher {#keywordmetadataenricher}

`KeywordMetadataEnricher` 是一个 `DocumentTransformer`，使用生成式 AI 模型从文档内容中提取关键词并将其添加为元数据。

#### 用法 {#usage-2}

```java
@Component
class MyKeywordEnricher {

    private final ChatModel chatModel;

    MyKeywordEnricher(ChatModel chatModel) {
        this.chatModel = chatModel;
    }

    List<Document> enrichDocuments(List<Document> documents) {
        KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordCount(5)
                .build();

        // Or use custom templates
        KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
               .keywordsTemplate(YOUR_CUSTOM_TEMPLATE)
               .build();

        return enricher.apply(documents);
    }
}
```

#### 构造函数选项 {#constructor-options-3}

`KeywordMetadataEnricher` 提供两个构造函数选项：

1. `KeywordMetadataEnricher(ChatModel chatModel, int keywordCount)`：使用默认模板并提取指定数量的关键词。
2. `KeywordMetadataEnricher(ChatModel chatModel, PromptTemplate keywordsTemplate)`：使用自定义模板进行关键词提取。

#### 行为 {#behavior-5}

`KeywordMetadataEnricher` 按如下方式处理文档：

1. 对于每个输入文档，它使用文档内容创建提示。
2. 它将此提示发送到提供的 `ChatModel` 以生成关键词。
3. 生成的关键词以"excerpt_keywords"键添加到文档的元数据中。
4. 返回丰富的文档。

#### 自定义 {#customization}

您可以使用默认模板或通过 keywordsTemplate 参数自定义模板。
默认模板是：

```java
\{context_str}. Give %s unique keywords for this document. Format as comma separated. Keywords:
```

其中 `{context_str}` 被替换为文档内容，`%s` 被替换为指定的关键词数量。

#### 示例 {#example-10}

```java
ChatModel chatModel = // initialize your chat model
KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordCount(5)
                .build();

// Or use custom templates
KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordsTemplate(new PromptTemplate("Extract 5 important keywords from the following text and separate them with commas:\n{context_str}"))
                .build();

Document doc = new Document("This is a document about artificial intelligence and its applications in modern technology.");

List<Document> enrichedDocs = enricher.apply(List.of(this.doc));

Document enrichedDoc = this.enrichedDocs.get(0);
String keywords = (String) this.enrichedDoc.getMetadata().get("excerpt_keywords");
System.out.println("Extracted keywords: " + keywords);
```

#### 注意事项 {#notes-4}

- `KeywordMetadataEnricher` 需要一个正常运行的 `ChatModel` 来生成关键词。
- 关键词数量必须为 1 或更大。
- 丰富器将"excerpt_keywords"元数据字段添加到每个处理的文档。
- 生成的关键词作为逗号分隔的字符串返回。
- 此丰富器对于提高文档可搜索性以及为文档生成标签或类别特别有用。
- 在 Builder 模式中，如果设置了 `keywordsTemplate` 参数，`keywordCount` 参数将被忽略。

### SummaryMetadataEnricher {#summarymetadataenricher}

`SummaryMetadataEnricher` 是一个 `DocumentTransformer`，使用生成式 AI 模型为文档创建摘要并将其添加为元数据。它可以为当前文档以及相邻文档（前一个和下一个）生成摘要。

#### 用法 {#usage-3}

```java
@Configuration
class EnricherConfig {

    @Bean
    public SummaryMetadataEnricher summaryMetadata(OpenAiChatModel aiClient) {
        return new SummaryMetadataEnricher(aiClient,
            List.of(SummaryType.PREVIOUS, SummaryType.CURRENT, SummaryType.NEXT));
    }
}

@Component
class MySummaryEnricher {

    private final SummaryMetadataEnricher enricher;

    MySummaryEnricher(SummaryMetadataEnricher enricher) {
        this.enricher = enricher;
    }

    List<Document> enrichDocuments(List<Document> documents) {
        return this.enricher.apply(documents);
    }
}
```

#### 构造函数 {#constructor}

`SummaryMetadataEnricher` 提供两个构造函数：

1. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes)`
2. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes, String summaryTemplate, MetadataMode metadataMode)`

#### 参数 {#parameters-5}

- `chatModel`：用于生成摘要的 AI 模型。
- `summaryTypes`：`SummaryType` 枚举值列表，指示要生成哪些摘要（PREVIOUS、CURRENT、NEXT）。
- `summaryTemplate`：用于摘要生成的自定义模板（可选）。
- `metadataMode`：指定在生成摘要时如何处理文档元数据（可选）。

#### 行为 {#behavior-6}

`SummaryMetadataEnricher` 按如下方式处理文档：

1. 对于每个输入文档，它使用文档内容和指定的摘要模板创建提示。

2. 它将此提示发送到提供的 `ChatModel` 以生成摘要。

3. 根据指定的 `summaryTypes`，它向每个文档添加以下元数据：

   - `section_summary`：当前文档的摘要。
   - `prev_section_summary`：前一个文档的摘要（如果可用且已请求）。
   - `next_section_summary`：下一个文档的摘要（如果可用且已请求）。

4. 返回丰富的文档。

#### 自定义 {#customization-2}

可以通过提供自定义 `summaryTemplate` 来自定义摘要生成提示。默认模板是：

```java
"""
Here is the content of the section:
{context_str}

Summarize the key topics and entities of the section.

Summary:
"""
```

#### 示例 {#example-11}

```java
ChatModel chatModel = // initialize your chat model
SummaryMetadataEnricher enricher = new SummaryMetadataEnricher(chatModel,
    List.of(SummaryType.PREVIOUS, SummaryType.CURRENT, SummaryType.NEXT));

Document doc1 = new Document("Content of document 1");
Document doc2 = new Document("Content of document 2");

List<Document> enrichedDocs = enricher.apply(List.of(this.doc1, this.doc2));

// Check the metadata of the enriched documents
for (Document doc : enrichedDocs) {
    System.out.println("Current summary: " + doc.getMetadata().get("section_summary"));
    System.out.println("Previous summary: " + doc.getMetadata().get("prev_section_summary"));
    System.out.println("Next summary: " + doc.getMetadata().get("next_section_summary"));
}
```

提供的示例演示了预期行为：

- 对于两个文档的列表，两个文档都接收 `section_summary`。
- 第一个文档接收 `next_section_summary` 但没有 `prev_section_summary`。
- 第二个文档接收 `prev_section_summary` 但没有 `next_section_summary`。
- 第一个文档的 `section_summary` 与第二个文档的 `prev_section_summary` 匹配。
- 第一个文档的 `next_section_summary` 与第二个文档的 `section_summary` 匹配。

#### 注意事项 {#notes-5}

- `SummaryMetadataEnricher` 需要一个正常运行的 `ChatModel` 来生成摘要。
- 丰富器可以处理任何大小的文档列表，正确处理第一个和最后一个文档的边缘情况。
- 此丰富器对于创建上下文感知摘要特别有用，允许更好地理解序列中的文档关系。
- `MetadataMode` 参数允许控制如何将现有元数据纳入摘要生成过程。

## Writers {#writers}

### File {#file}

`FileDocumentWriter` 是一个 `DocumentWriter` 实现，将 `Document` 对象列表的内容写入文件。

#### 用法 {#usage-4}

```java
@Component
class MyDocumentWriter {

    public void writeDocuments(List<Document> documents) {
        FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, false);
        writer.accept(documents);
    }
}
```

#### 构造函数 {#constructors}

`FileDocumentWriter` 提供三个构造函数：

1. `FileDocumentWriter(String fileName)`
2. `FileDocumentWriter(String fileName, boolean withDocumentMarkers)`
3. `FileDocumentWriter(String fileName, boolean withDocumentMarkers, MetadataMode metadataMode, boolean append)`

#### 参数 {#parameters-6}

- `fileName`：要写入文档的文件名。
- `withDocumentMarkers`：是否在输出中包含文档标记（默认：false）。
- `metadataMode`：指定要写入文件的文档内容（默认：MetadataMode.NONE）。
- `append`：如果为 true，数据将写入文件末尾而不是开头（默认：false）。

#### 行为 {#behavior-7}

`FileDocumentWriter` 按如下方式处理文档：

1. 它为指定的文件名打开一个 FileWriter。

2. 对于输入列表中的每个文档：

   1. 如果 `withDocumentMarkers` 为 true，它写入包含文档索引和页码的文档标记。
   2. 它根据指定的 `metadataMode` 写入文档的格式化内容。

3. 所有文档写入后关闭文件。

#### 文档标记 {#document-markers}

当 `withDocumentMarkers` 设置为 true 时，写入器以以下格式为每个文档包含标记：

```
### Doc: [index], pages:[start_page_number,end_page_number]
```

#### 元数据处理 {#metadata-handling}

写入器使用两个特定的元数据键：

- `page_number`：表示文档的起始页码。
- `end_page_number`：表示文档的结束页码。

这些在写入文档标记时使用。

#### 示例 {#example-12}

```java
List<Document> documents = // initialize your documents
FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, true);
writer.accept(documents);
```

这将把所有文档写入"output.txt"，包括文档标记，使用所有可用的元数据，如果文件已存在则追加到文件。

#### 注意事项 {#notes-6}

- 写入器使用 `FileWriter`，因此它使用操作系统的默认字符编码写入文本文件。
- 如果在写入过程中发生错误，会抛出 `RuntimeException`，原始异常作为其原因。
- `metadataMode` 参数允许控制如何将现有元数据纳入写入的内容。
- 此写入器对于调试或创建文档集合的人类可读输出特别有用。

### VectorStore {#vectorstore}

提供与各种向量存储的集成。
有关完整列表，请参见[向量数据库文档](/spring/spring-ai/api/vectordbs)。
