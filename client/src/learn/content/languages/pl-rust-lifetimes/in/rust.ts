import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Lifetimes. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rust-lif-outlive': prog`
let r;                     // @name
{
  let s = String::from("{=w}"); // @make
  r = &s;                  // @point
  println!("{r}");         // @inside
}                          // @close
// println!("{r}");  no!   @after
`,
    'pl-rust-lif-shorter': prog`
fn longer<'a>(a: &'a str,
  b: &'a str) -> &'a str
{ … }
// in main
let x = String::from("{=x}"); // @first
let r;
{
  let y = String::from("{=y}"); // @second
  r = longer(&x, &y);      // @call
  println!("{r}");         // @use
}                          // @close
`,
    'pl-rust-lif-rules': prog`
fn {=f}(s: &str) -> &str   // @one
fn count(s: &str) -> usize // @none
fn pick(a: &str, b: &str)  // @two
    -> &str
fn get(&self, key: &str)   // @self
    -> &str
// two of them need no more  @after
`,
    'pl-rust-lif-record': prog`
struct Card<'a> {
  name: &'a str,
}
// in main
let text = line();         // @text
let card = Card {          // @card
  name: first(&text) };
println!("{}", card.name); // @read
// drop(text);  refused    @drop
// the card ends first     @after
`,
    'pl-rust-lif-back': prog`
fn size(n: i32)
    -> &'static str {
  if n < 10 { "small" }    // @pick
  else { "large" }         // @pick
}                          // @back
fn label(n: i32) -> String {
  let s = format!("no {n}"); // @build
  s                        // @own
}
let n = {=n};              // @start
let (a, b) = (size(n), label(n));
println!("{a} {b}");       // @after
`,
  },
  syntax: {
    times: [
      'let r;\n',
      ['{', 'from here on, s can live'],
      '\n    let s = String::from("hi");\n    r = ',
      ['&s', 'r is good while s lives'],
      ';\n',
      ['}', 's ends here, so r is not good any more'],
    ],
    tick: [
      'fn longer',
      ["<'a>", 'names a lifetime, called a'],
      '(x: ',
      ["&'a str", 'good for all of this time'],
      ", y: &'a str) -> ",
      ["&'a str", 'so the result is, too, and no longer'],
    ],
    filled: [
      ['fn first(s: &str) -> &str', 'what you write'],
      "\n",
      ["fn first<'a>(s: &'a str) -> &'a str", 'what the compiler reads: the same function'],
    ],
    field: [
      'struct Card',
      ["<'a>", 'a card looks at something for this time'],
      ' {\n    name: ',
      ["&'a str", 'an arrow, not a text of its own'],
      ',\n}\n\nfn parse(line: &str) -> ',
      ["Card<'_>", 'work it out: it is tied to line'],
    ],
    static: [
      'let a: ',
      ["&'static str", 'good until the program ends'],
      ' = ',
      ['"tea"', 'part of the program file'],
      ';\nfn make() -> ',
      ['String', 'gives the caller a text of its own'],
    ],
  },
  bridge: {},
  labs: {
    inner: {
      code: prog`
fn main() {
    let x = 1;
    let r;
    {
        let y = 2;
        r = &x;
        println!("{y}");
    }
    println!("{r}");
}
`,
      out: '2\n1\n',
    },
    'only-a': {
      code: prog`
fn first<'a>(
    a: &'a str,
    b: &str,
) -> &'a str {
    println!("not {b}");
    a
}

fn main() {
    let x = String::from("tea");
    let r;
    {
        let y = String::from("milk");
        r = first(&x, &y);
    }
    println!("{r}");
}
`,
      out: 'not milk\ntea\n',
    },
    trim: {
      code: prog`
fn clean(text: &str) -> &str {
    text.trim()
}

fn main() {
    let t = String::from("  hi ");
    let c = clean(&t);
    let short = c.len();
    let long = t.len();
    println!("{short} {long}");
}
`,
      out: '2 5\n',
    },
    'two-cards': {
      code: prog`
struct Card<'a> {
    name: &'a str,
}

fn main() {
    let text = String::from("Asha 82");
    {
        let name = &text[..4];
        let card = Card { name };
        println!("{}", card.name);
    }
    println!("{text}");
}
`,
      out: 'Asha\nAsha 82\n',
    },
    units: {
      code: prog`
