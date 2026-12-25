import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/rust'

const slips: PackSlips = {
  welcome: {
    space: prog`
fn main() {
    let mut city = String::new();
    std::io::stdin().read_line(&mut city).unwrap();
    let city = city.trim_end();
    println!("Welcome to{}!", city);
}
`,
    word: prog`
fn main() {
    let mut city = String::new();
    std::io::stdin().read_line(&mut city).unwrap();
    println!("Welcome to city!");
}
`,
    loose: swap(solutions.welcome, ['{}!', '{} !']),
  },
  surname: {
    order: prog`
fn main() {
    let mut first = String::new();
    std::io::stdin().read_line(&mut first).unwrap();
    let first = first.trim_end();
    let mut last = String::new();
    std::io::stdin().read_line(&mut last).unwrap();
    let last = last.trim_end();
    println!("{}, {}", first, last);
}
`,
    comma: prog`
fn main() {
    let mut first = String::new();
    std::io::stdin().read_line(&mut first).unwrap();
    let first = first.trim_end();
    let mut last = String::new();
    std::io::stdin().read_line(&mut last).unwrap();
    let last = last.trim_end();
    println!("{} , {}", last, first);
}
`,
    tight: swap(solutions.surname, ['{}, {}', '{},{}']),
  },
  area: {
    sum: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let mut parts = line.split_whitespace();
    let width: i32 = parts.next().unwrap().parse().unwrap();
    let height: i32 = parts.next().unwrap().parse().unwrap();
    println!("{}", width + height);
}
`,
    square: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let mut parts = line.split_whitespace();
    let width: i32 = parts.next().unwrap().parse().unwrap();
    let height: i32 = parts.next().unwrap().parse().unwrap();
    println!("{}", width * width);
}
`,
  },
  column: {
    narrow: prog`
fn main() {
    // This part reads a, b and c.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: i32 = parts.next().unwrap().parse().unwrap();
    let b: i32 = parts.next().unwrap().parse().unwrap();
    let c: i32 = parts.next().unwrap().parse().unwrap();

    println!("{:4}", a);
    println!("{:4}", b);
    println!("{:4}", c);
}
`,
    left: prog`
fn main() {
    // This part reads a, b and c.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: i32 = parts.next().unwrap().parse().unwrap();
    let b: i32 = parts.next().unwrap().parse().unwrap();
    let c: i32 = parts.next().unwrap().parse().unwrap();

    println!("{:<5}", a);
    println!("{:<5}", b);
    println!("{:<5}", c);
}
`,
  },
  three: {
    two: prog`
use std::io::Write;

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: i64 = parts.next().unwrap().parse().unwrap();
    let b: i64 = parts.next().unwrap().parse().unwrap();
    let c: i64 = parts.next().unwrap().parse().unwrap();
    let mut out = std::io::BufWriter::new(std::io::stdout());
    writeln!(out, "{}", a + b).unwrap();
}
`,
    average: prog`
use std::io::Write;

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: i64 = parts.next().unwrap().parse().unwrap();
    let b: i64 = parts.next().unwrap().parse().unwrap();
    let c: i64 = parts.next().unwrap().parse().unwrap();
    let mut out = std::io::BufWriter::new(std::io::stdout());
    writeln!(out, "{}", (a + b + c) / 3).unwrap();
}
`,
    small: swap(solutions.three, ['a + b + c', '(a + b + c) as i32']),
  },
}
export default slips
