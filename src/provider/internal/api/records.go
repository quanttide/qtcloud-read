package api

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"net/http"
	"regexp"
	"time"
)

// recordRequest 是一次读取的三节输出。
type recordRequest struct {
	Product string          `json:"product"`
	Source  string          `json:"source"`
	Frame   json.RawMessage `json:"frame"`
	Stops   json.RawMessage `json:"stops"`
	Terms   json.RawMessage `json:"terms"`
}

// record 是落地的记录：请求原样加来源与时间。
type record struct {
	ID        string          `json:"id"`
	Product   string          `json:"product"`
	Source    string          `json:"source"`
	CreatedAt string          `json:"created_at"`
	Frame     json.RawMessage `json:"frame,omitempty"`
	Stops     json.RawMessage `json:"stops,omitempty"`
	Terms     json.RawMessage `json:"terms,omitempty"`
}

// productPattern 挡住会跑到别的目录去的产品名。
var productPattern = regexp.MustCompile(`^[a-z0-9][a-z0-9-]*$`)

// createRecord POST /records：存一次读取结果，同一份输入落到同一个 id。
func (s *Server) createRecord(w http.ResponseWriter, r *http.Request) {
	var request recordRequest
	if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
		WriteError(w, "invalid_json", err.Error(), http.StatusBadRequest)
		return
	}
	if !productPattern.MatchString(request.Product) {
		WriteError(w, "invalid_product", "product 用小写字母、数字与连字符", http.StatusBadRequest)
		return
	}
	if request.Source == "" {
		WriteError(w, "invalid_source", "source 不能为空，写文档在仓里的相对路径", http.StatusBadRequest)
		return
	}

	sum := sha256.Sum256([]byte(request.Product + "\n" + request.Source))
	id := hex.EncodeToString(sum[:])[:12]
	key := "records/" + request.Product + "/" + time.Now().UTC().Format("2006-01-02") + "/" + id + ".json"

	payload, err := json.Marshal(record{
		ID:        id,
		Product:   request.Product,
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

// listRecords GET /records?product=：按产品列已存的记录键。
func (s *Server) listRecords(w http.ResponseWriter, r *http.Request) {
	product := r.URL.Query().Get("product")
	if !productPattern.MatchString(product) {
		WriteError(w, "invalid_product", "要带 product 查询参数，用小写字母、数字与连字符", http.StatusBadRequest)
		return
	}
	keys, err := s.store.List("records/" + product + "/")
	if err != nil {
		WriteError(w, "store_unavailable", err.Error(), http.StatusBadGateway)
		return
	}
	if keys == nil {
		keys = []string{}
	}
	WriteJSON(w, map[string]any{"product": product, "keys": keys}, http.StatusOK)
}
