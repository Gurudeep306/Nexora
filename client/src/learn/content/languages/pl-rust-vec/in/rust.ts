import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Vec and slices. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rust-vec-grow': prog`
let mut v =
  Vec::with_capacity(2);   // @make
for n in [{=a}] {
  v.push(n);               // @push
}
println!("{} {}",          // @after
  v.len(), v.capacity());  // @after
`,
    'pl-rust-vec-slice': prog`
let v = vec![{=a}];        // @make
let s = &v[1..4];          // @slice
println!("{}", s[0]);      // @first
let (left, right) =
  v.split_at(2);           // @split
for c in v.chunks(2) {     // @chunks
  println!("{}", c[0] + c[1]);
}
// v is as it was          @after
`,
    'pl-rust-vec-change': prog`
let mut v = vec![{=a}];    // @start
let mut w = v.clone();     // @again

v.remove({=k});            // @remove

w.swap_remove({=k});       // @swap
// both are one shorter    @after
`,
    'pl-rust-vec-sorted': prog`
let mut v = vec![{=a}];    // @make
v.sort();                  // @sort
v.dedup();                 // @dedup
match v.binary_search(&{=x}) { // @search
  Ok(i) => println!("{i}"), // @found
  Err(i) => v.insert(i, {=x}), // @insert
}
// still sorted            @after
`,
  },
  syntax: {
    make: [
      'let mut v = ',
      ['vec![3, 1]', 'a Vec with these in it'],
      ';\nlet mut w: Vec<i32> = ',
      ['Vec::new()', 'empty, and no memory asked for yet'],
      ';\nv.',
      ['push(4)', 'adds at the end'],
      ';\nlet last = v.',
      ['pop()', 'takes the last: Some(4), or None'],
      ';',
    ],
    ranges: [
      ['&v[1..4]', 'places 1, 2 and 3'],
      '\n',
      ['&v[..2]', 'the first two'],
      '\n',
      ['&v[2..]', 'all from place 2 on'],
      '\n',
      ['v.windows(2)', 'every two neighbours, one step further each time'],
      '\n',
      ['v.chunks(2)', 'cut into pairs, the rest at the end'],
    ],
    edit: [
      ['v.insert(1, 8)', 'puts 8 in at place 1, the rest moves up'],
      ';\n',
      ['v.remove(1)', 'takes it out and hands it back'],
      ';\n',
      ['v.swap_remove(1)', 'the same, and the last one fills the place'],
      ';\n',
      ['v.retain(|&n| n > 0)', 'keeps only those with a yes'],
      ';\n',
      ['v.drain(..2)', 'takes a whole part out'],
      ';\n',
      ['v.extend([4, 5])', 'adds several at the end'],
      ';',
    ],
    order: [
      ['v.sort()', 'small to large, in place'],
      ';\n',
      ['v.sort_by_key(|w| w.len())', 'compares what this makes of each'],
      ';\nv.sort_by(|a, b| ',
      ['b.cmp(a)', 'you compare: b first means large to small'],
      ');\n',
      ['v.binary_search(&7)', 'Ok(place), or Err(place where it belongs)'],
    ],
  },
  bridge: {},
  labs: {
    clear: {
      code: prog`
fn main() {
    let mut v = vec![4, 5, 6];
    v.clear();
    let len = v.len();
    let room = v.capacity();
    println!("{len} {room}");
}
`,
      out: '0 3\n',
    },
    pairs: {
      code: prog`
fn main() {
    let v = vec![3, 1, 4, 1, 5];
    for part in v.chunks(2) {
        print!("{} ", part.len());
    }
    println!();
}
`,
      out: '2 2 1 \n',
    },
    'last-in': {
      code: prog`
fn main() {
    let mut v =
        vec![10, 20, 30, 40, 50];
    let gone = v.swap_remove(1);
    println!("{v:?}");
    println!("{gone}");
}
`,
      out: '[10, 50, 30, 40]\n20\n',
    },
    stable: {
      code: prog`
fn main() {
    let mut words =
        vec!["kiwi", "nut", "fig", "om"];
    words.sort_by_key(|w| w.len());
    println!("{words:?}");
}
`,
      out: '["om", "nut", "fig", "kiwi"]\n',
    },
  },
  breaks: {
    room: {
      code: prog`
fn main() {
    let mut v = Vec::with_capacity(3);
    v[0] = 7;
    println!("{v:?}");
}
`,
      line: [3, 2],
      kind: 'runtime',
      shows: '\nthread \'main\' panicked at main.rs:3:6:\nindex out of bounds: the len is 0 but the index is 0\n',
      match: 'the len is 0 but the index is 0',
      why: 'There is room for three, but no number is in it yet. Only places below len can be used.',
      fix: prog`
fn main() {
    let mut v = vec![0; 3];
    v[0] = 7;
    println!("{v:?}");
}
`,
      out: '[7, 0, 0]\n',
    },
    end: {
      code: prog`
