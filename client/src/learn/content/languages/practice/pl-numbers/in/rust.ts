import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    clock: {
      starter: prog`
fn main() {
    // This part reads hour and passed.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let hour: i32 = parts.next().unwrap().parse().unwrap();
    let passed: i32 = parts.next().unwrap().parse().unwrap();

    // your code here
}
`,
      idiom: 'To go backwards too, use `rem_euclid(24)`: it is never below zero.',
    },
    sale: {
      starter: prog`
fn main() {
    // This part reads price and percent.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let price: f64 = parts.next().unwrap().parse().unwrap();
    let percent: f64 = parts.next().unwrap().parse().unwrap();

    // your code here
}
`,
      idiom: 'Shops keep prices as whole paise in an `i64`, so nothing is lost in decimals.',
    },
    speed: {
      starter: prog`
fn main() {
    // This part reads km, hours and minutes.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let km: i32 = parts.next().unwrap().parse().unwrap();
    let hours: i32 = parts.next().unwrap().parse().unwrap();
    let minutes: i32 = parts.next().unwrap().parse().unwrap();

    // your code here
}
`,
      idiom: '`f64::from(minutes)` says the same as `minutes as f64`, and compiles only when nothing can be lost.',
    },
    'night-train': {
      starter: prog`
fn main() {
    // This part reads h1, m1, h2 and m2.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let h1: i32 = parts.next().unwrap().parse().unwrap();
    let m1: i32 = parts.next().unwrap().parse().unwrap();
    let h2: i32 = parts.next().unwrap().parse().unwrap();
    let m2: i32 = parts.next().unwrap().parse().unwrap();

    // your code here
}
`,
      idiom: '`rem_euclid` is a remainder that is never below zero. `% 1440` works too, after adding 1440.',
    },
  },
}
export default pack
