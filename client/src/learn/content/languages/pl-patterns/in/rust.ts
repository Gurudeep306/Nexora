import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/** Nested loops and patterns, in Rust. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-pat-rect': prog`
for _ in 1..=rows { // @start,row
  for _ in 1..=cols { // @again
    print!("*"); // @cell
  }
  println!(); // @line,done
}
`,
    'pl-pat-triangle': prog`
for r in 1..=n { // @start,row
  for _ in 1..=r { // @again
    print!("*"); // @cell
  }
  println!(); // @line,done
}
`,
    'pl-pat-pyramid': prog`
for r in 1..=n { // @start,row
  for _ in 1..=n - r {
    print!(" "); // @space
  }
  for _ in 1..=2 * r - 1 {
    print!("*"); // @star
  }
  println!(); // @line,done
}
`,
    'pl-pat-numbers': prog`
for r in 1..=n { // @start,row
  for c in 1..=n {
    print!("{:4}", r * c); // @cell
  }
  println!(); // @line,done
}
`,
    'pl-pat-frame': prog`
for r in 1..=n { // @start
  for c in 1..=n {
    if r == 1 || r == n   // @ask
      || c == 1 || c == n {
      print!("*"); // @star
    } else {
      print!(" "); // @space
    }
  }
  println!(); // @line,done
}
`,
  },
  syntax: {
    put: [['print!', 'print without ln: stay on this line'], '(', ['"*"', 'what to print'], ');'],
    upto: ['for ', ['c', 'the column'], ' in ', ['1', 'where it starts'], ['..=', 'up to and including'], ['r', 'the last column is the row number'], ' {'],
    spaces: ['for ', ['c', 'the column'], ' in ', ['1', 'where it starts'], ['..=', 'up to and including'], ['n - r', 'fewer spaces on every row'], ' {'],
    width: ['print!("', ['{:4}', 'a value goes here, in 4 places'], '", ', ['r * c', 'row times column'], ');'],
    edges: [['r == 1', 'the top row'], ' ', ['||', 'one yes is enough'], ' ', ['r == n', 'the bottom row'], ' || ', ['c == 1', 'the left column'], ' || ', ['c == n', 'the right column']],
  },
  bridge: {
    nest: {
      code: prog`
for _ in 1..=3 {
    for _ in 1..=5 {
        print!("*");
    }
    println!();
}`,
      rows: {
        stay: { code: 'print!("*");', look: 'print!("*");' },
        end: { code: 'println!();', look: 'println!();' },
      },
    },
    upto: {
      code: prog`
for r in 1..=n {
    for _ in 1..=r {
        print!("*");
    }
    println!();
}`,
      rows: {
        last: { code: '1..=r', look: 'rust', note: 'The = makes it include r. 1..r stops one before.' },
      },
    },
    repeat: {
      code: 'println!("{}{}", " ".repeat(n - r), "*".repeat(r));',
      rows: {
        many: { code: '"*".repeat(r)', look: '.repeat', note: 'r has to be a usize, the type for sizes.' },
      },
    },
    width: {
      code: prog`
for r in 1..=n {
    for c in 1..=n {
        print!("{:4}", r * c);
    }
    println!();
}`,
      rows: {
        four: { code: '{:4}', look: '{:4}' },
      },
    },
    edges: {
      code: prog`
if r == 1 || r == n || c == 1 || c == n {
    print!("*");
} else {
    print!(" ");
}`,
      rows: {
        any: { code: 'r == 1 || r == n', look: '== ||' },
      },
    },
  },
  labs: {
    rect: {
      code: prog`
fn main() {
    for _ in 1..=2 {
        for _ in 1..=4 {
            print!("*");
        }
        println!();
    }
}
`,
      out: '****\n****\n',
    },
    down: {
      code: prog`
fn main() {
    for r in 1..=3 {
        for _ in r..=3 {
            print!("*");
        }
        println!();
    }
}
`,
      out: '***\n**\n*\n',
    },
    lean: {
      code: prog`
fn main() {
    let n = 3;
    for r in 1..=n {
        for _ in 1..=n - r {
            print!(" ");
        }
        for _ in 1..=r {
            print!("*");
        }
        println!();
    }
}
`,
      out: '  *\n **\n***\n',
    },
    digits: {
      code: prog`
fn main() {
    for r in 1..=3 {
        for c in 1..=r {
            print!("{c}");
        }
        println!();
    }
}
`,
      out: '1\n12\n123\n',
    },
    count: {
      code: prog`
fn main() {
    let n = 4;
    for r in 1..=n {
        for c in 1..=n {
            if r == 1 || r == n || c == 1 || c == n {
                print!("*");
            } else {
                print!(" ");
            }
        }
        println!();
    }
}
`,
      out: '****\n*  *\n*  *\n****\n',
    },
  },
  breaks: {
    newline: {
      kind: 'wrong',
      line: 5,
      code: prog`
fn main() {
    for _ in 1..=2 {
        for _ in 1..=3 {
            print!("*");
            println!();
        }
    }
}
`,
      shows: '*\n*\n*\n*\n*\n*\n',
      why: 'The line ends after every star, because that line stands inside the inner loop. It belongs after it.',
      fix: prog`
fn main() {
    for _ in 1..=2 {
        for _ in 1..=3 {
            print!("*");
        }
        println!();
    }
}
`,
      out: '***\n***\n',
    },
    zero: {
      kind: 'wrong',
      line: [2, 3],
      code: prog`
fn main() {
    for r in 0..3 {
        for _ in 0..r {
            print!("*");
        }
        println!();
    }
}
`,
      shows: '\n*\n**\n',
      why: 'Counting from 0 makes the first row 0 stars long. Start the rows at 1, or print r + 1 stars.',
      fix: prog`
fn main() {
    for r in 1..=3 {
        for _ in 1..=r {
            print!("*");
        }
        println!();
    }
}
`,
      out: '*\n**\n***\n',
    },
    slope: {
      kind: 'wrong',
      line: 4,
      code: prog`
fn main() {
    let n = 3;
    for r in 1..=n {
        for _ in 1..=r {
            print!(" ");
        }
        for _ in 1..=r {
            print!("*");
        }
        println!();
    }
}
`,
      shows: ' *\n  **\n   ***\n',
      why: 'The spaces grow with the row, so every row is pushed further right. They have to shrink: n - r.',
      fix: prog`
fn main() {
    let n = 3;
    for r in 1..=n {
        for _ in 1..=n - r {
            print!(" ");
        }
        for _ in 1..=r {
            print!("*");
        }
        println!();
    }
}
`,
      out: '  *\n **\n***\n',
    },
    columns: {
      kind: 'wrong',
      line: 4,
      code: prog`
fn main() {
    for r in 3..=4 {
        for c in 1..=4 {
            print!("{} ", r * c);
        }
        println!();
    }
}
`,
      shows: '3 6 9 12 \n4 8 12 16 \n',
      why: 'Numbers with two digits push the rest along. Give every number the same width.',
      fix: prog`
fn main() {
    for r in 3..=4 {
        for c in 1..=4 {
            print!("{:4}", r * c);
        }
        println!();
    }
}
`,
      out: '   3   6   9  12\n   4   8  12  16\n',
    },
    corners: {
      kind: 'wrong',
      line: 5,
      code: prog`
fn main() {
    let n = 4;
    for r in 1..=n {
        for c in 1..=n {
            if (r == 1 || r == n) && (c == 1 || c == n) {
                print!("*");
            } else {
                print!(" ");
            }
        }
        println!();
    }
}
`,
      shows: '*  *\n    \n    \n*  *\n',
      why: '"And" wants a cell on two edges at once, which only the corners are. One edge is enough: "or".',
      fix: prog`
fn main() {
    let n = 4;
    for r in 1..=n {
        for c in 1..=n {
            if r == 1 || r == n || c == 1 || c == n {
                print!("*");
            } else {
                print!(" ");
            }
        }
        println!();
    }
}
`,
      out: '****\n*  *\n*  *\n****\n',
    },
  },
  arrange: {
    triangle: {
      before: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();`,
      lines: [
        '    for r in 1..=n {',
        '        for _ in 1..={{r|n}} {',
        '            print!("*");',
        '        }',
        '        println!();',
      ],
      after: prog`
    }
}
`,
      out: '*\n**\n***\n',
    },
    floyd: {
      before: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();`,
      lines: [
        '    let mut k = 1;',
        '    for r in 1..=n {',
        '        for _ in 1..={{r|n}} {',
        '            print!("{k:4}");',
        '            k = k + 1;',
        '        }',
        '        println!();',
      ],
      after: prog`
    }
}
`,
      out: '   1\n   2   3\n   4   5   6\n',
    },
  },
  makes: {
    rect: {
      starter: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let mut numbers = line.split_whitespace().map(|n| n.parse::<i32>().unwrap());
    let rows = numbers.next().unwrap();
    let cols = numbers.next().unwrap();
    for _ in 1..=rows {
        print!("*"); // one star is not a row
        println!();
    }
}
`,
      idiom: 'Text can repeat itself, so the inner loop becomes `"*".repeat(cols)`.',
    },
    down: {
      starter: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for r in 1..=n {
        for _ in 1..=r {
            print!("*");
        }
        println!();
    }
}
`,
      idiom: 'Or let the rows count down: `for r in (1..=n).rev()`, with r stars in each.',
    },
    pyramid: {
      starter: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for r in 1..=n {
        for _ in 1..=n - r {
            print!(" ");
        }
        for _ in 1..=r {
            print!("*");
        }
        println!();
    }
}
`,
      idiom: 'Each part in one go: `" ".repeat(n - r)`, then `"*".repeat(2 * r - 1)`.',
    },
    table: {
      starter: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for _ in 1..=n {
        for c in 1..=n {
            print!("{c:4}");
        }
        println!();
    }
}
`,
      idiom: '`{x:4}` puts numbers to the right but text to the left. `{x:>4}` is right for both.',
    },
    frame: {
      starter: prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();
    for r in 1..=n {
        for _ in 1..=n {
            if r == 1 || r == n {
                print!("*");
            } else {
                print!(" ");
            }
        }
        println!();
    }
}
`,
      idiom: 'With the question in `edge`, one line prints both: `print!("{}", if edge { \'*\' } else { \' \' })`.',
    },
  },
}
export default pack
