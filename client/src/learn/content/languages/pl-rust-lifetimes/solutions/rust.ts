import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  starts: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let letter = words.next().unwrap();
    let mut hit = "none";
    for word in words {
        if word.starts_with(letter) {
            hit = word;
        }
    }
    println!("{hit}");
}
`,
  common: prog`
fn common<'a>(a: &'a str, b: &str) -> &'a str {
    let mut n = 0;
    for (x, y) in a.chars().zip(b.chars()) {
        if x != y {
            break;
        }
        n += 1;
    }
    &a[..n]
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (a, b) = text.trim().split_once(' ').unwrap();
    println!("[{}]", common(a, b));
}
`,
  value: prog`
fn value<'a>(line: &'a str, key: &str) -> &'a str {
    for part in line.split_whitespace() {
        if let Some((k, v)) = part.split_once('=') {
            if k == key {
                return v;
            }
        }
    }
    "?"
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (line, key) = text.trim().split_once('\n').unwrap();
    println!("{}", value(line, key));
}
`,
  best: prog`
struct Card<'a> {
    name: &'a str,
    mark: i32,
}

fn parse(line: &str) -> Card<'_> {
    let (name, mark) = line.split_once(' ').unwrap();
    let mark = mark.parse().unwrap();
    Card { name, mark }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut best = Card { name: "", mark: -1 };
    for line in text.lines() {
        let card = parse(line);
        if card.mark > best.mark {
            best = card;
        }
    }
    println!("{} {}", best.name, best.mark);
}
`,
  grade: prog`
fn grade(mark: i32) -> &'static str {
    if mark >= 80 {
        "great"
    } else if mark >= 60 {
        "good"
    } else if mark >= 40 {
        "pass"
    } else {
        "again"
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let words: Vec<&str> = text
        .split_whitespace()
        .map(|w| grade(w.parse().unwrap()))
        .collect();
    println!("{}", words.join(" "));
}
`,
}
export default solutions
