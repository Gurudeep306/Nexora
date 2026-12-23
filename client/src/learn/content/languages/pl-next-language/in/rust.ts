import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Moving on, from Rust and to it. Outputs are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-next-groups': prog`
let (a, b) = ({=a}, {=b});   // @start
println!("{}", a / b); // @group,done
`,
    'pl-next-shared': prog`
let marks = [{=marks}]; // @start
let mut ranked = marks;  // @copy,other
ranked[0] = 0;           // @change
println!("{}", marks[0]); // @first
`,
    'pl-next-bytes': prog`
let name = "{=name}";   // @start,letters
println!("{}",          // @bytes,done
  name.len());          // @bytes,done
`,
    'pl-next-missing': prog`
let stock = HashMap::from([
  ("tea", 3), ("pen", 5)]); // @start
println!("{}",           // @look,answer,group
  stock["{=key}"]);      // @look,answer,group
`,
  },
  syntax: {
    exact: [
      ['7 / 2', 'two whole numbers: the part after the point is gone'],
      '\n',
      ['f64::from(a) / f64::from(b)', 'both have to be turned into numbers with a point'],
      '\n',
      ['(-1_i32).rem_euclid(24)', 'never below 0: 23'],
    ],
    copy: [
      'let mut ranked = marks.',
      ['clone()', 'makes a new list with the same numbers'],
      ';\nranked.',
      ['sort()', 'sorts it in place'],
      ';\nlet same = ',
      ['&marks', 'a second name that may only read'],
      ';',
    ],
    letters: [
      ['name.len()', 'counts bytes: é is two of them'],
      '\n',
      ['name.chars().count()', 'counts letters'],
      '\n',
      ['a == b', 'true when all letters are equal'],
    ],
    maybe: [
      'if let ',
      ['Some(count)', 'the value, taken out of its box'],
      ' = stock.',
      ['get(name)', 'a box with the value, or None'],
      ' {\n    println!("{count}");\n}\nlet n = ',
      ['stock[name]', 'its value; stops the program if it is missing'],
      ';',
    ],
  },
  bridge: {
    numbers: {
      code: prog`
whole = a / b;
exact = f64::from(a) / f64::from(b);
clock = hour.rem_euclid(24);
`,
      rows: {
        whole: { code: 'a / b', look: '/ whole' },
        exact: {
          code: 'f64::from(a) / f64::from(b)',
          look: 'f64 /',
          means: 'exact',
          note: 'Both sides must be turned. Rust never mixes kinds of numbers.',
        },
        clock: { code: 'hour.rem_euclid(24)', look: 'rem_euclid', means: 'up', note: 'A plain `%` keeps the minus sign.' },
      },
    },
    text: {
      code: prog`
if a == b {
    println!("{}", a.chars().count());
}
`,
      rows: {
        equal: { code: 'a == b', look: '==', means: 'letters' },
        letters: { code: 'a.chars().count()', look: 'chars()', means: 'letters', note: '`a.len()` counts bytes: é is two.' },
      },
    },
    maybe: {
      code: prog`
if stock.contains_key(name) {
    println!("{}", stock[name]);
}
`,
      rows: {
        has: { code: 'stock.contains_key(name)', look: 'contains_key()' },
        get: {
          code: 'stock[name]',
          look: '[]',
          means: 'stops',
          note: 'Stops the program when it is missing. `get` hands back an `Option`.',
        },
      },
    },
  },
  labs: {
    minus: {
      code: prog`
fn main() {
    let hour = -1;
    println!("{}", hour % 24);
}
`,
      out: '-1\n',
      ask: {
        answer: 1,
        miss: ['That is what Python says. Here the rest keeps the minus sign.', '', 'The sign is not dropped.'],
        why: 'The rest has the sign of the first number. Add 24 and take the rest again.',
      },
    },
    order: {
      code: prog`
fn main() {
    let mut marks = [10, 9, 100, 1];
    marks.sort();
    println!("{marks:?}");
}
`,
      out: '[1, 9, 10, 100]\n',
    },
    equal: {
      code: prog`
fn main() {
    let first = "sea";
    let mut second = String::from("se");
    second.push('a');
    println!("{}", if first == second { "same" } else { "different" });
}
`,
      out: 'same\n',
    },
    absent: {
      code: prog`
