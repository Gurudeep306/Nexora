import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Box, Rc and RefCell. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rust-ptr-box': prog`
enum List {
  End,
  Node(i32, Box<List>),
}
let mut list = End;        // @make
for x in {=a} {
  list = Node(x, Box::new(list)); // @node
}
// fn sum(&self) -> i32
match self {
  End => 0,
  Node(x, rest) => x + rest.sum(), // @walk
}
// list ends, all is freed @after
`,
    'pl-rust-ptr-rc': prog`
let a = Rc::new(           // @make
  String::from("{=w}"));   // @make
let b = Rc::clone(&a);     // @clone

show(Rc::clone(&a));       // @call
// back in main            @back

drop(a);                   // @drop
}                          // @after
`,
    'pl-rust-ptr-refcell': prog`
let om = Rc::new(          // @make
  RefCell::new({=x}));     // @make
let asha = Rc::clone(&om); // @make

*om.borrow_mut()           // @lock
  += {=n};                 // @write
// the borrow is over      @free

let r = asha.borrow();     // @read
*om.borrow_mut() += 1;     // @panic
println!("{r}");           // @after
`,
    'pl-rust-ptr-weak': prog`
// a folder has an Rc<File>
// a file has a {=k}<Folder>

let d = Rc::new(…);        // @make
let f = Rc::new(…);        // @make
// d.file leads to f       @down
// f.up leads to d         @up
}                          // @end
// who is left?            @after
`,
  },
  syntax: {
    box: [
      'let b = ',
      ['Box::new(5)', 'the 5 lies on the heap, b leads to it'],
      ';\nlet n = ',
      ['*b', 'follow the pointer: 5'],
      ' + 1;\n\nenum List {\n    End,\n    Node(i32, ',
      ['Box<List>', 'a pointer, so a node has a fixed size'],
      '),\n}',
    ],
    rc: [
      'use std::rc::Rc;\n\nlet a = ',
      ['Rc::new(text)', 'the first owner'],
      ';\nlet b = ',
      ['Rc::clone(&a)', 'one more, for the same text'],
      ';\n',
      ['Rc::strong_count(&a)', 'how many: 2'],
      ';\n',
      ['drop(a)', 'one less. b keeps the text alive'],
      ';',
    ],
    both: [
      'let a = ',
      ['Rc::new(', 'several owners'],
      ['RefCell::new(5)', 'whose value can be changed'],
      ');\nlet b = Rc::clone(&a);\n\n',
      ['*b.borrow_mut()', 'in to write: nobody else may be inside'],
      ' += 1;\nprintln!("{}", ',
      ['a.borrow()', 'in to read: no writer may be inside'],
      ');',
    ],
    weak: [
      'use std::rc::{Rc, Weak};\n\nlet a = Rc::new(5);\nlet w: Weak<i32> = ',
      ['Rc::downgrade(&a)', 'leads there, but is no owner'],
      ';\n\nmatch ',
      ['w.upgrade()', 'is it still there?'],
      ' {\n    Some(rc) => println!("{rc}"),\n    ',
      ['None', 'it has been freed'],
      ' => println!("gone"),\n}',
    ],
  },
  bridge: {},
  labs: {
    size: {
      code: prog`
use std::mem::size_of_val;

fn main() {
    let big = [7; 100];
    println!("{}", size_of_val(&big));
    let b = Box::new(big);
    println!("{}", size_of_val(&b));
}
`,
      out: '400\n8\n',
    },
    count: {
      code: prog`
use std::rc::Rc;

fn main() {
    let a = Rc::new(5);
    {
        let b = Rc::clone(&a);
        let n = Rc::strong_count(&a);
        println!("{n} {b}");
    }
    let n = Rc::strong_count(&a);
    println!("{n} {a}");
}
`,
      out: '2 5\n1 5\n',
    },
    through: {
      code: prog`
use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let list = RefCell::new(vec![1]);
    let a = Rc::new(list);
    let b = Rc::clone(&a);
    b.borrow_mut().push(2);
    println!("{}", a.borrow().len());
}
`,
      out: '2\n',
    },
    counts: {
      code: prog`
use std::rc::Rc;

