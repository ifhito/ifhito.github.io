use std::env;
use std::fs;
use std::process;
use wasm_tools::assets_gen::generate_assets_rs;
use wasm_tools::strip::strip_custom_sections;

fn print_usage() {
    eprintln!(
        "Usage:\n  \
         wasm-tools build-assets <profile.json> <output_assets.rs>\n  \
         wasm-tools strip <input.wasm> <output.wasm>"
    );
}

fn main() {
    let args: Vec<String> = env::args().collect();
    if args.len() != 4 {
        print_usage();
        process::exit(1);
    }

    match args[1].as_str() {
        "build-assets" => {
            let json_path = &args[2];
            let out_path = &args[3];
            let json_src = fs::read_to_string(json_path).unwrap_or_else(|e| {
                eprintln!("Failed to read {}: {}", json_path, e);
                process::exit(1);
            });
            let code = generate_assets_rs(&json_src).unwrap_or_else(|e| {
                eprintln!("Failed to generate assets: {}", e);
                process::exit(1);
            });
            fs::write(out_path, code).unwrap_or_else(|e| {
                eprintln!("Failed to write {}: {}", out_path, e);
                process::exit(1);
            });
            println!("Generated obfuscated Rust assets -> {}", out_path);
        }
        "strip" => {
            let in_path = &args[2];
            let out_path = &args[3];
            let raw = fs::read(in_path).unwrap_or_else(|e| {
                eprintln!("Failed to read {}: {}", in_path, e);
                process::exit(1);
            });
            let stripped = strip_custom_sections(&raw).unwrap_or_else(|e| {
                eprintln!("Failed to strip WASM: {}", e);
                process::exit(1);
            });
            fs::write(out_path, &stripped).unwrap_or_else(|e| {
                eprintln!("Failed to write {}: {}", out_path, e);
                process::exit(1);
            });
            println!("Stripped WASM: {} -> {} bytes", raw.len(), stripped.len());
        }
        _ => {
            print_usage();
            process::exit(1);
        }
    }
}
