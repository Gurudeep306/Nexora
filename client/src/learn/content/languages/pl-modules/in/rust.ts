import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Modules in Rust: mod, pub and use. Outputs and messages are recorded from real runs. */
const PRICES = prog`
fn tax(amount: i32) -> i32 {
    amount * 5 / 100
}

pub fn total(price: i32, quantity: i32) -> i32 {
    let amount = price * quantity;
    amount + tax(amount)
}
`
const BUILD = 'rustc --edition 2021 main.rs -o shop'

const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-mod-split': {
      code: prog`
// main.rs, all in one file    @start
fn tax(amount: i32) -> i32 {
  amount * 5 / 100
}
fn total(price: i32,
         n: i32) -> i32 {
  let amount = price * n;
  amount + tax(amount)
}
fn show(amount: i32) {
  println!("to pay: {amount}");
}
fn main() {
  let amount = total({=price}, 3);
  show(amount);
}
@@ total
// main.rs
mod prices;                    // @join
mod report;
let amount =                   // @call
  prices::total({=price}, 3);  // @call
report::show(amount);          // @print

// prices.rs
pub fn total(price: i32,       // @total
             n: i32) -> i32 {  // @total
  let amount = price * n;
  amount + tax(amount)         // @add
}
fn tax(amount: i32) -> i32 {   // @tax
  amount * 5 / 100             // @later
}

// report.rs
pub fn show(amount: i32) {     // @show
  println!("to pay: {amount}");
}
`,
      words: { main: 'main.rs', prices: 'prices.rs', report: 'report.rs', start: 'main' },
    },
    'pl-mod-door': {
      code: prog`
// prices.rs                           @start
fn tax(amount: i32) -> i32 {        // @inner
  amount * 5 / 100
}
pub fn total(amount: i32) -> i32 {
  amount + tax(amount)
}

// main.rs
mod prices;                         // @open
let pay = prices::total({=price});  // @back
let t = prices::tax({=price});      // @closed
@@ free
// prices.rs
fn vat(amount: i32) -> i32 {  // @free
  amount * 5 / 100
}
pub fn total(amount: i32) -> i32 {
  amount + vat(amount)
}

// main.rs
mod prices;
let pay = prices::total({=price});
`,
      words: { main: 'main.rs', prices: 'prices.rs', start: 'main', tax: 'tax', newTax: 'vat' },
    },
    'pl-mod-build': {
      code: prog`
// main.rs and prices.rs          @start
mod prices;     // in main.rs  // @one
cargo build                    // @two,join

// prices.rs was changed          @change
cargo build                    // @again
./shop                         // @done
`,
      words: { main: 'main.rs', prices: 'prices.rs', mainOut: 'the crate', exe: 'shop' },
    },
    'pl-mod-circle': {
      code: prog`
// main.rs
println!("{}", cart::pay());  // @start

// cart.rs
use crate::offers;            // @there
pub fn price() -> i32 { 200 }
pub fn pay() -> i32 {
  price() - offers::offer()
}
@@ back
// offers.rs
use crate::cart;               // @back,stuck
pub fn offer() -> i32 {
  cart::price() / 10
}

// cart.rs
pub fn price() -> i32 { 200 }  // @look
@@ move
// prices.rs
pub fn price() -> i32 { 200 }  // @move,done

// cart.rs
use crate::offers;
use crate::prices;
pub fn pay() -> i32 {
  prices::price()
    - offers::offer()
}

// offers.rs
use crate::prices;
pub fn offer() -> i32 {
  prices::price() / 10
}
`,
      words: { main: 'main.rs', cart: 'cart.rs', offers: 'offers.rs', prices: 'prices.rs', stuck: 'It builds, but neither file can be used or tested without the other.' },
    },
  },
  syntax: {
    import: [
      ['mod', 'this program has a module, in its own file'],
      ' ',
      ['prices', 'look for prices.rs beside this file'],
      ';\n\n',
      ['prices::', 'go into that module'],
      ['total(40, 3)', 'and use its function'],
    ],
    public: [
      ['pub', 'other modules may use it'],
      ' fn total(amount: i32) -> i32 {\n    amount + tax(amount)\n}\n\n',
      ['fn tax(amount: i32) -> i32 {', 'no pub: for this module and those inside it'],
      '\n    amount * 5 / 100\n}',
    ],
    tie: [
      ['mod prices;', 'once, in main.rs: the file becomes part of the crate'],
      '\n\n',
      ['use', 'a shorter name, nothing is loaded'],
      ' ',
      ['crate::', 'start at the top of this crate'],
      ['prices::total', 'module, then name'],
      ';',
    ],
    folder: [
      ['mod shop;', 'in main.rs: look for shop.rs'],
      '\n\n',
      ['pub mod prices;', 'in shop.rs: look for shop/prices.rs'],
      '\n\n',
      ['shop::prices::total(40, 3)', 'the path follows the folders'],
    ],
  },
  bridge: {
    import: {
      code: 'mod prices;\nuse std::collections::HashMap;\n\nprintln!("{}", prices::total(40, 3));',
      rows: {
        one: { code: 'mod prices;', look: 'mod', note: 'Written once, in the main file. Other files then say `use crate::prices;`.' },
        ready: { code: 'use std::collections::HashMap;', look: 'use' },
        call: { code: 'prices::total(40, 3)', look: '::' },
        unused: { code: 'a warning', look: 'warning' },
      },
    },
    public: {
      code: 'pub fn total(amount: i32) -> i32 {\n    amount + tax(amount)\n}\n\nfn tax(amount: i32) -> i32 {\n    amount * 5 / 100\n}',
      rows: {
        open: { code: 'pub fn total(…)', look: 'pub' },
        closed: { code: 'fn tax(…)', look: 'fn' },
        nothing: { code: 'closed', look: 'closed' },
        breach: { code: 'refused', look: 'refused' },
      },
    },
    build: {
      code: 'cargo run',
      rows: {
        run: { code: 'cargo run', look: 'cargo' },
        unit: { code: 'one crate', look: 'crate', note: 'Parts that did not change are reused from last time.' },
        late: { code: 'when compiling', look: 'compile' },
      },
    },
    outside: {
      code: '# Cargo.toml\n[package]\nname = "shop"\n\n[dependencies]\nrand = "0.9"',
      rows: {
        list: { code: 'Cargo.toml', look: 'Cargo.toml' },
        get: { code: 'cargo add rand', look: 'cargo add' },
        shelf: { code: 'crates.io', look: 'crates.io' },
        tests: { code: 'in the same file, and tests/', look: 'inside' },
      },
    },
  },
  labs: {
    ready: {
      code: prog`
fn main() {
    let far = f64::hypot(3.0, 4.0);    // ready-made: std is always there
    println!("distance {far}");
}
`,
      out: 'distance 5\n',
    },
    ids: {
      code: prog`
// ---- the module: one counter, one function ----
mod ids {
    use std::sync::atomic::{AtomicU32, Ordering};

    static LAST: AtomicU32 = AtomicU32::new(0);

    pub fn next() -> u32 {
        LAST.fetch_add(1, Ordering::Relaxed) + 1
    }
}

// ---- main ----
fn main() {
    println!("order {}", ids::next());
    println!("user {}", ids::next());
    println!("order {}", ids::next());
}
`,
      out: 'order 1\nuser 2\norder 3\n',
    },
    before: {
      code: prog`
fn set_up() {
    println!("ready");
}

fn main() {
    println!("main starts");
    set_up();
}
`,
      out: 'main starts\nready\n',
      ask: { answer: 1, miss: ['set_up is only made there. Nobody has called it yet.', ''], why: 'Rust runs none of your code before main. set_up is higher in the file, but it runs only when it is called.' },
    },
    users: {
      code: prog`
fn main() {
    let uses = [
        ("main", "cart"),
        ("cart", "offers"),
        ("cart", "prices"),
        ("offers", "prices"),
    ];
    let changed = "prices";
    for (user, used) in uses {
        if used == changed {
            println!("{user}");
        }
    }
}
`,
      out: 'cart\noffers\n',
    },
  },
  breaks: {
    missing: {
      code: prog`
fn main() {
    let mut stock = HashMap::new();
    stock.insert("pen", 3);
    println!("{}", stock["pen"]);
}
`,
      line: [2, 1],
      kind: 'compile',
      shows: 'error[E0433]: cannot find type `HashMap` in this scope\n --> main.rs:2:21\n  |\n2 |     let mut stock = HashMap::new();\n  |                     ^^^^^^^ use of undeclared type `HashMap`\n  |\nhelp: consider importing this struct\n  |\n1 + use std::collections::HashMap;\n  |\n',
      match: 'use of undeclared type `HashMap`',
      why: 'Vec and String are always there. HashMap has to be brought in. The message even writes the line for you.',
      fix: prog`
use std::collections::HashMap;

fn main() {
    let mut stock = HashMap::new();
    stock.insert("pen", 3);
    println!("{}", stock["pen"]);
}
`,
      out: '3\n',
    },
  },
  projects: {
    shop: {
      files: [
        {
          name: 'main.rs',
          code: prog`
mod prices;

fn main() {
    println!("to pay: {}", prices::total(40, 3));
}
`,
        },
        { name: 'prices.rs', code: PRICES },
      ],
      run: [
        { cmd: BUILD, out: '' },
        { cmd: './shop', out: 'to pay: 126\n' },
      ],
    },
    closed: {
      files: [
        {
          name: 'main.rs',
          code: prog`
mod prices;

fn main() {
    println!("{}", prices::tax(200));
}
`,
        },
        { name: 'prices.rs', code: PRICES },
      ],
      run: [{ cmd: BUILD, fails: true, out: 'error[E0603]: function `tax` is private\n --> main.rs:4:28\n  |\n4 |     println!("{}", prices::tax(200));\n  |                            ^^^ private function\n…\n' }],
    },
    twice: {
      files: [
        {
          name: 'main.rs',
          code: prog`
mod prices;    // the only place that says mod
mod report;

fn main() {
    println!("one: {}", prices::total(40, 1));
    report::show(40, 3);
}
`,
        },
        {
          name: 'report.rs',
          code: prog`
use crate::prices;    // the same module, not a second one

pub fn show(price: i32, quantity: i32) {
    println!("all: {}", prices::total(price, quantity));
}
`,
        },
        { name: 'prices.rs', code: PRICES },
      ],
      run: [
        { cmd: BUILD, out: '' },
        { cmd: './shop', out: 'one: 42\nall: 126\n' },
      ],
    },
    circle: {
      files: [
        { name: 'main.rs', code: 'mod cart;\nmod offers;\n\nfn main() {\n    println!("{}", cart::pay());\n}\n' },
        {
          name: 'cart.rs',
          code: prog`
use crate::offers;

pub fn price() -> i32 {
    200
}

pub fn pay() -> i32 {
    price() - offers::offer()
}
`,
        },
        {
          name: 'offers.rs',
          code: prog`
use crate::cart;

pub fn offer() -> i32 {
    cart::price() / 10
}
`,
        },
      ],
      run: [
        { cmd: BUILD, out: '' },
        { cmd: './shop', out: '180\n' },
      ],
    },
    folders: {
      files: [
        { name: 'main.rs', code: 'mod shop;\n\nfn main() {\n    shop::report::show(40, 3);\n}\n' },
        { name: 'shop.rs', code: 'mod prices;        // only for the files of shop\npub mod report;    // for everyone\n' },
        { name: 'shop/prices.rs', code: PRICES },
        {
          name: 'shop/report.rs',
          code: prog`
use super::prices;    // super: one level up, in shop

pub fn show(price: i32, quantity: i32) {
    println!("to pay: {}", prices::total(price, quantity));
}
`,
        },
      ],
      run: [
        { cmd: 'rustc --edition 2021 main.rs -o app', out: '' },
        { cmd: './app', out: 'to pay: 126\n' },
      ],
    },
  },
  arrange: {
    first: {
      before: 'fn main() {\n    let files = ["cart", "main", "prices"];\n    let used = ["cart", "prices", "prices"];',
      lines: ['    for f in files {', '        let mut found = {{false|true}};', '        for u in used {', '            if u == f { found = true; }', '        }', '        if {{!found|found}} { println!("{f}"); }'],
      after: '    }\n}',
      out: 'main\n',
    },
    rebuild: {
      before: 'fn main() {\n    let times = [5, 9, 8, 7];\n    let built = [6, 8, 4, 7];',
      lines: ['    let mut count = {{0|1}};', '    for i in 0..times.len() {', '        if times[i] {{>|>=|<}} built[i] {', '            count += 1;', '        }'],
      after: '    }\n    println!("{count}");\n}',
      out: '2\n',
    },
  },
  makes: {
    bulk: { starter: 'use std::io::read_to_string;\n\n// ---- prices ----\nmod prices {\n    pub fn total(price: i32, quantity: i32) -> i32 {\n        let _ = (price, quantity);\n        0 // your code here\n    }\n}\n\n// ---- main ----\nfn main() {\n    let text = read_to_string(std::io::stdin()).unwrap();\n    let n: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();\n    println!("{}", prices::total(n[0], n[1]));\n}\n', idiom: 'An `if` gives back a value, so no variable has to change.' },
    wallet: { starter: 'use std::io::read_to_string;\n\n// ---- the module ----\nmod wallet {\n    pub fn take(balance: &mut i32, amount: i32) -> i32 {\n        let _ = amount;\n        *balance // your code here\n    }\n}\n\n// ---- main ----\nfn main() {\n    let mut balance = 100;\n    let text = read_to_string(std::io::stdin()).unwrap();\n    for word in text.split_whitespace() {\n        println!("{}", wallet::take(&mut balance, word.parse().unwrap()));\n    }\n}\n', idiom: 'A Rust function would hand back an `Option<i32>`: `None` says "not enough" better than -1.' },
    once: { starter: 'use std::collections::HashSet;\nuse std::io::read_to_string;\n\nfn main() {\n    let text = read_to_string(std::io::stdin()).unwrap();\n    let mut loaded = HashSet::new();\n    for name in text.split_whitespace() {\n        loaded.insert(name);\n        // your code here\n    }\n}\n', idiom: '`insert` hands back true for a new name, so asking and remembering is one step.' },
    pairs: { starter: 'use std::io::read_to_string;\n\nfn main() {\n    let text = read_to_string(std::io::stdin()).unwrap();\n    let words: Vec<&str> = text.split_whitespace().collect();\n    let pairs: Vec<(&str, &str)> = words.chunks(2).map(|w| (w[0], w[1])).collect();\n\n    // your code here\n    println!("{}", pairs.len());\n}\n', idiom: '`any` stops at the first match, and `contains` compares whole pairs at once.' },
  },
  questions: {
    'md-names-default': { answer: 2, miss: ['That needs the word `pub`.', 'The folder makes no difference in Rust. The module does.', ''], explain: 'Rust is closed until you write `pub`. Only the module itself, and modules inside it, can use the function.' },
    'md-build-late': { explain: 'The Rust compiler checks every name, whether its line ever runs or not.' },
    'md-build-once': { prompt: 'main and report both use `total` from the prices module. How many copies of its code are in the finished program?', options: ['None', 'One', 'Two', 'Three'], miss: ['Then nobody could call it.', '', 'Two callers are not two copies: both use the same function.', 'There are two callers, and one copy for both.'], explain: '`mod prices;` is written once, and the module is compiled once. Both callers use the same function.' },
    'md-build-link': { code: 'error[E0583]: file not found for module `prices`', explain: '`mod prices;` sent the compiler to prices.rs. There was no such file beside main.rs.' },
    'md-lay-list': { options: ['Cargo.toml', 'main.rs', 'README.md', '.gitignore'], explain: 'Cargo.toml names the package and lists the crates it uses under [dependencies].' },
  },
}
export default pack
