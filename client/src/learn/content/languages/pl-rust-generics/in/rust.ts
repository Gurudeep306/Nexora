import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Generics. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rust-gen-one': prog`
fn largest<T: PartialOrd + Copy>
(v: &[T]) -> T {           // @new
  let mut best = v[0];
  for &x in v {
    if x > best { best = x; }
  }
  best
}
// main calls it           @start
largest(…);                // @again
// one copy per type       @after
`,
    'pl-rust-gen-bounds': prog`
fn largest<T>(v: &[T]) -> T
where
  T: PartialOrd + Copy,    // @bound
{
  let mut best = v[0];
  for &x in v {
    if x > best {
      best = x;
    }
  }
  best
}
largest(&list);            // @check
// checked at the call     @after
`,
    'pl-rust-gen-struct': prog`
struct Stack<T> {
  all: Vec<T>,             // @after
}
impl<T> Stack<T> {
  fn push(&mut self, x: T) … { … }
  fn pop(&mut self) … { … }
}
let mut n = Stack::new();  // @make
let mut c = Stack::new();  // @make
n.push(3);                 // @num
c.push('a');               // @let
n.pop();                   // @popn
`,
    'pl-rust-gen-number': prog`
struct Last<const N: usize> {
  cells: [i32; N],
  at: usize,
}
// push(&mut self, x: i32)
self.cells[self.at] = x;   // @push
self.at = (self.at + 1) % N; // @push

let l = Last::<{=n}>::new(); // @make
// N is part of the type   @after
`,
  },
  syntax: {
    fn: [
      'fn first',
      ['<T: Copy>', 'T is some type, which can be copied'],
      '(v: ',
      ['&[T]', 'a list of them'],
      ') -> ',
      ['T', 'and one of them comes back'],
      ' {\n    v[0]\n}\n\nfirst(',
      ['&[3, 8]', 'here T is i32'],
      ');',
    ],
    ways: [
      ['fn a<T: Display>(x: T)', 'the usual way'],
      ' { … }\n\n',
      ['fn b(x: impl Display)', 'short, if T is needed only once'],
      ' { … }\n\nfn c<T>(x: T)\n',
      ['where\n    T: Display + Clone,', 'for long bounds. + means: both'],
      '\n{ … }',
    ],
    stack: [
      'struct ',
      ['Stack<T>', 'a stack of some type T'],
      ' {\n    all: Vec<T>,\n}\n\n',
      ['impl<T> Stack<T>', 'for every T'],
      ' {\n    fn push(&mut self, x: ',
      ['T', 'the T of this stack'],
      ') {\n        self.all.push(x);\n    }\n}\n\nlet s: ',
      ['Stack<i32>', 'now T is i32'],
      ' = Stack { all: vec![] };',
    ],
    const: [
      'struct Last<',
      ['const N: usize', 'a number instead of a type'],
      '> {\n    cells: ',
      ['[i32; N]', 'an array of just that length'],
      ',\n}\n\nlet a = ',
      ['Last::<3>', 'N is 3, known before the program runs'],
      ' { cells: ',
      ['[0; 3]', 'three zeros'],
      ' };',
    ],
  },
  bridge: {},
  labs: {
    size: {
      code: prog`
fn size<T>(_: T) -> usize {
    std::mem::size_of::<T>()
}

fn main() {
    let a = size(1u8);
    let b = size(1i64);
    println!("{a} {b}");
}
`,
      out: '1 8\n',
    },
    own: {
      code: prog`
fn larger<T>(a: T, b: T) -> T
where
    T: PartialOrd,
{
    if a > b { a } else { b }
}

fn main() {
    let a = larger(10, 9);
    let b = larger("10", "9");
    println!("{a} {b}");
}
`,
      out: '10 9\n',
    },
    swap: {
      code: prog`
struct Pair<A, B>(A, B);

impl<A, B> Pair<A, B> {
    fn swap(self) -> Pair<B, A> {
        Pair(self.1, self.0)
    }
}

fn main() {
    let p = Pair(1, "a").swap();
    println!("{} {}", p.0, p.1);
}
`,
      out: 'a 1\n',
    },
    len: {
      code: prog`
fn len<T, const N: usize>(
    _: &[T; N],
) -> usize {
    N
}

fn main() {
    let a = len(&[1, 2, 3]);
    let b = len(&['a'; 5]);
    println!("{a} {b}");
}
`,
      out: '3 5\n',
    },
  },
  breaks: {
    bound: {
      code: prog`
fn larger<T>(a: T, b: T) -> T {
    if a > b { a } else { b }
}

