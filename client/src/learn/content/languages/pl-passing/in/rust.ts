import { BT, prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-pass-copy': prog`
fn grow(mut n: i32) -> i32 {
    n += {=add};                 // @change
    n                            // @give
}
// in main
let mut x = {=x};                // @start
grow(x);                         // @call1,ret1
x = grow(x);                     // @call2,ret2
println!("{x}");                 // @done`,
    'pl-pass-swap': prog`
fn swap(p: &mut i32,             // @call
        q: &mut i32) {
    let old = *p;                // @keep
    *p = *q;                     // @first
    *q = old;                    // @second
}
// in main
swap(&mut a, &mut b);            // @start
println!("{a} {b}");             // @done`,
    'pl-pass-share': prog`
fn change(xs: &mut Vec<i32>) {   // @call
    xs[0] = 9;                   // @put
}
fn take(xs: Vec<i32>) {          // @call2
}                                // @done
// in main
change(&mut nums);               // @start,ret
take(nums);`,
    'pl-pass-lend': prog`
fn total(xs: &[i32]) -> i32 {    // @call
    let mut sum = 0;
    for x in xs { sum += x; }    // @add
    // xs[0] = 0;  refused       // @write
    sum                          // @give
}
// in main
println!("{}", total(&nums));    // @start,done`,
    'pl-pass-string': prog`
fn shout(s: &str) {              // @call
    let s = format!("{s}!");     // @add
}
// in main
shout(&word);                    // @start
println!("{word}");              // @done`,
  },
  syntax: {
    values: [
      ['x', 'the caller\'s box: gets the new value'],
      ' = ',
      ['grow', 'works on its own copy'],
      '(',
      ['x', 'read here, and copied in'],
      ');',
    ],
    references: [
      'fn swap(p: ',
      ['&mut i32', 'a loan that allows writing'],
      ', q: &mut i32)\n\nlet old = ',
      ['*p', 'the number p leads to'],
      ';\nswap(',
      ['&mut a', 'lends a itself, not its value'],
      ', &mut b);',
    ],
    sharing: [
      'fn change(xs: ',
      ['&mut Vec<i32>', 'lent: comes back when change ends'],
      ')\nfn take(xs: ',
      ['Vec<i32>', 'given away: the caller loses it'],
      ')',
    ],
    readonly: [
      'fn total(xs: ',
      ['&', 'lent, for reading only'],
      ['[i32]', 'any row of numbers, whatever its length'],
      ') -> i32',
    ],
    strings: [
      'fn shout(s: ',
      ['&str', 'looks at a text, does not own it'],
      ') -> String {\n    ',
      ['format!("{s}!")', 'builds a new text'],
      '\n}\n\n',
      ['word', 'now owns the new text'],
      ' = shout(&word);',
    ],
  },
  bridge: {
    values: {
      code: prog`
fn grow(mut n: i32) -> i32 {
    n += 10;
    n
}

x = grow(x);`,
      rows: {
        call: { code: 'grow(x)', look: 'grow(x)', note: 'x is copied.' },
        change: { code: 'mut n: i32', look: 'mut', note: 'The parameter must say mut first.' },
        back: { code: 'x = grow(x)', look: 'x = grow(x)' },
      },
    },
    references: {
      code: prog`
fn swap(p: &mut i32, q: &mut i32) {
    let old = *p;
    *p = *q;
    *q = old;
}

swap(&mut a, &mut b);`,
      rows: {
        takes: { code: 'p: &mut i32', look: '&mut i32' },
        call: { code: 'swap(&mut a, &mut b)', look: '&mut a' },
        touch: { code: '*p = …', look: '*p' },
      },
    },
    sharing: {
      code: prog`
fn change(mut xs: Vec<i32>) {
    xs[0] = 9;
}

change(nums);`,
      rows: {
        what: { code: 'change(nums)', look: 'change(nums)', means: 'gives away', note: 'nums is gone for the caller. Write &mut nums to lend it.' },
        item: { code: 'xs[0] = 9', look: 'xs[0] = 9', means: 'lost', note: 'Seen only through &mut Vec<i32>.' },
        copy: { code: 'nums.clone()', look: 'nums.clone()' },
      },
    },
    readonly: {
      code: prog`
fn total(xs: &[i32]) -> i32 {
    let mut sum = 0;
    for x in xs {
        sum += x;
    }
    sum
}`,
      rows: {
        promise: { code: 'xs: &[i32]', look: 'shared borrow' },
        fixed: { code: 'let nums = vec![1, 2];', look: 'let without mut', note: 'Without mut nobody can change it.' },
      },
    },
    strings: {
      code: prog`
fn shout(s: &str) -> String {
    format!("{s}!")
}

word = shout(&word);`,
      rows: {
        inplace: { code: "s.push('!')", look: 'push', note: 'With &mut String. Letters cannot be reached by number.' },
        join: { code: 'format!("{s}!")', look: 'format!' },
      },
    },
  },
  labs: {
    values: {
      code: prog`
fn grow(mut n: i32) -> i32 {
    n += 10;
    n
}

fn main() {
    let mut x = 5;
    grow(x);
    println!("{x}");
    x = grow(x);
    println!("{x}");
}
`,
      out: '5\n15\n',
    },
    references: {
      code: prog`
fn add_to(total: &mut i32, n: i32) {
    *total += n;
}

fn main() {
    let mut total = 5;
    add_to(&mut total, 3);
    add_to(&mut total, 4);
    println!("{total}");
}
`,
      out: '12\n',
    },
    sharing: {
      code: prog`
fn change(xs: &mut Vec<i32>) {
    xs[0] = 9;
    *xs = vec![0];               // the caller's list is replaced
}

fn main() {
    let mut nums = vec![1, 2, 3];
    change(&mut nums);
    println!("{nums:?}");
}
`,
      out: '[0]\n',
      ask: { q: 'change writes 9 into the first place, then puts a new list where xs leads. What does the caller print?', options: ['[9, 2, 3]', '[1, 2, 3]', '[0]'], answer: 2, miss: ['xs was given a new list, and xs leads to the caller\'s.', 'Both lines reach the caller\'s list.', ''], why: '*xs is the caller\'s own list. Assigning to it replaces nums, 9 and all.' },
    },
    readonly: {
      code: prog`
fn smallest(xs: &[i32]) -> i32 {
    let mut own = xs.to_vec();   // a copy to sort
    own.sort();
    own[0]
}

fn main() {
    let nums = [3, 1, 2];
    println!("smallest {}", smallest(&nums));
    println!("{} {} {}", nums[0], nums[1], nums[2]);
}
`,
      out: 'smallest 1\n3 1 2\n',
    },
    strings: {
      code: prog`
fn shout(s: &str) {
    let s = format!("{s}!");
    println!("{s}");
}

fn main() {
    let word = String::from("hi");
    shout(&word);
    println!("{word}");
}
`,
      out: 'hi!\nhi\n',
    },
  },
  breaks: {
    fixed: {
      code: prog`
fn grow(n: i32) -> i32 {
    n += 10;
    n
}

fn main() {
    println!("{}", grow(5));
}
`,
      kind: 'compile',
      line: 1,
      shows: `error[E0384]: cannot assign to immutable argument ${BT}n${BT}`,
      match: 'cannot assign to immutable argument',
      why: 'A parameter is fixed unless it says mut. The mut concerns only the copy in grow.',
      fix: prog`
fn grow(mut n: i32) -> i32 {
    n += 10;
    n
}

fn main() {
    println!("{}", grow(5));
}
`,
      out: '15\n',
    },
    references: {
      code: prog`
fn swap(mut a: i32, mut b: i32) {
    (a, b) = (b, a);
    println!("inside: {a} {b}");
}

fn main() {
    let (a, b) = (1, 2);
    swap(a, b);
    println!("outside: {a} {b}");
}
`,
      kind: 'wrong',
      line: [1, 8],
      shows: 'inside: 2 1\noutside: 1 2\n',
      why: 'swap got two copies and swapped those.',
      fix: prog`
fn swap(a: &mut i32, b: &mut i32) {
    (*a, *b) = (*b, *a);
}

fn main() {
    let (mut a, mut b) = (1, 2);
    swap(&mut a, &mut b);
    println!("outside: {a} {b}");
}
`,
      out: 'outside: 2 1\n',
    },
    count: {
      code: prog`
fn count(xs: Vec<i32>) -> usize {
    xs.len()
}

fn main() {
    let nums = vec![1, 2, 3];
    println!("{}", count(nums));
    println!("{}", nums[0]);
}
`,
      kind: 'compile',
      line: [1, 7],
      shows: `error[E0382]: borrow of moved value: ${BT}nums${BT}`,
      match: 'borrow of moved value',
      why: 'count(nums) gave the list away. After that, nums is empty-handed.',
      fix: prog`
fn count(xs: &[i32]) -> usize {
    xs.len()
}

fn main() {
    let nums = vec![1, 2, 3];
    println!("{}", count(&nums));
    println!("{}", nums[0]);
}
`,
      out: '3\n1\n',
    },
    readonly: {
      code: prog`
fn first(xs: &[i32]) -> i32 {
    xs[0] = 0;
    xs[0]
}

fn main() {
    println!("{}", first(&[3, 1, 2]));
}
`,
      kind: 'compile',
      line: 2,
      shows: `error[E0594]: cannot assign to ${BT}xs[_]${BT}, which is behind a ${BT}&${BT} reference`,
      match: 'cannot assign to',
      why: '& lends for reading. Writing needs a &mut, and the caller has to agree to that.',
      fix: prog`
fn first(xs: &[i32]) -> i32 {
    xs[0]
}

fn main() {
    println!("{}", first(&[3, 1, 2]));
}
`,
      out: '3\n',
    },
    loud: {
      code: prog`
fn main() {
    let word = String::from("hi");
    let loud = word + "!";
    println!("{loud}");
    println!("{word}");
}
`,
      kind: 'compile',
      line: 3,
      shows: `error[E0382]: borrow of moved value: ${BT}word${BT}`,
      match: 'borrow of moved value',
      why: '+ takes the text on its left and makes it longer. word has been given away.',
      fix: prog`
fn main() {
    let word = String::from("hi");
    let loud = format!("{word}!");
    println!("{loud}");
    println!("{word}");
}
`,
      out: 'hi!\nhi\n',
    },
  },
  arrange: {
    twice: {
      lines: [
        'fn shout(s: &str) -> String {',
        '    {{format!("{s}!")|s|"!"}}',
        '}',
        'fn main() {',
        '    let mut word = String::from("hi");',
        '    word = shout(&word);',
        '    word = shout(&word);',
        '    println!("{word}");',
        '}',
      ],
      out: 'hi!!\n',
    },
    swap: {
      lines: [
        'fn swap(p: &mut i32, q: &mut i32) {',
        '    let old = *p;',
        '    *p = {{*q|q|&q}};',
        '    *q = old;',
        '}',
      ],
      after: prog`
fn main() {
    let (mut a, mut b) = (1, 2);
    swap(&mut a, &mut b);
    println!("{a} {b}");
}
`,
      out: '2 1\n',
    },
  },
  makes: {
    thrice: {
      starter: prog`
fn grow(n: i32) -> i32 {
    n + 10
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let x: i32 = line.trim().parse().unwrap();
    grow(x);
    grow(x);
    grow(x);
    println!("{x}");
}
`,
      idiom: 'Put `#[must_use]` above `grow` and the compiler warns when the result is dropped.',
    },
    swap: {
      starter: prog`
fn swap(p: &mut i32, q: &mut i32) {
    *p = *q;
    *q = *p;
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let nums: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (mut a, mut b) = (nums[0], nums[1]);
    swap(&mut a, &mut b);
    println!("{a} {b}");
}
`,
      idiom: 'The library has it: `std::mem::swap(p, q)`.',
    },
    raise: {
      starter: prog`
fn raise_all(xs: &mut Vec<i32>, k: i32) {
    // add k to every number, not only the first
    xs[0] += k;
}

fn main() {
    let mut lines = std::io::stdin().lines();
    let k: i32 = lines.next().unwrap().unwrap().trim().parse().unwrap();
    let line = lines.next().unwrap().unwrap();
    let mut xs: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    raise_all(&mut xs, k);
    let words: Vec<String> = xs.iter().map(|x| x.to_string()).collect();
    println!("{}", words.join(" "));
}
`,
      idiom: '`xs.iter_mut().for_each(|x| *x += k)` says the same. Take `&mut [i32]`, and arrays fit too.',
    },
    middle: {
      starter: prog`
fn middle(xs: &mut Vec<i32>) -> i32 {
    xs.sort();
    xs[xs.len() / 2]
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let mut xs: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", middle(&mut xs));
    let words: Vec<String> = xs.iter().map(|x| x.to_string()).collect();
    println!("{}", words.join(" "));
}
`,
      idiom: '`&[i32]` promises not to change it. `sort_unstable` is a little faster for numbers.',
    },
    cheer: {
      starter: prog`
fn shout(s: &str) -> String {
    format!("{s}!")
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let (word, n) = line.trim().split_once(' ').unwrap();
    let word = String::from(word);
    for _ in 0..n.parse().unwrap() {
        shout(&word);
    }
    println!("{word}");
}
`,
      idiom: '`format!("{word}{}", "!".repeat(n))` adds them all at once.',
    },
  },
  questions: {
    'pa-val-out': { code: prog`
fn twice(mut n: i32) -> i32 {
    n = n * 2;
    n
}

fn main() {
    let x = 7;
    twice(x);
    println!("{x}");
}` },
    'pa-ref-swap': { answer: 1, explain: '`&mut a` lends the caller\'s own variable, and the function may write there.' },
    'pa-sh-after': { code: prog`
fn change(xs: &mut Vec<i32>) {
    xs[0] = 9;
}

fn main() {
    let mut nums =
        vec![1, 2, 3];
    change(&mut nums);
    println!("{}", nums[0]);
}` },
    'pa-sh-rebind': { explain: 'change gets a clone, and the 9 goes into that one.', code: prog`
fn change(mut xs: Vec<i32>) {
    xs[0] = 9;
}

fn main() {
    let nums = vec![1, 2, 3];
    change(nums.clone());
    println!("{}", nums[0]);
}` },
    'pa-sh-cpp': { answer: 2, explain: 'A plain Vec parameter takes the list over. Write & to lend it for reading, &mut for writing.' },
    'pa-sh-append': { prompt: 'A function takes `xs: &mut Vec<i32>`. Which of these can the caller notice afterwards? Select all.' },
    'pa-str-out': { code: prog`
fn loud(s: &str) {
    let _own = format!("{s}!");
}

fn main() {
    let word =
        String::from("ok");
    loud(&word);
    println!("{word}");
}` },
    'pa-str-c': { answer: 1, explain: 'With `&mut String` a function can add to the caller\'s text or change it.' },
  },
}
export default pack
