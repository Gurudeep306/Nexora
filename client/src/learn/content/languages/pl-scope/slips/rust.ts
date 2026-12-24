import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/rust'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  marks: {
    keeps: prog`
use std::io::BufRead;

fn main() {
    let mut lines = std::io::stdin().lock().lines();
    let pupils: usize = lines.next().unwrap().unwrap().trim().parse().unwrap();
    let mut sum = 0;
    for _ in 0..pupils {
        let line = lines.next().unwrap().unwrap();
        for word in line.split_whitespace() {
            let mark: i32 = word.parse().unwrap();
            sum += mark;
        }
        println!("{sum}");
    }
}
`,
    last: prog`
use std::io::BufRead;

fn main() {
    let mut lines = std::io::stdin().lock().lines();
    let pupils: usize = lines.next().unwrap().unwrap().trim().parse().unwrap();
    for _ in 0..pupils {
        let mut sum = 0;
        let line = lines.next().unwrap().unwrap();
        for word in line.split_whitespace() {
            let mark: i32 = word.parse().unwrap();
            sum = mark;
        }
        println!("{sum}");
    }
}
`,
    grand: swap(solutions.marks, ['    for _ in 0', '    let mut sum = 0;\n    for _ in 0'], ['        let mut sum = 0;\n', ''], ['        println!("{sum}");\n    }\n', '    }\n    println!("{sum}");\n']),
    'each-mark': swap(solutions.marks, ['            sum += mark;\n        }\n        println!("{sum}");\n', '            sum += mark;\n            println!("{sum}");\n        }\n']),
  },
  add: {
    last: prog`
use std::sync::atomic::{AtomicI32, Ordering::Relaxed};

static TOTAL: AtomicI32 = AtomicI32::new(0);

fn add(n: i32) {
    // make the shared total grow by n
    TOTAL.store(n, Relaxed);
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
    counts: prog`
use std::sync::atomic::{AtomicI32, Ordering::Relaxed};

static TOTAL: AtomicI32 = AtomicI32::new(0);

fn add(n: i32) {
    TOTAL.fetch_add(1, Relaxed);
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
  },
  best: {
    zero: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let best = 0;
    for word in line.split_whitespace() {
        let n: i32 = word.parse().unwrap();
        if n > best {
            let best = n;
            eprintln!("new best: {best}"); // goes to the error output
        }
    }
    println!("{best}");
}
`,
    last: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let mut best = 0;
    for word in line.split_whitespace() {
        let n: i32 = word.parse().unwrap();
        best = n;
    }
    println!("{best}");
}
`,
    'each-time': swap(solutions.best, ['            best = n;\n        }\n', '            best = n;\n        }\n        println!("{best}");\n'], ['    }\n    println!("{best}");\n', '    }\n']),
  },
  highest: {
    own: prog`
fn highest(n: i32) -> i32 {
    // hand back the largest n of all calls so far
    n
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    for word in line.split_whitespace() {
        println!("{}", highest(word.parse().unwrap()));
    }
}
`,
    late: prog`
use std::sync::atomic::{AtomicI32, Ordering::Relaxed};

fn highest(n: i32) -> i32 {
    static TOP: AtomicI32 = AtomicI32::new(0);
    TOP.fetch_max(n, Relaxed)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    for word in line.split_whitespace() {
        println!("{}", highest(word.parse().unwrap()));
    }
}
`,
    stuck: swap(solutions.highest, ['fetch_max', 'fetch_min']),
    adds: swap(solutions.highest, ['fetch_max', 'fetch_add']),
  },
  limit: {
    fifty: prog`
fn above(speed: i32, allowed: i32) -> i32 {
    (speed - allowed).max(0)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (speed, school) = (n[0], n[1]);

    let limit = 50;
    if school == 1 {
        // in this room the limit is 30
        println!("{}", above(speed, limit));
    } else {
        println!("{}", above(speed, limit));
    }
    println!("{limit}");
}
`,
    everywhere: prog`
fn above(speed: i32, allowed: i32) -> i32 {
    (speed - allowed).max(0)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (speed, school) = (n[0], n[1]);

    let limit = 30;
    if school == 1 {
        println!("{}", above(speed, limit));
    } else {
        println!("{}", above(speed, limit));
    }
    println!("{limit}");
}
`,
  },
}
export default slips
