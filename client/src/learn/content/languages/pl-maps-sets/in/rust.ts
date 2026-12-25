import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* HashMap, BTreeMap and HashSet in Rust. Outputs and messages are recorded from real runs. */

/** A whole program around the lines of main, with what it uses from std. */
export const main = (body: string, ...use: string[]) => `${use.map((u) => `use std::${u};\n`).join('')}${use.length ? '\n' : ''}fn main() {\n${body}}\n`
/** The same program up to where the lines to arrange go. */
const open = (body = '', ...use: string[]) => main(body, ...use).slice(0, -'\n}\n'.length)
export const MAP = 'collections::HashMap'
export const SET = 'collections::HashSet'
export const TREE = 'collections::BTreeMap'
export const READ = '    let mut text = String::new();\n    std::io::Read::read_to_string(&mut std::io::stdin(), &mut text).unwrap();\n'

const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-map-put': prog`
let mut m = HashMap::new(); // @start
for key in keys {
    // hash(key) → bucket      @hash
    m.insert(key, value);   // @put
}
println!("{}", m.len());    // @after
`,
    'pl-set-add': prog`
let mut seen = HashSet::new(); // @start
for x in xs {
    seen.insert(x);            // @add
}
println!("{}", seen.len());    // @after
`,
    'pl-map-count': prog`
let mut count = HashMap::new(); // @start
for c in word.chars() {
    *count.entry(c)
        .or_insert(0) += 1; // @count
}
// count is ready              @after
`,
    'pl-map-tree': prog`
let mut m = BTreeMap::new(); // @start
m.insert(name, mark);        // @put
for name in m.keys() {
    println!("{name}");      // @walk
}
// a to z, without a sort       @after
`,
    'pl-map-get': prog`
