import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Patterns: the wrong programs each task has a reply for, in Rust. Only the checker reads them. */
const slips: PackSlips = {
  rect: {
    swapped: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let rows = numbers.next().unwrap();
    let cols = numbers.next().unwrap();
    for _ in 1..=cols {
        for _ in 1..=rows {
            print!("*");
        }
        println!();
    }
}
`,
    each: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let rows = numbers.next().unwrap();
    let cols = numbers.next().unwrap();
    for _ in 1..=rows {
        for _ in 1..=cols {
            print!("*");
            println!();
        }
    }
}
`,
    short: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let rows = numbers.next().unwrap();
    let cols = numbers.next().unwrap();
    for _ in 1..rows {
        for _ in 1..cols {
            print!("*");
        }
        println!();
    }
}
`,
  },
  down: {
    less: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for r in 1..=n {
        for _ in 1..=n - r {
            print!("*");
        }
        println!();
    }
}
`,
    square: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for _ in 1..=n {
        for _ in 1..=n {
            print!("*");
        }
        println!();
    }
}
`,
  },
  pyramid: {
    even: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for r in 1..=n {
        for _ in 1..=n - r {
            print!(" ");
        }
        for _ in 1..=2 * r {
            print!("*");
        }
        println!();
    }
}
`,
    slope: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for r in 1..=n {
        for _ in 1..=r {
            print!(" ");
        }
        for _ in 1..=2 * r - 1 {
            print!("*");
        }
        println!();
    }
}
`,
    narrow: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for r in 1..=n {
        for _ in 1..=n - r {
            print!(" ");
        }
        for _ in 1..=r {
            print!("*");
        }
        println!();
    }
}
`,
  },
  table: {
    plus: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for r in 1..=n {
        for c in 1..=n {
            print!("{:4}", r + c);
        }
        println!();
    }
}
`,
    width: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for r in 1..=n {
        for c in 1..=n {
            print!("{} ", r * c);
        }
        println!();
    }
}
`,
    row: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for r in 1..=n {
        for _ in 1..=n {
            print!("{:4}", r);
        }
        println!();
    }
}
`,
  },
  frame: {
    corners: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for r in 1..=n {
        for c in 1..=n {
            if (r == 1 || r == n) && (c == 1 || c == n) {
                print!("*");
            } else {
                print!(" ");
            }
        }
        println!();
    }
}
`,
    hole: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for r in 1..=n {
        for c in 1..=n {
            if r == 1 || r == n || c == 1 || c == n {
                print!("*");
            }
        }
        println!();
    }
}
`,
  },
}
export default slips
