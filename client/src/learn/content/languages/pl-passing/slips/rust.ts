import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/rust'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  thrice: {
    dropped: prog`
fn grow(n: i32) -> i32 {
    n + 10
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let x: i32 = line.trim().parse().unwrap();
    grow(x);
    grow(x);
    grow(x);
    println!("{x}");
}
`,
    once: prog`
fn grow(n: i32) -> i32 {
    n + 10
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let mut x: i32 = line.trim().parse().unwrap();
    x = grow(x);
    grow(x);
    grow(x);
    println!("{x}");
}
`,
    twice: swap(solutions.thrice, ['    x = grow(x);\n    x = grow(x);\n    x = grow(x);', '    x = grow(x);\n    x = grow(x);']),
  },
  swap: {
    'second-twice': prog`
fn swap(p: &mut i32, q: &mut i32) {
    *p = *q;
    *q = *p;
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let nums: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (mut a, mut b) = (nums[0], nums[1]);
    swap(&mut a, &mut b);
    println!("{a} {b}");
}
`,
    'first-twice': prog`
fn swap(p: &mut i32, q: &mut i32) {
    *q = *p;
    *p = *q;
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let nums: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (mut a, mut b) = (nums[0], nums[1]);
    swap(&mut a, &mut b);
    println!("{a} {b}");
}
`,
    unchanged: swap(solutions.swap, ['p: &mut i32, q: &mut i32', 'mut p: i32, mut q: i32'], ['let old = *p', 'let old = p'], ['*p = *q', 'p = q'], ['*q = old', 'q = old'], ['swap(&mut a, &mut b)', 'swap(a, b)']),
  },
  raise: {
    first: prog`
fn raise_all(xs: &mut Vec<i32>, k: i32) {
    // add k to every number, not only the first
    xs[0] += k;
}

fn main() {
    let mut lines = std::io::stdin().lines();
    let k: i32 = lines.next().unwrap().unwrap().trim().parse().unwrap();
    let line = lines.next().unwrap().unwrap();
    let mut xs: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    raise_all(&mut xs, k);
    let words: Vec<String> = xs.iter().map(|x| x.to_string()).collect();
    println!("{}", words.join(" "));
}
`,
    sets: prog`
fn raise_all(xs: &mut Vec<i32>, k: i32) {
    for x in xs {
        *x = k;
    }
}

fn main() {
    let mut lines = std::io::stdin().lines();
    let k: i32 = lines.next().unwrap().unwrap().trim().parse().unwrap();
    let line = lines.next().unwrap().unwrap();
    let mut xs: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    raise_all(&mut xs, k);
    let words: Vec<String> = xs.iter().map(|x| x.to_string()).collect();
    println!("{}", words.join(" "));
}
`,
    'at-the-end': swap(solutions.raise, ['    for x in xs {\n        *x += k;\n    }', '    xs.push(k);']),
    'not-last': swap(solutions.raise, ['    for x in xs {\n        *x += k;', '    for i in 0..xs.len() - 1 {\n        xs[i] += k;']),
  },
  middle: {
    sorted: prog`
fn middle(xs: &mut Vec<i32>) -> i32 {
    xs.sort();
    xs[xs.len() / 2]
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let mut xs: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", middle(&mut xs));
    let words: Vec<String> = xs.iter().map(|x| x.to_string()).collect();
    println!("{}", words.join(" "));
}
`,
    unsorted: prog`
fn middle(xs: &[i32]) -> i32 {
    let own = xs.to_vec();
    own[own.len() / 2]
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let xs: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", middle(&xs));
    let words: Vec<String> = xs.iter().map(|x| x.to_string()).collect();
    println!("{}", words.join(" "));
}
`,
  },
  cheer: {
    same: prog`
fn shout(s: &str) -> String {
    format!("{s}!")
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let (word, n) = line.trim().split_once(' ').unwrap();
    let word = String::from(word);
    for _ in 0..n.parse().unwrap() {
        shout(&word);
    }
    println!("{word}");
}
`,
    one: prog`
fn shout(s: &str) -> String {
    format!("{s}!")
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let (word, _) = line.trim().split_once(' ').unwrap();
    let mut word = String::from(word);
    word = shout(&word);
    println!("{word}");
}
`,
    'one-more': swap(solutions.cheer, ['0..n', '0..=n']),
  },
}
export default slips
