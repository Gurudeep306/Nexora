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
    println!("Change: {}", 100 - (30 + 20));
}
`,
}
export default solutions
