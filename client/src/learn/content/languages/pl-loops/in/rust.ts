import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Loops in Rust. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-loop-ring': {
      code: prog`
let mut n = {=n};          // @start
while n > 0 {           // @test,stop
    println!("{n}");    // @body
    n -= 1;             // @step
}
println!("go!");    // @after
`,
      words: { before: 'let mut n = {n};', test: 'n > 0', body: 'println!(…, n)', step: 'n -= 1;', after: 'println!("go!")' },
    },
    'pl-loop-do': {
      code: prog`
let mut count = 0;      // @start
loop {
    count += 1;         // @body
    n /= 10;            // @step
    if n == 0 {         // @test
        break;
    }
}
println!("{count}");    // @after
`,
      words: { before: 'let mut count = 0;', body: 'count += 1;', step: 'n /= 10;', test: 'n == 0', after: 'println!("{count}")' },
    },
    'pl-loop-for': {
      code: prog`
for i in 0..n {         // @start,test,exit
    println!("{i}");    // @body
}
// the next line           @after
`,
      words: { before: '0..{n}', test: 'i in 0..{n}', body: 'println!("{i}")', after: 'the next line' },
    },
    'pl-loop-each': prog`
let mut total = 0;      // @start
for m in marks {        // @next
    total += m;         // @add
}
println!("{total}");    // @after
`,
    'pl-loop-jump': {
      code: prog`
let mut total = 0;      // @start
for v in values {       // @next
    if v == 0 {         // @look
        continue;       // @skip
    }
    if v < 0 {
        break;          // @stop
    }
    total += v;         // @add
}
println!("{total}");    // @after
`,
      words: { before: 'total = 0', next: 'v in values', look: 'if v …', add: 'total += v;', after: 'println!(…)' },
    },
    'pl-loop-grid': prog`
for r in 0..3 {                    // @start,row
    for c in 0..3 {                // @look
        if grid[r][c] == x {
            println!("{r}");       // @hit
            break;
        }
    }
}                                  // @after
`,
    'pl-loop-max': prog`
let mut best = a[0];    // @start
for x in a {
    if x > best {       // @cmp,hold
        best = x;       // @new
    }
}
println!("{best}");     // @done
`,
  },
  syntax: {
    while: [
      ['while', 'go round again as long as the test is true'],
      ' ',
      ['n > 0', 'the test: asked before every pass'],
      ' ',
      ['{', 'the body starts'],
      '\n    ',
      ['println!("{n}");', 'the body: what repeats'],
      '\n    ',
      ['n -= 1;', 'the update: one less'],
      '\n',
      ['}', 'the body ends: back to the test'],
    ],
    for: [
      ['for', 'once for every number it is given'],
      ' ',
      ['i', 'holds the number of this pass'],
      ' in ',
      ['0', 'the first number'],
      ['..', 'up to, and not including'],
      ['5', 'stop before this one'],
      ' {\n    ',
      ['println!("{i}");', 'the body: runs five times, for 0 to 4'],
      '\n}',
    ],
    list: [
      ['let marks = [72, 35, 90];', 'three numbers in a row, under one name'],
      '\n',
      ['marks[0]', 'the first one, 72: places count from 0'],
      '\n',
      ['marks[1]', 'the second one, 35'],
      '\n',
      ['marks.len()', 'how many there are: 3'],
    ],
    each: [
      ['for', 'once for every item'],
      ' ',
      ['m', 'the item of this pass; you choose the name'],
      ' ',
      ['in', 'take them from here'],
      ' ',
      ['marks', 'the array to walk'],
      ' {\n    ',
      ['total += m;', 'the body uses the item, no position needed'],
      '\n}',
    ],
    jumps: [
      'for v in values {\n    if v == 0 {\n        ',
      ['continue;', 'skip the rest of this pass; take the next item'],
      '\n    }\n    if v < 0 {\n        ',
      ['break;', 'leave the loop now'],
      '\n    }\n    ',
      ['total += v;', 'reached only when neither happened'],
      '\n}',
    ],
    largest: [
      ['let mut best = a[0];', 'true at the start: one item, and it is the largest'],
      '\n',
      ['for x in a {', 'look at one more item each pass'],
      '\n    ',
      ['if x > best {', 'would the sentence be false now?'],
      '\n        ',
      ['best = x;', 'make it true again'],
      '\n    }\n',
      ['}', 'every item was looked at, so it is the answer'],
    ],
  },
  bridge: {
    while: {
      code: 'while n > 0 {\n    println!("{n}");\n    n -= 1;\n}',
      rows: {
        test: { code: 'while n > 0', look: 'while' },
        block: { code: '{ … }', look: 'braces' },
        step: { code: 'n -= 1', look: '-=', note: 'There is no `n--`, and n must be `let mut`.' },
        tenth: { code: 'n / 10', look: '/', means: 'whole' },
        forever: { code: 'loop { … }', look: 'loop' },
      },
    },
    for: {
      code: 'for i in 0..5 {\n    println!("{i}");\n}',
      rows: {
        up: { code: '0..5', look: '..' },
        both: { code: '1..=5', look: '..=', note: 'The `=` includes the end.' },
        down: { code: '(1..=5).rev()', look: 'rev' },
        twos: { code: '(0..10).step_by(2)', look: 'step_by' },
        inside: { code: 'i += 2', look: '+=', means: 'refused', note: 'Does not compile: i belongs to the loop.' },
      },
    },
    each: {
      code: 'for m in marks {\n    total += m;\n}',
      rows: {
        item: { code: 'for m in marks', look: 'in', note: 'A `Vec` is used up by this. To keep it, write `for m in &marks`.' },
        index: { code: 'for (i, m) in marks.iter().enumerate()', look: '.enumerate' },
        letters: { code: 'for ch in word.chars()', look: 'chars' },
        change: { code: 'm = 0', look: 'assign', means: 'refused', note: 'Does not compile. Write `for m in &mut marks` and `*m = 0`.' },
      },
    },
    jumps: {
      code: 'for v in values {\n    if v == 0 {\n        continue;\n    }\n    if v < 0 {\n        break;\n    }\n    total += v;\n}',
      rows: {
        break: { code: 'break;', look: 'break' },
        continue: { code: 'continue;', look: 'continue' },
        label: { code: 'break \'rows;', look: 'label\'', note: 'Name the outer loop first: `\'rows: for …`.' },
        else: { none: true, instead: 'Set a flag before `break` and test it after the loop.' },
        value: { code: 'break n * 2;', look: 'value', only: true, note: 'A `loop` can hand back a value: `let x = loop { … };`' },
      },
    },
    largest: {
      code: 'let mut best = a[0];\nfor x in a {\n    if x > best {\n        best = x;\n    }\n}',
      rows: {
        built: { code: 'a.iter().max()', look: 'iter.max' },
        lowest: { code: 'i32::MIN', look: 'i32::MIN' },
      },
    },
  },
  labs: {
    digits: {
      code: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut n: i32 = line.trim().parse().unwrap();
    let mut digits = 0;
    while n > 0 {
        digits += 1;
        n /= 10;
    }
    println!("digits: {digits}");
}
`,
      out: 'digits: 4\n',
    },
    'digits-zero': {
      code: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut n: i32 = line.trim().parse().unwrap();
    let mut digits = 0;
    loop {
        digits += 1;
        n /= 10;
        if n == 0 {
            break;
        }
    }
    println!("digits: {digits}");
}
`,
      out: 'digits: 1\n',
    },
    evens: {
      code: prog`
fn main() {
    for i in (0..10).step_by(2) {
        println!("{i}");
    }
}
`,
      out: '0\n2\n4\n6\n8\n',
    },
    passed: {
      code: prog`
fn main() {
    let marks = [72, 35, 90, 58];
    let mut passed = 0;
    for m in marks {
        if m >= 40 {
            passed += 1;
        }
    }
    println!("passed {passed} of {}", marks.len());
}
`,
      out: 'passed 3 of 4\n',
    },
    'skip-stop': {
      code: prog`
fn main() {
    let values = [4, 0, 7, -2, 5];
    let mut sum = 0;
    for v in values {
        if v == 0 {
            continue;
        }
        if v < 0 {
            break;
        }
        sum += v;
    }
    println!("sum {sum}");
}
`,
      out: 'sum 11\n',
    },
    grid: {
      code: prog`
fn main() {
    let grid = [[1, 2, 3], [4, 8, 6], [7, 8, 9]];
    // 'rows is a name for the outer loop
    'rows: for (r, row) in grid.iter().enumerate() {
        for (c, x) in row.iter().enumerate() {
            if *x == 8 {
                println!("row {r}, column {c}");
                break 'rows; // leaves both loops
            }
        }
    }
}
`,
      out: 'row 1, column 1\n',
    },
    tie: {
      code: prog`
fn main() {
    let a = [5, 9, 2, 9];
    let (mut first, mut last) = (0, 0);
    for i in 1..a.len() {
        if a[i] > a[first] {
            first = i;
        }
        if a[i] >= a[last] {
            last = i;
        }
    }
    println!("first {first}");
    println!("last {last}");
}
`,
      out: 'first 1\nlast 3\n',
    },
    collatz: {
      code: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut n: i64 = line.trim().parse().unwrap();
    let mut passes = 0;
    while n != 1 {
        if n % 2 == 0 {
            n /= 2;
        } else {
            n = 3 * n + 1;
        }
        passes += 1;
    }
    println!("passes: {passes}");
}
`,
      out: 'passes: 8\n',
    },
  },
  breaks: {
    'no-update': {
      code: prog`
