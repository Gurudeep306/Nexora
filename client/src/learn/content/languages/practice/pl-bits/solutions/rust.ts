import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'both-free': prog`
fn main() {
    // This part reads a and b.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: i32 = parts.next().unwrap().parse().unwrap();
    let b: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", a & b);
}
`,
  press: prog`
fn main() {
    // This part reads lamps.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let lamps: i32 = text.trim().parse().unwrap();

    println!("{}", lamps ^ 4);
}
`,
  boxes: prog`
fn main() {
    // This part reads n and k.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let n: i32 = parts.next().unwrap().parse().unwrap();
    let k: i32 = parts.next().unwrap().parse().unwrap();

    let size = 1 << k;
    println!("{} {}", n / size, n % size);
}
`,
  'red-blue': prog`
fn main() {
    // This part reads colour.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let colour: i32 = text.trim().parse().unwrap();

    let red = colour >> 16 & 255;
    let green = colour >> 8 & 255;
    let blue = colour & 255;
    println!("{}", blue << 16 | green << 8 | red);
}
`,
}
export default solutions
