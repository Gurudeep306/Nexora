import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  bill: prog`
trait Price {
    fn price(&self) -> i32;
}

struct Tea(i32);
struct Book(i32);

impl Price for Tea {
    fn price(&self) -> i32 {
        self.0 * 10
    }
}

impl Price for Book {
    fn price(&self) -> i32 {
        50 + self.0 / 10
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut sum = 0;
    for line in text.lines() {
        let (what, n) = line.split_once(' ').unwrap();
        let n = n.parse().unwrap();
        sum += if what == "tea" {
            Tea(n).price()
        } else {
            Book(n).price()
        };
    }
    println!("{sum}");
}
`,
  frame: prog`
trait Show {
    fn text(&self) -> String;

    fn framed(&self) -> String {
        let text = self.text();
        let line = "=".repeat(text.chars().count());
        format!("{line}\n{text}\n{line}")
    }
}

struct Word(String);
struct Num(i32);

impl Show for Word {
    fn text(&self) -> String {
        self.0.clone()
    }
}

impl Show for Num {
    fn text(&self) -> String {
        self.0.to_string()
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for line in text.lines() {
        match line.parse::<i32>() {
            Ok(n) => println!("{}", Num(n).framed()),
            Err(_) => println!("{}", Word(line.to_string()).framed()),
        }
    }
}
`,
  newest: prog`
#[derive(PartialEq, Eq, PartialOrd, Ord)]
struct Version {
    major: u32,
    minor: u32,
    patch: u32,
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let all: Vec<Version> = text
        .split_whitespace()
        .map(|w| {
            let n: Vec<u32> = w.split('.').map(|p| p.parse().unwrap()).collect();
            Version {
                major: n[0],
                minor: n[1],
                patch: n[2],
            }
        })
        .collect();
    let best = all.iter().max().unwrap();
    println!("{}.{}.{}", best.major, best.minor, best.patch);
}
`,
  money: prog`
use std::fmt;
use std::ops::Add;

struct Money {
    r: i32,
    p: i32,
}

impl Add for Money {
    type Output = Money;
    fn add(self, other: Money) -> Money {
        let all = (self.r + other.r) * 100 + self.p + other.p;
        Money {
            r: all / 100,
            p: all % 100,
        }
    }
}

impl fmt::Display for Money {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "₹{}.{:02}", self.r, self.p)
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut sum = Money { r: 0, p: 0 };
    for line in text.lines() {
        let (r, p) = line.split_once(' ').unwrap();
        sum = sum
            + Money {
                r: r.parse().unwrap(),
                p: p.parse().unwrap(),
            };
    }
    println!("{sum}");
}
`,
}
export default solutions
