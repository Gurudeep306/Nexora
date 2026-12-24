import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* String and &str. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rust-str-owned': prog`
let s =
  String::from("{=a} {=b}"); // @own
let i = s.find(' ').unwrap() + 1;
let w = &s[i..];           // @look
println!("{w}");           // @read
let t = "tea";             // @file
// one owner, two views    @after
`,
    'pl-rust-str-utf8': prog`
let s = "{=s}";            // @make
println!("{}", s.len());   // @len
for c in s.chars() {       // @chars
  println!("{c}");
}
// a cut inside a letter   @cut
// chars, not s[0]         @after
`,
    'pl-rust-str-build': prog`
let mut s =
  String::from("{=w}");    // @make
s.push('s');               // @push
s.push_str(", hot");       // @str
let t = s + "!";           // @plus
let f = format!("2 {t}");  // @format
println!("{f}");           // @after
`,
    'pl-rust-str-apart': prog`
let line = "{=l}";         // @line
let mut sum = 0;
for part in line.split(',') { // @split
  let p = part.trim();
  if let Ok(n) =
    p.parse::<i32>() {     // @parse
    sum += n;
  }
}
println!("{sum}");         // @after
`,
  },
  syntax: {
    two: [
      'let a = ',
      ['"tea"', 'a &str into the program file'],
      ';\nlet s = ',
      ['a.to_string()', 'a String: the letters are copied'],
      ';\nlet w = ',
      ['&s[1..]', 'a &str into s, without a copy'],
      ';\nfn show(',
      ['text: &str', 'reads any text, whoever owns it'],
      ') { … }\nshow(',
      ['&s', 'a String, lent as a &str'],
      ');',
    ],
    letters: [
      ['s.len()', 'bytes'],
      ';\n',
      ['s.chars().count()', 'letters'],
      ';\n',
      ['s.chars().next()', 'the first letter: Some(c), or None'],
      ';\nfor (i, c) in ',
      ['s.chars().enumerate()', 'place and letter, one after another'],
      ' { … }\n',
      ['s.chars().rev()', 'from the end'],
    ],
    add: [
      ["s.push('!')", 'one letter, in single quotes'],
      ';\n',
      ['s.push_str("abc")', 'a whole text'],
      ';\nlet t = ',
      ['s + "x"', 'takes s and adds to it'],
      ';\nlet f = ',
      ['format!("{t} {n}")', 'a new text, t stays'],
      ';\nlet l = ',
      ['words.join(", ")', 'a whole list, with this between'],
      ';',
    ],
    cut: [
      'for w in line.',
      ['split_whitespace()', 'the words'],
      ' { … }\nfor p in line.',
      ["split(',')", 'at every comma'],
      ' { … }\nlet p = p.',
      ['trim()', 'no spaces or line ends at its ends'],
      ';\nlet n = p.',
      ['parse::<i32>()', 'Ok(number), or Err(what went wrong)'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    copy: {
      code: prog`
fn main() {
    let s = "tea";
    let mut t = s.to_string();
    t.push('s');
    println!("{s} {t}");
}
`,
      out: 'tea teas\n',
    },
    rupee: {
      code: prog`
fn main() {
    let price = "₹50";
    let bytes = price.len();
    let chars = price.chars().count();
    println!("{bytes} {chars}");
}
`,
      out: '5 3\n',
    },
    dashes: {
      code: prog`
fn main() {
    let mut s = String::new();
    for w in ["a", "b", "c"] {
        s.push_str(w);
        s.push('-');
    }
    s.pop();
    println!("{s} {}", s.len());
}
`,
      out: 'a-b-c 5\n',
    },
    spaces: {
      code: prog`
fn main() {
    let s = "a  b";
    let one = s.split(' ').count();
    let two =
        s.split_whitespace().count();
    println!("{one} {two}");
}
`,
      out: '3 2\n',
    },
  },
  breaks: {
    borrow: {
      code: prog`
fn shout(text: &str) {
    println!("{}", text.to_uppercase());
}

fn main() {
    let mut name = String::from("hi ");
    name.push_str("asha");
    shout(name);
}
`,
      line: 8,
      kind: 'compile',
      shows: 'error[E0308]: mismatched types\n --> main.rs:8:11\n  |\n8 |     shout(name);\n  |     ----- ^^^^ expected `&str`, found `String`\n  |     |\n  |     arguments to this function are incorrect\n  |\nnote: function defined here\n --> main.rs:1:4\n  |\n1 | fn shout(text: &str) {\n  |    ^^^^^ ----------\nhelp: consider borrowing here\n  |\n8 |     shout(&name);\n  |           +',
      match: 'mismatched types',
      why: 'shout wants a view, not the text itself. Lend it with &, and name stays yours.',
      fix: prog`
fn shout(text: &str) {
    println!("{}", text.to_uppercase());
}

