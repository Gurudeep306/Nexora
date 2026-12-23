import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  century: prog`
fn main() {
    // This part reads days.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let days: i32 = text.trim().parse().unwrap();

    let seconds = days as i64 * 24 * 60 * 60;
    println!("{}", seconds);
}
`,
  hours: prog`
fn main() {
    // This part reads minutes.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let minutes: i32 = text.trim().parse().unwrap();

    println!("{} {}", minutes / 60, minutes % 60);
}
`,
  average: prog`
fn main() {
    // This part reads a, b and c.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: f64 = parts.next().unwrap().parse().unwrap();
    let b: f64 = parts.next().unwrap().parse().unwrap();
    let c: f64 = parts.next().unwrap().parse().unwrap();

    println!("{:.1}", (a + b + c) / 3.0);
}
`,
  'two-orders': prog`
fn main() {
    // This part reads price and delivery.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let price: i32 = parts.next().unwrap().parse().unwrap();
    let delivery: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", (price * 3 + delivery) * 2);
}
`,
  percent: prog`
fn main() {
    // This part reads right and total.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let right: i32 = parts.next().unwrap().parse().unwrap();
    let total: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", right * 100 / total);
}
`,
}
export default solutions
