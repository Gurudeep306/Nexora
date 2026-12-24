import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  apples: prog`
fn main() {
    // This part reads apples.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut apples: i32 = text.trim().parse().unwrap();

    println!("{}", apples);
    apples += 5;
    println!("{}", apples);
}
`,
  rotate: prog`
fn main() {
    // This part reads a, b and c.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut a: i32 = parts.next().unwrap().parse().unwrap();
    let mut b: i32 = parts.next().unwrap().parse().unwrap();
    let mut c: i32 = parts.next().unwrap().parse().unwrap();

    let temp = a;
    a = b;
    b = c;
    c = temp;
    println!("{} {} {}", a, b, c);
}
`,
  'half-rupee': prog`
fn main() {
    // This part reads price.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let price: f64 = text.trim().parse().unwrap();

    let higher = price + 0.5;
    println!("{}", higher);
}
`,
  'bigger-bus': prog`
fn main() {
    const SEATS: i32 = 50;
    // This part reads buses.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let buses: i32 = text.trim().parse().unwrap();

    println!("{}", SEATS);
    println!("{}", SEATS * 2);
    println!("{}", SEATS * buses);
}
`,
  room: prog`
fn main() {
    // This part reads length and width.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let length: i32 = parts.next().unwrap().parse().unwrap();
    let width: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", length * width);
    println!("{}", 2 * (length + width));
}
`,
}
export default solutions
