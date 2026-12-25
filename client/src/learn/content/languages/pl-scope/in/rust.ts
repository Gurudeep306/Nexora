import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-scope-blocks': prog`
let mut total = 0;               // @start
for i in 1..={=n} {              // @loop
    let square = i * i;          // @square
    total += square;             // @add
}                                // @close
println!("{total}");             // @done`,
    'pl-scope-global': prog`
static TILL: AtomicI32 =         // @start
    AtomicI32::new(0);
fn sell(price: i32) {            // @call
    TILL.fetch_add(              // @add
        price, Relaxed);
}
// in main
sell({=a});                      // @sale1
sell({=b});                      // @sale2
let till = TILL.load(Relaxed);
println!("{till}");              // @done`,
    'pl-scope-shadow': prog`
let x = {=outer};                // @outer
{
    let x = {=inner};            // @inner
    println!("{x}");             // @use
}                                // @leave
println!("{x}");                 // @after`,
    'pl-scope-life': prog`
static KEPT: AtomicI32 =         // @start
    AtomicI32::new(0);
fn tick() {
    let mut fresh = 0;           // @call
    fresh += 1;
    KEPT.fetch_add(1, Relaxed);  // @inc
    let kept = KEPT.load(Relaxed);
    println!("{fresh} {kept}");
}                                // @ret
// in main
for _ in 0..{=calls} { tick(); } // @done`,
    'pl-scope-lookup': prog`
fn main() {
    let (x, total) = (1, 7);     // @room2
    {
        let (x, w) = (2, 5);     // @room1
        {
            let y = 3;           // @room0
            println!("{}", {=name}); // @start,found,error
        }
    }
}`,
  },
  syntax: {
    blocks: [
      'for ',
      ['i', 'made for the loop, gone after it'],
      ' in 1..=3 ',
      ['{', 'a new room opens'],
      '\n    ',
      ['let square', 'made again in every round'],
      ' = i * i;\n',
      ['}', 'the room closes: square is gone'],
    ],
    globals: [
      ['static TILL', 'outside every function: shared by all'],
      ': ',
      ['AtomicI32', 'a number made for sharing'],
      ' = AtomicI32::new(0);\n\nfn sell(',
      ['price: i32', 'local: one for each call'],
      ') {\n    ',
      ['TILL.fetch_add', 'add to the shared one'],
      '(price, ',
      ['Relaxed', 'no order needed between other values'],
      ');\n}',
    ],
    shadowing: [
      'let mut best = 0;\n{\n    ',
      ['let best', 'with let: a new variable'],
      ' = 9;\n}\n{\n    ',
      ['best', 'without let: the one that exists'],
      ' = 9;\n}',
    ],
    lifetime: [
      'static KEPT: AtomicI32 = AtomicI32::new(',
      ['0', 'set once, before main starts'],
      ');\n\nfn tick() {\n    let mut fresh = ',
      ['0', 'set again at every call'],
      ';\n}',
    ],
    lookup: [
      ['TOTAL', 'found in the file'],
      ' + ',
      ['w', 'found in the function'],
      ' + ',
      ['y', 'found in this block'],
    ],
  },
  bridge: {
    blocks: {
      code: prog`
let mut total = 0;
for i in 1..=3 {
    let square = i * i;
    total += square;
}`,
      rows: {
        end: { code: 'square', look: 'square', means: 'gone', note: 'Gone after the closing brace.' },
        counter: { code: 'i', look: 'i', means: 'gone', note: 'Always gone after the loop.' },
        bare: { code: '{ … }', look: '{}', note: 'It can also hand back a value.' },
      },
    },
    globals: {
      code: prog`
static TILL: AtomicI32 = AtomicI32::new(0);

fn sell(price: i32) {
    TILL.fetch_add(price, Relaxed);
}`,
      rows: {
        make: { code: 'static TILL: AtomicI32', look: 'static atomic', note: 'A plain number may be shared, but not changed.' },
        change: { code: 'TILL.fetch_add(price, Relaxed)', look: 'fetch_add' },
        fixed: { code: 'const MAX: i32 = 9;', look: 'const name: type' },
      },
    },
    shadowing: {
      code: prog`
let x = 10;
{
    let x = 20;
}`,
      rows: {
        inner: { code: 'let x = 20;', look: 'let x', means: 'hides', note: 'Allowed. It hides the outer x.' },
        same: { code: 'let x … let x', look: 'let x twice', means: 'hides', note: 'Allowed as well. The type may even change.' },
        fresh: { code: 'let', look: 'let' },
      },
    },
    lifetime: {
      code: prog`
static KEPT: AtomicI32 = AtomicI32::new(0);

fn tick() {
    let mut fresh = 0;
    fresh += 1;
    KEPT.fetch_add(1, Relaxed);
}`,
      rows: {
        kept: { code: 'static KEPT: AtomicI32', look: 'static atomic', note: 'In the function or outside it.' },
        who: { code: 'whole file', look: 'whole file', note: 'Only the function, when it is written inside it.' },
        freed: { code: '}', look: 'closing brace', means: 'owner', note: 'Freed when the owner\'s room closes.' },
      },
    },
    lookup: {
      code: prog`
let n = 1;
{
    println!("{n}");
    let n = 2;
}`,
      rows: {
        last: { code: 'built-in names', look: 'built-in names' },
        early: { code: 'n', look: 'n', means: 'outer', note: 'Still the outer n.' },
        nobody: { code: 'cannot find value', look: 'cannot find value', note: 'Refused by the compiler.' },
      },
    },
  },
  labs: {
    blocks: {
      code: prog`
fn main() {
    let mut total = 0;
    for i in 1..=3 {
        let square = i * i;
        total += square;
    }
    for i in 10..=11 {           // another i
        total += i;
    }
    println!("{total}");
}
`,
      out: '35\n',
    },
    globals: {
      code: prog`
use std::sync::atomic::{AtomicI32, Ordering::Relaxed};

static TILL: AtomicI32 = AtomicI32::new(0);

fn sell(price: i32) {
    TILL.fetch_add(price, Relaxed);
}

fn refund(price: i32) {
    TILL.fetch_sub(price, Relaxed);
}

fn main() {
    sell(30);
    sell(50);
    refund(30);
    println!("{}", TILL.load(Relaxed));
}
`,
      out: '50\n',
    },
    shadowing: {
      code: prog`
fn main() {
    let mut x = 1;
    println!("{x}");
    {
        x = 5;                   // no let: the outer x
        println!("{x}");
    }
    {
        let x = 9;               // let: a new x
        println!("{x}");
    }
    println!("{x}");
}
`,
      out: '1\n5\n9\n5\n',
    },
    lifetime: {
      code: prog`
use std::sync::atomic::{AtomicI32, Ordering::Relaxed};

static KEPT: AtomicI32 = AtomicI32::new(0);

fn tick() {
    let mut fresh = 0;
    fresh += 1;
    KEPT.fetch_add(1, Relaxed);
    println!("{fresh} {}", KEPT.load(Relaxed));
}

fn main() {
    tick();
    tick();
    tick();
}
`,
      out: '1 1\n1 2\n1 3\n',
    },
    lookup: {
      code: prog`
const X: i32 = 1;

fn f() -> i32 {
    X
}

fn g() {
    const X: i32 = 2;            // a const of g alone
    println!("{} {X}", f());
}

fn main() {
    g();
}
`,
      out: '1 2\n',
      ask: { q: 'g has its own X and calls f, which hands back X. What is printed?' },
    },
  },
  breaks: {
    blocks: {
      code: prog`
fn main() {
    for i in 1..=3 {
        let square = i * i;
        println!("{square}");
    }
    println!("last: {square}");
}
`,
      kind: 'compile',
      line: [3, 6],
      shows: `error[E0425]: cannot find value ${'`'}square${'`'} in this scope`,
      match: 'cannot find value',
      why: 'square ended at the closing brace. The last line asks for a name that no longer exists.',
      fix: prog`
fn main() {
    let mut last = 0;
    for i in 1..=3 {
        last = i * i;
        println!("{last}");
    }
    println!("last: {last}");
}
`,
      out: '1\n4\n9\nlast: 9\n',
    },
    till: {
      code: prog`
static TILL: i32 = 0;

fn sell(price: i32) {
    TILL += price;
}

fn main() {
    sell(30);
    println!("{TILL}");
}
`,
      kind: 'compile',
      line: [1, 4, 9],
      shows: `error[E0594]: cannot assign to immutable static item ${'`'}TILL${'`'}`,
      match: 'cannot assign to immutable static',
      why: 'A plain static never changes. A shared number that changes needs an atomic type.',
      fix: prog`
use std::sync::atomic::{AtomicI32, Ordering::Relaxed};

static TILL: AtomicI32 = AtomicI32::new(0);

fn sell(price: i32) {
    TILL.fetch_add(price, Relaxed);
}

fn main() {
    sell(30);
    println!("{}", TILL.load(Relaxed));
}
`,
      out: '30\n',
    },
    shadowing: {
      code: prog`
fn main() {
    let best = 0;
    let score = 9;
    if score > best {
        let best = score;
        println!("new best {best}");
    }
    println!("best {best}");
}
`,
      kind: 'wrong',
      line: 5,
      shows: 'new best 9\nbest 0\n',
      why: 'The word let makes a second best. It gets the 9 and is gone at the brace.',
      fix: prog`
fn main() {
    let mut best = 0;
    let score = 9;
    if score > best {
        best = score;
        println!("new best {best}");
    }
    println!("best {best}");
}
`,
      out: 'new best 9\nbest 9\n',
    },
    lifetime: {
      code: prog`
fn next_ticket() -> i32 {
    let mut last = 0;
    last += 1;
    last
}

fn main() {
    println!("{}", next_ticket());
    println!("{}", next_ticket());
}
`,
      kind: 'wrong',
      line: 2,
      shows: '1\n1\n',
      why: 'last is a local, so every call starts it at 0 again.',
      fix: prog`
use std::sync::atomic::{AtomicI32, Ordering::Relaxed};

fn next_ticket() -> i32 {
    static LAST: AtomicI32 = AtomicI32::new(0);
    LAST.fetch_add(1, Relaxed) + 1 // fetch_add gives the old value
}

fn main() {
    println!("{}", next_ticket());
    println!("{}", next_ticket());
}
`,
      out: '1\n2\n',
    },
    lookup: {
      code: prog`
fn main() {
    println!("{price}");
    let price = 40;
}
`,
      kind: 'compile',
      line: [2, 3],
      shows: `error[E0425]: cannot find value ${'`'}price${'`'} in this scope`,
      match: 'cannot find value',
      why: 'A name begins at the line that makes it. One line higher it is unknown.',
      fix: prog`
fn main() {
    let price = 40;
    println!("{price}");
}
`,
      out: '40\n',
    },
  },
  arrange: {
    rows: {
      before: prog`
fn main() {`,
      lines: [
        '    let mut total = 0;',
        '    for i in 1..=2 {',
        '        let mut row = 0;',
        '        for j in 1..=3 {',
        '            row += {{i * j|total|i}};',
        '        }',
        '        total += {{row|j|i}};',
        '    }',
        '    println!("{total}");',
      ],
      after: prog`
}
`,
      out: '18\n',
    },
    tickets: {
      before: prog`
use std::sync::atomic::{AtomicI32, Ordering::Relaxed};
`,
      lines: [
        'static LAST: AtomicI32 = AtomicI32::new({{0|1}});',
        'fn next_ticket() -> i32 {',
        '    LAST.{{fetch_add|store}}(1, Relaxed);',
        '    LAST.load(Relaxed)',
        '}',
      ],
      free: [[0, 1]],
      after: prog`
fn main() {
    for _ in 0..3 {
        println!("{}", next_ticket());
    }
}
`,
      out: '1\n2\n3\n',
    },
  },
  makes: {
    add: {
      starter: prog`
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
      idiom: 'Rust programs would write `let total: i32 = numbers.sum();` and share nothing.',
    },
    best: {
      starter: prog`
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
      idiom: '`numbers.max()` does it, and hands back an `Option` for an empty list.',
    },
    highest: {
      starter: prog`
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
      idiom: '`fetch_max` keeps the larger one in a single step.',
    },
    marks: {
      starter: prog`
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
      idiom: '`let sum: i32 = line.split_whitespace().map(...).sum();` needs no `mut` at all.',
    },
    limit: {
      starter: prog`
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
      idiom: 'Shadowing with `let` is everyday Rust.',
    },
  },
  questions: {
    'sc-glob-python': { answer: 2, explain: 'A plain static cannot change. An atomic such as AtomicI32 can, safely.' },
    'sc-sh-out': { code: prog`
let x = 1;
{
    let mut x = 2;
    x += 10;
}
println!("{x}");` },
    'sc-sh-rust': { options: ['`best = 9;`', '`let best = 9;`', '`let mut best = 9;`'], answer: 0, miss: ['', 'let makes a new best, which hides the outer one.', 'let makes a new best, whether it may change or not.'], explain: 'No let in front, so it is the variable that already exists. It must have been made with let mut.' },
    'sc-look-lexical': { explain: 'f was written where X is 1, so that is the X it sees. The X inside g belongs to g alone.', code: prog`
const X: i32 = 1;

fn f() -> i32 { X }
fn g() -> i32 {
    const X: i32 = 2;
    f() + X - 2
}

fn main() {
    println!("{}", g());
}` },
    'sc-life-gc': { answer: 2, explain: 'The owner frees its data when its room ends. The compiler puts that in for you.' },
  },
}
export default pack
