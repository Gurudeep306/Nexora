import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  longest: prog`
fn longest(text: &str) -> &str {
    let mut best = "";
    for word in text.split_whitespace() {
        if word.len() > best.len() {
            best = word;
        }
    }
    best
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    println!("[{}]", longest(&text));
}
`,
  hide: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let word = text.trim();
    let n = word.chars().count();
    let mut out = String::new();
    for (i, c) in word.chars().enumerate() {
        if i + 2 < n {
            out.push('*');
        } else {
            out.push(c);
        }
    }
    println!("{out}");
}
`,
  runs: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<char> = text.trim().chars().collect();
    let mut out = String::new();
    let mut i = 0;
    while i < v.len() {
        let mut j = i;
        while j < v.len() && v[j] == v[i] {
            j += 1;
        }
        out.push_str(&format!("{}{}", v[i], j - i));
        i = j;
    }
    println!("{out}");
}
`,
  bill: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut sum = 0;
    let mut bad = 0;
    for line in text.lines() {
        match line.split_once(':') {
            Some((_, price)) => match price.trim().parse::<i32>() {
                Ok(n) => sum += n,
                Err(_) => bad += 1,
            },
            None => bad += 1,
        }
    }
    println!("{sum} {bad}");
}
`,
}
export default solutions
