# Changelog

本子包（`src/lite`）的版本变更；仓库级大变更才进根 CHANGELOG。发布打 tag `lite/vX.Y.Z`。

## [0.1.0-alpha.3] - 2026-12-18

### 新增

- H5 视图路径改为无 hash 的 REST 风格路径（`/`、`/practice`、`/result`、`/wrong`、`/stats`、`/settings`），支持深链直达、浏览器前进后退与刷新还原；无会话时访问 `/practice`、`/result` 回落工作台
- H5 静态站构建：`npm run build:h5`（Taro H5 配置、`TARO_APP_API_BASE` 注入、移动端 rem 自适应 + 桌面端固定阅读列宽），上线地址 https://lite.read.cloud.quanttide.com/
- 线上部署链路：`lite/**` tag → Terraform（OSS 桶 `qtcloud-read-lite` / CDN / DNS `lite.read.cloud` / 私有回源 / 根路径改写 / 强制 HTTPS）→ 构建 H5 上传 OSS → 刷新 CDN；微信小程序上传保留为同工作流可选 job
- CI `lite` 作业增加 H5 构建

### 变更

- 应用标题改为通用的「双语词汇学习」，样式补齐 H5 正文基线与桌面端居中列宽
- `manifests/terraform` 增加 `lite.tf` 与 lite 桶 / 域名变量，纳入远端状态

## [0.1.0-alpha.2] - 2026-12-18

### 新增

- 课程一等对象：`CourseSpec` / `Course` 与 `buildCourse()` 完整性校验（章节、词条 id 唯一，笔记必须指向已有词条），`Course` 只含静态教学内容
- 内置课程注册表：`src/data/courses/trade.ts` 迁为贸易英语课程包；`getCourse(id)` 对未知课程明确报错，`DEFAULT_COURSE_ID` 负责新用户默认课程
- 学习状态 v2：账户级设置与按课程隔离的 `CourseState`（统计、词条掌握、历史、会话、练习配置），词条全局 id 采用 `课程id:章-序` 前缀
- 自动迁移 v1 存档：读取旧存储键 `trade_vocab_game_v1` 与旧存档码，词条 id 加 `trade:` 前缀后归入默认课程，原有进度完整保留
- 干扰项、题型判定、错题本、统计与首页均按当前课程隔离；课程切换入口在多课程时显示，切换不影响其它课程进度，也不产生隐式学习记录
- 纯逻辑测试 `npm test`（课程构建校验、注册表、v1→v2 迁移、课程隔离、干扰项隔离、远程合并、存档码），CI lite 作业增加测试步骤

### 变更

- 本地存储键升级为 `qtcloud_read_lite_v2`（自动回读旧键）；应用与小程序标题改为通用的「双语词汇学习」

## [0.1.0-alpha.1] - 2026-12-18

### 新增

- 子包初始化：Taro 4 + React + TS 骨架（照 qtcloud lite 模板，命令与上架步骤同款）
- 国贸双语词汇学习工作台：11 章 / 197 个词条题库与记忆要点迁为 TS 数据
- 学习工作台首页：学习进度概况、章节/题型/题量配置、开始练习、错题强化、学习入口
- 答题专注模式与知识解析：英译中 / 中译英、就近干扰项、连续答对计分，解析按核心释义 / 选项分析 / 解题思路 / 记忆要点组织
- 错题本、学习统计与设置：自动归集与连续答对移出、章节掌握度、本地自动存档、同步码、存档码生成与导入、答题提示
- 答题会话、统计口径、云端合并与存档码逻辑分别沉入 `src/logic/`，支持可选 `TARO_APP_API_BASE` 云同步，未配置时自动落本地模式
