import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    knob: {
      starter: prog`
fn clamp(x: i32, low: i32, high: i32) -> i32 {
    x // not always
}

fn main() {
    // This part reads x, low and high.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let x: i32 = parts.next().unwrap().parse().unwrap();
    let low: i32 = parts.next().unwrap().parse().unwrap();
    let high: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", clamp(x, low, high));
}
`,
      idiom: 'Every number can do it: `x.clamp(low, high)`.',
    },
    milestones: {
      starter: prog`
fn distance(x: i32, y: i32) -> i32 {
    0 // your code here
}

fn main() {
    // This part reads a, b and c.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: i32 = parts.next().unwrap().parse().unwrap();
    let b: i32 = parts.next().unwrap().parse().unwrap();
    let c: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", distance(a, b));
}
`,
      idiom: '`(a - b).abs()` does the same, and `a.abs_diff(b)` can never overflow.',
    },
    primes: {
      starter: prog`
fn is_prime(k: i32) -> bool {
    true // your code here
}

fn main() {
    // This part reads n.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: i32 = text.trim().parse().unwrap();

    // your code here
    println!("{}", n);
}
`,
      idiom: 'It is enough to try while `d * d <= k`. For a million that is 1,000 steps, not a million.',
    },
    'day-number': {
      starter: prog`
fn days_in(month: i32, year: i32) -> i32 {
    30 // your code here
}

fn main() {
    // This part reads day, month and year.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let day: i32 = parts.next().unwrap().parse().unwrap();
    let month: i32 = parts.next().unwrap().parse().unwrap();
    let year: i32 = parts.next().unwrap().parse().unwrap();

    // your code here
    println!("{}", day + days_in(month, year));
}
`,
      idiom: 'Small functions can be tried one by one. That makes the hard part easy to check.',
    },
  },
}
export default pack
