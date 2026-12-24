import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Arrays and Vec. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-arr-index': prog`
// a: the numbers in the picture   @start
println!("{}", a[i]);          // @where,read
// the next line                  @after
`,
    'pl-arr-bounds': prog`
let a = [3, 1, 4, 1, 5];       // @start
println!("{}", a[i]);          // @ask,read,stop
`,
    'pl-arr-insert': prog`
// xs: the list in the picture   @start
xs.insert(at, 15);             // @shift,put
println!("{xs:?}");            // @after
`,
    'pl-arr-grow': prog`
let mut xs =
    Vec::with_capacity(4);         // @start
for x in 1..=n {
    // full? a bigger block       @full,bigger,copy,free
    xs.push(x);                // @push
}
println!("{}", xs.len());      // @after
`,
  },
  syntax: {
    fixed: [
      ['let mut', 'mut, because an item will change'],
      ' a = ',
      ['[3, 1, 4, 1, 5]', 'an array: five items, for ever'],
      ';\n',
      ['a[2]', 'the third item: positions start at 0'],
      ' = ',
      ['9', 'the 4 is replaced; nothing moves'],
      ';\nprintln!("{} {}", ',
      ['a.len()', 'how many items: 5'],
      ', ',
      ['a[a.len() - 1]', 'the last item'],
      ');',
    ],
    safe: [
      'match ',
      ['a.get(i)', 'asks politely: there may be no such item'],
      ' {\n    ',
      ['Some(x)', 'there is one, and x is it'],
      ' => println!("{x}"),\n    ',
      ['None', 'there is none, and nothing broke'],
      ' => println!("no item {i}"),\n}',
    ],
    ops: [
      'let mut xs = ',
      ['Vec::new()', 'an empty list that can grow'],
      ';\n',
      ['xs.push(20);', 'add at the end'],
      '\n',
      ['xs.insert(0, 10);', 'put 10 at position 0; the rest move right'],
      '\n',
      ['xs.remove(0);', 'take out position 0; the rest move left'],
      '\n',
      ['xs.pop();', 'take out the last one, if there is one'],
    ],
    reserve: [
      'let mut xs = ',
      ['Vec::with_capacity(', 'an empty list, with its room ready'],
      ['1000', 'room for 1000'],
      ');\n',
      ['xs.push(7);', 'goes into place 0 and moves nothing'],
      '\n',
      ['xs.capacity()', 'how many fit: at least 1000'],
    ],
  },
  bridge: {
    fixed: {
      code: 'let mut a = [3, 1, 4, 1, 5];\na[2] = 9;\nprintln!("{}", a.len());',
      rows: {
        make: { code: 'let mut a = [3, 1, 4, 1, 5];', look: '[…]', means: 'fixed', note: 'It never grows. The list that grows is `vec![…]`.' },
        zeros: { code: '[0; 5]', look: '[0;5]', note: 'A semicolon: five zeros. With a comma it is a 0 and a 5.' },
        length: { code: 'a.len()', look: '.len()' },
        last: { code: 'a[a.len() - 1]', look: 'n-1' },
        copy: { code: 'let b = a;', look: '=', means: 'copied', note: 'An array of numbers is copied. A `Vec` **moves**: the old name is gone.' },
      },
    },
    safe: {
      code: 'match a.get(i) {\n    Some(x) => println!("{x}"),\n    None => println!("no item"),\n}',
      rows: {
        past: { code: 'a[5]', look: 'a[5]', means: 'panic', note: 'The program stops: a panic. If the compiler can see it, it does not compile.' },
        minus: { code: 'a[-1]', look: 'a[-1]', means: 'refused', note: 'Does not compile. Positions are `usize`: never below 0.' },
        checked: { code: 'a.get(i)', look: '.get()', note: 'Gives `Some(item)` or `None`.' },
      },
    },
    ops: {
      code: 'let mut xs = Vec::new();\nxs.push(20);\nxs.insert(1, 15);\nxs.remove(1);\nxs.pop();',
      rows: {
        empty: { code: 'Vec::new()', look: 'Vec' },
        add: { code: 'xs.push(20)', look: 'push' },
        insert: { code: 'xs.insert(1, 15)', look: 'insert(,)' },
        remove: { code: 'xs.remove(1)', look: 'remove(1)' },
        pop: { code: 'xs.pop()', look: 'pop()', note: 'Gives `Some(item)`, or `None` from an empty list.' },
        value: { code: 'xs.retain(|&x| x != 7)', look: 'retain', means: 'all', note: 'Keeps what is not 7, so every 7 goes.' },
      },
    },
    reserve: {
      code: 'let mut xs = Vec::with_capacity(1000);',
      rows: {
        see: { code: 'xs.capacity()', look: '.capacity()' },
        ask: { code: 'Vec::with_capacity(1000)', look: 'with_capacity' },
        factor: { code: 'twice the room', look: 'double', note: 'The first block for small items has room for 4.' },
      },
    },
  },
  labs: {
    change: {
      code: prog`