fn main() {
    let n = 3;
    while n > 0 {
        println!("{n}");
    }
    println!("go!");
}
`,
      line: 4,
      missing: true,
      kind: 'forever',
      shows: '3\n3\n3\n3\n3\n3\n3\n3\n',
      why: 'n is 3 for ever, so the test is always true. Something in the body has to change n.',
      fix: prog`
fn main() {
    let mut n = 3;
    while n > 0 {
        println!("{n}");
        n -= 1;
    }
    println!("go!");
}
`,
      out: '3\n2\n1\ngo!\n',
    },
    'off-by-one': {
      code: prog`
fn main() {
    let mut total = 0;
    for i in 1..5 {
        total += i;
    }
    println!("{total}");
}
`,
      line: 3,
      kind: 'wrong',
      shows: '10\n',
      why: '1..5 stops before 5, so the 5 was never added.',
      fix: prog`
fn main() {
    let mut total = 0;
    for i in 1..=5 {
        total += i;
    }
    println!("{total}");
}
`,
      out: '15\n',
    },
    position: {
      code: prog`
fn main() {
    let marks = [72, 35, 90];
    for m in marks {
        println!("{}", marks[m]);
    }
}
`,
      line: 4,
      kind: 'runtime',
      shows: 'thread \'main\' panicked at main.rs:4:24:\nindex out of bounds: the len is 3 but the index is 72\nnote: run with `RUST_BACKTRACE=1` environment variable to display a backtrace\n',
      match: 'index out of bounds: the len is 3 but the index is 72',
      why: 'm is already the item, 72. `marks[72]` asks for a place that does not exist.',
      fix: prog`
