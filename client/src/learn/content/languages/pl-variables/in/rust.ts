import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Variables, values and types in Rust. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-var-copy': prog`
let mut age = 19;   // @make
let copy = age;   // @copy
age = 30;   // @change
println!("{} {}", age, copy);   // @print
`,
    'pl-var-swap': prog`
let mut a = {=a};   // @start
let mut b = {=b};
let temp = a;   // @save
a = b;   // @move
b = temp;   // @back
println!("{} {}", a, b);   // @print
`,
    'pl-var-types': prog`
let age = 19;   // @age
let price = 99.5;   // @price
let name = "Asha";   // @name
let passed = true;   // @passed
`,
    'pl-var-locked': prog`
const SEATS: i32 = 72;   // @make
println!("{}", SEATS);   // @read
SEATS = 80;   // @change
println!("{}", SEATS);   // @end
`,
    'pl-var-names': prog`
let best_score = 92;   // @good
let 2nd_score = 85;   // @digit
let best score = 92;   // @space
let return = 90;   // @kept
`,
  },
  syntax: {
    make: [
      ['let', 'makes a new variable'],
      ' ',
      ['mut', 'it may change later; without it, it may not'],
      ' ',
      ['age', 'the name you choose'],
      ' ',
      ['=', 'store: puts the value on the right in the name'],
      ' ',
      ['19', 'the value, worked out first'],
      [';', 'ends the statement'],
    ],
    update: [
      ['total', 'the same name again: its value is replaced'],
      ' ',
      ['=', 'store; it does not ask "are they equal?"'],
      ' ',
      ['total + 5', 'worked out first, with the old value'],
      [';', 'ends the statement'],
    ],
    typed: [
      ['let', 'makes a variable'],
      ' ',
      ['price', 'the name'],
      ': ',
      ['f64', 'the type: a decimal number, 64 bits wide'],
      ' = ',
      ['99.5', 'the point makes it a decimal number'],
      ';',
    ],
    constant: [
      ['const', 'fixed when the program is compiled'],
      ' ',
      ['SEATS', 'the name in capitals: it never changes'],
      ': ',
      ['i32', 'the type; a constant must state it'],
      ' = ',
      ['72', 'the value it keeps'],
      ';',
    ],
    name: [
      'let ',
      ['best_score', 'says what it holds; an underscore joins the words'],
      ' = ',
      ['92', 'the value'],
      ';',
    ],
  },
  bridge: {
    idea: {
      code: 'let mut age = 19;\nage = 20;\nprintln!("{}", age);',
      rows: {
        make: { code: 'let mut age = 19;', look: 'let mut x = 1', note: 'Without mut, the value can never change.' },
        change: { code: 'age = 20;', look: 'x = 2' },
        show: { code: 'println!("{}", age);', look: 'println!' },
      },
    },
    declare: {
      code: 'total = total + 5;\ntotal += 5;',
      rows: {
        add: { code: 'total += 5;', look: 'x += 5' },
        one: { none: true, instead: 'Write total += 1.' },
        empty: { code: 'let total;', look: 'let x', means: 'refused', note: 'Reading it before you store something is an error.' },
      },
    },
    types: {
      code: 'let age = 19;\nlet price = 99.5;\nlet name = "Asha";\nlet passed = true;',
      rows: {
        whole: { code: 'i32', look: 'i32' },
        decimal: { code: 'f64', look: 'f64' },
        text: { code: '&str', look: '&str' },
        truth: { code: 'true, false', look: 'true' },
        infer: { code: 'let age = 19;', look: 'let x = 1', means: 'fixed', note: 'Its type is fixed from then on.' },
      },
    },
    constants: {
      code: 'const SEATS: i32 = 72;\nprintln!("{}", SEATS);',
      rows: {
        make: { code: 'const SEATS: i32 = 72;', look: 'const X: i32', note: 'A plain let is already unchangeable; const is for fixed facts.' },
        change: { code: 'error: invalid left-hand side of assignment', look: 'error: invalid left-hand side of assignment', note: 'Refused before anything runs.' },
      },
    },
    names: {
      code: 'let best_score = 92;\nconst MAX_SCORE: i32 = 100;',
      rows: {
        var: { code: 'best_score', look: 'best_score', note: 'The compiler warns about other styles.' },
        const: { code: 'MAX_SCORE', look: 'MAX_SCORE' },
        case: { code: 'score, Score', look: 'score, Score', note: 'Two different names, in every language.' },
      },
    },
  },
  labs: {
    copy: {
      code: prog`
fn main() {
    let mut a = 5;
    let b = a;
    a = 9;
    println!("{} {}", a, b);
}
`,
      out: '9 5\n',
    },
    trace: {
      code: prog`
fn main() {
    let mut x = 3;
    x += 4;
    x *= 2;
    println!("{}", x);
}
`,
      out: '14\n',
    },
    'number-or-text': {
      code: prog`
fn main() {
    println!("{}", 1 + 1);
    println!("1 + 1");
}
`,
      out: '2\n1 + 1\n',
    },
    'one-place': {
      code: prog`
fn main() {
    const PRICE: i32 = 50;
    println!("{}", PRICE * 2);
    println!("{}", PRICE * 5);
}
`,
      out: '100\n250\n',
    },
    capitals: {
      code: prog`
fn main() {
    const SCORE: i32 = 100;
    let score = 64;
    println!("{}", score);
    println!("{}", SCORE);
}
`,
      out: '64\n100\n',
    },
  },
  breaks: {
    quoted: {
      code: prog`
fn main() {
    let age = 19;
    println!("age");
}
`,
      line: 3,
      kind: 'wrong',
      shows: 'age\n',
      why: 'In quotes, age is just three letters. Without quotes it means the value.',
      fix: prog`