fn unit(long: bool) -> &'static str {
    if long {
        "km"
    } else {
        "m"
    }
}

fn main() {
    let u = unit(true);
    println!("5 {u}");
}
`,
      out: '5 km\n',
    },
  },
  breaks: {
    late: {
      code: prog`
fn main() {
    let mut best = &0;
    for part in ["74", "82", "61"] {
        let mark: i32 = part.parse().unwrap();
        if mark > *best {
            best = &mark;
        }
    }
    println!("best {best}");
}
`,
      line: [6, 2],
      kind: 'compile',
      shows: 'error[E0597]: `mark` does not live long enough\n --> main.rs:6:20\n  |\n4 |         let mark: i32 = part.parse().unwrap();\n  |             ---- binding `mark` declared here\n5 |         if mark > *best {\n  |                   ----- borrow later used here\n6 |             best = &mark;\n  |                    ^^^^^ borrowed value does not live long enough\n7 |         }\n8 |     }\n  |     - `mark` dropped here while still borrowed',
      match: 'does not live long enough',
      why: 'mark is a new variable in every pass, and ends with it. best needs the number itself, not an arrow to it.',
      fix: prog`
fn main() {
    let mut best = 0;
    for part in ["74", "82", "61"] {
        let mark: i32 = part.parse().unwrap();
        if mark > best {
            best = mark;
        }
    }
    println!("best {best}");
}
`,
      out: 'best 82\n',
    },
    which: {
      code: prog`
fn longer(a: &str, b: &str) -> &str {
    if a.len() >= b.len() { a } else { b }
}

fn main() {
    println!("{}", longer("tea", "coffee"));
}
`,
      line: 1,
      kind: 'compile',
      shows: 'error[E0106]: missing lifetime specifier\n --> main.rs:1:32\n  |\n1 | fn longer(a: &str, b: &str) -> &str {\n  |              ----     ----     ^ expected named lifetime parameter\n  |\n  = help: this function\'s return type contains a borrowed value, but the signature does not say whether it is borrowed from `a` or `b`\nhelp: consider introducing a named lifetime parameter\n  |\n1 | fn longer<\'a>(a: &\'a str, b: &\'a str) -> &\'a str {\n  |          ++++     ++          ++          ++',
      match: 'missing lifetime specifier',
      why: 'The result may lead to a or to b, and the signature has to say so. The help line shows how to write it.',
      fix: prog`
fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}

fn main() {
    println!("{}", longer("tea", "coffee"));
}
`,
      out: 'coffee\n',
    },
    second: {
      code: prog`
fn or_guest<'a>(name: &'a str, other: &str) -> &'a str {
    if name.is_empty() { other } else { name }
}

