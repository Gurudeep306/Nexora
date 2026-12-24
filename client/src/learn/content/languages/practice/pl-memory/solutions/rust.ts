import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  joined: prog`
fn joined(a: &[i32], b: &[i32]) -> Vec<i32> {
    let mut fresh = Vec::new();
    for &x in a {
        fresh.push(x);
    }
    for &x in b {
        fresh.push(x);
    }
    fresh
}

fn show(xs: &[i32]) {
    for x in xs {
        print!("{x} ");
    }
    println!();
}

fn main() {
    // This part reads the two lists.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let n: usize = words.next().unwrap().parse().unwrap();
    let rest: Vec<i32> = words.skip(1).map(|word| word.parse().unwrap()).collect();
    let (a, b) = rest.split_at(n);

    let fresh = joined(a, b);
    show(a);
    show(b);
    show(&fresh);
}
`,
  photos: prog`
fn main() {
    let mut boxes = vec![0, 0, 0];
    let mut photos: Vec<Vec<i32>> = Vec::new();

    // This part reads one box after the other.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for word in text.split_whitespace() {
        let number: usize = word.parse().unwrap();
        boxes[number - 1] += 1;
        photos.push(boxes.clone());
    }

    for photo in &photos {
        println!("{} {} {}", photo[0], photo[1], photo[2]);
    }
}
`,
  highest: prog`
fn main() {
    // This part reads the log.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();

    let mut best: Vec<&str> = Vec::new();
    let mut stack: Vec<&str> = Vec::new();
    for word in text.split_whitespace() {
        if word == "-" {
            stack.pop();
        } else {
            stack.push(word);
            if stack.len() > best.len() {
                best = stack.clone();
            }
        }
    }
    println!("{}", best.join(" "));
}
`,
  named: prog`
use std::collections::{HashMap, HashSet};

fn main() {
    let mut holds: HashMap<&str, i32> = HashMap::new(); // name -> number of its block

    let mut made = 0;
    // This part reads line by line: x is the name to change, y is new, none or a name.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for line in text.lines() {
        let (x, y) = line.split_once(' ').unwrap();
        let block = match y {
            "new" => {
                made += 1;
                made
            }
            "none" => 0,
            name => holds[name],
        };
        holds.insert(x, block);
    }

    let mut alive: HashSet<i32> = holds.values().copied().collect();
    alive.remove(&0);
    println!("{}", alive.len());
}
`,
}
export default solutions
