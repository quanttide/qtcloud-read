package api

import (
	"encoding/json"
	"io"
	"net/http"
	"strings"
)

// contextRequest 是一份语用环境：这份东西在谁的流程里，这一步拿它做什么。
type contextRequest struct {
	Category string `json:"category"`
	Text     string `json:"text"`
}

// contextPrefix 语境按分类各存一份，与 records 的顶层目录分开，免得混进记录里。
const contextPrefix = "contexts/"

func contextKey(category string) string {
	return contextPrefix + category + ".md"
}

// listContexts GET /contexts：一次取回全部语用环境。
//
// 不给分类做路径参数：网关只转发固定路由，一次取回、由调用方按分类挑，比给每个分类注册一条路省事。
func (s *Server) listContexts(w http.ResponseWriter, _ *http.Request) {
	keys, err := s.store.List(contextPrefix)
	if err != nil {
		WriteError(w, "store_unavailable", err.Error(), http.StatusBadGateway)
		return
	}
	contexts := map[string]string{}
	for _, key := range keys {
		body, err := s.store.Get(key)
		if err != nil {
			continue
		}
		category := strings.TrimSuffix(strings.TrimPrefix(key, contextPrefix), ".md")
		contexts[category] = string(body)
	}
	WriteJSON(w, map[string]any{"contexts": contexts}, http.StatusOK)
}

// putContext POST /contexts：写一份语用环境，要认人。
//
// 网关放行的方法里没有 PUT（报 unauthorized method 'PUT'），所以写操作走 POST。
func (s *Server) putContext(w http.ResponseWriter, r *http.Request) {
	if _, err := s.auth.UserInfo(r.Context(), r.Header.Get("Authorization")); err != nil {
		writeAuthError(w, err)
		return
	}
	body, err := io.ReadAll(io.LimitReader(r.Body, 32<<10))
	if err != nil {
		WriteError(w, "invalid_body", err.Error(), http.StatusBadRequest)
		return
	}
	var request contextRequest
	if err := json.Unmarshal(body, &request); err != nil {
		WriteError(w, "invalid_json", err.Error(), http.StatusBadRequest)
		return
	}
	if !categoryPattern.MatchString(request.Category) {
		WriteError(w, "invalid_category", "category 用小写字母、数字与连字符", http.StatusBadRequest)
		return
	}
	if strings.TrimSpace(request.Text) == "" {
		WriteError(w, "invalid_text", "text 不能为空", http.StatusBadRequest)
		return
	}
	if err := s.store.Put(contextKey(request.Category), []byte(request.Text)); err != nil {
		WriteError(w, "store_unavailable", err.Error(), http.StatusBadGateway)
		return
	}
	WriteJSON(w, map[string]any{"category": request.Category, "key": contextKey(request.Category)}, http.StatusOK)
}
