import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/rust'

const slips: PackSlips = {
  apples: {
    replace: prog`
fn main() {
    // This part reads apples.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut apples: i32 = text.trim().parse().unwrap();

    println!("{}", apples);
    apples = 5;
    println!("{}", apples);
}
`,
    early: prog`
fn main() {
    // This part reads apples.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut apples: i32 = text.trim().parse().unwrap();

    apples = apples + 5;
    println!("{}", apples);
    println!("{}", apples);
}
`,
    'one-line': swap(solutions.apples, ['    println!("{}", apples);\n    apples += ', '    apples += ']),
  },
  rotate: {
    lost: prog`
fn main() {
    // This part reads a, b and c.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut a: i32 = parts.next().unwrap().parse().unwrap();
    let mut b: i32 = parts.next().unwrap().parse().unwrap();
    let mut c: i32 = parts.next().unwrap().parse().unwrap();

    a = b;
    b = c;
    c = a;
    println!("{} {} {}", a, b, c);
}
`,
    right: prog`
fn main() {
    // This part reads a, b and c.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut a: i32 = parts.next().unwrap().parse().unwrap();
    let mut b: i32 = parts.next().unwrap().parse().unwrap();
    let mut c: i32 = parts.next().unwrap().parse().unwrap();

    let temp = c;
    c = b;
    b = a;
    a = temp;
    println!("{} {} {}", a, b, c);
}
`,
    ends: swap(solutions.rotate, ['    a = b;\n    b = c;\n', '    a = c;\n']),
  },
  'half-rupee': {
    half: prog`
fn main() {
    // This part reads price.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let price: f64 = text.trim().parse().unwrap();

    let higher = price / 2.0;
    println!("{}", higher);
}
`,
  },
  'bigger-bus': {
    first: prog`
fn main() {
    const SEATS: i32 = 40;
    // This part reads buses.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let buses: i32 = text.trim().parse().unwrap();

    println!("{}", 50);
    println!("{}", SEATS * 2);
    println!("{}", SEATS * buses);
}
`,
    last: prog`
fn main() {
    const SEATS: i32 = 40;
    // This part reads buses.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let buses: i32 = text.trim().parse().unwrap();

    println!("{}", SEATS);
    println!("{}", SEATS * 2);
    println!("{}", 50 * buses);
}
`,
  },
  room: {
    length: prog`
fn main() {
    // This part reads length and width.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let length: i32 = parts.next().unwrap().parse().unwrap();
    let width: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", length * width);
    println!("{}", 2 * length + width);
}
`,
    two: prog`
fn main() {
    // This part reads length and width.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let length: i32 = parts.next().unwrap().parse().unwrap();
    let width: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", length * width);
    println!("{}", length + width);
}
`,
  },
}
export default slips
