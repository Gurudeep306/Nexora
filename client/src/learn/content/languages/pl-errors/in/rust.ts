import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-err-parse': prog`
let mut total = 0;               // @start
for word in words {
  match word.parse::<i32>() {    // @try
    Ok(n) => total += n,         // @add
    Err(_) =>                    // @fail
      println!("skip {word}"),
  }
}
println!("{total}");             // @done`,
    'pl-err-way': prog`
// in bill                       // @bill
let p = match price(item) {      // @price,fail
    Ok(p) => p,
    Err(e) => return Err(e),     // @pass
};
Ok(p + 5)                        // @add

// in main                       // @start
match bill("{=item}") {
    Ok(b) => println!("{b}"),    // @show
    Err(_) => println!("no bill"), // @catch
}`,
    'pl-err-refuse': prog`
if n > *balance {                // @start
    return Err("refused");       // @refuse
}
*balance -= n;                   // @take
Ok(())

println!("{balance} left");      // @done`,
    'pl-err-hide': prog`
for word in &words {             // @start
    match word.parse::<i32>() {
        Ok(n) => {
            total += n;          // @read
            count += 1;
        }
        Err(_) => skipped += 1,  // @bad
    }
}
// hide it
println!("{}",
    total / words.len());        // @hide
// say it
println!("{} {skipped}",
    total / count);              // @say`,
  },
  syntax: {
    catch: [
      'match ',
      ['word.parse::<i32>()', 'hands back Ok or Err, never a bare number'],
      ' {\n    ',
      ['Ok(n)', 'it worked; the number is n'],
      ' => total += n,\n    ',
      ['Err(_)', 'it failed; _ ignores the reason'],
      ' => println!("skip {word}"),\n}',
    ],
    way: [
      'fn bill(item: &str) -> ',
      ['Result<i32, String>', 'a number, or a reason'],
      ' {\n    let p = price(item)',
      ['?', 'on Err: hand it back from bill, now'],
      ';\n    ',
      ['Ok(p + 5)', 'it worked, with this value'],
      '\n}',
    ],
    refuse: [
      ['if n > *balance', 'check before anything changes'],
      ' {\n    return ',
      ['Err(', 'a refusal, with what follows'],
      ['"not enough".to_string()', 'the reason, for whoever reads it'],
      ');\n}\n*balance -= n;\n',
      ['Ok(())', 'it was done; nothing else to say'],
    ],
    quiet: [
      'fn average(marks: &[i32]) -> ',
      ['Option<i32>', 'a number, or nothing'],
      ' {\n    if marks.is_empty() {\n        return ',
      ['None', 'says: there is no answer'],
      ';\n    }\n    ',
      ['Some(', 'wraps a real answer'],
      'marks.iter().sum::<i32>() / marks.len() as i32)\n}',
    ],
  },
  bridge: {
    catch: {
      code: prog`
let n = match word.parse::<i32>() {
    Ok(n) => n,
    Err(_) => 0,
};
println!("{n}");`,
      rows: {
        try: { code: 'word.parse::<i32>()', look: 'Ok or Err', means: 'hands back' },
        fail: { code: 'Err(e) => …', look: 'match' },
        quiet: { code: 'the compiler refuses', look: 'refused', note: 'You can’t reach the number without saying what happens on `Err`.' },
      },
    },
    way: {
      code: prog`
fn bill(item: &str) -> Result<i32, String> {
    let p = price(item)?;
    Ok(p + 5)
}`,
      rows: {
        on: { code: 'price(item)?', look: '?', means: 'by hand', only: true },
        see: { code: '-> Result<i32, String>', look: 'in the result type' },
        nobody: { code: 'a warning: unused Result', look: 'warning', note: '`unwrap()` stops the program instead.' },
      },
    },
    refuse: {
      code: prog`
if n > *balance {
    return Err("not enough".to_string());
}
*balance -= n;`,
      rows: {
        refuse: { code: 'return Err(…)', look: 'return an error' },
        type: { code: 'String, or your own enum', look: 'enum' },
        text: { code: 'println!("{e}")', look: 'print e', note: 'With `Err(e)` in the match.' },
      },
    },
    quiet: {
      code: prog`
fn average(marks: &[i32]) -> Option<i32> {
    if marks.is_empty() {
        return None;
    }
    Some(marks.iter().sum::<i32>() / marks.len() as i32)
}`,
      rows: {
        only: { code: 'Err(TooMuch) => …', look: 'match' },
        none: { code: 'None', look: 'None', means: 'must be unpacked' },
        bug: { code: 'panic!("…")', look: 'panic' },
      },
    },
  },
  labs: {
    catch: {
      code: prog`
fn main() {
    for word in ["7", "x", "5"] {
        match word.parse::<i32>() {
            Ok(n) => println!("read {n}"),
            Err(_) => println!("{word} is not a number"),
        }
    }
}
`,
      out: 'read 7\nx is not a number\nread 5\n',
    },
    way: {
      code: prog`
fn price(item: &str) -> Result<i32, String> {
    match item {
        "tea" => Ok(20),
        "milk" => Ok(30),
        _ => Err("not on the menu".to_string()),
    }
}

fn bill(item: &str) -> Result<i32, String> {
    let p = price(item)?;       // on Err, bill ends here
    println!("bill ready");
    Ok(p + 5)
}

fn main() {
    for item in ["tea", "cake"] {
        match bill(item) {
            Ok(b) => println!("{b}"),
            Err(_) => println!("no bill"),
        }
    }
}
`,
      out: 'bill ready\n25\nno bill\n',
    },
    refuse: {
      code: prog`
fn take(balance: &mut i32, n: i32) -> Result<(), String> {
    if n > *balance {
        return Err(format!("can't take {n}, only {balance} left"));
    }
    *balance -= n;
    Ok(())
}

fn main() {
    let mut balance = 100;
    for n in [30, 90] {
        if let Err(e) = take(&mut balance, n) {
            println!("{e}");
        }
        println!("{balance} left");
    }
}
`,
      out: "70 left\ncan't take 90, only 70 left\n70 left\n",
    },
    quiet: {
      code: prog`
fn average(marks: &[i32]) -> Option<i32> {
    if marks.is_empty() {
        return None;
    }
    Some(marks.iter().sum::<i32>() / marks.len() as i32)
}

fn main() {
    for marks in [vec![80, 90], vec![]] {
        match average(&marks) {
            Some(a) => println!("{a}"),
            None => println!("no marks"),
        }
    }
}
`,
      out: '85\nno marks\n',
    },
  },
  breaks: {
    catch: {
      code: prog`
fn main() {
    let mut total = 0;
    let mut count = 0;
    for word in ["7", "x", "5"] {
        let n: i32 = word.parse().unwrap();
        total += n;
        count += 1;
    }
    println!("{total} from {count} numbers");
}
`,
      kind: 'runtime',
      line: 5,
      shows: "thread 'main' panicked at main.rs:5:35:\ncalled `Result::unwrap()` on an `Err` value: ParseIntError { kind: InvalidDigit }",
      match: 'on an `Err` value: ParseIntError',
      why: '`unwrap` means: I am sure it worked. For x it did not, so the whole program ends, and 5 is never read.',
      fix: prog`
fn main() {
    let mut total = 0;
    let mut count = 0;
    for word in ["7", "x", "5"] {
        if let Ok(n) = word.parse::<i32>() {
            total += n;
            count += 1;
        }
    }
    println!("{total} from {count} numbers");
}
`,
      out: '12 from 2 numbers\n',
    },
    way: {
      code: prog`
fn price(item: &str) -> Result<i32, String> {
    match item {
        "tea" => Ok(20),
        _ => Err("not on the menu".to_string()),
    }
}

fn bill(item: &str) -> Result<i32, String> {
    let p = price(item).unwrap();
    Ok(p + 5)
}

fn main() {
    match bill("cake") {
        Ok(b) => println!("{b}"),
        Err(_) => println!("no bill"),
    }
    println!("bye");
}
`,
      kind: 'runtime',
      line: 9,
      shows: "thread 'main' panicked at main.rs:9:25:\ncalled `Result::unwrap()` on an `Err` value: \"not on the menu\"",
      match: 'on an `Err` value: "not on the menu"',
      why: '`unwrap` ends the whole program on an `Err`. main was ready for the error, but it never got it.',
      fix: prog`
fn price(item: &str) -> Result<i32, String> {
    match item {
        "tea" => Ok(20),
        _ => Err("not on the menu".to_string()),
    }
}

fn bill(item: &str) -> Result<i32, String> {
    let p = price(item)?;
    Ok(p + 5)
}

fn main() {
    match bill("cake") {
        Ok(b) => println!("{b}"),
        Err(_) => println!("no bill"),
    }
    println!("bye");
}
`,
      out: 'no bill\nbye\n',
    },
    refuse: {
      code: prog`
fn take(balance: &mut i32, n: i32) -> Result<(), String> {
    *balance -= n;
    if *balance < 0 {
        return Err("refused".to_string());
    }
    Ok(())
}

fn main() {
    let mut balance = 100;
    if let Err(e) = take(&mut balance, 120) {
        println!("{e}");
    }
    println!("{balance} left");
}
`,
      kind: 'wrong',
      line: [2, 3],
      shows: 'refused\n-20 left\n',
      why: 'It refuses, but the money is already gone. Handing back an `Err` does not undo the lines before it.',
      fix: prog`
fn take(balance: &mut i32, n: i32) -> Result<(), String> {
    if n > *balance {
        return Err("refused".to_string());
    }
    *balance -= n;
    Ok(())
}

fn main() {
    let mut balance = 100;
    if let Err(e) = take(&mut balance, 120) {
        println!("{e}");
    }
    println!("{balance} left");
}
`,
      out: 'refused\n100 left\n',
    },
    quiet: {
      code: prog`
fn main() {
    let marks = [80, 90];
    let mut total = 0;
    for i in 1..=2 {
        total += marks.get(i).unwrap_or(&0);
    }
    println!("{}", total / 2);
}
`,
      kind: 'wrong',
      line: [4, 5],
      shows: '45\n',
      why: 'The loop starts at 1 and runs past the end. `get` reported that with `None`, and `unwrap_or(&0)` turned the report into a 0.',
      fix: prog`
fn main() {
    let marks = [80, 90];
    let mut total = 0;
    for i in 0..2 {
        total += marks[i];
    }
    println!("{}", total / 2);
}
`,
      out: '85\n',
    },
  },
  arrange: {
    try: {
      before: prog`
fn main() {
    for word in ["7", "x"] {`,
      lines: [
        '        let n = match {{word.parse::<i32>()|word}} {',
        '            {{Ok(v)|Some(v)}} => v,',
        '            {{Err(_)|None}} => -1,',
        '        };',
        '        println!("{n}");',
      ],
      free: [[1, 2]],
      after: '    }\n}\n',
      out: '7\n-1\n',
    },
    take: {
      before: 'fn take(balance: &mut i32, n: i32) -> Result<(), String> {',
      lines: [
        '    if {{n > *balance|n >= *balance|*balance > n}} {',
        '        return {{Err("refused".to_string())|Ok(())}};',
        '    }',
        '    *balance -= n;',
        '    Ok(())',
      ],
      after: prog`
}

fn main() {
    let mut balance = 100;
    for n in [100, 1] {
        match take(&mut balance, n) {
            Ok(()) => println!("{balance} left"),
            Err(e) => println!("{e}"),
        }
    }
}
`,
      out: '0 left\nrefused\n',
    },
  },
  makes: {
    sum: {
      idiom: '`if let Ok(n) = …` is a match with one arm and an else.',
      starter: prog`
use std::io;

fn main() {
    let text = io::read_to_string(io::stdin()).unwrap();
    let mut total = 0;
    let mut bad = 0;
    for word in text.split_whitespace().skip(1) {
        // a number goes into total, anything else is counted in bad
        total += 0 * word.len() as i32;
        bad += 1;
    }
    println!("{total} {bad}");
}
`,
    },
    order: {
      idiom: '`items.iter().map(|i| price(i)).sum()` can add up Results, and stops at the first Err.',
      starter: prog`
use std::io;

fn price(item: &str) -> Result<i32, String> {
    match item {
        "tea" => Ok(20),
        "milk" => Ok(30),
        _ => Err("not on the menu".to_string()),
    }
}

fn total(items: &[&str]) -> Result<i32, String> {
    let mut result = 0;
    for item in items {
        result += price(item).unwrap();
    }
    Ok(result)
}

fn main() {
    let text = io::read_to_string(io::stdin()).unwrap();
    let items: Vec<&str> = text.split_whitespace().skip(1).collect();
    // what if an item is not on the menu?
    println!("{}", total(&items).unwrap());
}
`,
    },
    withdraw: {
      idiom: '`if !(1..=*balance).contains(&n)` says both reasons in one line.',
      starter: prog`
use std::io;

fn take(balance: &mut i32, n: i32) -> Result<(), String> {
    // refuse first: return Err("refused".to_string());
    *balance -= n;
    Ok(())
}

fn main() {
    let text = io::read_to_string(io::stdin()).unwrap();
    let mut balance = 100;
    for word in text.split_whitespace().skip(1) {
        match take(&mut balance, word.parse().unwrap()) {
            Ok(()) => println!("{balance}"),
            Err(e) => println!("{e}"),
        }
    }
}
`,
    },
    average: {
      idiom: '`words.filter_map(|w| w.parse().ok())` keeps only the numbers.',
      starter: prog`
use std::io;

fn main() {
    let text = io::read_to_string(io::stdin()).unwrap();
    let mut total = 0;
    let mut count = 0;
    let mut skipped = 0;
    for word in text.split_whitespace().skip(1) {
        // which words count, and which are skipped?
        total += word.len() as i32;
        count += 0;
        skipped += 0;
    }
    println!("{} {skipped}", total + count);
}
`,
    },
  },
  questions: {
    'err-value': { title: 'An error as a value', prompt: 'a calls b. b fails and hands an error back to a. What happens to that error if a does nothing about it?', options: ['It jumps to main by itself', 'It goes no further than a', 'The program always ends', 'b runs again'], miss: ['This is an ordinary value. It jumps nowhere.', '', 'Only if a says so, for example with unwrap.', 'A returned call is over.'], explain: 'A value stays where it is handed. So a must look at it, and hand it on if it can’t help.' },
    'err-says': { options: ['It panics', 'It hands back an error beside the number', 'It hands back a box: either the number or an error', 'It hands back something that looks like an answer, without a word'], answer: 2, miss: ['Only if you ask for it, with unwrap.', 'It is one value, not two side by side.', '', 'It can’t stay quiet: you have to open the box.'], explain: '`parse` hands back a Result: Ok with the number, or Err with the reason.' },
    'err-try': {
      prompt: 'A function makes four calls. After each one it checks for an error, and hands it back at once. The second call fails. Which calls were made?',
      miss: ['The function is left at the check after the failure.', '', 'What was done before the failure has happened, and stays.', 'It never comes back to finish the rest.'],
      explain: 'Call 1 worked, call 2 failed. The function returns there, so 3 and 4 are never made.',
    },
  },
}
export default pack
