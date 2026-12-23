import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch: the wrong programs each task has a reply for, in Rust. Only the checker reads them. */
const slips: PackSlips = {
  result: {
    edge: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let marks: i32 = line.trim().parse().unwrap();
    if marks > 40 {
        println!("pass");
    } else {
        println!("needs {} more", 40 - marks);
    }
}
`,
    minus: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let marks: i32 = line.trim().parse().unwrap();
    if marks >= 40 {
        println!("pass");
    } else {
        println!("needs {} more", marks - 40);
    }
}
`,
    both: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let marks: i32 = line.trim().parse().unwrap();
    if marks >= 40 {
        println!("pass");
    }
    println!("needs {} more", 40 - marks);
}
`,
  },
  fare: {
    order: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let age: i32 = line.trim().parse().unwrap();
    if age < 60 {
        println!("20");
    } else if age < 18 {
        println!("10");
    } else if age < 5 {
        println!("0");
    } else {
        println!("10");
    }
}
`,
    apart: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let age: i32 = line.trim().parse().unwrap();
    if age < 5 {
        println!("0");
    }
    if age < 18 {
        println!("10");
    }
    if age < 60 {
        println!("20");
    } else {
        println!("10");
    }
}
`,
  },
  days: {
    six: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let day: i32 = line.trim().parse().unwrap();
    match day {
        1 | 2 | 3 | 4 | 5 | 6 => println!("weekday"),
        7 => println!("weekend"),
        _ => println!("no such day"),
    }
}
`,
    below: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let day: i32 = line.trim().parse().unwrap();
    if day < 6 {
        println!("weekday");
    } else if day < 8 {
        println!("weekend");
    } else {
        println!("no such day");
    }
}
`,
  },
  bigger: {
    smaller: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let a = numbers.next().unwrap();
    let b = numbers.next().unwrap();
    let bigger = if a < b { a } else { b };
    println!("{bigger}");
}
`,
    zero: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let a = numbers.next().unwrap();
    let b = numbers.next().unwrap();
    let bigger = if a > 0 { a } else { b };
    println!("{bigger}");
}
`,
    tie: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let a = numbers.next().unwrap();
    let b = numbers.next().unwrap();
    if a > b {
        println!("{a}");
    }
    if b > a {
        println!("{b}");
    }
}
`,
  },
  door: {
    age: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let ticket = numbers.next().unwrap();
    let age = numbers.next().unwrap();
    if age < 18 {
        println!("too young");
    } else if ticket == 1 {
        println!("come in");
    } else {
        println!("buy a ticket");
    }
}
`,
    edge: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let ticket = numbers.next().unwrap();
    let age = numbers.next().unwrap();
    if ticket == 1 {
        if age > 18 {
            println!("come in");
        } else {
            println!("too young");
        }
    } else {
        println!("buy a ticket");
    }
}
`,
  },
}
export default slips
