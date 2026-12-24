import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Enums and match. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rust-enm-data': prog`
enum Shape {
  Circle(i32),
  Rect { w: i32, h: i32 },
  Dot,
}
// a, b and c are made     @make
let area = match s {       // @match
  Shape::Circle(r) =>
    3 * r * r,             // @circle
  Shape::Rect { w, h } =>
    w * h,                 // @rect
  Shape::Dot => 0,         // @dot
};
// one arm for each        @after
`,
    'pl-rust-enm-cases': prog`
enum Lamp {
  Red, Yellow, Green,
  // {=c}                  @add
}
let say = match lamp {
  Lamp::Red => "stop",     // @red
  Lamp::Yellow => "wait",  // @yellow
  Lamp::Green => "go",     // @green
  // Lamp::{=c} => …       @fix
};
// a complete list         @after
`,
    'pl-rust-enm-patterns': prog`
let word = match {=n} {    // @start
  0 => "none",             // @zero
  1 | 2 => "few",          // @two
  3..=9 => "some",         // @range
  x if x % 2 == 0
    => "even",             // @guard
  _ => "other",            // @rest
};
println!("{word}");        // @after
`,
    'pl-rust-enm-state': prog`
let mut s = State::New;    // @start
// for each event:
s = match (s, event) {
  (New, "pay") => Paid,    // @pay
  (Paid, "send") => Sent,  // @send
  (New | Paid, "cancel")
    => Off,                // @cancel
  (same, _) => same,       // @other
};
// always exactly one      @after
`,
  },
  syntax: {
    variants: [
      'enum Shape {\n    ',
      ['Dot,', 'only a name'],
      '\n    ',
      ['Circle(i32),', 'with a value in it'],
      '\n    ',
      ['Rect { w: i32, h: i32 },', 'with named fields'],
      '\n}\n\nlet s = ',
      ['Shape::Circle(2)', 'type, two colons, variant'],
      ';',
    ],
    match: [
      'let say = ',
      ['match lamp {', 'what is it?'],
      '\n    ',
      ['Lamp::Red => "stop",', 'if it is this, then that'],
      '\n    ',
      ['Lamp::Yellow | Lamp::Green', 'two cases, one arm'],
      ' => "drive",\n};\n',
      ['if let Lamp::Red = lamp', 'when only one case matters'],
      ' { … }',
    ],
    kinds: [
      'match x {\n    ',
      ['1 | 2', 'this or that'],
      ' => …,\n    ',
      ['3..=9', 'a range, 9 included'],
      ' => …,\n    ',
      ['n if n % 2 == 0', 'any, but only if the question says yes'],
      ' => …,\n    ',
      ['_', 'whatever is left'],
      ' => …,\n}\nmatch v.as_slice() {\n    ',
      ['[first, .., last]', 'a list with at least two'],
      ' => …,\n    _ => …,\n}',
    ],
    pair: [
      ['#[derive(Clone, Copy, Debug)]', 'may be copied, and printed with {:?}'],
      '\nenum State { New, Paid, Sent }\n\nmatch ',
      ['(state, event)', 'both at once, as a pair'],
      ' {\n    ',
      ['(State::New, "pay") => State::Paid,', 'one allowed move'],
      '\n    ',
      ['(same, _) => same,', 'everything else changes nothing'],
      '\n}',
    ],
  },
  bridge: {},
  labs: {
    lend: {
      code: prog`
#[derive(Debug)]
enum Msg {
    Text(String),
    Quit,
}

fn main() {
    let m = Msg::Text("hi".to_string());
    match &m {
        Msg::Text(t) => {
            let n = t.len();
            println!("{n} letters");
        }
        Msg::Quit => println!("bye"),
    }
    println!("{:?} {:?}", m, Msg::Quit);
}
`,
      out: '2 letters\nText("hi") Quit\n',
    },
    count: {
      code: prog`
enum Coin {
    Gold(i32),
    Tin,
}

fn main() {
    let coins = [
        Coin::Gold(5),
        Coin::Tin,
        Coin::Gold(2),
        Coin::Tin,
    ];
    let mut sum = 0;
    for c in &coins {
        if let Coin::Gold(n) = c {
            sum += n;
        }
    }
    println!("{sum}");
}
`,
      out: '7\n',
    },
    ends: {
      code: prog`
fn show(v: &[i32]) {
    match v {
        [first, .., last] => {
            println!("{first} {last}");
        }
        _ => println!("short"),
    }
}

