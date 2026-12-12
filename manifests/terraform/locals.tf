locals {
  # 应用级资源命名：<app>-<env>（系统级资源由 quanttide-platform 管理）
  app_name_prefix = "${var.project}-${var.environment}"
  # 桶所在端点：FC 与服务同地域，走内网端点更省也更稳。
  oss_endpoint_internal = "https://oss-${var.region}-internal.aliyuncs.com"
}
