package config

import "testing"

func TestLoadUsesDefaults(t *testing.T) {
	t.Setenv("ADDR", "")
	cfg := Load()

	if cfg.Addr != ":8080" {
		t.Fatalf("Addr = %q, want :8080", cfg.Addr)
	}
	if cfg.LogFormat != "text" {
		t.Fatalf("LogFormat = %q, want text", cfg.LogFormat)
	}
	if cfg.OSSBucket != "" || cfg.OSSEndpoint != "" {
		t.Fatalf("桶名与端点不该有内置默认值：%q / %q", cfg.OSSBucket, cfg.OSSEndpoint)
	}
}

func TestLoadReadsEnv(t *testing.T) {
	t.Setenv("ADDR", ":9090")
	t.Setenv("LOG_FORMAT", "json")
	cfg := Load()

	if cfg.Addr != ":9090" {
		t.Fatalf("Addr = %q, want :9090", cfg.Addr)
	}
	if cfg.LogFormat != "json" {
		t.Fatalf("LogFormat = %q, want json", cfg.LogFormat)
	}
}
