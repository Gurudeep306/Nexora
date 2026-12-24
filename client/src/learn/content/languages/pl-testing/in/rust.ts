import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Testing in Rust. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-test-guard': prog`
// version 1                          @start
fn cost(weight: u32) -> u32 {
  if weight <= 500 { return 40; }  // @v1,fix
  if weight <= 2000 { return 70; }
  100
}

// version 2: one line differs
  if weight < 500 { return 40; }   // @change,run,miss

// the tests
assert_eq!(cost(100), 40);
assert_eq!(cost(middle), want);
assert_eq!(cost(3000), 100);
`,
    'pl-test-edges': prog`
// LIMIT is {=limit}                   @start
fn up_to(w: u32) -> u32 {           // @start
  if w <= LIMIT { return 40; }
  70
}
fn below(w: u32) -> u32 {
  if w < LIMIT { return 40; }       // @differ
  70
}

for w in LIMIT - 2..=LIMIT + 2 {
  assert_eq!(below(w), up_to(w));   // @same
               up_to(w, limit));
}
// keep: LIMIT, and its neighbours     @done
`,
    'pl-test-ring': prog`
// tests                             @start
assert_eq!(plural(3, "pen"),      // @red1
           "3 pens");             // @red1
assert_eq!(plural(5, "pen"),      // @red2
           "5 pens");             // @red2
assert_eq!(plural(1, "pen"),      // @red3
           "1 pen");              // @red3

// round 1
"3 pens".to_string()              // @green1,tidy1
// round 2
format!("{n} {word}s")            // @green2
// round 3
if n == 1 {                       // @green3
  format!("{n} {word}")           // @green3
} else {                          // @green3
  format!("{n} {word}s")
}
// tidied
let ending =                      // @tidy3
  if n == 1 { "" } else { "s" };  // @tidy3
format!("{n} {word}{ending}")     // @done
`,
    'pl-test-fresh': prog`
static CART: Mutex<Vec<u32>> = …;  // @shared,why

#[test]
fn one() {
  put(&CART, &[40, 20]);           // @one
  assert_eq!(total(&CART), 60);    // @one-check
}
#[test]
fn two() {
  put(&CART, &[5]);                // @two
  assert_eq!(total(&CART), 5);     // @two-check
}
@@ own
#[test]
fn one() {
  let mut cart = Vec::new();       // @own,fresh
  cart.extend([40, 20]);           // @one
  assert_eq!(sum(&cart), 60);      // @one-check
}
#[test]
fn two() {
  let mut cart = Vec::new();       // @own,fresh
  cart.push(5);                    // @two
  assert_eq!(sum(&cart), 5);       // @two-check
}
`,
    'pl-test-tool': {
      code: prog`
#[cfg(test)]                      // @start
mod tests {
  use super::*;

  #[test]                         // @find
  fn small() {                    // @small
    assert_eq!(cost(100), 40);    // @small
  }
  #[test]
  fn edge() {                     // @edge,report
    assert_eq!(cost(500), 40);    // @edge,report
  }
  #[test]
  fn large() {                    // @large
    assert_eq!(cost(3000), 100);  // @large
  }
}
`,
      words: {
        tool: 'cargo test',
        tests: 'mod tests',
        code: 'prices.rs',
        small: 'small',
        edge: 'edge',
        large: 'large',
        finds: 'It finds every function marked #[test].',
        report: 'It reports: left: 70, right: 40, then 2 passed; 1 failed.',
      },
    },
  },
  syntax: {
    check: [
      ['assert_eq!', 'panics if the two differ, and shows both'],
      '(',
      ['cost(500)', 'what the program gives'],
      ', ',
      ['40', 'what it should give'],
      ', ',
      ['"500 g is still small"', 'shown when it fails'],
      ');',
    ],
    sweep: [
      'for n in ',
      ['0..=1000', 'every number from 0 to 1000'],
      ' {\n    assert_eq!(',
      ['quick(n)', 'the new, clever way'],
      ', ',
      ['slow(n)', 'the old way you trust'],
      ', ',
      ['"at {n}"', 'which number it was'],
      ');\n}',
    ],
    texts: ['assert_eq!(', ['plural(1, "pen")', 'the String it gives'], ', ', ['"1 pen"', 'the text you want, written out'], ');'],
    setup: [
      ['#[test]', 'marks a function as a test'],
      '\nfn total_of_two() {\n    ',
      ['let mut cart = Vec::new();', 'a new, empty one for this test'],
      '\n    ',
      ['cart.push(40);', 'changes only this test’s cart'],
      '\n    assert_eq!(cart.len(), 1);\n}',
    ],
    tool: [
      ['#[cfg(test)]', 'compiled only when testing'],
      '\nmod tests {\n    ',
      ['use super::*;', 'brings in the code above'],
      '\n\n    ',
      ['#[test]', 'marks a function as a test'],
      '\n    fn edge() {\n        ',
      ['assert_eq!', 'compares, and shows both if they differ'],
      '(cost(500), 40);\n    }\n}',
    ],
  },
  bridge: {
    check: {
      code: prog`
