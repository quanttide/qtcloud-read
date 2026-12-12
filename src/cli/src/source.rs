//! 把一份地址或一份 Markdown 切成带位置的段落。
//!
//! 位置是读者能回去找的东西：站点页用标题路径加段落序号，本地文件另给行号。

use std::fs;

use crate::Error;

#[derive(Debug, Clone)]
pub struct Paragraph {
    pub at: String,
    pub text: String,
}

pub fn read(source: &str) -> Result<Vec<Paragraph>, Error> {
    if source.starts_with("http://") || source.starts_with("https://") {
        let body = ureq::get(source)
            .call()
            .map_err(|reason| Error::Fetch {
                target: source.to_string(),
                reason: reason.to_string(),
            })?
            .into_string()
            .map_err(|reason| Error::Fetch {
                target: source.to_string(),
                reason: reason.to_string(),
            })?;
        Ok(from_html(&body))
    } else {
        let markdown = fs::read_to_string(source).map_err(|reason| Error::File {
            path: source.to_string(),
            reason: reason.to_string(),
        })?;
        Ok(from_markdown(&markdown))
    }
}

fn squash(text: &str) -> String {
    text.replace(['\u{b6}', '\u{200b}'], "")
        .split_whitespace()
        .collect::<Vec<_>>()
        .join(" ")
}

fn decode(text: &str) -> String {
    text.replace("&nbsp;", " ")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", "\"")
        .replace("&#39;", "'")
        .replace("&amp;", "&")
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
    buffer: String,
    in_heading: bool,
}

impl Blocks {
    fn flush(&mut self) {
        if self.in_heading {
            return;
        }
        let text = squash(&decode(&self.buffer));
        self.buffer.clear();
        if text.chars().count() >= 12 {
            self.blocks.push(Block {
                headings: self.headings.clone(),
                text,
                line: 0,
            });
        }
    }

    fn open_heading(&mut self, level: usize) {
        self.flush();
        self.buffer.clear();
        while self.headings.len() >= level {
            self.headings.pop();
        }
        self.in_heading = true;
    }

    fn close_heading(&mut self) {
        let text = squash(&decode(&self.buffer));
        self.buffer.clear();
        self.in_heading = false;
        if !text.is_empty() {
            self.headings.push(text);
        }
    }
}

pub fn from_html(html: &str) -> Vec<Paragraph> {
    let body = match (html.find("<main"), html.rfind("</main>")) {
        (Some(start), Some(end)) if start < end => &html[start..end],
        _ => html,
    };

    const SKIP: [&str; 7] = ["script", "style", "svg", "nav", "header", "footer", "form"];
    const BLOCK: [&str; 8] = ["p", "li", "tr", "pre", "div", "section", "article", "br"];

    let mut blocks = Blocks::default();
    let mut skipping = 0usize;
    let mut rest = body;

    while let Some(open) = rest.find('<') {
        if skipping == 0 {
            blocks.buffer.push_str(&rest[..open]);
        }
        let after = &rest[open + 1..];
        let close = match after.find('>') {
            Some(index) => index,
            None => break,
        };
        let tag = &after[..close];
        rest = &after[close + 1..];

        let name: String = tag
            .trim_start_matches('/')
            .chars()
            .take_while(|c| c.is_ascii_alphanumeric())
            .collect::<String>()
            .to_ascii_lowercase();
        let closing = tag.starts_with('/');

        if SKIP.contains(&name.as_str()) {
            if closing {
                skipping = skipping.saturating_sub(1);
            } else if !tag.ends_with('/') {
                skipping += 1;
            }
            continue;
        }
        let heading_level = match name.as_bytes() {
            [b'h', digit] if digit.is_ascii_digit() => Some((digit - b'0') as usize),
            _ => None,
        };
        if let Some(level) = heading_level {
            if closing {
                blocks.close_heading();
            } else {
                blocks.open_heading(level);
            }
            continue;
        }
        if BLOCK.contains(&name.as_str()) {
            blocks.flush();
        }
    }
    blocks.flush();

    label(blocks.blocks, |path, count, _line| {
        format!("{path}/{count}")
    })
}

pub fn from_markdown(markdown: &str) -> Vec<Paragraph> {
    let mut blocks = Blocks::default();
    let mut buffer = String::new();
    let mut line = 0usize;
    let mut in_code = false;

    for (offset, raw) in markdown.lines().enumerate() {
        let number = offset + 1;
        let trimmed = raw.trim();
        if trimmed.starts_with("```") {
            push(&mut blocks.blocks, &blocks.headings, &mut buffer, line);
            in_code = !in_code;
            continue;
        }
        if in_code {
            continue;
        }
        let level = trimmed.chars().take_while(|c| *c == '#').count();
        if (1..=4).contains(&level) {
            if let Some(title) = trimmed[level..].strip_prefix(' ') {
                push(&mut blocks.blocks, &blocks.headings, &mut buffer, line);
                while blocks.headings.len() >= level {
                    blocks.headings.pop();
                }
                blocks.headings.push(squash(title));
                continue;
            }
        }
        if trimmed.is_empty() {
            push(&mut blocks.blocks, &blocks.headings, &mut buffer, line);
            continue;
        }
        if buffer.is_empty() {
            line = number;
        }
        buffer.push_str(trimmed);
        buffer.push(' ');
    }
    push(&mut blocks.blocks, &blocks.headings, &mut buffer, line);

    label(blocks.blocks, |path, count, line| {
        format!("{path}/{count}（第 {line} 行）")
    })
}

fn push(blocks: &mut Vec<Block>, headings: &[String], buffer: &mut String, line: usize) {
    let text = squash(buffer);
    buffer.clear();
    if text.is_empty() {
        return;
    }
    blocks.push(Block {
        headings: headings.to_vec(),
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
