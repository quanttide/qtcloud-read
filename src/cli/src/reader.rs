//! 让模型当一次读者，说出停下来的地方。

use quanttide_agent::config::Settings;
use quanttide_agent::llm::CompleteOptions;
use quanttide_agent::{Message, LLM};
use serde_json::Value;

use crate::source::Paragraph;
use crate::Error;

/// 默认模型：能关思考，一次读两三秒。
pub const DEFAULT_MODEL: &str = "deepseek-v4-flash";

/// GLM 5.3 flash 关不掉思考，只能调档位；低档一次十几秒。
pub const GLM_EFFORT: &str = "low";

const INSTRUCTION: &str = "你要当一次这份文档的读者。读者是谁，由你从文本自己判断，并在开头用一句话说明。\n\n\
读的时候只做一件事：记下你停下来的地方——读到那一句时，你缺了哪条信息，以致不能往下做，或者不能判断。\
停下来的地方可以是读者还没被告知的前提、该给却没给的东西、某一处换了个说法。\n\n\
只报停下来的地方，不评价好坏，不给改法，不排轻重。每条写三样：\n\
- 位置：段落编号，照原文给；\n\
- 缺什么：缺的那条信息，一句话；\n\
- 当时以为：你读到那里时以为的是什么，一句话。\n\n\
输出 JSON，不要别的：\n\
{\"读者\": \"一句话\", \"停下\": [{\"位置\": \"...\", \"缺什么\": \"...\", \"当时以为\": \"...\"}]}";

pub fn stops(paragraphs: &[Paragraph]) -> Result<Value, Error> {
    let body = paragraphs
        .iter()
        .map(|paragraph| format!("[{}] {}", paragraph.at, paragraph.text))
        .collect::<Vec<_>>()
        .join("\n\n");

    let settings = Settings::from_env();
    let (model, base_url, api_key, options) = match std::env::var("GLM_MODEL") {
        Ok(glm) => (
            glm,
            settings.glm_base_url,
            settings.glm_api_key,
            CompleteOptions {
                max_tokens: Some(4000),
                reasoning_effort: Some(GLM_EFFORT.to_string()),
                ..Default::default()
            },
        ),
        Err(_) => (
            std::env::var("LLM_MODEL").unwrap_or_else(|_| DEFAULT_MODEL.to_string()),
            settings.llm_base_url,
            settings.llm_api_key,
            CompleteOptions {
                max_tokens: Some(4000),
                thinking: Some(false),
                ..Default::default()
            },
        ),
    };

    let llm = LLM::new(&model, &base_url, &api_key);
    let response = llm
        .complete(
            &[
                Message::new("system", INSTRUCTION),
                Message::new("user", &body),
            ],
            options,
        )
        .map_err(|error| Error::Model(error.to_string()))?;

    quanttide_agent::parse_structured_output(&response.content).map_err(|reason| {
        Error::Output(format!(
            "{reason}（finish_reason={}，正文前 200 字：{}）",
            response.finish_reason,
            response.content.chars().take(200).collect::<String>()
        ))
    })
}
