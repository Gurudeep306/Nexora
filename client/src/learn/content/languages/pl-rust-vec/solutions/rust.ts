import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  neighbours: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut kept: Vec<i32> = Vec::new();
    for word in text.split_whitespace() {
        let n: i32 = word.parse().unwrap();
        if kept.last() != Some(&n) {
            kept.push(n);
        }
    }
    let words: Vec<String> = kept.iter().map(|n| n.to_string()).collect();
    println!("{}", words.join(" "));
}
`,
  window: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (first, rest) = text.split_once('\n').unwrap();
    let k: usize = first.parse().unwrap();
    let v: Vec<i32> = rest
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    let mut best = i32::MIN;
    for part in v.windows(k) {
        best = best.max(part.iter().sum());
    }
    println!("{best}");
}
`,
  edits: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut v: Vec<i32> = Vec::new();
    for line in text.lines() {
        let (word, rest) = line.split_once(' ').unwrap();
        let n: Vec<i32> = rest.split(' ').map(|w| w.parse().unwrap()).collect();
        match word {
            "add" => v.push(n[0]),
            "at" => v.insert(n[0] as usize, n[1]),
            _ => {
                v.remove(n[0] as usize);
            }
        }
    }
    let words: Vec<String> = v.iter().map(|n| n.to_string()).collect();
    println!("{}", words.join(" "));
}
`,
  ranking: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut rows: Vec<(&str, i32)> = Vec::new();
    for line in text.lines() {
        let (name, mark) = line.split_once(' ').unwrap();
        rows.push((name, mark.parse().unwrap()));
    }
    rows.sort_by_key(|r| (-r.1, r.0));
    let names: Vec<&str> = rows.iter().map(|r| r.0).collect();
    println!("{}", names.join(" "));
}
`,
}
export default solutions
