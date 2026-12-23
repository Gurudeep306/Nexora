import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Reading input and printing output in Rust. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-io-streams': prog`
let mut name = String::new();   // @start
stdin().read_line(&mut name)   // @read
  .unwrap();   // @read
let name = name.trim_end();   // @read
println!("Hello, {}!", name);   // @write
`,
    'pl-io-lines': prog`
let mut a = String::new();   // @start
let mut b = String::new();   // @start
stdin().read_line(&mut a)   // @first
  .unwrap();   // @first
let a = a.trim_end();   // @trim
stdin().read_line(&mut b)   // @second
  .unwrap();   // @second
let b = b.trim_end();   // @trim2
println!("{} {}", b, a);   // @print
`,
    'pl-io-numbers': prog`
let mut line = String::new();   // @start
stdin().read_line(&mut line)   // @start
  .unwrap();   // @start
let mut parts =   // @start
  line.split_whitespace();   // @start
let a: i32 = parts.next()   // @a
  .unwrap().parse().unwrap();   // @a
let b: i32 = parts.next()   // @b
  .unwrap().parse().unwrap();   // @b
println!("{}", a + b);   // @print
`,
    'pl-io-width': prog`
println!("{:4}", 7);   // @start,one
println!("{:4}", 42);   // @two
println!("{:4}", 365);   // @three,done
`,
    'pl-io-buffer': prog`
println!("1");   // @slow1
println!("2");   // @slow2
println!("3");   // @slow3
writeln!(out, "1").unwrap();   // @fill1
writeln!(out, "2").unwrap();   // @fill2
writeln!(out, "3").unwrap();   // @fill3
out.flush().unwrap();   // @flush
`,
  },
  syntax: {
    'read-two': [
      'let mut parts = line',
      ['.split_whitespace()', 'cut into pieces at the spaces'],
      ';\nlet a: i32 = parts',
      ['.next()', 'the next piece'],
      ['.unwrap()', 'stop if there is none'],
      '\n    ',
      ['.parse()', 'makes a number out of it'],
      ['.unwrap()', 'stop if it is no number'],
      ';',
    ],
    'read-line': [
      ['String::new()', 'an empty text'],
      '\n',
      ['std::io::stdin()', 'the input'],
      '.',
      ['read_line', 'reads one line'],
      '(',
      ['&mut name', 'and adds it to this text'],
      ')',
      ['.unwrap()', 'stop if reading fails'],
    ],
    trim: [
      's.',
      ['trim()', 'spaces and line ends at both ends go away'],
    ],
    'read-int': [
      ['line', 'the text you read'],
      ['.trim()', 'without its line end'],
      ['.parse()', 'makes a number out of it'],
      ['.unwrap()', 'stop if it is no number'],
    ],
    width: [
      'println!("{',
      [':4', 'at least 4 places wide'],
      '}", ',
      ['n', 'pushed to the right end'],
      ');',
    ],
    fast: [
      'let mut out = ',
      ['BufWriter::new', 'collects what you print'],
      '(std::io::stdout());\n',
      ['writeln!', 'prints into out'],
      '(out, "{}", n).unwrap();',
    ],
  },
  bridge: {
    streams: {
      code: 'stdin().read_line(&mut s)\nprintln!("hi")\neprintln!("note")',
      rows: {
        line: { code: 'stdin().read_line(&mut s)', look: 'read_line' },
        out: { code: 'println!("hi")', look: 'println!' },
        err: { code: 'eprintln!("note")', look: 'eprintln!' },
      },
    },
    lines: {
      code: 'stdin().read_line(&mut s)',
      rows: {
        kept: { code: 'read_line', look: 'read_line', means: 'kept', note: 'The line end stays: cut it off.' },
        trim: { code: 's.trim()', look: 'trim' },
        end: { code: 'Ok(0)', look: 'Ok(0)', note: 'Zero bytes read: no line is left.' },
      },
    },
    numbers: {
      code: 'let mut parts = line.split_whitespace();\nlet a: i32 = parts.next().unwrap().parse().unwrap();',
      rows: {
        one: { code: 'line.trim().parse::<i32>()', look: 'parse' },
        two: { code: 'line.split_whitespace()', look: 'split_whitespace', note: 'Then parse each part.' },
        bad: { code: 'Err', look: 'Err', note: 'unwrap() stops the program.' },
        then: { none: true, instead: 'No trap: read_line always reads whole lines.' },
      },
    },
    printing: {
      code: 'print!("{}", n)\nprintln!("{} {}", a, b)\nprintln!("{:4}", n);',
      rows: {
        stay: { code: 'print!("{}", n)', look: 'print!' },
        between: { code: 'println!("{} {}", a, b)', look: '"{} {}"', means: 'you', note: 'You write the space.' },
        width: { code: 'println!("{:4}", n);', look: '{:4}' },
      },
    },
    fast: {
      code: 'writeln!(out, "1").unwrap();\nout.flush().unwrap();',
      rows: {
        read: { code: 'read_to_string(&mut s)', look: 'read_to_string' },
        write: { code: 'BufWriter::new(stdout())', look: 'BufWriter' },
        now: { code: 'out.flush()', look: 'flush', note: 'Needs use std::io::Write.' },
      },
    },
  },
  labs: {
    greet: {
      code: prog`
