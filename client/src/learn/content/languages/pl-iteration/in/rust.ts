import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Iterators and their adapters in Rust. Outputs and messages are recorded from real runs. */

/** A whole program around the lines of main, with helpers above it. */
export const main = (body: string, above = '') => `${above}fn main() {\n${body}}\n`
/** The same program up to where the lines to arrange go. */
const open = (body = '', above = '') => main(body, above).slice(0, -'\n}\n'.length)
export const READ = '    let mut text = String::new();\n    std::io::Read::read_to_string(&mut std::io::stdin(), &mut text).unwrap();\n'
const FIB = prog`
fn fib() -> impl Iterator<Item = u64> {
    let (mut a, mut b) = (0, 1);
    std::iter::from_fn(move || {
        let now = a;
        a = b;
        b += now;
        Some(now)
    })
}

`

const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-it-next': prog`
let mut it = xs.iter();    // @start
while let Some(x) = it.next() { // @next
    println!("{x}");
}                          // @done
// for x in &xs does the same
`,
    'pl-it-zip': prog`
let mut pairs = vec![];    // @start
for (name, mark)
    in a.iter().zip(&b) {
    pairs.push((name, mark)); // @pair
}
println!("{}", pairs.len()); // @stop
`,
    'pl-it-ride': prog`
let total: i32 = xs.iter() // @start
    .filter(|x| *x % 2 == 1) // @filter,skip
    .map(|x| x * x)        // @map
    .sum();                // @reduce
println!("{total}");       // @after
`,
    'pl-it-lazy': prog`
let found = nums.iter()    // @start
    .filter(|n| *n % 2 == 1) // @filter,skip
    .map(|n| n * n)        // @map
    .find(|s| *s > limit); // @look,find,none
println!("{found:?}");
`,
    'pl-it-gen': prog`
let (mut a, mut b) = (0, 1); // @start
let fib = from_fn(move || {
    let now = a;
    a = b;
    b += now;
    Some(now)              // @yield
});
for x in fib.take(k) {
    println!("{x}");
}
// nobody asks again          @stop
`,
  },
  syntax: {
    next: [
      'let ',
      ['mut it', 'mut: it moves on each time'],
      ' = ',
      ['xs.iter()', 'something that remembers where it is'],
      ';\nwhile let ',
      ['Some(x)', 'here is an item; None means nothing is left'],
      ' = ',
      ['it.next()', 'hand out one item and move on'],
      ' {\n    println!("{x}");\n}\n\n',
      ['for x in &xs', 'does all of the above for you'],
      ' {\n    println!("{x}");\n}',
    ],
    pairs: [
      'for ',
      ['(i, name)', 'the position and the item'],
      ' in names.iter()',
      ['.enumerate()', 'count along, from 0'],
      ' {\n    println!("{} {name}", i + 1);\n}\n\nfor (name, mark) in names.iter()',
      ['.zip(&marks)', 'one of each, until the shorter list ends'],
      ' {\n    println!("{name} {mark}");\n}',
    ],
    chain: [
      'let total: i32 = ',
      ['xs.iter()', 'send the items off, one by one'],
      '\n    ',
      ['.filter(|x| *x % 2 == 1)', 'only these may go on'],
      '\n    ',
      ['.map(|x| x * x)', 'change each one'],
      '\n    ',
      ['.sum()', 'reduce: many become one'],
      ';',
    ],
    lazy: [
      'let answer = ',
      ['(1..)', '1, 2, 3, … without an end'],
      '\n    .filter(|n| n % 2 == 1)\n    .map(|n| n * n)\n    ',
      ['.find(|s| *s > 50)', 'now it runs, up to the first one'],
      '\n    ',
      ['.unwrap()', 'open the Option and take the number out'],
      ';',
    ],
    gen: [
      'let (mut a, mut b) = (0, 1);\nlet mut fib = ',
      ['std::iter::from_fn', 'an iterator made from a function'],
      '(',
      ['move ||', 'it takes a and b along and keeps them'],
      ' {\n    let now = a;\n    a = b;\n    b += now;\n    ',
      ['Some(now)', 'hand out one number; None would end it'],
      '\n});\nprintln!("{:?}", ',
      ['fib.next()', 'each question brings one more number'],
      ');',
    ],
  },
  bridge: {
    next: {
      code: 'let mut it = xs.iter();\nlet x = it.next();\nprintln!("{x:?}");',
      rows: {
        get: { code: 'let mut it = xs.iter();', look: '.iter()' },
        next: { code: 'it.next()', look: 'it.next()', means: 'box', note: 'Gives `Some(item)`: open it first.' },
        none: { code: 'None', look: 'None', means: 'flag' },
        each: { code: 'for x in &xs', look: 'for x in &xs', note: 'With `xs` instead of `&xs`, the list is used up.' },
      },
    },
    pairs: {
      code: 'for (name, mark) in names.iter().zip(&marks) {\n    println!("{name} {mark}");\n}',
      rows: {
        index: { code: 'for (i, x) in xs.iter().enumerate()', look: 'enumerate' },
        zip: { code: 'a.iter().zip(&b)', look: 'zip', means: 'shorter' },
        sort: { code: 'xs.sort_by(|a, b| b.cmp(a));', look: 'sort_by', means: 'in place' },
        back: { code: 'for x in xs.iter().rev()', look: 'rev' },
      },
    },
    chain: {
      code: 'let total: i32 = xs.iter().filter(|x| *x % 2 == 1).map(|x| x * x).sum();\nprintln!("{total}");',
      rows: {
        keep: { code: '.filter(|x| *x % 2 == 1)', look: '.filter', note: 'filter only lends you the item: hence the `*`.' },
        change: { code: '.map(|x| x * x)', look: '.map' },
        fold: { code: '.fold(0, |t, x| t + x)', look: '.fold', note: 'For adding, just `.sum()`.' },
        collect: { code: '.collect::<Vec<_>>()', look: 'collect', note: 'You say which kind of collection you want.' },
      },
    },
    lazy: {
      code: 'for n in (1..).take(3) {\n    println!("{n}");\n}',
      rows: {
        endless: { code: '(1..)', look: '1..' },
        usual: { code: 'xs.iter().filter(…)', look: '.iter()', means: 'lazy' },
        first: { code: '.find(|n| *n > 5)', look: '.find', note: 'If none fits: `None`.' },
        take: { code: '.take(3)', look: '.take' },
      },
    },
    gen: {
      code: 'let (mut a, mut b) = (0, 1);\nlet fib = std::iter::from_fn(move || {\n    let now = a;\n    a = b;\n    b += now;\n    Some(now)\n});',
      rows: {
        write: { code: 'std::iter::from_fn(move || { … })', look: 'from_fn', note: 'Or a struct with its own `next`.' },
        hand: { code: 'Some(now)', look: 'Some' },
        keep: { code: 'let (mut a, mut b) = (0, 1);', look: 'move', means: 'by hand' },
        end: { code: 'None', look: 'None' },
      },
    },
  },
  labs: {
    'by-hand': {
      code: main(prog`
    let xs = [10, 20, 30];
    let mut it = xs.iter();
    let mut asked = 0;
    loop {
        asked += 1;
        match it.next() {
            Some(x) => println!("{x}"),
            None => break,
        }
    }
    println!("asked {asked}");
