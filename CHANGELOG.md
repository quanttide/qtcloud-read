# CHANGELOG

## v0.1.0-alpha.3

- 代码块按段保留。上一版把围栏代码整段丢掉，模型只看到「代码在下一节」，报出「代码块缺失」的假卡点。

## v0.1.0-alpha.2

- 只读本地 Markdown 文件，不再接站点地址；去掉取网络的依赖。
- 模型默认换 `deepseek-v4-flash` 并关掉思考，一次读两三秒；设了 `GLM_MODEL` 时走 GLM，压到 `reasoning_effort: low`。
- 调模型前打一行进度，不再写预计耗时。

## v0.1.0-alpha.1

首个预发布版本。

- `qtcloud-read <站点地址|Markdown 文件>`：取正文、按标题路径切成段落、调模型当一次读者，列出停下来的地方（位置、缺什么、当时以为）。
- 站点取 `<main>` 内的正文，跳过导航与脚本；本地文件给行号。
- 模型默认 `glm-5.3-flash`，经 `quanttide-agent` 接入。
