import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    weeks: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut total = 0;
    let mut days = 0;
    for word in text.split_whitespace() {
        let steps: i32 = word.parse().unwrap();
        total += steps;
        days += 1;
        if days == 7 {
            println!("{total}");
            days = 0;
        }
    }
    if days > 0 {
        println!("{total}");
    }
}
`,
      idiom: '`dbg!(total)` prints the line number, the name and the value. No format text is needed.',
    },
    order: {
      starter: prog`
fn in_order(xs: &[i32]) -> bool {
    let mut ok = true;
    for i in 1..xs.len() {
        ok = xs[i] >= xs[i - 1];
    }
    ok
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let row: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", if in_order(&row) { "yes" } else { "no" });
}
`,
      idiom: 'The library has this one: `row.is_sorted()`.',
    },
    votes: {
      starter: prog`
use std::collections::HashMap;

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut names: Vec<&str> = Vec::new(); // in the order of their first vote
    let mut counts: HashMap<&str, i32> = HashMap::new();
    for vote in text.split_whitespace() {
        if !counts.contains_key(vote) {
            names.push(vote);
        }
        *counts.entry(vote).or_insert(0) += 1;
    }

    let mut best = "";
    let most = 0;
    for name in names {
        if counts[name] > most {
            best = name;
        }
    }
    println!("{best} {}", counts[best]);
}
`,
      idiom: 'Rust gives a clue: `most` needs no `mut` in the broken program. So it never changes.',
    },
    middle: {
      starter: prog`
fn middle(a: i32, b: i32, c: i32) -> i32 {
    if a <= b && b <= c { return b; }
    if a <= c && c <= b { return c; }
    if b <= a && a <= c { return a; }
    if b <= c && c <= a { return b; }
    if c <= a && a <= b { return a; }
    c
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", middle(v[0], v[1], v[2]));
}
`,
      idiom: 'No branches at all: `a.min(b).max(a.max(b).min(c))`.',
    },
  },
}
export default pack
