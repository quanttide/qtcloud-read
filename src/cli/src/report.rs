//! 三节输出：篇、停下来的地方、称谓。
//!
//! 篇是整篇一个判断，后两节是支撑它的证据。

use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize, Serialize)]
pub struct Frame {
    #[serde(default)]
    pub field: String,
    #[serde(default)]
    pub tenor: String,
    #[serde(default)]
    pub mode: String,
    /// 骨架判断：是从内容里长出来的，还是套上去的壳（伪穷举、硬凑并列）。
    #[serde(rename = "框架", default)]
    pub structure: String,
    #[serde(rename = "言语行为", default)]
    pub act: String,
    #[serde(rename = "应是", default)]
    pub act_should: String,
    #[serde(rename = "判定", default)]
    pub verdict: String,
    #[serde(rename = "证据", default)]
    pub evidence: Vec<Evidence>,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct Evidence {
    #[serde(rename = "位置", default)]
    pub at: String,
    #[serde(rename = "原文", default)]
    pub text: String,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct Stops {
    #[serde(rename = "读者", default)]
    pub reader: String,
    #[serde(rename = "停下", default)]
    pub stops: Vec<Stop>,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct Stop {
    #[serde(rename = "位置", default)]
    pub at: String,
    /// 停下来的因：缺信息，还是版面费劲。空着按缺信息读，不打印。
    #[serde(rename = "因", default)]
    pub cause: String,
    #[serde(rename = "缺什么", default)]
    pub missing: String,
    #[serde(rename = "当时以为", default)]
    pub assumed: String,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct Terms {
    #[serde(rename = "体裁", default)]
    pub genre: String,
    #[serde(rename = "读者", default)]
    pub reader: String,
    #[serde(rename = "行当", default)]
    pub trade: String,
    #[serde(rename = "称谓", default)]
    pub terms: Vec<Term>,
}

#[derive(Debug, Deserialize, Serialize)]
pub struct Term {
    #[serde(rename = "位置", default)]
    pub at: String,
    #[serde(rename = "原文", default)]
    pub text: String,
    #[serde(rename = "既定的写法", default)]
    pub standard: String,
    #[serde(rename = "依据", default)]
    pub ground: String,
}

/// 篇：整篇一个判断。
pub fn frame(frame: &Frame) -> String {
    let mut out = String::from("篇\n");
    out.push_str(&format!("field：{}\n", clean(&frame.field)));
    out.push_str(&format!("tenor：{}\n", clean(&frame.tenor)));
    out.push_str(&format!("mode：{}\n", clean(&frame.mode)));
    out.push_str(&format!(
        "言语行为：{}（应是{}）\n",
        clean(&frame.act),
        clean(&frame.act_should)
    ));
    out.push_str(&format!("框架：{}\n", clean(&frame.structure)));
    out.push_str(&format!("判定：{}\n", clean(&frame.verdict)));
    for (index, evidence) in frame.evidence.iter().enumerate() {
        out.push('\n');
        out.push_str(&format!("{}  {}\n", index + 1, clean(&evidence.at)));
        out.push_str(&format!("   原文：{}\n", clean(&evidence.text)));
    }
    out
}

/// 停下来的地方。
pub fn stops(stops: &Stops) -> String {
    let mut out = String::from("停下来的地方\n");
    out.push_str(&format!("读者：{}\n", clean(&stops.reader)));
    for (index, stop) in stops.stops.iter().enumerate() {
        out.push('\n');
        out.push_str(&format!("{}  {}\n", index + 1, clean(&stop.at)));
        let cause = clean(&stop.cause);
        if !cause.is_empty() {
            out.push_str(&format!("   因：{}\n", cause));
        }
        out.push_str(&format!("   缺：{}\n", clean(&stop.missing)));
        out.push_str(&format!("   当时以为：{}\n", clean(&stop.assumed)));
    }
    out
}

/// 称谓。
pub fn terms(terms: &Terms) -> String {
    let mut out = String::from("称谓\n");
    out.push_str(&format!(
        "语域：{} · 写给{} · {}\n",
        clean(&terms.genre),
        clean(&terms.reader),
        clean(&terms.trade)
    ));
    for (index, term) in terms.terms.iter().enumerate() {
        out.push('\n');
        out.push_str(&format!("{}  {}\n", index + 1, clean(&term.at)));
        out.push_str(&format!("   原文：{}\n", clean(&term.text)));
        out.push_str(&format!("   既定的写法：{}\n", clean(&term.standard)));
        out.push_str(&format!("   依据：{}\n", clean(&term.ground)));
    }
    out
}

/// 模型有时把段落编号原样带回方括号。
fn clean(text: &str) -> String {
    text.trim()
        .trim_start_matches(['[', '【'])
        .trim_end_matches([']', '】'])
        .trim()
        .to_string()
}
