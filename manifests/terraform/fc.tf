# ============================================================
# provider（qtcloud-read 数据面）—— 阿里云 FC 3.0 容器部署
#
# 服务本体提供 GET /healthz、/criteria、/criteria/{layer}、POST /records。
# 写入按身份云的 PAT 认人：身份云基址由 QTCLOUD_READ_API_BASE_URL 派生 /qtcloud-auth。
# 数据全部落 OSS 桶，容器内不留文件；桶名与端点由环境变量注入，代码里无默认值。
# 容器端口固定 8080：FC 探针按这个端口找。
# ============================================================

resource "alicloud_ram_role" "fc" {
  role_name = "${local.app_name_prefix}-fc"
  assume_role_policy_document = jsonencode({
    Statement = [{
      Action    = "sts:AssumeRole"
      Effect    = "Allow"
      Principal = { Service = ["fc.aliyuncs.com"] }
    }]
    Version = "1"
  })
  description = "Function Compute 默认角色（qtcloud-read）"
}

resource "alicloud_ram_role_policy_attachment" "bucket" {
  policy_name = alicloud_ram_policy.bucket.policy_name
  policy_type = "Custom"
  role_name   = alicloud_ram_role.fc.role_name
}

resource "alicloud_fcv3_function" "this" {
  function_name   = local.app_name_prefix
  description     = "qtcloud-read 数据面（三层判据与读取记录）"
  runtime         = "custom-container"
  handler         = "index.handler"
  cpu             = 0.5
  memory_size     = var.fc_memory
  disk_size       = 512
  timeout         = var.fc_timeout
  internet_access = true
  role            = alicloud_ram_role.fc.arn

  custom_container_config {
    image = var.image
    port  = 8080
  }

  environment_variables = {
    ADDR                      = ":8080"
    LOG_FORMAT                = "json"
    OSS_BUCKET                = alicloud_oss_bucket.data.bucket
    OSS_ENDPOINT              = local.oss_endpoint_internal
    QTCLOUD_READ_API_BASE_URL = var.api_base_url
  }

  tags = {
    project     = var.project
    environment = var.environment
  }
}

resource "alicloud_fcv3_trigger" "http" {
  function_name = alicloud_fcv3_function.this.function_name
  trigger_name  = "http"
  trigger_type  = "http"
  qualifier     = "LATEST"
  trigger_config = jsonencode({
    authType = "anonymous"
    methods  = ["GET", "POST", "HEAD", "OPTIONS"]
  })
}
