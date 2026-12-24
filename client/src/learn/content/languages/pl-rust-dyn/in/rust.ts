import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Trait objects. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rust-dyn-table': prog`
impl Speak for Dog { … }   // @start
impl Speak for Cat { … }   // @start

let all: Vec<Box<dyn Speak>> = …;
for a in &all {            // @item
  a.speak();               // @call
}
// chosen at the call      @after
`,
    'pl-rust-dyn-list': prog`
let mut all: Vec<Box<dyn Price>>
  = Vec::new();            // @make
all.push(Box::new(tea));   // @tea
all.push(Box::new(book));  // @book

let mut sum = 0;
for x in &all {
  sum += x.price();        // @call
}
println!("{sum}");         // @after
`,
    'pl-rust-dyn-choice': prog`
// one code, many types    @start
// @mixed
fn a<T: Speak>(x: &T)
// @open
enum Pet { Dog(Dog), Cat(Cat) }
// @call
fn c(x: &dyn Speak)
`,
    'pl-rust-dyn-steps': prog`
// Fn(i32) -> i32 is a trait
let steps: Vec<Box<dyn …>> // @make
  = …;
let mut x = {=x};
for f in &steps {
  x = f(x);                // @run
}
println!("{x}");           // @after
`,
  },
  syntax: {
    ref: [
      'fn hear(a: ',
      ['&dyn Speak', 'a reference to some type that has Speak'],
      ') {\n    println!("{}", ',
      ['a.speak()', 'the table says which one'],
      ');\n}\n\nhear(',
      ['&Dog', 'any type with Speak may go in'],
      ');\nhear(&Cat);',
    ],
    vec: [
      'let all: ',
      ['Vec<Box<dyn Price>>', 'a list of things that have a price'],
      ' = vec![\n    ',
      ['Box::new(Tea(2))', 'the Tea goes to the heap, the Box into the list'],
      ',\n    Box::new(Pen),\n];\n\nfor x in ',
      ['&all', 'x is a &Box, and x.price() works'],
      ' { … }',
    ],
    three: [
      ['fn a<T: Speak>(x: &T)', 'a copy for each type'],
      ' { x.speak() }\n\nfn b(x: &Pet) {\n    ',
      ['match x { Pet::Dog(d) => … }', 'an arm for each known kind'],
      '\n}\n\n',
      ['fn c(x: &dyn Speak)', 'one copy, and a look into the table'],
      ' { x.speak() }',
    ],
    fn: [
      'type Step = Box<dyn ',
      ['Fn(i32) -> i32', 'whatever takes an i32 and gives one back'],
      '>;\n\nfn times(n: i32) -> ',
      ['Step', 'type gave the long name a short one'],
      ' {\n    Box::new(',
      ['move |x| x * n', 'move takes n along'],
      ')\n}\n\nlet f = times(3);\n',
      ['f(5)', 'called like any function'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    size: {
      code: prog`
use std::mem::size_of;

#[allow(dead_code)]
trait Speak {
    fn speak(&self) -> String;
}

fn main() {
    let thin = size_of::<&i32>();
    println!("{thin}");
    let fat = size_of::<&dyn Speak>();
    println!("{fat}");
}
`,
      out: '8\n16\n',
    },
    swap: {
      code: prog`
trait Speak {
    fn speak(&self) -> String;
}

struct Dog;
struct Cat;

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

fn main() {
    let mut pet: Box<dyn Speak>;
    pet = Box::new(Dog);
    println!("{}", pet.speak());
    pet = Box::new(Cat);
    println!("{}", pet.speak());
}
`,
      out: 'woof\nmeow\n',
    },
    both: {
      code: prog`
use std::mem::size_of;

trait Speak {
    fn speak(&self) -> String;
}

struct Dog(u8);
struct Cat(i64);

impl Speak for Dog {
    fn speak(&self) -> String {
        format!("woof {}", self.0)
    }
}

impl Speak for Cat {
    fn speak(&self) -> String {
        format!("meow {}", self.0)
    }
}

fn one<T: Speak>(x: &T) {
    let n = size_of::<T>();
    print!("{}, ", x.speak());
    println!("T has {n} bytes");
}

fn many(x: &dyn Speak) {
    println!("{}", x.speak());
}

fn main() {
    one(&Dog(4));
    one(&Cat(9));
    many(&Dog(4));
    many(&Cat(9));
}
`,
      out: 'woof 4, T has 1 bytes\nmeow 9, T has 8 bytes\nwoof 4\nmeow 9\n',
    },
    captured: {
      code: prog`
fn times(n: i32)
    -> Box<dyn Fn(i32) -> i32> {
    Box::new(move |x| x * n)
}

fn main() {
    let a = times(3);
    let b = times(10);
    println!("{} {}", a(5), b(5));
}
`,
      out: '15 50\n',
    },
  },
  breaks: {
    bare: {
      code: prog`
trait Speak {
    fn speak(&self) -> String;
}

struct Dog;

