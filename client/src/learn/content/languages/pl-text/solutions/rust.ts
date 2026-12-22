import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  twice: prog`
fn main() {
    let d = '7';
    println!("{}", (d as u32 - '0' as u32) * 2);
}
`,
  room: prog`
fn main() {
    let s = "नमस्ते";
    let left = 20 - s.len();
    println!("{} {}", s, left);
}
`,
  quoted: prog`
fn main() {
    println!("{}", "\"C:\\temp\"");
}
`,
  report: prog`
fn main() {
    let name = "Asha";
    let right = 37;
    let total = 40;
    println!("{} scored {} of {}", name, right, total);
}
`,
  hat: prog`
fn main() {
    let mut s = String::from("cat");
    s.replace_range(0..1, "h");
    println!("{}", s);
}
`,
}
export default solutions
