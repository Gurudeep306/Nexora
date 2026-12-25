import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  halves: prog`
use std::thread;

fn halves(v: &[i32]) -> (i32, i32) {
    let (a, b) = v.split_at(v.len() / 2);
    thread::scope(|s| {
        let x = s.spawn(|| a.iter().sum());
        let y = s.spawn(|| b.iter().sum());
        (x.join().unwrap(), y.join().unwrap())
    })
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text
        .split_whitespace()
        .map(|x| x.parse().unwrap())
        .collect();
    let (x, y) = halves(&v);
    println!("{x} {y} {}", x + y);
}
`,
  word: prog`
use std::sync::{Arc, Mutex};
use std::thread;

fn count(text: &str, word: &str) -> usize {
    text.split_whitespace().filter(|w| *w == word).count()
}

fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = input.lines().map(str::to_string);
    let word = lines.next().unwrap();
    let total = Arc::new(Mutex::new(0));
    let mut all = Vec::new();
    for text in lines {
        let word = word.clone();
        let total = Arc::clone(&total);
        all.push(thread::spawn(move || {
            let n = count(&text, &word);
            *total.lock().unwrap() += n;
        }));
    }
    for t in all {
        t.join().unwrap();
    }
    println!("{}", total.lock().unwrap());
}
`,
  order: prog`
use std::sync::mpsc;
use std::thread;

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text
        .split_whitespace()
        .map(|x| x.parse().unwrap())
        .collect();
    let mut out = vec![0; v.len()];
    let (tx, rx) = mpsc::channel();
    for (i, x) in v.into_iter().enumerate() {
        let tx = tx.clone();
        thread::spawn(move || tx.send((i, x * x)).unwrap());
    }
    drop(tx);
    for (i, y) in rx {
        out[i] = y;
    }
    let out: Vec<String> = out.iter().map(|y| y.to_string()).collect();
    println!("{}", out.join(" "));
}
`,
  helpers: prog`
use std::sync::{Arc, Mutex};
use std::thread::{self, ThreadId};

struct Tally {
    sum: i32,
    helpers: i32,
}

fn add(t: &mut Tally, n: i32, main: ThreadId) {
    t.sum += n;
    if thread::current().id() != main {
        t.helpers += 1;
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let main = thread::current().id();
    let tally = Arc::new(Mutex::new(Tally { sum: 0, helpers: 0 }));
    let mut all = Vec::new();
    for n in text.split_whitespace() {
        let n: i32 = n.parse().unwrap();
        let t = Arc::clone(&tally);
        let job = move || add(&mut t.lock().unwrap(), n, main);
        all.push(thread::spawn(job));
    }
    for t in all {
        t.join().unwrap();
    }
    let t = tally.lock().unwrap();
    println!("{} {}", t.sum, t.helpers);
}
`,
}
export default solutions
