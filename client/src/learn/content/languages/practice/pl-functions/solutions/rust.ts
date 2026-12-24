import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  knob: prog`
fn clamp(x: i32, low: i32, high: i32) -> i32 {
    if x < low {
        return low;
    }
    if x > high {
        return high;
    }
    x
}

fn main() {
    // This part reads x, low and high.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let x: i32 = parts.next().unwrap().parse().unwrap();
    let low: i32 = parts.next().unwrap().parse().unwrap();
    let high: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", clamp(x, low, high));
}
`,
  milestones: prog`
fn distance(x: i32, y: i32) -> i32 {
    if x > y {
        return x - y;
    }
    y - x
}

fn main() {
    // This part reads a, b and c.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let a: i32 = parts.next().unwrap().parse().unwrap();
    let b: i32 = parts.next().unwrap().parse().unwrap();
    let c: i32 = parts.next().unwrap().parse().unwrap();

    println!("{}", distance(a, b) + distance(b, c));
}
`,
  primes: prog`
fn is_prime(k: i32) -> bool {
    if k < 2 {
        return false;
    }
    for d in 2..k {
        if k % d == 0 {
            return false;
        }
    }
    true
}

fn main() {
    // This part reads n.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: i32 = text.trim().parse().unwrap();

    let mut count = 0;
    for k in 1..=n {
        if is_prime(k) {
            count += 1;
        }
    }
    println!("{}", count);
}
`,
  'day-number': prog`
fn is_leap(year: i32) -> bool {
    (year % 4 == 0 && year % 100 != 0) || year % 400 == 0
}

fn days_in(month: i32, year: i32) -> i32 {
    if month == 2 {
        if is_leap(year) {
            return 29;
        }
        return 28;
    }
    if month == 4 || month == 6 || month == 9 || month == 11 {
        return 30;
    }
    31
}

fn main() {
    // This part reads day, month and year.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let day: i32 = parts.next().unwrap().parse().unwrap();
    let month: i32 = parts.next().unwrap().parse().unwrap();
    let year: i32 = parts.next().unwrap().parse().unwrap();

    let mut total = day;
    for m in 1..month {
        total += days_in(m, year);
    }
    println!("{}", total);
}
`,
}
export default solutions