// hash(key) → bucket   @start,hash
// then == inside it    @equal,found
if m.contains_key(key) {
    println!("yes");
} else {
    println!("no");  // @missing
}
`,
  },
  syntax: {
    maps: [
      'let ',
      ['mut marks', 'mut: this map will change'],
      ' = ',
      ['HashMap::new()', 'an empty map; its types come from the first insert'],
      ';\n',
      ['marks.insert("asha", 91)', 'put, or replace what was there'],
      ';\nif let ',
      ['Some(m)', 'the key was there: here is its value'],
      ' = ',
      ['marks.get("asha")', 'get: Some value, or None'],
      ' {\n    println!("{m}");\n}\n',
      ['marks.remove("asha")', 'take the key out'],
      ';',
    ],
    sets: [
      'let mut seen = ',
      ['HashSet::from([3, 1, 3])', 'made from a list; it holds 3 and 1'],
      ';\n',
      ['seen.insert(2)', 'put it in; true if it was new'],
      ';\nif ',
      ['seen.contains(&2)', 'one step, however big the set'],
      ' {\n    println!("{}", ',
      ['seen.len()', 'how many different ones'],
      ');\n}',
    ],
    count: [
      'for c in "banana".chars() {\n    ',
      ['*', 'the number itself, not the way to it'],
      ['count.entry(c)', 'the place of this letter'],
      ['.or_insert(0)', 'nothing there yet: put 0'],
      ' += 1;\n}\nfor ',
      ['(c, n)', 'the key and its value'],
      ' in ',
      ['&count', 'all pairs, in no order'],
      ' {\n    println!("{c} {n}");\n}',
    ],
    ordered: [
      'let mut marks = ',
      ['BTreeMap::new()', 'a map that keeps its keys sorted'],
      ';\nmarks.insert("ravi", 2);\nmarks.insert("asha", 5);\nfor (name, mark) in ',
      ['&marks', 'by key: asha comes first'],
      ' {\n    println!("{name} {mark}");\n}\nprintln!("{:?}", ',
      ['marks.first_key_value()', 'the smallest key with its value'],
      ');',
    ],
    keys: [
      'let mut board = HashMap::new();\nboard.insert(',
      ['(0, 1)', 'the key is a tuple: a pair'],
      ", 'X');\nif !board.contains_key(&",
      ['(1, 0)', 'another pair, so another key'],
      ') {\n    println!("empty");\n}',
    ],
  },
  bridge: {
    maps: {
      code: 'let mut marks = HashMap::new();\nmarks.insert("asha", 91);\nprintln!("{}", marks["asha"]);',
      rows: {
        empty: { code: 'HashMap::new()', look: 'HashMap::new' },
        put: { code: 'm.insert(k, v)', look: 'insert(,)' },
        get: { code: 'm.get(&k)', look: 'get', means: 'option', note: '`Some(&91)`: open it first.' },
        missing: { code: 'm.get("john")', look: 'get', means: 'option', note: 'None. With `m["john"]` the program stops.' },
        has: { code: 'm.contains_key(&k)', look: 'contains_key' },
        remove: { code: 'm.remove(&k)', look: 'remove' },
      },
    },
    sets: {
      code: 'let mut s = HashSet::from([1, 2, 3]);\ns.insert(4);\nprintln!("{}", s.contains(&4));',
      rows: {
        make: { code: 'HashSet::from([1, 2, 3])', look: 'HashSet::from' },
        add: { code: 's.insert(x)', look: 'insert' },
        has: { code: 's.contains(&x)', look: 'contains' },
        size: { code: 's.len()', look: 'len()' },
        both: { code: 'a.intersection(&b)', look: 'intersection()', means: 'iterator', note: 'Hands them out one by one.' },
      },
    },
    count: {
      code: 'for c in word.chars() {\n    *count.entry(c).or_insert(0) += 1;\n}',
      rows: {
        more: { code: '*count.entry(c).or_insert(0) += 1', look: 'entry' },
        each: { code: 'for (c, n) in &count', look: 'in &' },
        order: { code: 'for (c, n) in &count', look: 'in &', means: 'random', note: 'Different from run to run. With `BTreeMap`, sorted.' },
        group: { code: 'groups.entry(k).or_default().push(x)', look: 'or_default' },
      },
    },
    ordered: {
      code: 'let mut marks = BTreeMap::new();\nfor (name, mark) in &marks {\n    println!("{name} {mark}");\n}',
      rows: {
        sorted: { code: 'BTreeMap::new()', look: 'BTreeMap' },
        walk: { code: 'for (k, v) in &m', look: 'in &', means: 'sorted' },
        smallest: { code: 'm.first_key_value()', look: 'first_key_value' },
        plain: { code: 'HashMap::new()', look: 'HashMap::new', means: 'random', note: 'Different from run to run.' },
      },
    },
    keys: {
      code: 'let mut seen = HashSet::new();\nseen.insert((1, 2));\nprintln!("{}", seen.contains(&(1, 2)));',
      rows: {
        pair: { code: '(1, 2)', look: '(1, 2)' },
        list: { code: 'seen.insert(vec![1, 2])', look: 'vec!', means: 'content', note: 'Works: while it is a key, nobody can change it.' },
        equal: { code: 'vec![1, 2] == vec![1, 2]', look: '==', means: 'content', note: 'true: it compares what is inside.' },
      },
    },
  },
  labs: {
    marks: {
      code: main(prog`
    let mut marks = HashMap::new();
    marks.insert("asha", 91);
    marks.insert("ravi", 78);
    marks.insert("ravi", 80);
    println!("keys {}", marks.len());
    println!("ravi {}", marks["ravi"]);
    marks.remove("asha");
    println!("asha {}", if marks.contains_key("asha") { "yes" } else { "no" });
`, MAP),
      out: 'keys 2\nravi 80\nasha no\n',
    },
    different: {
      code: main(prog`
    let xs = [3, 1, 3, 2, 1];
    let mut seen = HashSet::new();
    for x in xs {
        seen.insert(x);
    }
    println!("different {}", seen.len());
    println!("2 {}", if seen.contains(&2) { "yes" } else { "no" });
    println!("9 {}", if seen.contains(&9) { "yes" } else { "no" });
