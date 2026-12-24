import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  book: prog`
use std::collections::HashMap;

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut book: HashMap<&str, &str> = HashMap::new();
    for line in text.lines() {
        let w: Vec<&str> = line.split(' ').collect();
        match w[0] {
            "del" => {
                book.remove(w[1]);
            }
            "set" => match book.insert(w[1], w[2]) {
                Some(old) => println!("was {old}"),
                None => println!("new"),
            },
            _ => println!("{}", book.get(w[1]).unwrap_or(&"none")),
        }
    }
}
`,
  top: prog`
use std::collections::HashMap;

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut counts: HashMap<&str, i32> = HashMap::new();
    for w in text.split_whitespace() {
        *counts.entry(w).or_insert(0) += 1;
    }
    let mut best = "";
    let mut most = 0;
    for (&w, &n) in &counts {
        if n > most || (n == most && w < best) {
            best = w;
            most = n;
        }
    }
    println!("{best} {most}");
}
`,
  anagrams: prog`
use std::collections::BTreeMap;

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut groups: BTreeMap<Vec<char>, Vec<&str>> = BTreeMap::new();
    for w in text.split_whitespace() {
        let mut key: Vec<char> = w.chars().collect();
        key.sort();
        groups.entry(key).or_default().push(w);
    }
    for list in groups.values() {
        println!("{}", list.join(" "));
    }
}
`,
  buses: prog`
use std::collections::BTreeSet;

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = text.lines().map(|line| {
        let numbers = line.split(' ').map(|w| w.parse::<i32>().unwrap());
        numbers.collect::<Vec<i32>>()
    });
    let times: BTreeSet<i32> = lines.next().unwrap().into_iter().collect();
    let mut out: Vec<String> = Vec::new();
    for q in lines.next().unwrap() {
        out.push(match times.range(q..).next() {
            Some(t) => t.to_string(),
            None => "none".to_string(),
        });
    }
    println!("{}", out.join(" "));
}
`,
}
export default solutions