use std::collections::HashMap;

fn main() {
    let stock = HashMap::from([("tea", 3)]);
    println!("{:?}", stock.get("pen"));
}
`,
      out: 'None\n',
      ask: {
        answer: 1,
        miss: ['A missing key is not made into a 0 here.', '', '`null` is a word of Java and JavaScript.', 'That is a word of JavaScript.'],
        why: 'There is a word for “nothing”, and it is not a number.',
      },
    },
  },
  breaks: {  },
  arrange: {
    median: {
      before: prog`
fn main() {
`,
      lines: [
        '    let marks = vec![72, 9, 100, 45];',
        '    let mut ranked = marks.clone();',
        '    {{ranked|marks}}.sort();',
        '    let middle = f64::from(ranked[1] + ranked[2]) / 2.0;',
        '    println!("{} {middle}", {{marks[0]|ranked[0]}});',
      ],
      after: prog`
}
`,
      out: '72 58.5\n',
    },
    ask: {
      before: prog`
use std::collections::HashMap;

fn main() {
    let stock = HashMap::from([("tea", 3), ("pen", 0)]);
`,
      lines: [
        '    for name in ["tea", "pen", "cup"] {',
        '        if {{stock.contains_key(name)|stock.len() > 1}} {',
        '            println!("{name} {}", stock[name]);',
        '        } else {',
        '            println!("{name} none");',
        '        }',
        '    }',
      ],
      after: prog`
}
`,
      out: 'tea 3\npen 0\ncup none\n',
      free: [[5, 6]],
    },
  },
  makes: {
    share: {
      starter: prog`
use std::io;

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let numbers: Vec<i32> = input.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (a, b) = (numbers[0], numbers[1]);
    println!("each {a} {b}");
}
`,
      idiom: '`rem_euclid` is the rest that is never below 0.',
    },
    marks: {
      starter: prog`
use std::io;

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let marks: Vec<i32> = input.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("first {}", marks[0]);
}
`,
      idiom: '`sort_unstable` is a little faster, and right for plain numbers.',
    },
    words: {
      starter: prog`
use std::io;

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let words: Vec<&str> = input.split_whitespace().collect();
    println!("same {} {}", words[0], words[1]);
}
`,
      idiom: '`chars` walks over letters, `bytes` over bytes; there is no `text[0]`.',
    },
    stock: {
      starter: prog`
use std::collections::HashMap;
use std::io;

fn main() {
    let mut stock: HashMap<String, i32> = HashMap::new();
    for line in io::stdin().lines() {
        let line = line.unwrap();
        let words: Vec<&str> = line.split_whitespace().collect();
        if words[0] == "put" {
            stock.insert(words[1].to_string(), words[2].parse().unwrap());
        }
    }
}
`,
      idiom: '`match stock.get(name)` makes you write both answers.',
    },
  },
  moves: {
    marks: {
      pieces: {
        list: {
          code: prog`
fn main() {
    let marks = [72, 9, 100, 45];
`,
          look: 'rust-list',
          note: 'Nothing to import, and nothing can change unless you say `mut`.',
        },
        copy: {
          code: prog`
    let mut ranked = marks;
`,
          look: 'let b=a',
          means: 'copies',
          note: 'An array of numbers is copied. A `Vec` would move, and `marks` could no longer be used.',
        },
        sort: {
          code: prog`
    ranked.sort();
`,
          look: 'sort()',
          note: 'Allowed only because `ranked` is `mut`.',
        },
        first: {
          code: prog`
    println!("first {}", marks[0]);
`,
          look: 'println!',
          says: 'first 72',
          note: 'Only the copy was sorted.',
        },
        middle: {
          code: prog`
    println!("middle {}", (ranked[1] + ranked[2]) / 2);
`,
          look: 'println!',
          says: 'middle 58',
          note: 'Two whole numbers give a whole number. Turn the sum with `f64::from`.',
        },
        name: {
          code: prog`
    println!("letters {}", "José".len());
}
`,
          look: 'println!',
          says: 'letters 5',
          note: '`len` counts bytes, and é takes two. `chars().count()` counts letters.',
        },
      },
      out: 'first 72\nmiddle 58\nletters 5\n',
    },
  },
}
export default pack
