//! 把一次读取的结果报给数据面。
//!
//! 令牌不在这个仓里管：身份云的命令行把它写在共享凭据文件里，这里只按身份云地址取。
//! 取不到令牌就不上报，也不拦着读——读文档本身不需要登录。

use std::collections::BTreeMap;
use std::path::PathBuf;

use serde::Deserialize;
use serde_json::{json, Value};

use crate::report::{Frame, Stops, Terms};
use crate::Error;

/// 凭据文件里的一条记录（只取令牌，别的字段这里用不上）。
#[derive(Debug, Deserialize)]
struct Entry {
    token: String,
}

/// 数据面地址：`QTCLOUD_READ_PROVIDER_URL` 优先。
pub fn provider_url() -> String {
    env_or(
        "QTCLOUD_READ_PROVIDER_URL",
        "https://api.quanttide.com/qtcloud-read",
    )
}

/// 令牌所属的身份云地址：`QTCLOUD_READ_AUTH_URL` 优先，须与登录时用的地址一致。
pub fn auth_url() -> String {
    env_or(
        "QTCLOUD_READ_AUTH_URL",
        "https://api.quanttide.com/qtcloud-auth",
    )
}

fn env_or(key: &str, fallback: &str) -> String {
    match std::env::var(key) {
        Ok(value) if !value.is_empty() => value,
        _ => fallback.to_string(),
    }
}

/// 凭据文件路径，与身份云命令行共用：`QTCLOUD_CREDENTIALS` 优先，默认 `~/.config/quanttide/credentials.json`。
pub fn credentials_path() -> PathBuf {
    match std::env::var("QTCLOUD_CREDENTIALS") {
        Ok(custom) if !custom.is_empty() => PathBuf::from(custom),
        _ => {
            let home = std::env::var("HOME").unwrap_or_else(|_| ".".to_string());
            PathBuf::from(home).join(".config/quanttide/credentials.json")
        }
    }
}

/// 从凭据文件里取身份云地址那一节。
pub fn token_from_text(text: &str, issuer: &str) -> Option<String> {
    let entries: BTreeMap<String, Entry> = serde_json::from_str(text).ok()?;
    entries.get(issuer).map(|entry| entry.token.clone())
}

/// 读凭据文件取令牌；没有文件、没有这一节都返回 None。
pub fn token(issuer: &str) -> Option<String> {
    let text = std::fs::read_to_string(credentials_path()).ok()?;
    token_from_text(&text, issuer)
}

/// 没给分类时的归处：不属于任何分类的文档归 `default`。
pub const DEFAULT_CATEGORY: &str = "default";

/// 定分类：给了用给的，没给归 `default`。
pub fn category(given: Option<&str>) -> String {
    match given {
        Some(name) if !name.trim().is_empty() => name.trim().to_string(),
        _ => DEFAULT_CATEGORY.to_string(),
    }
}

/// 取这份文档的语用环境：它在谁的流程里、这一步拿它做什么。
///
/// 读不到就返回 None：语境是帮忙的，不是入场券，缺了照读，只是按屏幕上看到的猜。
pub fn context(base: &str, category: &str) -> Option<String> {
    let url = format!("{}/contexts", base.trim_end_matches('/'));
    let response = ureq::AgentBuilder::new()
        .timeout(std::time::Duration::from_secs(10))
        .build()
        .get(&url)
        .call()
        .ok()?;
    #[derive(Deserialize)]
    struct Body {
        contexts: BTreeMap<String, String>,
    }
    let body: Body = response.into_json().ok()?;
    let text = body.contexts.get(category)?.trim().to_string();
    if text.is_empty() {
        None
    } else {
        Some(text)
    }
}

/// 上报的报文：分类、来源路径、三节输出。
pub fn payload(category: &str, source: &str, frame: &Frame, stops: &Stops, terms: &Terms) -> Value {
    json!({
        "category": category,
        "source": source,
        "frame": frame,
        "stops": stops,
        "terms": terms,
    })
}

/// 可重试的次数与间隔：数据面与身份云都会冷启动，头一两次 502 是常态。
const ATTEMPTS: u32 = 3;
const RETRY_DELAY: std::time::Duration = std::time::Duration::from_secs(2);

/// 发出去，返回记录 id。
///
/// 502/503/504 与连不上才重试；401/400 这类是请求本身不对，重发没有意义。
/// 重发是安全的：记录 id 由分类与来源算出，同一份文档落同一个对象。
pub fn send(base: &str, token: &str, body: &Value) -> Result<String, Error> {
    let mut last = None;
    for attempt in 1..=ATTEMPTS {
        match send_once(base, token, body) {
            Ok(id) => return Ok(id),
            Err(error) => {
                let retryable = is_retryable(&error);
                last = Some(error);
                if !retryable || attempt == ATTEMPTS {
                    break;
                }
                std::thread::sleep(RETRY_DELAY);
            }
        }
    }
    Err(last.unwrap_or_else(|| Error::Upload("没有发出去".to_string())))
}

/// 只有瞬时故障重试。
pub fn is_retryable(error: &Error) -> bool {
    matches!(error, Error::Upload(detail) if detail.starts_with("HTTP 502")
        || detail.starts_with("HTTP 503")
        || detail.starts_with("HTTP 504")
        || detail.starts_with("连接"))
}

fn send_once(base: &str, token: &str, body: &Value) -> Result<String, Error> {
    let url = format!("{}/records", base.trim_end_matches('/'));
    let response = ureq::AgentBuilder::new()
        .timeout(std::time::Duration::from_secs(20))
        .build()
        .post(&url)
        .set("Authorization", &format!("Bearer {token}"))
        .send_json(body.clone());

    let response = response.map_err(|error| match error {
        ureq::Error::Status(code, response) => {
            let detail = response.into_string().unwrap_or_default();
            Error::Upload(format!("HTTP {code}：{detail}"))
        }
        other => Error::Upload(format!("连接失败：{other}")),
    })?;

    #[derive(Deserialize)]
    struct Created {
        id: String,
    }
    let created: Created = response
        .into_json()
        .map_err(|error| Error::Upload(error.to_string()))?;
    Ok(created.id)
}
