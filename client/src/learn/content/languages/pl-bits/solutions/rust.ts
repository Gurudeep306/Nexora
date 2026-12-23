import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  lamps: prog`
fn main() {
    // This part reads today.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let today: i32 = text.trim().parse().unwrap();

    let code = 0b100101;
    println!("{}", code + today);
}
`,
  changed: prog`
fn main() {
    // This part reads before and after.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let before: i32 = parts.next().unwrap().parse().unwrap();
    let after: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", before ^ after);
}
`,
  power: prog`
fn main() {
    // This part reads n.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: i32 = text.trim().parse().unwrap();

    println!("{}", 1 << n);
}
`,
  'switch-off': prog`
fn main() {
    // This part reads lights.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let lights: i32 = text.trim().parse().unwrap();

    println!("{}", lights & !8);
}
`,
  pack: prog`
fn main() {
    // This part reads r, g and b.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let r: i32 = parts.next().unwrap().parse().unwrap();
    let g: i32 = parts.next().unwrap().parse().unwrap();
    let b: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", (r << 16) | (g << 8) | b);
}
`,
}
export default solutions
