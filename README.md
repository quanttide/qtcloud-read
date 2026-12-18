# 量潮阅读云

读一份文档，报三件事：整篇站得对不对；读者会停下的地方；不合本语境的称谓。

## 组成

- `src/cli/`：命令行，读本地 Markdown，报三节。
- `src/provider/`：数据面，放三层判据的正文与每次读取的记录。
- `src/lite/`：双语词汇学习工作台，Taro 4 + React + TypeScript 双端（H5 与微信小程序）；线上 https://lite.read.cloud.quanttide.com/

## 安装

```bash
cargo install --path src/cli
```

## 用法

```bash
qtcloud-read docs/index.md
qtcloud-read https://example.com/guide.html
qtcloud-read docs/index.md
qtcloud-read https://example.com/guide.html --record                            # 顺带记到数据面，归 default
qtcloud-read docs/index.md
qtcloud-read https://example.com/guide.html --record --category quanttide-auth-toolkit
```

输出三节。

**篇**：整篇一个判断。语域三样（field 说什么、tenor 实际在对谁说话、mode 什么体裁）、言语行为（指导、汇报、断言、承诺）与该有的那一种、框架（骨架是从内容里长出来的，还是套上去的壳：伪穷举、硬凑并列），一句判定，两三处原句作证据。

**停下来的地方**：先一句说读者是谁，然后逐条列停下来处——位置（标题路径与段落序号、行号）、因（缺信息、版面还是框架）、读到那里缺了哪条信息、当时以为的是什么。版面这一因指格式让读者费劲：整节都是表格和清单、表格塞整句当解释、加粗太多反而没重点。框架这一因指骨架在说谎：封闭清单假装穷举、对称句式硬凑并列——这种改格式治不好，得动内容。

**称谓**：先一句定语域（体裁、读者、行当），然后逐条列不是本语境既定叫法的称谓——位置、原文、行当里的既定写法、依据。

三节都只描述状态，不评价好坏、不给改法、不排轻重。分三次调用：一次通读定篇，一次以读者身份走一遍，一次以从业者身份对一遍称谓。

## 读什么

本地 Markdown、本地 HTML、网址（`http(s)://`）都行，两种来路两套读法：

- Markdown 按文章读：标题切成带行号的段落，判语域、言语行为、停点、称谓。
- HTML 按读者看到的屏幕读：先用浏览器标签、页头、导航、主内容、侧栏、页脚的顺序排成一行行读者看得见的东西（标题几级、链接指向哪里、按钮写什么、图片有没有替代文字、输入框有没有标签），再判这一屏站得对不对、读者在哪里走不下去、界面用语合不合行当。

单页应用的 HTML 里没有正文，只有浏览器标签，这种情况直接说「读者打开只看到空白」，不叫模型。

## 上报

`--record` 才记，默认只打印：`--record` 是动作，`--category` 是数据。记下来的落在 `records/<category>/<日期>/<id>.json`，没给产品名归 `default`。令牌从身份云的共享凭据文件里按地址取（`~/.config/quanttide/credentials.json`，`QTCLOUD_CREDENTIALS` 可改）；说了 `--record` 却没登录会直接报错，不静默跳过。登录走 `qtcloud-auth login`。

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