fn main() {
    let mut a = [3, 1, 4, 1, 5];
    a[2] = 9;
    println!("{a:?}");
    println!("length {}", a.len());
    println!("last {}", a[a.len() - 1]);
}
`,
      out: '[3, 1, 9, 1, 5]\nlength 5\nlast 5\n',
    },
    safe: {
      code: prog`
use std::io;

fn main() {
    let a = [3, 1, 4, 1, 5];
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let i: usize = line.trim().parse().unwrap();
    match a.get(i) {
        Some(x) => println!("{x}"),
        None => println!("no item {i}"),
    }
}
`,
      out: 'no item 5\n',
      ask: { why: '5 is not below 5, so `get` answers `None`. The last item is at position 4.' },
    },
    follow: {
      code: prog`
fn main() {
    let mut xs = vec![10, 20, 30];
    xs.insert(1, 15);
    xs.remove(0);
    xs.push(40);
    println!("{xs:?}");
}
`,
      out: '[15, 20, 30, 40]\n',
    },
    copies: {
      code: prog`
fn main() {
    let mut xs = Vec::with_capacity(1);  // room for 1
    let mut copied = 0;
    for x in 0..10 {
        let full = xs.len() == xs.capacity();
        if full {
            copied += xs.len();          // everything moves
        }
        xs.push(x);
        if full {
            println!("room for {}", xs.capacity());
        }
    }
    println!("copied {copied}");
}
`,
      out: 'room for 4\nroom for 8\nroom for 16\ncopied 13\n',
      ask: {
        q: 'This list starts with room for 1. A small Vec then jumps straight to 4, and doubles from there: 8, 16. Ten items are added. How many copies?',
        options: ['10', '13', '45', '100'],
        answer: 1, miss: ['That counts the ten items going in, not the old ones moving.', '', 'That would be a move for every single item. Growing makes moves rare.', 'That is ten times ten. No move copies more than 8.'],
        why: '1 + 4 + 8 = 13. Fewer than two for each item added.',
      },
    },
  },
  breaks: {
    'from-one': {
      code: prog`
fn main() {
    let a = [3, 1, 4, 1, 5];
    let mut total = 0;
    for i in 1..a.len() {
        total += a[i];
    }
    println!("{total}");
}
`,
      line: 4,
      kind: 'wrong',
      shows: '11\n',
      why: 'The count starts at 1, but the first item is at 0. The 3 was never added.',
      fix: prog`
fn main() {
    let a = [3, 1, 4, 1, 5];
    let mut total = 0;
    for i in 0..a.len() {
        total += a[i];
    }
    println!("{total}");
}
`,
      out: '14\n',
    },
    'too-far': {
      code: prog`
fn main() {
    let a = vec![3, 1, 4, 1, 5];
    for i in 0..=a.len() {
        println!("{}", a[i]);
    }
}
`,
      line: 3,
      kind: 'runtime',
      shows: "3\n1\n4\n1\n5\nthread 'main' panicked at main.rs:4:25:\nindex out of bounds: the len is 5 but the index is 5\n",
      match: 'index out of bounds: the len is 5 but the index is 5',
      why: 'The five items were printed first. Then the loop asked for position 5, and there is none.',
      fix: prog`
fn main() {
    let a = vec![3, 1, 4, 1, 5];
    for x in &a {
        println!("{x}");
    }
}
`,
      out: '3\n1\n4\n1\n5\n',
    },
    slip: {
      code: prog`
fn main() {
    let xs = vec![1, 2, 3];
    xs.push(4);
    println!("{xs:?}");
}
`,
      line: 2,
      kind: 'compile',
      shows: 'error[E0596]: cannot borrow `xs` as mutable, as it is not declared as mutable\n --> main.rs:3:5\n  |\n3 |     xs.push(4);\n  |     ^^ cannot borrow as mutable\n  |\nhelp: consider changing this to be mutable\n  |\n2 |     let mut xs = vec![1, 2, 3];\n  |         +++\n',
      match: 'cannot borrow `xs` as mutable, as it is not declared as mutable',
      why: 'A list may only grow when its name is `mut`. The last lines of the message show the fix.',
      fix: prog`
