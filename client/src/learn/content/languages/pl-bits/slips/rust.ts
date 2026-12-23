import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/rust'

const slips: PackSlips = {
  lamps: {
    decimal: prog`
fn main() {
    // This part reads today.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let today: i32 = text.trim().parse().unwrap();

    let code = 100101;
    println!("{}", today + code);
}
`,
    reversed: prog`
fn main() {
    // This part reads today.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let today: i32 = text.trim().parse().unwrap();

    let code = 0b101001;
    println!("{}", code + today);
}
`,
    alone: swap(solutions.lamps, ['code + today', 'code']),
  },
  changed: {
    or: prog`
fn main() {
    // This part reads before and after.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let before: i32 = parts.next().unwrap().parse().unwrap();
    let after: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", before | after);
}
`,
    minus: prog`
fn main() {
    // This part reads before and after.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let before: i32 = parts.next().unwrap().parse().unwrap();
    let after: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", before - after);
}
`,
  },
  power: {
    two: prog`
fn main() {
    // This part reads n.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: i32 = text.trim().parse().unwrap();

    println!("{}", 2 << n);
}
`,
    turned: prog`
fn main() {
    // This part reads n.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: i32 = text.trim().parse().unwrap();

    println!("{}", n << 1);
}
`,
  },
  'switch-off': {
    ask: prog`
fn main() {
    // This part reads lights.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let lights: i32 = text.trim().parse().unwrap();

    println!("{}", lights & 8);
}
`,
    minus: prog`
fn main() {
    // This part reads lights.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let lights: i32 = text.trim().parse().unwrap();

    println!("{}", lights - 8);
}
`,
    on: prog`
fn main() {
    // This part reads lights.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let lights: i32 = text.trim().parse().unwrap();

    println!("{}", lights | 8);
}
`,
    turn: swap(solutions['switch-off'], ['& !8', '^ 8']),
  },
  pack: {
    mirrored: prog`
fn main() {
    // This part reads r, g and b.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let r: i32 = parts.next().unwrap().parse().unwrap();
    let g: i32 = parts.next().unwrap().parse().unwrap();
    let b: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", (b << 16) | (g << 8) | r);
}
`,
    narrow: prog`
fn main() {
    // This part reads r, g and b.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let r: i32 = parts.next().unwrap().parse().unwrap();
    let g: i32 = parts.next().unwrap().parse().unwrap();
    let b: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", (r << 8) | (g << 4) | b);
}
`,
  },
}
export default slips
