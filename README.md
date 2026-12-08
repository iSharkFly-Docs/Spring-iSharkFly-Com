# Spring 文档和手册（中文）

欢迎来到 Spring 文档和手册的空间。

本站点的在线版本：[https://spring.isharkfly.com/](https://spring.isharkfly.com/)

源代码：[https://src.sharkdat.com/iSharkFly-Docs/Spring](https://src.sharkdat.com/iSharkFly-Docs/Spring)

## 目录结构

| 路径                    | 说明                                   |
|-----------------------|--------------------------------------|
| `docs/`               | 文档源文件（中文页面）                          |
| `docs/en/`            | 英文页面，发布在 `/en/` 路径下                  |
| `docs/public/`        | 静态文件，例如 `robots.txt`                 |
| `.vitepress/`         | VitePress 配置和主题                      |
| `Jenkinsfile`         | Jenkins 构建并通过 Wrangler 部署到 Cloudflare |
| `wrangler.jsonc`      | Cloudflare Workers Static Assets 配置   |

## 如何运行文档

本文档是通过 VitePress 进行编译的，使用 pnpm 管理依赖（版本见 `package.json` 中的 `packageManager`）。

```shell
# 安装依赖
pnpm install

# 本地预览，默认地址 http://localhost:5173/
pnpm run docs:dev

# 构建静态站点，输出到 .vitepress/dist
pnpm run docs:build

# 预览构建结果
pnpm run docs:preview
```

## 许可证

本项目基于 [MIT License](LICENSE) 许可证开源。
