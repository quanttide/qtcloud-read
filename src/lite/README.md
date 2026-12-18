# lite

量潮阅读云的词汇学习小程序，基于 Taro 4、React 与 TypeScript，同时构建 **H5 静态站**与**微信小程序**。定位是**双语词汇学习工作台**：课程内容内置打包，学习进度按课程隔离，答题、知识解析、错题本、学习统计与本地存档都在端内完成。当前内置课程为「国际贸易理论与实务」（11 章 / 197 个词条）。

在线地址：https://lite.read.cloud.quanttide.com/ ，视图路径采用无 hash 的 REST 风格：`/`（工作台）、`/practice`（答题）、`/result`（本局结果）、`/wrong`（错题本）、`/stats`（学习统计）、`/settings`（设置）。

## 页面

单页应用内切换视图：

- **学习工作台**：学习进度概况、章节/题型/题量配置、开始练习、错题强化、学习入口；
- **答题（专注模式）**：英译中 / 中译中英互译，就近干扰项抽题，连续答对计分；答完在当前题目下方展开解析；
- **知识解析**：核心释义、选项分析、解题思路、记忆要点四段连续阅读；内容由当前课程的词条与笔记提供；
- **错题本**：答错自动归集，连续答对 2 次移出；支持待巩固 / 已攻克 / 按章节、章节与排序筛选；
- **学习统计**：学习概况、章节掌握度、最近学习记录；
- **设置**：多端同步（可选云端接口）、自动存档、答题提示、重置数据、压缩存档码生成 / 导入（本地优先，离线可用）。

## 命令

```bash
npm install          # 首次安装依赖
npm run typecheck    # 类型检查
npm test             # 纯逻辑测试（课程构建、迁移、隔离与存档码）
npm run dev:weapp    # 监听构建小程序
npm run build:weapp  # 小程序产物到 dist/
npm run dev:h5       # 监听构建 H5
npm run build:h5     # H5 静态站产物到 dist/
```

## 课程结构

课程是静态教学内容，与用户学习进度分离：

- `src/data/course.ts`：`CourseSpec` / `Course` 数据模型与 `buildCourse()` 校验构建，词条全局 id 采用 `课程id:章-序` 前缀；
- `src/data/courses/trade.ts`：贸易英语课程包（11 章 / 197 词 / 记忆要点）；
- `src/data/index.ts`：内置课程注册表，`COURSE_LIST`、`getCourse(id)`（未知 id 明确报错）、`DEFAULT_COURSE_ID`；
- `src/types.ts`：`CourseState` 保存单门课程的统计、词条掌握、历史、会话与练习配置；`AppState` 保存账户级设置、当前课程与各课程 `CourseState`，v2 状态自动兼容 v1 存档并迁移；
- `src/logic/quiz.ts`、`src/logic/state.ts`：抽题干扰项、错题与统计口径均按当前课程隔离。

新增课程只需在 `src/data/courses/` 放入课程包，并在 `src/data/index.ts` 的 `REGISTERED` 中登记；课程数多于一门时首页自动出现课程切换入口，无需改动业务逻辑。

## 上架准备

1. 在微信公众平台注册小程序并取得 AppID，替换 `project.config.json` 中的 `appid`，当前占位值为 `touristappid`，替换后需重新执行构建。
2. 用微信开发者工具导入本目录，工具按 `project.config.json` 的 `miniprogramRoot` 指向 `dist/` 预览与调试。
3. 在小程序后台配置服务器域名；默认纯本地数据，无网络请求。需要启用云同步时在构建环境中配置 `TARO_APP_API_BASE`（`/health`、`/state` 接口），未配置时自动使用本地模式。
4. 选定服务类目并填写《用户隐私保护指引》。
5. 上传体验版供内部验收，再提交审核；审核通过后发布，后续版本沿用同一 AppID 迭代。

## 发布（CI）

`.github/workflows/deploy-lite.yml` 在推送 `lite/**` 形式的 tag（如 `lite/v0.1.0-alpha.3`）时执行：

1. Terraform 只应用 lite 站点资源（`manifests/terraform/lite.tf`：OSS 桶 `qtcloud-read-lite`、CDN `lite.read.cloud.quanttide.com`、私有回源、无扩展名路径改写、强制 HTTPS、DNS CNAME）；
2. 构建 H5 静态站并上传 OSS（固定文件名产物统一 `Cache-Control: no-cache`），刷新 CDN；也可在 Actions 页面手动触发并指定小程序上传版本号；
3. 构建 weapp 产物并由 `scripts/upload.js` 调用 miniprogram-ci 上传体验版；未配置 `MINIPROGRAM_*` secrets 时仍执行构建、跳过上传。

需在仓库 Secrets 配置 `ALIYUN_ACCESS_KEY_ID` / `ALIYUN_ACCESS_KEY_SECRET`（Terraform + OSS 上传 + CDN 刷新，provider 部署共用）；小程序上传另需 `MINIPROGRAM_PRIVATE_KEY`（公众平台「开发设置」下载的密钥文件全文）、`MINIPROGRAM_APPID`、`MINIPROGRAM_ROBOT`（可选，1-30，默认 1）。证书为 acme.sh 单域名证书，续期自动重绑 CDN，脚本 `~/.acme.sh/deploy-cdn-cert-read-cloud-lite.sh`；若公众平台开启了 IP 白名单需关闭，因 GitHub Actions 出口 IP 不固定。

日常推送走 `.github/workflows/ci.yml`：provider / cli / lite 三套检查与构建（lite 含 `npm test`、weapp 与 H5 构建）。

按子包惯例打 tag：`lite/vX.Y.Z`；子包版本见本目录 [`CHANGELOG.md`](CHANGELOG.md)，仓库级变更才进根 CHANGELOG。
