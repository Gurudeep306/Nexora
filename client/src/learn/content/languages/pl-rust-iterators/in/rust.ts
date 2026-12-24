import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Iterators. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rust-it-next': prog`
let v = vec![{=a}];
let mut it = v.iter();     // @make
while let Some(n)
    = it.next() {          // @some
  // use n
}                          // @none
// for n in &v { … }       @after
`,
    'pl-rust-it-lazy': prog`
let v = vec![{=a}];
let big: Vec<i32> = v
  .iter()                  // @chain
  .map(|n| n * n)          // @map
  .filter(|n| *n > 10)     // @filter
  .take(2)                 // @take
  .collect();
// one at a time           @after
`,
    'pl-rust-it-ways': prog`
let mut v = vec![{=a}];    // @make
let mut sum = 0;
for n in &v {
  sum += n;                // @look
}
for n in &mut v {
  *n *= 2;                 // @change
}
for n in v { … }           // @take
// v is gone               @after
`,
    'pl-rust-it-fold': prog`
let digits = [{=a}];
let n = digits.iter()
  .fold(0,                 // @start
    |acc, d| acc * 10 + d  // @carry
  );
println!("{n}");           // @after
`,
  },
  syntax: {
    loop: [
      'let mut it = v.',
      ['iter()', 'an iterator: a place in the list'],
      ';\n',
      ['it.next()', 'Some(the next one), or None'],
      ';\nfor n in ',
      ['1..4', 'a range is an iterator too: 1, 2, 3'],
      ' { … }\nfor c in ',
      ['s.chars()', 'and so are the letters of a text'],
      ' { … }',
    ],
    links: [
      'v.iter()\n    .',
      ['map(|n| n * 2)', 'makes something new of each'],
      '\n    .',
      ['filter(|n| *n > 5)', 'lets only those with a yes pass'],
      '\n    .',
      ['take(3)', 'stops after three'],
      '\n    .',
      ['collect::<Vec<i32>>()', 'the end: now it runs, and makes a list'],
    ],
    three: [
      'for n in ',
      ['&v', 'n is a &: read it'],
      ' { … }\nfor n in ',
      ['&mut v', 'n is a &mut: change it with *n'],
      ' { … }\nfor n in ',
      ['v', 'n is the value itself, and v is used up'],
      ' { … }',
    ],
    ends: [
      'it.',
      ['sum::<i32>()', 'all of them together'],
      '\nit.',
      ['max()', 'Some(largest), or None for an empty row'],
      '\nit.',
      ['any(|n| *n > 5)', 'is there one? It stops at the first'],
      '\nit.',
      ['fold(0, |acc, n| acc + n)', 'carry a value along yourself'],
      '\na.iter().',
      ['zip(&b)', 'pairs from two lists'],
      '.',
      ['enumerate()', 'with a number before each, from 0'],
    ],
  },
  bridge: {},
  labs: {
    rest: {
      code: prog`
fn main() {
    let v = [1, 2, 3];
    let mut it = v.iter();
    it.next();
    let second = it.next();
    let left = it.count();
    println!("{second:?} {left}");
}
`,
      out: 'Some(2) 1\n',
    },
    when: {
      code: prog`
fn main() {
    let v = [1, 2];
    let twice = v.iter().map(|n| {
        println!("see {n}");
        n * 2
    });
    println!("made");
    println!("{}", twice.sum::<i32>());
}
`,
      out: 'made\nsee 1\nsee 2\n6\n',
    },
    marks: {
      code: prog`
fn main() {
    let mut words = vec![
        "hi".to_string(),
        "om".to_string(),
    ];
    for w in &mut words {
        w.push('!');
    }
    println!("{words:?}");
}
`,
      out: '["hi!", "om!"]\n',
    },
    zip: {
      code: prog`
fn main() {
    let names = ["asha", "om", "tara"];
    let marks = [82, 91];
    let both = names.iter().zip(&marks);
    for (name, mark) in both {
        println!("{name} {mark}");
    }
}
`,
      out: 'asha 82\nom 91\n',
    },
  },
  breaks: {
    fixed: {
      code: prog`
fn main() {
    let v = vec![4, 7];
    let it = v.iter();
    println!("{:?}", it.next());
}
`,
      line: [3, 4],
      kind: 'compile',
      shows: 'error[E0596]: cannot borrow `it` as mutable, as it is not declared as mutable\n --> main.rs:4:22\n  |\n4 |     println!("{:?}", it.next());\n  |                      ^^ cannot borrow as mutable\n  |\nhelp: consider changing this to be mutable\n  |\n3 |     let mut it = v.iter();\n  |         +++',
      match: 'cannot borrow `it` as mutable',
      why: 'next moves the iterator on, so the iterator itself has to be mut. v does not.',
      fix: prog`
fn main() {
    let v = vec![4, 7];
    let mut it = v.iter();
    println!("{:?}", it.next());
}
`,
      out: 'Some(4)\n',
    },
    collect: {
      code: prog`
