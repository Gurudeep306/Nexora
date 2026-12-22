import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  apples: prog`
fn main() {
    let mut apples = 7;
    println!("{}", apples);
    apples = apples + 5;
    println!("{}", apples);
}
`,
  rotate: prog`
fn main() {
    let mut a = 1;
    let mut b = 2;
    let mut c = 3;
    let temp = a;
    a = b;
    b = c;
    c = temp;
    println!("{} {} {}", a, b, c);
}
`,
  'half-rupee': prog`
fn main() {
    let price = 99.5;
    println!("{}", price);
}
`,
  'bigger-bus': prog`
fn main() {
    const SEATS: i32 = 50;
    println!("{}", SEATS);
    println!("{}", SEATS * 2);
    println!("{}", SEATS * 7);
}
`,
  room: prog`
fn main() {
    let length = 12;
    let width = 5;
    println!("{}", length * width);
    println!("{}", 2 * (length + width));
}
`,
}
export default solutions
