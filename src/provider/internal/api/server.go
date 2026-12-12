// Package api 挂路由。
//
// 现状两个资源：criteria（三层判据的正文）与 records（一次读取的三节输出）。
package api

import (
	"net/http"

	"github.com/quanttide/qtcloud-read-provider/internal/store"
)

// Server 持有路由与存储。
type Server struct {
	store *store.Store
}

// New 装配路由。
func New(st *store.Store) *Server { return &Server{store: st} }

// Router 返回服务对外的全部路由。
func (s *Server) Router() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", s.healthz)
	mux.HandleFunc("GET /criteria", s.listCriteria)
	mux.HandleFunc("GET /criteria/{layer}", s.getCriteria)
	mux.HandleFunc("POST /records", s.createRecord)
	mux.HandleFunc("GET /records", s.listRecords)
	return mux
}

// healthz 健康检查，不鉴权。
func (s *Server) healthz(w http.ResponseWriter, _ *http.Request) {
	WriteJSON(w, map[string]string{"status": "ok"}, http.StatusOK)
}
