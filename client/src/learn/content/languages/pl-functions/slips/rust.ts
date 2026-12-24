import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/rust'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  cube: {
    square: prog`
fn cube(n: i32) -> i32 {
    n * n
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    println!("{}", cube(n));
}
`,
    'times-three': prog`
fn cube(n: i32) -> i32 {
    n * 3
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    println!("{}", cube(n));
}
`,
  },
  order: {
    'as-given': prog`
fn order(a: i32, b: i32) -> (i32, i32) {
    // give back the smaller, then the larger
    (a, b)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let numbers: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (low, high) = order(numbers[0], numbers[1]);
    println!("{low} {high}");
}
`,
    'always-swaps': prog`
fn order(a: i32, b: i32) -> (i32, i32) {
    // give back the smaller, then the larger
    (b, a)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let numbers: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (low, high) = order(numbers[0], numbers[1]);
    println!("{low} {high}");
}
`,
    sign: swap(solutions.order, ['a < b', 'a * a < b * b']),
  },
  four: {
    'first-two': prog`
fn max2(a: i32, b: i32) -> i32 {
    if a > b { a } else { b }
}

fn max4(a: i32, b: i32, c: i32, d: i32) -> i32 {
    // only call max2 in here
    max2(a, b)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", max4(n[0], n[1], n[2], n[3]));
}
`,
    'first-three': prog`
fn max2(a: i32, b: i32) -> i32 {
    if a > b { a } else { b }
}

fn max4(a: i32, b: i32, c: i32, d: i32) -> i32 {
    max2(max2(a, b), c)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", max4(n[0], n[1], n[2], n[3]));
}
`,
    'last-two': swap(solutions.four, ['max2(max2(a, b), max2(c, d))', 'max2(c, d)']),
  },
  area: {
    side: prog`
fn area_rect(w: i32, h: i32) -> i32 {
    w * h
}

fn area_square(side: i32) -> i32 {
    side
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
    around: prog`
fn area_rect(w: i32, h: i32) -> i32 {
    w * h
}

fn area_square(side: i32) -> i32 {
    4 * side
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
    twice: swap(solutions.area, ['area_rect(side, side)', '2 * side']),
  },
  total: {
    rupees: prog`
fn total(price: i32, percent: Option<i32>) -> i32 {
    let percent = percent.unwrap_or(18);
    price + percent
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let numbers: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", total(numbers[0], numbers.get(1).copied()));
}
`,
    'tax-only': prog`
fn total(price: i32, percent: Option<i32>) -> i32 {
    let percent = percent.unwrap_or(18);
    price * percent / 100
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let numbers: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", total(numbers[0], numbers.get(1).copied()));
}
`,
    early: swap(solutions.total, ['price * percent / 100', 'price / 100 * percent']),
  },
}
export default slips
