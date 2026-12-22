import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** Booleans and conditions: the tasks solved in Rust. */
const solutions: PackSolutions = {
  pass: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let marks: i32 = line.trim().parse().unwrap();
    let passed = marks >= 40;
    println!("{}", if passed { "yes" } else { "no" });
}
`,
  leap: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let year: i32 = line.trim().parse().unwrap();
    let leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
    println!("{}", if leap { "yes" } else { "no" });
}
`,
  average: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let total = numbers.next().unwrap();
    let count = numbers.next().unwrap();
    let good = count != 0 && total / count >= 40;
    println!("{}", if good { "yes" } else { "no" });
}
`,
  digits: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    let two = n >= 10 && n <= 99;
    println!("{}", if two { "yes" } else { "no" });
}
`,
  left: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let left: i32 = line.trim().parse().unwrap();
    let some = left > 0;
    println!("{}", if some { "yes" } else { "no" });
}
`,
}
export default solutions
