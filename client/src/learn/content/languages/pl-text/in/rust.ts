import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Characters and strings in Rust. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-text-codes': prog`
let word = "{=word}";   // @start,read
println!("{}",   // @print
  word.as_bytes()[0]);   // @print
`,
    'pl-text-utf8': prog`
let s = "aéन🙂";   // @start,char
println!("{}", s.len());   // @count
`,
    'pl-text-escape': prog`
let s = "a\t\"";   // @start,plain,pair
println!("{}", s);   // @print
`,
    'pl-text-join': prog`
let name = "Asha";   // @start
let score = 92;   // @number
let line = format!(   // @convert,join
  "{}: {}", name, score);   // @convert,join
println!("{}", line);   // @print
`,
    'pl-text-change': prog`
let mut s = String::from("cat");   // @start
s.replace_range(0..1, "b");   // @change
println!("{}", s);   // @print
`,
  },
  syntax: {
    bytes: [
      ['s', 'the text नमस्ते'],
      '.',
      ['len()', 'len counts bytes already: 18'],
    ],
    code: [
      ['\'A\'', 'one character, in single quotes'],
      ' ',
      ['as u32', 'as a number: 65'],
    ],
    length: [
      ['"नमस्ते"', 'a text in UTF-8'],
      '.',
      ['len()', 'counts bytes, not letters: 18'],
    ],
    escape: [
      '"',
      ['C:', 'ordinary characters'],
      ['\\\\', 'two typed, one kept: a backslash'],
      ['docs', 'ordinary again'],
      '"',
    ],
    template: [
      'format!("',
      ['{}', 'a gap for any value'],
      ': ',
      ['{}', 'the next gap'],
      '", ',
      ['name, score', 'what goes in, in order'],
      ')',
    ],
    equal: [
      ['a', 'one text'],
      ' ',
      ['==', 'same letters?'],
      ' ',
      ['b', 'the other text'],
    ],
  },
  bridge: {
    characters: {
      code: '\'A\' as u32\n(b\'A\' + 1) as char',
      rows: {
        type: { code: 'char', look: 'char', means: 'any', note: 'Any character, 4 bytes.' },
        quote: { code: '\'A\'', look: '\'A\'', note: 'Double quotes make a text, even with one letter.' },
        code: { code: '\'A\' as u32', look: 'as u32' },
        next: { code: '(b\'A\' + 1) as char', look: 'as char' },
      },
    },
    lengths: {
      code: 's.len()',
      rows: {
        length: { code: 's.len()', look: 's.len()', means: 'bytes', note: 'Counts bytes.' },
        chars: { code: 's.chars().count()', look: 'chars().count()' },
        bytes: { code: 's.len()', look: 'len()' },
      },
    },
    literals: {
      code: '"say \\"hi\\""\n"C:\\\\docs"\nr"C:\\docs"',
      rows: {
        quote: { code: '"say \\"hi\\""', look: '\\"' },
        back: { code: '"C:\\\\docs"', look: '\\\\' },
        raw: { code: 'r"C:\\docs"', look: 'r"…"' },
        many: { code: '"one\ntwo"', look: '"…"', means: 'lines', note: 'Ordinary quotes may run over several lines.' },
      },
    },
    joining: {
      code: 'a + &b\nn.to_string()',
      rows: {
        join: { code: 'a + &b', look: 'a + &b', note: 'a is used up.' },
        number: { code: 'n.to_string()', look: 'to_string()' },
        template: { code: 'format!("{}: {}", name, n)', look: '{}' },
      },
    },
    changing: {
      code: 'a == b\ns.replace_range(0..1, "b");',
      rows: {
        same: { code: 'a == b', look: '==' },
        order: { code: 'a < b', look: '<' },
        change: { code: 's.replace_range(0..1, "b");', look: 'replace_range', means: 'in', note: 'Changes s itself.' },
        upper: { code: 's.to_uppercase()', look: 'to_uppercase' },
      },
    },
  },
  labs: {
    'two-on': {
      code: prog`
fn main() {
    println!("{}", (b'A' + 2) as char);
}
`,
      out: 'C\n',
    },
    namaste: {
      code: prog`
fn main() {
    let s = "नमस्ते";
    println!("{}", s.len());
}
`,
      out: '18\n',
      ask: { options: ['6', '4', '18', '1'], answer: 2, miss: ['That is the number of characters. Your language counts bytes here.', 'You see four shapes, but the computer stores more than that.', '', 'It is one word, but the question is its length.'], why: 'Your language counts bytes here, and each of the 6 characters takes 3 bytes.' },
    },
    'count-escape': {
      code: prog`
fn main() {
    let s = "a\tb";
    println!("{}", s.len());
}
`,
      out: '3\n',
    },
    'one-two': {
      code: prog`
fn main() {
    let a = "1";
    let b = "2";
    println!("{}{}", a, b);
}
`,
      out: '12\n',
    },
    zebra: {
      code: prog`
fn main() {
    let a = "Zebra";
    let b = "apple";
    println!("{}", a < b);
}
`,
      out: 'true\n',
    },
  },
  breaks: {
    'next-letter': {
      code: prog`
fn main() {
    println!("{}", 'A' + 1);
}
`,
      line: 2,
      kind: 'compile',
      shows: 'error[E0369]: cannot add `{integer}` to `char`\n --> main.rs:2:24\n  |\n2 |     println!("{}", \'A\' + 1);\n  |                    --- ^ - {integer}\n  |                    |\n  |                    char',
      match: 'cannot add',
      why: 'Rust won\'t add a number to a char. b\'A\' is the letter as a byte, and bytes can be added.',
      fix: prog`
