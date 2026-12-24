import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  rangoli: {
    flat: prog`
fn main() {
    println!("*");
    println!("***");
    println!("*****");
    println!("***");
    println!("*");
}
`,
    half: prog`
fn main() {
    println!("  *");
    println!(" ***");
    println!("*****");
}
`,
  },
  'one-line': {
    one: swap(s['one-line'], ['print!(" -> Mumbai")', 'println!(" -> Mumbai")']),
    glued: swap(s['one-line'], ['" -> Mumbai"', '"->Mumbai"'], ['" -> Goa"', '"->Goa"']),
  },
  'clean-up': {
    test: swap(s['clean-up'], ['// println!', 'println!']),
    order: prog`
fn main() {
    println!("3. Nagpur");
    // println!("test 123");
    println!("1. Mumbai");
    println!("2. Nashik");
}
`,
  },
  program: {
    bare: swap(s.program, ['\\"Take an umbrella\\"', 'Take an umbrella'], ['\\"Go\\"', 'Go']),
    spaces: swap(s.program, ['"\\tprint', '"    print']),
  },
}
export default slips
