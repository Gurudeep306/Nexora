import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** Nested loops and patterns: the tasks solved in Rust. */
const solutions: PackSolutions = {
  rect: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let rows = numbers.next().unwrap();
    let cols = numbers.next().unwrap();
    for _ in 1..=rows {
        for _ in 1..=cols {
            print!("*");
        }
        println!();
    }
}
`,
  down: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for r in 1..=n {
        for _ in 1..=n - r + 1 {
            print!("*");
        }
        println!();
    }
}
`,
  pyramid: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for r in 1..=n {
        for _ in 1..=n - r {
            print!(" ");
        }
        for _ in 1..=2 * r - 1 {
            print!("*");
        }
        println!();
    }
}
`,
  table: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for r in 1..=n {
        for c in 1..=n {
            print!("{:4}", r * c);
        }
        println!();
    }
}
`,
  frame: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for r in 1..=n {
        for c in 1..=n {
            if r == 1 || r == n || c == 1 || c == n {
                print!("*");
            } else {
                print!(" ");
            }
        }
        println!();
    }
}
`,
}
export default solutions
