package store

import (
	"errors"
	"testing"
)

func TestPutGetList(t *testing.T) {
	st, err := New(t.TempDir())
	if err != nil {
		t.Fatalf("New: %v", err)
	}
	if err := st.Put("records/quanttide-auth/2026-12-12/abc.json", []byte("{}")); err != nil {
		t.Fatalf("Put: %v", err)
	}

	if _, err := st.Get("records/quanttide-auth/2026-12-12/abc.json"); err != nil {
		t.Fatalf("Get: %v", err)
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

func TestListMissingPrefixIsEmpty(t *testing.T) {
	st, err := New(t.TempDir())
	if err != nil {
		t.Fatalf("New: %v", err)
	}
	keys, err := st.List("records/none/")
	if err != nil {
		t.Fatalf("List: %v", err)
	}
	if len(keys) != 0 {
		t.Fatalf("keys = %v", keys)
	}
}