fn main() {
    let mut name = String::from("hi ");
    name.push_str("asha");
    shout(&name);
}
`,
      out: 'HI ASHA\n',
    },
    index: {
      code: prog`
fn main() {
    let word = String::from("mango");
    println!("{}", word[0]);
}
`,
      line: 3,
      kind: 'compile',
      shows: 'error[E0277]: the type `str` cannot be indexed by `{integer}`\n --> main.rs:3:25\n  |\n3 |     println!("{}", word[0]);\n  |                         ^ string indices are ranges of `usize`\n  |\n  = help: the trait `SliceIndex<str>` is not implemented for `{integer}`\n  = note: you can use `.chars().nth()` or `.bytes().nth()`\n          for more information, see chapter 8 in The Book: <https://doc.rust-lang.org/book/ch08-02-strings.html#indexing-into-strings>',
      match: 'cannot be indexed by',
      why: 'Letters have different widths, so there is no quick way to a place. Ask chars for the first one.',
      fix: prog`
fn main() {
    let word = String::from("mango");
    println!("{}", word.chars().next().unwrap());
}
`,
      out: 'm\n',
    },
    plus: {
      code: prog`
fn main() {
    let drink = "green " + "tea";
    println!("{drink}");
}
`,
      line: 2,
      kind: 'compile',
      shows: 'error[E0369]: cannot add `&str` to `&str`\n --> main.rs:2:26\n  |\n2 |     let drink = "green " + "tea";\n  |                 -------- ^ ----- &str\n  |                 |        |\n  |                 |        `+` cannot be used to concatenate two `&str` strings\n  |                 &str\n  |\n  = note: string concatenation requires an owned `String` on the left\nhelp: create an owned `String` from a string reference\n  |\n2 |     let drink = "green ".to_owned() + "tea";\n  |                         +++++++++++',
      match: 'cannot add `&str` to `&str`',
      why: 'Neither side owns a block that could grow. The left one has to be a String, or let format! do it.',
      fix: prog`
fn main() {
    let drink = "green ".to_string() + "tea";
    println!("{drink}");
}
`,
      out: 'green tea\n',
    },
    newline: {
      code: prog`
fn main() {
    let typed = "42\n";
    let n: i32 = typed.parse().unwrap();
    println!("{}", n + 1);
}
`,
      line: 3,
      kind: 'runtime',
      shows: '\nthread \'main\' panicked at main.rs:3:32:\ncalled `Result::unwrap()` on an `Err` value: ParseIntError { kind: InvalidDigit }\n',
      match: 'InvalidDigit',
      why: 'The line end is still in the text, and it is no digit. trim cuts it off.',
      fix: prog`
fn main() {
    let typed = "42\n";
    let n: i32 = typed.trim().parse().unwrap();
    println!("{}", n + 1);
}
`,
      out: '43\n',
    },
  },
  arrange: {
    shout: {
      lines: ['fn shout(words: &[&str]) -> String {', '    let mut out = {{String::new()|""}};', '    for w in words {', '        out.push_str(w);', "        out.push({{'!'|\"!\"}});", '    }', '    out', '}'],
      after: '\nfn main() {\n    println!("{}", shout(&["hi", "om"]));\n}',
      out: 'hi!om!\n',
    },
    sum: {
      lines: ['fn sum(line: &str) -> i32 {', '    let mut total = 0;', "    for part in line.split({{','|' '}}) {", '        let n: i32 = part.{{trim().parse()|parse().trim()}}.unwrap_or(0);', '        total += n;', '    }', '    total', '}'],
      after: '\nfn main() {\n    println!("{}", sum("7, x, 3"));\n}',
      out: '10\n',
    },
  },
  makes: {
    longest: {
      starter: prog`
fn longest(text: &str) -> &str {
    // your code here
    text.trim()
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    println!("[{}]", longest(&text));
}
`,
      idiom: '`max_by_key(|w| w.len())` is shorter, but on a tie it takes the last one.',
    },
    hide: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let word = text.trim();
    let mut out = String::new();
    // your code here
    out.push('?');
    println!("{word} {out}");
}
`,
      idiom: 'With an iterator: `.map(|(i, c)| if i + 2 < n { \'*\' } else { c }).collect::<String>()`.',
    },
    runs: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let word = text.trim();
    let mut out = String::new();
    // your code here
    out.push_str(word);
    println!("{out}");
}
`,
      idiom: '`v.chunk_by(|a, b| a == b)` hands out the runs of a slice, ready to be counted.',
    },
    bill: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut sum = 0;
    let mut bad = 0;
    for line in text.lines() {
        // your code here
        sum += line.len();
        bad += 1;
    }
    println!("{sum} {bad}");
}
`,
      idiom: 'Real programs keep the line number of what they could not read, and say it.',
    },
  },
}
export default pack
