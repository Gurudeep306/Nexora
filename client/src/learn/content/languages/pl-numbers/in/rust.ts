import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Numbers and arithmetic in Rust. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-num-limit': prog`
let mut n: i32 = 2147483646;   // @start
n = n.wrapping_add(1);   // @one
n = n.wrapping_add(1);   // @two
println!("{}", n);   // @print
`,
    'pl-num-share': prog`
let sweets = {=sweets};   // @start
let bags = sweets / {=bag};   // @group,bags
let left = sweets % {=bag};   // @left
println!("{} {}", bags, left);   // @print
`,
    'pl-num-stored': prog`
let a = 0.1;   // @a
let b = 0.2;   // @b
let total = a + b;   // @sum
println!("{}", total == 0.3);   // @want,compare
`,
    'pl-num-order': prog`
println!("{}", 2 + 3 * 4);   // @plain,times,plus
println!("{}", (2 + 3) * 4);   // @brackets,inside,then
`,
    'pl-num-convert': prog`
let x = 3.99;   // @start
x as i32   // @cut
x.round()   // @round
"42".parse::<i32>()   // @text
`,
  },
  syntax: {
    big: [
      'let ',
      ['views', 'the name'],
      ': ',
      ['i64', 'a whole number, 64 bits wide'],
      ' = ',
      ['3_000_000_000', 'too big for i32; the _ only helps you read'],
      ';',
    ],
    divide: [
      ['17', 'a whole number'],
      ' ',
      ['/', 'two whole numbers: keeps only the whole part'],
      ' ',
      ['5', 'into groups of this size'],
      '\n',
      ['17 % 5', 'what is left over: 2'],
    ],
    'round-print': [
      'println!("{',
      [':.2', 'two digits after the point'],
      '}", ',
      ['x', 'the value; it does not change itself'],
      ');',
    ],
    order: [
      ['(', 'brackets first, always'],
      ['40 * 3', 'then * and /'],
      ' + ',
      ['25', 'then + and -'],
      ')',
      ' * ',
      ['2', 'last here, because of the brackets'],
    ],
    cut: [
      ['x', 'a decimal: 3.99 becomes 3'],
      ' ',
      ['as', 'change the type, on purpose'],
      ' ',
      ['i32', 'to a whole number'],
    ],
  },
  bridge: {
    limits: {
      code: 'let seats = 72;\nlet views: i64 = 3000000000;',
      rows: {
        usual: { code: 'i32', look: 'i32', note: 'Up to about 2.1 billion.' },
        big: { code: 'i64', look: 'i64' },
        past: { code: 'stops', look: 'stops', note: 'A release build rolls over instead.' },
      },
    },
    division: {
      code: '7 / 2\n7.0 / 2.0\n-7 % 2',
      rows: {
        whole: { code: '7 / 2', look: '7 / 2', means: '3' },
        slash: { code: '7 / 2', look: '7 / 2', means: '3', note: 'Gives 3. Write 7.0 to get 3.5.' },
        minus: { code: '-7 % 2', look: '-7 % 2', means: 'trunc', note: 'Gives -1: the answer takes the sign of the 7.' },
      },
    },
    decimals: {
      code: 'println!("{:.2}", x);',
      rows: {
        type: { code: 'f64', look: 'f64' },
        two: { code: 'println!("{:.2}", x);', look: '{:.2}' },
        near: { code: '(a - b).abs() < 1e-9', look: '.abs()' },
      },
    },
    operators: {
      code: '5_i32.pow(2)\n25.0_f64.sqrt()',
      rows: {
        power: { code: '5_i32.pow(2)', look: '.pow' },
        root: { code: '25.0_f64.sqrt()', look: '.sqrt()' },
        caret: { code: '5 ^ 2', look: '5 ^ 2', note: 'Not a power: it gives 7. It works on bits, the next stop.' },
      },
    },
    conversions: {
      code: 'x as i32\nx.round()\nn as f64\n"42".parse::<i32>()',
      rows: {
        cut: { code: 'x as i32', look: 'x as i32' },
        round: { code: 'x.round()', look: 'x.round()' },
        back: { code: 'n as f64', look: 'n as f64' },
        text: { code: '"42".parse::<i32>()', look: '"42".parse::<i32>()', note: 'Gives a Result: the number, or an error.' },
      },
    },
  },
  labs: {
    limit: {
      code: prog`
fn main() {
    let mut n: i32 = 2147483647;
    n = n.wrapping_add(1);
    println!("{}", n);
}
`,
      out: '-2147483648\n',
    },
    share: {
      code: prog`
fn main() {
    println!("{}", 23 / 4);
    println!("{}", 23 % 4);
}
`,
      out: '5\n3\n',
    },
    equal: {
      code: prog`
fn main() {
    let a = 0.1;
    let b = 0.2;
    println!("{}", a + b == 0.3);
}
`,
      out: 'false\n',
    },
    'left-to-right': {
      code: prog`
fn main() {
    println!("{}", 10 - 4 - 3);
    println!("{}", 2 + 6 * 5);
}
`,
      out: '3\n32\n',
    },
    cut: {
      code: prog`