fn main() {
    println!("{}", (b'A' + 1) as char);
}
`,
      out: 'B\n',
    },
    face: {
      code: prog`
fn main() {
    let s = "🙂";
    println!("{}", s.len());
}
`,
      line: 3,
      kind: 'wrong',
      shows: '4\n',
      why: 'len() counts bytes, and an emoji takes 4. chars() walks through the characters.',
      fix: prog`
fn main() {
    let s = "🙂";
    println!("{}", s.chars().count());
}
`,
      out: '1\n',
    },
    path: {
      code: prog`
fn main() {
    println!("D:\notes");
}
`,
      line: 2,
      kind: 'wrong',
      shows: 'D:\notes\n',
      why: '\\n is a new line, even in the middle of a path. Type the backslash twice.',
      fix: prog`
fn main() {
    println!("D:\\notes");
}
`,
      out: 'D:\\notes\n',
    },
    total: {
      code: prog`
fn main() {
    println!("{}", "Total: ".to_string() + 7);
}
`,
      line: 2,
      kind: 'compile',
      shows: 'error[E0308]: mismatched types\n --> main.rs:2:44\n  |\n2 |     println!("{}", "Total: ".to_string() + 7);\n  |                                            ^ expected `&str`, found integer',
      match: 'mismatched types',
      why: '+ joins only text to text. A gap in the text takes any value.',
      fix: prog`
fn main() {
    println!("Total: {}", 3 + 4);
}
`,
      out: 'Total: 7\n',
    },
    classic: {
      code: prog`
fn main() {
    let mut s = String::from("cat");
    s[0] = 'b';
    println!("{}", s);
}
`,
      line: 3,
      kind: 'compile',
      shows: 'error[E0277]: the type `str` cannot be indexed by `{integer}`\n --> main.rs:3:7\n  |\n3 |     s[0] = \'b\';\n  |       ^ string indices are ranges of `usize`\n  |\n  = help: the trait `SliceIndex<str>` is not implemented for `{integer}`\n  = note: you can use `.chars().nth()` or `.bytes().nth()`\n          for more information, see chapter 8 in The Book: <https://doc.rust-lang.org/book/ch08-02-strings.html#indexing-into-strings>\nhelp: `usize` implements trait `SliceIndex<T>`\n --> /rustc/2d8144b7880597b6e6d3dfd63a9a9efae3f533d3/library/core/src/slice/index.rs:214:0\n  |\n  = note: `SliceIndex<[T]>`\n --> /rustc/2d8144b7880597b6e6d3dfd63a9a9efae3f533d3/library/core/src/bstr/traits.rs:197:0\n  |\n  = note: `SliceIndex<ByteStr>`\n  = note: required for `String` to implement `Index<{integer}>`',
      match: 'cannot be indexed',
      why: 'Letters have different sizes in UTF-8, so Rust has no s[0]. Replace a range of bytes.',
      fix: prog`
fn main() {
    let mut s = String::from("cat");
    s.replace_range(0..1, "b");
    println!("{}", s);
}
`,
      out: 'bat\n',
    },
  },
  arrange: {
    'three-on': {
      before: 'fn main() {',
      lines: [
        '    let first = b\'a\';',
        '    let code = first + {{3|2|4}};',
        '    println!("{}", code as char);',
      ],
      after: '}',
      out: 'd\n',
    },
    build: {
      before: 'fn main() {\n    let mut line = String::from("Asha");',
      lines: [
        '    line.push_str({{": "|" : "|":"}});',
        '    line.push_str("92");',
        '    println!("{}", line);',
      ],
      after: '}',
      out: 'Asha: 92\n',
    },
  },
  makes: {
    twice: {
      starter: prog`
fn main() {
    // This part reads d.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let d = text.chars().next().unwrap();

    println!("{}", d as u32 * 2);
}
`,
      idiom: '`d.to_digit(10)` is the usual way, and it notices when `d` is no digit.',
    },
    room: {
      starter: prog`
fn main() {
    // This part reads s.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let s = text.trim();

    let left = 20;
    println!("{} {}", s, left);
}
`,
      idiom: '`s.len()` counts bytes, so this is all there is to it.',
    },
    quoted: {
      starter: prog`
fn main() {
    // This part reads name.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let name = text.trim();

    println!("{}", name);
}
`,
      idiom: 'A raw text needs no doubling: `r#""C:\\"#`.',
    },
    report: {
      starter: prog`
fn main() {
    // This part reads name, right and total.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let parts: Vec<&str> = text.split_whitespace().collect();
    let (name, right, total) = (parts[0], parts[1], parts[2]);

    println!("{}", name);
}
`,
      idiom: 'Names can go inside the gaps: `println!("{name} scored {right} of {total}")`.',
    },
    hat: {
      starter: prog`
fn main() {
    // This part reads s.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut s = text.trim().to_string();

    println!("{}", s);
}
`,
      idiom: '`format!("h{}", &s[1..])` builds a new text and leaves `s` alone.',
    },
  },
  questions: {
    'pt-chg-still': { prompt: '`s` is "cat". A line says `s.to_uppercase();` and doesn’t store the answer. What is `s` now?', explain: '`to_uppercase` only reads s, and makes a new String, "CAT". Nobody keeps it. A `mut` String can change, but only with calls that write into it, such as `push_str`.' },
    'pt-lit-count': { code: '"x\\ny\\\\"' },
  },
}
export default pack
