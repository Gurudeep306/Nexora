import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  inside: prog`
use std::collections::HashSet;

fn main() {
    // This part reads the names.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let names: Vec<&str> = text.split_whitespace().collect();

    let mut inside = HashSet::new();
    for name in names {
        if inside.contains(name) {
            inside.remove(name);
        } else {
            inside.insert(name);
        }
    }
    println!("{}", inside.len());
}
`,
  socks: prog`
use std::collections::HashMap;

fn main() {
    // This part reads the socks.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let socks: Vec<&str> = text.split_whitespace().collect();

    let mut count = HashMap::new();
    for sock in socks {
        *count.entry(sock).or_insert(0) += 1;
    }
    let mut pairs = 0;
    for n in count.values() {
        pairs += n / 2;
    }
    println!("{pairs}");
}
`,
  letters: prog`
use std::collections::BTreeMap;

fn main() {
    // This part reads the names.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let names: Vec<&str> = text.split_whitespace().collect();

    let mut groups: BTreeMap<char, Vec<&str>> = BTreeMap::new();
    for name in names {
        let letter = name.chars().next().unwrap();
        groups.entry(letter).or_default().push(name);
    }
    for (letter, group) in &groups {
        println!("{letter} {}", group.join(" "));
    }
}
`,
  tickets: prog`
use std::collections::{HashMap, HashSet};

fn main() {
    // This part reads the tickets into a map: next[from] is to.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let words: Vec<&str> = text.split_whitespace().collect();
    let mut next: HashMap<&str, &str> = HashMap::new();
    for ticket in words.chunks(2) {
        next.insert(ticket[0], ticket[1]);
    }

    let reached: HashSet<&str> = next.values().copied().collect();
    let mut city = "";
    for &from in next.keys() {
        if !reached.contains(from) {
            city = from;
        }
    }
    println!("{city}");
    while let Some(&to) = next.get(city) {
        println!("{to}");
        city = to;
    }
}
`,
}
export default solutions
