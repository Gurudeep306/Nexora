import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    rounds: {
      starter: prog`
fn rounds(n: i32) -> i32 {
    n // your code here
}

fn main() {
    // This part reads n.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: i32 = text.trim().parse().unwrap();

    println!("{}", rounds(n));
}
`,
      idiom: 'Unsigned numbers have it ready: `n.div_ceil(2)`.',
    },
    brackets: {
      starter: prog`
fn draw(n: i32) {
    // your code here
}

fn main() {
    // This part reads n.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: i32 = text.trim().parse().unwrap();

    draw(n);
    println!();
}
`,
      idiom: 'Without recursion: `"(".repeat(n) + &")".repeat(n)`, with `n` as a `usize`.',
    },
    mirror: {
      starter: prog`
fn same(word: &[u8]) -> bool {
    word.len() == 1 // your code here
}

fn main() {
    // This part reads word.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let word = text.trim();

    println!("{}", if same(word.as_bytes()) { "yes" } else { "no" });
}
`,
      idiom: 'A slice pattern says it in one line: `[a, inside @ .., b] => a == b && same(inside)`.',
    },
    'exact-change': {
      starter: prog`
fn can_pay(notes: &[i32], i: usize, price: i32) -> bool {
    i == notes.len() || price == 0 // your code here
}

fn main() {
    // This part reads price and notes.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let price: i32 = parts.next().unwrap().parse().unwrap();
    let notes: Vec<i32> = parts.map(|word| word.parse().unwrap()).collect();

    let paid = can_pay(&notes, 0, price);
    println!("{}", if paid { "yes" } else { "no" });
}
`,
      idiom: '`match notes { [] => …, [first, rest @ ..] => … }` splits off the first note without a position.',
    },
  },
}
export default pack
