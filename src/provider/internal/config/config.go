// Package config 集中化服务配置：默认值写在这里，环境变量逐项覆盖。
package config

import (
	"os"

	"github.com/quanttide/quanttide-auth-toolkit/packages/go/pkg/identity"
)

// Config 是服务端全部配置。
type Config struct {
	// Addr 监听地址，默认 ":8080"。
	Addr string
	// LogLevel debug / info / warn / error。
	LogLevel string
	// LogFormat text / json（容器里用 json）。
	LogFormat string
	// OSSBucket 数据桶名，键布局见 store 包注释。必须由环境注入。
	OSSBucket string
	// OSSEndpoint 桶所在地域的端点，必须由环境注入。
	OSSEndpoint string
	// OSSAccessKeyID / OSSAccessKeySecret 凭据：优先取 FC 函数角色注入的那组。
	OSSAccessKeyID     string
	OSSAccessKeySecret string
	// OSSSecurityToken 临时凭据令牌，只在函数角色注入时非空。
	OSSSecurityToken string
	// OSSBucketEndpoint 打日志用：桶与端点，不含凭据。
	OSSCredentialSource string
	// APIBaseURL API 网关基址，派生身份云：<base>/qtcloud-auth。
	APIBaseURL string
}

// Load 从环境变量加载配置，缺失时使用默认值。
func Load() Config {
	return Config{
		Addr:        env("ADDR", ":8080"),
		LogLevel:    env("LOG_LEVEL", "info"),
		LogFormat:   env("LOG_FORMAT", "text"),
		OSSBucket:   env("OSS_BUCKET", ""),
		OSSEndpoint: env("OSS_ENDPOINT", ""),
		// FC 函数角色注入的是 ALIBABA_CLOUD_*，本机跑用 OSS_*；两组都认，谁先有值用谁。
		OSSAccessKeyID:      firstEnv("ALIBABA_CLOUD_ACCESS_KEY_ID", "OSS_ACCESS_KEY_ID"),
		OSSAccessKeySecret:  firstEnv("ALIBABA_CLOUD_ACCESS_KEY_SECRET", "OSS_ACCESS_KEY_SECRET"),
		OSSSecurityToken:    firstEnv("ALIBABA_CLOUD_SECURITY_TOKEN", "OSS_SECURITY_TOKEN"),
		OSSCredentialSource: credentialSource(),
		APIBaseURL:          env("QTCLOUD_READ_API_BASE_URL", "https://api.quanttide.com"),
	}
}

// credentialSource 说明凭据从哪来，只用于健康检查与日志，不含凭据本身。
func credentialSource() string {
	switch {
	case os.Getenv("ALIBABA_CLOUD_ACCESS_KEY_ID") != "":
		return "function-role"
	case os.Getenv("OSS_ACCESS_KEY_ID") != "":
		return "static"
	default:
		return "none"
	}
}

// firstEnv 取第一个非空的环境变量。
func firstEnv(keys ...string) string {
	for _, key := range keys {
		if value := os.Getenv(key); value != "" {
			return value
		}
	}
	return ""
}

func env(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}

// AuthBase 身份云上游基址：网关下的 /qtcloud-auth。
func (c Config) AuthBase() string { return identity.AuthBaseURL(c.APIBaseURL) }
