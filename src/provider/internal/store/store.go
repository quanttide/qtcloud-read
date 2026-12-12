// Package store 是对象存储的最小面：判据与读取记录都按同一套键布局落地。
//
// 键布局：
//
//	criteria/<layer>.md                        判据正文，整体覆盖
//	records/<product>/<yyyy-mm-dd>/<id>.json   一次读取的三节输出
//
// 现在只实现本地目录驱动（数据根 DATA_DIR，默认 ./data）；换 OSS 桶时键布局不变。
package store

import (
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strings"
)

// ErrNotFound 表示对象不存在。
var ErrNotFound = errors.New("store: 对象不存在")

// Store 是本地目录上的键值存储。
type Store struct {
	root string
}

// New 打开数据根，不存在则创建。
func New(root string) (*Store, error) {
	if root == "" {
		root = "data"
	}
	if err := os.MkdirAll(root, 0o755); err != nil {
		return nil, fmt.Errorf("store: 建数据根失败：%w", err)
	}
	return &Store{root: root}, nil
}

// Get 读一个对象。
func (s *Store) Get(key string) ([]byte, error) {
	data, err := os.ReadFile(s.path(key))
	if errors.Is(err, os.ErrNotExist) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, fmt.Errorf("store: 读 %s 失败：%w", key, err)
	}
	return data, nil
}

// Put 整体覆盖写一个对象。
func (s *Store) Put(key string, data []byte) error {
	path := s.path(key)
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return fmt.Errorf("store: 建目录失败：%w", err)
	}
	if err := os.WriteFile(path, data, 0o644); err != nil {
		return fmt.Errorf("store: 写 %s 失败：%w", key, err)
	}
	return nil
}

// List 列出前缀下的对象键，按字典序。
func (s *Store) List(prefix string) ([]string, error) {
	base := s.path(prefix)
	var keys []string
	err := filepath.WalkDir(base, func(path string, entry os.DirEntry, err error) error {
		if errors.Is(err, os.ErrNotExist) {
			return nil
		}
		if err != nil {
			return err
		}
		if entry.IsDir() {
			return nil
		}
		relative, err := filepath.Rel(s.root, path)
		if err != nil {
			return err
		}
		keys = append(keys, filepath.ToSlash(relative))
		return nil
	})
	if err != nil && !errors.Is(err, os.ErrNotExist) {
		return nil, fmt.Errorf("store: 列 %s 失败：%w", prefix, err)
	}
	sort.Strings(keys)
	return keys, nil
}

// path 把对象键换成本地路径。
func (s *Store) path(key string) string {
	clean := filepath.Clean(filepath.FromSlash(strings.TrimPrefix(key, "/")))
	return filepath.Join(s.root, clean)
}
