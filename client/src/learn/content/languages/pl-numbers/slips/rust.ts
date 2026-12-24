import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/rust'

const slips: PackSlips = {
  century: {
    minutes: prog`
fn main() {
    // This part reads days.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let days: i32 = text.trim().parse().unwrap();

    let seconds = days as i64 * 24 * 60;
    println!("{}", seconds);
}
`,
    hours: prog`
fn main() {
    // This part reads days.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let days: i32 = text.trim().parse().unwrap();

    println!("{}", days * 24);
}
`,
  },
  hours: {
    swapped: prog`
fn main() {
    // This part reads minutes.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let minutes: i32 = text.trim().parse().unwrap();

    println!("{} {}", minutes % 60, minutes / 60);
}
`,
    all: prog`
fn main() {
    // This part reads minutes.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let minutes: i32 = text.trim().parse().unwrap();

    println!("{} {}", minutes / 60, minutes);
}
`,
  },
  average: {
    part: prog`
fn main() {
    // This part reads a, b and c.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: f64 = parts.next().unwrap().parse().unwrap();
    let b: f64 = parts.next().unwrap().parse().unwrap();
    let c: f64 = parts.next().unwrap().parse().unwrap();

    println!("{:.1}", a + b + c / 3.0);
}
`,
    two: prog`
fn main() {
    // This part reads a, b and c.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: f64 = parts.next().unwrap().parse().unwrap();
    let b: f64 = parts.next().unwrap().parse().unwrap();
    let c: f64 = parts.next().unwrap().parse().unwrap();

    println!("{:.2}", (a + b + c) / 3.0);
}
`,
    digits: swap(solutions.average, ['{:.1}', '{}']),
    whole: swap(solutions.average, ['{:.1}', '{:.0}']),
  },
  'two-orders': {
    books: prog`
fn main() {
    // This part reads price and delivery.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let price: i32 = parts.next().unwrap().parse().unwrap();
    let delivery: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", price * 3 * 2 + delivery);
}
`,
    one: prog`
fn main() {
    // This part reads price and delivery.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let price: i32 = parts.next().unwrap().parse().unwrap();
    let delivery: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", price * 3 + delivery);
}
`,
  },
  percent: {
    early: prog`
fn main() {
    // This part reads right and total.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let right: i32 = parts.next().unwrap().parse().unwrap();
    let total: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", right / total * 100);
}
`,
    upside: prog`
fn main() {
    // This part reads right and total.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let right: i32 = parts.next().unwrap().parse().unwrap();
    let total: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", total * 100 / right);
}
`,
  },
}
export default slips
