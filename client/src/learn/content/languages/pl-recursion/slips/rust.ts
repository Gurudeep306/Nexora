import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  power: {
    'one-b': prog`
fn power(b: i32, e: i32) -> i32 {
    if e == 0 {
        return 1;
    }
    b
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let nums: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", power(nums[0], nums[1]));
}
`,
    adds: prog`
fn power(b: i32, e: i32) -> i32 {
    if e == 0 {
        return 1;
    }
    b + power(b, e - 1)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let nums: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", power(nums[0], nums[1]));
}
`,
  },
  digits: {
    ones: prog`
fn digits(n: u32) -> u32 {
    if n < 10 {
        return 1;
    }
    digits(n / 10)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    println!("{}", digits(line.trim().parse().unwrap()));
}
`,
    'digit-values': prog`
fn digits(n: u32) -> u32 {
    if n < 10 {
        return 1;
    }
    n % 10 + digits(n / 10)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    println!("{}", digits(line.trim().parse().unwrap()));
}
`,
  },
  there: {
    'way-down': prog`
fn there_and_back(n: u32) {
    println!("{n}");
    if n == 1 {
        return;
    }
    there_and_back(n - 1);
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    there_and_back(line.trim().parse().unwrap());
}
`,
    'ones-twice': prog`
fn there_and_back(n: u32) {
    if n == 0 {
        return;
    }
    println!("{n}");
    there_and_back(n - 1);
    println!("{n}");
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    there_and_back(line.trim().parse().unwrap());
}
`,
  },
  climb: {
    'one-way': prog`
fn climb(n: u32) -> u32 {
    if n <= 1 {
        return 1;
    }
    climb(n - 1)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    println!("{}", climb(line.trim().parse().unwrap()));
}
`,
    'none-left': prog`
fn climb(n: u32) -> u32 {
    if n <= 1 {
        return n;
    }
    climb(n - 1) + climb(n - 2)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    println!("{}", climb(line.trim().parse().unwrap()));
}
`,
  },
  loop: {
    'only-n': prog`
// if n is 0: 0, else n + up_to(n - 1)
fn up_to(n: u64) -> u64 {
    let mut total = 0;
    total += n;
    total
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    println!("{}", up_to(line.trim().parse().unwrap()));
}
`,
    'before-n': prog`
// if n is 0: 0, else n + up_to(n - 1)
fn up_to(n: u64) -> u64 {
    let mut total = 0;
    for k in 1..n {
        total += k;
    }
    total
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    println!("{}", up_to(line.trim().parse().unwrap()));
}
`,
  },
}
export default slips