assert_eq!(cost(500), 40);
`,
      rows: {
        check: { code: 'assert_eq!(x, y);', look: 'assert_eq!' },
        after: { code: 'panic', look: 'panic' },
        off: { code: 'no', look: 'no', note: '`debug_assert_eq!` is the one that is left out of a release build.' },
      },
    },
    sweep: {
      code: prog`
for n in 0..=1000 {
    assert_eq!(quick(n), slow(n));
}
`,
      rows: {
        loop: { code: 'for n in 0..=1000', look: '..=' },
        tool: { code: 'proptest', look: 'proptest' },
      },
    },
    texts: {
      code: prog`
assert_eq!(plural(1, "pen"), "1 pen");
`,
      rows: {
        equal: { code: 'a == b', look: '==', means: 'text' },
        sign: { code: 'a == b: same letters?', look: '==?', means: 'text' },
      },
    },
    setup: {
      code: prog`
let mut cart = Vec::new();
`,
      rows: {
        before: { code: 'a local variable', look: 'local' },
        order: { code: 'side by side', look: 'threads', note: 'In several threads at once, so nothing may be shared.' },
      },
    },
    tool: {
      code: prog`
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn edge() {
        assert_eq!(cost(500), 40);
    }
}
`,
      rows: {
        comes: { code: '#[test]', look: '#[test]' },
        often: { code: 'rstest', look: 'rstest', note: 'It adds tables of cases.' },
        run: { code: 'cargo test', look: 'cargo test' },
        find: { code: '#[test]', look: '#[test]' },
      },
    },
  },
  labs: {
    rewrite: {
      code: prog`
fn cost(weight: u32) -> u32 {
    if weight < 500 {
        40
    } else if weight <= 2000 {
        70
    } else {
        100
    }
}

fn check(weight: u32, want: u32) {
    let word = if cost(weight) == want { "ok" } else { "FAIL" };
    println!("{word} {weight}");
}

fn main() {
    check(100, 40);
    check(500, 40);
    check(3000, 100);
}
`,
      out: 'ok 100\nFAIL 500\nok 3000\n',
    },
    five: {
      code: prog`
fn cost(weight: u32) -> u32 {
    if weight < 500 { 40 } else { 70 }
}

fn main() {
    let tests = [(1, 40), (250, 40), (499, 40), (501, 70), (900, 70)];
    let mut failed = 0;
    for (weight, want) in tests {
        if cost(weight) != want {
            failed += 1;
        }
    }
    println!("failed: {failed}");
}
`,
      out: 'failed: 0\n',
    },
    zero: {
      code: prog`
fn plural(n: u32, word: &str) -> String {
    let ending = if n > 1 { "s" } else { "" };
    format!("{n} {word}{ending}")
}

fn main() {
    println!("{}", plural(3, "pen"));
    println!("{}", plural(1, "pen"));
    println!("{}", plural(0, "pen"));
}
`,
      out: '3 pens\n1 pen\n0 pen\n',
    },
    again: {
      code: prog`