fn main() {
    println!("{}", larger(3, 8));
}
`,
      line: [2, 1],
      kind: 'compile',
      shows: 'error[E0369]: binary operation `>` cannot be applied to type `T`\n --> main.rs:2:10\n  |\n2 |     if a > b { a } else { b }\n  |        - ^ - T\n  |        |\n  |        T\n  |\nhelp: consider restricting type parameter `T` with trait `PartialOrd`\n  |\n1 | fn larger<T: std::cmp::PartialOrd>(a: T, b: T) -> T {\n  |            ++++++++++++++++++++++',
      match: 'binary operation `>` cannot be applied',
      why: 'T could be anything, also something without an order. Ask for it: T: PartialOrd.',
      fix: prog`
fn larger<T: PartialOrd>(a: T, b: T) -> T {
    if a > b { a } else { b }
}

fn main() {
    println!("{}", larger(3, 8));
}
`,
      out: '8\n',
    },
    out: {
      code: prog`
fn largest<T: PartialOrd>(v: &[T]) -> T {
    let mut best = v[0];
    for x in v {
        if *x > best {
            best = *x;
        }
    }
    best
}

fn main() {
    println!("{}", largest(&[3, 8, 5]));
}
`,
      line: [2, 1],
      kind: 'compile',
      shows: 'error[E0508]: cannot move out of type `[T]`, a non-copy slice\n --> main.rs:2:20\n  |\n2 |     let mut best = v[0];\n  |                    ^^^^\n  |                    |\n  |                    cannot move out of here\n  |                    move occurs because `v[_]` has type `T`, which does not implement the `Copy` trait\n  |\nhelp: if `T` implemented `Clone`, you could clone the value\n --> main.rs:1:12\n  |\n1 | fn largest<T: PartialOrd>(v: &[T]) -> T {\n  |            ^ consider constraining this type parameter with `Clone`\n2 |     let mut best = v[0];\n  |                    ---- you could clone this value\nhelp: consider borrowing here\n  |\n2 |     let mut best = &v[0];\n  |                    +\n\nerror[E0507]: cannot move out of `*x` which is behind a shared reference\n --> main.rs:5:20\n  |\n5 |             best = *x;\n  |                    ^^ move occurs because `*x` has type `T`, which does not implement the `Copy` trait\n  |\nhelp: if `T` implemented `Clone`, you could clone the value\n --> main.rs:1:12\n  |\n1 | fn largest<T: PartialOrd>(v: &[T]) -> T {\n  |            ^ consider constraining this type parameter with `Clone`\n...\n5 |             best = *x;\n  |                    -- you could clone this value',
      match: 'cannot move out of type `[T]`',
      why: 'Taking v[0] out would move it, unless T is Copy. i32 is, but the function must hold for every T.',
      fix: prog`
fn largest<T: PartialOrd + Copy>(v: &[T]) -> T {
    let mut best = v[0];
    for x in v {
        if *x > best {
            best = *x;
        }
    }
    best
}

fn main() {
    println!("{}", largest(&[3, 8, 5]));
}
`,
      out: '8\n',
    },
    mixed: {
      code: prog`
struct Stack<T> {
    all: Vec<T>,
}

fn main() {
    let mut s = Stack { all: vec![1] };
    s.all.push("two");
    println!("{}", s.all.len());
}
`,
      line: 7,
      kind: 'compile',
      shows: 'error[E0308]: mismatched types\n --> main.rs:7:16\n  |\n7 |     s.all.push("two");\n  |           ---- ^^^^^ expected integer, found `&str`\n  |           |\n  |           arguments to this method are incorrect\n  |',
      match: 'mismatched types',
      why: 'The 1 has settled that T is a number. One stack has one T, for all its values.',
      fix: prog`
struct Stack<T> {
    all: Vec<T>,
}

fn main() {
    let mut s = Stack { all: vec![1] };
    s.all.push(2);
    println!("{}", s.all.len());
}
`,
      out: '2\n',
    },
    four: {
      code: prog`
fn sum(a: [i32; 3]) -> i32 {
    a.iter().sum()
}

fn main() {
    println!("{}", sum([1, 2, 3, 4]));
}
`,
      line: [6, 1],
      kind: 'compile',
      shows: 'error[E0308]: mismatched types\n --> main.rs:6:24\n  |\n6 |     println!("{}", sum([1, 2, 3, 4]));\n  |                    --- ^^^^^^^^^^^^ expected an array with a size of 3, found one with a size of 4\n  |                    |\n  |                    arguments to this function are incorrect\n  |\nnote: function defined here\n --> main.rs:1:4\n  |\n1 | fn sum(a: [i32; 3]) -> i32 {\n  |    ^^^ -----------',
      match: 'expected an array with a size of 3',
      why: 'An array of 4 is another type than an array of 3. With const N, sum takes them all.',
      fix: prog`
