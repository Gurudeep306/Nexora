import type { LangPack } from '../../pack'
import { prog } from '../../prog'
import done from '../solutions/rust'

/* The three projects in Rust. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-proj-ledger': prog`
let mut kept = Vec::new();    // @start
for n in [{=amounts}] {
  if n == 0 {
    kept.pop();               // @undo
  } else if n < 1 {
    println!("refused");      // @refuse
  } else {
    kept.push(n);             // @keep
  }
}
println!("{}", total(&kept)); // @total
`,
    'pl-proj-report': prog`
let mut sums = Vec::new();     // @start
for (name, n) in expenses {
  match find(&mut sums, name) { // @add
    Some(sum) => *sum += n,    // @add
    None => sums               // @add
      .push((name, n)),        // @add
  }
}

sums.sort_by_key(              // @sort
  |(_, sum)| Reverse(*sum));   // @sort
for (name, sum) in sums {
  println!("{name} {sum}");    // @print
}
`,
    'pl-proj-clean': prog`
fn clean(w: &str) -> String {
  w.to_lowercase().chars()
    .filter(
      char::is_ascii_lowercase)
    .collect()
}

let mut different =
  HashSet::new();
for piece in                // @split
    text.split_whitespace() { // @split
  let word = clean(piece);
  if word.is_empty() {
    continue;               // @empty
  }
  different.insert(word);   // @new,old
}
println!("{}", different.len()); // @print
`,
    'pl-proj-index': prog`
let mut counts = HashMap::new(); // @start
let mut on = HashMap::new();    // @start
for (i, line) in all.enumerate() {
  for word in words_of(line) {
    *counts.entry(word)         // @count
      .or_insert(0) += 1;       // @count
    let list = on.entry(word)
      .or_insert(vec![]);
    if list.last() != Some(&i) {
      list.push(i);             // @line
    }
  }
}
let top = most_used(&counts);   // @done
print(top[0], &on[top[0]]);     // @print
`,
    'pl-proj-walk': prog`
let (mut r, mut c) = (0, 0); // @start
for way in "{=moves}".chars() {
  let (down, right) = step(way);
  if !can_enter(             // @stay
      r + down, c + right) {
    continue;                // @stay
  }
  r += down;                 // @go,coin
  c += right;                // @go,coin
  if grid[r][c] == 'o' {
    coins += 1;              // @coin
    grid[r][c] = '.';        // @coin
  }
}
println!("at {} {}",         // @print
  r + 1, c + 1);             // @print
`,
    'pl-proj-lamp': prog`
let oil = {=oil};           // @start
for way in moves.chars() {
  if !can_enter(way) {
    continue;             // @shut
  }
  steps += 1;             // @go
  if here == 'k' {
    has_key = true;       // @key
  }
  if here == 'D' {
    grid[r][c] = '.';     // @open
  }
  if here == 'X' {
    end = "out";          // @out
    break;
  }
  if steps == oil {
    end = "dark";         // @dark
    break;
  }
}
`,
  },
  syntax: {
    commands: [
      'for line in ',
      ['io::stdin().lines()', 'hands you one line after another'],
      ' {\n    let line = line.',
      ['unwrap()', 'takes the text; stops if reading failed'],
      ';\n    let words: Vec<&str> = line.',
      ['split_whitespace()', 'cuts the line at spaces'],
      '.',
      ['collect()', 'puts the words into a Vec'],
      ';\n}',
    ],
    add: [
      '*sums.',
      ['entry(category)', 'the place for this category'],
      '.',
      ['or_insert(0)', 'starts at 0 if it is new'],
      ' ',
      ['+=', 'adds to the number there'],
      ' amount;',
    ],
    clean: [
      'word.',
      ['chars()', 'one character after another'],
      '\n    .',
      ['filter(char::is_ascii_alphabetic)', 'keeps only the letters'],
      '\n    .',
      ['collect::<String>()', 'puts them into a text again'],
      '\n    .',
      ['to_lowercase()', 'the word in small letters'],
    ],
    step: [
      'fn step(way: char) -> ',
      ['(i32, i32)', 'two numbers: down and right'],
      ' {\n    ',
      ['match way', 'one table instead of four ifs'],
      ' {\n        \'n\' => ',
      ['(-1, 0)', 'one row up, same column'],
      ',\n        \'e\' => (0, 1),\n        \'s\' => (1, 0),\n        ',
      ['_', 'any other letter: west'],
      ' => (0, -1),\n    }\n}',
    ],
  },
  bridge: {
    commands: {
      code: prog`
for line in io::stdin().lines() {
    if line.unwrap() == "undo" {
        expenses.pop();
    }
}
`,
      rows: {
        until: { code: 'for line in io::stdin().lines()', look: 'rust-lines' },
        last: { code: 'expenses.pop()', look: 'pop()', means: 'quiet', note: 'An empty Vec is fine: it hands back `None`.' },
      },
    },
    sums: {
      code: prog`
*sums.entry(name).or_insert(0) += n;
ranked.sort_by_key(|(_, sum)| Reverse(*sum));
`,
      rows: {
        add: { code: '*sums.entry(name).or_insert(0) += n', look: 'rust-entry' },
        rank: {
          code: 'ranked.sort_by_key(|(_, sum)| Reverse(*sum))',
          look: 'rust-sort',
          note: '`Reverse` turns the order round. The `sort_unstable…` ones may swap equal items.',
        },
      },
    },
    clean: {
      code: prog`
letter = c.is_ascii_lowercase();
words = line.split_whitespace();
`,
      rows: {
        letters: { code: 'c.is_ascii_lowercase()', look: 'is_ascii' },
        split: {
          code: 'line.split_whitespace()',
          look: 'rust-split',
          note: "`split(' ')` cuts at every single space, and leaves empty pieces.",
        },
      },
    },
    index: {
      code: prog`
if !ignored.contains(&word) {
    println!("{length} {}", "#".repeat(n));
}
`,
      rows: {
        has: { code: 'ignored.contains(&word)', look: 'contains()' },
        row: { code: '"#".repeat(n)', look: 'repeat()' },
      },
    },
    map: {
      code: prog`
place = grid[r][c];
row.replace_range(c..c + 1, ".");
`,
      rows: {
        cell: { code: 'grid[r][c]', look: '[][]', note: 'For a `Vec<Vec<char>>`. A text has no `[c]` in Rust.' },
        change: {
          code: 'row.replace_range(c..c + 1, ".")',
          look: 'rust-replace',
          note: '`row[c] = …` is refused. A `Vec<char>` is easier for maps.',
        },
      },
    },
    end: {
      code: prog`
let mut has_key = false;
println!("{end}, steps {steps}");
`,
      rows: {
        yes: { code: 'let mut has_key = false', look: 'false' },
        say: { code: 'println!("{end}, steps {steps}")', look: 'braces' },
      },
    },
  },
  labs: {
    replay: {
      code: prog`
fn main() {
    let mut expenses = vec![120, 40];
    expenses.pop();
    expenses.push(5);
    let total: i32 = expenses.iter().sum();
    println!("total {total}");
}
`,
      out: 'total 125\n',
    },
    equal: {
      code: prog`
use std::cmp::Reverse;

fn main() {
    let mut sums = [("tea", 50), ("bus", 90), ("pen", 50)];
    sums.sort_by_key(|(_, sum)| Reverse(*sum));
    for (name, _) in sums {
        print!("{name} ");
    }
    println!();
}
`,
      out: 'bus tea pen \n',
    },
    pieces: {
      code: prog`
fn main() {
    let text = "a  b";
    println!("{}", text.split(' ').count());
}
`,
      out: '3\n',
    },
    two: {
      code: prog`
fn main() {
    let mut words = [("sea", 2), ("the", 3), ("big", 2)];
    words.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(b.0)));
    println!("{} {}", words[0].0, words[1].0);
}
`,
      out: 'the big\n',
    },
    bump: {
      code: prog`
fn main() {
    let row: Vec<char> = "@..#.".chars().collect();
    let mut c = 0;
    for _ in 0..5 {
        if c + 1 < row.len() && row[c + 1] != '#' {
            c += 1;
        }
    }
    println!("{}", c + 1);
}
`,
      out: '3\n',
    },
    drop: {
      code: prog`
fn main() {
    let oil = 2;
    let exit_at = 2;
    for step in 1..=5 {
        if step == exit_at {
            println!("out");
            break;
        }
        if step == oil {
            println!("dark");
            break;
        }
    }
}
`,
      out: 'out\n',
    },
  },
  breaks: {
    left: {
      code: prog`
use std::collections::HashMap;

fn main() {
    let limits = HashMap::from([("food", 200)]);
    let sums = [("food", 120), ("bus", 40)];
    for (category, sum) in sums {
        let left = limits[category] - sum;
        println!("{category} has {left} left");
    }
}
`,
      kind: 'runtime',
      line: 7,
      shows: 'food has 80 left\nthread \'main\' panicked at main.rs:7:26:\nno entry found for key',
      match: 'panicked',
      why: '`limits["bus"]` asks for a key that is not there, and the program stops. `get` hands back an `Option` instead.',
      fix: prog`
use std::collections::HashMap;

fn main() {
    let limits = HashMap::from([("food", 200)]);
    let sums = [("food", 120), ("bus", 40)];
    for (category, sum) in sums {
        if let Some(limit) = limits.get(category) {
            println!("{category} has {} left", limit - sum);
        }
    }
}
`,
      out: 'food has 80 left\n',
    },
    edge: {
      code: prog`
fn main() {
    let row = ['@', '.'];
    let mut c = 0;
    for _ in 0..3 {
        if row[c + 1] != '#' {
            c += 1;
        }
    }
    println!("at {}", c + 1);
}
`,
      kind: 'runtime',
      line: 5,
      shows: 'thread \'main\' panicked at main.rs:5:12:\nindex out of bounds: the len is 2 but the index is 2',
      match: 'the len is 2 but the index is 2',
      why: 'After the first step, `c + 1` is 2, and the row has only places 0 and 1. Ask whether it is on the map first.',
      fix: prog`
fn main() {
    let row = ['@', '.'];
    let mut c = 0;
    for _ in 0..3 {
        if c + 1 < row.len() && row[c + 1] != '#' {
            c += 1;
        }
    }
    println!("at {}", c + 1);
}
`,
      out: 'at 2\n',
    },
  },
  arrange: {
    kinds: {
      lines: [
        'fn main() {',
        '    let mut kept: Vec<i32> = Vec::new();',
        '    for n in [5, 4, 0, 7, -3] {',
        '        if n == 0 {',
        '            kept.{{pop()|remove(0)}};',
        '        } else if n {{<|>}} 0 {',
        '            println!("refused {n}");',
        '        } else {',
        '            kept.push(n);',
        '        }',
        '    }',
        '    println!("{}", kept.iter().{{sum|product}}::<i32>());',
        '}',
      ],
      out: 'refused -3\n12\n',
      free: [[9, 10]],
    },
    best: {
      before: prog`
fn main() {
    let words = ["sea", "big", "bag", "the"];
    let counts = [2, 3, 3, 1];
`,
      lines: [
        '    let mut best = 0;',
        '    for i in 0..words.len() {',
        '        let more = counts[i] - counts[best];',
        '        if more {{>|<}} 0 || (more == 0 && words[i] {{<|>}} words[best]) {',
        '            best = i;',
        '        }',
        '    }',
        '    println!("{}", {{words[best]|best}});',
      ],
      after: prog`
}
`,
      out: 'bag\n',
      free: [[5, 6]],
    },
  },
  makes: {
    total: {
      starter: prog`
use std::io;

fn main() {
    for line in io::stdin().lines() {
        let line = line.unwrap();
        let words: Vec<&str> = line.split_whitespace().collect();
        // words[1] is "food", words[2] is "120"
        let _amount: i32 = words[2].parse().unwrap();
    }
    println!("total {}", 0);
}
`,
      idiom: '`iter().sum()` needs to be told the type of the result.',
    },
    refuse: { starter: done.total, idiom: '`continue` early, so the good case is not indented.' },
    undo: { starter: done.refuse, idiom: '`pop` hands back an `Option`, so an empty list is no accident.' },
    groups: { starter: done.undo, idiom: '`iter_mut().find(…)` hands you the pair itself, so you can add to it.' },
    order: {
      starter: done.groups,
      idiom: '`sort_by_key` keeps equal items in order. `sort_unstable_by_key` may not.',
    },
    limits: {
      starter: done.order,
      idiom: '`limits.get(name)` hands back an `Option`: a missing limit can’t be missed.',
    },
    count: {
      starter: prog`
use std::io;

fn main() {
    let lines: Vec<String> = io::stdin().lines().map(|line| line.unwrap()).collect();

    println!("lines {}", lines.len());
}
`,
      idiom: '`lines()` drops the line end; `split_whitespace` takes any run of spaces as one gap.',
    },
    clean: {
      starter: done.count,
      idiom: '`char::is_alphabetic` knows the letters of every language, not only a to z.',
    },
    top: { starter: done.clean, idiom: '`.then(…)` is only asked when the first comparison is equal.' },
    ignore: { starter: done.top, idiom: 'A `HashSet` stays fast when the list gets long.' },
    where: { starter: done.ignore, idiom: '`or_default()` makes the empty list the first time a word comes.' },
    lengths: { starter: done.where, idiom: 'A `BTreeMap` keeps its keys sorted, so no sort is needed.' },
    place: {
      starter: prog`
use std::io;

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let words: Vec<&str> = input.split_whitespace().collect();
    let rows: usize = words[0].parse().unwrap();
    let grid: Vec<Vec<char>> = words[1..=rows].iter().map(|row| row.chars().collect()).collect();
    println!("at {rows} {}", grid[0].len());
}
`,
      idiom: '`enumerate()` counts along, starting from 0.',
    },
    walk: {
      starter: done.place,
      idiom: '`match` is the table here, and the compiler checks that no case is missing.',
    },
    coins: { starter: done.walk, idiom: 'A `Vec<char>` can be changed place by place. A `String` can’t.' },
    door: { starter: done.coins, idiom: 'Functions that answer yes or no often begin with `is`, `has` or `can`.' },
    lamp: { starter: done.door, idiom: '`loop` can hand back a value with `break value`.' },
    draw: { starter: done.lamp, idiom: '`row.iter().collect::<String>()` turns characters back into text.' },
  },
  reviews: {
    tracker: {
      names: {
        before: prog`
fn total(x: &[(String, i32)]) -> i32 {
    x.iter().map(|a| a.1).sum()
}
`,
        after: prog`
fn total(expenses: &[(String, i32)]) -> i32 {
    expenses.iter().map(|(_, amount)| amount).sum()
}
`,
      },
      once: {
        before: prog`
        if over > 0 {
            println!("{category} {sum} over by {over}");
        } else {
            println!("{category} {sum}");
        }
`,
        after: prog`
        let mut line = format!("{category} {sum}");
        if over > 0 {
            line += &format!(" over by {over}");
        }
        println!("{line}");
`,
      },
    },
    counter: {
      number: {
        before: prog`
    names.truncate(3);
`,
        after: prog`
    names.truncate(TOP);
`,
      },
      job: {
        before: prog`
        for piece in line.split_whitespace() {
            let mut word = String::new();
            for c in piece.chars() {
                if c.is_ascii_alphabetic() {
                    word.push(c.to_ascii_lowercase());
                }
            }
            if word.is_empty() {
                continue;
            }
`,
        after: prog`
        for word in words_of(line) {
`,
      },
    },
    game: {
      table: {
        before: prog`
    let mut down = 0;
    let mut right = 0;
    if way == 'n' {
        down = -1;
    } else if way == 'e' {
        right = 1;
    } else if way == 's' {
        down = 1;
    } else {
        right = -1;
    }
    (down, right)
`,
        after: prog`
    match way {
        'n' => (-1, 0),
        'e' => (0, 1),
        's' => (1, 0),
        _ => (0, -1),
    }
`,
      },
      question: {
        before: prog`
        if next == '#' || (next == 'D' && !has_key) {
`,
        after: prog`
        if !can_enter(next, has_key) {
`,
      },
    },
  },
}
export default pack