`, SET),
      out: 'different 3\n2 yes\n9 no\n',
    },
    groups: {
      code: main(prog`
    let a = HashSet::from([1, 2, 3]);
    let b = HashSet::from([2, 3, 4]);
    println!("both {}", a.intersection(&b).count());
    println!("any {}", a.union(&b).count());
`, SET),
      out: 'both 2\nany 4\n',
    },
    letters: {
      code: main(prog`
    let mut count = HashMap::new();
    for c in "mississippi".chars() {
        *count.entry(c).or_insert(0) += 1;
    }
    for c in "misp".chars() {
        println!("{c} {}", count[&c]);
    }
`, MAP),
      out: 'm 1\ni 4\ns 4\np 2\n',
    },
    group: {
      code: main(prog`
    let mut groups: HashMap<char, Vec<&str>> = HashMap::new();
    for w in ["ant", "bee", "ape", "bat", "cow"] {
        let first = w.chars().next().unwrap();
        groups.entry(first).or_default().push(w);
    }
    println!("{}", groups[&'a'].join(" "));
`, MAP),
      out: 'ant ape\n',
    },
    names: {
      code: main(prog`
    let marks = BTreeMap::from([("ravi", 2), ("asha", 5), ("meena", 1)]);
    for (name, mark) in &marks {
        println!("{name} {mark}");
    }
`, TREE),
      out: 'asha 5\nmeena 1\nravi 2\n',
    },
    board: {
      code: main(prog`
    let mut board = HashMap::new();
    board.insert((0, 1), "X");
    println!("0 1 {}", board.get(&(0, 1)).unwrap_or(&"empty"));
    println!("1 0 {}", board.get(&(1, 0)).unwrap_or(&"empty"));
`, MAP),
      out: '0 1 X\n1 0 empty\n',
    },
    'own-table': { none: true, instead: '`HashMap` is a hash table already.' },
  },
  breaks: {
    missing: {
      code: main(prog`
    let marks = HashMap::from([("asha", 91)]);
    println!("john {}", marks["john"]);
`, MAP),
      line: 5,
      kind: 'runtime',
      shows: 'thread \'main\' panicked at main.rs:5:30:\nno entry found for key\n',
      match: 'panicked at',
      why: 'Square brackets insist that the key is there, or the program stops. `get` gives you an Option instead.',
      fix: main(prog`
    let marks = HashMap::from([("asha", 91)]);
    match marks.get("john") {
        Some(mark) => println!("john {mark}"),
        None => println!("john is not here"),
    }
`, MAP),
      out: 'john is not here\n',
    },
    'first-set': {
      code: main(prog`
    let seen = HashSet::new();
    seen.insert(3);
    seen.insert(3);
    println!("{}", seen.len());
`, SET),
      line: 4,
      kind: 'compile',
      shows: 'error[E0596]: cannot borrow `seen` as mutable, as it is not declared as mutable\n --> main.rs:4:9\n  |\n4 |     let seen = HashSet::new();\n  |         ^^^^ not mutable\n5 |     seen.insert(3);\n  |     ---- cannot borrow as mutable\n  |\nhelp: consider changing this to be mutable\n  |\n4 |     let mut seen = HashSet::new();\n  |         +++\n',
      match: 'cannot borrow `seen` as mutable',
      why: 'Nothing changes in Rust unless you say so. Putting a value in changes the set, so it needs `mut`.',
      fix: main(prog`
    let mut seen = HashSet::new();
    seen.insert(3);
    seen.insert(3);
    println!("{}", seen.len());
`, SET),
      out: '1\n',
    },
    'first-time': {
      code: main(prog`
    let mut count: HashMap<char, i32> = HashMap::new();
    for c in "banana".chars() {
        count[&c] += 1;
    }
    println!("a {}", count[&'a']);
