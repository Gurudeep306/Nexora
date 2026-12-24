import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Borrowing. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rust-bor-look': prog`
let v = vec![{=v}];        // @make
let a = &v;                // @first
let b = &v;                // @second
println!("{}", a[0]);      // @read
// a[0] = 9;  refused   @write
println!("{v:?}");         // @owner
`,
    'pl-rust-bor-change': prog`
fn add(r: &mut Vec<i32>) { // @call
  r.push({=x});            // @push
}                          // @end
// in main
let mut v = vec![{=v}];    // @make
add(&mut v);
println!("{v:?}");         // @back
`,
    'pl-rust-bor-either': prog`
let mut v = vec![{=v}];    // @make
let first = &v[0];         // @look
// v.push({=x});  what if?  @push,moved,refuse
println!("{first}");       // @use
`,
    'pl-rust-bor-until': prog`
let mut v = vec![3, 1];    // @make
let first = &v[0];         // @look
println!("{first}");       // @read
v.push({=x});              // @push
// println!("{first}");    @again
`,
    'pl-rust-bor-message': prog`
let mut v = vec![3, 1];    // @head
let first = &v[0];         // @loan
v.push({=x});              // @clash,fix
println!("{first}");       // @later
`,
  },
  syntax: {
    ref: [
      'let r = ',
      ['&s', 'an arrow to s; s stays the owner'],
      ';\nfn show(',
      ['text: &str', 'only looks at a text'],
      ')\n\n',
      ['r.len()', 'the dot follows the arrow'],
      '\n',
      ['*x > 3', 'the star: the number x leads to'],
    ],
    refmut: [
      'let ',
      ['mut v', 'the owner allows changes'],
      ' = vec![1];\nfn add(',
      ['r: &mut Vec<i32>', 'wants to change what it is lent'],
      ')\nadd(',
      ['&mut v', 'you agree, and it can be seen here'],
      ');',
    ],
    rule: [
      ['let a = &v; let b = &v;', 'fine: both only look'],
      '\n',
      ['let c = &mut v;', 'fine, if a and b are not used below'],
      '\n',
      ['let d = &mut v;', 'refused, if c is used below'],
    ],
    span: [
      'let first = ',
      ['&v[0]', 'the loan starts'],
      ';\n',
      ['println!("{first}");', 'the last use: the loan ends here'],
      '\n',
      ['v.push(4);', 'fine: nobody is looking any more'],
    ],
    parts: [
      ['error[E0502]', 'the kind of error, to look up'],
      ': ',
      ['cannot borrow `v` as mutable', 'what you wanted to do'],
      '\n  ',
      ['because it is also borrowed', 'what stands in the way'],
      '\n',
      ['--> main.rs:4:5', 'file, line, column of the clash'],
      '\n',
      ['help: …', 'often a cure you can copy'],
    ],
  },
  bridge: {},
  labs: {
    two: {
      code: prog`
fn main() {
    let s = String::from("hi");
    let r = &s;
    let t = r;
    println!("{s} {r} {t}");
}
`,
      out: 'hi hi hi\n',
    },
    again: {
      code: prog`
fn add(list: &mut Vec<i32>) {
    list.push(7);
}

fn main() {
    let mut v = Vec::new();
    let r = &mut v;
    add(r);
    add(r);
    println!("{}", v.len());
}
`,
      out: '2\n',
    },
    number: {
      code: prog`
fn main() {
    let mut v = vec![3, 1];
    let first = v[0];
    v.push(9);
    println!("{first}");
}
`,
      out: '3\n',
    },
    'both-ends': {
      code: prog`
fn main() {
    let mut v = vec![3, 1];
    let first = &v[0];
    println!("{first}");
    v.push(4);
    let last = &v[v.len() - 1];
    println!("{last}");
}
`,
      out: '3\n4\n',
    },
    keep: {
      code: prog`
fn main() {
    let mut score = 5;
    let r = &score;
    let before = *r;
    score = 9;
    println!("{before} {score}");
}
`,
      out: '5 9\n',
    },
  },
  breaks: {
    behind: {
      code: prog`
