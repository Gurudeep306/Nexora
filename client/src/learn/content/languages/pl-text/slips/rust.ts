import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/rust'

const slips: PackSlips = {
  twice: {
    code: prog`
fn main() {
    // This part reads d.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let d = text.chars().next().unwrap();

    println!("{}", 2 * d as u32);
}
`,
    once: prog`
fn main() {
    // This part reads d.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let d = text.chars().next().unwrap();

    println!("{}", d as u32 - '0' as u32);
}
`,
  },
  room: {
    letters: prog`
fn main() {
    // This part reads s.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let s = text.trim();

    let left = 20 - s.chars().count();
    println!("{} {}", s, left);
}
`,
    used: prog`
fn main() {
    // This part reads s.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let s = text.trim();

    let left = s.len();
    println!("{} {}", s, left);
}
`,
    below: prog`
fn main() {
    // This part reads s.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let s = text.trim();

    let left = s.len() as i32 - 20;
    println!("{} {}", s, left);
}
`,
  },
  quoted: {
    bare: prog`
fn main() {
    // This part reads name.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let name = text.trim();

    println!("C:\\{}", name);
}
`,
    joined: prog`
fn main() {
    // This part reads name.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let name = text.trim();

    println!("\"C:{}\"", name);
}
`,
    slash: swap(solutions.quoted, ['C:\\\\', 'C:/']),
    two: swap(solutions.quoted, ['C:\\\\', 'C:\\\\\\\\']),
  },
  report: {
    glued: prog`
fn main() {
    // This part reads name, right and total.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let parts: Vec<&str> = text.split_whitespace().collect();
    let (name, right, total) = (parts[0], parts[1], parts[2]);

    println!("{}scored{}of{}", name, right, total);
}
`,
    swapped: prog`
fn main() {
    // This part reads name, right and total.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let parts: Vec<&str> = text.split_whitespace().collect();
    let (name, right, total) = (parts[0], parts[1], parts[2]);

    println!("{} scored {} of {}", name, total, right);
}
`,
  },
  hat: {
    kept: prog`
fn main() {
    // This part reads s.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut s = text.trim().to_string();

    println!("h{}", s);
}
`,
    second: prog`
fn main() {
    // This part reads s.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut s = text.trim().to_string();

    s.replace_range(1..2, "h");
    println!("{}", s);
}
`,
  },
}
export default slips
