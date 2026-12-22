import { prog } from '../../prog'
import type { InLanguage } from '../draft'

export const rust: InLanguage = {
  viz: {
    call: prog`
fn square(x: i32) -> i32 {
    x * x                        // @run
}
let y = square(a) + square(b);   // @start,call,ret,add
println!("{y}");                 // @done`,
    args: prog`
fn divide(total: i32, size: i32) -> (i32, i32) { // @bind
    (total / size, total % size) // @work,pack
}
let (q, r) = divide(a, b);       // @start,call,unpack
println!("{q} {r}");             // @done`,
    stack: prog`
fn max2(a: i32, b: i32) -> i32 {
    if a > b { a } else { b }    // @m2,ret2
}
fn max3(a: i32, b: i32, c: i32) -> i32 {
    let first = max2(a, b);      // @m3,got1
    max2(first, c)               // @got2,ret3
}
println!("{}", max3(a, b, c));   // @start,done`,
    overload: prog`
fn area(side: i32) -> i32 {      // @one
    side * side
}
fn area(w: i32, h: i32) -> i32 { // @two,stop
    w * h
}`,
    defaults: prog`
fn total(price: i32, percent: Option<i32>) -> i32 { // @bind
    let percent = percent.unwrap_or(18); // @fill
    price + price * percent / 100 // @work
}
println!("{}", total(a, None));  // @call1,done1
println!("{}", total(a, Some(b))); // @call2,done2`,
  },
  syntax: {
    define: [['fn', 'starts a definition'], [' '], ['square', 'the name you will call'], ['('], ['x: i32', 'the parameter: its name, then its type'], [') '], ['-> i32', 'the type it hands back'], [' '], ['{', 'the body starts'], ['\n    '], ['x * x', 'last line, no semicolon: the value handed back'], ['\n'], ['}', 'the body ends']],
    params: [['let '], ['(q, r)', 'two names, filled in order'], [' = '], ['divide', 'the function to call'], ['('], ['17', 'first argument: goes to total'], [', '], ['5', 'second argument: goes to size'], [');']],
    stack: [['let '], ['got', 'filled only after b returns'], [' = '], ['b', 'the function to run now'], ['()', 'the call: this function waits here'], [';']],
    overloading: [['fn '], ['area_square', 'one name for one job'], ['(side: i32) -> i32 { ... }\nfn '], ['area_circle', 'another job, another name'], ['(r: f64) -> f64 { ... }']],
    defaults: [['let greeting = '], ['greeting', 'Some(text) or None, from the caller'], ['.'], ['unwrap_or', 'take the text out, or else use'], ['('], ['"Hello"', 'the default'], [');']],
  },
  bridge: {
    define: {
      Start: { text: 'fn', means: 'keyword starts it' },
      'Parameter type': { text: 'x: i32', means: 'type' },
      'Result type': { text: '-> i32', means: 'type' },
      Body: { text: '{ … }', means: 'body' },
      'Give a value back': { text: 'x * x', means: 'hand back', note: 'No semicolon. return x * x; also works.' },
      'Nothing to give back': { text: 'no ->', means: 'a value that means nothing', note: 'The call gives (), called unit.' },
    },
    params: {
      'Two results': { text: '(q, r)', means: 'tuple' },
      'Take them apart': { text: 'let (q, r) = divide(17, 5)', means: 'names in order' },
      'Arguments by name': { text: null, means: 'by name', note: 'Order is all that counts.' },
    },
    overloading: {
      'Two functions named area': { text: 'refused', means: 'the compiler refuses' },
      'What to write': { text: 'area_square, area_rect', means: 'a name each' },
    },
    defaults: {
      'A default value': { text: null, means: 'default', note: 'Take an Option and use unwrap_or.' },
      'When it is worked out': { text: 'at each call', means: 'at each call' },
      'Any number of arguments': { text: null, means: 'rest', note: 'Pass a slice: &[i32]. Only macros like println! take any number.' },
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
      shows: 'error[E0308]: mismatched types',
      why: 'The semicolon throws the value away, so nothing is handed back.',
      fixed: prog`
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
      shows: 'error[E0061]: this function takes 2 arguments but 1 argument was supplied',
      why: 'Two parameters need two arguments. The compiler counts them.',
      fixed: prog`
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
      shows: 'error[E0428]: the name `area` is defined multiple times',
      why: 'In Rust a name belongs to one function only.',
      fixed: prog`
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
      shows: 'error: parameter defaults are not supported',
      why: 'Rust has no default values. An Option says "or use the default".',
      fixed: prog`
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
    before: prog`
fn square(x: i32) -> i32 {
    x * x
}

`,
    lines: ['fn sum_squares(a: i32, b: i32) -> i32 {', '    let left = square(a);', '    let total = left + square(b);', '    total', '}'],
    after: prog`

fn main() {
    println!("{}", sum_squares(3, 4));
}
`,
    blank: { line: 2, answer: 'square(b)', others: ['square(a)', 'b'] },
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
      solution: prog`
fn cube(n: i32) -> i32 {
    n * n * n
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    println!("{}", cube(n));
}
`,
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
      solution: prog`
fn order(a: i32, b: i32) -> (i32, i32) {
    if a < b { (a, b) } else { (b, a) }
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let numbers: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (low, high) = order(numbers[0], numbers[1]);
    println!("{low} {high}");
}
`,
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
      solution: prog`
fn total(price: i32, percent: Option<i32>) -> i32 {
    let percent = percent.unwrap_or(18);
    price + price * percent / 100
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let numbers: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", total(numbers[0], numbers.get(1).copied()));
}
`,
    },
  },
}
