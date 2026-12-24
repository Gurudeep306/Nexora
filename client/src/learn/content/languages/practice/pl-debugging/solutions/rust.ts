import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  weeks: prog`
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
            total = 0;
            days = 0;
        }
    }
    if days > 0 {
        println!("{total}");
    }
}
`,
  order: prog`
fn in_order(xs: &[i32]) -> bool {
    let mut ok = true;
    for i in 1..xs.len() {
        if xs[i] < xs[i - 1] {
            ok = false;
        }
    }
    ok
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let row: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", if in_order(&row) { "yes" } else { "no" });
}
`,
  votes: prog`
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
    let mut most = 0;
    for name in names {
        if counts[name] > most {
            best = name;
            most = counts[name];
        }
    }
    println!("{best} {}", counts[best]);
}
`,
  middle: prog`
fn middle(a: i32, b: i32, c: i32) -> i32 {
    if a <= b && b <= c { return b; }
    if a <= c && c <= b { return c; }
    if b <= a && a <= c { return a; }
    if b <= c && c <= a { return c; }
    if c <= a && a <= b { return a; }
    b
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", middle(v[0], v[1], v[2]));
}
`,
}
export default solutions
