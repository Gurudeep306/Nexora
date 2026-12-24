import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'number-rows': prog`
fn main() {
    // This part reads n.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: i32 = text.trim().parse().unwrap();

    for r in 1..=n {
        for _ in 1..=r {
            print!("{}", r);
        }
        println!();
    }
}
`,
  cross: prog`
fn main() {
    // This part reads n.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: i32 = text.trim().parse().unwrap();

    for r in 1..=n {
        for c in 1..=n {
            if r == c || r + c == n + 1 {
                print!("*");
            } else {
                print!(".");
            }
        }
        println!();
    }
}
`,
  bars: prog`
fn main() {
    // This part reads sold.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let sold: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    for &books in &sold {
        print!("{} ", books);
        for _ in 0..books {
            print!("*");
        }
        println!();
    }
}
`,
  calendar: prog`
fn main() {
    // This part reads first and days.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let first: i32 = parts.next().unwrap().parse().unwrap();
    let days: i32 = parts.next().unwrap().parse().unwrap();

    for _ in 1..first {
        print!("   ");
    }
    for day in 1..=days {
        print!("{:3}", day);
        if (day + first - 1) % 7 == 0 || day == days {
            println!();
        }
    }
}
`,
}
export default solutions
