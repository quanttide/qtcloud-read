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

    /// 产品名，用来把这次读取归到哪个产品下；给了才上报
    #[arg(long, env = "QTCLOUD_READ_PRODUCT")]
    product: Option<String>,

    /// 只读，不上报
    #[arg(long)]
    no_upload: bool,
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

    report_result(cli, &frame, &stops, &terms);
    Ok(())
}

/// 上报这次读取：有产品名、有令牌就发；缺任何一样只提示，不算失败。
fn report_result(cli: &Cli, frame: &report::Frame, stops: &report::Stops, terms: &report::Terms) {
    if cli.no_upload {
        return;
    }
    let Some(product) = cli.product.as_deref() else {
        eprintln!("没给 --product，这次结果只留在屏幕上");
        return;
    };
    let issuer = upload::auth_url();
    let Some(token) = upload::token(&issuer) else {
        eprintln!("没找到 {issuer} 的令牌，先跑 qtcloud-auth login；这次结果只留在屏幕上");
        return;
    };
    let body = upload::payload(product, &cli.path, frame, stops, terms);
    match upload::send(&upload::provider_url(), &token, &body) {
        Ok(id) => eprintln!("已上报，记录 {id}"),
        Err(error) => eprintln!("{error}"),
    }
}
