//! 读一份文档：读者会停下的地方，和不是本语境既定叫法的称谓。

use clap::Parser;
use qtcloud_read_cli::{reader, source};

#[derive(Parser)]
#[command(
    name = "qtcloud-read",
    about = "读一份文档：读者会停下的地方，和不合语境的称谓",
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

    eprintln!("读完 {} 段，正在读停下来的地方", paragraphs.len());
    let stops = reader::stops(&paragraphs)?;
    println!("停下来的地方");
    println!("读者：{}", text(&stops["读者"]));
    if let Some(list) = stops["停下"].as_array() {
        for (index, stop) in list.iter().enumerate() {
            println!();
            println!("{}  {}", index + 1, text(&stop["位置"]));
            println!("   缺：{}", text(&stop["缺什么"]));
            println!("   当时以为：{}", text(&stop["当时以为"]));
        }
    }

    eprintln!("正在读称谓");
    let terms = reader::terms(&paragraphs)?;
    println!();
    println!("称谓");
    println!(
        "语域：{} · 写给{} · {}",
        text(&terms["体裁"]),
        text(&terms["读者"]),
        text(&terms["行当"])
    );
    if let Some(list) = terms["称谓"].as_array() {
        for (index, term) in list.iter().enumerate() {
            println!();
            println!("{}  {}", index + 1, text(&term["位置"]));
            println!("   原文：{}", text(&term["原文"]));
            println!("   既定的写法：{}", text(&term["既定的写法"]));
            println!("   依据：{}", text(&term["依据"]));
        }
    }
    Ok(())
}

fn text(value: &serde_json::Value) -> String {
    value
        .as_str()
        .unwrap_or_default()
        .trim()
        .trim_start_matches(['[', '【'])
        .trim_end_matches([']', '】'])
        .trim()
        .to_string()
}
