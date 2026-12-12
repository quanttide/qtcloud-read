package api

import (
	"encoding/json"
	"net/http"
)

// ErrorResponse 是本服务对外的失败形状：一层 error 包 code 与 message。
type ErrorResponse struct {
	Error ErrorDetail `json:"error"`
}

// ErrorDetail 是一条失败的具体内容。
type ErrorDetail struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

// WriteError 按固定形状写出失败响应。
func WriteError(w http.ResponseWriter, code string, message string, status int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(ErrorResponse{Error: ErrorDetail{Code: code, Message: message}})
}

// WriteJSON 写出一条成功响应。
func WriteJSON(w http.ResponseWriter, body any, status int) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}