fn main() {
    let v = vec![3, 1, 4, 1];
    let last = &v[2..5];
    println!("{last:?}");
}
`,
      line: 3,
      kind: 'runtime',
      shows: '\nthread \'main\' panicked at main.rs:3:18:\nrange end index 5 out of range for slice of length 4\n',
      match: 'out of range for slice of length 4',
      why: 'v has four numbers, so a part can end at 4 at most. Leave the end away, and it goes as far as there is.',
      fix: prog`
fn main() {
    let v = vec![3, 1, 4, 1];
    let last = &v[2..];
    println!("{last:?}");
}
`,
      out: '[4, 1]\n',
    },
    zeros: {
      code: prog`
fn main() {
    let mut v = vec![3, 0, 5, 7];
    for i in 0..v.len() {
        if v[i] == 0 {
            v.remove(i);
        }
    }
    println!("{v:?}");
}
`,
      line: [3, 4, 5],
      kind: 'runtime',
      shows: '\nthread \'main\' panicked at main.rs:4:13:\nindex out of bounds: the len is 3 but the index is 3\n',
      match: 'the len is 3 but the index is 3',
      why: 'The loop counts to the old length, but the list got shorter. retain does the whole job in one pass.',
      fix: prog`
fn main() {
    let mut v = vec![3, 0, 5, 7];
    v.retain(|&n| n != 0);
    println!("{v:?}");
}
`,
      out: '[3, 5, 7]\n',
    },
    floats: {
      code: prog`
fn main() {
    let mut prices: Vec<f64> = vec![2.5, 9.0, 1.5];
    prices.sort();
    println!("{}", prices[0]);
}
`,
      line: 3,
      kind: 'compile',
      shows: 'error[E0277]: the trait bound `f64: Ord` is not satisfied\n --> main.rs:3:12\n  |\n3 |     prices.sort();\n  |            ^^^^ the trait `Ord` is not implemented for `f64`\n  |\n  = help: the following other types implement trait `Ord`:\n            i128\n            i16\n            i32\n            i64\n            i8\n            isize\n            u128\n            u16\n          and 4 others',
      match: 'the trait bound',
      why: 'Decimals have no complete order, because of NaN. Say how to compare them: total_cmp.',
      fix: prog`
fn main() {
    let mut prices: Vec<f64> = vec![2.5, 9.0, 1.5];
    prices.sort_by(|a, b| a.total_cmp(b));
    println!("{}", prices[0]);
}
`,
      out: '1.5\n',
    },
  },
  arrange: {
    total: {
      lines: ['fn total(s: {{&[i32]|[i32]}}) -> i32 {', '    let mut sum = 0;', '    for n in s {', '        sum += n;', '    }', '    sum', '}'],
      after: '\nfn main() {\n    let v = vec![9, 1, 4, 8];\n    println!("{}", total(&v[1..3]));\n}',
      out: '5\n',
    },
    keep: {
      lines: ['fn put(v: {{&mut Vec<i32>|&Vec<i32>}}, x: i32) {', '    let at = v.partition_point(|&n| n < x);', '    v.insert({{at, x|x, at}});', '}'],
      after: '\nfn main() {\n    let mut v = vec![2, 9];\n    put(&mut v, 5);\n    println!("{v:?}");\n}',
      out: '[2, 5, 9]\n',
    },
  },
  makes: {
    neighbours: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut kept: Vec<i32> = Vec::new();
    for word in text.split_whitespace() {
        let n: i32 = word.parse().unwrap();
        // your code here
        kept.push(n);
    }
    let words: Vec<String> = kept.iter().map(|n| n.to_string()).collect();
    println!("{}", words.join(" "));
}
`,
      idiom: '`v.dedup()` does exactly this to a Vec you already have.',
    },
    window: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (first, rest) = text.split_once('\n').unwrap();
    let k: usize = first.parse().unwrap();
    let v: Vec<i32> = rest
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    // your code here
    println!("{k} of {}", v.len());
}
`,
      idiom: '`v.windows(k).map(|w| w.iter().sum::<i32>()).max()` is the whole search.',
    },
    edits: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut v: Vec<i32> = Vec::new();
    for line in text.lines() {
        let (word, rest) = line.split_once(' ').unwrap();
        let n: Vec<i32> = rest.split(' ').map(|w| w.parse().unwrap()).collect();
        match word {
            "add" => v.push(n[0]),
            // your code here
            _ => {}
        }
    }
    let words: Vec<String> = v.iter().map(|n| n.to_string()).collect();
    println!("{}", words.join(" "));
}
`,
      idiom: 'A real editor would check first: `if i <= v.len()`. insert and remove panic beyond the end.',
    },
    ranking: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut rows: Vec<(&str, i32)> = Vec::new();
    for line in text.lines() {
        let (name, mark) = line.split_once(' ').unwrap();
        rows.push((name, mark.parse().unwrap()));
    }
    // your code here
    let names: Vec<&str> = rows.iter().map(|r| r.0).collect();
    println!("{}", names.join(" "));
}
`,
      idiom: '`std::cmp::Reverse(r.1)` turns the order round for any type, also where there is no minus.',
    },
  },
}
export default pack
