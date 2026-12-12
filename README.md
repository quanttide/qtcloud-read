# 量潮阅读云

读一份文档，报两件事：读者会停下的地方；不合本语境的称谓。

## 安装

```bash
cargo install --path src/cli
```

## 用法

```bash
qtcloud-read docs/index.md
```

输出两节。

**停下来的地方**：先一句说读者是谁，然后逐条列停下来处——位置（标题路径与段落序号、行号）、读到那里缺了哪条信息、当时以为的是什么。

**称谓**：先一句定语域（体裁、读者、行当），然后逐条列不是本语境既定叫法的称谓——位置、原文、行当里的既定写法、依据。

两节都只描述状态，不评价好坏、不给改法、不排轻重。两节分两次调用：一次以读者身份读，一次以从业者身份读。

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
