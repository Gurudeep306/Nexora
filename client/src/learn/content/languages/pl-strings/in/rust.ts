import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Text in Rust: String and &str. Outputs and messages are recorded from real runs. */

/** A whole program around the lines of main. */
export const main = (body: string, use = '') => `${use && `use ${use};\n\n`}fn main() {\n${body}}\n`
export const IO = 'std::io'

/** Reads one line without its line end. */
export const read = '    let mut line = String::new();\n    io::stdin().read_line(&mut line).unwrap();\n    let s = line.trim_end();\n'
export const readTwo =
  '    let mut first = String::new();\n    let mut second = String::new();\n    io::stdin().read_line(&mut first).unwrap();\n    io::stdin().read_line(&mut second).unwrap();\n    let (text, w) = (first.trim_end(), second.trim_end());\n'

const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-str-find': prog`
match text.find(word) {             // @start,miss
    Some(at) => println!("{at}"),   // @found
    None => println!("None"),       // @none
}
`,
    'pl-str-slice': prog`
let s = "report.pdf";             // @start
println!("{}", &s[start..end]);   // @ends,take
`,
    'pl-str-split': prog`
let fields: Vec<&str> =
    text.split(',').collect();    // @start,cut,last
println!("{}", fields.len());     // @after
`,
    'pl-str-build': prog`
let mut s = String::new();
for c in word.chars() {      // @start
    s = format!("{s}{c}");   // @add
}
let mut b = String::new();   // @room
for c in word.chars() {
    b.push(c);               // @push
}
println!("{b}");             // @after
`,
    'pl-str-parse': prog`
let mut n = 0;                     // @start
for c in text.chars() {
    match c.to_digit(10) {
        Some(d) => n = n*10 + d, // @digit
        None => panic!("no"),    // @bad
    }
}
println!("{n}");                   // @after
`,
  },
  syntax: {
    search: [
      'if let ',
      ['Some(at)', 'found: here is the position'],
      ' = ',
      ['s.find("at")', 'where it starts for the first time, or None'],
      ' {\n    println!("{at}");\n}\nif ',
      ['s.contains("dog")', 'only yes or no: true or false'],
      ' {\n    println!("a dog!");\n}',
    ],
    slice: [
      'let s = "2026-12-11";\nprintln!("{}", ',
      ['&', 'look at a part, copy nothing'],
      's[',
      ['5', 'start here'],
      '..',
      ['7', 'stop before this one'],
      ']);\nprintln!("{}", &s[',
      ['8..', 'no end: up to the last one'],
      ']);\nprintln!("{}", &s[',
      ['s.len() - 2..', 'the last two: Rust has no negative positions'],
      ']);',
    ],
    split: [
      'let fields: ',
      ['Vec<&str>', 'a list of pieces, all looking into line'],
      ' = ',
      ["line.split(',')", 'cut at every comma'],
      ['.collect()', 'put the pieces into the list'],
      ';\nlet words = "to  be or"',
      ['.split_whitespace()', 'cut at each run of spaces'],
      ';\nprintln!("{} {}", ',
      ['fields.join(" - ")', 'all pieces as one text, with this between'],
      ', words.count());',
    ],
    build: [
      'let ',
      ['mut s', 'mut: this text will change'],
      ' = String::new();\nfor i in 1..4 {\n    ',
      ['s.push_str(', 'add at the end, in place'],
      ['&i.to_string()', 'the number as text'],
      ');\n}\n',
      ["s.push('!');", 'one single character'],
    ],
    parse: [
      'let s = "  42 "',
      ['.trim()', 'spaces off both ends'],
      ';\nmatch ',
      ['s.parse::<i32>()', 'the whole text must be a number'],
      ' {\n    ',
      ['Ok(n)', 'it was: here it is'],
      ' => println!("{}", n + 1),\n    ',
      ['Err(_)', 'it was not a number'],
      ' => println!("not a number"),\n}',
    ],
  },
  bridge: {
    search: {
      code: 'if let Some(at) = s.find("at") {\n    println!("{at}");\n}',
      rows: {
        first: { code: 's.find("at")', look: 'find', means: 'option', note: 'You get `Some(5)`, not 5. Open it first.' },
        missing: { code: 'None', look: 'None' },
        whether: { code: 's.contains("at")', look: 'contains' },
        begins: { code: 's.starts_with("the")', look: 'starts_with' },
        last: { code: 's.rfind("at")', look: 'rfind', means: 'option' },
      },
    },
    slice: {
      code: 'println!("{}", &s[5..7]);\nprintln!("{}", &s[8..]);',
      rows: {
        middle: { code: '&s[5..7]', look: '[5..7]', note: 'Positions count bytes, not letters.' },
        tail: { code: '&s[8..]', look: '[8..]' },
        three: { code: '&s[s.len() - 3..]', look: '[len - 3..]' },
        copy: { code: '&s[5..7]', look: '[5..7]', means: 'shared', note: 'No: it borrows a part of s.' },
      },
    },
    split: {
      code: 'let fields: Vec<&str> = s.split(\',\').collect();\nprintln!("{}", fields.len());\nprintln!("{}", fields.join(", "));',
      rows: {
        comma: { code: "s.split(',')", look: 'split', means: 'iterator', note: 'Hands out one piece at a time. `collect` makes a list.' },
        end: { code: "\"a,b,\".split(',')", look: 'split', means: 'kept', note: '3 fields; the last is empty.' },
        words: { code: 's.split_whitespace()', look: 'split_whitespace' },
        join: { code: 'fields.join(", ")', look: '.join("")' },
      },
    },
    build: {
      code: 'let mut s = String::new();\nfor c in word.chars() {\n    s.push(c);\n}\nprintln!("{s}");',
      rows: {
        change: { none: true, instead: 'No `s[0] = …`, because a letter can take 1 to 4 bytes. Use `s.replace_range(0..1, "J")`.' },
        add: { code: 's.push_str(piece)', look: 'push_str' },
        finish: { code: 's', look: 'itself', note: 'It is a `String` all the time.' },
        reverse: { code: 's.chars().rev().collect()', look: 'rev' },
      },
    },
    parse: {
      code: 'let n: i32 = s.trim().parse().unwrap();\nprintln!("{}", n + 1);',
      rows: {
        trim: { code: 's.trim()', look: 'trim' },
        lower: { code: 's.to_lowercase()', look: 'to_lowercase' },
        replace: { code: 's.replace(" ", "-")', look: 'replace', means: 'all' },
        number: { code: 's.parse::<i32>()', look: 'parse' },
        bad: { code: '"12x".parse::<i32>()', look: 'parse', means: 'Err', note: 'An `Err`. You can’t reach the number without looking at it.' },
      },
    },
  },
  labs: {
    where: {
      code: main(prog`
    let s = "the cat sat";
    println!("first {}", s.find("at").unwrap());   // we know it is there
    println!("last {}", s.rfind("at").unwrap());
    println!("dog {}", if s.contains("dog") { "yes" } else { "no" });
