# CHANGELOG

## v0.1.0-alpha.1

- 初始化服务骨架：配置从环境变量读、slog 日志、`GET /healthz`、优雅关闭、容器构建。
- 三层判据落在服务端：`GET /criteria`、`GET /criteria/{layer}`，首次启动写入内置初值。
- 读取记录：`POST /records`（同一输入同一个 `id`）、`GET /records?product=`。
- 存储一律走 OSS 桶：桶名与端点由环境变量注入，代码里无默认值，容器内不留文件（本地驱动与临时目录已删）。
- 容器与 FC 部署清单，tag `provider/*` 触发构建与部署。