`),
      out: '10\n20\n30\nasked 4\n',
    },
    ranked: {
      code: main(prog`
    let names = ["ravi", "asha", "meena"];
    let marks = [78, 91, 85];
    let mut rows: Vec<_> = names.iter().zip(marks).collect();
    rows.sort_by(|a, b| b.1.cmp(&a.1));
    for (i, (name, mark)) in rows.iter().enumerate() {
        println!("{}. {name} {mark}", i + 1);
    }
`),
      out: '1. asha 91\n2. meena 85\n3. ravi 78\n',
    },
    'odd-squares': {
      code: main(prog`
    let xs = [1, 2, 3, 4, 5];
    let squares: Vec<i32> = xs
        .iter()
        .filter(|x| *x % 2 == 1)
        .map(|x| x * x)
        .collect();
    for s in &squares {
        println!("{s}");
    }
    println!("total {}", squares.iter().sum::<i32>());
`),
      out: '1\n9\n25\ntotal 35\n',
    },
    'first-over': {
      code: main(prog`
    let mut looked = 0;
    let answer = (1..)
        .inspect(|_| looked += 1) // count each one that comes by
        .filter(|n| n % 2 == 1)
        .map(|n| n * n)
        .find(|s| *s > 50)
        .unwrap();
    println!("{answer}");
    println!("looked at {looked}");
`),
      out: '81\nlooked at 9\n',
    },
    fib: {
      code: main(prog`
    for (i, x) in fib().take(10).enumerate() {
        print!("{}{x}", if i > 0 { " " } else { "" });
    }
    println!();
    println!("above 1000: {}", fib().find(|x| *x > 1000).unwrap());
