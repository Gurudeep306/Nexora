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
  four: prog`
fn max2(a: i32, b: i32) -> i32 {
    if a > b { a } else { b }
}

fn max4(a: i32, b: i32, c: i32, d: i32) -> i32 {
    max2(max2(a, b), max2(c, d))
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", max4(n[0], n[1], n[2], n[3]));
}
`,
  area: prog`
fn area_rect(w: i32, h: i32) -> i32 {
    w * h
}

fn area_square(side: i32) -> i32 {
    area_rect(side, side)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let sizes: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    if sizes.len() == 2 {
        println!("{}", area_rect(sizes[0], sizes[1]));
    } else {
        println!("{}", area_square(sizes[0]));
    }
}
`,
}
export default solutions
