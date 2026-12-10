# 理解向量 {#understand-vector-databases}

![向量二维坐标](/spring/spring-ai/images/vector_2d_coordinates.png)

向量具有维度和方向。
例如，下图描绘了笛卡尔坐标系中的二维向量 `\vec{a}`，以箭头的形式展示。

向量 `\vec{a}` 的头部在点 `(a_1, a_2)`。
**x** 坐标值是 `a_1`，**y** 坐标值是 `a_2`。坐标也称为向量的分量。

## 相似度 {#vectordbs-similarity}

有多种数学公式可用于确定两个向量是否相似。
其中最直观易懂的是余弦相似度。
考虑下图显示的三组图表：

![向量相似度](/spring/spring-ai/images/vector_similarity.png)

当向量 `\vec{A}` 和 `\vec{B}` 指向彼此接近的方向时，如第一个图所示，它们被认为是相似的。
当它们相互垂直时被认为是不相关的，当它们指向相反方向时被认为是相反的。

它们之间的角度 `\theta` 是衡量它们相似性的良好指标。
如何计算角度 `\theta`？

![勾股三角形](/spring/spring-ai/images/pythagorean-triangle.png)

我们都熟悉[勾股定理](https://en.wikipedia.org/wiki/Pythagorean_theorem#History)。

那么当 **a** 和 **b** 之间的角度不是 90 度时呢？

这就需要[余弦定理](https://en.wikipedia.org/wiki/Law_of_cosines)。

::: info 余弦定理
`a^2 + b^2 - 2ab\cos\theta = c^2`
:::

下图展示了这种方法作为向量图：
![余弦定理](/spring/spring-ai/images/lawofcosines.png)

此向量的模根据其分量定义为：

::: info 模
`\vec{A} * \vec{A} = ||\vec{A}||^2 = A_1^2 + A_2^2 `
:::

两个向量 `\vec{A}` 和 `\vec{B}` 之间的点积根据其分量定义为：

::: info 点积
`\vec{A} * \vec{B} = A_1B_1 + A_2B_2`
:::

用向量模和点积重写余弦定理得到以下内容：

::: info 向量形式的余弦定理
`||\vec{A}||^2 + ||\vec{B}||^2 - 2||\vec{A}||||\vec{B}||\cos\theta = ||\vec{C}||^2`
:::

将 `||\vec{C}||^2` 替换为 `||\vec{B} - \vec{A}||^2` 得到以下内容：

::: info 仅用 `\vec{A}` 和 `\vec{B}` 表示的向量形式余弦定理
`||\vec{A}||^2 + ||\vec{B}||^2 - 2||\vec{A}||||\vec{B}||\cos\theta = ||\vec{B} - \vec{A}||^2`
:::

[展开后](https://towardsdatascience.com/cosine-similarity-how-does-it-measure-the-similarity-maths-behind-and-usage-in-python-50ad30aad7db)得到[余弦相似度](https://en.wikipedia.org/wiki/Cosine_similarity)的公式。

::: info 余弦相似度
`similarity(vec{A},vec{B}) = \cos(\theta) = \frac{\vec{A}\cdot\vec{B}}{||\vec{A}\||\cdot||\vec{B}||`
:::

此公式适用于 2 维或 3 维以上的维度，尽管难以可视化。但是，[它可以在一定程度上可视化](https://projector.tensorflow.org/)。
在 AI/ML 应用中，向量通常具有数百甚至数千个维度。

使用向量分量的高维相似度函数如下所示。
它通过使用[求和数学语法](https://en.wikipedia.org/wiki/Summation)将前面给出的模和点积的二维定义扩展到 **N** 维。

::: info 带向量分量的余弦相似度
`similarity(vec{A},vec{B}) = \cos(\theta) = \frac{ \sum_{i=1}^{n} {A_i  B_i} }{ \sqrt{\sum_{i=1}^{n}{A_i^2} \cdot \sum_{i=1}^{n}{B_i^2}}`
:::

这是向量存储简单实现中使用的关键公式，可以在 `SimpleVectorStore` 实现中找到 - 仅适用于测试和演示目的。