fn welcome(visitors: &Vec<String>, name: &str) {
    visitors.push(name.to_string());
}

fn main() {
    let mut visitors = vec!["Om".to_string(), "Tara".to_string()];
    welcome(&visitors, "Asha");
    visitors.sort();
    println!("{} visitors", visitors.len());
}
`,
      line: [1, 2, 7],
      kind: 'compile',
      shows: 'error[E0596]: cannot borrow `*visitors` as mutable, as it is behind a `&` reference\n --> main.rs:2:5\n  |\n2 |     visitors.push(name.to_string());\n  |     ^^^^^^^^ `visitors` is a `&` reference, so it cannot be borrowed as mutable\n  |\nhelp: consider changing this to be a mutable reference\n  |\n1 | fn welcome(visitors: &mut Vec<String>, name: &str) {\n  |                       +++',
      match: 'cannot borrow `*visitors` as mutable',
      why: 'The list was lent for looking. To change it, the parameter needs &mut, and so does the call.',
      fix: prog`
fn welcome(visitors: &mut Vec<String>, name: &str) {
    visitors.push(name.to_string());
}

fn main() {
    let mut visitors = vec!["Om".to_string(), "Tara".to_string()];
    welcome(&mut visitors, "Asha");
    visitors.sort();
    println!("{} visitors", visitors.len());
}
`,
      out: '3 visitors\n',
    },
    twice: {
      code: prog`
fn main() {
    let mut v = vec![1];
    let a = &mut v;
    let b = &mut v;
    a.push(2);
    b.push(3);
    println!("{v:?}");
}
`,
      line: [4, 5],
      kind: 'compile',
      shows: 'error[E0499]: cannot borrow `v` as mutable more than once at a time\n --> main.rs:4:13\n  |\n3 |     let a = &mut v;\n  |             ------ first mutable borrow occurs here\n4 |     let b = &mut v;\n  |             ^^^^^^ second mutable borrow occurs here\n5 |     a.push(2);\n  |     - first borrow later used here',
      match: 'more than once at a time',
      why: 'Two writers at once are refused. The three marks say it all: first pen, second pen, and the first one used again.',
      fix: prog`
fn main() {
    let mut v = vec![1];
    let a = &mut v;
    a.push(2);
    let b = &mut v;
    b.push(3);
    println!("{v:?}");
}
`,
      out: '[1, 2, 3]\n',
    },
    grow: {
      code: prog`
fn main() {
    let mut v = vec![1, 2];
    for x in &v {
        v.push(*x);
    }
    println!("{v:?}");
}
`,
      line: [4, 3],
      kind: 'compile',
      shows: 'error[E0502]: cannot borrow `v` as mutable because it is also borrowed as immutable\n --> main.rs:4:9\n  |\n3 |     for x in &v {\n  |              --\n  |              |\n  |              immutable borrow occurs here\n  |              immutable borrow later used here\n4 |         v.push(*x);\n  |         ^^^^^^^^^^ mutable borrow occurs here',
      match: 'cannot borrow `v` as mutable',
      why: 'The loop looks into v until its last pass. A push could move the list away under it, or never let it end.',
      fix: prog`
fn main() {
    let mut v = vec![1, 2];
    for x in v.clone() {
        v.push(x);
    }
    println!("{v:?}");
}
`,
      out: '[1, 2, 1, 2]\n',
    },
    give: {
      code: prog`
fn keep(name: String) -> usize {
    name.len()
}

fn main() {
    let name = String::from("Asha");
    let shown = &name;
    let n = keep(name);
    println!("{shown}");
    println!("{n}");
}
`,
      line: [8, 9],
      kind: 'compile',
      shows: 'error[E0505]: cannot move out of `name` because it is borrowed\n --> main.rs:8:18\n  |\n6 |     let name = String::from("Asha");\n  |         ---- binding `name` declared here\n7 |     let shown = &name;\n  |                 ----- borrow of `name` occurs here\n8 |     let n = keep(name);\n  |                  ^^^^ move out of `name` occurs here\n9 |     println!("{shown}");\n  |                ----- borrow later used here\n  |\nhelp: consider cloning the value if the performance cost is acceptable\n  |\n7 |     let shown = &name.clone();\n  |                      ++++++++',
      match: 'because it is borrowed',
      why: 'keep takes the name for good, while shown still has to be read. Read it first, then give the name away.',
      fix: prog`
