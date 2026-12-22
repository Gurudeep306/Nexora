import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

/** if, else and switch: the tasks solved in Rust. */
const solutions: PackSolutions = {
  result: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let marks: i32 = line.trim().parse().unwrap();
    if marks >= 40 {
        println!("pass");
    } else {
        println!("needs {} more", 40 - marks);
    }
}
`,
  fare: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let age: i32 = line.trim().parse().unwrap();
    if age < 5 {
        println!("0");
    } else if age < 18 {
        println!("10");
    } else if age < 60 {
        println!("20");
    } else {
        println!("10");
    }
}
`,
  days: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let day: i32 = line.trim().parse().unwrap();
    match day {
        1 | 2 | 3 | 4 | 5 => println!("weekday"),
        6 | 7 => println!("weekend"),
        _ => println!("no such day"),
    }
}
`,
  bigger: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let a = numbers.next().unwrap();
    let b = numbers.next().unwrap();
    let bigger = if a > b { a } else { b };
    println!("{bigger}");
}
`,
  door: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let ticket = numbers.next().unwrap();
    let age = numbers.next().unwrap();
    if ticket == 1 {
        if age >= 18 {
            println!("come in");
        } else {
            println!("too young");
        }
    } else {
        println!("buy a ticket");
    }
}
`,
}
export default solutions
