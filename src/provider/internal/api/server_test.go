package api

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/quanttide/qtcloud-read-provider/internal/criteria"
	"github.com/quanttide/qtcloud-read-provider/internal/store"
)

func newServer(t *testing.T) *Server {
	t.Helper()
	st := store.NewMemory()
	for _, layer := range criteria.Layers() {
		if err := st.Put(criteria.Key(layer), []byte(criteria.Default(layer))); err != nil {
			t.Fatalf("seed: %v", err)
		}
	}
	return New(st, Options{Bucket: "test-bucket", Credential: "static"})
}

func TestHealthz(t *testing.T) {
	recorder := httptest.NewRecorder()
	newServer(t).Router().ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, "/healthz", nil))

	if recorder.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200", recorder.Code)
	}
	var body struct {
		Status     string `json:"status"`
		Bucket     string `json:"bucket"`
		Credential string `json:"credential"`
	}
	if err := json.NewDecoder(recorder.Body).Decode(&body); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if body.Status != "ok" || body.Bucket != "test-bucket" || body.Credential != "static" {
		t.Fatalf("body = %+v", body)
	}
}

func TestGetCriteria(t *testing.T) {
	recorder := httptest.NewRecorder()
	newServer(t).Router().ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, "/criteria/terms", nil))

	if recorder.Code != http.StatusOK {
		t.Fatalf("status = %d, want 200", recorder.Code)
	}
	var body struct {
		Layer  string `json:"layer"`
		Prompt string `json:"prompt"`
	}
	if err := json.NewDecoder(recorder.Body).Decode(&body); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if body.Layer != criteria.LayerTerms {
		t.Fatalf("layer = %q", body.Layer)
	}
	if !strings.Contains(body.Prompt, "既定叫法") {
		t.Fatalf("prompt 里没有预期内容：%q", body.Prompt)
	}
}

func TestGetCriteriaUnknownLayer(t *testing.T) {
	recorder := httptest.NewRecorder()
	newServer(t).Router().ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, "/criteria/nope", nil))

	if recorder.Code != http.StatusNotFound {
		t.Fatalf("status = %d, want 404", recorder.Code)
	}
}

func TestCreateRecordIsIdempotentOnSameInput(t *testing.T) {
	server := newServer(t)
	body := `{"product":"quanttide-auth","source":"docs/index.md","frame":{"判定":"站得对"},"stops":{"读者":"顾问"},"terms":{}}`

	var ids []string
	for range 2 {
		recorder := httptest.NewRecorder()
		server.Router().ServeHTTP(recorder, httptest.NewRequest(http.MethodPost, "/records", strings.NewReader(body)))
		if recorder.Code != http.StatusCreated {
			t.Fatalf("status = %d, body = %s", recorder.Code, recorder.Body.String())
		}
		var created struct {
			ID string `json:"id"`
		}
		if err := json.NewDecoder(recorder.Body).Decode(&created); err != nil {
			t.Fatalf("decode: %v", err)
		}
		ids = append(ids, created.ID)
	}
	if ids[0] != ids[1] {
		t.Fatalf("同一个输入给了两个 id：%v", ids)
	}
}

func TestCreateRecordRejectsBadProduct(t *testing.T) {
	body := `{"product":"../etc","source":"docs/index.md"}`
	recorder := httptest.NewRecorder()
	newServer(t).Router().ServeHTTP(recorder, httptest.NewRequest(http.MethodPost, "/records", strings.NewReader(body)))

	if recorder.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want 400", recorder.Code)
	}
}
