//! 读一份文档：整篇的站位、读者停下的地方、不合语境的称谓。

pub mod reader;
pub mod report;
pub mod source;
pub mod upload;

use thiserror::Error;

#[derive(Debug, Error)]
pub enum Error {
    #[error("没有取到正文：{0}")]
    Empty(String),

    #[error("读文件失败：{path}：{reason}")]
    File { path: String, reason: String },

    #[error("模型调用失败：{0}")]
    Model(String),

    #[error("上报失败：{0}")]
    Upload(String),

    #[error("模型没有按要求给 JSON：{0}")]
    Output(String),
}
