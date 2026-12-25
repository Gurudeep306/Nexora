import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Option, Result and ?. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rust-res-option': prog`
let r = find("{=k}");      // @find
let n = match r {          // @match
  Some(x) => x,            // @match
  None => 0,               // @match
};
let n = r.unwrap_or(0);    // @or
let n = r.unwrap();        // @unwrap
// open it first           @after
`,
    'pl-rust-res-chain': prog`
let s = "{=s}";
let n = s
  .split_whitespace()
  .next()                  // @next
  .and_then(               // @then
    |w| w.parse().ok())    // @then
  .map(|n: i32| n * 2)     // @map
  .unwrap_or(0);           // @or
println!("{n}");           // @after
`,
    'pl-rust-res-question': prog`
fn sum(s: &str) ->
 Result<i32, ParseIntError> {
  let mut n = 0;           // @call
  for w in s.split(' ') {
    n += w.parse::<i32>()?; // @add
  }
  Ok(n)                    // @ok
}
let r = sum("{=s}");       // @back
// main decides            @after
`,
    'pl-rust-res-reason': prog`
fn age(s: &str)
    -> Result<u32, String> { // @start
  let n: u32 = s.parse()
    .map_err(|_| format!(  // @parse
      "{s} is no number"))?; // @parse
  if n > 120 {             // @check
    return Err(format!(    // @check
      "{n} is too old"));  // @check
  }
  Ok(n)                    // @ok
}
// one Result for each     @after
`,
  },
  syntax: {
    open: [
      'match r { ',
      ['Some(x) => …, None => …', 'an arm for each case'],
      ' }\n',
      ['if let Some(x) = r', 'only if there is one'],
      ' { … }\n',
      ['let Some(x) = r else', 'leave here if there is none'],
      ' { return; };\nlet n = r.',
      ['unwrap_or(0)', 'the value, or this stand-in'],
      ';',
    ],
    steps: [
      'r.',
      ['map(|x| x * 2)', 'changes the value inside'],
      '\nr.',
      ['and_then(|x| look(x))', 'a next step that may give None itself'],
      '\nr.',
      ['filter(|x| *x > 5)', 'None, if the answer is no'],
      '\nr.',
      ['or(Some(9))', 'this one, if it was None'],
      '\nr.',
      ['ok_or("why")', 'from an Option to a Result'],
    ],
    mark: [
      'fn read(s: &str) -> ',
      ['Result<i32, ParseIntError>', 'Ok with a number, or Err with a reason'],
      ' {\n    let n: i32 = s.parse()',
      ['?', 'opens Ok, or leaves with the Err'],
      ';\n    ',
      ['Ok(n + 1)', 'the good end, wrapped'],
      '\n}',
    ],
    make: [
      'return ',
      ['Err(format!("no {key}"))', 'a reason with the details in it'],
      ';\ns.parse::<i32>().',
      ['map_err(|e| format!("{s}: {e}"))', 'puts another error in its place'],
      '?;\nfn main() -> ',
      ['Result<(), Box<dyn Error>>', 'takes in errors of every kind'],
    ],
  },
  bridge: {},
  labs: {
    both: {
      code: prog`
fn main() {
    let a = Some(3);
    let b: Option<i32> = None;
    let x = a.unwrap_or(5);
    let y = b.unwrap_or(10);
    println!("{}", x + y);
}
`,
      out: '13\n',
    },
    filter: {
      code: prog`
fn main() {
    let n = Some(4)
        .map(|n| n + 1)
        .filter(|n| n % 2 == 0)
        .or(Some(9));
    println!("{n:?}");
}
`,
      out: 'Some(9)\n',
    },
    quarter: {
      code: prog`
fn half(n: i32) -> Option<i32> {
    (n % 2 == 0).then_some(n / 2)
}

fn quarter(n: i32) -> Option<i32> {
    let h = half(n)?;
    println!("half {h}");
    half(h)
}

fn main() {
    println!("{:?}", quarter(6));
}
`,
      out: 'half 3\nNone\n',
    },
    empty: {
      code: prog`
fn main() {
    match "".parse::<i32>() {
        Ok(n) => println!("{n}"),
        Err(e) => println!("{e}"),
    }
}
`,
      out: 'cannot parse integer from empty string\n',
    },
  },
  breaks: {
    add: {
      code: prog`
fn main() {
    let v = [3, 8, 5];
    let best = v.iter().max();
    println!("{}", best + 1);
}
`,
      line: [4, 3],
      kind: 'compile',
      shows: 'error[E0369]: cannot add `{integer}` to `Option<&{integer}>`\n --> main.rs:4:25\n  |\n4 |     println!("{}", best + 1);\n  |                    ---- ^ - {integer}\n  |                    |\n  |                    Option<&{integer}>\n  |\n  |\n  = note: `Option<&{integer}>` is defined in another crate',
      match: 'cannot add',
      why: 'max gives an Option, since a list may be empty. Open it first, and then add.',
      fix: prog`
fn main() {
    let v = [3, 8, 5];
    if let Some(best) = v.iter().max() {
        println!("{}", best + 1);
    }
}
`,
      out: '9\n',
    },
    nested: {
      code: prog`
