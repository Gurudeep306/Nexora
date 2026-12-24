import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Ownership. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rust-own-owner': prog`
let a = String::from("{=w}"); // @make
{
  let b = String::from("tea"); // @inner
  println!("{b}");         // @use
}                          // @close
println!("{a}");           // @after
// the end of main   @end
`,
    'pl-rust-own-move': prog`
let a = String::from("{=w}"); // @make
let b = a;                 // @move
// println!("{a}"); no!    @refuse
println!("{b}");           // @use
// the end of main   @end
`,
    'pl-rust-own-copy': prog`
let x = {=n};              // @number
let y = x;                 // @copy
let a = String::from("{=w}"); // @text
let b = a.clone();         // @clone
let c = a;                 // @move
// x, y, b and c are good  @after
`,
    'pl-rust-own-call': prog`
fn loud(mut s: String)     // @call
    -> String {
  s.push('!');             // @push
  s                        // @back
}
fn eat(s: String) {        // @eat
}                          // @gone
// in main
let a = String::from("{=w}"); // @make
let b = loud(a);
eat(b);
`,
    'pl-rust-own-out': prog`
let mut v = drinks();      // @make
// let x = v[{=i}]; refused   @hole
let x = v.remove({=i});    // @remove
let y = take(&mut v[0]);   // @take
let z = v[1].clone();      // @clone
// v is still a good list  @after
`,
  },
  syntax: {
    owned: [
      'let mut ',
      ['s', 'the owner'],
      ' = ',
      ['String::from("hi")', 'makes a text on the heap'],
      ';\n',
      ['s.push_str(" there");', 'the owner may change it, if it is mut'],
      '\n',
      ['drop(s);', 'free it now, without waiting for the brace'],
    ],
    move: [
      'let mut a = String::from("one");\nlet b = ',
      ['a', 'given away: a is empty from here on'],
      ';\n',
      ['a = String::from("two");', 'a gets a new text, and is good again'],
      '\nprintln!("{a} {b}");',
    ],
    clone: [
      'let y = ',
      ['x', 'a number: copied, x stays good'],
      ';\nlet b = ',
      ['a.clone()', 'a second text: costs time and memory'],
      ';\nlet c = ',
      ['a', 'a text: moved, a is empty now'],
      ';',
    ],
    params: [
      'fn keep(',
      ['s: String', 'takes it: the caller loses it'],
      ') { … }\nfn look(',
      ['s: &str', 'only looks: the caller keeps it'],
      ') { … }\nfn make() ',
      ['-> String', 'gives one away: the caller owns it'],
      ' { … }',
    ],
    takes: [
      'let x = ',
      ['v.remove(1)', 'takes it out; later items move up'],
      ';\nlet y = ',
      ['v.pop()', 'takes the last one, if there is one'],
      ';\nlet z = ',
      ['std::mem::take(&mut v[0])', 'takes it, and leaves an empty value there'],
      ';\nlet w = ',
      ['v[0].clone()', 'copies it, and leaves it in the list'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    inside: {
      code: prog`
fn main() {
    let a = String::from("chai");
    let len;
    {
        let b = String::from("coffee");
        len = b.len();
    }
    println!("{a} {len}");
}
`,
      out: 'chai 6\n',
    },
    address: {
      code: prog`
fn main() {
    let a = String::from("rain");
    let before = a.as_ptr();
    let b = a;
    let after = b.as_ptr();
    println!("{}", before == after);
}
`,
      out: 'true\n',
    },
    array: {
      code: prog`
fn main() {
    let a = [1, 2, 3];
    let mut b = a;
    b[0] = 9;
    println!("{a:?} {b:?}");
}
`,
      out: '[1, 2, 3] [9, 2, 3]\n',
    },
    again: {
      code: prog`
fn show(s: String) -> usize {
    println!("{s}");
    s.len()
}

fn main() {
    let a = String::from("tea");
    let n = show(a);
    let a = String::from("milk");
    println!("{a} {n}");
}
`,
      out: 'tea\nmilk 3\n',
    },
    take: {
      code: prog`
