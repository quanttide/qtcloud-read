//! 把一份文档切成带位置的段落。
//!
//! 来的是本地文件或网址。Markdown 按文章切段，HTML 按读者看到的屏幕顺序读（见 `view`）。
//! 位置是读者能回去找的东西：标题路径加段落序号；本地文件另给行号。

use std::fs;

use crate::Error;

#[derive(Debug, Clone)]
pub struct Paragraph {
    pub at: String,
    pub text: String,
}

/// 读到的是一篇文章还是屏幕上的一页，决定后面按哪套判据读。
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Kind {
    Text,
    Screen,
}

#[derive(Debug)]
pub struct Document {
    pub paragraphs: Vec<Paragraph>,
    pub kind: Kind,
    /// 浏览器标签上的标题，只有 HTML 有。
    pub title: Option<String>,
}

/// 取正文：本地文件或网址，Markdown 按文章切段，HTML 按读者看到的屏幕顺序排。
pub fn read(path: &str) -> Result<Document, Error> {
    if is_url(path) {
        let (text, is_html) = fetch(path)?;
        return Ok(document(&text, is_html));
    }
    let text = fs::read_to_string(path).map_err(|reason| Error::File {
        path: path.to_string(),
        reason: reason.to_string(),
    })?;
    Ok(document(&text, looks_html(path, "")))
}

fn document(text: &str, is_html: bool) -> Document {
    if is_html {
        Document {
            paragraphs: crate::view::view(text),
            kind: Kind::Screen,
            title: Some(crate::view::title(text)),
        }
    } else {
        Document {
            paragraphs: from_markdown(text),
            kind: Kind::Text,
            title: None,
        }
    }
}

pub fn is_url(path: &str) -> bool {
    path.starts_with("http://") || path.starts_with("https://")
}

fn fetch(url: &str) -> Result<(String, bool), Error> {
    let agent = ureq::AgentBuilder::new()
        .timeout(std::time::Duration::from_secs(20))
        .build();
    let response = agent.get(url).call().map_err(|error| match error {
        ureq::Error::Status(code, _) => Error::Fetch {
            url: url.to_string(),
            reason: format!("HTTP {code}"),
        },
        other => Error::Fetch {
            url: url.to_string(),
            reason: other.to_string(),
        },
    })?;
    let content_type = response.header("content-type").unwrap_or("").to_string();
    let text = response.into_string().map_err(|error| Error::Fetch {
        url: url.to_string(),
        reason: error.to_string(),
    })?;
    Ok((text, looks_html(url, &content_type)))
}

/// 是不是 HTML：先看 Content-Type，再看扩展名。
fn looks_html(path: &str, content_type: &str) -> bool {
    if content_type.to_ascii_lowercase().contains("text/html") {
        return true;
    }
    let lower = path.to_ascii_lowercase();
    lower.ends_with(".html") || lower.ends_with(".htm")
}

fn squash(text: &str) -> String {
    text.replace(['\u{b6}', '\u{200b}'], "")
        .split_whitespace()
        .collect::<Vec<_>>()
        .join(" ")
}

struct Block {
    headings: Vec<String>,
    text: String,
    line: usize,
}

#[derive(Default)]
struct Blocks {
    headings: Vec<String>,
    blocks: Vec<Block>,
}

pub fn from_markdown(markdown: &str) -> Vec<Paragraph> {
    from_text(markdown)
}

fn from_text(markdown: &str) -> Vec<Paragraph> {
    let mut blocks = Blocks::default();
    let mut buffer = String::new();
    let mut line = 0usize;
    let mut in_code = false;

    for (offset, raw) in markdown.lines().enumerate() {
        let number = offset + 1;
        let trimmed = raw.trim();
        if trimmed.starts_with("```") {
            push(&mut blocks, &mut buffer, line);
            if in_code {
                push_code(&mut blocks, &mut buffer);
            }
            in_code = !in_code;
            if in_code {
                line = number;
            }
            continue;
        }
        if in_code {
            buffer.push_str(raw);
            buffer.push('\n');
            continue;
        }
        let level = trimmed.chars().take_while(|c| *c == '#').count();
        if (1..=4).contains(&level) {
            if let Some(title) = trimmed[level..].strip_prefix(' ') {
                push(&mut blocks, &mut buffer, line);
                while blocks.headings.len() >= level {
                    blocks.headings.pop();
                }
                blocks.headings.push(squash(title));
                continue;
            }
        }
        if trimmed.is_empty() {
            push(&mut blocks, &mut buffer, line);
            continue;
        }
        if buffer.is_empty() {
            line = number;
        }
        buffer.push_str(trimmed);
        buffer.push(' ');
    }
    push(&mut blocks, &mut buffer, line);

    label(blocks.blocks, |path, count, line| {
        format!("{path}/{count}（第 {line} 行）")
    })
}

fn push_code(blocks: &mut Blocks, buffer: &mut String) {
    let text = buffer.trim_end().to_string();
    buffer.clear();
    if text.is_empty() {
        return;
    }
    blocks.blocks.push(Block {
        headings: blocks.headings.clone(),
        text,
        line: 0,
    });
}

fn push(blocks: &mut Blocks, buffer: &mut String, line: usize) {
    let text = squash(buffer);
    buffer.clear();
    if text.is_empty() {
        return;
    }
    blocks.blocks.push(Block {
        headings: blocks.headings.clone(),
        text,
        line,
    });
}

fn label(blocks: Vec<Block>, format_at: impl Fn(&str, usize, usize) -> String) -> Vec<Paragraph> {
    let mut seen: Vec<(String, usize)> = Vec::new();
    blocks
        .into_iter()
        .map(|block| {
            let path = if block.headings.is_empty() {
                "正文".to_string()
            } else {
                block.headings.join("/")
            };
            let count = match seen.iter_mut().find(|(p, _)| *p == path) {
                Some((_, n)) => {
                    *n += 1;
                    *n
                }
                None => {
                    seen.push((path.clone(), 1));
                    1
                }
            };
            Paragraph {
                at: format_at(&path, count, block.line),
                text: block.text,
            }
        })
        .collect()
}
