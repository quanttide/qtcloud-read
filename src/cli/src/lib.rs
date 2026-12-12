//! 读一份文档，说出读者会停下的地方。

pub mod reader;
pub mod source;

use thiserror::Error;

#[derive(Debug, Error)]
pub enum Error {
    #[error("取正文失败：{target}：{reason}")]
    Fetch { target: String, reason: String },

    #[error("读文件失败：{path}：{reason}")]
    File { path: String, reason: String },

    #[error("模型调用失败：{0}")]
    Model(String),

    #[error("模型没有按要求给 JSON：{0}")]
    Output(String),
}