fn main() {
    let marks = [72, 35, 90];
    for m in marks {
        println!("{m}");
    }
}
`,
      out: '72\n35\n90\n',
    },
    'skipped-update': {
      code: prog`
fn main() {
    let mut i = 0;
    while i < 5 {
        if i == 2 {
            continue;
        }
        println!("{i}");
        i += 1;
    }
}
`,
      line: [5, 8],
      kind: 'forever',
      shows: '0\n1\n',
      why: 'At 2, `continue` jumps over the update too. i stays 2, and the loop goes round in silence.',
      fix: prog`
fn main() {
    for i in 0..5 {
        if i == 2 {
            continue;
        }
        println!("{i}");
    }
}
`,
      out: '0\n1\n3\n4\n',
    },
    'from-zero': {
      code: prog`
fn main() {
    let a = [-8, -3, -5];
    let mut best = 0;
    for x in a {
        if x > best {
            best = x;
        }
    }
    println!("{best}");
}
`,
      line: 3,
      kind: 'wrong',
      shows: '0\n',
      why: '0 is not in the list. "best is the largest so far" was false from the start, and nothing ever beat it.',
      fix: prog`
fn main() {
    let a = [-8, -3, -5];
    let mut best = a[0];
    for x in a {
        if x > best {
            best = x;
        }
    }
    println!("{best}");
}
`,
      out: '-3\n',
    },
  },
  arrange: {
    halves: {
      before: 'fn main() {',
      lines: ['    let mut n = 100;', '    while {{n > 0|n < 0}} {', '        println!("{n}");', '        n = {{n / 2|n - 2}};', '    }'],
      after: '}',
      out: '100\n50\n25\n12\n6\n3\n1\n',
    },
    countdown: {
      before: 'fn main() {',
      lines: ['    for i in ({{1..=5|1..5}}){{.rev()|.step_by(1)}} {', '        println!("{i}");', '    }', '    println!("go!");'],
      after: '}',
      out: '5\n4\n3\n2\n1\ngo!\n',
    },
    total: {
      before: 'fn main() {\n    let marks = [72, 35, 90, 58];',
      lines: ['    let mut total = {{0|1}};', '    for m in marks {', '        total {{+=|=}} m;', '    }', '    println!("{total}");'],
      after: '}',
      out: '255\n',
    },
    search: {
      before: 'fn main() {',
      lines: ['    for v in [3, 8, 5, 9] {', '        if v {{>|<}} 5 {', '            println!("{v}");', '            {{break|continue}};', '        }'],
      after: '    }\n}',
      out: '8\n',
    },
    smallest: {
      before: 'fn main() {\n    let a = [31, 12, 74, 55];',
      lines: ['    let mut best = {{a[0]|0}};', '    for x in a {', '        if x {{<|>}} best {', '            best = x;', '        }'],
      after: '    }\n    println!("{best}");\n}',
      out: '12\n',
    },
  },
  makes: {
    doubling: { starter: 'use std::io;\n\nfn main() {\n    let mut line = String::new();\n    io::stdin().read_line(&mut line).unwrap();\n    let goal: i32 = line.trim().parse().unwrap();\n\n    // your code here\n}\n', idiom: '`days += 1`: Rust has no `++`, and what changes needs `let mut`.' },
    table: { starter: 'use std::io;\n\nfn main() {\n    let mut line = String::new();\n    io::stdin().read_line(&mut line).unwrap();\n    let n: i32 = line.trim().parse().unwrap();\n\n    // your code here\n}\n', idiom: '`1..=5`: the `=` says that the end counts.' },
    above: { starter: 'use std::io::{self, Read};\n\nfn main() {\n    let mut text = String::new();\n    io::stdin().read_to_string(&mut text).unwrap();\n    let temps: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();\n\n    // your code here\n}\n', idiom: '`for &t in &temps` only looks at the list; `for t in temps` uses it up.' },
    'first-negative': { starter: 'use std::io::{self, Read};\n\nfn main() {\n    let mut text = String::new();\n    io::stdin().read_to_string(&mut text).unwrap();\n    let xs: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();\n\n    // your code here\n}\n', idiom: '`xs.iter().position(|&x| x < 0)` does this search, and gives `None` when nothing fits.' },
    streak: { starter: 'use std::io::{self, Read};\n\nfn main() {\n    let mut text = String::new();\n    io::stdin().read_to_string(&mut text).unwrap();\n    let days: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();\n\n    // your code here\n}\n', idiom: '`best = best.max(now);` says it in one line.' },
  },
  questions: {
    'lp-while-count': { code: 'let mut n = 50;\nwhile n > 1 {\n    n = n / 2;\n}' },
    'lp-while-forever': { code: 'let mut i = 1;\nwhile i != 10 {\n    i += 2;\n}' },
    'lp-for-range': { code: 'for i in (2..10).step_by(3) {\n    println!("{i}");\n}' },
    'lp-each-index': { options: ['for (i, m) in marks.iter().enumerate()', 'for m in marks', 'for i in marks'], miss: ['', 'This gives the items and never says where they are.', 'Naming it i does not help: it still gets the item.'], explain: 'enumerate() gives a pair, the position and the item, on every pass.' },
    'lp-each-js': { code: 'for x in [10, 20] {\n    println!("{x}");\n}' },
    'lp-brk-trace': { code: 'let mut s = 0;\nfor v in [3, -1, 4, 0, 6, 2] {\n    if v < 0 {\n        continue;\n    }\n    if v == 0 {\n        break;\n    }\n    s += v;\n}\nprintln!("{s}");' },
    'lp-brk-inner': { code: 'for r in 0..3 {\n    for c in 0..3 {\n        if c == 1 {\n            break;\n        }\n        println!("{r} {c}");\n    }\n}' },
  },
}
export default pack
