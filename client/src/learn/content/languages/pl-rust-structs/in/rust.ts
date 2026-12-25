import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Structs and impl. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rust-sct-method': prog`
impl Rect {
  fn area(&self) -> i32 {  // @call
    self.w * self.h        // @area
  }                        // @back
  fn widen(&mut self, by: i32) { // @call2
    self.w += by;          // @widen
  }
}
let mut r = Rect { w: {=w}, h: {=h} }; // @make
let a = r.area();
r.widen(2);                // @after
`,
    'pl-rust-sct-selves': prog`
impl Order {
  fn price(&self) -> i32 { … }
  fn add(&mut self, k: i32) { … }
  fn send(self) { … }      // @end
}
let mut o = Order { teas: {=n} }; // @make
o.price();                 // @price
o.add({=m});               // @add
o.send();                  // @send
// o.add(1);  refused      @after
`,
    'pl-rust-sct-door': prog`
impl Score {
  pub fn new(n: i32)
      -> Option<Score> {
    if !(0..=100).contains(&n) { // @try
      return None;         // @no
    }
    Some(Score { value: n }) // @yes
  }
  pub fn add(&mut self, k: i32) {
    let v = self.value + k; // @add
    self.value = v.clamp(0, 100); // @add
  }
}
// b.value = 500;  refused @field
// the promise holds       @after
`,
    'pl-rust-sct-drop': prog`
impl Drop for Door {
  fn drop(&mut self) {
    println!("{} closes", self.0);
  }
}
let a = Door({=n}); // @a
let b = Door({=n} + 1); // @b
let c = Door({=n} + 2); // @c
drop(b);                   // @early
// main ends here          @end
// nothing stays open      @after
`,
  },
  syntax: {
    parts: [
      'struct Rect {\n    ',
      ['w: i32,', 'a field: a name and a type'],
      '\n    h: i32,\n}\n\n',
      ['impl Rect {', 'what one can do with it'],
      '\n    fn ',
      ['square(n: i32) -> Self', 'no self: Rect::square(4)'],
      ' {\n        Self { w: n, h: n }\n    }\n    fn ',
      ['area(&self) -> i32', 'with self: r.area()'],
      ' {\n        self.w * self.h\n    }\n}',
    ],
    three: [
      'fn price(',
      ['&self', 'I only look'],
      ') -> i32 { … }\nfn add(',
      ['&mut self', 'I change you'],
      ', k: i32) { … }\nfn send(',
      ['self', 'I take you, and you are gone'],
      ') { … }\nfn color(',
      ['mut self, c: &str) -> Self', 'I take you, and hand you back changed'],
      ' { … }',
    ],
    new: [
      'mod game {\n    pub struct Score {\n        ',
      ['value: i32,', 'no pub: only this module sees it'],
      '\n    }\n    impl Score {\n        ',
      ['pub fn new(n: i32) -> Option<Score>', 'the only way to make one'],
      ' { … }\n        ',
      ['pub fn value(&self) -> i32', 'everyone may read it'],
      ' { self.value }\n    }\n}',
    ],
    impl: [
      ['impl Drop for Door', 'what a Door does at its end'],
      ' {\n    fn ',
      ['drop(&mut self)', 'you never call this yourself'],
      ' { … }\n}\n\n',
      ['drop(door);', 'the function: ends it here and now'],
    ],
  },
  bridge: {},
  labs: {
    rest: {
      code: prog`
struct Rect {
    w: i32,
    h: i32,
}

impl Rect {
    fn area(&self) -> i32 {
        self.w * self.h
    }
}

fn main() {
    let r = Rect { w: 2, h: 3 };
    let big = Rect { w: 10, ..r };
    let new = big.area();
    let old = r.area();
    println!("{new} {old}");
}
`,
      out: '30 6\n',
    },
    builder: {
      code: prog`
struct Pen {
    color: &'static str,
    width: i32,
}

impl Pen {
    fn new() -> Self {
        Pen {
            color: "black",
            width: 1,
        }
    }
    fn color(
        mut self,
        color: &'static str,
    ) -> Self {
        self.color = color;
        self
    }
    fn width(
        mut self,
        width: i32,
    ) -> Self {
        self.width = width;
        self
    }
}

fn main() {
    let pen = Pen::new()
        .color("red")
        .width(3);
    let Pen { color, width } = pen;
    println!("{color} {width}");
}
`,
      out: 'red 3\n',
    },
    cap: {
      code: prog`
struct Score {
    value: i32,
}

impl Score {
    fn add(&mut self, k: i32) {
        let new = self.value + k;
        self.value = new.clamp(0, 100);
    }
}

