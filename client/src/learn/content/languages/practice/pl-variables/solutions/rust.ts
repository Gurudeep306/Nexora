import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  bus: prog`
fn main() {
    // This part reads people, off and on.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut people: i32 = parts.next().unwrap().parse().unwrap();
    let off: i32 = parts.next().unwrap().parse().unwrap();
    let on: i32 = parts.next().unwrap().parse().unwrap();

    people = people - off;
    println!("{}", people);
    people = people + on;
    println!("{}", people);
}
`,
  delivery: prog`
fn main() {
    // This part reads price.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let price: i32 = text.trim().parse().unwrap();

    const DELIVERY: i32 = 40;
    let one = price + DELIVERY;
    println!("{}", one);
    println!("{}", one + one);
}
`,
  six: prog`
fn main() {
    // This part reads runs and wickets.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut runs: i32 = parts.next().unwrap().parse().unwrap();
    let wickets: i32 = parts.next().unwrap().parse().unwrap();

    println!("Before:\t{}/{}", runs, wickets);
    runs = runs + 6;
    println!("After:\t{}/{}", runs, wickets);
}
`,
  'last-two': prog`
fn main() {
    // This part reads a and b.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let mut a: i32 = parts.next().unwrap().parse().unwrap();
    let mut b: i32 = parts.next().unwrap().parse().unwrap();

    let mut sum = a + b;
    println!("{}", sum);
    a = b;
    b = sum;
    sum = a + b;
    println!("{}", sum);
    a = b;
    b = sum;
    sum = a + b;
    println!("{}", sum);
}
`,
}
export default solutions
