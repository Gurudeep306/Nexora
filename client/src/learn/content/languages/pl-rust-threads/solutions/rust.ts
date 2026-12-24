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
            let n = text.split_whitespace().filter(|w| *w == word).count();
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
  transfer: prog`
use std::sync::Mutex;
use std::thread;

fn transfer(a: &Mutex<i32>, b: &Mutex<i32>, n: i32) {
    let mut x = a.lock().unwrap();
    let mut y = b.lock().unwrap();
    if *x >= n {
        *x -= n;
        *y += n;
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text
        .split_whitespace()
        .map(|x| x.parse().unwrap())
        .collect();
    let a = Mutex::new(v[0]);
    let b = Mutex::new(v[1]);
    thread::scope(|s| {
        s.spawn(|| transfer(&a, &b, v[2]));
    });
    println!("{} {}", a.lock().unwrap(), b.lock().unwrap());
}
`,
}
export default solutions
