import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Traits. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rust-tra-define': prog`
trait Price {
  fn price(&self) -> i32;
}
impl Price for Tea {
  … self.cups * 10         // @one
}
impl Price for Book {
  … 50 + self.pages / 10   // @two
}
let t = Tea { cups: {=c} }; // @tea
let b = Book { pages: {=p} }; // @book
sum += t.price();          // @add
sum += b.price();          // @after
`,
    'pl-rust-tra-default': prog`
trait Greet {
  fn name(&self) -> String;
  fn hello(&self) -> String { // @call
    format!("Hi, {}",      // @hello
      self.name())         // @name
  }
}
impl Greet for Person { … } // @start
impl Greet for Robot {
  fn name(&self) … { … }
  fn hello(&self) … { … }  // @own
}
// fill in what differs    @after
`,
    'pl-rust-tra-derive': prog`
#[derive(PartialEq, PartialOrd)]
struct Version {
  major: u32,
  minor: u32,
  patch: u32,
}
// a and b are versions    @make
println!("{}", a < b);     // @cmp
// first field first       @after
`,
    'pl-rust-tra-std': prog`
impl Iterator for Down {
  type Item = i32;
  fn next(&mut self) … {
    if self.left == 0 {
      return None;         // @none
    }
    self.left -= 1;        // @some
    Some(self.left + 1)    // @some
  }
}
let d = Down { left: {=n} }; // @make
let sum: i32 = d.sum();    // @sum
println!("{sum}");         // @after
`,
  },
  syntax: {
    promise: [
      'trait Price {\n    ',
      ['fn price(&self) -> i32;', 'a promise: no body, only a semicolon'],
      '\n}\n\nimpl ',
      ['Price for Tea', 'this trait, for this type'],
      ' {\n    fn price(&self) -> i32 {\n        ',
      ['self.0 * 10', 'how Tea keeps it'],
      '\n    }\n}',
    ],
    body: [
      'trait Greet {\n    ',
      ['fn name(&self) -> String;', 'each type has to write this'],
      '\n    fn hello(&self) -> String {\n        ',
      ['format!("Hi, {}", self.name())', 'ready-made: used unless a type has its own'],
      '\n    }\n}\n\nimpl Greet for Person {\n    ',
      ['fn name(&self) -> String { … }', 'enough: hello is there too'],
      '\n}',
    ],
    list: [
      '#[derive(',
      ['Debug', 'print with {:?}'],
      ', ',
      ['Clone, Copy', 'copy it'],
      ', ',
      ['PartialEq, Eq', 'compare with =='],
      ', ',
      ['PartialOrd, Ord', '<, sort and max'],
      ', ',
      ['Hash', 'use it as a key'],
      ', ',
      ['Default', 'a value to begin with'],
      ')]\nstruct Point { x: i32, y: i32 }',
    ],
    signs: [
      ['impl fmt::Display for T', 'for println!("{x}") and to_string()'],
      ' { … }\n',
      ['impl Add for T', 'for a + b'],
      ' { … }\n',
      ['impl From<A> for T', 'for T::from(a) and a.into()'],
      ' { … }\n',
      ['impl Iterator for T', 'for loops, map, sum and more'],
      ' { … }\n',
      ['impl Drop for T', 'for the end of a value'],
      ' { … }',
    ],
  },
  bridge: {},
  labs: {
    i32: {
      code: prog`
trait Double {
    fn double(&self) -> i32;
}

impl Double for i32 {
    fn double(&self) -> i32 {
        self * 2
    }
}

fn main() {
    let n = 5.double().double();
    println!("{n}");
}
`,
      out: '20\n',
    },
    through: {
      code: prog`
trait Num {
    fn n(&self) -> i32;
    fn twice(&self) -> i32 {
        self.n() * 2
    }
}

struct A;
struct B;

impl Num for A {
    fn n(&self) -> i32 {
        1
    }
}

impl Num for B {
    fn n(&self) -> i32 {
        5
    }
}

fn main() {
    let a = A.twice();
    let b = B.twice();
    println!("{a} {b}");
}
`,
      out: '2 10\n',
    },
    sort: {
      code: prog`
#[derive(PartialEq, Eq, PartialOrd, Ord)]
struct Person {
    age: u32,
    name: &'static str,
}

fn main() {
    let mut all = [
        Person { age: 30, name: "Om" },
        Person { age: 41, name: "Asha" },
        Person { age: 9, name: "Zoya" },
    ];
    all.sort();
    let first = &all[0];
    print!("{} ", first.name);
    println!("{}", first.age);
}
`,
      out: 'Zoya 9\n',
    },
    from: {
      code: prog`