fn main() {
    let mut v = vec![
        String::from("tea"),
        String::from("milk"),
    ];
    let spot = &mut v[0];
    let first = std::mem::take(spot);
    println!("{first}");
    println!("{v:?}");
}
`,
      out: 'tea\n["", "milk"]\n',
    },
  },
  breaks: {
    kept: {
      code: prog`
fn main() {
    let name = "Asha";
    if name.len() < 10 {
        let note = format!("call {name}");
    }
    println!("{note}");
}
`,
      line: [4, 6],
      kind: 'compile',
      shows: 'error[E0425]: cannot find value `note` in this scope\n --> main.rs:6:16\n  |\n6 |     println!("{note}");\n  |                ^^^^\n  |\nhelp: the binding `note` is available in a different scope in the same function\n --> main.rs:4:13\n  |\n4 |         let note = format!("call {name}");\n  |             ^^^^',
      match: 'cannot find value',
      why: 'note belongs to the inner block, and is freed at its brace. What should live longer needs an owner outside.',
      fix: prog`
fn main() {
    let name = "Asha";
    let mut note = String::from("nobody");
    if name.len() < 10 {
        note = format!("call {name}");
    }
    println!("{note}");
}
`,
      out: 'call Asha\n',
    },
    both: {
      code: prog`
fn main() {
    let home = String::from("Pune");
    let work = home;
    println!("{home} and {work}");
}
`,
      line: [3, 4],
      kind: 'compile',
      shows: 'error[E0382]: borrow of moved value: `home`\n --> main.rs:4:16\n  |\n2 |     let home = String::from("Pune");\n  |         ---- move occurs because `home` has type `String`, which does not implement the `Copy` trait\n3 |     let work = home;\n  |                ---- value moved here\n4 |     println!("{home} and {work}");\n  |                ^^^^ value borrowed here after move\n  |\nhelp: consider cloning the value if the performance cost is acceptable\n  |\n3 |     let work = home.clone();\n  |                    ++++++++',
      match: 'borrow of moved value',
      why: 'Read it from top to bottom: here it was made, here it moved to work, and here you still use home.',
      fix: prog`
fn main() {
    let home = String::from("Pune");
    let work = home.clone();
    println!("{home} and {work}");
}
`,
      out: 'Pune and Pune\n',
    },
    backup: {
      code: prog`
fn main() {
    let mut nums = vec![4, 8];
    let backup = nums;
    nums.push(15);
    println!("{nums:?}");
    println!("{backup:?}");
}
`,
      line: 3,
      kind: 'compile',
      shows: 'error[E0382]: borrow of moved value: `nums`\n --> main.rs:4:5\n  |\n2 |     let mut nums = vec![4, 8];\n  |         -------- move occurs because `nums` has type `Vec<i32>`, which does not implement the `Copy` trait\n3 |     let backup = nums;\n  |                  ---- value moved here\n4 |     nums.push(15);\n  |     ^^^^ value borrowed here after move\n  |\nhelp: consider cloning the value if the performance cost is acceptable\n  |\n3 |     let backup = nums.clone();\n  |                      ++++++++',
      match: 'borrow of moved value',
      why: 'The numbers inside could be copied, but the list owns a block on the heap. So = moves the list, and a backup needs clone.',
      fix: prog`
fn main() {
    let mut nums = vec![4, 8];
    let backup = nums.clone();
    nums.push(15);
    println!("{nums:?}");
    println!("{backup:?}");
}
`,
      out: '[4, 8, 15]\n[4, 8]\n',
    },
    loop: {
      code: prog`
fn main() {
    let list = vec!["tea", "milk", "rice"];
    for item in list {
        println!("{item}");
    }
    println!("{} in all", list.len());
}
`,
      line: 3,
      kind: 'compile',
      shows: 'error[E0382]: borrow of moved value: `list`\n --> main.rs:6:27\n  |\n2 |     let list = vec!["tea", "milk", "rice"];\n  |         ---- move occurs because `list` has type `Vec<&str>`, which does not implement the `Copy` trait\n3 |     for item in list {\n  |                 ---- `list` moved due to this implicit call to `.into_iter()`\n...\n6 |     println!("{} in all", list.len());\n  |                           ^^^^ value borrowed here after move\n  |\nhelp: consider iterating over a slice of the `Vec<&str>`\'s content to avoid moving into the `for` loop\n  |\n3 |     for item in &list {\n  |                 +',
      match: 'borrow of moved value',
      why: 'for takes the list and uses it up. The help line shows the way out: lend it with &.',
      fix: prog`