fn main() {
    show(&[4, 5, 6]);
    show(&[7]);
}
`,
      out: '4 6\nshort\n',
    },
    gate: {
      code: prog`
#[derive(Clone, Copy)]
enum Gate {
    Locked,
    Open,
}

fn main() {
    let mut gate = Gate::Locked;
    let mut through = 0;
    for event in "cppc".chars() {
        gate = match (gate, event) {
            (Gate::Locked, 'c') => {
                Gate::Open
            }
            (Gate::Open, 'p') => {
                through += 1;
                Gate::Locked
            }
            (same, _) => same,
        };
    }
    println!("{through}");
}
`,
      out: '1\n',
    },
  },
  breaks: {
    field: {
      code: prog`
enum Shape {
    Circle { r: i32 },
    Dot,
}

fn main() {
    let shapes = [Shape::Dot, Shape::Circle { r: 2 }];
    println!("{}", shapes[1].r);
}
`,
      line: 8,
      kind: 'compile',
      shows: 'error[E0609]: no field `r` on type `Shape`\n --> main.rs:8:30\n  |\n8 |     println!("{}", shapes[1].r);\n  |                              ^ unknown field',
      match: 'no field `r` on type `Shape`',
      why: 'A Shape need not be a circle, and a dot has no r. First find out which one it is.',
      fix: prog`
enum Shape {
    Circle { r: i32 },
    Dot,
}

fn main() {
    let shapes = [Shape::Dot, Shape::Circle { r: 2 }];
    if let Shape::Circle { r } = &shapes[1] {
        println!("{r}");
    }
}
`,
      out: '2\n',
    },
    missing: {
      code: prog`
enum Lamp {
    Red,
    Yellow,
    Green,
}

fn main() {
    for lamp in [Lamp::Red, Lamp::Yellow, Lamp::Green] {
        let say = match lamp {
            Lamp::Red => "stop",
            Lamp::Green => "go",
        };
        println!("{say}");
    }
}
`,
      line: [9, 10],
      kind: 'compile',
      shows: 'error[E0004]: non-exhaustive patterns: `Lamp::Yellow` not covered\n  --> main.rs:9:25\n   |\n 9 |         let say = match lamp {\n   |                         ^^^^ pattern `Lamp::Yellow` not covered\n   |\nnote: `Lamp` defined here\n  --> main.rs:1:6\n   |\n 1 | enum Lamp {\n   |      ^^^^\n 2 |     Red,\n 3 |     Yellow,\n   |     ------ not covered\n   = note: the matched value is of type `Lamp`\nhelp: ensure that all possible cases are being handled by adding a match arm with a wildcard pattern or an explicit pattern as shown\n   |\n11 ~             Lamp::Green => "go",\n12 ~             Lamp::Yellow => todo!(),\n   |',
      match: 'non-exhaustive patterns',
      why: 'What should it say at Yellow? The compiler names the case that has no arm.',
      fix: prog`
enum Lamp {
    Red,
    Yellow,
    Green,
}

fn main() {
    for lamp in [Lamp::Red, Lamp::Yellow, Lamp::Green] {
        let say = match lamp {
            Lamp::Red => "stop",
            Lamp::Yellow => "wait",
            Lamp::Green => "go",
        };
        println!("{say}");
    }
}
`,
      out: 'stop\nwait\ngo\n',
    },
    great: {
      code: prog`
fn main() {
    let mark = 91;
    let word = match mark {
        n if n >= 40 => "pass",
        n if n >= 80 => "great",
        _ => "again",
    };
    println!("{word}");
}
`,
      line: [4, 5],
      kind: 'wrong',
      shows: 'pass\n',
      why: '91 is above 40 too, and that arm comes first. Ask the strictest question at the top.',
      fix: prog`
fn main() {
    let mark = 91;
    let word = match mark {
        n if n >= 80 => "great",
        n if n >= 40 => "pass",
        _ => "again",
    };
    println!("{word}");
}
`,
      out: 'great\n',
    },
    take: {
      code: prog`
enum State {
    Draft(String),
    Done(String),
}

struct Post {
    state: State,
}

impl Post {
    fn finish(&mut self) {
        self.state = match self.state {
            State::Draft(t) => State::Done(t),
            done => done,
        };
    }
}