fn main() {
    let age = 19;
    println!("{}", age);
}
`,
      out: '19\n',
    },
    lost: {
      code: prog`
fn main() {
    let mut a = 5;
    let mut b = 9;
    a = b;
    b = a;
    println!("{} {}", a, b);
}
`,
      line: [4, 5],
      kind: 'wrong',
      shows: '9 9\n',
      why: 'The first line overwrites a, so its 5 is gone. The second line copies 9 back into b. Save one value first.',
      fix: prog`
fn main() {
    let mut a = 5;
    let mut b = 9;
    let temp = a;
    a = b;
    b = temp;
    println!("{} {}", a, b);
}
`,
      out: '9 5\n',
    },
    'wrong-type': {
      code: prog`
fn main() {
    let age: i32 = "19";
    println!("{}", age + 1);
}
`,
      line: 2,
      kind: 'compile',
      shows: 'error[E0308]: mismatched types\n --> main.rs:2:20\n  |\n2 |     let age: i32 = "19";\n  |              ---   ^^^^ expected `i32`, found `&str`\n  |              |\n  |              expected due to this',
      match: 'mismatched types',
      why: '"19" is text, and age holds only whole numbers. Leave the quotes off.',
      fix: prog`
fn main() {
    let age = 19;
    println!("{}", age + 1);
}
`,
      out: '20\n',
    },
    change: {
      code: prog`
fn main() {
    const SEATS: i32 = 72;
    SEATS = 80;
    println!("{}", SEATS);
}
`,
      line: 3,
      kind: 'compile',
      shows: 'error[E0070]: invalid left-hand side of assignment\n --> main.rs:3:11\n  |\n3 |     SEATS = 80;\n  |     ----- ^\n  |     |\n  |     cannot assign to this expression',
      match: 'invalid left-hand side',
      why: 'A constant keeps its first value. The language protects it from you. Remove the line, or make it an ordinary variable.',
      fix: prog`
fn main() {
    const SEATS: i32 = 72;
    println!("{}", SEATS);
}
`,
      out: '72\n',
    },
    kept: {
      code: prog`
fn main() {
    let return = 90;
    println!("{}", return * 2);
}
`,
      line: [2, 3],
      kind: 'compile',
      shows: 'error: expected identifier, found keyword `return`\n --> main.rs:2:9\n  |\n2 |     let return = 90;\n  |         ^^^^^^ expected identifier, found keyword',
      match: 'found keyword',
      why: 'return is one of the language\'s own words, so it can\'t be a name. Write return_fare.',
      fix: prog`
fn main() {
    let return_fare = 90;
    println!("{}", return_fare * 2);
}
`,
      out: '180\n',
    },
  },
  arrange: {
    buses: {
      before: 'fn main() {\n    const SEATS: i32 = 40;',
      lines: [
        '    let mut buses = 3;',
        '    buses += {{1|3|4}};',
        '    println!("{}", SEATS * buses);',
      ],
      after: '}',
      out: '160\n',
    },
    swap: {
      before: 'fn main() {\n    let mut a = 5;\n    let mut b = 9;',
      lines: [
        '    let temp = a;',
        '    a = b;',
        '    b = {{temp|a|b}};',
        '    println!("{} {}", a, b);',
      ],
      after: '}',
      out: '9 5\n',
    },
  },
  makes: {
    apples: {
      starter: prog`
fn main() {
    // This part reads apples.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let apples: i32 = text.trim().parse().unwrap();

    println!("{}", apples);
    // add 5 to apples, then print it again
}
`,
      idiom: '`apples += 5`: Rust\'s own checker, clippy, asks for this short form.',
    },
    rotate: {
      starter: prog`
fn main() {
    // This part reads a, b and c.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: i32 = parts.next().unwrap().parse().unwrap();
    let b: i32 = parts.next().unwrap().parse().unwrap();
    let c: i32 = parts.next().unwrap().parse().unwrap();

    // your code here
    println!("{} {} {}", a, b, c);
}
`,
      idiom: '`(a, b, c) = (b, c, a);` does it in one line, with no temp.',
    },
    'half-rupee': {
      starter: prog`
fn main() {
    // This part reads price.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let price: f64 = text.trim().parse().unwrap();

    // your code here
    println!("{}", price);
}
`,
      idiom: 'The compiler works out `f64` by itself. You could write `let higher: f64`.',
    },
    'bigger-bus': {
      starter: prog`
fn main() {
    const SEATS: i32 = 40;
    // This part reads buses.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let buses: i32 = text.trim().parse().unwrap();

    println!("{}", SEATS);
    println!("{}", SEATS * 2);
    println!("{}", SEATS * buses);
}
`,
      idiom: '`SCREAMING_SNAKE_CASE` is the style for constants; the compiler warns about anything else.',
    },
    room: {
      starter: prog`
fn main() {
    // This part reads length and width.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let length: i32 = parts.next().unwrap().parse().unwrap();
    let width: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", length * width);
    // your code here
}
`,
      idiom: 'In a longer program, give the result a name too: `perimeter` says more than the sum does.',
    },
  },
  questions: {
    'pv-idea-copy': { code: 'let mut x = 1;\nlet y = x;\nx = 5;\nprintln!("{}", y);' },
    'pv-idea-order': { code: 'age = age + 1;' },
    'pv-dec-trace': { code: 'let mut n = 10;\nn = n - 3;\nn = n * n;\nprintln!("{}", n);' },
    'pv-types-static': { answer: 1, explain: 'The variable got its type when it was made, and the compiler holds you to it.' },
  },
}
export default pack
