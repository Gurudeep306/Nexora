import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    inside: {
      starter: prog`
use std::collections::HashSet;

fn main() {
    // This part reads the names.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let names: Vec<&str> = text.split_whitespace().collect();

    let inside: HashSet<&str> = HashSet::new(); // your code here
    println!("{}", inside.len());
}
`,
      idiom: '`insert` says whether the name was new: `if !inside.insert(name) { inside.remove(name); }`.',
    },
    socks: {
      starter: prog`
fn main() {
    // This part reads the socks.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let socks: Vec<&str> = text.split_whitespace().collect();

    let pairs = 0; // your code here
    println!("{pairs}");
}
`,
      idiom: 'The second half fits in one line: `count.values().map(|n| n / 2).sum()`.',
    },
    letters: {
      starter: prog`
fn main() {
    // This part reads the names.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let names: Vec<&str> = text.split_whitespace().collect();

    println!("{}", names[0]); // your code here
}
`,
      idiom: '`or_default()` makes an empty list for a new letter, and `BTreeMap` keeps the letters sorted.',
    },
    tickets: {
      starter: prog`
use std::collections::HashMap;

fn main() {
    // This part reads the tickets into a map: next[from] is to.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let words: Vec<&str> = text.split_whitespace().collect();
    let mut next: HashMap<&str, &str> = HashMap::new();
    for ticket in words.chunks(2) {
        next.insert(ticket[0], ticket[1]);
    }

    println!("{}", words[0]); // your code here
}
`,
      idiom: '`while let Some(…)` goes on as long as there is a next city, and stops at `None`.',
    },
  },
}
export default pack
