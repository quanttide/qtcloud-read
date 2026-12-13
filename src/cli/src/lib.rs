//! 读一份文档：整篇的站位、读者停下的地方、不合语境的称谓。

pub mod html;
pub mod reader;
pub mod report;
pub mod source;
pub mod upload;
pub mod view;

use thiserror::Error;

#[derive(Debug, Error)]
pub enum Error {
    #[error("没有取到正文：{0}")]
    Empty(String),

    #[error("取到的正文太少（{paragraphs} 段、{chars} 字），不判：可能正文在脚本里，也可能这份文档本来就短")]
    Thin { paragraphs: usize, chars: usize },

    #[error("读者打开只看到空白：浏览器标签写着「{title}」，页面里没有正文——正文得等脚本跑完才出现，这份 HTML 本身没什么可读的，不判")]
    Shell { title: String },

    #[error("取网址失败：{url}：{reason}")]
    Fetch { url: String, reason: String },

    #[error("读文件失败：{path}：{reason}")]
    File { path: String, reason: String },

    #[error("模型调用失败：{0}")]
    Model(String),

    #[error("上报失败：{0}")]
    Upload(String),

    #[error("模型没有按要求给 JSON：{0}")]
    Output(String),
}
