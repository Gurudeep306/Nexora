import type { LangPack } from '../../pack'
import { BT, prog } from '../../prog'

/** if, else and switch, in Rust. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-if-gate': prog`
if marks >= 40 { // @start,ask
  println!("pass"); // @yes,!no
} else { // @!yes
  println!("fail"); // @no,!yes
}
println!("done"); // @after
`,
    'pl-if-ladder': prog`
if marks >= 90 { // @start,t0
  println!("A"); // @y0
} else if marks >= 75 { // @t1,!y0
  println!("B"); // @y1,!y0
} else if marks >= 60 { // @t2,!y0,!y1
  println!("C"); // @y2,!y0,!y1
} else if marks >= 40 { // @t3,!y0,!y1,!y2
  println!("D"); // @y3,!y0,!y1,!y2
} else { // @!y0,!y1,!y2,!y3
  println!("F"); // @y4,!y0,!y1,!y2,!y3
}
`,
    'pl-if-nested': prog`
if ticket == 1 { // @start,q1
  if age >= 18 { // @q2,!buy
    println!("come in"); // @in,!young,!buy
  } else { // @!in,!buy
    println!("too young"); // @young,!in,!buy
  }
} else { // @!in,!young
  println!("buy a ticket"); // @buy,!in,!young
}
`,
    'pl-if-jump': prog`
match place {                     // @start
  1 => println!("gold"),        // @c0,l0
  2 => println!("silver"),      // @c1,l1
  3 => println!("bronze"),      // @c2,l2
  _ => println!("thanks"),   // @c3,l3
}                                 // @end
`,
    'pl-if-choose': prog`
let bigger =   // @start,pick
    if a > b { a } else { b };   // @fill,answer
`,
  },
  syntax: {
    if: [['if', 'what follows runs only on a yes'], ' ', ['marks >= 40', 'the question; it needs no ( )'], ' ', ['{ … }', 'the yes block'], ' ', ['else', 'otherwise, on a no'], ' ', ['{ … }', 'the no block']],
    chain: [['}', 'ends the block before'], ' ', ['else if', 'asked only when every answer above was no'], ' ', ['marks >= 40', 'the next question'], ' ', ['{', 'its block starts']],
    case: [['6 | 7', 'the values this arm is for'], ' ', ['=>', 'do this, and only this'], ' println!("weekend")', [',', 'ends the arm']],
    choose: [['if count == 1', 'the question'], ' ', ['{ "item" }', 'the value on a yes, with no ; inside'], ' ', ['else', 'required: there must always be a value'], ' ', ['{ "items" }', 'the value on a no']],
    both: ['if ', ['ticket == 1', 'the outer question'], ' ', ['&&', 'two ifs, one inside the other, in one'], ' ', ['age >= 18', 'the inner question'], ' {'],
  },
  bridge: {
    if: {
      code: prog`
if marks >= 40 {
    println!("pass");
} else {
    println!("fail");
}`,
      rows: {
        question: { code: 'if marks >= 40 {', look: 'if c {', note: 'No ( ) around the question.' },
        block: { code: '{ … }', look: '{}', means: 'required', note: 'Always required.' },
        what: { none: true, instead: 'A number is refused. Only true or false.' },
      },
    },
    chain: {
      code: prog`
if marks >= 75 {
    println!("B");
} else if marks >= 40 {
    println!("D");
} else {
    println!("F");
}`,
      rows: {
        next: { code: 'else if', look: 'else if' },
        last: { code: 'else', look: 'else' },
      },
    },
    switch: {
      code: prog`
match day {
    6 | 7 => println!("weekend"),
    _ => println!("weekday"),
}`,
      rows: {
        word: { code: 'match day', look: 'match x' },
        many: { code: '6 | 7 =>', look: 'a | b =>' },
        end: { code: '1 => …', look: '1 =>', note: 'Stops by itself.' },
        other: { code: '_ =>', look: '_ =>', note: 'Required, unless every value has its own arm.' },
      },
    },
    choose: {
      code: 'let word = if count == 1 { "item" } else { "items" };',
      rows: {
        pick: { code: 'if c { a } else { b }', look: 'if value', note: 'An ordinary if gives a value.' },
      },
    },
    nested: {
      code: prog`
if ticket == 1 {
    if age >= 18 {
        println!("come in");
    }
}`,
      rows: {
        flat: { code: 'ticket == 1 && age >= 18', look: '&&', note: 'The same as the two ifs, when neither has an else.' },
        belongs: { code: '} else {', look: '} else {', note: 'Belongs to the block it closes.' },
      },
    },
  },
  labs: {
    branch: {
      code: prog`
fn main() {
    let marks = 35;
    if marks >= 40 {
        println!("pass");
    } else {
        println!("fail");
        println!("needs {} more", 40 - marks);
    }
    println!("done");
}
`,
      out: 'fail\nneeds 5 more\ndone\n',
    },
    order: {
      code: prog`
fn main() {
    let marks = 82;
    if marks >= 40 {
        println!("D");
    } else if marks >= 60 {
        println!("C");
    } else if marks >= 75 {
        println!("B");
    } else {
        println!("F");
    }
}
`,
      out: 'D\n',
    },
    days: {
      code: prog`
fn main() {
    let day = 6;
    match day {
        6 | 7 => println!("weekend"),
        _ => println!("weekday"),
    }
}
`,
      out: 'weekend\n',
    },
    plural: {
      code: prog`
fn main() {
    let count = 0;
    let word = if count == 1 { "item" } else { "items" };
    println!("{count} {word}");
}
`,
      out: '0 items\n',
    },
    nested: {
      code: prog`
fn main() {
    let ticket = 1;
    let age = 12;
    if ticket == 1 {
        if age >= 18 {
            println!("come in");
        } else {
            println!("too young");
        }
    } else {
        println!("buy a ticket");
    }
}
`,
      out: 'too young\n',
    },
  },
  breaks: {
    block: {
      kind: 'compile',
      line: 3,
      code: prog`
fn main() {
    let marks = 72;
    if marks < 40
        println!("fail");
        println!("try again");
    println!("done");
}
`,
      shows: prog`
error: expected ${BT}{${BT}, found ${BT}println${BT}
 --> main.rs:4:9
  |
4 |         println!("fail");
  |         ^^^^^^^ expected ${BT}{${BT}
  |
note: the ${BT}if${BT} expression is missing a block after this condition
 --> main.rs:3:8
  |
3 |     if marks < 40
  |        ^^^^^^^^^^
help: you might have meant to write this as part of a block
  |
4 |         { println!("fail"); }
  |         +                   +`,
      match: 'expected `{`',
      why: 'Rust wants a block in { } after the question, even for one line.',
      fix: prog`
fn main() {
    let marks = 72;
    if marks < 40 {
        println!("fail");
        println!("try again");
    }
    println!("done");
}
`,
      out: 'done\n',
    },
    separate: {
      kind: 'wrong',
      line: [6, 9],
      code: prog`
fn main() {
    let marks = 82;
    if marks >= 75 {
        println!("B");
    }
    if marks >= 60 {
        println!("C");
    }
    if marks >= 40 {
        println!("D");
    }
}
`,
      shows: 'B\nC\nD\n',
      why: 'Three separate ifs are three separate questions, and 82 says yes to all of them. else if asks only after a no.',
      fix: prog`
fn main() {
    let marks = 82;
    if marks >= 75 {
        println!("B");
    } else if marks >= 60 {
        println!("C");
    } else if marks >= 40 {
        println!("D");
    }
}
`,
      out: 'B\n',
    },
    stop: {
      kind: 'compile',
      line: [3, 6],
      code: prog`
fn main() {
    let place = 2;
    match place {
        1 => println!("gold"),
        2 => println!("silver"),
        3 => println!("bronze"),
    }
}
`,
      shows: prog`
error[E0004]: non-exhaustive patterns: ${BT}i32::MIN..=0_i32${BT} and ${BT}4_i32..=i32::MAX${BT} not covered
 --> main.rs:3:11
  |
3 |     match place {
  |           ^^^^^ patterns ${BT}i32::MIN..=0_i32${BT} and ${BT}4_i32..=i32::MAX${BT} not covered
  |
  = note: the matched value is of type ${BT}i32${BT}
help: ensure that all possible cases are being handled by adding a match arm with a wildcard pattern, a match arm with multiple or-patterns as shown, or multiple match arms
  |
6 ~         3 => println!("bronze"),
7 ~         i32::MIN..=0_i32 | 4_i32..=i32::MAX => todo!(),
  |`,
      match: 'non-exhaustive patterns',
      why: 'match must have an answer for every number. The message names the ones you left out; _ covers them all.',
      fix: prog`
fn main() {
    let place = 2;
    match place {
        1 => println!("gold"),
        2 => println!("silver"),
        3 => println!("bronze"),
        _ => println!("thank you"),
    }
}
`,
      out: 'silver\n',
    },
    half: {
      kind: 'compile',
      line: 3,
      code: prog`
fn main() {
    let count = 1;
    let word = count == 1 ? "item" : "items";
    println!("{count} {word}");
}
`,
      shows: prog`
error: Rust has no ternary operator
 --> main.rs:3:27
  |
3 |     let word = count == 1 ? "item" : "items";
  |                           ^^^^^^^^^^^^^^^^^^
  |
  = help: use an ${BT}if-else${BT} expression instead`,
      match: 'Rust has no ternary operator',
      why: 'Rust has no ?: pair. Its if gives a value by itself.',
      fix: prog`
fn main() {
    let count = 1;
    let word = if count == 1 { "item" } else { "items" };
    println!("{count} {word}");
}
`,
      out: '1 item\n',
    },
    dangling: {
      kind: 'wrong',
      line: [7, 8],
      code: prog`
fn main() {
    let ticket = 1;
    let age = 12;
    if ticket == 1 {
        if age >= 18 {
            println!("come in");
        } else {
            println!("buy a ticket");
        }
    }
    println!("done");
}
`,
      shows: 'buy a ticket\ndone\n',
      why: 'The braces decide which if an else belongs to. This one belongs to the inner if.',
      fix: prog`
fn main() {
    let ticket = 1;
    let age = 12;
    if ticket == 1 {
        if age >= 18 {
            println!("come in");
        }
    } else {
        println!("buy a ticket");
    }
    println!("done");
}
`,
      out: 'done\n',
    },
  },
  arrange: {
    grades: {
      before: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let marks: i32 = line.trim().parse().unwrap();`,
      lines: [
        '    if marks >= 75 {',
        '        println!("B");',
        '    } else if marks {{>=|>}} 40 {',
        '        println!("D");',
        '    } else {',
        '        println!("F");',
      ],
      after: prog`
    }
}
`,
      out: 'D\n',
    },
    price: {
      before: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let age: i32 = line.trim().parse().unwrap();`,
      lines: [
        '    let mut price = 20;',
        '    if age {{<|<=}} 5 {',
        '        price = 0;',
        '    }',
        '    println!("{price}");',
      ],
      after: prog`
}
`,
      out: '20\n',
    },
  },
  makes: {
    result: {
      starter: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let marks: i32 = line.trim().parse().unwrap();
    // add the other half
    if marks >= 40 {
        println!("pass");
    }
}
`,
      idiom: 'Give the 40 a name at the top: `const PASS_MARK: i32 = 40;`.',
    },
    fare: {
      starter: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let age: i32 = line.trim().parse().unwrap();
    if age < 5 {
        println!("0");
    } else {
        println!("20");
    }
}
`,
      idiom: 'Ranges fit a `match`: `..=4 => 0`, `5..=17 | 60.. => 10`, `_ => 20`.',
    },
    days: {
      starter: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let day: i32 = line.trim().parse().unwrap();
    match day {
        7 => println!("weekend"),
        _ => println!("weekday"),
    }
}
`,
      idiom: '`match` is the everyday choice in Rust, and ranges fit in: `1..=5 => …`, `6 | 7 => …`.',
    },
    bigger: {
      starter: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let a = numbers.next().unwrap();
    let b = numbers.next().unwrap();
    let bigger = a; // not always
    println!("{bigger}");
}
`,
      idiom: 'Every number can do it: `a.max(b)`.',
    },
    door: {
      starter: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let ticket = numbers.next().unwrap();
    let age = numbers.next().unwrap();
    if ticket == 1 && age >= 18 {
        println!("come in");
    } else {
        println!("buy a ticket");
    }
}
`,
      idiom: 'A `match` can look at both at once: `(0, _) => …`, `(_, ..=17) => …`, `_ => …`.',
    },
  },
}
export default pack