fn main() {
    let list = vec!["tea", "milk", "rice"];
    for item in &list {
        println!("{item}");
    }
    println!("{} in all", list.len());
}
`,
      out: 'tea\nmilk\nrice\n3 in all\n',
    },
    first: {
      code: prog`
fn main() {
    let names = vec![String::from("Asha"), String::from("Ravi")];
    let first = names[0];
    println!("{first} of {}", names.len());
}
`,
      line: 3,
      kind: 'compile',
      shows: 'error[E0507]: cannot move out of index of `Vec<String>`\n --> main.rs:3:17\n  |\n3 |     let first = names[0];\n  |                 ^^^^^^^^ move occurs because value has type `String`, which does not implement the `Copy` trait\n  |\nhelp: consider borrowing here\n  |\n3 |     let first = &names[0];\n  |                 +\nhelp: consider cloning the value if the performance cost is acceptable\n  |\n3 |     let first = names[0].clone();\n  |                         ++++++++',
      match: 'cannot move out of index',
      why: 'This would leave a hole in the list. You only want to read the name, so look at it with &.',
      fix: prog`
fn main() {
    let names = vec![String::from("Asha"), String::from("Ravi")];
    let first = &names[0];
    println!("{first} of {}", names.len());
}
`,
      out: 'Asha of 2\n',
    },
  },
  arrange: {
    swap: {
      before: 'fn main() {\n    let mut a = String::from("Asha");\n    let mut b = String::from("Ravi");',
      lines: ['    let t = {{a|b}};', '    a = {{b|t}};', '    b = {{t|a}};', '    println!("{a} {b}");'],
      after: '}',
      out: 'Ravi Asha\n',
    },
    'there-back': {
      lines: ['fn polite({{name: String|name: &String}}) -> String {', '    let mut s = String::from("Dr. ");', '    s.push_str(&name);', '    {{s|name}}', '}'],
      after: '\nfn main() {\n    let name = String::from("Asha");\n    let name = polite(name);\n    println!("{name}");\n}',
      out: 'Dr. Asha\n',
    },
  },
  makes: {
    longest: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let best = String::new();
    for piece in text.split_whitespace() {
        let word = String::from(piece);
        // your code here: is this word longer than best?
        println!("{word}");
    }
    println!("{best}");
}
`,
      idiom: 'With `&str` no text is copied at all: `text.split_whitespace()` only points into the input.',
    },
    seats: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace().map(String::from);
    let a = words.next().unwrap();
    let b = words.next().unwrap();
    let c = words.next().unwrap();
    // everyone moves one seat on (a, b and c will need mut)
    println!("{a} {b} {c}");
}
`,
      idiom: 'In one line: `(a, b, c) = (c, a, b);`. For a list there is `v.rotate_right(1)`.',
    },
    sorted: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    // your code here
    println!("{v:?}");
}
`,
      idiom: 'Do you no longer need the old order? Then sort `v` itself, and there is no clone to pay for.',
    },
    guests: {
      starter: prog`
fn add(list: Vec<String>, name: String) -> Vec<String> {
    // your code here
    println!("{name}?");
    list
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut list = Vec::new();
    for word in text.split_whitespace() {
        list = add(list, word.to_string());
    }
    println!("{list:?}");
}
`,
      idiom: 'Taking and handing back is rare. Usually the list is lent: `fn add(list: &mut Vec<String>, name: String)`.',
    },
    queue: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut queue: Vec<String> = Vec::new();
    for line in text.lines() {
        let (cmd, what) = line.split_once(' ').unwrap();
        if cmd == "add" {
            queue.push(what.to_string());
        } else {
            // your code here: what is the place, as text
        }
    }
}
`,
      idiom: 'If only the front is served, a `VecDeque` is better: its `pop_front` moves nobody up.',
    },
  },
}
export default pack
