import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  longest: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut best = String::new();
    for piece in text.split_whitespace() {
        let word = String::from(piece);
        if word.len() > best.len() {
            best = word;
        }
    }
    println!("{best}");
}
`,
  seats: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace().map(String::from);
    let mut a = words.next().unwrap();
    let mut b = words.next().unwrap();
    let mut c = words.next().unwrap();
    let t = c;
    c = b;
    b = a;
    a = t;
    println!("{a} {b} {c}");
}
`,
  sorted: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    let mut sorted = v.clone();
    sorted.sort();
    println!("{sorted:?}");
    println!("{v:?}");
}
`,
  guests: prog`
fn add(mut list: Vec<String>, name: String) -> Vec<String> {
    if !list.contains(&name) {
        list.push(name);
    }
    list
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut list = Vec::new();
    for word in text.split_whitespace() {
        list = add(list, word.to_string());
    }
    println!("{list:?}");
}
`,
  queue: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut queue: Vec<String> = Vec::new();
    for line in text.lines() {
        let (cmd, what) = line.split_once(' ').unwrap();
        if cmd == "add" {
            queue.push(what.to_string());
        } else {
            let i: usize = what.parse().unwrap();
            let name = queue.remove(i);
            println!("{name}");
        }
    }
}
`,
}
export default solutions
