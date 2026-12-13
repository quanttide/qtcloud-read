//! 上报：令牌从共享凭据文件按身份云地址取，报文只带三节与来源。

use qtcloud_read_cli::report::{Frame, Stop, Stops, Term, Terms};
use qtcloud_read_cli::upload;
use serde_json::json;

#[test]
fn token_reads_only_the_matching_issuer() {
    let text = json!({
        "https://api.quanttide.com/qtcloud-auth": { "token": "qtpat_a" },
        "https://other.example": { "token": "qtpat_b" }
    })
    .to_string();

    assert_eq!(
        upload::token_from_text(&text, "https://api.quanttide.com/qtcloud-auth").as_deref(),
        Some("qtpat_a")
    );
    assert!(upload::token_from_text(&text, "https://missing.example").is_none());
    assert!(
        upload::token_from_text("不是 JSON", "https://api.quanttide.com/qtcloud-auth").is_none()
    );
}

#[test]
fn payload_carries_product_source_and_three_sections() {
    let frame = Frame {
        field: "接入指南".to_string(),
        tenor: "受话人是接入方".to_string(),
        mode: "书面".to_string(),
        structure: "结构成立".to_string(),
        act: "指导".to_string(),
        act_should: "指导".to_string(),
        verdict: "站得对".to_string(),
        evidence: vec![],
    };
    let stops = Stops {
        reader: "第一次接入的开发者".to_string(),
        stops: vec![Stop {
            at: "装/1（第 9 行）".to_string(),
            cause: "缺信息".to_string(),
            missing: "版本怎么选".to_string(),
            assumed: "会给默认值".to_string(),
        }],
    };
    let terms = Terms {
        genre: "接入指南".to_string(),
        reader: "接入方".to_string(),
        trade: "OAuth/OIDC".to_string(),
        terms: vec![Term {
            at: "第 3 行".to_string(),
            text: "业务云".to_string(),
            standard: "resource server".to_string(),
            ground: "RFC 6749".to_string(),
        }],
    };

    let body = upload::payload("quanttide-auth", "docs/index.md", &frame, &stops, &terms);

    assert_eq!(body["category"], "quanttide-auth");
    assert_eq!(body["source"], "docs/index.md");
    // 字段名跟判据里约定的 JSON 一致：中文键，别处照这个读
    assert_eq!(body["frame"]["判定"], "站得对");
    assert_eq!(body["frame"]["框架"], "结构成立");
    assert_eq!(body["stops"]["停下"][0]["因"], "缺信息");
    assert_eq!(body["stops"]["停下"][0]["缺什么"], "版本怎么选");
    assert_eq!(body["terms"]["称谓"][0]["既定的写法"], "resource server");
}

#[test]
fn category_defaults_to_default_when_not_given() {
    assert_eq!(upload::category(None), "default");
    assert_eq!(upload::category(Some("  ")), "default");
    assert_eq!(upload::category(Some("quanttide-auth")), "quanttide-auth");
}

#[test]
fn only_transient_failures_are_retryable() {
    use qtcloud_read_cli::Error;
    assert!(upload::is_retryable(&Error::Upload(
        "HTTP 502：冷启动".to_string()
    )));
    assert!(upload::is_retryable(&Error::Upload(
        "连接失败：timed out".to_string()
    )));
    assert!(!upload::is_retryable(&Error::Upload(
        "HTTP 401：令牌过期".to_string()
    )));
    assert!(!upload::is_retryable(&Error::Upload(
        "HTTP 400：invalid_category".to_string()
    )));
}
