import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  bus: {
    forgot: prog`
fn main() {
    // This part reads people, off and on.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut people: i32 = parts.next().unwrap().parse().unwrap();
    let off: i32 = parts.next().unwrap().parse().unwrap();
    let on: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", people - off);
    println!("{}", people + on);
}
`,
    turned: prog`
fn main() {
    // This part reads people, off and on.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut people: i32 = parts.next().unwrap().parse().unwrap();
    let off: i32 = parts.next().unwrap().parse().unwrap();
    let on: i32 = parts.next().unwrap().parse().unwrap();

    people = people + on;
    println!("{}", people);
    people = people - off;
    println!("{}", people);
}
`,
  },
  delivery: {
    once: swap(s.delivery, ['one + one', 'one + price']),
    late: swap(s.delivery, ['", one);', '", price);'], ['one + one', 'one']),
  },
  six: {
    space: swap(s.six, ['"Before:\\t', '"Before: '], ['"After:\\t', '"After: ']),
    same: swap(s.six, ['runs = runs + 6;\n', '']),
  },
  'last-two': {
    same: prog`
fn main() {
    // This part reads a and b.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut a: i32 = parts.next().unwrap().parse().unwrap();
    let mut b: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", a + b);
    println!("{}", a + b);
    println!("{}", a + b);
}
`,
    early: prog`
fn main() {
    // This part reads a and b.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut a: i32 = parts.next().unwrap().parse().unwrap();
    let mut b: i32 = parts.next().unwrap().parse().unwrap();

    a = b;
    b = a + b;
    println!("{}", b);
    a = b;
    b = a + b;
    println!("{}", b);
    a = b;
    b = a + b;
    println!("{}", b);
}
`,
  },
}
export default slips