fn test_total(cart: &mut Vec<i32>) {
    cart.push(40);
    cart.push(20);
    let total: i32 = cart.iter().sum();
    println!("total {total}");
}

fn main() {
    let mut cart = Vec::new();
    test_total(&mut cart);
    test_total(&mut cart);
}
`,
      out: 'total 60\ntotal 120\n',
    },
    runner: {
      code: prog`
fn cost(weight: u32) -> u32 {
    if weight <= 500 {
        40
    } else if weight < 2000 {
        70
    } else {
        100
    }
}

fn main() {
    let tests = [(100, 40), (2000, 70), (3000, 100)];
    let mut passed = 0;
    for (weight, want) in tests {
        if cost(weight) == want {
            passed += 1;
        } else {
            println!("FAIL {weight}");
        }
    }
    println!("{passed} of {} passed", tests.len());
}
`,
      out: 'FAIL 2000\n2 of 3 passed\n',
    },
  },
  breaks: {
    fail: {
      code: prog`
fn cost(weight: u32) -> u32 {
    if weight <= 500 {
        40
    } else if weight < 2000 {
        70
    } else {
        100
    }
}

fn main() {
    assert_eq!(cost(2000), 70, "2000 g is still medium");
    println!("all fine");
}
`,
      line: 4,
      kind: 'runtime',
      shows: 'thread \'main\' panicked at main.rs:12:5:\nassertion `left == right` failed: 2000 g is still medium\n  left: 100\n right: 70\n',
      match: '2000 g is still medium',
      why: 'The test is right: 2000 belongs to the medium parcels. Left is what the program gave, right is what you want. `<` leaves 2000 out, `<=` takes it in.',
      fix: prog`
fn cost(weight: u32) -> u32 {
    if weight <= 500 {
        40
    } else if weight <= 2000 {
        70
    } else {
        100
    }
}

fn main() {
    assert_eq!(cost(2000), 70, "2000 g is still medium");
    println!("all fine");
}
`,
      out: 'all fine\n',
    },
    empty: {
      code: prog`
fn show(marks: &[usize]) {
    let sum: usize = marks.iter().sum();
    println!("average {}", sum / marks.len());
}

fn main() {
    show(&[80, 90]);
    show(&[]);
}
`,
      line: 3,
      kind: 'runtime',
      shows: 'average 85\nthread \'main\' panicked at main.rs:3:5:\nattempt to divide by zero\n',
      match: 'attempt to divide by zero',
      why: 'With no marks it divides by 0. The empty list is an edge, and no test had asked for it. The repair says so instead of making up a mark.',
      fix: prog`
fn show(marks: &[usize]) {
    let sum: usize = marks.iter().sum();
    if marks.is_empty() {
        println!("no marks");
        return;
    }
    println!("average {}", sum / marks.len());
}

fn main() {
    show(&[80, 90]);
    show(&[]);
}
`,
      out: 'average 85\nno marks\n',
    },
    self: {
      code: prog`
fn plural(n: u32, word: &str) -> String {
    format!("{n} {word}s")
}

fn main() {
    let got = plural(1, "pen");
    let want = plural(1, "pen");
    if got == want {
        println!("ok");
    } else {
        println!("FAIL: {got}, not {want}");
    }
}
`,
      line: 7,
      kind: 'wrong',
      shows: 'ok\n',
      why: 'The function is compared with itself, so it always agrees. Write the answer you want by hand, and the test can see the mistake.',
      fix: prog`
fn plural(n: u32, word: &str) -> String {
    format!("{n} {word}s")
}

