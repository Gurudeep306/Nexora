import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  doubling: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let goal: i32 = line.trim().parse().unwrap();
    let mut money = 1;
    let mut days = 0;
    while money < goal {
        money *= 2;
        days += 1;
    }
    println!("{days}");
}
`,
  table: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for i in 1..=5 {
        println!("{}", n * i);
    }
}
`,
  above: prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let temps: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();
    for t in temps {
        if t > 30 {
            println!("{t}");
        }
    }
}
`,
  'first-negative': prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let xs: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();
    let mut at = -1;
    let mut i = 0;
    for x in xs {
        if x < 0 {
            at = i;
            break;
        }
        i += 1;
    }
    if at >= 0 {
        println!("{at}");
    } else {
        println!("none");
    }
}
`,
  streak: prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let days: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();
    let mut now = 0;
    let mut best = 0;
    for d in days {
        if d == 1 {
            now += 1;
        } else {
            now = 0;
        }
        if now > best {
            best = now;
        }
    }
    println!("{best}");
}
`,
}
export default solutions
