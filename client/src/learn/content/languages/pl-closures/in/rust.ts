import { BT, prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-fn-value': prog`
fn add_step(n: i32) -> i32 {
    n + {=step}
}
fn twice(f: fn(i32) -> i32,      // @call
         x: i32) -> i32 {
    let once = f(x);             // @run1
    f(once)                      // @run2
}
// in main
let y = twice(add_step, x);      // @start
println!("{y}");                 // @done`,
    'pl-fn-lambda': prog`
// in count_if
for &x in xs {
    if test(x) { count += 1; }   // @test
}
// in main
let odd = count_if(&xs,          // @start
    |k| k % 2 != 0);
println!("{odd}");               // @done`,
    'pl-fn-closure': prog`
fn make_counter(mut count: i32)  // @make
    -> impl FnMut() -> i32 {
    move || {                    // @back
        count += 1;
        count
    }
}
// in main
let mut a = make_counter({=start});
println!("{}", a());             // @call1
println!("{}", a());             // @call2
let mut b = make_counter({=start}); // @second
println!("{}", b());             // @call3,done`,
    'pl-fn-binding': prog`
let mut n = {=n};                // @start
let show = move || n;            // @make
n = {=m};                        // @change
println!("{}", show());          // @call,done`,
    'pl-fn-pipeline': prog`
let total = xs.iter()            // @start
    .filter(|x| *x % 2 == 0)     // @filter
    .map(|x| x * x)              // @map
    .fold(0, |a, b| a + b);      // @reduce
println!("{total}");             // @done`,
  },
  syntax: {
    values: [
      'fn twice(f: ',
      ['fn(i32) -> i32', 'a function that takes and gives an i32'],
      ', x: i32) -> i32 {\n    ',
      ['f(f(x))', 'brackets: now it is called'],
      '\n}\n\ntwice(',
      ['add_three', 'no brackets: the function itself'],
      ', 4);',
    ],
    lambdas: [
      ['|k|', 'what it gets, between bars'],
      ' ',
      ['k % 2 != 0', 'what it hands back'],
    ],
    capture: [
      'fn make_counter() -> ',
      ['impl FnMut() -> i32', 'a function that may change what it carries'],
      ' {\n    let mut count = 0;\n    ',
      ['move', 'take count along, do not borrow it'],
      ' || { ',
      ['count += 1', 'the count in the backpack'],
      '; count }\n}',
    ],
    binding: [
      'let a = ',
      ['||', 'borrows n: n must hold still'],
      ' n;\nlet b = ',
      ['move ||', 'takes a copy of n along'],
      ' n;',
    ],
    higher: [
      'let total: i32 = xs.iter()\n    .',
      ['filter(|x| *x % 2 == 0)', 'keeps those that get a yes'],
      '\n    .',
      ['map(|x| x * x)', 'puts each one through the function'],
      '\n    .',
      ['sum()', 'many become one'],
      ';',
    ],
  },
  bridge: {
    values: {
      code: prog`
fn twice(f: fn(i32) -> i32, x: i32) -> i32 {
    f(f(x))
}

twice(add_three, 4);`,
      rows: {
        type: { code: 'f: fn(i32) -> i32', look: 'fn(i32) -> i32', note: 'impl Fn(i32) -> i32 also takes functions that carry something.' },
        hand: { code: 'twice(add_three, 4)', look: 'add_three' },
        run: { code: 'f(x)', look: 'f(x)' },
      },
    },
    lambdas: {
      code: prog`
count_if(&xs, |k| k % 2 != 0);`,
      rows: {
        short: { code: '|k| k % 2 != 0', look: '|k| …' },
        long: { code: '|k| { …; r }', look: '|k| { … }' },
      },
    },
    capture: {
      code: prog`
fn make_counter() -> impl FnMut() -> i32 {
    let mut count = 0;
    move || {
        count += 1;
        count
    }
}`,
      rows: {
        carry: { code: 'move || …', look: 'move', note: 'Without move it only borrows.' },
        change: { code: 'impl FnMut()', look: 'FnMut', note: 'The type says that calls change something.' },
      },
    },
    binding: {
      code: prog`
let show = move || n;
n = 20;
println!("{}", show());`,
      rows: {
        what: { code: '|| n', look: '|| n', means: 'borrows', note: 'Borrows: n may not change while it is in use.' },
        other: { code: 'move || n', look: 'move', note: 'Takes a copy of the number along.' },
      },
    },
    higher: {
      code: prog`
let total: i32 = xs.iter()
    .filter(|x| *x % 2 == 0)
    .map(|x| x * x)
    .sum();`,
      rows: {
        keep: { code: '.filter(|x| *x % 2 == 0)', look: '.filter', note: 'On an iterator.' },
        turn: { code: '.map(|x| x * x)', look: '.map' },
        fold: { code: '.fold(0, |a, b| a + b)', look: '.fold', note: 'Or sum().' },
      },
    },
  },
  labs: {
    values: {
      code: prog`
fn doubled(n: i32) -> i32 {
    n * 2
}

fn squared(n: i32) -> i32 {
    n * n
}

fn main() {
    let todo: [fn(i32) -> i32; 2] = [doubled, squared];
    for f in todo {
        println!("{}", f(5));
    }
}
`,
      out: '10\n25\n',
    },
    lambdas: {
      code: prog`
fn main() {
    let mut words = ["pear", "fig", "banana"];
    words.sort_by_key(|word| word.len());
    println!("{}", words.join(" "));
}
`,
      out: 'fig pear banana\n',
    },
    capture: {
      code: prog`
fn make_counter() -> impl FnMut() -> i32 {
    let mut count = 0;
    move || {
        count += 1;
        count
    }
}

fn main() {
    let mut a = make_counter();
    let mut b = make_counter();
    println!("{}", a());
    println!("{}", a());
    println!("{}", b());
}
`,
      out: '1\n2\n1\n',
    },
    binding: {
      code: prog`
fn main() {
    let mut shows = Vec::new();
    for k in 0..3 {
        shows.push(move || k);
    }
    for show in &shows {
        println!("{}", show());
    }
}
`,
      out: '0\n1\n2\n',
    },
    higher: {
      code: prog`
fn main() {
    let total: i32 = [1, 2, 3, 4]
        .iter()
        .filter(|x| *x % 2 == 0)
        .map(|x| x * x)
        .sum();
    println!("{total}");
}
`,
      out: '20\n',
    },
  },
  breaks: {
    values: {
      code: prog`
fn add_three(n: i32) -> i32 {
    n + 3
}

fn twice(f: fn(i32) -> i32, x: i32) -> i32 {
    f(f(x))
}

fn main() {
    println!("{}", twice(add_three(4), 4));
}
`,
      kind: 'compile',
      line: 10,
      shows: 'error[E0308]: mismatched types',
      match: 'mismatched types',
      why: 'The brackets call the function on the spot. What goes over is the number 7, and a number cannot be called.',
      fix: prog`
fn add_three(n: i32) -> i32 {
    n + 3
}

fn twice(f: fn(i32) -> i32, x: i32) -> i32 {
    f(f(x))
}

fn main() {
    println!("{}", twice(add_three, 4));
}
`,
      out: '10\n',
    },
    lambdas: {
      code: prog`
fn main() {
    let twice = |k: i32| -> i32 { k * 2; };
    println!("{}", twice(4));
}
`,
      kind: 'compile',
      line: 2,
      shows: 'error[E0308]: mismatched types',
      match: 'mismatched types',
      why: 'The semicolon throws the value away. Without it the last line is what goes back.',
      fix: prog`
fn main() {
    let twice = |k: i32| -> i32 { k * 2 };
    println!("{}", twice(4));
}
`,
      out: '8\n',
    },
    capture: {
      code: prog`
fn make_counter() -> impl FnMut() -> i32 {
    let mut count = 0;
    || {
        count += 1;
        count
    }
}

fn main() {
    let mut a = make_counter();
    println!("{}", a());
    println!("{}", a());
}
`,
      kind: 'compile',
      line: 3,
      shows: `error[E0373]: closure may outlive the current function, but it borrows ${BT}count${BT}, which is owned by the current function`,
      match: 'closure may outlive the current function',
      why: 'count ends with make_counter, and the closure would only borrow it. move takes it along.',
      fix: prog`
fn make_counter() -> impl FnMut() -> i32 {
    let mut count = 0;
    move || {
        count += 1;
        count
    }
}

fn main() {
    let mut a = make_counter();
    println!("{}", a());
    println!("{}", a());
}
`,
      out: '1\n2\n',
    },
    binding: {
      code: prog`
fn main() {
    let mut shows = Vec::new();
    for k in 0..3 {
        shows.push(|| k);
    }
    for show in &shows {
        println!("{}", show());
    }
}
`,
      kind: 'compile',
      line: 4,
      shows: `error[E0597]: ${BT}k${BT} does not live long enough`,
      match: 'does not live long enough',
      why: 'Every closure only borrows k, and k is gone after its round. move gives each its own copy.',
      fix: prog`
fn main() {
    let mut shows = Vec::new();
    for k in 0..3 {
        shows.push(move || k);
    }
    for show in &shows {
        println!("{}", show());
    }
}
`,
      out: '0\n1\n2\n',
    },
    higher: {
      code: prog`
fn main() {
    let xs = [1, 2, 4, 6, 8];
    println!("{}", xs.iter().filter(|x| x % 2 == 0).count());
}
`,
      kind: 'compile',
      line: 3,
      shows: `error[E0369]: cannot calculate the remainder of ${BT}&&{integer}${BT} divided by ${BT}{integer}${BT}`,
      match: 'cannot calculate the remainder of',
      why: 'iter() lends the items, and filter lends once more. Two & in the pattern give the number.',
      fix: prog`
fn main() {
    let xs = [1, 2, 4, 6, 8];
    println!("{}", xs.iter().filter(|&&x| x % 2 == 0).count());
}
`,
      out: '4\n',
    },
  },
  arrange: {
    adder: {
      lines: [
        'fn make_adder(n: i32) -> impl Fn(i32) -> i32 {',
        '    move |x| {{x + n|n|x}}',
        '}',
        'fn main() {',
        '    let add5 = make_adder(5);',
        '    println!("{}", add5(10));',
        '}',
      ],
      out: '15\n',
    },
    pipe: {
      before: prog`
fn main() {
`,
      lines: ['    [1, 2, 3, 4].iter()', '        .filter(|x| {{*x % 2 != 0|*x % 2 == 0|**x > 2}})', '        .map(|x| x * 10)', '        .for_each(|x| println!("{x}"));'],
      after: prog`
}
`,
      out: '10\n30\n',
    },
  },
  makes: {
    times: {
      starter: prog`
fn add_three(n: i32) -> i32 {
    n + 3
}

fn apply_times(f: fn(i32) -> i32, n: i32, x: i32) -> i32 {
    if n > 0 {
        return f(x);
    }
    x
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let nums: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", apply_times(add_three, nums[0], nums[1]));
}
`,
      idiom: '`impl Fn(i32) -> i32` as the type would also take closures.',
    },
    big: {
      starter: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let xs: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", xs.iter().filter(|&&k| k > 0).count());
}
`,
      idiom: '`filter(…).count()` is the usual way. The `&&k` takes the two borrows off.',
    },
    running: {
      starter: prog`
fn make_total() -> impl FnMut(i32) -> i32 {
    let sum = 0;
    move |x| sum + x
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let mut add = make_total();
    for word in line.split_whitespace() {
        println!("{}", add(word.parse().unwrap()));
    }
}
`,
      idiom: '`move` with `FnMut` is the usual pair for closures that keep a state.',
    },
    table: {
      starter: prog`
use std::cell::Cell;

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let x: i32 = line.trim().parse().unwrap();
    let shared = Cell::new(0);
    let mut all = Vec::new();
    for k in 1..=3 {
        shared.set(k);
        all.push(|n: i32| n * shared.get());
    }
    for times in &all {
        println!("{}", times(x));
    }
}
`,
      idiom: '`(1..=3).map(|k| move |n| n * k)` builds them without a loop.',
    },
    evens: {
      starter: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let total: i32 = line
        .split_whitespace()
        .map(|word| word.parse::<i32>().unwrap())
        .map(|x| x * x)
        .sum();
    println!("{total}");
}
`,
      idiom: 'Chains like this one compile to the same machine code as a loop.',
    },
  },
  questions: {
    'cl-val-out': { code: prog`
fn doubled(n: i32) -> i32 {
    n * 2
}

fn apply(
    f: fn(i32) -> i32,
    x: i32,
) -> i32 {
    f(x) + 1
}

println!(
    "{}",
    apply(doubled, 6)
);` },
    'cl-cap-out': { code: prog`
fn make_adder(
    n: i32,
) -> impl Fn(i32) -> i32 {
    move |x| x + n
}

let a = make_adder(7);
let b = make_adder(1);
println!("{}", a(10) + b(10));` },
    'cl-lam-js': { answer: 0, explain: 'The last expression is handed back by itself.' },
    'cl-bind-js': { answer: 0, explain: 'move copied the number when the closure was made.' },
    'cl-hof-lazy': { answer: 0, explain: 'An iterator does nothing until something asks for results, like sum() or collect().' },
    'cl-val-type': { options: ['`fn apply(f: i32, x: i32) -> i32`', '`fn apply(f: fn(i32) -> i32, x: i32) -> i32`', '`fn apply(fn f, x: i32) -> i32`'], answer: 1, miss: ['Then f is a number, and a number cannot be called.', '', 'The name comes first, then a colon and the type.'], explain: 'The type after the colon says it all: a function that takes an i32 and gives an i32.' },
    'cl-lam-syntax': { options: ['`|k| { k * 2; }`', '`|k| k * 2`', '`(k) => k * 2`'], answer: 1, miss: ['The semicolon throws the value away, so it hands back ().', '', 'What it gets stands between bars.'], explain: 'What it gets stands between the bars, what it hands back after them.' },
    'cl-lam-fill': { code: prog`
count_if(&xs, |k| k > 4);` },
    'cl-cap-nonlocal': { code: prog`
fn make_counter()
-> impl FnMut() -> i32 {
    || {
        let mut count = 0;
        count += 1;
        count
    }
}` },
    'cl-cap-java': { explain: 'move put it into the closure itself. Whoever holds the closure holds the count.' },
    'cl-bind-py': { explain: 'move copies the number of that round into the closure.', code: prog`
let mut fs = Vec::new();
for k in 0..4 {
    fs.push(move || k);
}
println!(
    "{} {}",
    fs[0](), fs[3]()
);` },
    'cl-bind-cpp': { accept: ['10 20'], explain: 'Each move copied the number of its own moment: first 10, then 20.', code: prog`
let mut n = 10;
let a = move || n;
n = 20;
let b = move || n;
println!("{} {}", a(), b());` },
  },
}
export default pack
