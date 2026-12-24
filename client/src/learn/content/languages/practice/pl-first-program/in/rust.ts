import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    rangoli: {
      starter: prog`
fn main() {
    println!("  *");
    // the other four lines
}
`,
      idiom: 'Five short prints are fine. A text in quotes can also run over several lines.',
    },
    'one-line': {
      starter: prog`
fn main() {
    println!("Pune");
    println!(" -> Mumbai");
    println!(" -> Goa");
}
`,
      idiom: '`print!` for the pieces, `println!` for the last one: just like this.',
    },
    'clean-up': {
      starter: prog`
fn main() {
    println!("3. Nagpur");
    println!("test 123");
    println!("1. Mumbai");
    println!("2. Nashik");
}
`,
      idiom: 'Test lines often use `eprintln!` or `dbg!`, which are kept apart from the real output.',
    },
    program: {
      starter: prog`
fn main() {
    println!("if rain:");
    // two more lines
}
`,
      idiom: 'A raw text needs no backslashes: `r#"print("Go")"#`.',
    },
  },
}
export default pack