fn sum<const N: usize>(a: [i32; N]) -> i32 {
    a.iter().sum()
}

fn main() {
    println!("{}", sum([1, 2, 3, 4]));
}
`,
      out: '10\n',
    },
  },
  arrange: {
    largest: {
      before: '',
      lines: ['fn largest<T: {{PartialOrd|Clone}} + Copy>(v: &[T]) -> T {', '    let mut best = v[0];', '    for &x in v {', '        best = if x {{>|<}} best { x } else { best };', '    }', '    best'],
      after: "}\n\nfn main() {\n    println!(\"{} {}\", largest(&[4, 9, 2]), largest(&['a', 'z']));\n}",
      out: '9 z\n',
    },
    pop: {
      before: 'struct Stack<T> {\n    all: Vec<T>,\n}\n\nimpl<T> Stack<T> {',
      lines: ['    fn push(&mut self, x: {{T|i32}}) {', '        self.all.push(x);', '    }', '    fn pop(&mut self) -> Option<T> {', '        self.all.{{pop|first}}()', '    }'],
      after: '}\n\nfn main() {\n    let mut s = Stack { all: vec!["a"] };\n    s.push("b");\n    let mut n = Stack { all: vec![1] };\n    println!("{:?} {:?}", s.pop(), n.pop());\n}',
      out: 'Some("b") Some(1)\n',
    },
  },
  makes: {
    unique: {
      starter: prog`
fn unique<T: PartialEq + Clone>(v: &[T]) -> Vec<T> {
    // your code here
    v.to_vec()
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (a, b) = text.split_once('\n').unwrap();
    let nums: Vec<i32> = a.split(' ').map(|x| x.parse().unwrap()).collect();
    let words: Vec<&str> = b.split_whitespace().collect();
    for x in unique(&nums) {
        print!("{x} ");
    }
    println!();
    for x in unique(&words) {
        print!("{x} ");
    }
    println!();
}
`,
      idiom: 'For long lists, a HashSet finds repeats faster. Then T needs Eq + Hash.',
    },
    ends: {
      starter: prog`
fn ends<T: PartialOrd + Copy>(v: &[T]) -> (T, T) {
    // your code here
    (v[v.len() - 1], v[0])
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (a, b) = text.split_once('\n').unwrap();
    let ints: Vec<i32> = a.split(' ').map(|x| x.parse().unwrap()).collect();
    let floats: Vec<f64> = b.trim().split(' ').map(|x| x.parse().unwrap()).collect();
    let (lo, hi) = ends(&ints);
    println!("{lo} {hi}");
    let (lo, hi) = ends(&floats);
    println!("{lo} {hi}");
}
`,
      idiom: 'For whole numbers, `v.iter().min()` and `max()` do it. Floats have no Ord, so they need `f64::min`.',
    },
    history: {
      starter: prog`
struct History<T> {
    now: T,
    old: Vec<T>,
}

impl<T> History<T> {
    fn set(&mut self, x: T) {
        // your code here
        self.now = x;
    }

    fn undo(&mut self) {
        // and here
        self.old.clear();
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let mut h = History {
        now: words.next().unwrap(),
        old: Vec::new(),
    };
    print!("{}", h.now);
    for w in words {
        if w == "undo" {
            h.undo();
        } else {
            h.set(w);
        }
        print!(" {}", h.now);
    }
    println!();
}
`,
      idiom: 'Editors do the same, with a second list for redo: undo moves a value from one to the other.',
    },
    last: {
      starter: prog`
struct Last<const N: usize> {
    cells: [i32; N],
    at: usize,
}

impl<const N: usize> Last<N> {
    fn push(&mut self, x: i32) {
        self.cells[self.at] = x;
        // your code here
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut three = Last::<3> { cells: [0; 3], at: 0 };
    let mut two = Last::<2> { cells: [0; 2], at: 0 };
    for word in text.split_whitespace() {
        let x = word.parse().unwrap();
        three.push(x);
        two.push(x);
    }
    let a: i32 = three.cells.iter().sum();
    let b: i32 = two.cells.iter().sum();
    println!("{a} {b}");
}
`,
      idiom: 'This is a ring buffer. `VecDeque` in the library is one that can grow.',
    },
  },
}
export default pack
