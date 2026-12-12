# 量潮阅读云

读一份文档，报三件事：整篇站得对不对；读者会停下的地方；不合本语境的称谓。

## 组成

- `src/cli/`：命令行，读本地 Markdown，报三节。
- `src/provider/`：数据面，放三层判据的正文与每次读取的记录。

## 安装

```bash
cargo install --path src/cli
```

## 用法

```bash
qtcloud-read docs/index.md
qtcloud-read docs/index.md --product quanttide-auth-toolkit   # 顺带把结果报给数据面
```

输出三节。

**篇**：整篇一个判断。语域三样（field 说什么、tenor 实际在对谁说话、mode 什么体裁）、言语行为（指导、汇报、断言、承诺）与该有的那一种，一句判定，两三处原句作证据。

**停下来的地方**：先一句说读者是谁，然后逐条列停下来处——位置（标题路径与段落序号、行号）、读到那里缺了哪条信息、当时以为的是什么。

**称谓**：先一句定语域（体裁、读者、行当），然后逐条列不是本语境既定叫法的称谓——位置、原文、行当里的既定写法、依据。

三节都只描述状态，不评价好坏、不给改法、不排轻重。分三次调用：一次通读定篇，一次以读者身份走一遍，一次以从业者身份对一遍称谓。

## 上报

给了 `--product` 就把三节结果报到数据面，落在 `records/<product>/<日期>/<id>.json`；不给就只打印。令牌从身份云的共享凭据文件里按地址取（`~/.config/quanttide/credentials.json`，`QTCLOUD_CREDENTIALS` 可改），取不到只提示、不影响读。登录走 `qtcloud-auth login`。

数据面地址用 `QTCLOUD_READ_PROVIDER_URL` 改，令牌归属的身份云地址用 `QTCLOUD_READ_AUTH_URL` 改。

## 模型

经 `quanttide-agent` 接入，默认 `deepseek-v4-flash` 并关掉思考（关闭思考后一次读两三秒），密钥读 `DEEPSEEK_API_KEY`。

设了 `GLM_MODEL` 就走 GLM（`GLM_API_KEY`）并压到 `reasoning_effort: low`：GLM 5.3 flash 关不掉思考，低档一次十几秒。

## 开发

```bash
cd src/cli
cargo test
cargo clippy --all-targets -- -D warnings
cargo fmt --check
```

## 许可

[Apache 2.0](LICENSE)
