# 量潮阅读云

读一份文档，说出读者会停下的地方。

## 安装

```bash
cargo install --path src/cli
```

## 用法

```bash
qtcloud-read https://quanttide.github.io/qtconsult/user-guide
qtcloud-read docs/index.md
```

输出三样：模型判断的读者是谁，然后逐条列停下来处——位置（标题路径与段落序号，本地文件另给行号）、读到那里缺了哪条信息、当时以为的是什么。

只报停下来处，不评价好坏、不给改法、不排轻重。

## 模型

经 `quanttide-agent` 调 GLM，默认 `glm-5.3-flash`（`GLM_MODEL` 可换），密钥读 `GLM_API_KEY`。

## 开发

```bash
cd src/cli
cargo test
cargo clippy --all-targets -- -D warnings
cargo fmt --check
```

## 许可

[Apache 2.0](LICENSE)
