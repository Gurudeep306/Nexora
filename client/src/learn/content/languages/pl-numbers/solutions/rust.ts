import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  century: prog`
fn main() {
    let seconds: i64 = 36500 * 24 * 60 * 60;
    println!("{}", seconds);
}
`,
  hours: prog`
fn main() {
    let minutes = 500;
    println!("{} {}", minutes / 60, minutes % 60);
}
`,
  average: prog`
fn main() {
    let a = 70.0;
    let b = 85.0;
    let c = 92.0;
    println!("{:.1}", (a + b + c) / 3.0);
}
`,
  'two-orders': prog`
fn main() {
    let price = 40;
    let delivery = 25;
    println!("{}", (price * 3 + delivery) * 2);
}
`,
  percent: prog`
fn main() {
    let right = 45;
    let total = 60;
    println!("{}", right * 100 / total);
}
`,
}
export default solutions
