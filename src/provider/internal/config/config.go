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
	// DataDir 数据根：键布局见 store 包注释。
	DataDir string
}

// Load 从环境变量加载配置，缺失时使用默认值。
func Load() Config {
	return Config{
		Addr:      env("ADDR", ":8080"),
		LogLevel:  env("LOG_LEVEL", "info"),
		LogFormat: env("LOG_FORMAT", "text"),
		DataDir:   env("DATA_DIR", "data"),
	}
}

func env(key, fallback string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return fallback
}
