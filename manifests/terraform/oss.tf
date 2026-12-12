# 数据桶：三层判据的正文与每次读取的记录。全私有，对外只经 provider 接口。
resource "alicloud_oss_bucket" "data" {
  bucket = var.bucket_name

  versioning {
    status = "Enabled"
  }

  lifecycle {
    prevent_destroy = false
  }

  tags = {
    project     = var.project
    environment = var.environment
  }
}

# FC 角色对这个桶的读写权限：只给这个桶，不给整个 OSS。
resource "alicloud_ram_policy" "bucket" {
  policy_name = "${local.app_name_prefix}-bucket"
  policy_document = jsonencode({
    Version = "1"
    Statement = [{
      Effect = "Allow"
      Action = ["oss:GetObject", "oss:PutObject", "oss:ListObjects", "oss:GetBucketInfo"]
      Resource = [
        "acs:oss:*:*:${var.bucket_name}",
        "acs:oss:*:*:${var.bucket_name}/*",
      ]
    }]
  })
  description = "qtcloud-read provider 读写数据桶"
}
