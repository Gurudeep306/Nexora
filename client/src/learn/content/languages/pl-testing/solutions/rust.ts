import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  changed: prog`
use std::io::read_to_string;

fn main() {
    let text = read_to_string(std::io::stdin()).unwrap();
    let numbers: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();

    let mut changed = 0;
    for pair in numbers.chunks(2) {
        if pair[0] != pair[1] {
            changed += 1;
        }
    }
    if changed == 0 {
        println!("safe");
    } else {
        println!("{changed} changed");
    }
}
`,
  differ: prog`
use std::io::read_to_string;

fn slow(mut n: u32) -> u32 {
    let mut digits = 1;
    while n >= 10 {
        n /= 10;
        digits += 1;
    }
    digits
}

fn quick(n: u32) -> u32 {
    match n {
        0..=9 => 1,
        10..=99 => 2,
        100..=1000 => 3,
        _ => 4,
    }
}

fn main() {
    let text = read_to_string(std::io::stdin()).unwrap();
    let top: u32 = text.trim().parse().unwrap();
    for n in 0..=top {
        if slow(n) != quick(n) {
            println!("{n}");
            return;
        }
    }
    println!("same");
}
`,
  ago: prog`
use std::io::read_to_string;

fn ago(minutes: u32) -> String {
    if minutes == 0 {
        return "just now".to_string();
    }
    let (number, unit) = if minutes < 60 { (minutes, "minute") } else { (minutes / 60, "hour") };
    let ending = if number == 1 { "" } else { "s" };
    format!("{number} {unit}{ending} ago")
}

fn main() {
    let text = read_to_string(std::io::stdin()).unwrap();
    for word in text.split_whitespace() {
        println!("{}", ago(word.parse().unwrap()));
    }
}
`,
  carts: prog`
use std::io::read_to_string;

fn main() {
    let text = read_to_string(std::io::stdin()).unwrap();
    let mut total = 0;
    for word in text.split_whitespace() {
        match word {
            "new" => total = 0,
            "end" => println!("{total}"),
            price => total += price.parse::<i32>().unwrap(),
        }
    }
}
`,
  report: prog`
use std::io::read_to_string;

fn main() {
    let text = read_to_string(std::io::stdin()).unwrap();
    let words: Vec<&str> = text.split_whitespace().collect();

    let mut passed = 0;
    let mut tests = 0;
    for test in words.chunks(3) {
        let (name, got, want) = (test[0], test[1], test[2]);
        tests += 1;
        if got == want {
            passed += 1;
            println!("ok {name}");
        } else {
            println!("FAIL {name}: {got}, not {want}");
        }
    }
    println!("{passed} of {tests} passed");
}
`,
}
export default solutions
