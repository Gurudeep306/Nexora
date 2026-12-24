import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  rangoli: prog`
fn main() {
    println!("  *");
    println!(" ***");
    println!("*****");
    println!(" ***");
    println!("  *");
}
`,
  'one-line': prog`
fn main() {
    print!("Pune");
    print!(" -> Mumbai");
    println!(" -> Goa");
}
`,
  'clean-up': prog`
fn main() {
    // println!("test 123");
    println!("1. Mumbai");
    println!("2. Nashik");
    println!("3. Nagpur");
}
`,
  program: prog`
fn main() {
    println!("if rain:");
    println!("\tprint(\"Take an umbrella\")");
    println!("print(\"Go\")");
}
`,
}
export default solutions
