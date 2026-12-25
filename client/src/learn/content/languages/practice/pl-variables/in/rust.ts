import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    bus: {
      starter: prog`
fn main() {
    // This part reads people, off and on.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut people: i32 = parts.next().unwrap().parse().unwrap();
    let off: i32 = parts.next().unwrap().parse().unwrap();
    let on: i32 = parts.next().unwrap().parse().unwrap();

    // your code here
}
`,
      idiom: '`people -= off;` is what Rust programmers write; the tool `clippy` even suggests it.',
    },
    delivery: {
      starter: prog`
fn main() {
    // This part reads price.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let price: i32 = text.trim().parse().unwrap();

    // your code here
}
`,
      idiom: 'A `const` always names its type, and it can stand outside `main` for the whole file.',
    },
    six: {
      starter: prog`
fn main() {
    // This part reads runs and wickets.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut runs: i32 = parts.next().unwrap().parse().unwrap();
    let wickets: i32 = parts.next().unwrap().parse().unwrap();

    println!("Score: {}/{}", runs, wickets);
}
`,
      idiom: 'Names can go inside the gaps: `println!("After:\\t{runs}/{wickets}");`.',
    },
    'last-two': {
      starter: prog`
fn main() {
    // This part reads a and b.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut a: i32 = parts.next().unwrap().parse().unwrap();
    let mut b: i32 = parts.next().unwrap().parse().unwrap();

    // your code here
}
`,
      idiom: '`(a, b) = (b, a + b);` changes both at once, so nothing has to be kept aside.',
    },
  },
}
export default pack
