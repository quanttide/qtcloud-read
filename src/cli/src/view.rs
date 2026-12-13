//! 读者视角：把 HTML 变成读者在屏幕上看到的东西。
//!
//! 不是解析文档结构，而是还原一次看屏幕的顺序：浏览器标签写着什么，先是页头导航，
//! 再是正文，可点的东西上写着什么字，图片有没有替代文字，页脚压着什么。
//! 读者读网页读的是这些，不是标签树。

use crate::html::decode;
use crate::source::Paragraph;

/// 一屏的区域名，按读者先看谁排。
fn region_of(tag: &str) -> Option<&'static str> {
    match tag {
        "header" => Some("页头"),
        "nav" => Some("导航"),
        "main" | "article" => Some("主内容"),
        "aside" => Some("侧栏"),
        "footer" => Some("页脚"),
        "form" => Some("表单"),
        _ => None,
    }
}

/// 把 HTML 读成屏幕上的一行行。
pub fn view(html: &str) -> Vec<Paragraph> {
    let mut lines: Vec<(&'static str, String)> = Vec::new();
    let head = head_summary(html);
    if !head.is_empty() {
        lines.push(("浏览器标签", head));
    }

    let tag = regex::Regex::new(r"(?is)<\s*(/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*)>").unwrap();
    let comments = regex::Regex::new(r"(?is)<!--.*?-->|(?is)<![^>]*>").unwrap();
    let mut cleaned = comments.replace_all(html, "").into_owned();
    for name in ["script", "style", "noscript", "svg", "template", "head"] {
        let pattern = format!(r"(?is)<{name}\b[^>]*>.*?</{name}>");
        cleaned = regex::Regex::new(&pattern)
            .unwrap()
            .replace_all(&cleaned, "")
            .into_owned();
    }

    let mut region: &'static str = "主内容";
    let mut cursor = 0usize;
    for caps in tag.captures_iter(&cleaned) {
        let whole = caps.get(0).unwrap();
        if whole.start() > cursor {
            push_text(&mut lines, region, &cleaned[cursor..whole.start()]);
        }
        cursor = whole.end();

        let closing = &caps[1] == "/";
        let name = caps[2].to_ascii_lowercase();
        let attrs = caps.get(3).map(|m| m.as_str()).unwrap_or("");

        if let Some(inner) = region_of(&name) {
            if closing {
                region = "主内容";
            } else {
                region = inner;
            }
            continue;
        }
        if closing {
            continue;
        }
        match name.as_str() {
            "title" | "meta" | "link" | "html" | "body" | "head" => {}
            "h1" | "h2" | "h3" | "h4" | "h5" | "h6" => {
                let level = name[1..].to_string();
                if let Some((text, end)) = element_text(&tag, &cleaned, whole.end(), &name) {
                    cursor = end;
                    lines.push((region, format!("标题{level}：{text}")));
                }
            }
            "a" => {
                let (text, end) = element_text(&tag, &cleaned, whole.end(), &name)
                    .unwrap_or_else(|| (String::new(), whole.end()));
                cursor = end;
                let href = attr(attrs, "href").unwrap_or_default();
                let where_to = destination(&href);
                lines.push((region, format!("链接：{text}（{where_to}）")));
            }
            "button" => {
                let (text, end) = element_text(&tag, &cleaned, whole.end(), &name)
                    .unwrap_or_else(|| (String::new(), whole.end()));
                cursor = end;
                let text = if text.is_empty() {
                    attr(attrs, "aria-label").unwrap_or_default()
                } else {
                    text
                };
                lines.push((region, format!("按钮：{text}")));
            }
            "img" => {
                let alt = attr(attrs, "alt").unwrap_or_default();
                let alt = alt.trim();
                let line = if alt.is_empty() {
                    "图片：没有替代文字".to_string()
                } else {
                    format!("图片：{alt}")
                };
                lines.push((region, line));
            }
            "input" | "select" | "textarea" => {
                let hint = attr(attrs, "aria-label")
                    .or_else(|| attr(attrs, "placeholder"))
                    .or_else(|| attr(attrs, "name"))
                    .or_else(|| attr(attrs, "type"))
                    .unwrap_or_default();
                let hint = hint.trim();
                let kind = if name == "input" {
                    "输入框"
                } else {
                    "选择"
                };
                lines.push((
                    region,
                    if hint.is_empty() {
                        format!("{kind}：没有标签")
                    } else {
                        format!("{kind}：{hint}")
                    },
                ));
            }
            _ => {}
        }
    }

    // 一行一行给位置：区域名加该区域里的序号，读者能在屏幕上找到它。
    let mut seen: Vec<(&'static str, usize)> = Vec::new();
    lines
        .into_iter()
        .map(|(region, text)| {
            let count = match seen.iter_mut().find(|(r, _)| *r == region) {
                Some((_, n)) => {
                    *n += 1;
                    *n
                }
                None => {
                    seen.push((region, 1));
                    1
                }
            };
            Paragraph {
                at: format!("{region}/{count}"),
                text,
            }
        })
        .collect()
}

fn push_text(lines: &mut Vec<(&'static str, String)>, region: &'static str, raw: &str) {
    let text = squash(&decode(raw));
    if text.is_empty() {
        return;
    }
    let text = shorten(&text);
    lines.push((region, format!("文字：{text}")));
}

/// 浏览器标签上那一行字。
pub fn title(html: &str) -> String {
    regex::Regex::new(r"(?is)<title\b[^>]*>(.*?)</title>")
        .unwrap()
        .captures(html)
        .map(|caps| squash(&decode(&caps[1])))
        .unwrap_or_default()
}

/// 浏览器标签上的东西：网页标题、语言、描述。
fn head_summary(html: &str) -> String {
    let mut parts = Vec::new();
    if let Some(lang) = regex::Regex::new(r#"(?is)<html\b[^>]*\blang\s*=\s*"([^"]*)""#)
        .unwrap()
        .captures(html)
    {
        parts.push(format!("语言 {}；", lang[1].trim()));
    }
    if let Some(title) = regex::Regex::new(r"(?is)<title\b[^>]*>(.*?)</title>")
        .unwrap()
        .captures(html)
    {
        let text = squash(&decode(&title[1]));
        if !text.is_empty() {
            parts.push(format!("标题「{text}」；"));
        }
    }
    if let Some(desc) = regex::Regex::new(
        r#"(?is)<meta\b[^>]*\bname\s*=\s*"description"[^>]*\bcontent\s*=\s*"([^"]*)""#,
    )
    .unwrap()
    .captures(html)
    {
        let text = squash(&decode(&desc[1]));
        if !text.is_empty() {
            parts.push(format!("描述「{text}」"));
        }
    }
    parts.join("")
}

/// 元素里的文字：从开标签之后取到对应的闭标签。
/// 元素里的文字，以及这个元素结束的位置：读完里面就不再把同一行数成两处。
fn element_text(
    tag: &regex::Regex,
    html: &str,
    from: usize,
    name: &str,
) -> Option<(String, usize)> {
    let rest = &html[from..];
    let close = format!("</{name}");
    let end = rest.to_ascii_lowercase().find(&close)?;
    let tail = &rest[end..];
    let after = from + end + tail.find('>')? + 1;
    let inner = &rest[..end];
    let text = squash(&decode(&tag.replace_all(inner, " ")));
    if text.is_empty() {
        None
    } else {
        Some((shorten(&text), after))
    }
}

fn destination(href: &str) -> String {
    let href = href.trim();
    if href.is_empty() {
        "没有去处".to_string()
    } else if href.starts_with('#') {
        format!("页内锚点 {href}")
    } else if href.starts_with("http") {
        "外链".to_string()
    } else {
        format!("站内 {href}")
    }
}

fn attr(attrs: &str, name: &str) -> Option<String> {
    let pattern = format!(r#"(?is)\b{name}\s*=\s*"([^"]*)""#);
    regex::Regex::new(&pattern)
        .unwrap()
        .captures(attrs)
        .map(|caps| caps[1].to_string())
}

fn squash(text: &str) -> String {
    text.split_whitespace().collect::<Vec<_>>().join(" ")
}

fn shorten(text: &str) -> String {
    let limit = 120;
    if text.chars().count() <= limit {
        return text.to_string();
    }
    let mut out: String = text.chars().take(limit).collect();
    out.push('…');
    out
}