fn main() {
    let a = Rc::new(5);
    let b = Rc::clone(&a);
    let w = Rc::downgrade(&a);
    let strong = Rc::strong_count(&a);
    let weak = Rc::weak_count(&a);
    println!("{strong} {weak}");
    println!("{b} {:?}", w.upgrade());
}
`,
      out: '2 1\n5 Some(5)\n',
    },
  },
  breaks: {
    endless: {
      code: prog`
#[allow(dead_code)]
enum List {
    End,
    Node(i32, List),
}

fn main() {
    let l = List::Node(1, List::End);
    match l {
        List::Node(x, _) => println!("{x}"),
        List::End => println!("empty"),
    }
}
`,
      line: [2, 4],
      kind: 'compile',
      shows: 'error[E0072]: recursive type `List` has infinite size\n --> main.rs:1:1\n  |\n1 | enum List {\n  | ^^^^^^^^^\n2 |     End,\n3 |     Node(i32, List),\n  |               ---- recursive without indirection\n  |\nhelp: insert some indirection (e.g., a `Box`, `Rc`, or `&`) to break the cycle\n  |\n3 |     Node(i32, Box<List>),\n  |               ++++    +',
      match: 'recursive type `List` has infinite size',
      why: 'A List would have a List in it, with a List in it, without end. A Box between them is one pointer, and that has a size.',
      fix: prog`
#[allow(dead_code)]
enum List {
    End,
    Node(i32, Box<List>),
}

fn main() {
    let l = List::Node(1, Box::new(List::End));
    match l {
        List::Node(x, _) => println!("{x}"),
        List::End => println!("empty"),
    }
}
`,
      out: '1\n',
    },
    home: {
      code: prog`
struct Boat {
    home: String,
}

fn main() {
    let home = String::from("Goa");
    let a = Boat { home };
    let b = Boat { home };
    println!("{} {}", a.home, b.home);
}
`,
      line: 8,
      kind: 'compile',
      shows: 'error[E0382]: use of moved value: `home`\n --> main.rs:8:20\n  |\n6 |     let home = String::from("Goa");\n  |         ---- move occurs because `home` has type `String`, which does not implement the `Copy` trait\n7 |     let a = Boat { home };\n  |                    ---- value moved here\n8 |     let b = Boat { home };\n  |                    ^^^^ value used here after move\n  |\nhelp: consider cloning the value if the performance cost is acceptable\n  |\n7 |     let a = Boat { home: home.clone() };\n  |                        ++++++++++++++',
      match: 'use of moved value: `home`',
      why: 'The first boat has become the owner of the text. With an Rc, both boats can own it.',
      fix: prog`
use std::rc::Rc;

struct Boat {
    home: Rc<String>,
}

fn main() {
    let home = Rc::new(String::from("Goa"));
    let a = Boat { home: Rc::clone(&home) };
    let b = Boat { home: Rc::clone(&home) };
    println!("{} {}", a.home, b.home);
}
`,
      out: 'Goa Goa\n',
    },
    twice: {
      code: prog`
use std::cell::RefCell;

fn main() {
    let v = RefCell::new(vec![1, 2]);
    let r = v.borrow();
    v.borrow_mut().push(r.len() as i32 + 1);
    println!("{}", v.borrow().len());
}
`,
      line: [6, 5],
      kind: 'runtime',
      shows: '\nthread \'main\' panicked at main.rs:6:7:\nRefCell already borrowed\n',
      match: 'already borrowed',
      why: 'r is still reading when the writer wants to come in. Take only the number, and the reading is over with its line.',
      fix: prog`
use std::cell::RefCell;

fn main() {
    let v = RefCell::new(vec![1, 2]);
    let n = v.borrow().len();
    v.borrow_mut().push(n as i32 + 1);
    println!("{}", v.borrow().len());
}
`,
      out: '3\n',
    },
    gone: {
      code: prog`
use std::rc::{Rc, Weak};

fn main() {
    let up: Weak<String>;
    {
        let folder = Rc::new(String::from("home"));
        up = Rc::downgrade(&folder);
    }
    println!("{}", up.upgrade().unwrap());
}
`,
      line: 9,
      kind: 'runtime',
      shows: '\nthread \'main\' panicked at main.rs:9:33:\ncalled `Option::unwrap()` on a `None` value\n',
      match: 'on a `None` value',
      why: 'The folder ended with the block, since a Weak keeps nothing alive. So upgrade gives None, and that has to be handled.',
      fix: prog`
