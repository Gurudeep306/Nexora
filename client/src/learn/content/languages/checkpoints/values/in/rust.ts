import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'rust',
  starter: prog`
use std::io;

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let mut lines = input.lines();
    let place = lines.next().unwrap();

    println!("{place}");
}
`,
  idioms: {
    read: '`split_whitespace` gives the parts of the line one by one. `parse` each with its type.',
    share: 'Two `i32` divided give an `i32`, so nothing has to be cut off.',
    tip: 'Rust never mixes `i32` and `f64` by itself: write `bill as f64`.',
    tidy: 'Width and digits in one gap: `{tip:10.2}`.',
    notes: 'Take the notes off step by step: `amount %= 500`.',
    secret: 'Work with the letter as a `u8`, and turn it back with `as char`.',
  },
  tasks: {
    notes: {
      starter: prog`
use std::io;

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let amount: i32 = input.trim().parse().unwrap();

    println!("{amount}");
}
`,
    },
    secret: {
      starter: prog`
use std::io;

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let (first, second) = input.trim().split_once(' ').unwrap();
    let letter: u8 = first.as_bytes()[0];
    let k: u8 = second.parse().unwrap();

    println!("{} {k}", letter as char);
}
`,
    },
  },
  questions: {
    copy: { code: 'let mut a = {=a};\nlet b = a;\na = a + {=c};\nprintln!("{b} {a}");' },
    bits: { code: 'let a = {=a};\nlet b = {=b};\nprintln!("{} {} {}", a & b, a | b, a ^ b);' },
    average: { code: 'let a = {=a};\nlet b = {=b};\nlet average = ((a + b) / 2) as f64;\nprintln!("{average}");', line: 3, fix: 'let average = (a + b) as f64 / 2.0;', why: 'Two whole numbers are divided first, so the half is already lost when `as f64` gets the number.' },
    join: { code: 'let a = "{=a}";\nlet b = "{=b}";\nprintln!("{a}{b}");' },
    update: { code: 'let mut x = {=x};\nlet mut y = x * 2;\nx = y - 1;\ny = y + x;\nprintln!("{x} {y}");' },
    'read-two': {
      code: 'let line = std::io::read_to_string(std::io::stdin()).unwrap();\nlet (first, second) = line.trim().split_once(\' \').unwrap();\nlet a: i32 = first.parse().unwrap();\nlet b: i32 = second.parse().unwrap();\nprintln!("{a}{b}");',
      line: 5,
      fix: 'println!("{}", a + b);',
      why: 'Two gaps side by side print two values side by side. Nothing adds them.',
    },
    divide: { code: 'let a = {=a};\nlet b = {=b};\nprintln!("{} {}", a / b, a % b);' },
    letter: { code: "let code = b'{=a}' + {=k};\nprintln!(\"{}\", code as char);" },
    equal: { code: 'let a: f64 = {=a};\nlet b: f64 = {=b};\nprintln!("{}", a + b == {=s});', prints: ['false\n', 'true\n'] },
    shift: { code: 'let n = {=n};\nprintln!("{} {}", n << {=k}, n >> 1);' },
  },
}
export default pack