fn main() {
    let mut xs = vec![1, 2, 3];
    xs.push(4);
    println!("{xs:?}");
}
`,
      out: '[1, 2, 3, 4]\n',
    },
    'one-more': {
      code: prog`
fn main() {
    let (mut length, mut capacity, mut copied) = (0, 1, 0);
    for _ in 0..100 {
        if length == capacity {
            copied += length;
            capacity += 1;
        }
        length += 1;
    }
    println!("copied {copied}");
}
`,
      line: 6,
      kind: 'wrong',
      shows: 'copied 4950\n',
      why: 'The list is full again after every single item, so every new item moves all the others.',
      fix: prog`
fn main() {
    let (mut length, mut capacity, mut copied) = (0, 1, 0);
    for _ in 0..100 {
        if length == capacity {
            copied += length;
            capacity *= 2;
        }
        length += 1;
    }
    println!("copied {copied}");
}
`,
      out: 'copied 127\n',
    },
  },
  arrange: {
    swap: {
      before: 'fn main() {\n    let mut a = [3, 1, 4, 1, 5];',
      lines: ['    let keep = a[{{0|1}}];', '    a[0] = a[{{4|1}}];', '    a[4] = {{keep|a[0]}};'],
      after: '    println!("{}", a[0]);\n    println!("{}", a[4]);\n}',
      out: '5\n3\n',
    },
    steps: {
      before: 'fn main() {\n    let a = vec![5, 9, 2, 8];',
      lines: ['    for i in 0..{{a.len() - 1|a.len()}} {', '        let step: i32 = a[{{i + 1|i}}] - a[i];', '        println!("{step}");', '    }'],
      after: '}',
      out: '4\n-7\n6\n',
    },
    pile: {
      before: 'fn main() {',
      lines: ['    let mut xs = Vec::new();', '    xs.push(4);', '    xs.push(8);', '    xs.{{pop()|remove(0)}};', '    xs.push(6);', '    println!("{xs:?}");'],
      after: '}',
      out: '[4, 6]\n',
    },
    rule: {
      before: 'fn main() {\n    let (mut length, mut capacity) = (0, 1);\n    for _ in 0..5 {',
      lines: ['        if length {{==|<}} capacity {', '            capacity = capacity {{* 2|+ 2}};', '        }', '        length += 1;', '    }', '    println!("{capacity}");'],
      after: '}',
      out: '8\n',
    },
  },
  makes: {
    backwards: { idiom: '`for x in xs.iter().rev()` needs no positions.', starter: 'use std::io::{self, Read};\n\nfn main() {\n    let mut text = String::new();\n    io::stdin().read_to_string(&mut text).unwrap();\n    let xs: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();\n\n    // your code here\n}\n' },
    lookup: { idiom: '`xs.get(i)` gives an Option: `Some` item or `None`, and never a panic.', starter: 'use std::io::{self, Read};\n\nfn main() {\n    let mut text = String::new();\n    io::stdin().read_to_string(&mut text).unwrap();\n    let mut xs: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();\n    let i = xs.remove(0);\n\n    // your code here: once i is not below 0, xs[i as usize] reads one item\n}\n' },
    undo: { idiom: '`pop()` gives an Option, so an empty list is no special case.', starter: 'use std::io::{self, Read};\n\nfn main() {\n    let mut text = String::new();\n    io::stdin().read_to_string(&mut text).unwrap();\n    let xs: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();\n\n    // your code here\n}\n' },
    room: { idiom: '`Vec::with_capacity(n)` gets the room at once. `xs.capacity()` shows it.', starter: 'use std::io;\n\nfn main() {\n    let mut line = String::new();\n    io::stdin().read_line(&mut line).unwrap();\n    let n: i32 = line.trim().parse().unwrap();\n\n    // your code here\n}\n' },
  },
  questions: {
    'ar-fix-second': { code: 'let a = [3, 1, 4];\nlet mut b = a;\nb[0] = 99;\nprintln!("{}", a[0]);', answer: 0, miss: ['', 'b has a row of its own. a does not notice the change.', 'Nothing is wrong with the second line. It is allowed.'], explain: 'An array of numbers is copied. With a `Vec` the row would move to b, and a could not be used any more.' },
    'ar-bnd-three': { explain: 'Rust stops with a panic: index out of bounds. The positions are 0, 1 and 2.' },
    'ar-lst-add': { options: ['xs.push(40)', 'xs.append(40)', 'xs[xs.len()] = 40'], answer: 0, miss: ['', 'append wants another Vec, not one item.', 'There is no such position yet, and [ ] never makes one.'], explain: '`push` makes room if it must, and then adds.' },
  },
}
export default pack
