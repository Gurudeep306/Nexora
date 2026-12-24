import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* HashMap and BTreeMap. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rust-map-insert': prog`
let mut marks = HashMap::new();
marks.insert("{=k}", 82);  // @one
marks.insert("ravi", 91);  // @two
marks.insert("{=k}", {=m}); // @again
marks.get("{=k}");         // @get
marks.get("om");           // @none
// Some or None, each time @after
`,
    'pl-rust-map-entry': prog`
let text = "{=w}";
let mut counts = HashMap::new();
for w in text.split(' ') {
  *counts.entry(w)         // @entry
    .or_insert(0)          // @entry
      += 1;                // @add
}
// every word is counted   @after
`,
    'pl-rust-map-group': prog`
let text = "{=w}";
let mut groups: HashMap<char,
  Vec<&str>> = HashMap::new();
for w in text.split(' ') {
  let k = w.chars().next();
  groups.entry(k.unwrap()) // @file
    .or_default()          // @file
    .push(w);              // @file
}
// every word is filed     @after
`,
    'pl-rust-map-order': prog`
let mut buses = BTreeMap::new();
for h in [{=a}] {
  buses.insert(h, "bus");  // @put
}
for (h, name) in &buses {  // @loop
  println!("{h} {name}");
}
buses.range({=x}..).next(); // @range
// first key from there on @after
`,
  },
  syntax: {
    ask: [
      'use std::collections::HashMap;\nlet mut m = ',
      ['HashMap::new()', 'an empty one, or HashMap::from([(1, 2)])'],
      ';\n',
      ['m.insert("a", 5)', 'puts it in: the old value, or None'],
      ';\n',
      ['m.get("a")', 'Some(&5), or None'],
      ';\n',
      ['m.contains_key("a")', 'true or false'],
      ';\n',
      ['m.remove("a")', 'takes it out: Some(5), or None'],
      ';',
    ],
    line: [
      ['*', 'to the number itself'],
      'counts.',
      ['entry(word)', 'the place of this key, full or empty'],
      '.',
      ['or_insert(0)', 'if it is empty, 0 goes in'],
      ' ',
      ['+= 1', 'and then one more'],
      ';',
    ],
    lists: [
      'let mut m: ',
      ['HashMap<char, Vec<&str>>', 'a whole list for every key'],
      ' = HashMap::new();\nm.entry(k).',
      ['or_default()', 'an empty list, if there is none'],
      '.',
      ['push(word)', 'adds to the list in the map'],
      ';\nfor ',
      ['(key, list)', 'a pair for each key'],
      ' in &m { … }',
    ],
    btree: [
      'use std::collections::BTreeMap;\nlet mut m = BTreeMap::new();\nfor (k, v) in &m { … } ',
      ['// sorted', 'always from the smallest key to the largest'],
      '\n',
      ['m.range(5..10)', 'only the keys from 5 to 9'],
      ';\n',
      ['m.first_key_value()', 'the smallest one: Some((k, v)), or None'],
      ';\n',
      ['m.pop_last()', 'takes out the one with the largest key'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    twice: {
      code: prog`
use std::collections::HashMap;

fn main() {
    let mut m = HashMap::new();
    m.insert("pen", 5);
    let old = m.insert("pen", 7);
    println!("{old:?} {}", m.len());
}
`,
      out: 'Some(5) 1\n',
    },
    fill: {
      code: prog`
use std::collections::HashMap;

fn main() {
    let mut m = HashMap::new();
    m.insert("a", 5);
    m.entry("a").or_insert(0);
    *m.entry("b").or_insert(0) += 1;
    println!("{} {}", m["a"], m["b"]);
}
`,
      out: '5 1\n',
    },
    default: {
      code: prog`
use std::collections::HashMap;

fn main() {
    let mut m = HashMap::new();
    let list: &mut Vec<&str> =
        m.entry('t').or_default();
    list.push("tea");
    let list = m.entry('t').or_default();
    list.push("tulsi");
    let n = m.len();
    println!("{n} {:?}", m[&'t']);
}
`,
      out: '1 ["tea", "tulsi"]\n',
    },
    keys: {
      code: prog`
use std::collections::BTreeMap;

fn main() {
    let mut m = BTreeMap::new();
    for k in [30, 10, 20] {
        m.insert(k, "x");
    }
    for k in m.keys() {
        print!("{k} ");
    }
    println!();
}
`,
      out: '10 20 30 \n',
    },
  },
  breaks: {
    missing: {
      code: prog`
use std::collections::HashMap;

fn main() {
    let mut stock = HashMap::new();
    stock.insert("tea", 4);
    println!("{}", stock["mango"]);
}
`,
      line: 6,
      kind: 'runtime',
      shows: '\nthread \'main\' panicked at main.rs:6:25:\nno entry found for key\n',
      match: 'panicked',
      why: 'There is no mango in the map, and the brackets panic then. get lets you say what to use instead.',
      fix: prog`
use std::collections::HashMap;

fn main() {
    let mut stock = HashMap::new();
    stock.insert("tea", 4);
    println!("{}", stock.get("mango").unwrap_or(&0));
}
`,
      out: '0\n',
    },
    star: {
      code: prog`
use std::collections::HashMap;

