import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-dbg-crash': {
      words: { none: 'None', msg: 'panicked: None value' },
      code: prog`
fn report(name: &str) {
    let s = find(name);          // @find,back
    let s = s.unwrap();          // @stop
    println!("{}", s.mark);
}

// in main
report(name);                    // @call,cause`,
    },
    'pl-dbg-shrink': prog`
fn largest(xs: &[i32]) -> i32 {
    let mut best = xs[0];
    for i in 1..xs.len() - 1 {   // @done
        if xs[i] > best {
            best = xs[i];
        }
    }
    best
}

println!("{}", largest(&xs));    // @start
let part = &xs[from..to];
println!("{}", largest(part));   // @cut`,
    'pl-dbg-freeze': prog`
let mut total = 0;               // @start
for m in marks {                 // @hand
    total = m;                   // @pause,done
}
println!("{total}");`,
    'pl-dbg-halves': prog`
let (mut lo, mut hi) = (0, 8);   // @start
while hi - lo > 1 {
    let mid = (lo + hi) / 2;
    if right_after(mid) {        // @look
        lo = mid;                // @right
    } else {
        hi = mid;                // @wrong
    }
}
println!("step {}", lo + 1);     // @done`,
    'pl-dbg-table': prog`
// first version                 // @start
y % 4 == 0                       // @first

// second version
y % 4 == 0 && y % 100 != 0       // @second

// third version
(y % 4 == 0 && y % 100 != 0)
    || y % 400 == 0              // @third,done`,
  },
  syntax: {
    message: [
      ["thread 'main' panicked", 'the program stopped itself'],
      ' at ',
      ['main.rs', 'the file'],
      ':',
      ['11', 'the line'],
      ':',
      ['22', 'how far into the line'],
      ':\ncalled ',
      ['`Option::unwrap()`', 'you claimed there is a value'],
      ' on a ',
      ['`None` value', 'but there was none'],
      '\nnote: run with ',
      ['`RUST_BACKTRACE=1`', 'shows the list of calls too'],
    ],
    repeat: [
      ['assert_eq!', 'stops with both values if they differ'],
      '(',
      ['largest(&[4, 9])', 'the smallest list that fails'],
      ', ',
      ['9', 'the answer you worked out yourself'],
      ');',
    ],
    look: [
      ['eprintln!', 'the error output, beside the answer'],
      '("i={i} ',
      ['total={total}', 'the name, then its value'],
      '");\n',
      ['dbg!', 'prints the line, the name and the value'],
      '(total);',
    ],
    halve: [
      'let ',
      ['mid', 'the step to look at next'],
      ' = (',
      ['lo', 'up to here everything was right'],
      ' + ',
      ['hi', 'from here on it was wrong'],
      ') ',
      ['/ 2', 'whole numbers: the half is dropped'],
      ';',
    ],
    tests: [
      'for ',
      ['(year, want)', 'the input and the expected answer'],
      ' in ',
      ['[(2024, true), (1900, false)]', 'one pair for each test'],
      ' {\n    let got = leap(year);\n    if ',
      ['got != want', 'only failures speak'],
      ' {\n        println!(',
      ['"{year} got {got}"', 'all you need to repeat it'],
      ');\n    }\n}',
    ],
  },
  bridge: {
    message: {
      code: prog`
let s = find("Zoya");
println!("{}", s.unwrap().mark);`,
      rows: {
        says: { code: 'unwrap() on a None value', look: 'unwrap None' },
        line: { code: 'at the top, main.rs:11', look: 'first lines' },
        before: { code: 's.mark is refused', look: 'refused', means: 'yes', note: 'You must handle None, or write `unwrap` and take the risk.' },
      },
    },
    repeat: {
      code: prog`
assert_eq!(largest(&[4, 9]), 9);`,
      rows: {
        claim: { code: 'assert_eq!(a, b);', look: 'assert' },
        fails: { code: 'left: 4, right: 9', look: 'stops with an error' },
        always: { code: 'yes', look: 'yes', note: '`debug_assert_eq!` is skipped in release builds.' },
      },
    },
    look: {
      code: prog`
for (i, m) in marks.iter().enumerate() {
    total = *m;
    eprintln!("{i} {total}");
}`,
      rows: {
        print: { code: 'eprintln!("{x}")', look: 'stderr', note: 'Or `dbg!(x)`, which adds the line number.' },
        pause: { code: 'break main.rs:12', look: 'break in the tool' },
        tool: { code: 'rust-gdb, rust-lldb', look: 'gdb' },
      },
    },
    halve: {
      code: prog`
while hi - lo > 1 {
    mid = (lo + hi) / 2;
}`,
      rows: {
        mid: { code: '(lo + hi) / 2', look: '/' },
        loop: { code: 'while hi - lo > 1 {', look: 'while c {' },
        early: { code: 'std::process::exit(0);', look: 'exit()' },
      },
    },
    tests: {
      code: prog`
for (year, want) in [(2024, true), (1900, false)] {
    if leap(year) != want {
        println!("{year}");
    }
}`,
      rows: {
        table: { code: '[(2024, true), …]', look: 'list of pairs' },
        tool: { code: '#[test]', look: '#[test]', note: 'Comes with Rust.' },
        run: { code: 'cargo test', look: 'cargo test' },
      },
    },
  },
  labs: {
    message: {
      code: prog`
struct Student {
    name: &'static str,
    mark: i32,
}

const STUDENTS: [Student; 2] = [
    Student { name: "Asha", mark: 82 },
    Student { name: "Ravi", mark: 74 },
];

fn find(name: &str) -> Option<&'static Student> {
    STUDENTS.iter().find(|s| s.name == name)
}

fn main() {
    for name in ["Ravi", "Zoya"] {
        match find(name) {
            None => println!("no {name}"),
            Some(s) => println!("{}", s.mark),
        }
    }
}
`,
      out: '74\nno Zoya\n',
    },
    repeat: {
      code: prog`
fn largest(xs: &[i32]) -> i32 {
    let mut best = xs[0];
    for i in 1..xs.len() - 1 {
        if xs[i] > best {
            best = xs[i];
        }
    }
    best
}

fn main() {
    println!("{}", largest(&[9, 4]));
    println!("{}", largest(&[4, 9]));
}
`,
      out: '9\n4\n',
    },
    look: {
      code: prog`
fn main() {
    let marks = [70, 80, 60];
    let mut total;
    for m in marks {
        total = m;
        println!("mark {m} total {total}");
    }
}
`,
      out: 'mark 70 total 70\nmark 80 total 80\nmark 60 total 60\n',
    },
    halve: {
      code: prog`
fn discount(price: i32) -> i32 { price + price / 10 }
fn delivery(price: i32) -> i32 { price + 40 }
fn tax(price: i32) -> i32 { price + price / 10 }

fn main() {
    let mut price = 200;
    for step in [discount, delivery, tax] {
        price = step(price);
        println!("{price}");
    }
}
`,
      out: '220\n260\n286\n',
    },
    tests: {
      code: prog`
fn leap(y: i32) -> bool {
    y % 4 == 0 && y % 100 != 0
}

fn main() {
    for (year, want) in [(2023, false), (1900, false), (2000, true)] {
        let say = if leap(year) == want { "ok" } else { "wrong" };
        println!("{year} {say}");
    }
}
`,
      out: '2023 ok\n1900 ok\n2000 wrong\n',
    },
  },
  breaks: {
    message: {
      code: prog`
struct Student {
    name: &'static str,
    mark: i32,
}

const STUDENTS: [Student; 2] = [
    Student { name: "Asha", mark: 82 },
    Student { name: "Ravi", mark: 74 },
];

fn find(name: &str) -> Option<&'static Student> {
    STUDENTS.iter().find(|s| s.name == name)
}

fn main() {
    for name in ["Asha", "Zoya", "Ravi"] {
        let s = find(name).unwrap();
        println!("{}", s.mark);
    }
}
`,
      kind: 'runtime',
      line: 17,
      shows: '82\ncalled `Option::unwrap()` on a `None` value',
      match: 'on a `None` value',
      why: 'The first report worked. For Zoya, find handed back None, and `unwrap` claims there is a value. Ravi was never reached.',
      fix: prog`
struct Student {
    name: &'static str,
    mark: i32,
}

const STUDENTS: [Student; 2] = [
    Student { name: "Asha", mark: 82 },
    Student { name: "Ravi", mark: 74 },
];

fn find(name: &str) -> Option<&'static Student> {
    STUDENTS.iter().find(|s| s.name == name)
}

fn main() {
    for name in ["Asha", "Zoya", "Ravi"] {
        match find(name) {
            None => println!("no {name}"),
            Some(s) => println!("{}", s.mark),
        }
    }
}
`,
      out: '82\nno Zoya\n74\n',
    },
    repeat: {
      code: prog`
fn evens(xs: &[i32]) -> i32 {
    let mut count = 0;
    for i in 1..xs.len() {
        if xs[i] % 2 == 0 {
            count += 1;
        }
    }
    count
}

fn main() {
    println!("{}", evens(&[4, 7, 8, 10]));
}
`,
      kind: 'wrong',
      line: 3,
      shows: '2\n',
      why: 'There are three. Make the list smaller: [4] gives 0. The loop starts at 1 and never sees number 0.',
      fix: prog`
fn evens(xs: &[i32]) -> i32 {
    let mut count = 0;
    for i in 0..xs.len() {
        if xs[i] % 2 == 0 {
            count += 1;
        }
    }
    count
}

fn main() {
    println!("{}", evens(&[4, 7, 8, 10]));
}
`,
      out: '3\n',
    },
    look: {
      code: prog`
fn main() {
    let marks = [70, 30, 90];
    let mut passed = 0;
    let mut i = 0;
    while i < marks.len() {
        println!("looking at {}", marks[i]);
        if marks[i] >= 40 {
            passed += 1;
            i += 1;
        }
    }
    println!("{passed} passed");
}
`,
      kind: 'forever',
      line: [9, 7],
      shows: 'looking at 70\nlooking at 30\nlooking at 30\nlooking at 30\nlooking at 30\n',
      why: 'The printed line gives it away: i stops moving at 30. The step to the next mark sits inside the if.',
      fix: prog`
fn main() {
    let marks = [70, 30, 90];
    let mut passed = 0;
    let mut i = 0;
    while i < marks.len() {
        println!("looking at {}", marks[i]);
        if marks[i] >= 40 {
            passed += 1;
        }
        i += 1;
    }
    println!("{passed} passed");
}
`,
      out: 'looking at 70\nlooking at 30\nlooking at 90\n2 passed\n',
    },
    halve: {
      code: prog`
fn main() {
    let total = 3725;
    let hours = total / 3600;
    let minutes = total / 60;
    let seconds = total % 60;
    println!("{hours} h {minutes} min {seconds} s");
}
`,
      kind: 'wrong',
      line: 4,
      shows: '1 h 62 min 5 s\n',
      why: 'Hours and seconds are right, so the middle step is broken. 62 minutes still contain the full hour.',
      fix: prog`
fn main() {
    let total = 3725;
    let hours = total / 3600;
    let minutes = total % 3600 / 60;
    let seconds = total % 60;
    println!("{hours} h {minutes} min {seconds} s");
}
`,
      out: '1 h 2 min 5 s\n',
    },
    tests: {
      code: prog`
fn area(w: i32, h: i32) -> i32 {
    w * h
}

fn main() {
    for (w, h, want) in [(2, 3, 6), (3, 4, 12), (5, 1, 6)] {
        let got = area(w, h);
        if got == want {
            println!("{w} {h} ok");
        } else {
            println!("{w} {h} got {got} want {want}");
        }
    }
}
`,
      kind: 'wrong',
      line: 6,
      shows: '2 3 ok\n3 4 ok\n5 1 got 5 want 6\n',
      why: '5 times 1 is 5, so area is right. The expected answer was wrong. Check the test too before you change the code.',
      fix: prog`
fn area(w: i32, h: i32) -> i32 {
    w * h
}

fn main() {
    for (w, h, want) in [(2, 3, 6), (3, 4, 12), (5, 1, 5)] {
        let got = area(w, h);
        if got == want {
            println!("{w} {h} ok");
        } else {
            println!("{w} {h} got {got} want {want}");
        }
    }
}
`,
      out: '2 3 ok\n3 4 ok\n5 1 ok\n',
    },
  },
  arrange: {
    case: {
      before: prog`
fn largest(xs: &[i32]) -> i32 {
    let mut best = xs[0];
    for i in 1..xs.len() - 1 {
        if xs[i] > best {
            best = xs[i];
        }
    }
    best
}

fn main() {`,
      lines: [
        '    let got = largest(&[4, 9]);',
        '    let want = {{9|4}};',
        '    if got {{==|!=}} want {',
        '        println!("right");',
        '    } else {',
        '        println!("got {} want {}", {{got|want}}, want);',
      ],
      after: prog`
    }
}
`,
      free: [[0, 1]],
      out: 'got 4 want 9\n',
    },
    table: {
      before: prog`
fn leap(y: i32) -> bool {
    y % 4 == 0
}

fn main() {
    let tests = [(2024, true), (2023, false), (1900, false)];`,
      lines: [
        '    let mut failed = 0;',
        '    for (year, want) in tests {',
        '        if leap(year) {{!=|==}} want {',
        '            failed += {{1|failed}};',
        '        }',
      ],
      after: prog`
    }
    println!("{failed} failed");
}
`,
      out: '1 failed\n',
    },
  },
  makes: {
    message: {
      idiom: '`match` or `if let Some(s)`. Keep `unwrap()` for what can’t fail.',
      starter: prog`
struct Student {
    name: &'static str,
    mark: i32,
}

const STUDENTS: [Student; 3] = [
    Student { name: "Asha", mark: 82 },
    Student { name: "Ravi", mark: 74 },
    Student { name: "Meena", mark: 91 },
];

fn find(name: &str) -> Option<&'static Student> {
    STUDENTS.iter().find(|s| s.name == name)
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for name in text.split_whitespace().skip(1) {
        let s = find(name).unwrap();
        println!("{}", s.mark);
    }
}
`,
    },
    repeat: {
      idiom: '`xs.iter().min()` hands back an Option, because the list may be empty.',
      starter: prog`
fn smallest(xs: &[i32]) -> i32 {
    let mut best = 0;
    for &x in xs {
        if x < best {
            best = x;
        }
    }
    best
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let xs: Vec<i32> = text.split_whitespace().skip(1).map(|word| word.parse().unwrap()).collect();
    println!("{}", smallest(&xs));
}
`,
    },
    look: {
      idiom: '`best = best.max(run)` replaces the inner if.',
      starter: prog`
fn streak(marks: &[i32]) -> i32 {
    let mut run = 0;
    let mut best = 0;
    for &m in marks {
        if m >= 40 {
            run += 1;
            if run > best {
                best = run;
            }
        }
    }
    best
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let marks: Vec<i32> = text.split_whitespace().skip(1).map(|word| word.parse().unwrap()).collect();
    println!("{}", streak(&marks));
}
`,
    },
    halve: {
      idiom: 'Money as whole paise in an integer. No floats.',
      starter: prog`
fn subtotal(count: i32, price: i32) -> i32 {
    count * price
}

fn discount(amount: i32) -> i32 {
    if amount >= 100 {
        return amount / 10;
    }
    amount
}

fn delivery(amount: i32) -> i32 {
    if amount >= 200 {
        return amount;
    }
    amount + 20
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", delivery(discount(subtotal(v[0], v[1]))));
}
`,
    },
    tests: {
      idiom: 'A list of pairs and `assert_eq!`: every edge is a pair.',
      starter: prog`
fn price(age: i32) -> i32 {
    if age < 5 {
        return 0;
    }
    if age < 17 {
        return 50;
    }
    if age >= 17 {
        return 100;
    }
    70
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    println!("{}", price(line.trim().parse().unwrap()));
}
`,
    },
  },
}
export default pack
