# CHANGELOG

## v0.1.0

- 初始化服务骨架：配置从环境变量读、slog 日志、`GET /healthz`、优雅关闭、容器构建。
- 三层判据落在服务端：`GET /criteria`、`GET /criteria/{layer}`，首次启动写入内置初值。
- 读取记录：`POST /records`（同一输入同一个 `id`）、`GET /records?product=`。
- 存储走本地目录驱动，键布局与 OSS 桶一致。
