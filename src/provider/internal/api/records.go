package api

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"regexp"
	"time"

	"github.com/quanttide/quanttide-auth-toolkit/packages/go/pkg/identity"
)

// recordRequest 是一次读取的三节输出。
type recordRequest struct {
	Category string          `json:"category"`
	Source   string          `json:"source"`
	Frame    json.RawMessage `json:"frame"`
	Stops    json.RawMessage `json:"stops"`
	Terms    json.RawMessage `json:"terms"`
}

// record 是落地的记录：请求原样加来源与时间。
type record struct {
	ID        string          `json:"id"`
	Category  string          `json:"category"`
	Source    string          `json:"source"`
	CreatedAt string          `json:"created_at"`
	Frame     json.RawMessage `json:"frame,omitempty"`
	Stops     json.RawMessage `json:"stops,omitempty"`
	Terms     json.RawMessage `json:"terms,omitempty"`
}

// categoryPattern 挡住会跑到别的目录去的分类名。
var categoryPattern = regexp.MustCompile(`^[a-z0-9][a-z0-9-]*$`)

// createRecord POST /records：存一次读取结果，同一份输入落到同一个 id。
func (s *Server) createRecord(w http.ResponseWriter, r *http.Request) {
	var request recordRequest
	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		WriteError(w, "invalid_json", err.Error(), http.StatusBadRequest)
		return
	}
	if !categoryPattern.MatchString(request.Category) {
		WriteError(w, "invalid_category", "category 用小写字母、数字与连字符", http.StatusBadRequest)
		return
	}
	if request.Source == "" {
		WriteError(w, "invalid_source", "source 不能为空，写文档在仓里的相对路径", http.StatusBadRequest)
		return
	}

	// 写入要认人：以身份云为准，回查 /userinfo；身份不明一律不写。
	if _, err := s.auth.UserInfo(r.Context(), r.Header.Get("Authorization")); err != nil {
		writeAuthError(w, err)
		return
	}

	sum := sha256.Sum256([]byte(request.Category + "\n" + request.Source))
	id := hex.EncodeToString(sum[:])[:12]
	key := "records/" + request.Category + "/" + time.Now().UTC().Format("2006-01-02") + "/" + id + ".json"

	payload, err := json.Marshal(record{
		ID:        id,
		Category:  request.Category,
		Source:    request.Source,
		CreatedAt: time.Now().UTC().Format(time.RFC3339),
		Frame:     request.Frame,
		Stops:     request.Stops,
		Terms:     request.Terms,
	})
	if err != nil {
		WriteError(w, "encode_failed", err.Error(), http.StatusInternalServerError)
		return
	}
	if err := s.store.Put(key, payload); err != nil {
		WriteError(w, "store_unavailable", err.Error(), http.StatusBadGateway)
		return
	}
	WriteJSON(w, map[string]string{"id": id, "key": key}, http.StatusCreated)
}

// listRecords GET /records?category=：按分类列已存的记录键。
func (s *Server) listRecords(w http.ResponseWriter, r *http.Request) {
	category := r.URL.Query().Get("category")
	if !categoryPattern.MatchString(category) {
		WriteError(w, "invalid_category", "要带 category 查询参数，用小写字母、数字与连字符", http.StatusBadRequest)
		return
	}
	keys, err := s.store.List("records/" + category + "/")
	if err != nil {
		WriteError(w, "store_unavailable", err.Error(), http.StatusBadGateway)
		return
	}
	if keys == nil {
		keys = []string{}
	}
	WriteJSON(w, map[string]any{"category": category, "keys": keys}, http.StatusOK)
}

// writeAuthError 是本服务对外的失败口径：已撤销 / 已过期给专门错误码，
// 其余无效凭据给 authorization_required，身份云故障一律 502 且不放行。
func writeAuthError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, identity.ErrTokenRevoked):
		WriteError(w, "token_revoked", "令牌已撤销，请重新创建", http.StatusUnauthorized)
	case errors.Is(err, identity.ErrTokenExpired):
		WriteError(w, "token_expired", "令牌已过期，请重新创建", http.StatusUnauthorized)
	case errors.Is(err, identity.ErrUnauthorized):
		WriteError(w, "authorization_required", "authorization required", http.StatusUnauthorized)
	default:
		// 上游为什么不能用，只在日志里；对外的 502 不带内部细节。
		slog.Warn("auth upstream unavailable", "error", err)
		WriteError(w, "auth_upstream_unavailable", "auth upstream unavailable", http.StatusBadGateway)
	}
}
