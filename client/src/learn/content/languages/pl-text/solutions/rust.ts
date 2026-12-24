import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  twice: prog`
fn main() {
    // This part reads d.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let d = text.chars().next().unwrap();

    println!("{}", (d as u32 - '0' as u32) * 2);
}
`,
  room: prog`
fn main() {
    // This part reads s.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let s = text.trim();

    let left = 20 - s.len();
    println!("{} {}", s, left);
}
`,
  quoted: prog`
fn main() {
    // This part reads name.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let name = text.trim();

    println!("\"C:\\{}\"", name);
}
`,
  report: prog`
fn main() {
    // This part reads name, right and total.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let parts: Vec<&str> = text.split_whitespace().collect();
    let (name, right, total) = (parts[0], parts[1], parts[2]);

    println!("{} scored {} of {}", name, right, total);
}
`,
  hat: prog`
fn main() {
    // This part reads s.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut s = text.trim().to_string();

    s.replace_range(0..1, "h");
    println!("{}", s);
}
`,
}
export default solutions
