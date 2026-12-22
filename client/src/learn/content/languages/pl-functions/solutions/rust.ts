import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  cube: prog`
fn cube(n: i32) -> i32 {
    n * n * n
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    println!("{}", cube(n));
}
`,
  order: prog`
fn order(a: i32, b: i32) -> (i32, i32) {
    if a < b { (a, b) } else { (b, a) }
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let numbers: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (low, high) = order(numbers[0], numbers[1]);
    println!("{low} {high}");
}
`,
  total: prog`
fn total(price: i32, percent: Option<i32>) -> i32 {
    let percent = percent.unwrap_or(18);
    price + price * percent / 100
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let numbers: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", total(numbers[0], numbers.get(1).copied()));
}
`,
}
export default solutions
