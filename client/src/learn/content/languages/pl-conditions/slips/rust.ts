import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Conditions: the wrong programs each task has a reply for, in Rust. Only the checker reads them. */
const slips: PackSlips = {
  pass: {
    edge: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let marks: i32 = line.trim().parse().unwrap();
    let passed = marks > 40;
    println!("{}", if passed { "yes" } else { "no" });
}
`,
    reversed: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let marks: i32 = line.trim().parse().unwrap();
    let passed = marks < 40;
    println!("{}", if passed { "yes" } else { "no" });
}
`,
  },
  digits: {
    ends: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    let two = n > 10 && n < 99;
    println!("{}", if two { "yes" } else { "no" });
}
`,
    or: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    let two = n >= 10 || n <= 99;
    println!("{}", if two { "yes" } else { "no" });
}
`,
  },
  leap: {
    four: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let year: i32 = line.trim().parse().unwrap();
    let leap = year % 4 == 0;
    println!("{}", if leap { "yes" } else { "no" });
}
`,
    century: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let year: i32 = line.trim().parse().unwrap();
    let leap = year % 4 == 0 && year % 100 != 0;
    println!("{}", if leap { "yes" } else { "no" });
}
`,
  },
  average: {
    above: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let total = numbers.next().unwrap();
    let count = numbers.next().unwrap();
    let good = count != 0 && total / count > 40;
    println!("{}", if good { "yes" } else { "no" });
}
`,
    zero: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let total = numbers.next().unwrap();
    let count = numbers.next().unwrap();
    let good = count == 0 || total / count >= 40;
    println!("{}", if good { "yes" } else { "no" });
}
`,
    late: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let total = numbers.next().unwrap();
    let count = numbers.next().unwrap();
    let good = total / count >= 40 && count != 0;
    println!("{}", if good { "yes" } else { "no" });
}
`,
  },
  left: {
    none: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let left: i32 = line.trim().parse().unwrap();
    let some = left >= 0;
    println!("{}", if some { "yes" } else { "no" });
}
`,
    two: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let left: i32 = line.trim().parse().unwrap();
    let some = left > 1;
    println!("{}", if some { "yes" } else { "no" });
}
`,
    minus: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let left: i32 = line.trim().parse().unwrap();
    let some = left != 0;
    println!("{}", if some { "yes" } else { "no" });
}
`,
  },
}
export default slips
