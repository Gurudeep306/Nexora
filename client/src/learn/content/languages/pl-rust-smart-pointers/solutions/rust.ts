import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  sum: prog`
enum List {
    End,
    Node(i32, Box<List>),
}

impl List {
    fn sum(&self) -> i32 {
        match self {
            List::End => 0,
            List::Node(x, rest) => x + rest.sum(),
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
  share: prog`
use std::rc::Rc;

fn share(song: &Rc<String>, n: usize) -> Vec<Rc<String>> {
    let mut out = Vec::new();
    for _ in 0..n {
        out.push(Rc::clone(song));
    }
    out
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (name, n) = text.trim().split_once(' ').unwrap();
    let song = Rc::new(name.to_string());
    let phones = share(&song, n.parse().unwrap());
    println!("{} {}", Rc::strong_count(&song), phones.len());
}
`,
  account: prog`
use std::cell::RefCell;
use std::rc::Rc;

struct User {
    acc: Rc<RefCell<i32>>,
}

impl User {
    fn pay(&self, n: i32) {
        *self.acc.borrow_mut() += n;
    }
}

fn pair() -> (User, User) {
    let acc = Rc::new(RefCell::new(0));
    let a = User { acc: Rc::clone(&acc) };
    let b = User { acc };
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
  path: prog`
use std::rc::{Rc, Weak};

struct Folder {
    name: String,
    up: Weak<Folder>,
}

impl Folder {
    fn path(&self) -> String {
        match self.up.upgrade() {
            Some(p) => format!("{}/{}", p.path(), self.name),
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
}
export default solutions
