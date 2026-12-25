import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  second: prog`
fn second(v: &[i32]) -> Option<i32> {
    let Some(top) = v.iter().max() else {
        return None;
    };
    v.iter().filter(|n| *n < top).max().copied()
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    match second(&v) {
        Some(n) => println!("{n}"),
        None => println!("none"),
    }
}
`,
  port: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = text.lines();
    let key = lines.next().unwrap();
    let port = lines
        .find_map(|l| l.split_once('=').filter(|(k, _)| *k == key))
        .and_then(|(_, v)| v.trim().parse::<i32>().ok())
        .unwrap_or(8080);
    println!("{port}");
}
`,
  totals: prog`
use std::num::ParseIntError;

fn total(line: &str) -> Result<i32, ParseIntError> {
    let mut sum = 0;
    for w in line.split_whitespace() {
        sum += w.parse::<i32>()?;
    }
    Ok(sum)
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for line in text.lines() {
        match total(line) {
            Ok(n) => println!("{n}"),
            Err(_) => println!("bad"),
        }
    }
}
`,
  password: prog`
fn check(word: &str) -> Result<(), String> {
    let n = word.chars().count();
    if n < 6 {
        return Err(format!("too short: {n}"));
    }
    if !word.chars().any(|c| c.is_ascii_digit()) {
        return Err("no digit".to_string());
    }
    Ok(())
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for word in text.lines() {
        match check(word) {
            Ok(()) => println!("ok"),
            Err(why) => println!("{why}"),
        }
    }
}
`,
}
export default solutions
