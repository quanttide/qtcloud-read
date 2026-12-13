# qtcloud-read-provider

阅读云的数据面：三层判据的正文，与每次读取落下来的记录。Go 标准库单二进制，容器部署。

## 接口

| 方法 | 路径 | 说明 | 鉴权 |
|------|------|------|------|
| GET | `/healthz` | 健康检查 | 否 |
| GET | `/criteria` | 有哪几层：`frame`、`stops`、`terms` | 否 |
| GET | `/criteria/{layer}` | 一层判据正文（`layer`、`prompt`） | 否 |
| POST | `/records` | 存一次读取结果，同一输入给同一个 `id` | 身份云 PAT |
| GET | `/contexts` | 取全部语用环境（按分类挑） | 否 |
| POST | `/contexts` | 写一份语用环境（body 带 category 与 text） | 是 |
| GET | `/records?category=` | 按分类列已存的记录键 | 否 |

判据放在服务端的理由：改一句判据要立刻生效，不该要求每个用的人重装 CLI。

## 存储

键布局对本地目录与 OSS 桶一致，换驱动不搬对象：

```
criteria/<layer>.md                        判据正文，整体覆盖
records/<category>/<yyyy-mm-dd>/<id>.json  一次读取的三节输出
```

- `id` 是 `category + source` 的 sha256 前 12 位：同一份文档重复上报落到同一个对象，不必查重。
- 判据只在首次启动、对象不存在时由内置初值写入；之后以桶里的对象为准。
- 桶内全私有，对外只经上面几个接口。
- 进程内不落文件：开关机不带走数据，本地调试也要配桶。

## 线上地址

`https://api.quanttide.com/qtcloud-read`

| 网关路由 | 回源 |
|----------|------|
| `GET /qtcloud-read/healthz` | `/healthz` |
| `GET /qtcloud-read/criteria` | `/criteria` |
| `GET /qtcloud-read/criteria/{frame,stops,terms}` | `/criteria/<layer>` |
| `POST /qtcloud-read/records` | `/records` |

网关不转发查询参数，`GET /records?product=` 只在 FC 直连上可用。

## 运行

```bash
cd src/provider
go run ./cmd/server
curl localhost:8080/criteria/terms
```

## 配置

| 环境变量 | 默认 | 说明 |
|----------|------|------|
| `ADDR` | `:8080` | 监听地址 |
| `OSS_BUCKET` | 无默认，必填 | 数据桶 |
| `OSS_ENDPOINT` | 无默认，必填 | 桶所在地域端点；FC 内走 `-internal` 端点 |
| `ALIBABA_CLOUD_ACCESS_KEY_ID` / `_SECRET` / `_SECURITY_TOKEN` | 空 | FC 函数角色注入的临时凭据，优先 |
| `OSS_ACCESS_KEY_ID` / `OSS_ACCESS_KEY_SECRET` / `OSS_SECURITY_TOKEN` | 空 | 本机调试用的静态凭据，上面一组为空时才读 |
| `LOG_LEVEL` | `info` | debug / info / warn / error |
| `LOG_FORMAT` | `text` | 容器里用 json |

## 开发

```bash
go test ./...
go vet ./...
gofmt -l .
```

## 许可

[Apache 2.0](../../LICENSE)
