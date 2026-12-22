import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  backwards: prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let xs: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();
    for i in (0..xs.len()).rev() {
        println!("{}", xs[i]);
    }
}
`,
  lookup: prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let mut xs: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();
    let i = xs.remove(0);
    if i >= 0 && (i as usize) < xs.len() {
        println!("{}", xs[i as usize]);
    } else {
        println!("none");
    }
}
`,
  undo: prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let xs: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();
    let mut kept = Vec::new();
    for x in xs {
        if x != 0 {
            kept.push(x);
        } else {
            kept.pop();               // on an empty list it does nothing
        }
    }
    for x in kept {
        println!("{x}");
    }
}
`,
  room: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    let mut capacity = 4;
    while capacity < n {
        capacity *= 2;
    }
    println!("{capacity}");
}
`,
}
export default solutions