fn main() {
    let x = 3.99;
    let y = -3.99;
    println!("{} {}", x as i32, y as i32);
}
`,
      out: '3 -3\n',
    },
  },
  breaks: {
    'too-big': {
      code: prog`
fn main() {
    let a: i32 = 50000;
    println!("{}", a * a);
}
`,
      line: [2, 3],
      kind: 'compile',
      shows: 'error: this arithmetic operation will overflow\n --> main.rs:3:20\n  |\n3 |     println!("{}", a * a);\n  |                    ^^^^^ attempt to compute `50000_i32 * 50000_i32`, which would overflow\n  |\n  = note: `#[deny(arithmetic_overflow)]` on by default',
      match: 'this arithmetic operation will overflow',
      why: 'The answer, 2500000000, doesn\'t fit in an i32, and here the compiler can see it coming. Use i64.',
      fix: prog`
fn main() {
    let a: i64 = 50000;
    println!("{}", a * a);
}
`,
      out: '2500000000\n',
    },
    half: {
      code: prog`
fn main() {
    println!("{}", 7 / 2);
}
`,
      line: 2,
      kind: 'wrong',
      shows: '3\n',
      why: 'Both numbers are whole, so the answer is whole too, and .5 is thrown away. Give the numbers a decimal point.',
      fix: prog`
fn main() {
    println!("{}", 7.0 / 2.0);
}
`,
      out: '3.5\n',
    },
    money: {
      code: prog`
fn main() {
    let price = 1.1;
    println!("{}", price * 3.0);
}
`,
      line: [2, 3],
      kind: 'wrong',
      shows: '3.3000000000000003\n',
      why: '1.1 can\'t be stored exactly, and multiplying makes the tiny error visible. Count money in paise, as whole numbers.',
      fix: prog`
fn main() {
    let paise = 110;
    println!("{}", paise * 3);
}
`,
      out: '330\n',
    },
    caret: {
      code: prog`
fn main() {
    println!("{}", 5 ^ 2);
}
`,
      line: 2,
      kind: 'wrong',
      shows: '7\n',
      why: '^ looks like a power sign, but it combines bits. To square a number, multiply it by itself.',
      fix: prog`
fn main() {
    println!("{}", 5 * 5);
}
`,
      out: '25\n',
    },
    late: {
      code: prog`
fn main() {
    let total = 145;
    println!("{}", (total / 2) as f64);
}
`,
      line: 3,
      kind: 'wrong',
      shows: '72\n',
      why: 'The whole division ran first and had already lost the .5. Convert first, then divide.',
      fix: prog`
fn main() {
    let total = 145;
    println!("{}", total as f64 / 2.0);
}
`,
      out: '72.5\n',
    },
  },
  arrange: {
    average: {
      before: 'fn main() {\n    let a = 70;\n    let b = 85;',
      lines: [
        '    let total = a + b;',
        '    let average = {{total as f64|total}} / 2.0;',
        '    println!("{}", average);',
      ],
      after: '}',
      out: '77.5\n',
    },
    digits: {
      before: 'fn main() {\n    let n = 472;',
      lines: [
        '    let last = n % {{10|100|2}};',
        '    let rest = n / 10;',
        '    println!("{} {}", rest, last);',
      ],
      after: '}',
      out: '47 2\n',
      free: [[0, 1]],
    },
  },
  makes: {
    century: {
      starter: prog`
fn main() {
    // This part reads days.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let days: i32 = text.trim().parse().unwrap();

    let seconds = days * 24 * 60 * 60;
    println!("{}", seconds);
}
`,
      idiom: '`i64::from(days)` widens too, and it compiles only when nothing can be lost.',
    },
    hours: {
      starter: prog`
fn main() {
    // This part reads minutes.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let minutes: i32 = text.trim().parse().unwrap();

    println!("{}", minutes);
}
`,
      idiom: '`/` and `%` for a sum like this; `std::time::Duration` when a program is full of times.',
    },
    average: {
      starter: prog`
fn main() {
    // This part reads a, b and c.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: f64 = parts.next().unwrap().parse().unwrap();
    let b: f64 = parts.next().unwrap().parse().unwrap();
    let c: f64 = parts.next().unwrap().parse().unwrap();

    println!("{}", a + b + c);
}
`,
      idiom: 'Round only when you print. Keep the full value for every sum that follows.',
    },
    'two-orders': {
      starter: prog`
fn main() {
    // This part reads price and delivery.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let price: i32 = parts.next().unwrap().parse().unwrap();
    let delivery: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", price * 3 + delivery * 2);
}
`,
      idiom: 'Give the order a name first, `order = price * 3 + delivery`, then print `order * 2`. No brackets needed.',
    },
    percent: {
      starter: prog`
fn main() {
    // This part reads right and total.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let right: i32 = parts.next().unwrap().parse().unwrap();
    let total: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", right / total);
}
`,
      idiom: 'Multiplying first is the usual trick: no decimal type needed.',
    },
  },
  questions: {
    'pn-div-clock': { code: 'println!("{}", (9 + 5) % 12);' },
    'pn-op-trace': { code: 'println!("{}", 20 - 2 * (3 + 4));' },
  },
}
export default pack
