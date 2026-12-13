//! 读一份文档：整篇站得对不对，读者会停在哪里，哪些称谓不合本语境。

use clap::Parser;
use qtcloud_read_cli::{reader, report, source, upload};

#[derive(Parser)]
#[command(
    name = "qtcloud-read",
    about = "读一份文档：整篇的站位、读者停下的地方、不合语境的称谓",
    version
)]
struct Cli {
    /// 本地 Markdown 文件
    path: String,

    /// 把这次读取记到数据面（默认只打印）
    #[arg(long)]
    record: bool,

    /// 记到哪个分类下，不给归 default
    #[arg(long, env = "QTCLOUD_READ_CATEGORY")]
    category: Option<String>,
}

fn main() {
    let cli = Cli::parse();
    if let Err(error) = run(&cli) {
        eprintln!("{error}");
        std::process::exit(1);
    }
}

fn run(cli: &Cli) -> Result<(), qtcloud_read_cli::Error> {
    let paragraphs = source::read(&cli.path)?;
    if paragraphs.is_empty() {
        return Err(qtcloud_read_cli::Error::Empty(cli.path.clone()));
    }
    let chars: usize = paragraphs.iter().map(|p| p.text.chars().count()).sum();
    if paragraphs.len() < 2 || chars < 120 {
        return Err(qtcloud_read_cli::Error::Thin {
            paragraphs: paragraphs.len(),
            chars,
        });
    }

    eprintln!("读完 {} 段，正在通读定篇", paragraphs.len());
    let frame = reader::frame(&paragraphs)?;
    print!("{}", report::frame(&frame));

    eprintln!("正在读停下来的地方");
    let stops = reader::stops(&paragraphs)?;
    println!();
    print!("{}", report::stops(&stops));

    eprintln!("正在读称谓");
    let terms = reader::terms(&paragraphs)?;
    println!();
    print!("{}", report::terms(&terms));

    record_result(cli, &frame, &stops, &terms)
}

/// 记下来：`--record` 是动作，没给产品名归 `default`。
///
/// 明说要记就得记成：缺令牌直接报错退出，不静默跳过——静默跳过会让人以为记下了。
fn record_result(
    cli: &Cli,
    frame: &report::Frame,
    stops: &report::Stops,
    terms: &report::Terms,
) -> Result<(), qtcloud_read_cli::Error> {
    if !cli.record {
        return Ok(());
    }
    let issuer = upload::auth_url();
    let Some(token) = upload::token(&issuer) else {
        return Err(qtcloud_read_cli::Error::Upload(format!(
            "没找到 {issuer} 的令牌，先跑 qtcloud-auth login"
        )));
    };
    let category = upload::category(cli.category.as_deref());
    let body = upload::payload(&category, &cli.path, frame, stops, terms);
    let id = upload::send(&upload::provider_url(), &token, &body)?;
    eprintln!("已记下：{category} · 记录 {id}");
    Ok(())
}
