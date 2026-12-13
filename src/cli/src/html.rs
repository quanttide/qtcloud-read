//! 把 HTML 转成 Markdown：只留读者看得见的文字与标题层级。
//!
//! 转换后走的是同一条切段路（`source::from_markdown`），HTML 与 Markdown 不在两套流程里。
//! 脚本、样式、注释不算正文，先丢掉。

use regex::Regex;

/// 转成 Markdown：标题带井号、列表项带短横、块级元素之间空一行。
pub fn to_markdown(html: &str) -> String {
    let text = strip_noise(html);
    let text = headings(&text);
    let text = list_items(&text);
    let text = blocks(&text);
    let text = strip_tags(&text);
    let text = decode(&text);
    tidy(&text)
}

fn strip_noise(html: &str) -> String {
    let mut text = html.to_string();
    for pattern in [
        r"(?is)<!--.*?-->",
        r"(?is)<script\b.*?</script>",
        r"(?is)<style\b.*?</style>",
        r"(?is)<noscript\b.*?</noscript>",
        r"(?is)<svg\b.*?</svg>",
    ] {
        text = Regex::new(pattern)
            .unwrap()
            .replace_all(&text, "")
            .into_owned();
    }
    text
}

fn headings(html: &str) -> String {
    let mut text = html.to_string();
    for level in 1..=6 {
        let pattern = format!(r"(?is)<h{level}\b[^>]*>(.*?)</h{level}>");
        let marks = "#".repeat(level);
        text = Regex::new(&pattern)
            .unwrap()
            .replace_all(&text, format!("\n\n{marks} $1\n\n").as_str())
            .into_owned();
    }
    text
}

fn list_items(html: &str) -> String {
    Regex::new(r"(?is)<li\b[^>]*>")
        .unwrap()
        .replace_all(html, "\n- ")
        .into_owned()
}

fn blocks(html: &str) -> String {
    const BLOCK: &str = "p|div|section|article|header|footer|main|aside|nav|ul|ol|table|thead|tbody|tr|td|th|blockquote|pre|figure|figcaption|dl|dt|dd|form|fieldset|hr|br";
    Regex::new(&format!(r"(?is)</?(?:{BLOCK})\b[^>]*>"))
        .unwrap()
        .replace_all(html, "\n\n")
        .into_owned()
}

fn strip_tags(html: &str) -> String {
    Regex::new(r"(?is)<[^>]+>")
        .unwrap()
        .replace_all(html, "")
        .into_owned()
}

fn decode(text: &str) -> String {
    let mut out = text.to_string();
    for (entity, ch) in [
        ("&nbsp;", " "),
        ("&amp;", "&"),
        ("&lt;", "<"),
        ("&gt;", ">"),
        ("&quot;", "\""),
        ("&#39;", "'"),
        ("&apos;", "'"),
        ("&mdash;", "—"),
        ("&ndash;", "–"),
        ("&hellip;", "…"),
        ("&middot;", "·"),
    ] {
        out = out.replace(entity, ch);
    }
    let numeric = Regex::new(r"&#(\d+);").unwrap();
    out = numeric
        .replace_all(&out, |caps: &regex::Captures| {
            caps[1]
                .parse::<u32>()
                .ok()
                .and_then(char::from_u32)
                .map(String::from)
                .unwrap_or_default()
        })
        .into_owned();
    out
}

/// 每行去首尾空白、连续空行收成一个。
fn tidy(text: &str) -> String {
    let mut out = String::new();
    let mut blank = 0usize;
    for line in text.lines() {
        let trimmed = line.trim_end();
        if trimmed.trim().is_empty() {
            blank += 1;
            continue;
        }
        if blank > 0 && !out.is_empty() {
            out.push('\n');
        }
        blank = 0;
        out.push_str(trimmed);
        out.push('\n');
    }
    out
}