use std::rc::{Rc, Weak};

fn main() {
    let up: Weak<String>;
    {
        let folder = Rc::new(String::from("home"));
        up = Rc::downgrade(&folder);
    }
    match up.upgrade() {
        Some(folder) => println!("{folder}"),
        None => println!("the folder is gone"),
    }
}
`,
      out: 'the folder is gone\n',
    },
  },
  arrange: {
    build: {
      before: 'enum List {\n    End,\n    Node(i32, Box<List>),\n}\n\nfn sum(l: &List) -> i32 {\n    match l {\n        List::End => 0,\n        List::Node(x, rest) => x + sum(rest),\n    }\n}\n\nfn main() {',
      lines: ['    let mut list = {{List::End|Box::new(List::End)}};', '    for x in [3, 2, 1] {', '        list = List::Node(x, {{Box::new(list)|list}});', '    }', '    println!("{}", sum(&list));'],
      after: '}',
      out: '6\n',
    },
    scope: {
      before: 'use std::cell::RefCell;\n\nfn main() {\n    let v = RefCell::new(vec![1, 2]);',
      lines: ['    {', '        let mut w = v.{{borrow_mut|borrow}}();', '        w.push(3);', '    }', '    println!("{}", v.borrow().len());'],
      after: '}',
      out: '3\n',
    },
  },
  makes: {
    sum: {
      starter: prog`
enum List {
    End,
    Node(i32, Box<List>),
}

impl List {
    fn sum(&self) -> i32 {
        match self {
            List::End => 0,
            // your code here
            List::Node(x, _rest) => *x,
        }
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut list = List::End;
    for word in text.split_whitespace().rev() {
        list = List::Node(word.parse().unwrap(), Box::new(list));
    }
    println!("{}", list.sum());
}
`,
      idiom: 'For a very long list, take a loop: each call needs a little of the stack.',
    },
    share: {
      starter: prog`
use std::rc::Rc;

fn share(song: &Rc<String>, n: usize) -> Vec<Rc<String>> {
    // your code here
    let _ = (song, n);
    Vec::new()
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (name, n) = text.trim().split_once(' ').unwrap();
    let song = Rc::new(name.to_string());
    let phones = share(&song, n.parse().unwrap());
    println!("{} {}", Rc::strong_count(&song), phones.len());
}
`,
      idiom: '`vec![Rc::clone(song); n]` does it in one go: vec! clones the pointer.',
    },
    account: {
      starter: prog`
use std::cell::RefCell;
use std::rc::Rc;

struct User {
    acc: Rc<RefCell<i32>>,
}

impl User {
    fn pay(&self, n: i32) {
        // your code here
        *self.acc.borrow_mut() = n;
    }
}

fn pair() -> (User, User) {
    // and here
    let a = User { acc: Rc::new(RefCell::new(0)) };
    let b = User { acc: Rc::new(RefCell::new(0)) };
    (a, b)
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (om, asha) = pair();
    for line in text.lines() {
        let (who, n) = line.split_once(' ').unwrap();
        let user = if who == "om" { &om } else { &asha };
        user.pay(n.parse().unwrap());
        println!("{} {}", om.acc.borrow(), asha.acc.borrow());
    }
}
`,
      idiom: 'For a single i32, `Rc<Cell<i32>>` is enough: `acc.set(acc.get() + n)`.',
    },
    path: {
      starter: prog`
use std::rc::{Rc, Weak};

struct Folder {
    name: String,
    up: Weak<Folder>,
}

impl Folder {
    fn path(&self) -> String {
        // your code here
        match self.up.upgrade() {
            Some(_) => "?".to_string(),
            None => self.name.clone(),
        }
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut all: Vec<Rc<Folder>> = Vec::new();
    for word in text.split_whitespace() {
        let up = match all.last() {
            Some(folder) => Rc::downgrade(folder),
            None => Weak::new(),
        };
        let name = word.to_string();
        all.push(Rc::new(Folder { name, up }));
    }
    println!("{}", all.last().unwrap().path());
}
`,
      idiom: 'For paths of real files, take `std::path::PathBuf`: it knows the rules of each system.',
    },
  },
}
export default pack