`),
      out: 'first 5\nlast 9\ndog no\n',
    },
    date: {
      code: main(prog`
    let date = "2026-12-11";
    println!("year {}", &date[0..4]);
    println!("month {}", &date[5..7]);
    println!("day {}", &date[8..]);
`),
      out: 'year 2026\nmonth 12\nday 11\n',
    },
    fields: {
      code: main(prog`
    let line = "ravi,19,,Pune";
    let fields: Vec<&str> = line.split(',').collect();
    println!("{} fields", fields.len());
    for f in &fields {
        println!("[{f}]");
    }
`),
      out: '4 fields\n[ravi]\n[19]\n[]\n[Pune]\n',
    },
    cost: {
      code: main(prog`
    let mut s = String::new();
    let mut again = 0;
    for _ in 0..1000 {
        again += s.len();          // the old letters, copied
        s = format!("{s}x");       // s.push('x') makes no new text
    }
    println!("letters {}", s.len());
    println!("copied again {again}");
`),
      out: 'letters 1000\ncopied again 499500\n',
    },
    clean: {
      code: main(prog`
    let s = "  Asha Rao ";
    let s = s.trim();
    let s = s.to_lowercase();
    let s = s.replace(" ", "-");
    println!("{s}");
`),
      out: 'asha-rao\n',
    },
  },
  breaks: {
    'at-zero': {
      code: main(prog`
    let s = "the cat sat";
    if s.find("the").unwrap_or(0) > 0 {
        println!("found");
    } else {
        println!("not found");
    }
`),
      line: 3,
      kind: 'wrong',
      shows: 'not found\n',
      why: '`unwrap_or(0)` turns “missing” into 0. But 0 is also the very first position, so the two look the same.',
      fix: main(prog`
    let s = "the cat sat";
    if s.contains("the") {
        println!("found");
    } else {
        println!("not found");
    }
`),
      out: 'found\n',
    },
    month: {
      code: main(prog`
    let date = "2026-12-11";
    println!("{}", &date[5..6]);
`),
      line: 3,
      kind: 'wrong',
      shows: '1\n',
      why: 'The month is at 5 **and** 6. The end is left out, so it must be 7.',
      fix: main(prog`
    let date = "2026-12-11";
    println!("{}", &date[5..7]);
`),
      out: '12\n',
    },
    'two-spaces': {
      code: main(prog`
    let words = "red  blue".split(' ').count();
    println!("{words}");
`),
      line: 2,
      kind: 'wrong',
      shows: '3\n',
      why: "`split(' ')` cuts at every single space. Between the two spaces lies an empty word.",
      fix: main(prog`
    let words = "red  blue".split_whitespace().count();
    println!("{words}");
`),
      out: '2\n',
    },
    capital: {
      code: main(prog`
    let mut name = String::from("jo");
    name[0] = 'J';
    println!("{name}");