fn main() {
    let mut name = String::new();
    std::io::stdin().read_line(&mut name).unwrap();
    let name = name.trim_end();
    println!("Hello, {}!", name);
}
`,
      out: 'Hello, Asha!\n',
    },
    swap: {
      code: prog`
fn main() {
    let mut a = String::new();
    std::io::stdin().read_line(&mut a).unwrap();
    let a = a.trim_end();
    let mut b = String::new();
    std::io::stdin().read_line(&mut b).unwrap();
    let b = b.trim_end();
    println!("{} {}", b, a);
}
`,
      out: 'Goa Pune\n',
    },
    add: {
      code: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let mut parts = line.split_whitespace();
    let a: i32 = parts.next().unwrap().parse().unwrap();
    let b: i32 = parts.next().unwrap().parse().unwrap();
    println!("{}", a + b);
}
`,
      out: '42\n',
    },
    brackets: {
      code: prog`
fn main() {
    println!("[{:4}]", 42);
}
`,
      out: '[  42]\n',
    },
    template: {
      code: prog`
use std::io::Write;

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: i64 = parts.next().unwrap().parse().unwrap();
    let b: i64 = parts.next().unwrap().parse().unwrap();
    let mut out = std::io::BufWriter::new(std::io::stdout());
    writeln!(out, "{}", a * b).unwrap();
}
`,
      out: '35\n',
    },
  },
  breaks: {
    judge: {
      code: prog`
fn main() {
    println!("Your name?");
    let mut name = String::new();
    std::io::stdin().read_line(&mut name).unwrap();
    let name = name.trim_end();
    println!("Hello, {}!", name);
}
`,
      line: 2,
      kind: 'wrong',
      shows: 'Your name?\nHello, Asha!\n',
      why: 'A judge gives the input and compares everything you print. "Your name?" was not asked for, so the answer counts as wrong.',
      fix: prog`
fn main() {
    let mut name = String::new();
    std::io::stdin().read_line(&mut name).unwrap();
    let name = name.trim_end();
    println!("Hello, {}!", name);
}
`,
      out: 'Hello, Asha!\n',
    },
    greeting: {
      code: prog`
fn main() {
    let mut name = String::new();
    std::io::stdin().read_line(&mut name).unwrap();
    println!("Hello, {}!", name);
}
`,
      line: 3,
      missing: true,
      kind: 'wrong',
      shows: 'Hello, Asha Rao\n!\n',
      why: 'The line end was read too, so the ! landed on a new line. Cut it off.',
      fix: prog`
fn main() {
    let mut name = String::new();
    std::io::stdin().read_line(&mut name).unwrap();
    let name = name.trim_end();
    println!("Hello, {}!", name);
}
`,
      out: 'Hello, Asha Rao!\n',
    },
    'text-sum': {
      code: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let mut parts = line.split_whitespace();
    let a = parts.next().unwrap();
    let b = parts.next().unwrap();
    println!("{}", a + b);
}
`,
      line: [5, 6],
      kind: 'compile',
      shows: 'error[E0369]: cannot add `&str` to `&str`\n --> main.rs:7:22\n  |\n7 |     println!("{}", a + b);\n  |                    - ^ - &str\n  |                    | |\n  |                    | `+` cannot be used to concatenate two `&str` strings\n  |                    &str\n  |\n  = note: string concatenation requires an owned `String` on the left\nhelp: create an owned `String` from a string reference\n  |\n7 |     println!("{}", a.to_owned() + b);\n  |                     +++++++++++',
      match: 'cannot add',
      why: 'a and b are still pieces of text, and Rust won\'t add those. Parse them into numbers first.',
      fix: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let mut parts = line.split_whitespace();
    let a: i32 = parts.next().unwrap().parse().unwrap();
    let b: i32 = parts.next().unwrap().parse().unwrap();
    println!("{}", a + b);
}
`,
      out: '9\n',
    },
    'one-space': {
      code: prog`
fn main() {
    let a = 3;
    let b = 4;
    println!("{}", a, b);
}
`,
      line: 4,
      kind: 'compile',
      shows: 'error: argument never used\n --> main.rs:4:23\n  |\n4 |     println!("{}", a, b);\n  |              ----     ^ argument never used\n  |              |\n  |              formatting specifier missing',
      match: 'argument never used',
      why: 'Two values, but only one gap. Write a gap for each, with a space between.',
      fix: prog`
fn main() {
    let a = 3;
    let b = 4;
    println!("{} {}", a, b);
}
`,
      out: '3 4\n',
    },
    flush: { none: true, instead: 'A BufWriter hands over by itself when its variable goes away. Java and Go writers wait for you to say so.' },
  },
  arrange: {
    multiply: {
      before: 'use std::io::Write;\n\nfn main() {\n    let text = std::io::read_to_string(std::io::stdin()).unwrap();\n    let mut parts = text.split_whitespace();\n    let mut out = std::io::BufWriter::new(std::io::stdout());\n    let a: i64 = parts.next().unwrap().parse().unwrap();',
      lines: [
        '    let b: i64 = parts.next().unwrap().parse().unwrap();',
        '    let area = a {{*|+|-}} b;',
        '    writeln!(out, "{}", area).unwrap();',
      ],
      after: '}',
      out: '42\n',
    },
    double: {
      before: 'fn main() {\n    let mut line = String::new();',
      lines: [
        '    std::io::stdin().read_line(&mut line).unwrap();',
        '    let n: i32 = line.trim().parse().unwrap();',
        '    println!("{}", n * {{2|1|3}});',
      ],
      after: '}',
      out: '42\n',
    },
  },
  makes: {
    welcome: {
      starter: prog`
fn main() {
    let mut city = String::new();
    std::io::stdin().read_line(&mut city).unwrap();
    let city = city.trim_end();
    println!("{}", city);
}
`,
      idiom: '`trim_end()` right after the read, under the same name: a habit worth copying.',
    },
    surname: {
      starter: prog`
fn main() {
    let mut first = String::new();
    std::io::stdin().read_line(&mut first).unwrap();
    let first = first.trim_end();
    let mut last = String::new();
    std::io::stdin().read_line(&mut last).unwrap();
    let last = last.trim_end();
    println!("{} {}", first, last);
}
`,
      idiom: 'Names such as `first` and `last` make the print line easy to check.',
    },
    area: {
      starter: prog`
fn main() {
    let width = 3;
    let height = 4;
    println!("{}", width * height);
}
`,
      idiom: '`split_whitespace` and `parse` always go together like this.',
    },
    column: {
      starter: prog`
fn main() {
    // This part reads a, b and c.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: i32 = parts.next().unwrap().parse().unwrap();
    let b: i32 = parts.next().unwrap().parse().unwrap();
    let c: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", a);
    println!("{}", b);
    println!("{}", c);
}
`,
      idiom: 'Numbers go right and texts go left by themselves; `>` and `<` choose.',
    },
    three: {
      starter: prog`
use std::io::Write;

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: i64 = parts.next().unwrap().parse().unwrap();
    let b: i64 = parts.next().unwrap().parse().unwrap();
    let c: i64 = parts.next().unwrap().parse().unwrap();
    // print the sum through a BufWriter
}
`,
      idiom: '`io::stdout().lock()` in the `BufWriter` saves a little more time.',
    },
  },
  questions: {
  },
}
export default pack
