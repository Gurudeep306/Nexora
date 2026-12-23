import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  welcome: prog`
fn main() {
    let mut city = String::new();
    std::io::stdin().read_line(&mut city).unwrap();
    let city = city.trim_end();
    println!("Welcome to {}!", city);
}
`,
  surname: prog`
fn main() {
    let mut first = String::new();
    std::io::stdin().read_line(&mut first).unwrap();
    let first = first.trim_end();
    let mut last = String::new();
    std::io::stdin().read_line(&mut last).unwrap();
    let last = last.trim_end();
    println!("{}, {}", last, first);
}
`,
  area: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let mut parts = line.split_whitespace();
    let width: i32 = parts.next().unwrap().parse().unwrap();
    let height: i32 = parts.next().unwrap().parse().unwrap();
    println!("{}", width * height);
}
`,
  column: prog`
fn main() {
    // This part reads a, b and c.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: i32 = parts.next().unwrap().parse().unwrap();
    let b: i32 = parts.next().unwrap().parse().unwrap();
    let c: i32 = parts.next().unwrap().parse().unwrap();

    println!("{:5}", a);
    println!("{:5}", b);
    println!("{:5}", c);
}
`,
  three: prog`
use std::io::Write;

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: i64 = parts.next().unwrap().parse().unwrap();
    let b: i64 = parts.next().unwrap().parse().unwrap();
    let c: i64 = parts.next().unwrap().parse().unwrap();
    let mut out = std::io::BufWriter::new(std::io::stdout());
    writeln!(out, "{}", a + b + c).unwrap();
}
`,
}
export default solutions
