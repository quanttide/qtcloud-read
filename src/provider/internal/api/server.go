// Package api 挂路由。
//
// 三个资源：criteria（三层判据的正文）、contexts（每个分类的语用环境）、records（一次读取的三节输出）。
package api

import (
	"net/http"

	"github.com/quanttide/quanttide-auth-toolkit/packages/go/pkg/identity"

	"github.com/quanttide/qtcloud-read-provider/internal/store"
)

// Server 持有路由、存储与身份上游。
type Server struct {
	store      *store.Store
	auth       *identity.Client
	bucket     string
	credential string
}

// Options 是健康检查要报出来的运行期信息。
type Options struct {
	// Bucket 数据桶名。
	Bucket string
	// Credential 凭据来源：function-role / static / none。
	Credential string
}

// New 装配路由。
func New(st *store.Store, auth *identity.Client, options Options) *Server {
	return &Server{store: st, auth: auth, bucket: options.Bucket, credential: options.Credential}
}

// Router 返回服务对外的全部路由。
func (s *Server) Router() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", s.healthz)
	mux.HandleFunc("GET /criteria", s.listCriteria)
	mux.HandleFunc("GET /criteria/{layer}", s.getCriteria)
	mux.HandleFunc("GET /contexts", s.listContexts)
	mux.HandleFunc("POST /contexts", s.putContext)
	mux.HandleFunc("POST /records", s.createRecord)
	mux.HandleFunc("GET /records", s.listRecords)
	return mux
}

// healthz 健康检查，不鉴权。报出桶名与凭据来源，出故障时先看这两项。
func (s *Server) healthz(w http.ResponseWriter, _ *http.Request) {
	WriteJSON(w, map[string]string{
		"status":     "ok",
		"bucket":     s.bucket,
		"credential": s.credential,
	}, http.StatusOK)
}