fn main() {
    let mut visits = HashMap::new();
    let n = visits.entry("asha").or_insert(0);
    n += 1;
    println!("{}", visits["asha"]);
}
`,
      line: 6,
      kind: 'compile',
      shows: 'error[E0368]: binary assignment operation `+=` cannot be applied to type `&mut {integer}`\n --> main.rs:6:5\n  |\n6 |     n += 1;\n  |     -^^^^^\n  |     |\n  |     cannot use `+=` on type `&mut {integer}`\n  |\nhelp: `+=` can be used on `{integer}` if you dereference the left-hand side\n  |\n6 |     *n += 1;\n  |     +',
      match: 'cannot be applied to type `&mut {integer}`',
      why: 'n leads to the number in the map. To change the number, go there with *.',
      fix: prog`
use std::collections::HashMap;

fn main() {
    let mut visits = HashMap::new();
    let n = visits.entry("asha").or_insert(0);
    *n += 1;
    println!("{}", visits["asha"]);
}
`,
      out: '1\n',
    },
    reach: {
      code: prog`
use std::collections::HashMap;

fn main() {
    let mut m = HashMap::from([('t', vec!["tulsi"])]);
    m.get(&'t').unwrap().push("tea");
    println!("{:?}", m[&'t']);
}
`,
      line: 5,
      kind: 'compile',
      shows: 'error[E0596]: cannot borrow data in a `&` reference as mutable\n --> main.rs:5:5\n  |\n5 |     m.get(&\'t\').unwrap().push("tea");\n  |     ^^^^^^^^^^^^^^^^^^^^ cannot borrow as mutable',
      match: 'cannot borrow data in a `&` reference as mutable',
      why: 'get lends the list for reading. To add to it you need get_mut, or an entry.',
      fix: prog`
use std::collections::HashMap;

fn main() {
    let mut m = HashMap::from([('t', vec!["tulsi"])]);
    m.get_mut(&'t').unwrap().push("tea");
    println!("{:?}", m[&'t']);
}
`,
      out: '["tulsi", "tea"]\n',
    },
    sold: {
      code: prog`
use std::collections::BTreeMap;

fn main() {
    let mut stock = BTreeMap::from([("tea", 2), ("om", 0), ("rice", 4)]);
    for (name, n) in &stock {
        if *n == 0 {
            stock.remove(name);
        }
    }
    println!("{stock:?}");
}
`,
      line: [7, 5],
      kind: 'compile',
      shows: 'error[E0502]: cannot borrow `stock` as mutable because it is also borrowed as immutable\n --> main.rs:7:13\n  |\n5 |     for (name, n) in &stock {\n  |                      ------\n  |                      |\n  |                      immutable borrow occurs here\n  |                      immutable borrow later used here\n6 |         if *n == 0 {\n7 |             stock.remove(name);\n  |             ^^^^^^^^^^^^^^^^^^ mutable borrow occurs here',
      match: 'cannot borrow `stock` as mutable',
      why: 'The loop is reading the map, so nobody may change it. retain does both in one go.',
      fix: prog`
use std::collections::BTreeMap;

fn main() {
    let mut stock = BTreeMap::from([("tea", 2), ("om", 0), ("rice", 4)]);
    stock.retain(|_, n| *n > 0);
    println!("{stock:?}");
}
`,
      out: '{"rice": 4, "tea": 2}\n',
    },
  },
  arrange: {
    count: {
      before: 'use std::collections::HashMap;\n',
      lines: ['fn count(text: &str) -> HashMap<&str, i32> {', '    let mut seen = HashMap::new();', '    for w in text.split_whitespace() {', '        {{*|&}}seen.entry(w).or_insert({{0|1}}) += 1;', '    }', '    seen', '}'],
      after: '\nfn main() {\n    println!("{}", count("om tea om")["om"]);\n}',
      out: '2\n',
    },
    next: {
      before: 'use std::collections::BTreeMap;\n',
      lines: ['fn next(buses: &BTreeMap<i32, &str>, now: i32) -> String {', '    if let Some((at, name)) = buses.range({{now..|..now}}).next() {', '        return format!("{name} at {at}");', '    }', '    String::from("no more")', '}'],
      after: '\nfn main() {\n    let buses = BTreeMap::from([(14, "9A"), (11, "5B"), (8, "2C")]);\n    println!("{}", next(&buses, 10));\n}',
      out: '5B at 11\n',
    },
  },
  makes: {
    book: {
      starter: prog`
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
            // your code here
            _ => println!("{}?", w[0]),
        }
    }
}
`,
      idiom: '`book.get(k).copied().unwrap_or("none")` hands you the &str itself, not a & to it.',
    },
    top: {
      starter: prog`
use std::collections::HashMap;

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut counts: HashMap<&str, i32> = HashMap::new();
    for w in text.split_whitespace() {
        // your code here
        counts.insert(w, 0);
    }
    println!("{}", counts.len());
}
`,
      idiom: '`counts.iter().max_by_key(|(w, n)| (**n, Reverse(**w)))` finds it without a loop of your own.',
    },
    anagrams: {
      starter: prog`
use std::collections::BTreeMap;

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut groups: BTreeMap<Vec<char>, Vec<&str>> = BTreeMap::new();
    for w in text.split_whitespace() {
        // your code here
        groups.insert(Vec::new(), vec![w]);
    }
    for list in groups.values() {
        println!("{}", list.join(" "));
    }
}
`,
      idiom: 'For long words, 26 counts make a quicker key than sorted letters.',
    },
    buses: {
      starter: prog`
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
        // your code here
        out.push(format!("{q}/{}", times.len()));
    }
    println!("{}", out.join(" "));
}
`,
      idiom: '`map_or("none".to_string(), |t| t.to_string())` puts both cases into one call.',
    },
  },
}
export default pack
