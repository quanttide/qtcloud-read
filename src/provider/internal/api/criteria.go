package api

import (
	"errors"
	"net/http"

	"github.com/quanttide/qtcloud-read-provider/internal/criteria"
	"github.com/quanttide/qtcloud-read-provider/internal/store"
)

// listCriteria GET /criteria：有哪些层。
func (s *Server) listCriteria(w http.ResponseWriter, _ *http.Request) {
	WriteJSON(w, map[string]any{"layers": criteria.Layers()}, http.StatusOK)
}

// getCriteria GET /criteria/{layer}：取一层判据正文。
func (s *Server) getCriteria(w http.ResponseWriter, r *http.Request) {
	layer := r.PathValue("layer")
	if !criteria.Known(layer) {
		WriteError(w, "unknown_layer", "没有这一层，只有 frame / stops / terms", http.StatusNotFound)
		return
	}
	body, err := s.store.Get(criteria.Key(layer))
	if errors.Is(err, store.ErrNotFound) {
		WriteError(w, "criteria_missing", "判据还没有写进存储", http.StatusNotFound)
		return
	}
	if err != nil {
		WriteError(w, "store_unavailable", err.Error(), http.StatusBadGateway)
		return
	}
	WriteJSON(w, map[string]any{"layer": layer, "prompt": string(body)}, http.StatusOK)
}
