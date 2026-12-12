// Package config 集中化服务配置：默认值写在这里，环境变量逐项覆盖。
package config

import "os"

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
	// OSSAccessKeyID / OSSAccessKeySecret 静态凭据；FC 上留空，由函数角色注入。
	OSSAccessKeyID     string
	OSSAccessKeySecret string
	// OSSSecurityToken 临时凭据令牌，只在函数角色注入时非空。
	OSSSecurityToken string
}

// Load 从环境变量加载配置，缺失时使用默认值。
func Load() Config {
	return Config{
		Addr:               env("ADDR", ":8080"),
		LogLevel:           env("LOG_LEVEL", "info"),
		LogFormat:          env("LOG_FORMAT", "text"),
		OSSBucket:          env("OSS_BUCKET", ""),
		OSSEndpoint:        env("OSS_ENDPOINT", ""),
		OSSAccessKeyID:     env("OSS_ACCESS_KEY_ID", ""),
		OSSAccessKeySecret: env("OSS_ACCESS_KEY_SECRET", ""),
		OSSSecurityToken:   env("OSS_SECURITY_TOKEN", ""),
	}
}

func env(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}