fn main() {
    let mut p = Post {
        state: State::Draft("hello".to_string()),
    };
    p.finish();
    if let State::Done(t) = &p.state {
        println!("done: {t}");
    }
}
`,
      line: [12, 13],
      kind: 'compile',
      shows: 'error[E0507]: cannot move out of `self.state` as enum variant `Draft` which is behind a mutable reference\n  --> main.rs:12:28\n   |\n12 |         self.state = match self.state {\n   |                            ^^^^^^^^^^\n13 |             State::Draft(t) => State::Done(t),\n   |                          - data moved here\n14 |             done => done,\n   |             ---- ...and here\n   |\n   = note: move occurs because these variables have types that don\'t implement the `Copy` trait\nhelp: consider borrowing here\n   |\n12 |         self.state = match &self.state {\n   |                            +',
      match: 'which is behind a mutable reference',
      why: 'The text cannot be taken out and leave a hole in p. mem::replace puts something in its place first.',
      fix: prog`
use std::mem;

enum State {
    Draft(String),
    Done(String),
}

struct Post {
    state: State,
}

impl Post {
    fn finish(&mut self) {
        let empty = State::Draft(String::new());
        self.state = match mem::replace(&mut self.state, empty) {
            State::Draft(t) => State::Done(t),
            done => done,
        };
    }
}

fn main() {
    let mut p = Post {
        state: State::Draft("hello".to_string()),
    };
    p.finish();
    if let State::Done(t) = &p.state {
        println!("done: {t}");
    }
}
`,
      out: 'done: hello\n',
    },
  },
  arrange: {
    light: {
      before: '#[derive(Clone, Copy, Debug)]\nenum Lamp {\n    Red,\n    Yellow,\n    Green,\n}\n\nimpl Lamp {\n    fn next(self) -> Lamp {\n        match self {\n            Lamp::Red => Lamp::Green,\n            Lamp::Green => Lamp::Yellow,\n            Lamp::Yellow => Lamp::Red,\n        }\n    }\n}\n\nfn main() {',
      lines: ['    let mut lamp = Lamp::Red;', '    for _ in 0..{{2|1}} {', '        lamp = {{lamp.next()|Lamp::next()}};', '        println!("{lamp:?}");', '    }'],
      after: '}',
      out: 'Green\nYellow\n',
    },
    grade: {
      before: 'fn word(mark: u32) -> &\'static str {',
      lines: ['    match mark {', '        80.. => "great",', '        {{40..|..40}} => "pass",', '        {{_|0}} => "again",', '    }'],
      after: '}\n\nfn main() {\n    println!("{} {} {}", word(91), word(50), word(7));\n}',
      out: 'great pass again\n',
    },
  },
  makes: {
    area: {
      starter: prog`
enum Shape {
    Circle(i32),
    Rect { w: i32, h: i32 },
    Dot,
}

impl Shape {
    fn area(&self) -> i32 {
        // your code here
        match self {
            Shape::Circle(r) => *r,
            Shape::Rect { w, h } => w - h,
            Shape::Dot => 1,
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
      idiom: 'With `use Shape::*;` inside the function, the arms become shorter: `Circle(r) => …`.',
    },
    calc: {
      starter: prog`
enum Op {
    Add,
    Sub,
    Mul,
    Div,
}

fn apply(op: Op, a: i32, b: i32) -> Option<i32> {
    // your code here
    match op {
        Op::Add => Some(a + b),
        Op::Sub | Op::Mul | Op::Div => Some(0),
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
      idiom: '`a.checked_div(b)` is this Option already, and also catches the one overflow a division can have.',
    },
    price: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (old, new) = text.trim().split_once(' ').unwrap();
    let old: Option<i32> = old.parse().ok();
    let new: Option<i32> = new.parse().ok();
    // your code here
    println!("{old:?} {new:?}");
}
`,
      idiom: '`b.cmp(&a)` gives Less, Equal or Greater: an enum, made for a match without guards.',
    },
    order: {
      starter: prog`
#[derive(Clone, Copy, Debug)]
enum State {
    New,
    Paid,
    Sent,
    Off,
}

impl State {
    fn next(self, event: &str) -> Option<State> {
        // your code here
        match event {
            "pay" => Some(State::New),
            "send" => Some(State::Paid),
            "cancel" => Some(State::Sent),
            _ => Some(State::Off),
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
      idiom: 'Make the events an enum as well. Then a spelling mistake in an event does not compile.',
    },
  },
}
export default pack
