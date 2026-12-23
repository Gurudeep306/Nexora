import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-fn-call': prog`
fn square(x: i32) -> i32 {
    x * x                        // @run
}
let y = square(a) + square(b);   // @start,call,ret,add
println!("{y}");                 // @done`,
    'pl-fn-args': prog`
fn divide(total: i32, size: i32) // @bind
    -> (i32, i32) {
    (total / size,               // @work1,pack
     total % size)               // @work2
}
let (q, r) = divide({=a}, {=b}); // @start,call,unpack
println!("{q} {r}");             // @done`,
    'pl-fn-stack': prog`
fn max2(a: i32, b: i32) -> i32 {
    if a > b { a } else { b }    // @m2,ret2
}
fn max3(a: i32, b: i32, c: i32)
    -> i32 {
    let first = max2(a, b);      // @m3,got1
    max2(first, c)               // @got2
}
println!("{}", max3(a, b, c));   // @start,done`,
    'pl-fn-overload': prog`
fn area(side: i32) -> i32 {      // @one
    side * side
}
fn area(w: i32, h: i32) -> i32 { // @two,stop
    w * h
}`,
    'pl-fn-default': prog`
fn total(price: i32,             // @bind
    percent: Option<i32>) -> i32 {
    let p = percent.unwrap_or(18); // @fill
    price + price * p / 100      // @work
}
println!("{}", total({=a}, None)); // @call1,done1
println!("{}",
    total({=a}, Some({=b})));    // @call2,done2`,
  },
  syntax: {
    define: [
      ['fn', 'starts a definition'],
      ' ',
      ['square', 'the name you will call'],
      '(',
      ['x: i32', 'the parameter: its name, then its type'],
      ') ',
      ['-> i32', 'the type it hands back'],
      ' ',
      ['{', 'the body starts'],
      '\n    ',
      ['x * x', 'last line, no semicolon: the value handed back'],
      '\n',
      ['}', 'the body ends'],
    ],
    params: [
      'let ',
      ['(q, r)', 'two names, filled in order'],
      ' = ',
      ['divide', 'the function to call'],
      '(',
      ['17', 'first argument: goes to total'],
      ', ',
      ['5', 'second argument: goes to size'],
      ');',
    ],
    stack: [
      'let ',
      ['got', 'filled only after b returns'],
      ' = ',
      ['b', 'the function to run now'],
      ['()', 'the call: this function waits here'],
      ';',
    ],
    overloading: [
      'fn ',
      ['area_square', 'one name for one job'],
      '(side: i32) -> i32 { ... }\nfn ',
      ['area_circle', 'another job, another name'],
      '(r: f64) -> f64 { ... }',
    ],
    defaults: [
      'let greeting = ',
      ['greeting', 'Some(text) or None, from the caller'],
      '.',
      ['unwrap_or', 'take the text out, or else use'],
      '(',
      ['"Hello"', 'the default'],
      ');',
    ],
  },
  bridge: {
    define: {
      code: prog`
fn square(x: i32) -> i32 {
    x * x
}

fn hello() {
    println!("hello");
}`,
      rows: {
        start: { code: 'fn', look: 'fn' },
        param: { code: 'x: i32', look: 'name: type' },
        result: { code: '-> i32', look: 'arrow type' },
        give: { code: 'x * x', look: 'last expression', note: 'No semicolon. return x * x; works too.' },
        nothing: { code: 'fn hello() {', look: 'no arrow', means: 'empty value', note: 'The call then gives (), called unit.' },
      },
    },
    params: {
      code: prog`
fn divide(total: i32, size: i32) -> (i32, i32) {
    (total / size, total % size)
}

let (q, r) = divide(17, 5);`,
      rows: {
        two: { code: '(a, b)', look: '(a, b)', means: 'one pair' },
        apart: { code: 'let (q, r) = …', look: 'let (q, r)' },
        names: { none: true, instead: 'Only the order counts.' },
      },
    },
    overloading: {
      code: prog`
fn area_square(side: i32) -> i32 {
    side * side
}

fn area_rect(w: i32, h: i32) -> i32 {
    w * h
}`,
      rows: {
        twice: { code: 'area … area', look: 'area twice', means: 'refused', note: 'Refused. The program does not compile.' },
        names: { code: 'area_square', look: 'area_square' },
      },
    },
    defaults: {
      code: prog`
fn greet(name: &str, greeting: Option<&str>) {
    let greeting = greeting.unwrap_or("Hello");
    println!("{greeting} {name}");
}

greet("Asha", None);`,
      rows: {
        value: { none: true, instead: 'Take an Option. None means: use the usual value.' },
        list: { none: true, instead: 'Take an Option and use unwrap_or_default().' },
        rest: { none: true, instead: 'Take a slice: &[i32]. Only macros such as println! accept any number.' },
      },
    },
  },
  labs: {
    define: {
      code: prog`
fn square(x: i32) -> i32 {
    x * x
}

fn rule(width: usize) {       // no ->: gives back (), nothing useful
    println!("{}", "-".repeat(width));
}

fn main() {
    println!("{}", square(3) + square(4));
    println!("{}", square(square(2)));
    rule(5);
}
`,
      out: '25\n16\n-----\n',
    },
    params: {
      code: prog`
fn divide(total: i32, size: i32) -> (i32, i32) {
    (total / size, total % size)
}

fn main() {
    let (q, r) = divide(17, 5);
    println!("{q} {r}");
    let (q, r) = divide(5, 17); // same values, other order
    println!("{q} {r}");
}
`,
      out: '3 2\n0 5\n',
    },
    stack: {
      code: prog`
fn b() -> i32 {
    let x = 3;
    x * 10
}

fn a() -> i32 {
    let x = 2;
    let got = b();            // a waits here
    println!("a: {x} {got}");
    x + got
}

fn main() {
    let x = 1;
    let got = a();
    println!("main: {x} {got}");
}
`,
      out: 'a: 2 30\nmain: 1 32\n',
    },
    overloading: {
      code: prog`
use std::f64::consts::PI;

fn area_square(side: i32) -> i32 {
    side * side
}

fn area_circle(r: f64) -> f64 {
    PI * r * r
}

fn main() {
    println!("{}", area_square(4));
    println!("{:.2}", area_circle(4.0));
}
`,
      out: '16\n50.27\n',
    },
    defaults: {
      code: prog`
fn greet(name: &str, greeting: Option<&str>) {
    let greeting = greeting.unwrap_or("Hello");
    println!("{greeting} {name}");
}

fn main() {
    greet("Asha", None);
    greet("Ravi", Some("Namaste"));
}
`,
      out: 'Hello Asha\nNamaste Ravi\n',
    },
  },
  breaks: {
    define: {
      code: prog`
fn square(x: i32) -> i32 {
    x * x;
}

fn main() {
    println!("{}", square(7));
}
`,
      kind: 'compile',
      line: 2,
      shows: 'error[E0308]: mismatched types\n  help: remove this semicolon to return this value',
      match: 'mismatched types',
      why: 'The semicolon throws the value away, so nothing is handed back.',
      fix: prog`
fn square(x: i32) -> i32 {
    x * x
}

fn main() {
    println!("{}", square(7));
}
`,
      out: '49\n',
    },
    params: {
      code: prog`
fn quotient(total: i32, size: i32) -> i32 {
    total / size
}

fn main() {
    println!("{}", quotient(17));
}
`,
      kind: 'compile',
      line: 6,
      shows: 'error[E0061]: this function takes 2 arguments but 1 argument was supplied',
      match: 'takes 2 arguments but 1 argument',
      why: 'Two parameters need two arguments. The compiler counts them.',
      fix: prog`
fn quotient(total: i32, size: i32) -> i32 {
    total / size
}

fn main() {
    println!("{}", quotient(17, 5));
}
`,
      out: '3\n',
    },
    overloading: {
      code: prog`
fn area(side: i32) -> i32 {
    side * side
}

fn area(w: i32, h: i32) -> i32 {
    w * h
}

fn main() {
    println!("{}", area(4));
}
`,
      kind: 'compile',
      line: [1, 5, 10],
      shows: 'error[E0428]: the name `area` is defined multiple times',
      match: 'defined multiple times',
      why: 'In Rust a name belongs to one function only.',
      fix: prog`
fn area_square(side: i32) -> i32 {
    side * side
}

fn area_rect(w: i32, h: i32) -> i32 {
    w * h
}

fn main() {
    println!("{}", area_square(4));
    println!("{}", area_rect(3, 5));
}
`,
      out: '16\n15\n',
    },
    defaults: {
      code: prog`
fn greet(name: &str, greeting: &str = "Hello") {
    println!("{greeting} {name}");
}

fn main() {
    greet("Asha");
}
`,
      kind: 'compile',
      line: [1, 6],
      shows: 'error: parameter defaults are not supported',
      match: 'error',
      why: 'Rust has no default values. An Option says "or use the default".',
      fix: prog`
fn greet(name: &str, greeting: Option<&str>) {
    let greeting = greeting.unwrap_or("Hello");
    println!("{greeting} {name}");
}

fn main() {
    greet("Asha", None);
}
`,
      out: 'Hello Asha\n',
    },
  },
  arrange: {
    sum: {
      before: prog`
fn square(x: i32) -> i32 {
    x * x
}
`,
      lines: [
        'fn sum_squares(a: i32, b: i32) -> i32 {',
        '    let left = square(a);',
        '    let total = left + {{square(b)|square(a)|b}};',
        '    total',
        '}',
      ],
      after: prog`

fn main() {
    println!("{}", sum_squares(3, 4));
}
`,
      out: '25\n',
    },
    minutes: {
      lines: [
        'fn split(all: i32) -> (i32, i32) {',
        '    let minutes = {{all / 60|all % 60}};',
        '    let seconds = all % 60;',
        '    ({{minutes, seconds|seconds, minutes}})',
        '}',
      ],
      free: [[1, 2]],
      after: prog`
fn main() {
    let (m, s) = split(130);
    println!("{m} {s}");
}
`,
      out: '2 10\n',
    },
  },
  makes: {
    cube: {
      starter: prog`
fn cube(n: i32) -> i32 {
    // write the body here
    n
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    println!("{}", cube(n));
}
`,
      idiom: 'Rust would say `n.pow(3)`.',
    },
    order: {
      starter: prog`
fn order(a: i32, b: i32) -> (i32, i32) {
    // give back the smaller, then the larger
    (a, b)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let numbers: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (low, high) = order(numbers[0], numbers[1]);
    println!("{low} {high}");
}
`,
      idiom: '`(a.min(b), a.max(b))` says it without an if.',
    },
    total: {
      starter: prog`
fn total(price: i32, percent: Option<i32>) -> i32 {
    // None means 18 percent
    price + percent.unwrap_or(0)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let numbers: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", total(numbers[0], numbers.get(1).copied()));
}
`,
      idiom: '`unwrap_or(18)` is the usual way to fill in what is missing.',
    },
    four: {
      starter: prog`
fn max2(a: i32, b: i32) -> i32 {
    if a > b { a } else { b }
}

fn max4(a: i32, b: i32, c: i32, d: i32) -> i32 {
    // only call max2 in here
    max2(a, b)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", max4(n[0], n[1], n[2], n[3]));
}
`,
      idiom: '`a.max(b).max(c).max(d)` reads from left to right.',
    },
    area: {
      starter: prog`
fn area_rect(w: i32, h: i32) -> i32 {
    w * h
}

fn area_square(side: i32) -> i32 {
    side
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let sizes: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    if sizes.len() == 2 {
        println!("{}", area_rect(sizes[0], sizes[1]));
    } else {
        println!("{}", area_square(sizes[0]));
    }
}
`,
      idiom: 'Bigger programs would use a trait: `Square` and `Rect` each with their own `area`.',
    },
  },
  questions: {
    'fn-stk-locals': { code: prog`
fn f() -> i32 {
    let x = 50;
    x
}

fn main() {
    let x = 1;
    let y = f();
    println!("{}", x + y);
}` },
    'fn-def-void': { answer: 2, explain: 'Without -> the function hands back (), called unit: a value that holds nothing.' },
    'fn-dflt-how': { answer: 3, explain: 'None means nothing was chosen, and unwrap_or supplies the usual value.' },
    'fn-par-two': { options: ['`let (low, high) = order(9, 4);`', '`let low, high = order(9, 4);`', '`let [low, high] = order(9, 4);`'], answer: 0, miss: ['', 'Two names need brackets around them.', 'Square brackets are for arrays. This is a tuple.'], explain: 'Round brackets take the tuple apart: low is 4, high is 9.' },
  },
}
export default pack
