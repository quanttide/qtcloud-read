// qtcloud-read provider：阅读云的数据面。
//
// 装配顺序：config.Load → 日志 → store → 判据首启落库 → 路由 → 优雅关闭。
package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/quanttide/quanttide-auth-toolkit/packages/go/pkg/identity"

	"github.com/quanttide/qtcloud-read-provider/internal/api"
	"github.com/quanttide/qtcloud-read-provider/internal/config"
	"github.com/quanttide/qtcloud-read-provider/internal/criteria"
	"github.com/quanttide/qtcloud-read-provider/internal/store"
)

func main() {
	cfg := config.Load()
	setupLogger(cfg.LogLevel, cfg.LogFormat)

	st, err := store.Open(
		cfg.OSSBucket,
		cfg.OSSEndpoint,
		cfg.OSSAccessKeyID,
		cfg.OSSAccessKeySecret,
		cfg.OSSSecurityToken,
	)
	if err != nil {
		slog.Error("store init failed", "error", err)
		os.Exit(1)
	}
	seedCriteria(st)

	auth := identity.New(cfg.AuthBase())
	auth.HTTPClient = &http.Client{Timeout: 15 * time.Second}

	handler := loggingMiddleware(api.New(st, auth, api.Options{
		Bucket:     cfg.OSSBucket,
		Credential: cfg.OSSCredentialSource,
	}).Router())
	server := &http.Server{Addr: cfg.Addr, Handler: handler}

	go func() {
		slog.Info("listening", "addr", cfg.Addr, "bucket", cfg.OSSBucket, "credential", cfg.OSSCredentialSource)
		if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			slog.Error("server error", "error", err)
			os.Exit(1)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	slog.Info("shutting down")
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := server.Shutdown(ctx); err != nil {
		slog.Error("shutdown error", "error", err)
	}
}

// seedCriteria 首次启动时把三层默认判据写进存储；已有对象不动。
func seedCriteria(st *store.Store) {
	for _, layer := range criteria.Layers() {
		key := criteria.Key(layer)
		if _, err := st.Get(key); err == nil {
			continue
		}
		if err := st.Put(key, []byte(criteria.Default(layer))); err != nil {
			slog.Error("seed criteria failed", "layer", layer, "error", err)
			continue
		}
		slog.Info("seeded criteria", "layer", layer, "key", key)
	}
}

// setupLogger 按配置装配 slog。
func setupLogger(level, format string) {
	var lv slog.Level
	switch level {
	case "debug":
		lv = slog.LevelDebug
	case "warn":
		lv = slog.LevelWarn
	case "error":
		lv = slog.LevelError
	default:
		lv = slog.LevelInfo
	}
	opts := &slog.HandlerOptions{Level: lv}

	var h slog.Handler
	if format == "json" {
		h = slog.NewJSONHandler(os.Stdout, opts)
	} else {
		h = slog.NewTextHandler(os.Stdout, opts)
	}
	slog.SetDefault(slog.New(h))
}

// loggingMiddleware 打印每个请求的处理结果。
func loggingMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		next.ServeHTTP(w, r)
		slog.Info("request", "method", r.Method, "path", r.URL.Path, "duration", time.Since(start))
	})
}
