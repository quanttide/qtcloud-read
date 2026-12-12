//! 三次读同一份文档：先通读定篇，再当读者走一遍，最后当本行当的从业者对一遍称谓。
//!
//! 每段指令都先交代输出给谁做什么，再定判据与每条的形状，最后一句才是输出格式。

use quanttide_agent::config::Settings;
use quanttide_agent::llm::CompleteOptions;
use quanttide_agent::{Message, LLM};
use serde::de::DeserializeOwned;

use crate::report::{Frame, Stops, Terms};
use crate::source::Paragraph;
use crate::Error;

/// 默认模型：能关思考，一次读两三秒。
pub const DEFAULT_MODEL: &str = "deepseek-v4-flash";

/// GLM 5.3 flash 关不掉思考，只能调档位；低档一次十几秒。
pub const GLM_EFFORT: &str = "low";

const FRAME: &str = "这份输出给一位正在定稿的作者看，他要据此判断整篇有没有站错位：位置站对了，句子层面的毛病才值得修。所以只下判断，不给改法。\n\n你是这份文档的第一读者，通读一遍，回答两件事。\n\n一、语域。三样各一句：field 是这一篇在说什么、哪一行的事；tenor 的受话人是谁——文字实际在对谁说话，要具体到他的身份和手上在做的活；mode 是什么体裁、书面还是口头。tenor 看三处：人称、主语、举例的人。三处指向同一个人，位置就立住了；互相打岔，就是站错了边。受话人跟这个体裁该有的不一致时，在 tenor 里直接写清「实际是 X，应是 Y」。\n\n二、言语行为。这一篇在做哪种事：指导（照着做，做完算通过）、汇报（讲我们怎么做的）、断言（陈述事实与规则）、承诺。给出是哪一种，以及这个体裁该是哪一种。\n\n再给一句判定：整篇站得对不对；站错时说清错在 tenor 还是错在言语行为。\n\n证据只取两三处，摘原句里的短句，带段落编号。\n\n输出 JSON：\n{\"field\": \"...\", \"tenor\": \"...\", \"mode\": \"...\", \"言语行为\": \"...\", \"应是\": \"...\", \"判定\": \"...\", \"证据\": [{\"位置\": \"...\", \"原文\": \"...\"}]}";

const STOPS: &str = "这份输出给一位正在改文档的作者看，他要据此决定先补哪一处。所以只描述缺了什么，好坏与改法由他判断。\n\n你是这份文档的读者。读者是谁，由你从文本判断，第一行用一句话说明：他手上在做什么活、已经有什么。\n\n读的时候，凡是读到某句不能往下做、或不能判断，就记下来，每条写三样：\n- 位置：段落编号，照原文给；\n- 缺什么：缺的那条信息，一句话；\n- 当时以为：读到这里时你以为的是什么，一句话。\n\n输出 JSON：\n{\"读者\": \"一句话\", \"停下\": [{\"位置\": \"...\", \"缺什么\": \"...\", \"当时以为\": \"...\"}]}";

const TERMS: &str = "这份输出给一位正在定稿的作者看，他要据此把称谓换成本行当的叫法；换不换由他定。所以只指出哪些称谓不是本语境的既定叫法，不给改写建议。\n\n先定语域，各一句：体裁是什么（接入指南、规范、需求、说明……）、写给谁读、说的是哪个行当（协议与生态，如 OAuth/OIDC、JWT、Go）。\n\n再逐处看称谓。体裁和读者一确定，用哪些称谓就不再随作者：同一个动作、同一样东西在本行当已有名字，另起名字就是没按语境说话。\
这类称谓不会让读者当场停下——读者顺着猜，猜错也不停——所以要单独指出。\n\n判据：这个称谓是不是本语境的既定叫法。本组织自有的产品名与部件名（同一份文档里前后一致用的那个）算既定叫法；是则不列。每条写四样：\n- 位置：段落编号，照原文给；\n- 原文：文档里用的称谓，照原文；\n- 既定的写法：本行当对同一样东西的既有叫法；\n- 依据：哪个行当的哪条约定给了这个名字，一句话。\n\n输出 JSON：\n{\"体裁\": \"...\", \"读者\": \"...\", \"行当\": \"...\", \"称谓\": [{\"位置\": \"...\", \"原文\": \"...\", \"既定的写法\": \"...\", \"依据\": \"...\"}]}";

/// 整篇一个判断：语域与言语行为站得对不对。
pub fn frame(paragraphs: &[Paragraph]) -> Result<Frame, Error> {
    complete(FRAME, &body(paragraphs))
}

/// 读者读到哪里停下，缺什么。
pub fn stops(paragraphs: &[Paragraph]) -> Result<Stops, Error> {
    complete(STOPS, &body(paragraphs))
}

/// 哪些称谓不是本语境的既定叫法。
pub fn terms(paragraphs: &[Paragraph]) -> Result<Terms, Error> {
    complete(TERMS, &body(paragraphs))
}

fn body(paragraphs: &[Paragraph]) -> String {
    paragraphs
        .iter()
        .map(|paragraph| format!("[{}] {}", paragraph.at, paragraph.text))
        .collect::<Vec<_>>()
        .join("\n\n")
}

fn complete<T: DeserializeOwned>(instruction: &str, body: &str) -> Result<T, Error> {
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
                Message::new("system", instruction),
                Message::new("user", body),
            ],
            options,
        )
        .map_err(|error| Error::Model(error.to_string()))?;

    let value = quanttide_agent::parse_structured_output(&response.content).map_err(|reason| {
        Error::Output(format!(
            "{reason}（finish_reason={}，正文前 200 字：{}）",
            response.finish_reason,
            response.content.chars().take(200).collect::<String>()
        ))
    })?;

    serde_json::from_value(value).map_err(|error| Error::Output(error.to_string()))
}
