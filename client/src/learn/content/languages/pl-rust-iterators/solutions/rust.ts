import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  pairs: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut it = text.split_whitespace();
    let mut out: Vec<&str> = Vec::new();
    while let Some(a) = it.next() {
        match it.next() {
            Some(b) => {
                out.push(b);
                out.push(a);
            }
            None => out.push(a),
        }
    }
    println!("{}", out.join(" "));
}
`,
  sevens: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (k, n) = text.trim().split_once(' ').unwrap();
    let k: i32 = k.parse().unwrap();
    let n: usize = n.parse().unwrap();
    let found: Vec<String> = (1..)
        .map(|i| i * k)
        .filter(|x| x % 10 == 7)
        .take(n)
        .map(|x| x.to_string())
        .collect();
    println!("{}", found.join(" "));
}
`,
  bonus: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (bonus, rest) = text.split_once('\n').unwrap();
    let bonus: i32 = bonus.parse().unwrap();
    let mut marks: Vec<i32> = rest
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    for m in &mut marks {
        *m = (*m + bonus).min(100);
    }
    let words: Vec<String> = marks.iter().map(|m| m.to_string()).collect();
    println!("{}", words.join(" "));
}
`,
  list: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (first, second) = text.split_once('\n').unwrap();
    let names: Vec<&str> = first.split(' ').collect();
    let marks: Vec<i32> = second
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    for (i, (name, mark)) in names.iter().zip(&marks).enumerate() {
        if *mark >= 40 {
            println!("{} {name} {mark}", i + 1);
        }
    }
}
`,
}
export default solutions
