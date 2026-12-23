import type { LangPack } from '../../pack'
import { BT, prog } from '../../prog'

/** Booleans and conditions, in Rust. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-cond-question': prog`
let marks: i32 = line            // @start
    .trim().parse().unwrap();
let passed = marks >= 40;       // @ask,answer,store
`,
    'pl-cond-range': prog`
let ok = 3 <= x                 // @start,low,out
    && x <= 7;                  // @high,both,!out
`,
    'pl-cond-leap': prog`
let leap = (y % 4 == 0          // @start,d4,skip100
    && y % 100 != 0)            // @d100,and,skip400,!skip100
    || y % 400 == 0;            // @d400,done,!skip400
`,
    'pl-cond-short': prog`
let big = x != 0                // @start,left,skip,off,done
    && 10 / x >= 2;             // @right,!skip,!off
`,
    'pl-cond-demorgan': prog`
let left1 = !(a && b);          // @start1,row1
let right1 = !a || !b;          // @row1,same1
let left2 = !(a || b);          // @start2,row2
let right2 = !a && !b;          // @row2,same2
`,
    'pl-cond-truthy': prog`
let truth: bool = value;        // @start,test,done
`,
  },
  syntax: {
    store: [['let', 'makes a new name'], ' ', ['passed', 'Rust works out its type: bool'], ' ', ['=', 'stores what is on its right'], ' ', ['marks >= 40', 'a question; its answer is true or false'], ';'],
    six: [['<', 'below'], '   ', ['<=', 'below or equal'], '   ', ['>', 'above'], '   ', ['>=', 'above or equal'], '   ', ['==', 'equal'], '   ', ['!=', 'not equal']],
    range: [['3 <= x', 'first question: is x at least 3?'], ' ', ['&&', 'and: both answers must be true'], ' ', ['x <= 7', 'second question: is x at most 7?']],
    logic: ['(', ['sat || sun', 'or: true when at least one is'], ') ', ['&&', 'and: true when both sides are'], ' ', ['!exam', 'not: turns true into false, false into true']],
    guard: [['x != 0', 'the guard, always checked first'], ' ', ['&&', 'stops here when the guard is false'], ' ', ['10 / x >= 2', 'runs only when dividing is safe']],
    empty: ['let typed = ', ['!', 'not: turns the answer round'], ['name', 'the text to test'], ['.is_empty()', 'true when there is nothing in it'], ';'],
  },
  bridge: {
    store: {
      code: prog`
let passed = marks >= 40;
println!("{passed}");`,
      rows: {
        name: { code: 'let passed = …', look: 'let x =' },
        prints: { code: 'true', look: 'true' },
      },
    },
    range: {
      code: 'let ok = 3 <= x && x <= 7;',
      rows: {
        both: { code: '3 <= x && x <= 7', look: '&&' },
        chain: { none: true, instead: 'Does not compile. Write both questions, joined with &&.' },
        equal: { code: 'x == 9', look: '==' },
      },
    },
    logic: {
      code: 'let free = (sat || sun) && !exam;',
      rows: {
        and: { code: 'sat && sun', look: '&&' },
        or: { code: 'sat || sun', look: '||' },
        not: { code: '!exam', look: '!' },
      },
    },
    guard: {
      code: 'let big = x != 0 && 10 / x >= 2;',
      rows: {
        stop: { code: 'a && b', look: '&&' },
        fallback: { none: true, instead: 'Text can\'t stand beside ||. Use if name.is_empty() { "guest" } else { name }.' },
      },
    },
    empty: {
      code: 'let typed = !name.is_empty();',
      rows: {
        number: { none: true, instead: 'Does not compile: only a real true or false can be a condition. Write count != 0.' },
        text: { code: '!name.is_empty()', look: '!is_empty()' },
        list: { none: true, instead: "A Vec can't be a condition. Ask !cart.is_empty()." },
      },
    },
  },
  labs: {
    store: {
      code: prog`
fn main() {
    let marks = 72;
    let passed = marks >= 40;
    let topper = marks > 90;
    println!("{passed}");
    println!("{topper}");
}
`,
      out: 'true\nfalse\n',
      ask: { why: '72 is at least 40 but not above 90. Rust prints the words, never 1 and 0.' },
    },
    edges: {
      code: prog`
fn main() {
    let x = 10;
    println!("{}", x < 10);
    println!("{}", x <= 10);
    println!("{}", x != 10);
}
`,
      out: 'false\ntrue\nfalse\n',
    },
    not: {
      code: prog`
fn main() {
    let rain = false;
    let cold = false;
    println!("{}", !rain && cold);
    println!("{}", !(rain && cold));
}
`,
      out: 'false\ntrue\n',
    },
    guard: {
      code: prog`
fn main() {
    let x = 0;
    println!("{}", x != 0 && 10 / x >= 2);
    println!("still running");
}
`,
      out: 'false\nstill running\n',
      ask: { options: ['`true`, then `still running`', '`false`, then `still running`', 'it stops: division by zero'], miss: ['x is 0, so the first question already says no.', '', 'It would, with the sides swapped. The guard goes first.'] },
    },
    truthy: {
      code: prog`
fn main() {
    let count = -1;
    let name = "";
    println!("{}", count != 0);
    println!("{}", !name.is_empty());
}
`,
      out: 'true\nfalse\n',
      ask: { why: 'Each line asks a real question, so Rust accepts it: -1 is not 0, and the name is empty.' },
    },
  },
  breaks: {
    spelling: {
      kind: 'compile',
      line: 2,
      code: prog`
fn main() {
    let passed = True;
    println!("{passed}");
}
`,
      shows: prog`
error[E0425]: cannot find value ${BT}True${BT} in this scope
 --> main.rs:2:18
  |
2 |     let passed = True;
  |                  ^^^^ not found in this scope
  |
help: you may want to use a bool value instead
  |
2 -     let passed = True;
2 +     let passed = true;
  |`,
      match: 'error[E0425]: cannot find value `True` in this scope',
      why: 'Rust spells them true and false, all small letters.',
      fix: prog`
fn main() {
    let passed = true;
    println!("{passed}");
}
`,
      out: 'true\n',
    },
    assign: {
      kind: 'compile',
      line: 3,
      code: prog`
fn main() {
    let mut x = 3;
    let same: bool = (x = 5);
    println!("{same}");
    println!("x is {x}");
}
`,
      shows: prog`
error[E0308]: mismatched types
 --> main.rs:3:22
  |
3 |     let same: bool = (x = 5);
  |                      ^^^^^^^ expected ${BT}bool${BT}, found ${BT}()${BT}
  |
help: you might have meant to compare for equality
  |
3 |     let same: bool = (x == 5);
  |                          +`,
      match: 'error[E0308]: mismatched types',
      why: 'One = stores, and in Rust storing gives no useful value back. Two == ask.',
      fix: prog`
fn main() {
    let x = 3;
    let same: bool = x == 5;
    println!("{same}");
    println!("x is {x}");
}
`,
      out: 'false\nx is 3\n',
    },
    either: {
      kind: 'compile',
      line: 3,
      code: prog`
fn main() {
    let day = 2;
    let weekend = day == 6 || 7;
    println!("{weekend}");
}
`,
      shows: prog`
error[E0308]: mismatched types
 --> main.rs:3:31
  |
3 |     let weekend = day == 6 || 7;
  |                   --------    ^ expected ${BT}bool${BT}, found integer
  |                   |
  |                   expected because this is ${BT}bool${BT}`,
      match: 'expected `bool`, found integer',
      why: 'The right side is just 7, not a question. Ask the full question twice.',
      fix: prog`
fn main() {
    let day = 2;
    let weekend = day == 6 || day == 7;
    println!("{weekend}");
}
`,
      out: 'false\n',
    },
    order: {
      kind: 'runtime',
      line: 7,
      code: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let x: i32 = line.trim().parse().unwrap();
    println!("{}", 10 / x >= 2 && x != 0);
}
`,
      shows: prog`
thread 'main' panicked at main.rs:7:20:
attempt to divide by zero`,
      match: 'attempt to divide by zero',
      why: 'The left side runs first. A guard on the right is too late.',
      fix: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let x: i32 = line.trim().parse().unwrap();
    println!("{}", x != 0 && 10 / x >= 2);
}
`,
      out: 'false\n',
    },
    truthy: {
      kind: 'compile',
      line: 3,
      code: prog`
fn main() {
    let count = 3;
    let any: bool = count;
    println!("{any}");
}
`,
      shows: prog`
error[E0308]: mismatched types
 --> main.rs:3:21
  |
3 |     let any: bool = count;
  |              ----   ^^^^^ expected ${BT}bool${BT}, found integer
  |              |
  |              expected due to this`,
      match: 'expected `bool`, found integer',
      why: 'A number is never true or false in Rust. Say what you mean: count != 0.',
      fix: prog`
fn main() {
    let count = 3;
    let any: bool = count != 0;
    println!("{any}");
}
`,
      out: 'true\n',
    },
  },
  arrange: {
    range: {
      before: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let youngest = numbers.next().unwrap();
    let oldest = numbers.next().unwrap();`,
      lines: [
        '    let above = youngest {{>=|>}} 13;',
        '    let below = oldest {{<=|<}} 19;',
        '    let teens = above && below;',
        '    println!("{}", if teens { "yes" } else { "no" });',
      ],
      after: prog`
}
`,
      out: 'yes\n',
      free: [[0, 1]],
    },
    bonus: {
      before: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut marks: i32 = line.trim().parse().unwrap();`,
      lines: [
        '    marks = marks + 5;',
        '    let passed = marks {{>=|>}} 40;',
        '    println!("{}", if passed { "yes" } else { "no" });',
      ],
      after: prog`
}
`,
      out: 'yes\n',
    },
  },
  makes: {
    pass: {
      starter: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let marks: i32 = line.trim().parse().unwrap();
    let passed = false; // change this, using marks
    println!("{}", if passed { "yes" } else { "no" });
}
`,
      idiom: 'Yes-or-no functions start with `is_` or `has_`, like `is_empty()`.',
    },
    leap: {
      starter: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let year: i32 = line.trim().parse().unwrap();
    let leap = year % 4 == 0; // not the whole rule yet
    println!("{}", if leap { "yes" } else { "no" });
}
`,
      idiom: 'Often seen the other way round: `year % 4 == 0 && (year % 100 != 0 || year % 400 == 0)`.',
    },
    average: {
      starter: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let total = numbers.next().unwrap();
    let count = numbers.next().unwrap();
    let good = total / count >= 40; // unsafe when count is 0
    println!("{}", if good { "yes" } else { "no" });
}
`,
      idiom: 'Rust can also divide with care: `total.checked_div(count)` gives `None` for a count of 0.',
    },
    digits: {
      starter: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    let two = n >= 10;
    println!("{}", if two { "yes" } else { "no" });
}
`,
      idiom: 'Rust programmers ask the range itself: `(10..=99).contains(&n)`.',
    },
    left: {
      starter: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let left: i32 = line.trim().parse().unwrap();
    let some = left != 0;
    println!("{}", if some { "yes" } else { "no" });
}
`,
      idiom: 'For a list the usual question is `!tickets.is_empty()`.',
    },
  },
}
export default pack
