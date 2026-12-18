variable "region" {
  description = "阿里云地域"
  type        = string
  default     = "cn-hangzhou"
}

variable "project" {
  description = "项目名（资源命名前缀）"
  type        = string
  default     = "qtcloud-read"
}

variable "environment" {
  description = "环境：dev / prod"
  type        = string
  default     = "prod"
}

variable "image" {
  description = "FC 容器镜像（ACR 地址）。由 CI 注入"
  type        = string
}

variable "bucket_name" {
  description = "数据桶名：判据与读取记录都在里面，键布局见 src/provider/internal/store"
  type        = string
  default     = "qtcloud-read-provider"
}

variable "api_base_url" {
  description = "上游 API 网关基址（QTCLOUD_READ_API_BASE_URL）：身份云派生 /qtcloud-auth"
  type        = string
  default     = "https://api.quanttide.com"
}

variable "fc_memory" {
  description = "FC 函数内存（MB）"
  type        = number
  default     = 512
}

variable "fc_timeout" {
  description = "FC 函数超时（秒）"
  type        = number
  default     = 30
}

variable "oss_lite_bucket" {
  description = "lite 静态站分发桶（Taro H5 构建产物）"
  type        = string
  default     = "qtcloud-read-lite"
}

variable "lite_cdn_domain" {
  description = "lite 静态站 CDN 域名"
  type        = string
  default     = "lite.read.cloud.quanttide.com"
}