struct Meter(i32);
struct Cm(i32);

impl From<Meter> for Cm {
    fn from(m: Meter) -> Self {
        Cm(m.0 * 100)
    }
}

fn main() {
    let c: Cm = Meter(2).into();
    println!("{}", c.0);
}
`,
      out: '200\n',
    },
  },
  breaks: {
    missing: {
      code: prog`
trait Price {
    fn price(&self) -> i32;
}

struct Pen;

impl Price for Pen {}

fn main() {
    println!("{}", Pen.price());
}
`,
      line: [7, 2],
      kind: 'compile',
      shows: 'error[E0046]: not all trait items implemented, missing: `price`\n --> main.rs:7:1\n  |\n2 |     fn price(&self) -> i32;\n  |     ----------------------- `price` from trait\n...\n7 | impl Price for Pen {}\n  | ^^^^^^^^^^^^^^^^^^ missing `price` in implementation',
      match: 'not all trait items implemented',
      why: 'The impl promises a price and does not say which. The body of the method is still to be written.',
      fix: prog`
trait Price {
    fn price(&self) -> i32;
}

struct Pen;

impl Price for Pen {
    fn price(&self) -> i32 {
        15
    }
}

fn main() {
    println!("{}", Pen.price());
}
`,
      out: '15\n',
    },
    typo: {
      code: prog`
trait Greet {
    fn hello(&self) -> String {
        "Hi".to_string()
    }
}

struct Robot;

impl Greet for Robot {
    fn helo(&self) -> String {
        "BEEP".to_string()
    }
}

fn main() {
    println!("{}", Robot.hello());
}
`,
      line: 10,
      kind: 'compile',
      shows: 'error[E0407]: method `helo` is not a member of trait `Greet`\n  --> main.rs:10:5\n   |\n10 |       fn helo(&self) -> String {\n   |       ^  ---- help: there is an associated function with a similar name: `hello`\n   |  _____|\n   | |\n11 | |         "BEEP".to_string()\n12 | |     }\n   | |_____^ not a member of trait `Greet`',
      match: 'is not a member of trait',
      why: 'The trait knows no helo. Because an impl may hold only what the trait names, the slip is found at once.',
      fix: prog`
trait Greet {
    fn hello(&self) -> String {
        "Hi".to_string()
    }
}

struct Robot;

impl Greet for Robot {
    fn hello(&self) -> String {
        "BEEP".to_string()
    }
}

fn main() {
    println!("{}", Robot.hello());
}
`,
      out: 'BEEP\n',
    },
    equal: {
      code: prog`
#[derive(Clone)]
struct Point {
    x: i32,
    y: i32,
}