fn main() {
    let word = Some("7");
    let n: Option<i32> = word.map(|w| w.parse().ok());
    println!("{n:?}");
}
`,
      line: 3,
      kind: 'compile',
      shows: 'error[E0308]: mismatched types\n --> main.rs:3:26\n  |\n3 |     let n: Option<i32> = word.map(|w| w.parse().ok());\n  |            -----------   ^^^^^^^^^^^^^^^^^^^^^^^^^^^^ expected `Option<i32>`, found `Option<Option<_>>`\n  |            |\n  |            expected due to this\n  |\n  = note: expected enum `Option<i32>`\n             found enum `Option<Option<_>>`\nhelp: consider using `Option::expect` to unwrap the `Option<Option<_>>` value, panicking if the value is an `Option::None`\n  |\n3 |     let n: Option<i32> = word.map(|w| w.parse().ok()).expect("REASON");\n  |                                                      +++++++++++++++++',
      match: 'mismatched types',
      why: 'The step gives an Option itself, and map wraps it once more. and_then does not.',
      fix: prog`
fn main() {
    let word = Some("7");
    let n: Option<i32> = word.and_then(|w| w.parse().ok());
    println!("{n:?}");
}
`,
      out: 'Some(7)\n',
    },
    main: {
      code: prog`
fn main() {
    let n: i32 = "42".parse()?;
    println!("{}", n + 1);
}
`,
      line: [2, 1],
      kind: 'compile',
      shows: 'error[E0277]: the `?` operator can only be used in a function that returns `Result` or `Option` (or another type that implements `FromResidual`)\n --> main.rs:2:30\n  |\n1 | fn main() {\n  | --------- this function should return `Result` or `Option` to accept `?`\n2 |     let n: i32 = "42".parse()?;\n  |                              ^ cannot use the `?` operator in a function that returns `()`\n  |\nhelp: consider adding return type\n  |\n1 ~ fn main() -> Result<(), Box<dyn std::error::Error>> {\n2 |     let n: i32 = "42".parse()?;\n3 |     println!("{}", n + 1);\n4 +     Ok(())\n  |',
      match: 'can only be used in a function that returns',
      why: 'An error would have to leave main, and main hands back nothing. Give it a Result to return.',
      fix: prog`
fn main() -> Result<(), std::num::ParseIntError> {
    let n: i32 = "42".parse()?;
    println!("{}", n + 1);
    Ok(())
}
`,
      out: '43\n',
    },
    text: {
      code: prog`
fn check(n: i32) -> Result<i32, String> {
    if n < 0 {
        return Err("below zero");
    }
    Ok(n)
}

fn main() {
    println!("{:?}", check(-5));
}
`,
      line: [3, 1],
      kind: 'compile',
      shows: 'error[E0308]: mismatched types\n --> main.rs:3:20\n  |\n3 |         return Err("below zero");\n  |                --- ^^^^^^^^^^^^ expected `String`, found `&str`\n  |                |\n  |                arguments to this enum variant are incorrect\n  |\nhelp: the type constructed contains `&\'static str` due to the type of the argument passed\n --> main.rs:3:16\n  |\n3 |         return Err("below zero");\n  |                ^^^^------------^\n  |                    |\n  |                    this argument influences the type of `Err`\nhelp: try using a conversion method\n  |\n3 |         return Err("below zero".to_string());\n  |                                ++++++++++++',
      match: 'mismatched types',
      why: 'The signature promises a String, and a text in quotes is a &str. Make a String of it.',
      fix: prog`
fn check(n: i32) -> Result<i32, String> {
    if n < 0 {
        return Err("below zero".to_string());
    }
    Ok(n)
}

fn main() {
    println!("{:?}", check(-5));
}
`,
      out: 'Err("below zero")\n',
    },
  },
  arrange: {
    age: {
      before: 'fn main() {\n    let line = "age: 17";',
      lines: ['    let next = line', "        .split_once({{':'|','}})", '        .map(|(_, n)| n.trim())', '        .{{and_then|map}}(|n| n.parse::<i32>().ok())', '        .map(|n| n + 1)', '        .unwrap_or(0);'],
      after: '    println!("{next}");\n}',
      out: '18\n',
    },
    two: {
      before: 'use std::num::ParseIntError;\n',
      lines: ['fn add(a: &str, b: &str) -> Result<i32, ParseIntError> {', '    let x = a.parse::<i32>()?;', '    let sum = x + b.parse::<i32>(){{?|.ok()}};', '    {{Ok(sum)|sum}}', '}'],
      after: '\nfn main() {\n    println!("{:?}", add("2", "40"));\n}',
      out: 'Ok(42)\n',
    },
  },
  makes: {
    second: {
      starter: prog`
fn second(v: &[i32]) -> Option<i32> {
    // your code here
    v.first().copied()
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    match second(&v) {
        Some(n) => println!("{n}"),
        None => println!("none"),
    }
}
`,
      idiom: 'Later in this chapter you meet `?`. With it, the first line is `let top = v.iter().max()?;`: None goes straight back.',
    },
    port: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = text.lines();
    let key = lines.next().unwrap();
    // your code here
    let port = lines.count();
    println!("{key} {port}");
}
`,
      idiom: 'Real programs say it when a value is there but cannot be read. A wrong port is worth a message.',
    },
    totals: {
      starter: prog`
use std::num::ParseIntError;

fn total(line: &str) -> Result<i32, ParseIntError> {
    // your code here
    line.parse::<i32>()
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for line in text.lines() {
        match total(line) {
            Ok(n) => println!("{n}"),
            Err(_) => println!("bad"),
        }
    }
}
`,
      idiom: '`line.split_whitespace().map(|w| w.parse::<i32>()).sum()` gives the same Result in one line.',
    },
    password: {
      starter: prog`
fn check(word: &str) -> Result<(), String> {
    // your code here
    Err(word.to_string())
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for word in text.lines() {
        match check(word) {
            Ok(()) => println!("ok"),
            Err(why) => println!("{why}"),
        }
    }
}
`,
      idiom: 'A kinder check collects all faults in a Vec, so that nobody has to try three times.',
    },
  },
}
export default pack
