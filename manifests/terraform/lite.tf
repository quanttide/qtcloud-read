# ============================================================
# lite 静态站（lite.read.cloud.quanttide.com）
#
# 部署链路（.github/workflows/deploy-lite.yml）：
#   lite/** tag → Actions（terraform apply + npm ci + npm run build:h5 + ossutil cp）
#   → 本桶（静态网站托管）→ 阿里云 CDN（lite.read.cloud.quanttide.com）→ 用户浏览器
#
# 说明（对齐 qtcloud-auth / qtcloud-course 的 lite.tf）：
#   - 桶私有，CDN 走私有回源鉴权：① 账号级 RAM 角色 AliyunCDNAccessingPrivateOSSRole
#     由兄弟仓首次部署创建，本仓不重复建；② 域名级开关 l2_oss_key（private_oss_auth=on）。
#   - 根路径与非资源路径改写：私有回源与 OSS 静态网站托管默认首页重写存在已知冲突
#     （/ 回源 403），无扩展名路径统一回源 /index.html。
#   - 证书：lite.read.cloud.quanttide.com 是三层子域，*.quanttide.com 泛域名不覆盖，
#     用 acme.sh DNS-01 单域名证书，续期 reloadcmd 为
#     ~/.acme.sh/deploy-cdn-cert-read-cloud-lite.sh（续期后自动重绑 CDN）。
#     terraform 不管理证书内容；证书绑定后再开 lite_https_force。
#   - 前置：quanttide.com 已完成 ICP 备案。
# ============================================================

resource "alicloud_oss_bucket" "lite" {
  bucket        = var.oss_lite_bucket
  storage_class = "Standard"

  tags = {
    App         = "qtcloud-read-lite"
    Environment = var.environment
  }

  # 静态网站托管：index.html 为入口，深链回落到同一入口（单页）
  website {
    index_document = "index.html"
    error_document = "index.html"
  }
}

resource "alicloud_cdn_domain_new" "lite" {
  domain_name = var.lite_cdn_domain
  cdn_type    = "web"

  sources {
    content  = "${var.oss_lite_bucket}.oss-${var.region}.aliyuncs.com"
    type     = "oss"
    port     = 80
    priority = 20
  }
}

# 私有 Bucket 回源开关（l2_oss_key：private_oss_auth=on）
resource "alicloud_cdn_domain_config" "lite_private_back" {
  domain_name   = alicloud_cdn_domain_new.lite.domain_name
  function_name = "l2_oss_key"
  function_args {
    arg_name  = "private_oss_auth"
    arg_value = "on"
  }
}

# 根路径/无扩展名路径改写：私有回源签名的同时把 / 与前端路由回源到 /index.html
resource "alicloud_cdn_domain_config" "lite_root_rewrite" {
  domain_name   = alicloud_cdn_domain_new.lite.domain_name
  function_name = "back_to_origin_url_rewrite"
  function_args {
    arg_name  = "source_url"
    arg_value = "^/([^.]*)$"
  }
  function_args {
    arg_name  = "target_url"
    arg_value = "/index.html"
  }
  function_args {
    arg_name  = "flag"
    arg_value = "break"
  }
}

# 强制 HTTPS：证书绑定到 CDN 后再打开（首次部署不进 workflow target）
resource "alicloud_cdn_domain_config" "lite_https_force" {
  domain_name   = alicloud_cdn_domain_new.lite.domain_name
  function_name = "https_force"
  function_args {
    arg_name  = "enable"
    arg_value = "on"
  }
}

# ── DNS：CNAME 接入 ─────────────────────────────────────────

resource "alicloud_alidns_record" "lite" {
  domain_name = "quanttide.com"
  rr          = "lite.read.cloud"
  type        = "CNAME"
  value       = alicloud_cdn_domain_new.lite.cname
  ttl         = 600
}