`),
      line: 3,
      kind: 'compile',
      shows: "error[E0277]: the type `str` cannot be indexed by `{integer}`\n --> main.rs:3:10\n  |\n3 |     name[0] = 'J';\n  |          ^ string indices are ranges of `usize`\n",
      match: 'cannot be indexed by',
      why: 'A letter can take 1 to 4 bytes, so “position 0” is not simply one letter. Say which bytes to replace.',
      fix: main(prog`
    let mut name = String::from("jo");
    name.replace_range(0..1, "J");
    println!("{name}");
`),
      out: 'Jo\n',
    },
    'text-sum': {
      code: main(prog`
    let w: Vec<&str> = "5 3".split(' ').collect();
    println!("{}", w[0].to_string() + w[1]);
`),
      line: [3, 2],
      kind: 'wrong',
      shows: '53\n',
      why: 'Both pieces are texts, so `+` joins them.',
      fix: main(prog`
    let w: Vec<i32> = "5 3".split(' ').map(|x| x.parse().unwrap()).collect();
    println!("{}", w[0] + w[1]);
`),
      out: '8\n',
    },
  },
  arrange: {
    'count-all': {
      before: 'fn main() {\n    let mut s = "aaaa";\n    let mut count = 0;',
      lines: ['    while let Some(at) = s.find("aa") {', '        count += 1;', '        s = &s[at + {{2|1}}..];', '    }', '    println!("{count}");'],
      after: '}',
      free: [[1, 2]],
      out: '2\n',
    },
    'last-dot': {
      before: 'fn main() {\n    let s = "report.final.pdf";',
      lines: ["    let dot = s.{{rfind|find}}('.').unwrap();", '    let name = &s[{{..dot|dot..}}];', '    let ending = &s[{{dot + 1..|dot..}}];'],
      after: '    println!("{name}");\n    println!("{ending}");\n}',
      free: [[1, 2]],
      out: 'report.final\npdf\n',
    },
    join: {
      before: 'fn main() {\n    let words = ["red", "green", "blue"];',
      lines: ['    let mut out = String::new();', '    for i in 0..words.len() {', '        if i {{> 0|< 9}} {', '            out.push_str(", ");', '        }', '        out.push_str(words[i]);'],
      after: '    }\n    println!("{out}");\n}',
      out: 'red, green, blue\n',
    },
    backwards: {
      before: 'fn main() {\n    let s = "stressed";',
      lines: ['    let mut out = String::new();', '    for c in s.chars(){{.rev()|}} {', '        out.push(c);', '    }', '    println!("{out}");'],
      after: '}',
      out: 'desserts\n',
    },
    digits: {
      before: 'fn main() {\n    let s = "407";',
      lines: ['    let mut n = 0;', '    for c in s.bytes() {', "        let d = i32::from(c - {{b'0'|0}});", '        n = n {{* 10|* 1}} + d;', '    }', '    println!("{}", n + 1);'],
      after: '}',
      out: '408\n',
    },
  },
  makes: {
    'every-start': { idiom: '`text.match_indices(w)` is ready-made, but it leaves out matches that overlap.', starter: main(`${readTwo}\n    // your code here\n    println!("{:?}", text.find(w));\n`, IO) },
    'after-at': { idiom: '`s.split_once(\'@\')` gives `Some((before, after))` or `None`.', starter: main(`${read}\n    // your code here\n    println!("{:?}", s.find('@'));\n`, IO) },
    'sum-fields': { idiom: '`filter_map(|f| f.parse::<i32>().ok())` keeps what is a number and drops the rest.', starter: main(`${read}\n    // your code here\n    println!("{s}");\n`, IO) },
    squeeze: { idiom: '`chars.dedup()` on a `Vec<char>` does exactly this.', starter: main(`${read}\n    // your code here: for c in s.chars() goes over the letters\n    println!("{s}");\n`, IO) },
    double: { idiom: '`parse` gives a `Result`. `match` makes you handle both cases.', starter: main(`${read}\n    // your code here\n    println!("{s}");\n`, IO) },
  },
  questions: {
    'st-sea-none': { code: 's.find("dog")', options: ['Some(0)', 'None', '-1'], answer: 1, miss: ['0 is a real position: the text would begin with dog.', '', 'A position is never below 0 here. Rust has a value of its own for “nothing”.'], explain: 'You get an Option: `Some(position)` or `None`. So nobody can take “not there” for a position.' },
    'st-spl-end': { code: '"a,b,".split(\',\').count()' },
    'st-bld-place': { code: 'let mut s = String::from("jo");\ns[0] = \'J\';', miss: ['The text could change, because of `mut`. But not with a position in [ ].', 'You are told: the line is refused.', ''], explain: 'It does not compile: a letter may take 1 to 4 bytes, so there is no `s[0]`. `s.replace_range(0..1, "J")` works.' },
    'st-prs-abc': { code: '"abc".parse::<i32>()', options: ['It stops with a panic', 'It gives an Err', 'It gives 0'], answer: 1, miss: ['That happens only if you write `unwrap()` behind it.', '', 'Then you could not tell it from the text “0”.'], explain: 'You get a Result: `Ok(number)` or `Err(reason)`. `match` opens it.' },
  },
}
export default pack
