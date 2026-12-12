// Package criteria 把 CLI 的三层判据放在服务端。
//
// 判据改一句就要生效，不重装 CLI。正文以 store 里的对象为准；下面的常量只在首次启动、
// 对象还不存在时写进去当初始值。
package criteria

// 三层判据的层名。
const (
	LayerFrame = "frame"
	LayerStops = "stops"
	LayerTerms = "terms"
)

// Layers 返回三层判据的层名，顺序固定。
func Layers() []string { return []string{LayerFrame, LayerStops, LayerTerms} }

// Known 判断层名是否合法。
func Known(layer string) bool {
	for _, name := range Layers() {
		if name == layer {
			return true
		}
	}
	return false
}

// Key 是判据的对象键。
func Key(layer string) string { return "criteria/" + layer + ".md" }

// Default 是某一层的初始判据，取自 CLI 现用的那三段指令。
func Default(layer string) string { return defaults[layer] }
