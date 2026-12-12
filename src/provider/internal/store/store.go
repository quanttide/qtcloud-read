// Package store 是对象存储的最小面，数据全部落在 OSS 桶里，进程内不留文件。
//
// 键布局：
//
//	criteria/<layer>.md                        判据正文，整体覆盖
//	records/<product>/<yyyy-mm-dd>/<id>.json   一次读取的三节输出
package store

import (
	"bytes"
	"errors"
	"fmt"
	"io"
	"net/http"
	"sort"
	"strings"

	"github.com/aliyun/aliyun-oss-go-sdk/oss"
)

// ErrNotFound 表示对象不存在。
var ErrNotFound = errors.New("store: 对象不存在")

// objectStore 是对象存储的最小面：生产由 OSS 桶实现，测试用内存假桶。
type objectStore interface {
	// Get 读一个对象，不存在时返回 ErrNotFound。
	Get(key string) ([]byte, error)
	// Put 整体覆盖写一个对象。
	Put(key string, data []byte) error
	// List 列出前缀下的对象键，按字典序。
	List(prefix string) ([]string, error)
}

// Store 按前缀读写桶里的对象。
type Store struct {
	client objectStore
}

// New 用已有的对象存储建一个 Store。
func New(client objectStore) *Store { return &Store{client: client} }

// NewMemory 建一个进程内的假桶，只给测试用。
func NewMemory() *Store { return New(newMemoryStore()) }

// memoryStore 是进程内的假桶：键值放在 map 里。
type memoryStore struct {
	objects map[string][]byte
}

func newMemoryStore() *memoryStore { return &memoryStore{objects: map[string][]byte{}} }

func (m *memoryStore) Get(key string) ([]byte, error) {
	data, ok := m.objects[key]
	if !ok {
		return nil, ErrNotFound
	}
	return data, nil
}

func (m *memoryStore) Put(key string, data []byte) error {
	m.objects[key] = data
	return nil
}

func (m *memoryStore) List(prefix string) ([]string, error) {
	keys := make([]string, 0, len(m.objects))
	for key := range m.objects {
		if strings.HasPrefix(key, prefix) {
			keys = append(keys, key)
		}
	}
	sort.Strings(keys)
	return keys, nil
}

// Get 读一个对象。
func (s *Store) Get(key string) ([]byte, error) { return s.client.Get(key) }

// Put 整体覆盖写一个对象。
func (s *Store) Put(key string, data []byte) error { return s.client.Put(key, data) }

// List 列出前缀下的对象键。
func (s *Store) List(prefix string) ([]string, error) { return s.client.List(prefix) }

// Open 按配置连上 OSS 桶。桶名与端点必须由环境注入，代码里不给默认值。
func Open(bucket, endpoint, accessKeyID, accessKeySecret, securityToken string) (*Store, error) {
	if bucket == "" {
		return nil, errors.New("store: 桶名为空（OSS_BUCKET）")
	}
	if endpoint == "" {
		return nil, errors.New("store: 端点为���（OSS_ENDPOINT）")
	}

	options := []oss.ClientOption{}
	if securityToken != "" {
		// FC 上由函数角色注入临时凭据。
		options = append(options, oss.SecurityToken(securityToken))
	}
	client, err := oss.New(endpoint, accessKeyID, accessKeySecret, options...)
	if err != nil {
		return nil, fmt.Errorf("store: 建 OSS 客户端失败：%w", err)
	}
	bucketHandle, err := client.Bucket(bucket)
	if err != nil {
		return nil, fmt.Errorf("store: 打不开桶 %s：%w", bucket, err)
	}
	return New(&ossStore{bucket: bucketHandle}), nil
}

type ossStore struct {
	bucket *oss.Bucket
}

func (o *ossStore) Get(key string) ([]byte, error) {
	body, err := o.bucket.GetObject(key)
	if err != nil {
		if isNotFound(err) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("store: 读 %s 失败：%w", key, err)
	}
	defer func() { _ = body.Close() }()

	data, err := io.ReadAll(body)
	if err != nil {
		return nil, fmt.Errorf("store: 读 %s 失败：%w", key, err)
	}
	return data, nil
}

// isNotFound 判断 OSS 返回的是对象不存在。
func isNotFound(err error) bool {
	var serviceError oss.ServiceError
	if errors.As(err, &serviceError) {
		return serviceError.StatusCode == http.StatusNotFound
	}
	return false
}

func (o *ossStore) Put(key string, data []byte) error {
	if err := o.bucket.PutObject(key, bytes.NewReader(data)); err != nil {
		return fmt.Errorf("store: 写 %s 失败：%w", key, err)
	}
	return nil
}

func (o *ossStore) List(prefix string) ([]string, error) {
	var keys []string
	marker := oss.Marker("")
	for {
		result, err := o.bucket.ListObjects(oss.Prefix(prefix), marker, oss.MaxKeys(1000))
		if err != nil {
			return nil, fmt.Errorf("store: 列 %s 失败：%w", prefix, err)
		}
		for _, object := range result.Objects {
			keys = append(keys, object.Key)
		}
		if !result.IsTruncated {
			break
		}
		marker = oss.Marker(result.NextMarker)
	}
	sort.Strings(keys)
	return keys, nil
}