`, MAP),
      line: 6,
      kind: 'compile',
      shows: 'error[E0594]: cannot assign to data in an index of `HashMap<char, i32>`\n --> main.rs:6:9\n  |\n6 |         count[&c] += 1;\n  |         ^^^^^^^^^^^^^^ cannot assign\n  |\n  = help: to modify a `HashMap<char, i32>`, use `.get_mut()`, `.insert()` or the entry API\n',
      match: 'cannot assign to data in an index of `HashMap<char, i32>`',
      why: 'Brackets only read. What should happen when the key is missing? `entry` makes you answer that.',
      fix: main(prog`
    let mut count: HashMap<char, i32> = HashMap::new();
    for c in "banana".chars() {
        *count.entry(c).or_insert(0) += 1;
    }
    println!("a {}", count[&'a']);
`, MAP),
      out: 'a 3\n',
    },
    'ten-nine': {
      code: main(prog`
    let floors = BTreeMap::from([("9", "roof"), ("10", "sky")]);
    for f in floors.keys() {
        println!("{f}");
    }
`, TREE),
      line: 4,
      kind: 'wrong',
      shows: '10\n9\n',
      why: 'The keys are texts, and texts are compared letter by letter. “1” comes before “9”.',
      fix: main(prog`
    let floors = BTreeMap::from([(9, "roof"), (10, "sky")]);
    for f in floors.keys() {
        println!("{f}");
    }
`, TREE),
      out: '9\n10\n',
    },
    'same-place': {
      code: prog`
use std::collections::HashSet;

struct Point {
    x: i32,
    y: i32,
}

