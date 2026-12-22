import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  times: prog`
fn add_three(n: i32) -> i32 {
    n + 3
}

fn apply_times(f: fn(i32) -> i32, n: i32, mut x: i32) -> i32 {
    for _ in 0..n {
        x = f(x);
    }
    x
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let nums: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", apply_times(add_three, nums[0], nums[1]));
}
`,
  big: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let xs: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", xs.iter().filter(|&&k| k > 10).count());
}
`,
  running: prog`
fn make_total() -> impl FnMut(i32) -> i32 {
    let mut sum = 0;
    move |x| {
        sum += x;
        sum
    }
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let mut add = make_total();
    for word in line.split_whitespace() {
        println!("{}", add(word.parse().unwrap()));
    }
}
`,
  table: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let x: i32 = line.trim().parse().unwrap();
    let mut all = Vec::new();
    for k in 1..=3 {
        all.push(move |n: i32| n * k);
    }
    for times in &all {
        println!("{}", times(x));
    }
}
`,
  evens: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let total: i32 = line
        .split_whitespace()
        .map(|word| word.parse::<i32>().unwrap())
        .filter(|x| x % 2 == 0)
        .map(|x| x * x)
        .sum();
    println!("{total}");
}
`,
}
export default solutions