fn keep(name: String) -> usize {
    name.len()
}

fn main() {
    let name = String::from("Asha");
    let shown = &name;
    println!("{shown}");
    let n = keep(name);
    println!("{n}");
}
`,
      out: 'Asha\n4\n',
    },
    score: {
      code: prog`
fn main() {
    let mut score = 5;
    let before = &score;
    score = 9;
    println!("before {before}, after {score}");
}
`,
      line: [3, 4],
      kind: 'compile',
      shows: 'error[E0506]: cannot assign to `score` because it is borrowed\n --> main.rs:4:5\n  |\n3 |     let before = &score;\n  |                  ------ `score` is borrowed here\n4 |     score = 9;\n  |     ^^^^^^^^^ `score` is assigned to here but it was already borrowed\n5 |     println!("before {before}, after {score}");\n  |                       ------ borrow later used here',
      match: 'because it is borrowed',
      why: 'before is an arrow to score, so it cannot show an old value. Copy the number instead.',
      fix: prog`
fn main() {
    let mut score = 5;
    let before = score;
    score = 9;
    println!("before {before}, after {score}");
}
`,
      out: 'before 5, after 9\n',
    },
  },
  arrange: {
    ten: {
      before: 'fn main() {\n    let mut v = vec![3, 1];',
      lines: ['    for x in v.{{iter_mut|iter}}() {', '        {{*x|x}} += 10;', '    }', '    println!("{v:?}");'],
      after: '}',
      out: '[13, 11]\n',
    },
    order: {
      before: 'fn main() {',
      lines: ['    let mut v = vec![3, 1];', '    let first = &v[0];', '    println!("{first}");', '    v.push(4);', '    println!("{}", v.len());'],
      after: '}',
      out: '3\n3\n',
    },
  },
  makes: {
    spread: {
      starter: prog`
fn spread(v: &[i32]) -> i32 {
    // your code here
    v[0]
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    println!("{} {v:?}", spread(&v));
}
`,
      idiom: '`v.iter().max()` and `v.iter().min()` do the search. They give an Option, because a list may be empty.',
    },
    grace: {
      starter: prog`
fn grace(marks: &mut [i32]) {
    // your code here
    marks[0] += 0;
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut marks: Vec<i32> = text
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    grace(&mut marks);
    println!("{marks:?}");
}
`,
      idiom: 'The test reads well as a range: `if (30..35).contains(x)`.',
    },
    longest: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut v: Vec<String> = text.split_whitespace().map(String::from).collect();
    // your code here
    v.push(String::from("?"));
    println!("{v:?}");
}
`,
      idiom: 'In one line, `v.push(v[best].clone())` works too: the clone is ready before push begins.',
    },
    pay: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut rows = text.lines().map(|line| {
        line.split_whitespace()
            .map(|w| w.parse().unwrap())
            .collect::<Vec<i32>>()
    });
    let money = rows.next().unwrap(); // this will need mut
    for row in rows {
        let (from, to, amount) = (row[0] as usize, row[1] as usize, row[2]);
        // your code here
        println!("{from} to {to}: {amount}");
    }
    println!("{money:?}");
}
`,
      idiom: 'Places instead of arrows: a `usize` borrows nothing, so many Rust programs pass places around.',
    },
    clear: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<String> = text.split_whitespace().map(String::from).collect();
    // your code here (v will need mut)
    println!("{} was first of ?, now {}", v[0], v.len());
}
`,
      idiom: 'As the list is emptied anyway, `v.swap_remove(0)` takes the word out without a copy.',
    },
  },
}
export default pack
