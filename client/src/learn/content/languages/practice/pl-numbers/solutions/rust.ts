import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  clock: prog`
fn main() {
    // This part reads hour and passed.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let hour: i32 = parts.next().unwrap().parse().unwrap();
    let passed: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", (hour + passed) % 24);
}
`,
  sale: prog`
fn main() {
    // This part reads price and percent.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let price: f64 = parts.next().unwrap().parse().unwrap();
    let percent: f64 = parts.next().unwrap().parse().unwrap();

    println!("{:.2}", price * (100.0 - percent) / 100.0);
}
`,
  speed: prog`
fn main() {
    // This part reads km, hours and minutes.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let km: i32 = parts.next().unwrap().parse().unwrap();
    let hours: i32 = parts.next().unwrap().parse().unwrap();
    let minutes: i32 = parts.next().unwrap().parse().unwrap();

    let time = hours as f64 + minutes as f64 / 60.0;
    println!("{:.1}", km as f64 / time);
}
`,
  'night-train': prog`
fn main() {
    // This part reads h1, m1, h2 and m2.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let h1: i32 = parts.next().unwrap().parse().unwrap();
    let m1: i32 = parts.next().unwrap().parse().unwrap();
    let h2: i32 = parts.next().unwrap().parse().unwrap();
    let m2: i32 = parts.next().unwrap().parse().unwrap();

    let start = h1 * 60 + m1;
    let end = h2 * 60 + m2;
    let minutes = (end - start).rem_euclid(1440);
    println!("{} {}", minutes / 60, minutes % 60);
}
`,
}
export default solutions