fn main() {
    let got = plural(1, "pen");
    let want = "1 pen";
    if got == want {
        println!("ok");
    } else {
        println!("FAIL: {got}, not {want}");
    }
}
`,
      out: 'FAIL: 1 pens, not 1 pen\n',
    },
  },
  arrange: {
    around: {
      before: 'fn main() {\n    let limits = [500, 2000];',
      lines: ['    for limit in limits {', '        for step in {{-1|0}}..=1 {', '            println!("{}", {{limit + step|limit * step}});'],
      after: '        }\n    }\n}',
      out: '499\n500\n501\n1999\n2000\n2001\n',
    },
    aaa: {
      before: 'fn main() {',
      lines: [
        '    let mut cart: Vec<usize> = vec!{{[]|[60]}};',
        '    cart.push(40);',
        '    cart.push(20);',
        '    let total = {{cart.iter().sum::<usize>()|cart.len()}};',
        '    println!("{}", if total == 60 { "ok" } else { "FAIL" });',
      ],
      after: '}',
      out: 'ok\n',
      free: [[1, 2]],
    },
  },
  makes: {
    changed: {
      starter: prog`
use std::io::read_to_string;

fn main() {
    let text = read_to_string(std::io::stdin()).unwrap();
    let numbers: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();

    // your code here
    println!("{}", numbers.len());
}
`,
      idiom: '`numbers.chunks(2).filter(|p| p[0] != p[1]).count()` counts without a variable that changes.',
    },
    differ: {
      starter: prog`
use std::io::read_to_string;

fn slow(mut n: u32) -> u32 {
    let mut digits = 1;
    while n >= 10 {
        n /= 10;
        digits += 1;
    }
    digits
}

fn quick(n: u32) -> u32 {
    match n {
        0..=9 => 1,
        10..=99 => 2,
        100..=1000 => 3,
        _ => 4,
    }
}

fn main() {
    let text = read_to_string(std::io::stdin()).unwrap();
    let top: u32 = text.trim().parse().unwrap();
    // your code here
    println!("{}", slow(top) + quick(top));
}
`,
      idiom: '`(0..=top).find(|&n| slow(n) != quick(n))` gives the first one, or `None`.',
    },
    ago: {
      starter: 'use std::io::read_to_string;\n\nfn ago(minutes: u32) -> String {\n    let _ = minutes;\n    "just now".to_string() // your code here\n}\n\nfn main() {\n    let text = read_to_string(std::io::stdin()).unwrap();\n    for word in text.split_whitespace() {\n        println!("{}", ago(word.parse().unwrap()));\n    }\n}\n',
      idiom: 'A `match minutes` with `0`, `1..=59` and `_` makes the compiler check that no case is left out.',
    },
    carts: {
      starter: 'use std::io::read_to_string;\n\nfn main() {\n    let text = read_to_string(std::io::stdin()).unwrap();\n    for word in text.split_whitespace() {\n        let _ = word; // your code here: word.parse::<i32>() makes a number\n    }\n}\n',
      idiom: 'A `match` on the word, as here: each kind of word is one line.',
    },
    report: {
      starter: 'use std::io::read_to_string;\n\nfn main() {\n    let text = read_to_string(std::io::stdin()).unwrap();\n    let words: Vec<&str> = text.split_whitespace().collect();\n\n    // your code here\n    println!("{}", words.len());\n}\n',
      idiom: '`std::process::exit(1)` at the end, when a test failed, tells the next program about it.',
    },
  },
  projects: {
    tool: {
      files: [
        { name: 'prices.rs', code: prog`
pub fn cost(weight: u32) -> u32 {
    if weight < 500 {
        40
    } else if weight <= 2000 {
        70
    } else {
        100
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn small() {
        assert_eq!(cost(100), 40);
    }

    #[test]
    fn edge() {
        assert_eq!(cost(500), 40);
    }

    #[test]
    fn large() {
        assert_eq!(cost(3000), 100);
    }
}
` },
      ],
      run: [
        { cmd: 'rustc --test prices.rs', out: '' },
        { cmd: './prices', out: '\nrunning 3 tests\n…\n---- tests::edge stdout ----\n\nthread \'tests::edge\'… panicked at prices.rs:22:9:\nassertion `left == right` failed\n  left: 70\n right: 40\n…\ntest result: FAILED. 2 passed; 1 failed; …\n…\n', fails: true },
      ],
    },
  },
}
export default pack
