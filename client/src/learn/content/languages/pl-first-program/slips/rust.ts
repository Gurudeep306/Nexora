import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

const slips: PackSlips = {
  'two-lines': {
    copied: prog`
fn main() {
    println!("I can code");
    println!("I can code");
}
`,
    replaced: prog`
fn main() {
    println!("This is my first program");
}
`,
  },
  board: {
    'one-line': prog`
fn main() {
    println!("Train 12951 Mumbai to Delhi Platform 3");
}
`,
    small: prog`
fn main() {
    println!("train 12951");
    println!("mumbai to delhi");
    println!("platform 3");
}
`,
  },
  'marks-table': {
    spaces: prog`
fn main() {
    println!("Name    Marks");
    println!("Asha    92");
    println!("Result: \"pass\"");
}
`,
    'no-quotes': prog`
fn main() {
    println!("Name\tMarks");
    println!("Asha\t92");
    println!("Result: pass");
}
`,
  },
  quiet: {
    'too-much': prog`
fn main() {
    println!("Marks saved");
    // println!("debug: step 2");
    // println!("Goodbye");
}
`,
    inside: prog`
fn main() {
    println!("Marks saved");
    println!("// debug: step 2");
    println!("Goodbye");
}
`,
  },
  'fix-change': {
    'same-order': prog`
fn main() {
    // This part reads paid, first and second.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let paid: i32 = parts.next().unwrap().parse().unwrap();
    let first: i32 = parts.next().unwrap().parse().unwrap();
    let second: i32 = parts.next().unwrap().parse().unwrap();

    println!("Change: {}", (paid - first) + second);
}
`,
    one: prog`
fn main() {
    // This part reads paid, first and second.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let paid: i32 = parts.next().unwrap().parse().unwrap();
    let first: i32 = parts.next().unwrap().parse().unwrap();
    let second: i32 = parts.next().unwrap().parse().unwrap();

    println!("Change: {}", paid - first);
}
`,
  },
}
export default slips
