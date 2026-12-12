# CHANGELOG

## v0.1.0-alpha.1

首个预发布版本。

- `qtcloud-read <站点地址|Markdown 文件>`：取正文、按标题路径切成段落、调模型当一次读者，列出停下来的地方（位置、缺什么、当时以为）。
- 站点取 `<main>` 内的正文，跳过导航与脚本；本地文件给行号。
- 模型默认 `glm-5.3-flash`，经 `quanttide-agent` 接入。
