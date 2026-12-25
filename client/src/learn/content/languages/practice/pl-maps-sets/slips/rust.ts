import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  inside: {
    ever: swap(s.inside, ['        if inside.contains(name) {\n            inside.remove(name);\n        } else {\n            inside.insert(name);\n        }', '        inside.insert(name);']),
    'gone-for-good': swap(s.inside, ['    let mut inside = HashSet::new();', '    let mut inside = HashSet::new();\n    let mut gone = HashSet::new();'], ['        } else {', '            gone.insert(name);\n        } else if !gone.contains(name) {']),
  },
  socks: {
    half: swap(s.socks, ['use std::collections::HashMap;\n\nfn main() {', 'fn main() {'], ['    let mut count = HashMap::new();\n    for sock in socks {\n        *count.entry(sock).or_insert(0) += 1;\n    }\n    let mut pairs = 0;\n    for n in count.values() {\n        pairs += n / 2;\n    }', '    let pairs = socks.len() / 2;']),
    colours: swap(s.socks, ['        pairs += n / 2;', '        if *n >= 2 {\n            pairs += 1;\n        }']),
  },
  letters: {
    'last-one': swap(s.letters, ['groups.entry(letter).or_default().push(name);', 'groups.insert(letter, vec![name]);']),
    'as-they-came': swap(s.letters, ['\n    let mut groups: BTreeMap<char, Vec<&str>> = BTreeMap::new();', '\n    let mut order = Vec::new();\n    let mut groups: BTreeMap<char, Vec<&str>> = BTreeMap::new();'], ['        let letter = name.chars().next().unwrap();', '        let letter = name.chars().next().unwrap();\n        if !groups.contains_key(&letter) {\n            order.push(letter);\n        }'], ['    for (letter, group) in &groups {\n        println!("{letter} {}", group.join(" "));', '    for letter in &order {\n        println!("{letter} {}", groups[letter].join(" "));']),
  },
  tickets: {
    'top-ticket': swap(s.tickets, ['std::collections::{HashMap, HashSet};', 'std::collections::HashMap;'], ['    let reached: HashSet<&str> = next.values().copied().collect();\n    let mut city = "";\n    for &from in next.keys() {\n        if !reached.contains(from) {\n            city = from;\n        }\n    }', '    let mut city = words[0];']),
    'one-short': swap(s.tickets, ['    println!("{city}");\n    while let Some(&to) = next.get(city) {\n        println!("{to}");', '    while let Some(&to) = next.get(city) {\n        println!("{city}");']),
    pile: swap(s.tickets, ['std::collections::{HashMap, HashSet};', 'std::collections::HashMap;'], ['    let reached: HashSet<&str> = next.values().copied().collect();\n    let mut city = "";\n    for &from in next.keys() {\n        if !reached.contains(from) {\n            city = from;\n        }\n    }\n    println!("{city}");\n    while let Some(&to) = next.get(city) {\n        println!("{to}");\n        city = to;', '    for ticket in words.chunks(2) {\n        println!("{}", ticket[0]);\n        if !next.contains_key(ticket[1]) {\n            println!("{}", ticket[1]);\n        }']),
  },
}
export default slips
