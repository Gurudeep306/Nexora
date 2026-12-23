import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  sum: prog`
use std::io;

fn main() {
    let text = io::read_to_string(io::stdin()).unwrap();
    let mut total = 0;
    let mut bad = 0;
    for word in text.split_whitespace().skip(1) {
        if let Ok(n) = word.parse::<i32>() {
            total += n;
        } else {
            bad += 1;
        }
    }
    println!("{total} {bad}");
}
`,
  order: prog`
use std::io;

fn price(item: &str) -> Result<i32, String> {
    match item {
        "tea" => Ok(20),
        "milk" => Ok(30),
        _ => Err("not on the menu".to_string()),
    }
}

fn total(items: &[&str]) -> Result<i32, String> {
    let mut result = 0;
    for item in items {
        result += price(item)?;
    }
    Ok(result)
}

fn main() {
    let text = io::read_to_string(io::stdin()).unwrap();
    let items: Vec<&str> = text.split_whitespace().skip(1).collect();
    match total(&items) {
        Ok(t) => println!("{t}"),
        Err(_) => println!("no bill"),
    }
}
`,
  withdraw: prog`
use std::io;

fn take(balance: &mut i32, n: i32) -> Result<(), String> {
    if n <= 0 || n > *balance {
        return Err("refused".to_string());
    }
    *balance -= n;
    Ok(())
}

fn main() {
    let text = io::read_to_string(io::stdin()).unwrap();
    let mut balance = 100;
    for word in text.split_whitespace().skip(1) {
        match take(&mut balance, word.parse().unwrap()) {
            Ok(()) => println!("{balance}"),
            Err(e) => println!("{e}"),
        }
    }
}
`,
  average: prog`
use std::io;

fn main() {
    let text = io::read_to_string(io::stdin()).unwrap();
    let mut total = 0;
    let mut count = 0;
    let mut skipped = 0;
    for word in text.split_whitespace().skip(1) {
        if let Ok(n) = word.parse::<i32>() {
            total += n;
            count += 1;
        } else {
            skipped += 1;
        }
    }
    if count == 0 {
        println!("no marks");
    } else {
        println!("{} {skipped}", total / count);
    }
}
`,
}
export default solutions
