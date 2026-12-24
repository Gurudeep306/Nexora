import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    lock: {
      starter: prog`
// ---- the module ----
mod lock {
    const CODE: i32 = 4711;

    // tries: wrong ones in a row
    pub fn attempt(tries: &mut i32, number: i32) -> &'static str {
        *tries += 1;
        if number == CODE { "open" } else { "wrong" } // your code here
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
      idiom: 'Here `main` still holds `tries`. A `pub struct Lock` with a private field would hide it as well.',
    },
    clash: {
      starter: prog`
use std::collections::{HashMap, HashSet};

fn main() {
    let mut names: Vec<&str> = Vec::new(); // in the order they are first read
    let mut owner: HashMap<&str, &str> = HashMap::new(); // name -> the module that had it first
    let clash: HashSet<&str> = HashSet::new();

    // This part reads one word after the other, and cuts it at the dot.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for word in text.split_whitespace() {
        let (module, name) = word.split_once('.').unwrap();
        // your code here
        names.push(name);
        owner.insert(name, module);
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
      idiom: 'Two `use` lines with the same name don’t even compile. One gets a new name: `use prices::add as add_price;`.',
    },
    newer: {
      starter: prog`
// This part cuts a version into its three numbers.
fn parts(version: &str) -> Vec<i32> {
    version.split('.').map(|part| part.parse().unwrap()).collect()
}

// below 0 if a is older, above 0 if a is newer, 0 if they are the same
fn compare(a: &str, b: &str) -> i32 {
    parts(a)[0] - parts(b)[0] // your code here
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let words: Vec<&str> = text.split_whitespace().collect();
    let (a, b) = (words[0], words[1]);
    let result = compare(a, b);
    println!("{}", if result == 0 { "same" } else if result > 0 { a } else { b });
}
`,
      idiom: 'Two lists of numbers compare in just this way by themselves: `parts(a) > parts(b)`.',
    },
    'load-order': {
      starter: prog`
use std::collections::{HashMap, HashSet};

fn load(name: &str, needs: &HashMap<String, Vec<String>>, loaded: &mut HashSet<String>) {
    println!("{name} needs {:?}", needs.get(name)); // your code here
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
      idiom: '`needs` is only looked at, so `&` is enough. `loaded` changes in every call, so it goes along as `&mut`.',
    },
  },
}
export default pack
