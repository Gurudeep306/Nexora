import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-mem-stack': prog`
fn square(n: i32) -> i32 {       // @squareIn
    let s = n * n;               // @squareRun
    s                            // @squareOut
}
fn cube(n: i32) -> i32 {         // @cubeIn
    let c = n * n * n;           // @cubeRun
    c                            // @cubeOut
}
// in main
let x = square(a);               // @start
let y = cube(a);
println!("{}", x + y);           // @done`,
    'pl-mem-heap': prog`
fn squares(n: i32) -> Vec<i32> { // @call
    let mut xs = Vec::new();     // @alloc
    for i in 0..n {
        xs.push(i * i);          // @fill
    }
    xs                           // @ret
}
fn main() {
    let s = squares(n);          // @start
    let last = s.len() - 1;
    println!("{}", s[last]);     // @use
}                                // @free`,
    'pl-mem-copy': prog`
let a = vec![1, 2, 3];           // @start
let mut b = a;                   // @copy
b[0] = x;                        // @change
println!("{}", b[0]);            // @read`,
    'pl-mem-free': prog`
fn work(r: i32) {
    let xs = vec![r, r];         // @make
    println!("{}", xs[0]);
}                                // @end
// in main
for r in 1..=rounds {            // @start
    work(r);
}
// the program goes on           // @done`,
    'pl-mem-depth': prog`
fn sum(n: i32) -> i32 {          // @call,full
    if n == 0 { return 0; }      // @base
    n + sum(n - 1)               // @ret
}
// in main
println!("{}", sum(n));          // @start,done`,
  },
  syntax: {
    stack: [
      'fn square(',
      ['n: i32', 'one slot in this call’s frame'],
      ') -> i32 {\n    ',
      ['let s', 'one more slot in the frame'],
      ' = n * n;\n    ',
      ['s', 'hands the value back; the frame ends'],
      '\n}',
    ],
    heap: [
      'let mut ',
      ['xs', 'in the frame: an arrow and two sizes'],
      ' = ',
      ['vec!', 'makes the block on the heap'],
      '[',
      ['0', 'what each place holds at first'],
      '; ',
      ['n', 'how many places'],
      '];',
    ],
    objects: [
      'let c = ',
      ['a.clone()', 'a new list with the same numbers'],
      ';\nlet b = ',
      ['a', 'the block moves to b; a is over'],
      ';',
    ],
    cleanup: [
      ['{', 'a room opens'],
      '\n    let ',
      ['xs', 'the owner of the block'],
      ' = vec![0; 1000];\n',
      ['}', 'xs ends here, and its block is freed'],
    ],
    depth: [
      'if n == 0 { ',
      ['return 0;', 'the stop: no further call'],
      ' }\n',
      ['n +', 'still to do, so this frame waits'],
      ' ',
      ['sum(n - 1)', 'one more frame'],
    ],
  },
  bridge: {
    stack: {
      code: prog`
let total: i32;
total = 0;
println!("{total}");`,
      rows: {
        make: { code: 'let total: i32;', look: 'let name: type' },
        read: { code: 'println!("{total}")', look: 'read', means: 'refused', note: 'Refused: used binding isn’t initialized.' },
      },
    },
    heap: {
      code: prog`
let n = 3;
let mut xs = vec![0; n];
xs[0] = 5;
println!("{}", xs[0]);`,
      rows: {
        make: { code: 'vec![0; n]', look: 'vec!' },
        fresh: { code: '0', look: 'zeros', note: 'Whatever you write before the semicolon.' },
        back: { code: 'nothing to write', look: 'nothing', note: 'xs frees its block when its room closes.' },
      },
    },
    objects: {
      code: prog`
let a = vec![1, 2, 3];
let c = a.clone();
let mut b = a;
b[0] = 9;`,
      rows: {
        assign: { code: 'b = a', look: 'b = a', means: 'moves', note: 'The list moves. a may not be used again.' },
        copy: { code: 'a.clone()', look: 'clone()' },
        same: { none: true, instead: 'Two owners of one block cannot exist.' },
      },
    },
    cleanup: {
      code: prog`
fn work() {
    let xs = vec![1, 2, 3];
    println!("{}", xs[0]);
}`,
      rows: {
        who: { code: 'its owner, xs', look: 'the owner' },
        when: { code: 'at the closing brace', look: 'closing brace' },
        early: { code: 'drop(xs);', look: 'drop' },
      },
    },
    depth: {
      code: prog`
fn sum(n: i32) -> i32 {
    if n == 0 {
        return 0;
    }
    n + sum(n - 1)
}`,
      rows: {
        says: { code: 'has overflowed its stack', look: 'has overflowed' },
        room: { code: '8 MB', look: '8 MB', note: 'The main thread on Linux. 2 MB for new threads.' },
        catch: { none: true, instead: 'The program is ended. Prevent it with a loop.' },
      },
    },
  },
  labs: {
    stack: {
      code: prog`
fn half(n: i32) -> i32 {
    println!("half in");
    let r = n / 2;
    println!("half out");
    r
}

fn quarter(n: i32) -> i32 {
    println!("quarter in");
    let r = half(half(n));
    println!("quarter out");
    r
}

fn main() {
    println!("{}", quarter(12));
}
`,
      out: 'quarter in\nhalf in\nhalf out\nhalf in\nhalf out\nquarter out\n3\n',
    },
    heap: {
      code: prog`
fn squares(n: i32) -> Vec<i32> {
    let mut xs = Vec::new();
    for i in 0..n {
        xs.push(i * i);
    }
    xs
}

fn main() {
    let mut s = squares(4);
    let t = squares(3);
    s[0] = 100;
    println!("{} {} {} {}", s[0], s[1], s[2], s[3]);
    println!("{} {} {}", t[0], t[1], t[2]);
}
`,
      out: '100 1 4 9\n0 1 4\n',
    },
    objects: {
      code: prog`
fn show(xs: &[i32]) {
    println!("{} {} {}", xs[0], xs[1], xs[2]);
}

fn main() {
    let mut a = vec![1, 2, 3];
    let mut c = a.clone();    // a second list
    let b = &mut a;           // borrows a: the same list
    b[0] = 9;
    c[1] = 7;
    show(b);
    show(&a);
    show(&c);
}
`,
      out: '9 2 3\n9 2 3\n1 7 3\n',
      ask: { q: 'b borrows a, c is a clone of a. b[0] becomes 9, c[1] becomes 7. What does the second line, a, print?', why: 'b borrows the list of a, so the 9 is in a. c is a list of its own, so the 7 stays there.' },
    },
    cleanup: {
      code: prog`
fn main() {
    let mut kept = Vec::new();
    for round in 1..=4 {
        let block = vec![round; 1000];
        if round % 2 == 0 {
            kept.push(block); // kept is the new owner
        }
    } // a block that did not move is freed here
    println!("{}", kept.len());
}
`,
      out: '2\n',
      ask: { why: 'kept took over the blocks of rounds 2 and 4. The other two were freed at the closing brace.' },
    },
    depth: {
      code: prog`
fn steps(n: i32) -> i32 {
    if n == 1 {
        return 1;
    }
    1 + steps(n / 2)
}

fn main() {
    println!("{}", steps(1_000_000));
}
`,
      out: '20\n',
    },
  },
  breaks: {
    stack: {
      code: prog`
fn make() -> &'static i32 {
    let n = 42;
    &n
}

fn main() {
    println!("{}", make());
}
`,
      kind: 'compile',
      line: [3, 1],
      shows: 'error[E0515]: cannot return reference to local variable `n`',
      match: 'cannot return reference to local variable',
      why: 'n is gone when make returns, so a reference to it would lead nowhere. Rust refuses to build it.',
      fix: prog`
fn make() -> i32 {
    let n = 42;
    n // the value itself
}

fn main() {
    println!("{}", make());
}
`,
      out: '42\n',
    },
    heap: {
      code: prog`
fn main() {
    let mut xs: Vec<i32> = Vec::new();
    xs[0] = 5;
    println!("{}", xs[0]);
}
`,
      kind: 'runtime',
      line: [2, 3],
      shows: "thread 'main' panicked at main.rs:3:7:\nindex out of bounds: the len is 0 but the index is 0",
      match: 'index out of bounds: the len is 0 but the index is 0',
      why: 'xs is empty and has no block yet. There is no place 0 to write to.',
      fix: prog`
fn main() {
    let mut xs: Vec<i32> = vec![0; 3];
    xs[0] = 5;
    println!("{}", xs[0]);
}
`,
      out: '5\n',
    },
    objects: {
      code: prog`
fn main() {
    let a = vec![1, 2, 3];
    let mut b = a;
    b[0] = 9;
    println!("{} {}", a[0], b[0]);
}
`,
      kind: 'compile',
      line: 3,
      shows: 'error[E0382]: borrow of moved value: `a`',
      match: 'borrow of moved value: `a`',
      why: 'The list moved from a to b, so a has nothing left to read. Clone it if you want two.',
      fix: prog`
fn main() {
    let a = vec![1, 2, 3];
    let mut b = a.clone();
    b[0] = 9;
    println!("{} {}", a[0], b[0]);
}
`,
      out: '1 9\n',
    },
    cleanup: {
      code: prog`
fn main() {
    let a = vec![1, 2, 3];
    drop(a);
    drop(a);
    println!("done");
}
`,
      kind: 'compile',
      line: [4, 3],
      shows: 'error[E0382]: use of moved value: `a`',
      match: 'use of moved value: `a`',
      why: 'drop takes the list and frees it. a has nothing to give a second time, so Rust refuses.',
      fix: prog`
fn main() {
    let a = vec![1, 2, 3];
    drop(a);
    println!("done");
}
`,
      out: 'done\n',
    },
    depth: {
      code: prog`
fn countdown(n: i32) -> String {
    if n == 0 {
        return String::from("go");
    }
    format!("{n} {}", countdown(n - 2))
}

fn main() {
    println!("{}", countdown(5));
}
`,
      kind: 'runtime',
      line: [2, 5],
      shows: "thread 'main' has overflowed its stack\nfatal runtime error: stack overflow, aborting",
      match: 'has overflowed its stack',
      why: '5, 3, 1, −1, −3: the test for 0 is jumped over, so the calls never stop.',
      fix: prog`
fn countdown(n: i32) -> String {
    if n <= 0 {
        return String::from("go");
    }
    format!("{n} {}", countdown(n - 2))
}

fn main() {
    println!("{}", countdown(5));
}
`,
      out: '5 3 1 go\n',
    },
  },
  arrange: {
    own: {
      before: prog`
fn main() {`,
      lines: [
        '    let a = vec![1, 2, 3];',
        '    let mut b = {{a.clone()|a}};',
        '    b[0] = 9;',
        '    println!("{a:?}");',
        '    println!("{b:?}");',
      ],
      after: prog`
}
`,
      free: [[2, 3]],
      out: '[1, 2, 3]\n[9, 2, 3]\n',
    },
    doubles: {
      lines: [
        'fn doubles(n: i32) -> Vec<i32> {',
        '    let mut xs = Vec::new();',
        '    for i in {{1..=n|1..n}} {',
        '        xs.push({{i * 2|i|n}});',
        '    }',
        '    {{xs|n}}',
        '}',
      ],
      after: prog`

fn main() {
    println!("{:?}", doubles(3));
}
`,
      out: '[2, 4, 6]\n',
    },
  },
  makes: {
    digits: {
      idiom: '`mut n` in the parameter list: the copy of n is yours to change.',
      starter: prog`
fn digit_sum(n: u32) -> u32 {
    // add the digits of n (write mut n to change it)
    n
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for word in text.split_whitespace().skip(1) {
        println!("{}", digit_sum(word.parse().unwrap()));
    }
}
`,
    },
    remember: {
      idiom: '`VecDeque` has `pop_front()`, so nothing has to move up.',
      starter: prog`
fn remember(held: &mut Vec<Vec<i32>>, number: i32) {
    let page = vec![number; 1000];
    held.push(page);
    // more than three? let the oldest go
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut held = Vec::new();
    for word in text.split_whitespace().skip(1) {
        remember(&mut held, word.parse().unwrap());
    }
    for page in &held {
        print!("{} ", page[0]);
    }
    println!();
}
`,
    },
    countdown: {
      idiom: '`(1..=n).rev().collect()` builds the same Vec.',
      starter: prog`
fn countdown(n: usize) -> Vec<usize> {
    let xs = vec![0; n];
    // fill xs with n, n - 1, ..., 1
    xs
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: usize = line.trim().parse().unwrap();
    for x in countdown(n) {
        print!("{x} ");
    }
    println!();
}
`,
    },
    raised: {
      idiom: '`marks.iter().map(|m| m + 10).collect()` builds the new Vec.',
      starter: prog`
fn raised(marks: &mut Vec<i32>) -> Vec<i32> {
    // this changes the old list; make a new one instead
    for m in marks.iter_mut() {
        *m += 10;
    }
    marks.clone()
}

fn show(xs: &[i32]) {
    for x in xs {
        print!("{x} ");
    }
    println!();
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut marks: Vec<i32> = text.split_whitespace().skip(1).map(|word| word.parse().unwrap()).collect();
    let fresh = raised(&mut marks);
    show(&marks);
    show(&fresh);
}
`,
    },
    fits: {
      idiom: '`/` between two whole numbers drops the rest, and that is just what you need here.',
      starter: prog`
fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: Vec<u32> = line.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (stack, frame, calls) = (n[0], n[1], n[2]);
    let fit = 0;  // how many frames fit?
    println!("{fit}");
    println!("fits");  // or too deep?
}
`,
    },
  },
  questions: {
    'mem-dep-catch': { answer: 2, miss: ['This is no panic. Nothing can catch it.', 'No call is ever skipped quietly.', ''], explain: 'The program is ended on the spot. So the depth has to be right from the start, or you write a loop.' },
    'mem-cln-after': { title: 'Using it too late', prompt: 'A program calls `drop(a)` and then reads `a[0]`. What happens?', options: ['It reads the old number', 'It reads 0', 'The compiler refuses it', 'It stops while running'], answer: 2, miss: ['It would, if it were allowed to run.', 'Nobody clears a block when it is freed.', '', 'It never gets that far.'], explain: 'drop takes a away from you, so the name can’t be used any more. The mistake is found before the program runs.' },
    'mem-cln-match': { prompt: 'A Vec is a local variable, and nobody has moved it. When is its block freed?', options: ['When you call free', 'At the closing brace of its owner', 'When a collector next runs', 'Only when the program ends'], miss: ['The compiler puts that in for you.', '', 'Rust has no collector.', 'Then every call would leave a block behind.'], explain: 'The room ends, the owner goes, and it takes its block along.' },
    'mem-obj-which': { title: 'What happens to a?', prompt: 'a is a Vec of three numbers. What does `let b = a;` do?', options: ['It copies every number', 'It hands the list to b, and a can’t be used any more', 'It makes b an empty list', 'It lets both names lead to one list'], miss: ['For that you have to write `a.clone()`.', '', 'b has the three numbers now.', 'Two owners of one list are not allowed.'], explain: 'The list has one owner, and now that is b. This is called a move.' },
    'mem-heap-who': { answer: 1, miss: ['You never have to. The compiler puts that in for you.', '', 'Nothing runs beside your program to look for old blocks.', 'Only an Rc counts. A Vec or a Box is the only owner.'], explain: 'Every block has one owner. When the owner’s room ends, the block goes back.' },
    'mem-stk-local': { code: prog`
fn tick() -> i32 {
    let mut n = 10;
    n += 1;
    n
}

// in main
println!("{} {} {}", tick(), tick(), tick());` },
    'mem-obj-out': { code: prog`
let a = vec![1, 2, 3];
let mut b = a.clone();
b[0] = 8;
println!("{}", a[0]);`, answer: 1, explain: 'clone makes a second list. The 8 goes into the clone, and a keeps its 1.' },
    'mem-obj-copy': { miss: ['That moves the list. a can’t be used any more.', 'That only borrows it.', ''], options: ['`let b = a;`', '`let b = &a;`', '`let b = a.clone();`'], answer: 2, explain: 'clone copies the numbers into a new block. `b = a` moves the list, and `&a` only borrows it.' },
  },
}
export default pack
