import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rec-fact': prog`
fn fact(n: u32) -> u32 {
    if n <= 1 { return 1; }      // @base
    let rest = fact(n - 1);      // @call,ret
    n * rest                     // @give
}
// in main
println!("{}", fact({=n}));      // @start,done`,
    'pl-rec-sum': prog`
fn total(xs: &[i32]) -> i32 {
    if xs.is_empty() { return 0; } // @base
    let rest = total(&xs[1..]);  // @call,ret
    xs[0] + rest                 // @give
}
// in main
println!("{}", total(&xs));      // @start,done`,
    'pl-rec-order': prog`
fn steps(n: u32) {
    if n == 0 { return; }        // @base
    println!("down {n}");        // @before
    steps(n - 1);
    println!("up {n}");          // @after
}
// in main
steps({=n});                     // @start,done`,
    'pl-rec-fib': prog`
fn fib(n: u32) -> u32 {
    if n < 2 { return n; }       // @base
    fib(n - 1)                   // @call
        + fib(n - 2)             // @ret
}
// in main
println!("{}", fib({=n}));       // @start,done`,
    'pl-rec-depth': prog`
fn up_to(n: u32) -> u32 {
    if n == 0 { return 0; }      // @base
    n + up_to(n - 1)             // @call,full
}

let mut total = 0;               // @loop
for k in 1..={=n} {
    total += k;                  // @add
}
println!("{total}");             // @done`,
  },
  syntax: {
    basics: [
      'fn fact(n: u32) -> u32 {\n    ',
      ['if n <= 1 { return 1; }', 'the smallest problem, answered at once'],
      '\n    ',
      ['n *', 'this call\'s own small part'],
      ' ',
      ['fact(n - 1)', 'the same question, one step smaller'],
      '\n}',
    ],
    thinking: [
      ['xs[0]', 'the first number'],
      ' + total(',
      ['&xs[1..]', 'everything but the first, only borrowed'],
      ')',
    ],
    order: [
      ['println!("down {n}");', 'runs on the way down'],
      '\n',
      ['steps(n - 1);', 'everything smaller happens here'],
      '\n',
      ['println!("up {n}");', 'runs on the way back up'],
    ],
    tree: [
      'if ',
      ['n < 2', 'two smallest problems: 0 and 1'],
      ' { return n; }\n',
      ['fib(n - 1)', 'runs to its very end first'],
      ' + ',
      ['fib(n - 2)', 'starts only after that'],
    ],
    limits: [
      'let mut ',
      ['total = 0', 'one box, instead of one per call'],
      ';\nfor k in ',
      ['1..=n', 'its end takes the base case\'s place'],
      ' {\n    ',
      ['total += k;', 'the waiting work, done at once'],
      '\n}',
    ],
  },
  bridge: {
    basics: {
      code: prog`
fn fact(n: u32) -> u32 {
    if n <= 1 {
        return 1;
    }
    n * fact(n - 1)
}`,
      rows: {
        stop: { code: 'if n <= 1 { return 1; }', look: 'if … { return }' },
        call: { code: 'fact(n - 1)', look: 'fact(n - 1)' },
        types: { code: 'fn fact(n: u32) -> u32', look: '-> u32' },
      },
    },
    thinking: {
      code: prog`
fn total(xs: &[i32]) -> i32 {
    if xs.is_empty() {
        return 0;
    }
    xs[0] + total(&xs[1..])
}`,
      rows: {
        empty: { code: 'xs.is_empty()', look: 'xs.is_empty()' },
        rest: { code: '&xs[1..]', look: '&xs[1..]', means: 'shares', note: 'The same numbers, seen from the second one.' },
      },
    },
    order: {
      code: prog`
fn steps(n: u32) {
    if n == 0 {
        return;
    }
    print!("{n} ");
    steps(n - 1);
    print!("{n} ");
}`,
      rows: {
        early: { code: 'return;', look: 'return;' },
        line: { code: 'print!("{n} ");', look: 'print!', note: 'print!, not println!.' },
      },
    },
    tree: {
      code: prog`
fn fib(n: u32, memo: &mut HashMap<u32, u64>) -> u64 {
    if n < 2 { return n as u64; }
    if let Some(&answer) = memo.get(&n) { return answer; }
    let answer = fib(n - 1, memo) + fib(n - 2, memo);
    memo.insert(n, answer);
    answer
}`,
      rows: {
        keep: { code: 'HashMap::new()', look: 'HashMap', note: 'Lent to every call with &mut.' },
        seen: { code: 'if let Some(&answer) = memo.get(&n)', look: 'if let Some' },
      },
    },
    limits: {
      code: prog`
let mut total = 0;
for k in 1..=n {
    total += k;
}`,
      rows: {
        full: { code: 'has overflowed its stack', look: 'has overflowed its stack', means: 'stopped', note: 'The program is stopped. The stack is 8 MB on most Linux systems.' },
        loop: { code: 'for k in 1..=n', look: 'for k in 1..=n' },
      },
    },
  },
  labs: {
    basics: {
      code: prog`
fn up_to(n: u32) -> u32 {
    if n == 0 {
        return 0;
    }
    n + up_to(n - 1)
}

fn main() {
    println!("{}", up_to(4));
}
`,
      out: '10\n',
    },
    thinking: {
      code: prog`
fn digit_sum(n: u32) -> u32 {
    if n < 10 {
        return n;
    }
    n % 10 + digit_sum(n / 10)
}

fn main() {
    println!("{}", digit_sum(508));
}
`,
      out: '13\n',
    },
    order: {
      code: prog`
fn show(n: u32) {
    if n == 0 {
        return;
    }
    show(n - 1);
    println!("{n}");
}

fn main() {
    show(3);
}
`,
      out: '1\n2\n3\n',
    },
    tree: {
      code: prog`
fn calls(n: u32) -> u32 {
    if n < 2 {
        return 1;
    }
    1 + calls(n - 1) + calls(n - 2)
}

fn main() {
    println!("{}", calls(5));
}
`,
      out: '15\n',
    },
    limits: {
      code: prog`
fn halvings(n: u32) -> u32 {
    if n <= 1 {
        return 0;
    }
    1 + halvings(n / 2)
}

fn main() {
    println!("{}", halvings(1_000_000));
}
`,
      out: '19\n',
    },
  },
  breaks: {
    basics: {
      code: prog`
fn fact(n: u32) -> u32 {
    if n == 0 {
        return 0;
    }
    n * fact(n - 1)
}

fn main() {
    println!("{}", fact(4));
}
`,
      kind: 'wrong',
      line: 3,
      shows: '0\n',
      why: 'The last call answers 0, and every call above it multiplies by that. A base case must be the true answer for the smallest problem.',
      fix: prog`
fn fact(n: u32) -> u32 {
    if n == 0 {
        return 1;
    }
    n * fact(n - 1)
}

fn main() {
    println!("{}", fact(4));
}
`,
      out: '24\n',
    },
    thinking: {
      code: prog`
fn digit_sum(n: u32) -> u32 {
    if n < 10 {
        return n;
    }
    digit_sum(n / 10);
    n % 10
}

fn main() {
    println!("{}", digit_sum(508));
}
`,
      kind: 'wrong',
      line: [5, 6],
      shows: '8\n',
      why: 'The inner call did hand back an answer, and nobody took it. Its result has to be added.',
      fix: prog`
fn digit_sum(n: u32) -> u32 {
    if n < 10 {
        return n;
    }
    n % 10 + digit_sum(n / 10)
}

fn main() {
    println!("{}", digit_sum(508));
}
`,
      out: '13\n',
    },
    order: {
      code: prog`
fn countdown(n: u32) {
    if n == 0 {
        return;
    }
    countdown(n - 1);
    println!("{n}");
}

fn main() {
    countdown(3);
}
`,
      kind: 'wrong',
      line: [5, 6],
      shows: '1\n2\n3\n',
      why: 'Printing waits until the smaller countdown is over. Print first, then call.',
      fix: prog`
fn countdown(n: u32) {
    if n == 0 {
        return;
    }
    println!("{n}");
    countdown(n - 1);
}

fn main() {
    countdown(3);
}
`,
      out: '3\n2\n1\n',
    },
    tree: {
      code: prog`
use std::collections::HashMap;

fn fib(n: u32, calls: &mut u32) -> u32 {
    let mut memo = HashMap::new();
    *calls += 1;
    if n < 2 { return n; }
    if let Some(&answer) = memo.get(&n) { return answer; }
    let answer = fib(n - 1, calls) + fib(n - 2, calls);
    memo.insert(n, answer);
    answer
}

fn main() {
    let mut calls = 0;
    println!("{}", fib(20, &mut calls));
    println!("{calls} calls");
}
`,
      kind: 'wrong',
      line: 4,
      shows: '6765\n21891 calls\n',
      why: 'Every call makes a new, empty memo. To be remembered, answers must live outside the call.',
      fix: prog`
use std::collections::HashMap;

fn fib(n: u32, memo: &mut HashMap<u32, u32>, calls: &mut u32) -> u32 {
    *calls += 1;
    if n < 2 { return n; }
    if let Some(&answer) = memo.get(&n) { return answer; }
    let answer = fib(n - 1, memo, calls) + fib(n - 2, memo, calls);
    memo.insert(n, answer);
    answer
}

fn main() {
    let mut calls = 0;
    println!("{}", fib(20, &mut HashMap::new(), &mut calls));
    println!("{calls} calls");
}
`,
      out: '6765\n39 calls\n',
    },
    limits: {
      code: prog`
fn pairs(n: i32) -> String {
    if n == 0 {
        return String::new();
    }
    format!("*{}", pairs(n - 2))
}

fn main() {
    println!("{}", pairs(7).len());
}
`,
      kind: 'runtime',
      line: 2,
      shows: 'thread \'main\' has overflowed its stack\nfatal runtime error: stack overflow, aborting',
      match: 'has overflowed its stack',
      why: '7, 5, 3, 1, −1 and on: it jumps over 0. A base case has to catch every way down.',
      fix: prog`
fn pairs(n: i32) -> String {
    if n < 2 {
        return String::new();
    }
    format!("*{}", pairs(n - 2))
}

fn main() {
    println!("{}", pairs(7).len());
}
`,
      out: '3\n',
    },
  },
  arrange: {
    gcd: {
      lines: [
        'fn gcd(a: u32, b: u32) -> u32 {',
        '    if b == 0 { return a; }',
        '    gcd({{b, a % b|b % a, a|a, a % b}})',
        '}',
      ],
      after: prog`
fn main() {
    println!("{}", gcd(12, 18));
}
`,
      out: '6\n',
    },
    binary: {
      lines: [
        'fn binary(n: u32) {',
        '    if n >= 2 { binary({{n / 2|n - 1|n % 2}}); }',
        '    print!("{}", n % 2);',
        '}',
      ],
      after: prog`
fn main() {
    binary(6);
    println!();
}
`,
      out: '110\n',
    },
  },
  makes: {
    power: {
      starter: prog`
fn power(b: i32, e: i32) -> i32 {
    if e == 0 {
        return 1;
    }
    b
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let nums: Vec<i32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    println!("{}", power(nums[0], nums[1]));
}
`,
      idiom: '`b.pow(e)`, with e as a `u32`.',
    },
    digits: {
      starter: prog`
fn digits(n: u32) -> u32 {
    if n < 10 {
        return 1;
    }
    digits(n / 10)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    println!("{}", digits(line.trim().parse().unwrap()));
}
`,
      idiom: '`n.to_string().len()`, or `n.ilog10() + 1` for n above 0.',
    },
    there: {
      starter: prog`
fn there_and_back(n: u32) {
    println!("{n}");
    if n == 1 {
        return;
    }
    there_and_back(n - 1);
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    there_and_back(line.trim().parse().unwrap());
}
`,
      idiom: '`for k in (1..=n).rev().chain(2..=n)` is the loop version.',
    },
    climb: {
      starter: prog`
fn climb(n: u32) -> u32 {
    if n <= 1 {
        return 1;
    }
    climb(n - 1)
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    println!("{}", climb(line.trim().parse().unwrap()));
}
`,
      idiom: 'For n = 40 this is slow. Two variables in a loop answer at once.',
    },
    loop: {
      starter: prog`
// if n is 0: 0, else n + up_to(n - 1)
fn up_to(n: u64) -> u64 {
    let mut total = 0;
    total += n;
    total
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    println!("{}", up_to(line.trim().parse().unwrap()));
}
`,
      idiom: '`(1..=n).sum()` is what everyone writes.',
    },
  },
  questions: {
    'rc-ord-out': { code: prog`
fn p(n: u32) {
    if n == 0 { return; }
    p(n - 1);
    print!("{n} ");
}

p(4);` },
    'rc-bas-out': { code: prog`
fn f(n: u32) -> u32 {
    if n == 0 { return 0; }
    2 + f(n - 1)
}` },
    'rc-lim-python': { answer: 0, explain: 'Rust notices and stops the program at once. That cannot be caught.' },
  },
}
export default pack
