import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    'both-free': {
      starter: prog`
fn main() {
    // This part reads a and b.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: i32 = parts.next().unwrap().parse().unwrap();
    let b: i32 = parts.next().unwrap().parse().unwrap();

    // your code here
}
`,
      idiom: '`println!("{:07b}", a & b)` shows the week as a row of seven bits.',
    },
    press: {
      starter: prog`
fn main() {
    // This part reads lamps.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let lamps: i32 = text.trim().parse().unwrap();

    // your code here
}
`,
      idiom: '`lamps ^= 4;` changes the variable in place. Two presses, and all is as before.',
    },
    boxes: {
      starter: prog`
fn main() {
    // This part reads n and k.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let n: i32 = parts.next().unwrap().parse().unwrap();
    let k: i32 = parts.next().unwrap().parse().unwrap();

    // your code here
}
`,
      idiom: '`box` is a reserved word in Rust, so the name here is `size`.',
    },
    'red-blue': {
      starter: prog`
fn main() {
    // This part reads colour.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let colour: i32 = text.trim().parse().unwrap();

    // your code here
}
`,
      idiom: 'Colours are easier to read in hex: `println!("{:06x}", colour);`, and `0xff` for 255.',
    },
  },
}
export default pack