`, FIB),
      out: '0 1 1 2 3 5 8 13 21 34\nabove 1000: 1597\n',
      ask: { q: 'It never answers None. What does the program do?' },
    },
  },
  breaks: {
    'while-walking': {
      code: main(prog`
    let mut xs = vec![1, 2, 4, 5];
    for (i, x) in xs.iter().enumerate() {
        if x % 2 == 0 {
            xs.remove(i);
        }
    }
    println!("{xs:?}");
`),
      line: [5, 3],
      kind: 'compile',
      shows: 'error[E0502]: cannot borrow `xs` as mutable because it is also borrowed as immutable\n --> main.rs:5:13\n  |\n3 |     for (i, x) in xs.iter().enumerate() {\n  |                   ---------------------\n  |                   |\n  |                   immutable borrow occurs here\n  |                   immutable borrow later used here\n4 |         if x % 2 == 0 {\n5 |             xs.remove(i);\n  |             ^^^^^^^^^^^^ mutable borrow occurs here\n',
      match: 'cannot borrow `xs` as mutable because it is also borrowed as immutable',
      why: 'While the loop walks over the list, nobody may change it. Other languages find out while running, or skip an item.',
      fix: main(prog`
    let mut xs = vec![1, 2, 4, 5];
    xs.retain(|x| x % 2 == 1);
    println!("{xs:?}");
`),
      out: '[1, 5]\n',
    },
    'lost-pair': {
      code: main(prog`
    let names = ["ravi", "asha"];
    let mut marks = [78, 91];
    marks.sort_by(|a, b| b.cmp(a));
    println!("{} {}", names[0], marks[0]);
`),
      line: 4,
      kind: 'wrong',
      shows: 'ravi 91\n',
      why: 'Only the marks moved. The names stayed, so ravi now stands beside a mark that belongs to asha.',
      fix: main(prog`
    let mut rows = [("ravi", 78), ("asha", 91)];
    rows.sort_by(|a, b| b.1.cmp(&a.1));
    println!("{} {}", rows[0].0, rows[0].1);
`),
      out: 'asha 91\n',
    },
    'wrong-order': {
      code: main(prog`
    let total: i32 = (1..=5)
        .map(|x| x * 2)
        .filter(|x| x % 2 == 1)
        .sum();
    println!("{total}");
`),
      line: [3, 4],
      kind: 'wrong',
      shows: '0\n',
      why: 'After doubling, every number is even. The filter asks its question too late.',
      fix: main(prog`
    let total: i32 = (1..=5)
        .filter(|x| x % 2 == 1)
        .map(|x| x * 2)
        .sum();
    println!("{total}");
`),
      out: '18\n',
    },
    'never-runs': {
      code: main(prog`
    let xs = [1, 2, 3];
    xs.iter().map(|x| println!("{x}"));
    println!("done");
`),
      line: 3,
      kind: 'wrong',
      shows: 'done\n',
      why: '`map` is lazy: it only makes something that could print. Nobody asks it for a value. The compiler warns: “iterators are lazy”.',
      fix: main(prog`
    let xs = [1, 2, 3];
    for x in &xs {
        println!("{x}");
    }
    println!("done");
