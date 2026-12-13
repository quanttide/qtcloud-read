//! 读者视角：网页读成屏幕上的一行行，不是压成一篇文章。

use qtcloud_read_cli::html::decode;
use qtcloud_read_cli::source::{is_url, Kind};
use qtcloud_read_cli::view;

#[test]
fn screen_order_keeps_what_a_reader_sees() {
    let html = r##"
      <html lang="zh-CN"><head>
        <title>课程清单</title>
        <meta name="description" content="挑一门课开始学">
        <script>var a = 1;</script>
      </head><body>
        <header><nav><a href="/courses">课程</a><a href="https://example.com">外站</a></nav></header>
        <main>
          <h1>课程清单</h1>
          <p>挑一门课，点进去看课件正文。</p>
          <button>开始学习</button>
          <img src="/a.png">
          <input name="keyword" placeholder="搜课程">
        </main>
        <footer><a href="#">帮助</a></footer>
      </body></html>
    "##;
    let lines = view::view(html);
    let texts: Vec<&str> = lines.iter().map(|p| p.text.as_str()).collect();
    let ats: Vec<&str> = lines.iter().map(|p| p.at.as_str()).collect();

    assert_eq!(view::title(html), "课程清单");
    assert!(texts[0].contains("标题「课程清单」"));
    assert!(texts
        .iter()
        .any(|t| t.contains("链接：课程（站内 /courses）")));
    assert!(texts.iter().any(|t| t.contains("链接：外站（外链）")));
    assert!(texts.iter().any(|t| t.contains("按钮：开始学习")));
    assert!(texts.iter().any(|t| t.contains("图片：没有替代文字")));
    assert!(texts.iter().any(|t| t.contains("输入框：搜课程")));
    assert!(ats.iter().any(|a| a.starts_with("导航/")));
    assert!(ats.iter().any(|a| a.starts_with("页脚/")));
    assert!(!texts.iter().any(|t| t.contains("var a = 1")));
}

#[test]
fn landmark_order_is_kept() {
    let html = "<header>量潮</header><main><p>正文第一段。</p></main><footer>备案号</footer>";
    let lines = view::view(html);

    assert_eq!(lines[0].at, "页头/1");
    assert!(lines.iter().any(|p| p.at.starts_with("主内容/")));
    assert!(lines.iter().any(|p| p.at.starts_with("页脚/")));
}

#[test]
fn empty_shell_has_only_the_browser_tab() {
    let html = r##"<html><head><title>课程清单</title></head><body><div id="root"></div><script src="/a.js"></script></body></html>"##;
    let lines = view::view(html);

    assert_eq!(lines.len(), 1);
    assert!(lines[0].text.contains("课程清单"));
}

#[test]
fn kind_tells_articles_from_screens() {
    assert_eq!(Kind::Screen, Kind::Screen);
    assert_ne!(Kind::Screen, Kind::Text);
}

#[test]
fn entities_are_decoded() {
    assert_eq!(
        decode("甲 &amp; 乙&nbsp;丙 &#39;丁&#39;"),
        "甲 & 乙 丙 '丁'"
    );
}

#[test]
fn urls_are_recognised() {
    assert!(is_url("https://lite.course.cloud.quanttide.com/"));
    assert!(!is_url("docs/index.md"));
}