fn main() {
    let mut seen = HashSet::new();
    seen.insert(Point { x: 1, y: 2 });
    seen.insert(Point { x: 1, y: 2 });
    println!("{}", seen.len());
}
`,
      line: [3, 10],
      kind: 'compile',
      shows: 'error[E0277]: the trait bound `Point: Hash` is not satisfied\n  --> main.rs:10:10\n   |\n10 |     seen.insert(Point { x: 1, y: 2 });\n   |          ^^^^^^ the trait `Hash` is not implemented for `Point`\n   |\nhelp: consider annotating `Point` with `#[derive(Hash)]`\n',
      match: 'Point: Hash',
      why: 'Rust doesn’t know when two of your points are equal, or how to hash one. A tuple can do both already.',
      fix: main(prog`
    let mut seen = HashSet::new();
    seen.insert((1, 2));
    seen.insert((1, 2));
    println!("{}", seen.len());
`, SET),
      out: '1\n',
    },
  },
  arrange: {
    stock: {
      before: open('', MAP),
      lines: ['    let mut stock = HashMap::new();', '    stock.insert("apple", 5);', '    stock.insert("apple", {{stock["apple"] + 3|3}});', '    println!("{}", stock["apple"]);'],
      after: '}',
      out: '8\n',
    },
    'first-repeat': {
      before: open('    let xs = [3, 1, 2, 1, 3];\n    let mut seen = HashSet::new();\n', SET),
      lines: ['    for x in xs {', '        if {{seen.contains(&x)|!seen.contains(&x)}} {', '            println!("{x}");', '            break;', '        }', '        seen.insert(x);'],
      after: '    }\n}',
      out: '1\n',
    },
    most: {
      before: open("    let count = HashMap::from([('b', 1), ('a', 3), ('n', 2)]);\n", MAP),
      lines: ["    let mut best = 'b';", '    for c in [\'b\', \'a\', \'n\'] {', '        if count[&c] {{>|<}} count[&best] {', '            best = c;'],
      after: '        }\n    }\n    println!("{best}");\n}',
      out: 'a\n',
    },
    'in-order': {
      before: open('', TREE),
      lines: ['    let mut stock = BTreeMap::new();', '    stock.insert("pear", 3);', '    stock.insert("fig", 5);', '    stock.insert("apple", 7);', '    for name in stock.{{keys|values}}() {', '        println!("{name}");'],
      after: '    }\n}',
      free: [[1, 2, 3]],
      out: 'apple\nfig\npear\n',
    },
    places: {
      before: open('    let xs = [1, 2, 1];\n    let ys = [2, 1, 2];\n', SET),
      lines: ['    let mut seen = HashSet::new();', '    for i in 0..3 {', '        let place = {{(xs[i], ys[i])|xs[i] + ys[i]}};', '        seen.insert(place);', '    }', '    println!("{}", seen.len());'],
      after: '}',
      out: '2\n',
    },
  },
  makes: {
    'phone-book': { idiom: '`if let Some(number) = book.get(name)` is usual when there is more to do with it.', starter: main(`${READ}    let mut words = text.split_whitespace();\n    let n: usize = words.next().unwrap().parse().unwrap();\n\n    // your code here: words.next().unwrap() is the next name or number\n    println!("{n}");\n`) },
    'no-repeats': { idiom: '`insert` says whether it was new, so nobody asks `contains` first.', starter: main(`${READ}    for x in text.split_whitespace() {\n        // your code here\n        println!("{x}");\n    }\n`) },
    anagram: { idiom: '`*count.entry(c).or_insert(0) += 1` is the usual line for counting.', starter: main(`${READ}    let words: Vec<&str> = text.split_whitespace().collect();\n    let (a, b) = (words[0], words[1]);\n\n    // your code here\n    println!("{a} {b}");\n`) },
    'word-count': { idiom: '`BTreeMap` keeps its keys sorted. `HashMap` is faster, without an order to rely on.', starter: main(`${READ}    for w in text.split_whitespace() {\n        // your code here\n        println!("{w}");\n    }\n`) },
    walk: { idiom: 'A tuple of numbers can be a key at once: it has `Eq` and `Hash`.', starter: main(`${READ}    let moves = text.trim();\n\n    // your code here\n    println!("{moves}");\n`) },
  },
  questions: {
    'ms-ord-cost': { prompt: 'A search tree holds about 1,000,000 keys, and it isn’t lopsided: left and right are about equally large everywhere. About how many comparisons does it take to find one?' },
    'ms-map-none': { code: 'm.get("john")', options: ['It gives None', 'It stops with a panic', 'It gives 0'], answer: 0, miss: ['', 'That is what `m["john"]` does.', 'Rust never makes up a value for you.'], explain: 'You get an Option: `Some(value)` or `None`.' },
    'ms-set-ask': { options: ['s.has(&7)', 's.contains(&7)', 's[7]'], answer: 1, miss: ['A HashSet has no has.', '', 'A set has no positions, so there is nothing to look up with [ ].'], explain: '`contains` only borrows the number, hence the `&`.' },
    'ms-cnt-walk': { prompt: 'A `HashMap` counts the words of “the cat and the dog”. Then a loop walks over it. In which order do the words come?', explain: 'The hash holds a secret random number, so the order differs from run to run.' },
    'ms-cnt-more': { options: ['count.insert(w, 1)', 'count[w] += 1', '*count.entry(w).or_insert(0) += 1'], answer: 2, miss: ['That starts again at 1 every time.', 'With [ ] you may only read from a HashMap. It does not compile.', ''], explain: '`or_insert(0)` puts in a 0 when the key is not there, and gives you its place.' },
    'ms-ord-way': { options: ['A BTreeMap', 'A HashMap', 'm.sort()'], answer: 0, miss: ['', 'Its order differs from run to run.', 'A map has no sort. One of the two kinds does not need it.'], explain: 'A BTreeMap keeps its keys sorted all the time.' },
    'ms-key-twice': { code: 'let mut s = HashSet::new();\ns.insert((1, 2));\ns.insert((1, 2));\nprintln!("{}", s.len());', explain: 'Tuples are compared by what is in them. The two are equal, so one stays.' },
  },
}
export default pack