`),
      out: '1\n2\n3\ndone\n',
    },
    'ask-twice': {
      code: main('    println!("{}", fib().next().unwrap());\n    println!("{}", fib().next().unwrap());\n', FIB),
      line: [13, 12],
      kind: 'wrong',
      shows: '0\n0\n',
      why: 'Each `fib()` starts a new sequence at the beginning. Start one, keep it in a variable, and ask that one twice.',
      fix: main('    let mut it = fib();\n    println!("{}", it.next().unwrap());\n    println!("{}", it.next().unwrap());\n', FIB),
      out: '0\n1\n',
    },
  },
  arrange: {
    'skip-first': {
      before: open('    let xs = [99, 5, 8];\n'),
      lines: ['    let mut it = xs.iter();', '    it.next();', '    for x in {{it|&xs}} {', '        println!("{x}");'],
      after: '    }\n}',
      out: '5\n8\n',
    },
    bill: {
      before: open('    let prices = [2, 5];\n    let amounts = [3, 4];\n'),
      lines: ['    let mut total = 0;', '    for (p, a) in prices.iter().zip({{&amounts|&prices}}) {', '        total += p * a;'],
      after: '    }\n    println!("{total}");\n}',
      out: '26\n',
    },
    letters: {
      before: open('    let words = ["go", "rust", "c", "java"];\n    let total: usize = words\n        .iter()\n'),
      lines: ['        .filter(|w| w.len() {{> 2|< 2}})', '        .map(|w| {{w.len()|1}})', '        .sum();'],
      after: '    println!("{total}");\n}',
      out: '8\n',
    },
    sevens: {
      before: open('    (1..)\n'),
      lines: ['        .filter(|n| n % 7 == 0)', '        .take({{3|21}})', '        .for_each(|n| println!("{n}"));'],
      after: '}',
      out: '7\n14\n21\n',
    },
    down: {
      before: 'fn down(mut n: u32) -> impl Iterator<Item = u32> {\n    std::iter::from_fn(move || {',
      lines: ['        if n == 0 {', '            return {{None|Some(0)}};', '        }', '        let now = n;', '        n -= 1;', '        Some(now)'],
      after: '    })\n}\n\nfn main() {\n    for x in down(3).take(9) {\n        println!("{x}");\n    }\n}',
      out: '3\n2\n1\n',
    },
  },
  makes: {
    groups: { idiom: '`it.by_ref().take(many).sum()` takes a group without giving the iterator away.', starter: main(`${READ}    let xs: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();\n    let mut it = xs.iter();\n\n    // your code here: it.next() is Some(the next number), or None\n    println!("{:?}", it.next());\n`) },
    winners: { idiom: '`sort_by_key(|row| Reverse(row.1))` says “largest first”. Both sorts keep equal rows in order.', starter: main(`${READ}    let mut words = text.split_whitespace();\n    let n: usize = words.next().unwrap().parse().unwrap();\n    let names: Vec<&str> = words.by_ref().take(n).collect();\n    let marks: Vec<i32> = words.map(|w| w.parse().unwrap()).collect();\n\n    // your code here\n    println!("{names:?} {marks:?}");\n`) },
    sale: { idiom: '`filter` hands you a reference, so `|&&p| p >= 100` is common instead of the stars.', starter: main(`${READ}    let prices: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();\n\n    // your code here\n    println!("{prices:?}");\n`) },
    mirror: { idiom: '`(n + 1..)` is a range without an end. `take(k)` makes it safe.', starter: main(`${READ}    let mut words = text.split_whitespace();\n    let n: u32 = words.next().unwrap().parse().unwrap();\n    let k: usize = words.next().unwrap().parse().unwrap();\n\n    // your code here: s.chars().rev().collect::<String>() turns a text round\n    println!("{n} {k}");\n`) },
    turns: { idiom: '`std::iter::from_fn` builds an iterator from a closure. `successors` fits here as well.', starter: main(`${READ}    let mut words = text.split_whitespace();\n    let a: u32 = words.next().unwrap().parse().unwrap();\n    let b: u32 = words.next().unwrap().parse().unwrap();\n\n    // your code here\n    println!("{:?} {b}", steps(a).next());\n`, '// Start one sequence at a and one at b.\nfn steps(x: u32) -> impl Iterator<Item = u32> {\n    std::iter::from_fn(move || Some(x))\n}\n\n') },
  },
  questions: {
    'it-pro-used': { code: 'let xs = [1, 2, 3];\nlet mut it = xs.iter();\nlet a: i32 = it.by_ref().sum();\nlet b: i32 = it.sum();\nprintln!("{a} {b}");', explain: 'The first sum uses the iterator up. The second finds it at the end, and adds nothing.' },
    'it-pro-over': { options: ['next() gives None', 'next() panics', 'next() gives 0'], answer: 0, miss: ['', 'You may ask at the end. The answer is just “nothing”.', 'A 0 could be a real item of the list.'], explain: '`Some(x)` is an item, None is the end. The two can’t be mixed up.' },
    'it-com-read': { code: 'let xs = (0..5)\n    .filter(|x| x % 2 == 1)\n    .map(|x| x * 10);\nfor x in xs {\n    print!("{x} ");\n}', explain: '0..5 is 0 to 4. 1 and 3 are odd, and ten times that is 10 and 30.' },
    'it-pip-first': { code: 'let xs = (1..5)\n    .filter(|x| x % 2 == 1)\n    .map(|x| x * x);\nfor x in xs {\n    println!("{x}");\n}', explain: 'An iterator is lazy: it takes one number all the way before it takes the next.' },
    'it-pip-asks': { code: 'let _line = (1..4).map(|x| {\n    println!("{x}");\n    x\n});', explain: 'An iterator runs only when someone asks for its values. A for loop over it would print 1, 2 and 3.' },
    'it-gen-call': { code: 'use std::iter::from_fn;\n\nlet _x = from_fn(|| {\n    println!("hi");\n    Some(1)\n});', explain: 'from_fn only gets it ready. The first `next()` would print hi.' },
    'it-gen-take': { code: 'for x in (1..).take(3) {\n    print!("{x} ");\n}' },
  },
}
export default pack
