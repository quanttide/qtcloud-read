//! HTML 转 Markdown：只留读者看得见的文字，走同一条切段路。

use qtcloud_read_cli::html::to_markdown;
use qtcloud_read_cli::source::{from_html, is_url};

#[test]
fn scripts_styles_and_comments_are_dropped() {
    let html = r#"
      <html><head><style>body{color:red}</style><script>var a = 1;</script></head>
      <body><!-- 内部备注 --><p>读者看得见的一句话。</p></body></html>
    "#;
    let markdown = to_markdown(html);

    assert!(markdown.contains("读者看得见的一句话。"));
    assert!(!markdown.contains("color:red"));
    assert!(!markdown.contains("var a = 1"));
    assert!(!markdown.contains("内部备注"));
}

#[test]
fn headings_keep_their_level() {
    let paragraphs = from_html(
        "<h1>标题</h1><p>正文一段，够长的句子。</p><h2>小节</h2><p>正文两段，也够长。</p>",
    );

    assert_eq!(paragraphs.len(), 2);
    assert_eq!(paragraphs[0].at, "标题/1");
    assert_eq!(paragraphs[1].at, "标题/小节/1");
}

#[test]
fn entities_are_decoded() {
    let markdown = to_markdown("<p>甲 &amp; 乙&nbsp;丙 &#39;丁&#39;</p>");
    assert!(markdown.contains("甲 & 乙 丙 '丁'"));
}

#[test]
fn lists_become_markdown_items() {
    let markdown = to_markdown("<ul><li>一</li><li>二</li></ul>");
    assert!(markdown.contains("- 一"));
    assert!(markdown.contains("- 二"));
}

#[test]
fn urls_are_recognised() {
    assert!(is_url("https://lite.course.cloud.quanttide.com/"));
    assert!(is_url("http://localhost:8080/index.html"));
    assert!(!is_url("docs/index.md"));
}

#[test]
fn html_lines_are_not_claimed() {
    // 转换后的行号对不上网页，位置只到标题路径与段序
    let paragraphs = from_html("<h1>标题</h1><p>正文一段，够长的句子。</p>");
    assert_eq!(paragraphs[0].at, "标题/1");
}
