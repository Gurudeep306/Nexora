import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  lock: prog`
// ---- the module ----
mod lock {
    const CODE: i32 = 4711;

    // tries: wrong ones in a row
    pub fn attempt(tries: &mut i32, number: i32) -> &'static str {
        if *tries == 3 {
            return "locked";
        }
        if number == CODE {
            *tries = 0;
            return "open";
        }
        *tries += 1;
        "wrong"
    }
}

// ---- main ----
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut tries = 0;
    for word in text.split_whitespace() {
        println!("{}", lock::attempt(&mut tries, word.parse().unwrap()));
    }
}
`,
  clash: prog`
use std::collections::{HashMap, HashSet};

fn main() {
    let mut names: Vec<&str> = Vec::new(); // in the order they are first read
    let mut owner: HashMap<&str, &str> = HashMap::new(); // name -> the module that had it first
    let mut clash: HashSet<&str> = HashSet::new();

    // This part reads one word after the other, and cuts it at the dot.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for word in text.split_whitespace() {
        let (module, name) = word.split_once('.').unwrap();
        if !owner.contains_key(name) {
            names.push(name);
            owner.insert(name, module);
        } else if owner[name] != module {
            clash.insert(name);
        }
    }

    for name in names {
        if clash.contains(name) {
            println!("{name}");
        }
    }
    if clash.is_empty() {
        println!("no clash");
    }
}
`,
  newer: prog`
// This part cuts a version into its three numbers.
fn parts(version: &str) -> Vec<i32> {
    version.split('.').map(|part| part.parse().unwrap()).collect()
}

// below 0 if a is older, above 0 if a is newer, 0 if they are the same
fn compare(a: &str, b: &str) -> i32 {
    let (x, y) = (parts(a), parts(b));
    for i in 0..3 {
        if x[i] != y[i] {
            return x[i] - y[i];
        }
    }
    0
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let words: Vec<&str> = text.split_whitespace().collect();
    let (a, b) = (words[0], words[1]);
    let result = compare(a, b);
    println!("{}", if result == 0 { "same" } else if result > 0 { a } else { b });
}
`,
  'load-order': prog`
use std::collections::{HashMap, HashSet};

fn load(name: &str, needs: &HashMap<String, Vec<String>>, loaded: &mut HashSet<String>) {
    if loaded.contains(name) {
        return;
    }
    if let Some(others) = needs.get(name) {
        for other in others {
            load(other, needs, loaded);
        }
    }
    println!("{name}");
    loaded.insert(name.to_string());
}

fn main() {
    // This part reads the lines.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut needs: HashMap<String, Vec<String>> = HashMap::new();
    for line in text.lines() {
        let mut words = line.split(' ').map(|word| word.to_string());
        needs.insert(words.next().unwrap(), words.collect());
    }
    let first = text.split_whitespace().next().unwrap();
    load(first, &needs, &mut HashSet::new());
}
`,
}
export default solutions
