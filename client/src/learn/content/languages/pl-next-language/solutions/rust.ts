import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  share: prog`
use std::io;

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let numbers: Vec<i32> = input.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (a, b) = (numbers[0], numbers[1]);
    println!("each {}", a / b);
    println!("exact {:.1}", f64::from(a) / f64::from(b));
    println!("clock {}", (numbers[2] + numbers[3]).rem_euclid(24));
}
`,
  marks: prog`
use std::io;

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let marks: Vec<i32> = input.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let mut ranked = marks.clone();
    ranked.sort();
    println!("first {}", marks[0]);
    println!("middle {:.1}", f64::from(ranked[1] + ranked[2]) / 2.0);
    println!("highest {}", ranked[3]);
}
`,
  words: prog`
use std::io;

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let words: Vec<&str> = input.split_whitespace().collect();
    println!("same {}", if words[0] == words[1] { "yes" } else { "no" });
    println!("letters {}", words[0].chars().count());
}
`,
  stock: prog`
use std::collections::HashMap;
use std::io;

fn main() {
    let mut stock: HashMap<String, i32> = HashMap::new();
    for line in io::stdin().lines() {
        let line = line.unwrap();
        let words: Vec<&str> = line.split_whitespace().collect();
        if words[0] == "put" {
            stock.insert(words[1].to_string(), words[2].parse().unwrap());
        } else if let Some(count) = stock.get(words[1]) {
            println!("{count}");
        } else {
            println!("none");
        }
    }
}
`,
}
export default solutions
