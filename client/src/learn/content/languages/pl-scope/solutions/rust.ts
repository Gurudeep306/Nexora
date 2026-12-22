import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  add: prog`
use std::sync::atomic::{AtomicI32, Ordering::Relaxed};

static TOTAL: AtomicI32 = AtomicI32::new(0);

fn add(n: i32) {
    TOTAL.fetch_add(n, Relaxed);
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    for word in line.split_whitespace() {
        add(word.parse().unwrap());
    }
    println!("{}", TOTAL.load(Relaxed));
}
`,
  best: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let mut best = 0;
    for word in line.split_whitespace() {
        let n: i32 = word.parse().unwrap();
        if n > best {
            best = n;
        }
    }
    println!("{best}");
}
`,
  highest: prog`
use std::sync::atomic::{AtomicI32, Ordering::Relaxed};

fn highest(n: i32) -> i32 {
    static TOP: AtomicI32 = AtomicI32::new(0);
    TOP.fetch_max(n, Relaxed);
    TOP.load(Relaxed)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    for word in line.split_whitespace() {
        println!("{}", highest(word.parse().unwrap()));
    }
}
`,
}
export default solutions