fn main() {
    let v = [1, 2, 3];
    let twice: Vec<i32> = v.iter().map(|n| n * 2);
    println!("{twice:?}");
}
`,
      line: 3,
      kind: 'compile',
      shows: 'error[E0308]: mismatched types\n --> main.rs:3:27\n  |\n3 |     let twice: Vec<i32> = v.iter().map(|n| n * 2);\n  |                --------   ^^^^^^^^^^^^^^^^^^^^^^^ expected `Vec<i32>`, found `Map<Iter<\'_, {integer}>, {closure@...}>`\n  |                |\n  |                expected due to this\n  |\n  = note: expected struct `Vec<i32>`\n             found struct `Map<std::slice::Iter<\'_, {integer}>, {closure@main.rs:3:40: 3:43}>`\nhelp: consider using `.collect()` to convert the `Iterator` into a `Vec<i32>`\n  |\n3 |     let twice: Vec<i32> = v.iter().map(|n| n * 2).collect();\n  |                                                  ++++++++++',
      match: 'mismatched types',
      why: 'map gives a chain that waits, not a list. collect at its end makes the list.',
      fix: prog`
fn main() {
    let v = [1, 2, 3];
    let twice: Vec<i32> = v.iter().map(|n| n * 2).collect();
    println!("{twice:?}");
}
`,
      out: '[2, 4, 6]\n',
    },
    after: {
      code: prog`
fn main() {
    let words = vec!["tea".to_string(), "milk".to_string()];
    for w in words {
        println!("{w}");
    }
    println!("{}", words.len());
}
`,
      line: [3, 6],
      kind: 'compile',
      shows: 'error[E0382]: borrow of moved value: `words`\n --> main.rs:6:20\n  |\n2 |     let words = vec!["tea".to_string(), "milk".to_string()];\n  |         ----- move occurs because `words` has type `Vec<String>`, which does not implement the `Copy` trait\n3 |     for w in words {\n  |              ----- `words` moved due to this implicit call to `.into_iter()`\n...\n6 |     println!("{}", words.len());\n  |                    ^^^^^ value borrowed here after move\n  |\nhelp: consider iterating over a slice of the `Vec<String>`\'s content to avoid moving into the `for` loop\n  |\n3 |     for w in &words {\n  |              +',
      match: 'borrow of moved value',
      why: 'The loop took the list itself. With a & it only looks, and the list is still there after it.',
      fix: prog`
fn main() {
    let words = vec!["tea".to_string(), "milk".to_string()];
    for w in &words {
        println!("{w}");
    }
    println!("{}", words.len());
}
`,
      out: 'tea\nmilk\n2\n',
    },
    which: {
      code: prog`
fn main() {
    let v = vec![3, 4, 5];
    let total = v.iter().sum();
    println!("{total}");
}
`,
      line: 3,
      kind: 'compile',
      shows: 'error[E0283]: type annotations needed\n --> main.rs:3:9\n  |\n3 |     let total = v.iter().sum();\n  |         ^^^^^            --- type must be known at this point\n  |\n  = note: the type must implement `Sum<&i32>`\n  = help: the following types implement trait `Sum<A>`:\n            `Duration` implements `Sum<&\'a Duration>`\n            `Duration` implements `Sum`\n            `Option<T>` implements `Sum<Option<U>>`\n            `Result<T, E>` implements `Sum<Result<U, E>>`\n            `Saturating<u128>` implements `Sum<&\'a Saturating<u128>>`\n            `Saturating<u128>` implements `Sum`\n            `Saturating<u16>` implements `Sum<&\'a Saturating<u16>>`\n            `Saturating<u16>` implements `Sum`\n          and 88 others\nhelp: consider giving `total` an explicit type\n  |\n3 |     let total: /* Type */ = v.iter().sum();\n  |              ++++++++++++',
      match: 'type annotations needed',
      why: 'sum can make several types from the same numbers, so you say which one you want.',
      fix: prog`
fn main() {
    let v = vec![3, 4, 5];
    let total: i32 = v.iter().sum();
    println!("{total}");
}
`,
      out: '12\n',
    },
  },
  arrange: {
    chain: {
      before: 'fn main() {\n    let v = [1, 2, 3, 4];',
      lines: ['    let n: i32 = v.iter()', '        .map(|x| x * x)', '        .filter(|x| *x > 5)', '        .{{take|skip}}(1)', '        .{{sum|map}}();'],
      after: '    println!("{n}");\n}',
      out: '9\n',
    },
    join: {
      before: 'fn main() {\n    let words = [" om ", "tea ", "rice"];',
      lines: ['    let text: String = words', '        .iter()', '        .map(|w| w.trim())', '        .filter(|w| w.len() {{>|<}} 2)', '        .{{collect|sum}}();'],
      after: '    println!("{text}");\n}',
      out: 'tearice\n',
    },
  },
  makes: {
    pairs: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut it = text.split_whitespace();
    let mut out: Vec<&str> = Vec::new();
    // your code here
    out.push(it.next().unwrap());
    out.push("?");
    println!("{}", out.join(" "));
}
`,
      idiom: 'On a slice, `for pair in v.chunks_mut(2) { pair.reverse(); }` does it in place.',
    },
    sevens: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (k, n) = text.trim().split_once(' ').unwrap();
    let k: i32 = k.parse().unwrap();
    let n: usize = n.parse().unwrap();
    // your code here
    let found: Vec<String> = vec![format!("{k} {n}?")];
    println!("{}", found.join(" "));
}
`,
      idiom: '`(k..).step_by(k as usize)` counts in steps of k, without the map.',
    },
    bonus: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (bonus, rest) = text.split_once('\n').unwrap();
    let bonus: i32 = bonus.parse().unwrap();
    let mut marks: Vec<i32> = rest
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    // your code here
    marks.push(bonus);
    let words: Vec<String> = marks.iter().map(|m| m.to_string()).collect();
    println!("{}", words.join(" "));
}
`,
      idiom: '`marks.iter_mut().for_each(|m| *m = …)` works too, but a for loop is easier to read.',
    },
    list: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (first, second) = text.split_once('\n').unwrap();
    let names: Vec<&str> = first.split(' ').collect();
    let marks: Vec<i32> = second
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    // your code here
    println!("{} {}", names.len(), marks.len());
}
`,
      idiom: '`(1..).zip(names).zip(marks)` begins to count at 1 by itself.',
    },
  },
}
export default pack
