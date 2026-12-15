package api

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/quanttide/quanttide-auth-toolkit/packages/go/pkg/identity"

	"github.com/quanttide/qtcloud-read-provider/internal/criteria"
	"github.com/quanttide/qtcloud-read-provider/internal/store"
)

// newServer 装配一个假身份云的服务：/userinfo 对带 Bearer 的请求返回账号。
func newServer(t *testing.T) *Server {
	t.Helper()
	auth := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/userinfo" {
			w.WriteHeader(http.StatusNotFound)
			return
		}
		switch r.Header.Get("Authorization") {
		case "Bearer test":
			w.Header().Set("Content-Type", "application/json")
			_, _ = w.Write([]byte(`{"sub":"tester"}`))
		case "Bearer revoked":
			w.WriteHeader(http.StatusUnauthorized)
			_, _ = w.Write([]byte(`{"error":"token_revoked"}`))
		case "Bearer upstream":
			w.WriteHeader(http.StatusInternalServerError)
		default:
			w.WriteHeader(http.StatusUnauthorized)
		}
	}))
	t.Cleanup(auth.Close)

	st := store.NewMemory()
	for _, layer := range criteria.Layers() {
		if err := st.Put(criteria.Key(layer), []byte(criteria.Default(layer))); err != nil {
			t.Fatalf("seed: %v", err)
		}
	}
	return New(st, identity.New(auth.URL), Options{Bucket: "test-bucket", Credential: "static"})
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
	body := `{"category":"quanttide-auth","source":"docs/index.md","frame":{"判定":"站得对"},"stops":{"读者":"顾问"},"terms":{}}`

	var ids []string
	for range 2 {
		recorder := httptest.NewRecorder()
		request := httptest.NewRequest(http.MethodPost, "/records", strings.NewReader(body))
		request.Header.Set("Authorization", "Bearer test")
		server.Router().ServeHTTP(recorder, request)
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

func TestCreateRecordRequiresToken(t *testing.T) {
	body := `{"category":"quanttide-auth","source":"docs/index.md"}`
	recorder := httptest.NewRecorder()
	newServer(t).Router().ServeHTTP(recorder, httptest.NewRequest(http.MethodPost, "/records", strings.NewReader(body)))

	if recorder.Code != http.StatusUnauthorized {
		t.Fatalf("status = %d, want 401", recorder.Code)
	}
	var response struct {
		Error struct {
			Code string `json:"code"`
		} `json:"error"`
	}
	if err := json.NewDecoder(recorder.Body).Decode(&response); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if response.Error.Code != "authorization_required" {
		t.Fatalf("code = %q", response.Error.Code)
	}
	if challenge := recorder.Header().Get("WWW-Authenticate"); challenge != identity.ChallengeNoCredentials {
		t.Fatalf("WWW-Authenticate = %q, want %q", challenge, identity.ChallengeNoCredentials)
	}
}

func TestCreateRecordRejectsRevokedToken(t *testing.T) {
	body := `{"category":"quanttide-auth","source":"docs/index.md"}`
	recorder := httptest.NewRecorder()
	request := httptest.NewRequest(http.MethodPost, "/records", strings.NewReader(body))
	request.Header.Set("Authorization", "Bearer revoked")
	newServer(t).Router().ServeHTTP(recorder, request)

	if recorder.Code != http.StatusUnauthorized {
		t.Fatalf("status = %d, want 401", recorder.Code)
	}
	var response struct {
		Error struct {
			Code string `json:"code"`
		} `json:"error"`
	}
	if err := json.NewDecoder(recorder.Body).Decode(&response); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if response.Error.Code != "token_revoked" {
		t.Fatalf("code = %q", response.Error.Code)
	}
	if challenge := recorder.Header().Get("WWW-Authenticate"); challenge != identity.ChallengeRevoked {
		t.Fatalf("WWW-Authenticate = %q, want %q", challenge, identity.ChallengeRevoked)
	}
}

func TestCreateRecordMapsUpstreamFailureTo502(t *testing.T) {
	body := `{"category":"quanttide-auth","source":"docs/index.md"}`
	recorder := httptest.NewRecorder()
	request := httptest.NewRequest(http.MethodPost, "/records", strings.NewReader(body))
	request.Header.Set("Authorization", "Bearer upstream")
	newServer(t).Router().ServeHTTP(recorder, request)

	if recorder.Code != http.StatusBadGateway {
		t.Fatalf("status = %d, want 502", recorder.Code)
	}
	var response struct {
		Error struct {
			Code string `json:"code"`
		} `json:"error"`
	}
	if err := json.NewDecoder(recorder.Body).Decode(&response); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if response.Error.Code != "auth_upstream_unavailable" {
		t.Fatalf("code = %q", response.Error.Code)
	}
	if challenge := recorder.Header().Get("WWW-Authenticate"); challenge != "" {
		t.Fatalf("502 不该带 WWW-Authenticate，实得 %q", challenge)
	}
}

func TestCreateRecordRejectsBadProduct(t *testing.T) {
	body := `{"category":"../etc","source":"docs/index.md"}`
	recorder := httptest.NewRecorder()
	request := httptest.NewRequest(http.MethodPost, "/records", strings.NewReader(body))
	request.Header.Set("Authorization", "Bearer test")
	newServer(t).Router().ServeHTTP(recorder, request)

	if recorder.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want 400", recorder.Code)
	}
}

func TestContextRoundTrip(t *testing.T) {
	server := newServer(t)

	// 没写过：返回空表，不报错
	recorder := httptest.NewRecorder()
	server.Router().ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, "/contexts", nil))
	if recorder.Code != http.StatusOK || !strings.Contains(recorder.Body.String(), `"contexts":{}`) {
		t.Fatalf("空表应当 200 且 contexts 为空，实得 %d：%s", recorder.Code, recorder.Body.String())
	}

	recorder = httptest.NewRecorder()
	put := httptest.NewRequest(http.MethodPost, "/contexts", strings.NewReader(`{"category":"course","text":"课程研发工具，展示待验证的课程"}`))
	put.Header.Set("Authorization", "Bearer test")
	server.Router().ServeHTTP(recorder, put)
	if recorder.Code != http.StatusOK {
		t.Fatalf("写语境应当 200，实得 %d：%s", recorder.Code, recorder.Body.String())
	}

	recorder = httptest.NewRecorder()
	server.Router().ServeHTTP(recorder, httptest.NewRequest(http.MethodGet, "/contexts", nil))
	if recorder.Code != http.StatusOK {
		t.Fatalf("读语境应当 200，实得 %d", recorder.Code)
	}
	if !strings.Contains(recorder.Body.String(), "待验证") {
		t.Fatalf("取回的语境不对：%s", recorder.Body.String())
	}
}

func TestPutContextRequiresToken(t *testing.T) {
	recorder := httptest.NewRecorder()
	request := httptest.NewRequest(http.MethodPost, "/contexts", strings.NewReader(`{"category":"course","text":"随便写"}`))
	newServer(t).Router().ServeHTTP(recorder, request)

	if recorder.Code != http.StatusUnauthorized {
		t.Fatalf("status = %d, want 401", recorder.Code)
	}
}
