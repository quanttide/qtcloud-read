//! 三节输出：篇在前，清单在后；段落编号带回的方括号不打印。

use qtcloud_read_cli::report::{self, Frame, Stops, Terms};

#[test]
fn frame_puts_field_tenor_mode_and_act_verdict_first() {
    let frame: Frame = serde_json::from_str(
        r#"{"field":"Go 服务接入","tenor":"受话人是同事（实际是同事，应是接入方）","mode":"接入指南",
            "言语行为":"汇报","应是":"指导","判定":"tenor 站错边",
            "证据":[{"位置":"[量潮/1（第 3 行）]","原文":"它不签发用户令牌"}]}"#,
    )
    .unwrap();

    let out = report::frame(&frame);

    assert!(out.starts_with("篇\n"));
    assert!(out.contains("field：Go 服务接入\n"));
    assert!(out.contains("言语行为：汇报（应是指导）\n"));
    assert!(out.contains("判定：tenor 站错边\n"));
    assert!(out.contains("1  量潮/1（第 3 行）\n"));
    assert!(!out.contains('['));
}

#[test]
fn stops_keeps_three_fields() {
    let stops: Stops = serde_json::from_str(
        r#"{"读者":"第一次接入的 Go 开发者","停下":[{"位置":"装/1（第 55 行）","缺什么":"版本怎么选","当时以为":"下一步会给默认版本"}]}"#,
    )
    .unwrap();

    let out = report::stops(&stops);

    assert!(out.contains("读者：第一次接入的 Go 开发者\n"));
    assert!(out.contains("   缺：版本怎么选\n"));
    assert!(out.contains("   当时以为：下一步会给默认版本\n"));
}

#[test]
fn terms_without_hits_prints_register_only() {
    let terms: Terms =
        serde_json::from_str(r#"{"体裁":"契约","读者":"接入方开发者","行当":"OAuth/OIDC"}"#)
            .unwrap();

    let out = report::terms(&terms);

    assert_eq!(out, "称谓\n语域：契约 · 写给接入方开发者 · OAuth/OIDC\n");
}

#[test]
fn missing_sections_do_not_fail() {
    let frame: Frame = serde_json::from_str("{}").unwrap();
    let out = report::frame(&frame);

    assert!(out.contains("field：\n"));
    assert!(out.contains("判定：\n"));
}
