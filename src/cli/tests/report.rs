//! 三节输出：篇在前，清单在后；段落编号带回的方括号不打印。

use qtcloud_read_cli::report::{self, Frame, Stops, Terms};

#[test]
fn frame_puts_field_tenor_mode_and_act_verdict_first() {
    let frame: Frame = serde_json::from_str(
        r#"{"field":"Go 服务接入","tenor":"受话人是同事（实际是同事，应是接入方）","mode":"接入指南",
            "框架":"结构成立","言语行为":"汇报","应是":"指导","判定":"tenor 站错边",
            "证据":[{"位置":"[量潮/1（第 3 行）]","原文":"它不签发用户令牌"}]}"#,
    )
    .unwrap();

    let out = report::frame(&frame);

    assert!(out.starts_with("篇\n"));
    assert!(out.contains("field：Go 服务接入\n"));
    assert!(out.contains("言语行为：汇报（应是指导）\n"));
    assert!(out.contains("框架：结构成立\n"));
    assert!(out.contains("判定：tenor 站错边\n"));
    assert!(out.contains("1  量潮/1（第 3 行）\n"));
    assert!(!out.contains('['));
}

#[test]
fn stops_keeps_fields_and_cause() {
    let stops: Stops = serde_json::from_str(
        r#"{"读者":"第一次接入的 Go 开发者","停下":[{"位置":"装/1（第 55 行）","因":"缺信息","缺什么":"版本怎么选","当时以为":"下一步会给默认版本"}]}"#,
    )
    .unwrap();

    let out = report::stops(&stops);

    assert!(out.contains("读者：第一次接入的 Go 开发者\n"));
    assert!(out.contains("   因：缺信息\n"));
    assert!(out.contains("   缺：版本怎么选\n"));
    assert!(out.contains("   当时以为：下一步会给默认版本\n"));
}

#[test]
fn stops_reports_layout_load() {
    let stops: Stops = serde_json::from_str(
        r#"{"读者":"正在定稿的作者","停下":[{"位置":"二、评什么/2（第 13 行）","因":"版面","缺什么":"四个维度塞进一张两列表，没有一句把四者串起来","当时以为":"表格后面会有一段连着讲"}]}"#,
    )
    .unwrap();

    let out = report::stops(&stops);

    assert!(out.contains("   因：版面\n"));
    assert!(out.contains("   缺：四个维度塞进一张两列表"));
}

#[test]
fn stops_reports_false_structure() {
    let stops: Stops = serde_json::from_str(
        r#"{"读者":"正在定稿的作者","停下":[{"位置":"四、怎么验判断/2（第 31 行）","因":"框架","缺什么":"凭什么说评判标准就这三样，漏的在清单外看不见","当时以为":"以为看完这三样就覆盖全了"}]}"#,
    )
    .unwrap();

    let out = report::stops(&stops);

    assert!(out.contains("   因：框架\n"));
    assert!(out.contains("   缺：凭什么说评判标准就这三样"));
}

#[test]
fn stops_omits_cause_when_absent() {
    let stops: Stops = serde_json::from_str(
        r#"{"读者":"读者","停下":[{"位置":"正文/1","缺什么":"版本","当时以为":"会给默认值"}]}"#,
    )
    .unwrap();

    let out = report::stops(&stops);

    assert!(!out.contains("因："));
    assert!(out.contains("   缺：版本\n"));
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
