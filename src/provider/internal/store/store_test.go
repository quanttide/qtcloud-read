package store

import (
	"errors"
	"testing"
)

func TestStoreReadsAndListsByPrefix(t *testing.T) {
	st := NewMemory()
	if err := st.Put("records/quanttide-auth/2026-12-12/abc.json", []byte("{}")); err != nil {
		t.Fatalf("Put: %v", err)
	}

	data, err := st.Get("records/quanttide-auth/2026-12-12/abc.json")
	if err != nil {
		t.Fatalf("Get: %v", err)
	}
	if string(data) != "{}" {
		t.Fatalf("data = %q", data)
	}
	if _, err := st.Get("records/none"); !errors.Is(err, ErrNotFound) {
		t.Fatalf("Get missing = %v, want ErrNotFound", err)
	}

	keys, err := st.List("records/quanttide-auth/")
	if err != nil {
		t.Fatalf("List: %v", err)
	}
	if len(keys) != 1 || keys[0] != "records/quanttide-auth/2026-12-12/abc.json" {
		t.Fatalf("keys = %v", keys)
	}
}

func TestOpenRequiresBucketAndEndpoint(t *testing.T) {
	if _, err := Open("", "https://oss-cn-hangzhou.aliyuncs.com", "a", "b", ""); err == nil {
		t.Fatal("桶名为空时应当报错")
	}
	if _, err := Open("bucket", "", "a", "b", ""); err == nil {
		t.Fatal("端点为��时应当报错")
	}
}
