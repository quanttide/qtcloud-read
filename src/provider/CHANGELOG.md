# CHANGELOG

## v0.1.0-rc.1

- 判据、语用环境、三节记录三样齐了，进候选版。

## v0.1.0-beta.6

- 写语境改走 `POST /contexts`：网关对 `PUT` 报 `unauthorized method 'PUT'`，POST 是通的。

## v0.1.0-beta.5

- 加语用环境：`contexts/<category>.md`，`GET /contexts` 一次取回全部（网关只转发固定路由，不给分类做路径参数）、`PUT /contexts` 要 PAT。这份东西在谁的流程里、这一步拿它做什么，属于语境，不该由读取器按屏幕文字去猜。

## v0.1.0-beta.4

- 身份上游报错时记一条 warn 日志（含上游错误原文）：对外的 502 不带内部细节，没有日志就查不出原因。

## v0.1.0-beta.3

- 记录的分类字段与键路径从 `product` 改成 `category`（请求体 `category`、对象键 `records/<category>/…`、列表查询参数 `category`）。破坏点：旧客户端发的 `product` 会被拒（`invalid_category`），需同步升级。

## v0.1.0-beta.2

- `POST /records` 接身份云：带 Bearer（access token 或 PAT）回查 `/userinfo`，身份不明一律不写。撤销、过期给专门错误码，身份云故障 502 且不放行。
- 身份云基址由 `QTCLOUD_READ_API_BASE_URL` 派生 `/qtcloud-auth`。

## v0.1.0-beta.1

- 接上 API 网关：`https://api.quanttide.com/qtcloud-read` 下挂 healthz、criteria、三层判据与 records 写入六条路由，回源 FC。
- 网关不转发查询参数，按产品列记录的 `GET /records?product=` 暂不走网关，只留 FC 直连。

## v0.1.0-alpha.3

- `/healthz` 多报两项：数据桶名与凭据来源（`function-role` / `static` / `none`）。线上签名被拒时先看这两项。

## v0.1.0-alpha.2

- 修：OSS 凭据取错来源。FC 函数角色注入的是 `ALIBABA_CLOUD_*`，上一版只读 `OSS_*`，线上签名一律被拒（`Authorization header is invalid`）。两组都认，函数角色优先。

## v0.1.0-alpha.1

- 初始化服务骨架：配置从环境变量读、slog 日志、`GET /healthz`、优雅关闭、容器构建。
- 三层判据落在服务端：`GET /criteria`、`GET /criteria/{layer}`，首次启动写入内置初值。
- 读取记录：`POST /records`（同一输入同一个 `id`）、`GET /records?product=`。
- 存储一律走 OSS 桶：桶名与端点由环境变量注入，代码里无默认值，容器内不留文件（本地驱动与临时目录已删）。
- 容器与 FC 部署清单，tag `provider/*` 触发构建与部署。
