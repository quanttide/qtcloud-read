output "bucket" {
  description = "数据桶：判据与读取记录"
  value       = alicloud_oss_bucket.data.bucket
}

output "fc_function_name" {
  description = "函数计算函数名"
  value       = alicloud_fcv3_function.this.function_name
}

output "fc_http_url" {
  description = "FC HTTP 触发器公网地址（API 网关接入前的直连入口）"
  value       = try(alicloud_fcv3_trigger.http.http_trigger[0].url_internet, "尚未创建")
}

# API 网关（传统网关组 qtcloud，路由手动配置；此处仅留审计记录）
output "apigateway_domain" {
  description = "API 网关自定义域名 + 产品路由前缀"
  value       = "https://api.quanttide.com/qtcloud-read"
}

output "apigateway_apis" {
  description = "已接入网关的 API 清单（API 名 → 请求路由 → 回源路径）"
  value = [
    "qtcloud-read-healthz → GET /qtcloud-read/healthz → /healthz",
    "qtcloud-read-criteria → GET /qtcloud-read/criteria → /criteria",
    "qtcloud-read-criteria-frame → GET /qtcloud-read/criteria/frame → /criteria/frame",
    "qtcloud-read-criteria-stops → GET /qtcloud-read/criteria/stops → /criteria/stops",
    "qtcloud-read-criteria-terms → GET /qtcloud-read/criteria/terms → /criteria/terms",
    "qtcloud-read-records-post → POST /qtcloud-read/records → /records",
  ]
}
