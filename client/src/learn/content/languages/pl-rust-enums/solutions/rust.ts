import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  area: prog`
enum Shape {
    Circle(i32),
    Rect { w: i32, h: i32 },
    Dot,
}

impl Shape {
    fn area(&self) -> i32 {
        match self {
            Shape::Circle(r) => 3 * r * r,
            Shape::Rect { w, h } => w * h,
            Shape::Dot => 0,
        }
    }
}

fn read(line: &str) -> Shape {
    let (name, rest) = line.split_once(' ').unwrap_or((line, ""));
    let n: Vec<i32> = rest
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    match name {
        "circle" => Shape::Circle(n[0]),
        "rect" => Shape::Rect { w: n[0], h: n[1] },
        _ => Shape::Dot,
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let sum: i32 = text.lines().map(|line| read(line).area()).sum();
    println!("{sum}");
}
`,
  calc: prog`
enum Op {
    Add,
    Sub,
    Mul,
    Div,
}

fn apply(op: Op, a: i32, b: i32) -> Option<i32> {
    match op {
        Op::Add => Some(a + b),
        Op::Sub => Some(a - b),
        Op::Mul => Some(a * b),
        Op::Div if b == 0 => None,
        Op::Div => Some(a / b),
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let w: Vec<&str> = text.split_whitespace().collect();
    let op = match w[1] {
        "+" => Op::Add,
        "-" => Op::Sub,
        "*" => Op::Mul,
        _ => Op::Div,
    };
    match apply(op, w[0].parse().unwrap(), w[2].parse().unwrap()) {
        Some(n) => println!("{n}"),
        None => println!("none"),
    }
}
`,
  price: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (old, new) = text.trim().split_once(' ').unwrap();
    let old: Option<i32> = old.parse().ok();
    let new: Option<i32> = new.parse().ok();
    match (old, new) {
        (Some(a), Some(b)) if b > a => println!("up {}", b - a),
        (Some(a), Some(b)) if b < a => println!("down {}", a - b),
        (Some(_), Some(_)) => println!("same"),
        _ => println!("no data"),
    }
}
`,
  order: prog`
#[derive(Clone, Copy, Debug)]
enum State {
    New,
    Paid,
    Sent,
    Off,
}

impl State {
    fn next(self, event: &str) -> Option<State> {
        match (self, event) {
            (State::New, "pay") => Some(State::Paid),
            (State::Paid, "send") => Some(State::Sent),
            (State::New | State::Paid, "cancel") => Some(State::Off),
            _ => None,
        }
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut state = State::New;
    for event in text.lines() {
        match state.next(event) {
            Some(s) => state = s,
            None => println!("no"),
        }
    }
    println!("{state:?}");
}
`,
}
export default solutions
