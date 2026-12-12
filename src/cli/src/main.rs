//! 读一份文档，说出读者会停下的地方。

use clap::Parser;
use qtcloud_read_cli::{reader, source};

#[derive(Parser)]
#[command(
    name = "qtcloud-read",
    about = "读一份文档，说出读者会停下的地方",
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

    eprintln!("读完 {} 段，正在读一遍", paragraphs.len());
    let result = reader::stops(&paragraphs)?;
    println!(
        "读者：{}",
        result["读者"].as_str().unwrap_or_default().trim()
    );

    if let Some(list) = result["停下"].as_array() {
        for (index, stop) in list.iter().enumerate() {
            println!();
            println!("{}  {}", index + 1, text(&stop["位置"]));
            println!("   缺：{}", text(&stop["缺什么"]));
            println!("   当时以为：{}", text(&stop["当时以为"]));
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
