import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  loudest: prog`
trait Speak {
    fn speak(&self) -> String;
}

struct Dog;
struct Cat;
struct Cow;

impl Speak for Dog {
    fn speak(&self) -> String {
        "woof".to_string()
    }
}

impl Speak for Cat {
    fn speak(&self) -> String {
        "meow".to_string()
    }
}

impl Speak for Cow {
    fn speak(&self) -> String {
        "mooooo".to_string()
    }
}

fn longest(all: &[&dyn Speak]) -> String {
    let mut best = String::new();
    for a in all {
        let s = a.speak();
        if s.len() > best.len() {
            best = s;
        }
    }
    best
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut all: Vec<&dyn Speak> = Vec::new();
    for word in text.split_whitespace() {
        match word {
            "dog" => all.push(&Dog),
            "cat" => all.push(&Cat),
            _ => all.push(&Cow),
        }
    }
    println!("{}", longest(&all));
}
`,
  dearest: prog`
trait Item {
    fn name(&self) -> String;
    fn price(&self) -> i32;
}

struct Tea(i32);
struct Book(i32);
struct Pen(i32);

impl Item for Tea {
    fn name(&self) -> String {
        "tea".to_string()
    }
    fn price(&self) -> i32 {
        self.0 * 10
    }
}

impl Item for Book {
    fn name(&self) -> String {
        "book".to_string()
    }
    fn price(&self) -> i32 {
        50 + self.0 / 10
    }
}

impl Item for Pen {
    fn name(&self) -> String {
        "pen".to_string()
    }
    fn price(&self) -> i32 {
        self.0
    }
}

fn dearest(all: &[Box<dyn Item>]) -> String {
    let mut best = &all[0];
    for x in all {
        if x.price() > best.price() {
            best = x;
        }
    }
    best.name()
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut all: Vec<Box<dyn Item>> = Vec::new();
    for line in text.lines() {
        let (what, n) = line.split_once(' ').unwrap();
        let n = n.parse().unwrap();
        match what {
            "tea" => all.push(Box::new(Tea(n))),
            "book" => all.push(Box::new(Book(n))),
            _ => all.push(Box::new(Pen(n))),
        }
    }
    println!("{}", dearest(&all));
}
`,
  rule: prog`
trait Rule {
    fn pay(&self, p: i32) -> i32;
}

struct Half;
struct Minus;
struct Same;

impl Rule for Half {
    fn pay(&self, p: i32) -> i32 {
        p / 2
    }
}

impl Rule for Minus {
    fn pay(&self, p: i32) -> i32 {
        (p - 20).max(0)
    }
}

impl Rule for Same {
    fn pay(&self, p: i32) -> i32 {
        p
    }
}

fn find(name: &str) -> Box<dyn Rule> {
    match name {
        "half" => Box::new(Half),
        "minus" => Box::new(Minus),
        _ => Box::new(Same),
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for line in text.lines() {
        let (name, p) = line.split_once(' ').unwrap();
        println!("{}", find(name).pay(p.parse().unwrap()));
    }
}
`,
  pipe: prog`
type Step = Box<dyn Fn(i32) -> i32>;

fn make(word: &str) -> Step {
    let (sign, n) = word.split_at(1);
    let n: i32 = n.parse().unwrap();
    match sign {
        "+" => Box::new(move |x| x + n),
        "*" => Box::new(move |x| x * n),
        _ => Box::new(move |x| x - n),
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let mut x: i32 = words.next().unwrap().parse().unwrap();
    let steps: Vec<Step> = words.map(make).collect();
    for f in &steps {
        x = f(x);
    }
    println!("{x}");
}
`,
}
export default solutions