impl Speak for Dog {
    fn speak(&self) -> String {
        "woof".to_string()
    }
}

fn hear(a: dyn Speak) {
    println!("{}", a.speak());
}

fn main() {
    hear(Dog);
}
`,
      line: [13, 18],
      kind: 'compile',
      shows: 'error[E0277]: the size for values of type `(dyn Speak + \'static)` cannot be known at compilation time\n  --> main.rs:13:12\n   |\n13 | fn hear(a: dyn Speak) {\n   |            ^^^^^^^^^ doesn\'t have a size known at compile-time\n   |\n   = help: the trait `Sized` is not implemented for `(dyn Speak + \'static)`\nhelp: you can use `impl Trait` as the argument type\n   |\n13 - fn hear(a: dyn Speak) {\n13 + fn hear(a: impl Speak) {\n   |\nhelp: function arguments must have a statically known size, borrowed types always have a known size\n   |\n13 | fn hear(a: &dyn Speak) {\n   |            +\n\nerror[E0308]: mismatched types\n  --> main.rs:18:10\n   |\n18 |     hear(Dog);\n   |     ---- ^^^ expected `dyn Speak`, found `Dog`\n   |     |\n   |     arguments to this function are incorrect\n   |\n   = note: expected trait object `(dyn Speak + \'static)`\n                    found struct `Dog`\n   = help: `Dog` implements `Speak` so you could box the found value and coerce it to the trait object `Box<dyn Speak>`, you will have to change the expected type as well\nnote: function defined here\n  --> main.rs:13:4\n   |\n13 | fn hear(a: dyn Speak) {\n   |    ^^^^ ------------\n\nerror[E0277]: the size for values of type `(dyn Speak + \'static)` cannot be known at compilation time\n  --> main.rs:18:10\n   |\n18 |     hear(Dog);\n   |          ^^^ doesn\'t have a size known at compile-time\n   |\n   = help: the trait `Sized` is not implemented for `(dyn Speak + \'static)`\n   = note: all function arguments must have a statically known size',
      match: 'cannot be known at compilation time',
      why: 'A dyn Speak may be large or small, so nobody can keep room for it. Behind a & it always has two pointers.',
      fix: prog`
trait Speak {
    fn speak(&self) -> String;
}

struct Dog;

impl Speak for Dog {
    fn speak(&self) -> String {
        "woof".to_string()
    }
}

fn hear(a: &dyn Speak) {
    println!("{}", a.speak());
}

fn main() {
    hear(&Dog);
}
`,
      out: 'woof\n',
    },
    first: {
      code: prog`
trait Speak {
    fn speak(&self) -> String;
}

struct Dog;
struct Cat;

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

fn main() {
    let all = [Box::new(Dog), Box::new(Cat)];
    for a in all {
        println!("{}", a.speak());
    }
}
`,
      line: 21,
      kind: 'compile',
      shows: 'error[E0308]: mismatched types\n  --> main.rs:21:40\n   |\n21 |     let all = [Box::new(Dog), Box::new(Cat)];\n   |                               -------- ^^^ expected `Dog`, found `Cat`\n   |                               |\n   |                               arguments to this function are incorrect\n   |',
      match: 'mismatched types',
      why: 'The compiler goes by the first one, and takes it for a list of Box<Dog>. Write down that you mean any speaker.',
      fix: prog`
trait Speak {
    fn speak(&self) -> String;
}

struct Dog;
struct Cat;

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

fn main() {
    let all: [Box<dyn Speak>; 2] = [Box::new(Dog), Box::new(Cat)];
    for a in all {
        println!("{}", a.speak());
    }
}
`,
      out: 'woof\nmeow\n',
    },
    impl: {
      code: prog`
trait Speak {
    fn speak(&self) -> String;
}

struct Dog;
struct Cat;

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

fn pet(name: &str) -> impl Speak {
    if name == "Rex" {
        return Dog;
    }
    Cat
}

fn main() {
    println!("{}", pet("Tom").speak());
}
`,
      line: [24, 20],
      kind: 'compile',
      shows: 'error[E0308]: mismatched types\n  --> main.rs:24:5\n   |\n20 | fn pet(name: &str) -> impl Speak {\n   |                       ---------- expected a single type implementing `Speak` because of return type\n21 |     if name == "Rex" {\n22 |         return Dog;\n   |                --- return type resolved to be `Dog`\n23 |     }\n24 |     Cat\n   |     ^^^ expected `Dog`, found `Cat`\n   |\nhelp: you could change the return type to be a boxed trait object\n   |\n20 - fn pet(name: &str) -> impl Speak {\n20 + fn pet(name: &str) -> Box<dyn Speak> {\n   |\nhelp: if you change the return type to expect trait objects, box the returned expressions\n   |\n22 ~         return Box::new(Dog);\n23 |     }\n24 ~     Box::new(Cat)\n   |',
      match: 'mismatched types',
      why: 'impl Speak stands for one single type. Here it is once a Dog and once a Cat, so it has to be a Box<dyn Speak>.',
      fix: prog`
trait Speak {
    fn speak(&self) -> String;
}

struct Dog;
struct Cat;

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

fn pet(name: &str) -> Box<dyn Speak> {
    if name == "Rex" {
        return Box::new(Dog);
    }
    Box::new(Cat)
}

fn main() {
    println!("{}", pet("Tom").speak());
}
`,
      out: 'meow\n',
    },
    clone: {
      code: prog`
trait Speak: Clone {
    fn speak(&self) -> String;
}

#[derive(Clone)]
struct Dog;

impl Speak for Dog {
    fn speak(&self) -> String {
        "woof".to_string()
    }
}

fn main() {
    let a: Box<dyn Speak> = Box::new(Dog);
    println!("{}", a.speak());
}
`,
      line: [15, 1],
      kind: 'compile',
      shows: 'error[E0038]: the trait `Speak` is not dyn compatible\n  --> main.rs:15:20\n   |\n15 |     let a: Box<dyn Speak> = Box::new(Dog);\n   |                    ^^^^^ `Speak` is not dyn compatible\n   |\nnote: for a trait to be dyn compatible it needs to allow building a vtable\n      for more information, visit <https://doc.rust-lang.org/reference/items/traits.html#dyn-compatibility>\n  --> main.rs:1:14\n   |\n 1 | trait Speak: Clone {\n   |       -----  ^^^^^ ...because it requires `Self: Sized`\n   |       |\n   |       this trait is not dyn compatible...\n   = help: only type `Dog` implements `Speak`; consider using it directly instead.',
      match: 'is not dyn compatible',
      why: 'clone gives back a Self. But behind dyn, nobody knows how large that is. So a dyn trait cannot ask for Clone.',
      fix: prog`
trait Speak {
    fn speak(&self) -> String;
}

#[derive(Clone)]
struct Dog;

impl Speak for Dog {
    fn speak(&self) -> String {
        "woof".to_string()
    }
}

fn main() {
    let a: Box<dyn Speak> = Box::new(Dog);
    println!("{}", a.speak());
}
`,
      out: 'woof\n',
    },
  },
  arrange: {
    total: {
      before: 'trait Price {\n    fn price(&self) -> i32;\n}\n\nstruct Tea(i32);\nstruct Pen;\n\nimpl Price for Tea {\n    fn price(&self) -> i32 {\n        self.0 * 10\n    }\n}\n\nimpl Price for Pen {\n    fn price(&self) -> i32 {\n        15\n    }\n}\n',
      lines: ['fn total(all: &[{{Box<dyn Price>|Box<Tea>}}]) -> i32 {', '    let mut sum = 0;', '    for x in all {', '        sum += {{x.price()|x}};', '    }', '    sum'],
      after: '}\n\nfn main() {\n    println!("{}", total(&[Box::new(Tea(2)), Box::new(Pen)]));\n}',
      out: '35\n',
    },
    adder: {
      before: '',
      lines: ['fn adder(n: i32) -> Box<{{dyn|&dyn}} Fn(i32) -> i32> {', '    Box::new(move |x| x + {{n|x}})', '}', 'fn main() {', '    let f = adder(5);', '    println!("{}", {{f(7)|f + 7}});'],
      after: '}',
      out: '12\n',
    },
  },
  makes: {
    loudest: {
      starter: prog`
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
        // your code here
        best = format!("{best}{}", a.speak());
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
      idiom: '`all.iter().map(|a| a.speak()).max_by_key(|s| s.len())` is close, but with equal lengths it takes the last one.',
    },
    dearest: {
      starter: prog`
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
    // your code here
    format!("{} {}", all[0].name(), all[0].price())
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
      idiom: '`all.iter().max_by_key(|x| x.price())` finds it in one line, and gives an Option.',
    },
    rule: {
      starter: prog`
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
        // your code here
        p
    }
}

impl Rule for Same {
    fn pay(&self, p: i32) -> i32 {
        p
    }
}

fn find(name: &str) -> Box<dyn Rule> {
    // and here
    match name {
        "same" => Box::new(Same),
        "minus" => Box::new(Minus),
        _ => Box::new(Half),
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
      idiom: 'All three rules are known here, so an enum would do as well. dyn pays off once others add rules.',
    },
    pipe: {
      starter: prog`
type Step = Box<dyn Fn(i32) -> i32>;

fn make(word: &str) -> Step {
    let (sign, n) = word.split_at(1);
    let n: i32 = n.parse().unwrap();
    // your code here
    match sign {
        "+" => Box::new(move |x| x + n),
        _ => Box::new(|x| x),
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let mut x: i32 = words.next().unwrap().parse().unwrap();
    let steps: Vec<Step> = words.map(make).collect();
    // and here
    x += steps.len() as i32;
    println!("{x}");
}
`,
      idiom: '`steps.iter().fold(x, |x, f| f(x))` is the loop in one line.',
    },
  },
}
export default pack
