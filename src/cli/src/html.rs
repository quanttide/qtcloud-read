//! HTML 里的实体解码。
//!
//! 只做这一件事：页面上显示的文字跟源码里的字符不是一回事，`&amp;` 在读者眼里就是一个 `&`。
//! 结构由 `view` 按读者看到的顺序去读，不在这里。

use regex::Regex;

/// 把实体还原成读者看到的字符。
pub fn decode(text: &str) -> String {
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
    Regex::new(r"&#(\d+);")
        .unwrap()
        .replace_all(&out, |caps: &regex::Captures| {
            caps[1]
                .parse::<u32>()
                .ok()
                .and_then(char::from_u32)
                .map(String::from)
                .unwrap_or_default()
        })
        .into_owned()
}
