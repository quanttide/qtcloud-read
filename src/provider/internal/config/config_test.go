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

func TestLoadPrefersFunctionRoleCredential(t *testing.T) {
	t.Setenv("ALIBABA_CLOUD_ACCESS_KEY_ID", "role-id")
	t.Setenv("OSS_ACCESS_KEY_ID", "static-id")
	if cfg := Load(); cfg.OSSAccessKeyID != "role-id" {
		t.Fatalf("AccessKeyID = %q, want role-id", cfg.OSSAccessKeyID)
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

func TestAuthBase(t *testing.T) {
	cfg := Config{APIBaseURL: "https://api.quanttide.com/"}
	if got := cfg.AuthBase(); got != "https://api.quanttide.com/qtcloud-auth" {
		t.Fatalf("AuthBase = %q", got)
	}
}