fn main() {
    let mut s = Score { value: 90 };
    s.add(20);
    s.add(-50);
    println!("{}", s.value);
}
`,
      out: '50\n',
    },
    order: {
      code: prog`
struct Loud(&'static str);

impl Drop for Loud {
    fn drop(&mut self) {
        println!("bye {}", self.0);
    }
}

fn main() {
    {
        let _a = Loud("a");
        let _b = Loud("b");
        println!("in");
    }
    println!("end");
}
`,
      out: 'in\nbye b\nbye a\nend\n',
    },
  },
  breaks: {
    noself: {
      code: prog`
struct Room {
    w: i32,
    h: i32,
}

impl Room {
    fn area(room: &Room) -> i32 {
        room.w * room.h
    }
}

fn main() {
    let r = Room { w: 3, h: 4 };
    println!("{}", r.area());
}
`,
      line: [7, 14],
      kind: 'compile',
      shows: 'error[E0599]: no method named `area` found for struct `Room` in the current scope\n  --> main.rs:14:22\n   |\n 1 | struct Room {\n   | ----------- method `area` not found for this struct\n...\n14 |     println!("{}", r.area());\n   |                      ^^^^ this is an associated function, not a method\n   |\n   = note: found the following associated functions; to be used as methods, functions must have a `self` parameter\nnote: the candidate is defined in an impl for the type `Room`\n  --> main.rs:7:5\n   |\n 7 |     fn area(room: &Room) -> i32 {\n   |     ^^^^^^^^^^^^^^^^^^^^^^^^^^^\nhelp: use associated function syntax instead\n   |\n14 -     println!("{}", r.area());\n14 +     println!("{}", Room::area(&r));\n   |',
      match: 'no method named `area` found',
      why: 'Only a function whose first parameter is self can stand behind a dot. This one is called Room::area(&r).',
      fix: prog`
struct Room {
    w: i32,
    h: i32,
}

impl Room {
    fn area(&self) -> i32 {
        self.w * self.h
    }
}

fn main() {
    let r = Room { w: 3, h: 4 };
    println!("{}", r.area());
}
`,
      out: '12\n',
    },
    counter: {
      code: prog`
struct Steps {
    total: i32,
}

impl Steps {
    fn walk(&self, n: i32) {
        self.total += n;
    }
}

fn main() {
    let mut s = Steps { total: 0 };
    s.walk(5);
    println!("{}", s.total);
}
`,
      line: [6, 7],
      kind: 'compile',
      shows: 'error[E0594]: cannot assign to `self.total`, which is behind a `&` reference\n --> main.rs:7:9\n  |\n7 |         self.total += n;\n  |         ^^^^^^^^^^^^^^^ `self` is a `&` reference, so it cannot be written to\n  |\nhelp: consider changing this to be a mutable reference\n  |\n6 |     fn walk(&mut self, n: i32) {\n  |              +++',
      match: 'which is behind a `&` reference',
      why: 'walk was promised to look only. A method that changes a field needs &mut self.',
      fix: prog`
struct Steps {
    total: i32,
}

impl Steps {
    fn walk(&mut self, n: i32) {
        self.total += n;
    }
}

fn main() {
    let mut s = Steps { total: 0 };
    s.walk(5);
    println!("{}", s.total);
}
`,
      out: '5\n',
    },
    private: {
      code: prog`
mod bank {
    pub struct Account {
        coins: i32,
    }
    impl Account {
        pub fn new(coins: i32) -> Self {
            Account { coins }
        }
        pub fn add(&mut self, n: i32) {
            self.coins += n;
        }
        pub fn coins(&self) -> i32 {
            self.coins
        }
    }
}

fn main() {
    let mut a = bank::Account::new(100);
    a.coins += 50;
    println!("{}", a.coins());
}
`,
      line: [20, 3],
      kind: 'compile',
      shows: 'error[E0616]: field `coins` of struct `Account` is private\n  --> main.rs:20:7\n   |\n20 |     a.coins += 50;\n   |       ^^^^^ private field',
      match: 'field `coins` of struct `Account` is private',
      why: 'The field belongs to the bank. From outside there is a door for this: add.',
      fix: prog`
mod bank {
    pub struct Account {
        coins: i32,
    }
    impl Account {
        pub fn new(coins: i32) -> Self {
            Account { coins }
        }
        pub fn add(&mut self, n: i32) {
            self.coins += n;
        }
        pub fn coins(&self) -> i32 {
            self.coins
        }
    }
}

fn main() {
    let mut a = bank::Account::new(100);
    a.add(50);
    println!("{}", a.coins());
}
`,
      out: '150\n',
    },
    call: {
      code: prog`
struct Loud(&'static str);

impl Drop for Loud {
    fn drop(&mut self) {
        println!("bye {}", self.0);
    }
}

fn main() {
    let t = Loud("tea");
    t.drop();
    println!("end");
}
`,
      line: 11,
      kind: 'compile',
      shows: 'error[E0040]: explicit use of destructor method\n  --> main.rs:11:7\n   |\n11 |     t.drop();\n   |       ^^^^ explicit destructor calls not allowed\n   |\nhelp: consider using `drop` function\n   |\n11 -     t.drop();\n11 +     drop(t);\n   |',
      match: 'explicit use of destructor method',
      why: 'If you called it, it would run once more at the end of t. The function drop(t) takes t, so it runs once.',
      fix: prog`
struct Loud(&'static str);

impl Drop for Loud {
    fn drop(&mut self) {
        println!("bye {}", self.0);
    }
}

fn main() {
    let t = Loud("tea");
    drop(t);
    println!("end");
}
`,
      out: 'bye tea\nend\n',
    },
  },
  arrange: {
    grow: {
      before: 'struct Rect {\n    w: i32,\n    h: i32,\n}\n\nimpl Rect {',
      lines: ['    fn grow({{&mut self|&self}}, by: i32) {', '        self.w += by;', '        self.h = {{self.w|w}} * 2;', '    }'],
      after: '}\n\nfn main() {\n    let mut r = Rect { w: 3, h: 1 };\n    r.grow(2);\n    println!("{} {}", r.w, r.h);\n}',
      out: '5 10\n',
    },
    impl: {
      before: 'struct Door(i32);\n',
      lines: ['impl {{Drop|Clone}} for Door {', '    fn drop({{&mut self|self}}) {', '        println!("door {} closes", self.0);', '    }'],
      after: '}\n\nfn main() {\n    let _d = Door(7);\n    println!("open");\n}',
      out: 'open\ndoor 7 closes\n',
    },
  },
  makes: {
    fits: {
      starter: prog`
struct Sheet {
    w: i32,
    h: i32,
}

impl Sheet {
    fn fits(&self, other: &Sheet) -> bool {
        // your code here
        self.w * self.h < other.w - other.h
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: Vec<i32> = text
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    let a = Sheet { w: n[0], h: n[1] };
    let b = Sheet { w: n[2], h: n[3] };
    println!("{}", if a.fits(&b) { "yes" } else { "no" });
}
`,
      idiom: 'Another way: compare the short sides, then the long sides. min and max find them.',
    },
    purse: {
      starter: prog`
struct Purse {
    coins: i32,
}

impl Purse {
    fn take(&mut self, n: i32) -> bool {
        // your code here
        self.coins = n;
        true
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut purse = Purse { coins: 0 };
    for line in text.lines() {
        let (what, n) = line.split_once(' ').unwrap();
        let n: i32 = n.parse().unwrap();
        if what == "add" {
            purse.coins += n;
        } else if !purse.take(n) {
            println!("no");
        }
    }
    println!("{}", purse.coins);
}
`,
      idiom: '`Result<(), String>` instead of bool could say how much is missing, and could not be overlooked.',
    },
    clock: {
      starter: prog`
mod clock {
    pub struct Clock {
        h: u32,
        m: u32,
    }

    impl Clock {
        pub fn new(h: u32, m: u32) -> Option<Clock> {
            // your code here
            Some(Clock { h, m })
        }

        pub fn add(&mut self, plus: u32) {
            // and here
            self.m += plus;
        }

        pub fn show(&self) -> String {
            // and here
            format!("{}:{}", self.h, self.m)
        }
    }
}

use clock::Clock;

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for line in text.lines() {
        let n: Vec<u32> = line.split(' ').map(|w| w.parse().unwrap()).collect();
        match Clock::new(n[0], n[1]) {
            Some(mut c) => {
                c.add(n[2]);
                println!("{}", c.show());
            }
            None => println!("bad"),
        }
    }
}
`,
      idiom: 'One field with the minutes since midnight would do. Then no wrong pair can even be written.',
    },
    tags: {
      starter: prog`
struct Tag<'a>(&'a str);

impl<'a> Tag<'a> {
    fn new(name: &'a str) -> Self {
        // your code here
        Tag(name)
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut open = Vec::new();
    for word in text.split_whitespace() {
        open.push(Tag::new(word));
    }
    // and here
    println!("{} {}", open.len(), open[0].0);
}
`,
      idiom: 'In real code a function calls itself for each level. The stack then closes them in the right order.',
    },
  },
}
export default pack
