import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  'two-lines': prog`
fn main() {
    println!("I can code");
    println!("This is my first program");
}
`,
  board: prog`
fn main() {
    println!("Train 12951");
    println!("Mumbai to Delhi");
    println!("Platform 3");
}
`,
  'marks-table': prog`
fn main() {
    println!("Name\tMarks");
    println!("Asha\t92");
    println!("Result: \"pass\"");
}
`,
  quiet: prog`
fn main() {
    println!("Marks saved");
    // println!("debug: step 2");
    println!("Goodbye");
}
`,
  'fix-change': prog`
fn main() {
    // This part reads paid, first and second.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let paid: i32 = parts.next().unwrap().parse().unwrap();
    let first: i32 = parts.next().unwrap().parse().unwrap();
    let second: i32 = parts.next().unwrap().parse().unwrap();

    println!("Change: {}", paid - (first + second));
}
`,
}
export default solutions
