import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  unique: prog`
fn unique<T: PartialEq + Clone>(v: &[T]) -> Vec<T> {
    let mut out = Vec::new();
    for x in v {
        if !out.contains(x) {
            out.push(x.clone());
        }
    }
    out
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (a, b) = text.split_once('\n').unwrap();
    let nums: Vec<i32> = a.split(' ').map(|x| x.parse().unwrap()).collect();
    let words: Vec<&str> = b.split_whitespace().collect();
    for x in unique(&nums) {
        print!("{x} ");
    }
    println!();
    for x in unique(&words) {
        print!("{x} ");
    }
    println!();
}
`,
  ends: prog`
fn ends<T: PartialOrd + Copy>(v: &[T]) -> (T, T) {
    let mut lo = v[0];
    let mut hi = v[0];
    for &x in v {
        if x < lo {
            lo = x;
        }
        if x > hi {
            hi = x;
        }
    }
    (lo, hi)
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (a, b) = text.split_once('\n').unwrap();
    let ints: Vec<i32> = a.split(' ').map(|x| x.parse().unwrap()).collect();
    let floats: Vec<f64> = b.trim().split(' ').map(|x| x.parse().unwrap()).collect();
    let (lo, hi) = ends(&ints);
    println!("{lo} {hi}");
    let (lo, hi) = ends(&floats);
    println!("{lo} {hi}");
}
`,
  history: prog`
struct History<T> {
    now: T,
    old: Vec<T>,
}

impl<T> History<T> {
    fn set(&mut self, x: T) {
        let old = std::mem::replace(&mut self.now, x);
        self.old.push(old);
    }

    fn undo(&mut self) {
        if let Some(x) = self.old.pop() {
            self.now = x;
        }
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let mut h = History {
        now: words.next().unwrap(),
        old: Vec::new(),
    };
    print!("{}", h.now);
    for w in words {
        if w == "undo" {
            h.undo();
        } else {
            h.set(w);
        }
        print!(" {}", h.now);
    }
    println!();
}
`,
  last: prog`
struct Last<const N: usize> {
    cells: [i32; N],
    at: usize,
}

impl<const N: usize> Last<N> {
    fn push(&mut self, x: i32) {
        self.cells[self.at] = x;
        self.at = (self.at + 1) % N;
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut three = Last::<3> { cells: [0; 3], at: 0 };
    let mut two = Last::<2> { cells: [0; 2], at: 0 };
    for word in text.split_whitespace() {
        let x = word.parse().unwrap();
        three.push(x);
        two.push(x);
    }
    let a: i32 = three.cells.iter().sum();
    let b: i32 = two.cells.iter().sum();
    println!("{a} {b}");
}
`,
}
export default solutions
