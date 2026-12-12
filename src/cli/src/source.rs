//! 把一份 Markdown 切成带位置的段落。
//!
//! 位置是读者能回去找的东西：标题路径加段落序号，另给行号。

use std::fs;

use crate::Error;

#[derive(Debug, Clone)]
pub struct Paragraph {
    pub at: String,
    pub text: String,
}

pub fn read(path: &str) -> Result<Vec<Paragraph>, Error> {
    let markdown = fs::read_to_string(path).map_err(|reason| Error::File {
        path: path.to_string(),
        reason: reason.to_string(),
    })?;
    Ok(from_markdown(&markdown))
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
