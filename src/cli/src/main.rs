//! 读一份文档：整篇站得对不对，读者会停在哪里，哪些称谓不合本语境。

use clap::Parser;
use qtcloud_read_cli::{reader, report, source};

#[derive(Parser)]
#[command(
    name = "qtcloud-read",
    about = "读一份文档：整篇的站位、读者停下的地方、不合语境的称谓",
    version
)]
struct Cli {
    /// 本地 Markdown 文件
    path: String,
}

fn main() {
    let cli = Cli::parse();
    if let Err(error) = run(&cli.path) {
        eprintln!("{error}");
        std::process::exit(1);
    }
}

fn run(path: &str) -> Result<(), qtcloud_read_cli::Error> {
    let paragraphs = source::read(path)?;
    if paragraphs.is_empty() {
        return Err(qtcloud_read_cli::Error::Empty(path.to_string()));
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
    Ok(())
}