fn main() {
    let a = Point { x: 1, y: 2 };
    let b = a.clone();
    println!("{}", a == b);
    println!("{} {}", b.x, b.y);
}
`,
      line: [10, 1],
      kind: 'compile',
      shows: 'error[E0369]: binary operation `==` cannot be applied to type `Point`\n  --> main.rs:10:22\n   |\n10 |     println!("{}", a == b);\n   |                    - ^^ - Point\n   |                    |\n   |                    Point\n   |\nnote: an implementation of `PartialEq` might be missing for `Point`\n  --> main.rs:2:1\n   |\n 2 | struct Point {\n   | ^^^^^^^^^^^^ must implement `PartialEq`\nhelp: consider annotating `Point` with `#[derive(PartialEq)]`\n   |\n 2 + #[derive(PartialEq)]\n 3 | struct Point {\n   |',
      match: 'binary operation `==` cannot be applied',
      why: 'Nobody has said when two points are equal. derive(PartialEq) says: when all fields are.',
      fix: prog`
#[derive(Clone, PartialEq)]
struct Point {
    x: i32,
    y: i32,
}

fn main() {
    let a = Point { x: 1, y: 2 };
    let b = a.clone();
    println!("{}", a == b);
    println!("{} {}", b.x, b.y);
}
`,
      out: 'true\n1 2\n',
    },
    print: {
      code: prog`
struct Money(i32);

fn main() {
    let m = Money(12);
    println!("{m}");
    println!("{}", m.0);
}
`,
      line: [5, 1],
      kind: 'compile',
      shows: 'error[E0277]: `Money` doesn\'t implement `std::fmt::Display`\n --> main.rs:5:15\n  |\n5 |     println!("{m}");\n  |               ^^^ `Money` cannot be formatted with the default formatter\n  |\nhelp: the trait `std::fmt::Display` is not implemented for `Money`\n --> main.rs:1:1\n  |\n1 | struct Money(i32);\n  | ^^^^^^^^^^^^\n  = note: in format strings you may be able to use `{:?}` (or {:#?} for pretty-print) instead',
      match: 'implement `std::fmt::Display`',
      why: '{} is for people, and only you know how your type should look to them. Implement Display.',
      fix: prog`
use std::fmt;

struct Money(i32);

impl fmt::Display for Money {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{} rupees", self.0)
    }
}

fn main() {
    let m = Money(12);
    println!("{m}");
    println!("{}", m.0);
}
`,
      out: '12 rupees\n12\n',
    },
  },
  arrange: {
    impl: {
      before: 'trait Sound {\n    fn sound(&self) -> String;\n    fn loud(&self) -> String {\n        self.sound().to_uppercase()\n    }\n}\n\nstruct Cat;\n',
      lines: ['impl {{Sound for Cat|Cat for Sound}} {', '    fn {{sound|loud}}(&self) -> String {', '        String::from("meow")', '    }'],
      after: '}\n\nfn main() {\n    println!("{}", Cat.loud());\n}',
      out: 'MEOW\n',
    },
    next: {
      before: 'struct Down(i32);\n\nimpl Iterator for Down {\n    type Item = i32;',
      lines: ['    fn next({{&mut self|&self}}) -> Option<i32> {', '        if self.0 == 0 {', '            return {{None|Some(0)}};', '        }', '        self.0 -= 1;', '        Some(self.0 + 1)', '    }'],
      after: '}\n\nfn main() {\n    let v: Vec<i32> = Down(3).take(9).collect();\n    println!("{v:?}");\n}',
      out: '[3, 2, 1]\n',
    },
  },
  makes: {
    bill: {
      starter: prog`
trait Price {
    fn price(&self) -> i32;
}

struct Tea(i32);
struct Book(i32);

impl Price for Tea {
    fn price(&self) -> i32 {
        // your code here
        self.0
    }
}

impl Price for Book {
    fn price(&self) -> i32 {
        // and here
        self.0
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut sum = 0;
    for line in text.lines() {
        let (what, n) = line.split_once(' ').unwrap();
        let n = n.parse().unwrap();
        sum += if what == "tea" {
            Tea(n).price()
        } else {
            Book(n).price()
        };
    }
    println!("{sum}");
}
`,
      idiom: 'With `Box<dyn Price>`, teas and books fit into one list. The chapter on trait objects shows how.',
    },
    frame: {
      starter: prog`
trait Show {
    fn text(&self) -> String;

    fn framed(&self) -> String {
        // your code here
        self.text()
    }
}

struct Word(String);
struct Num(i32);

impl Show for Word {
    fn text(&self) -> String {
        self.0.clone()
    }
}

impl Show for Num {
    fn text(&self) -> String {
        self.0.to_string()
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for line in text.lines() {
        match line.parse::<i32>() {
            Ok(n) => println!("{}", Num(n).framed()),
            Err(_) => println!("{}", Word(line.to_string()).framed()),
        }
    }
}
`,
      idiom: '`{:=^1$}` in format! can pad with = signs, but repeat says plainly what you mean.',
    },
    newest: {
      starter: prog`
struct Version {
    major: u32,
    minor: u32,
    patch: u32,
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let all: Vec<Version> = text
        .split_whitespace()
        .map(|w| {
            let n: Vec<u32> = w.split('.').map(|p| p.parse().unwrap()).collect();
            Version {
                major: n[0],
                minor: n[1],
                patch: n[2],
            }
        })
        .collect();
    // your code here
    let best = &all[0];
    println!("{}.{}.{} ?", best.major, best.minor, best.patch);
}
`,
      idiom: 'The `semver` crate does this for real versions, with their extra rules such as `1.0.0-beta`.',
    },
    money: {
      starter: prog`
use std::fmt;
use std::ops::Add;

struct Money {
    r: i32,
    p: i32,
}

impl Add for Money {
    type Output = Money;
    fn add(self, other: Money) -> Money {
        // your code here
        other
    }
}

impl fmt::Display for Money {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        // and here
        write!(f, "{} {}", self.r, self.p)
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut sum = Money { r: 0, p: 0 };
    for line in text.lines() {
        let (r, p) = line.split_once(' ').unwrap();
        sum = sum
            + Money {
                r: r.parse().unwrap(),
                p: p.parse().unwrap(),
            };
    }
    println!("{sum}");
}
`,
      idiom: 'Keep only the paise in one field. Then add is a single +, and the parts are made when printing.',
    },
  },
}
export default pack
