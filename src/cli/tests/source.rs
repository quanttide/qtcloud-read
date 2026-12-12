//! 段落切分：位置要能回去找，正文要能读。

use qtcloud_read_cli::source::from_markdown;

#[test]
fn markdown_gives_heading_path_and_line() {
    let markdown = "# 标题\n\n第一段正文，够长的一句话。\n\n## 小节\n\n第二段正文，也够长。\n";
    let paragraphs = from_markdown(markdown);

    assert_eq!(paragraphs.len(), 2);
    assert_eq!(paragraphs[0].at, "标题/1（第 3 行）");
    assert_eq!(paragraphs[1].at, "标题/小节/1（第 7 行）");
}

#[test]
fn markdown_skips_code_fences() {
    let markdown = "正文一段，够长的句子。\n\n```\nlet x = 1;\n```\n\n正文两段，也够长。\n";
    let paragraphs = from_markdown(markdown);

    assert_eq!(paragraphs.len(), 2);
    assert!(!paragraphs.iter().any(|p| p.text.contains("let x")));
}
