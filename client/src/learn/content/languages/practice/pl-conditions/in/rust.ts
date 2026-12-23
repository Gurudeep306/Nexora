import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    pool: {
      starter: prog`
fn main() {
    // This part reads hour.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let hour: i32 = text.trim().parse().unwrap();

    let open = false; // change this
    println!("{}", if open { "yes" } else { "no" });
}
`,
      idiom: 'Ranges can answer: `(6..10).contains(&hour) || (16..20).contains(&hour)`. The end is left out.',
    },
    ride: {
      starter: prog`
fn main() {
    // This part reads height, age and parent.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let height: i32 = parts.next().unwrap().parse().unwrap();
    let age: i32 = parts.next().unwrap().parse().unwrap();
    let parent: i32 = parts.next().unwrap().parse().unwrap();

    let may = false; // change this
    println!("{}", if may { "yes" } else { "no" });
}
`,
      idiom: 'Rust wants a real question: `parent == 1`, never `parent` alone.',
    },
    sweets: {
      starter: prog`
fn main() {
    // This part reads sweets and children.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let sweets: i32 = parts.next().unwrap().parse().unwrap();
    let children: i32 = parts.next().unwrap().parse().unwrap();

    let fair = false; // change this
    println!("{}", if fair { "yes" } else { "no" });
}
`,
      idiom: '`children` could be 0, and then `%` panics. The guard keeps it from running.',
    },
    meetings: {
      starter: prog`
fn main() {
    // This part reads start1, end1, start2 and end2.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let start1: i32 = parts.next().unwrap().parse().unwrap();
    let end1: i32 = parts.next().unwrap().parse().unwrap();
    let start2: i32 = parts.next().unwrap().parse().unwrap();
    let end2: i32 = parts.next().unwrap().parse().unwrap();

    let overlap = false; // change this
    println!("{}", if overlap { "yes" } else { "no" });
}
`,
      idiom: 'This one line sits in every calendar app: each starts before the other ends.',
    },
  },
}
export default pack