fn main() {
    println!("{}", or_guest("", "guest"));
}
`,
      line: [1, 2],
      kind: 'compile',
      shows: 'error[E0621]: explicit lifetime required in the type of `other`\n --> main.rs:2:26\n  |\n2 |     if name.is_empty() { other } else { name }\n  |                          ^^^^^ lifetime `\'a` required\n  |\nhelp: add explicit lifetime `\'a` to the type of `other`\n  |\n1 | fn or_guest<\'a>(name: &\'a str, other: &\'a str) -> &\'a str {\n  |                                        ++',
      match: 'explicit lifetime required',
      why: 'The signature promises a part of name, but the body may hand back other. Both need the same lifetime.',
      fix: prog`
fn or_guest<'a>(name: &'a str, other: &'a str) -> &'a str {
    if name.is_empty() { other } else { name }
}

fn main() {
    println!("{}", or_guest("", "guest"));
}
`,
      out: 'guest\n',
    },
    temp: {
      code: prog`
struct Card<'a> {
    name: &'a str,
}

fn main() {
    let card = Card { name: "ASHA".to_lowercase().trim() };
    println!("{}", card.name);
}
`,
      line: 6,
      kind: 'compile',
      shows: 'error[E0716]: temporary value dropped while borrowed\n --> main.rs:6:29\n  |\n6 |     let card = Card { name: "ASHA".to_lowercase().trim() };\n  |                             ^^^^^^^^^^^^^^^^^^^^^         - temporary value is freed at the end of this statement\n  |                             |\n  |                             creates a temporary value which is freed while still in use\n7 |     println!("{}", card.name);\n  |                    --------- borrow later used here\n  |\nhelp: consider using a `let` binding to create a longer lived value\n  |\n6 ~     let binding = "ASHA".to_lowercase();\n7 ~     let card = Card { name: binding.trim() };\n  |',
      match: 'temporary value dropped while borrowed',
      why: 'to_lowercase makes a new text that nobody owns, so it is gone at the end of the line. Give it an owner first.',
      fix: prog`
struct Card<'a> {
    name: &'a str,
}

fn main() {
    let lower = "ASHA".to_lowercase();
    let card = Card { name: lower.trim() };
    println!("{}", card.name);
}
`,
      out: 'asha\n',
    },
    local: {
      code: prog`
fn greet<'a>(name: &'a str) -> &'a str {
    let text = format!("Hello, {name}!");
    &text
}

fn main() {
    println!("{}", greet("Om"));
}
`,
      line: [3, 1],
      kind: 'compile',
      shows: 'error[E0515]: cannot return reference to local variable `text`\n --> main.rs:3:5\n  |\n3 |     &text\n  |     ^^^^^ returns a reference to data owned by the current function',
      match: 'cannot return reference to local variable',
      why: 'text ends with the call. No lifetime can keep it alive: hand back the text itself.',
      fix: prog`
fn greet(name: &str) -> String {
    let text = format!("Hello, {name}!");
    text
}

fn main() {
    println!("{}", greet("Om"));
}
`,
      out: 'Hello, Om!\n',
    },
  },
  arrange: {
    pick: {
      lines: ["fn or_else<'a>(a: &'a str, b: {{&'a str|&str}}) -> &'a str {", '    if a.is_empty() {', '        return {{b|a}};', '    }', '    a', '}'],
      after: '\nfn main() {\n    println!("{}", or_else("", "guest"));\n    println!("{}", or_else("Om", "guest"));\n}',
      out: 'guest\nOm\n',
    },
    owned: {
      lines: ['fn badge(n: i32) -> {{String|&str}} {', '    let mut s = String::from("#");', '    s.push_str(&n.to_string());', '    {{s|&s}}', '}'],
      after: '\nfn main() {\n    println!("{}", badge(7));\n}',
      out: '#7\n',
    },
  },
  makes: {
    starts: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let letter = words.next().unwrap();
    for word in words {
        // your code here
        println!("{letter}? {word}");
    }
}
`,
      idiom: '`words.filter(|w| w.starts_with(letter)).last().unwrap_or("none")` says it in one line.',
    },
    common: {
      starter: prog`
fn common(a: &str, b: &str) -> String {
    // hand back a part of a instead: &str
    format!("{a} {b}")
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (a, b) = text.trim().split_once(' ').unwrap();
    println!("[{}]", common(a, b));
}
`,
      idiom: 'This n counts letters, and a slice counts bytes. For any language, add up `c.len_utf8()` instead.',
    },
    value: {
      starter: prog`
fn value(line: &str, key: &str) -> String {
    // hand back a part of line instead: &str
    format!("{key} in {line}")
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (line, key) = text.trim().split_once('\n').unwrap();
    println!("{}", value(line, key));
}
`,
      idiom: "Rather than `?`, Rust code would hand back an `Option<&'a str>`: there may be no value.",
    },
    best: {
      starter: prog`
struct Card<'a> {
    name: &'a str,
    mark: i32,
}

fn parse(line: &str) -> Card<'_> {
    // your code here
    Card {
        name: line,
        mark: 0,
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut best = Card { name: "", mark: -1 };
    for line in text.lines() {
        let card = parse(line);
        if card.mark > best.mark {
            best = card;
        }
    }
    println!("{} {}", best.name, best.mark);
}
`,
      idiom: '`text.lines().map(parse).max_by_key(|c| c.mark)` does the loop. On a tie, it takes the last.',
    },
    grade: {
      starter: prog`
fn grade(mark: i32) -> &'static str {
    // your code here
    if mark < 0 {
        "?"
    } else {
        "again"
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let words: Vec<&str> = text
        .split_whitespace()
        .map(|w| grade(w.parse().unwrap()))
        .collect();
    println!("{}", words.join(" "));
}
`,
      idiom: 'With ranges it is a table: `match mark { 80.. => "great", 60.. => "good", … }`.',
    },
  },
}
export default pack
