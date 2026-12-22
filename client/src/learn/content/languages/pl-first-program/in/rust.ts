import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Your first program in Rust. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-run-pipeline': prog`
edit main.rs   # @write
rustc main.rs -o hello   # @compile,emit
./hello   # @load,run,output
`,
    'pl-line-by-line': prog`
fn main() {   // @start
    println!("Train 12");   // @s1
    println!("Pune");   // @s2
    println!("Goa");   // @s3
}   // @end
`,
    'pl-print-cursor': prog`
fn main() {   // @start
    print!("Go");   // @a
    println!("al");   // @b,nl
    println!("2-1");   // @c,end
}
`,
    'pl-skip-comments': prog`
println!("Pune");   // @start,s1
// println!("Agra"); @s2
println!("Goa");  // end @s3,note
`,
    'pl-three-gates': prog`
println!("Hello);   // @quote
println!("{}", 6 / n);   // @crash
println!("{}", 6 + 7);   // @sum
`,
  },
  syntax: {
    command: [
      ['rustc', 'the Rust compiler'],
      ' ',
      ['main.rs', 'the file you wrote'],
      ' ',
      ['-o hello', 'name the finished program hello'],
      ' ',
      ['&&', 'then, only if that worked'],
      ' ',
      ['./hello', 'run the finished program'],
    ],
    program: [
      ['fn main()', 'the program starts here'],
      ' ',
      ['{', 'opens the body of main'],
      '\n    ',
      ['println', 'prints text, then moves to a new line'],
      ['!', 'marks a macro: code the compiler expands'],
      '(',
      ['"Hello, world!"', 'the text to print; the quotes mark its ends'],
      ')',
      [';', 'ends the statement, like a full stop'],
      '\n',
      ['}', 'closes the body'],
    ],
    value: [
      ['println!', 'prints, then moves to a new line'],
      '("Total: ',
      ['{}', 'a gap for the next value'],
      '", ',
      ['92 + 85', 'worked out first, then fills the gap'],
      ');',
    ],
    comment: [
      ['println!("Pune")', 'the statement: the computer runs this'],
      [';', 'ends the statement, like a full stop'],
      '  ',
      ['//', 'a comment starts: the computer skips the rest'],
      ' ',
      ['first stop', 'a note for people'],
    ],
    message: [
      ['error', 'it must be fixed before the program runs'],
      '[',
      ['E0425', 'a code you can look up'],
      ']: ',
      ['cannot find value `totl`', 'what is wrong: no such name'],
      ' in this scope\n --> ',
      ['main.rs', 'the file'],
      ':',
      ['3', 'the line'],
      ':',
      ['20', 'how far along the line'],
    ],
  },
  bridge: {
    command: {
      code: 'rustc main.rs -o hello\n./hello',
      rows: {
        translate: { code: 'rustc main.rs -o hello', look: 'rustc', note: 'Real projects use cargo run, which does both steps.' },
        run: { code: './hello', look: './hello' },
      },
    },
    program: {
      code: 'fn main() {\n    println!("Hello, world!");\n}',
      rows: {
        start: { code: 'fn main() {', look: 'fn main' },
        tools: { none: true, instead: 'Nothing to bring in: println! is always there.' },
        print: { code: 'println!("Hello, world!");', look: 'println!' },
      },
    },
    printing: {
      code: 'print!("Hi");\nprintln!("Total: {}", 92 + 85);',
      rows: {
        stay: { code: 'print!("Hi");', look: 'print!' },
        next: { code: 'println!', look: 'println' },
        value: { code: 'println!("Total: {}", 177);', look: '{}' },
      },
    },
    layout: {
      code: 'println!("Pune");  // first stop',
      rows: {
        comment: { code: '// first stop', look: '//' },
        end: { code: ';', look: ';' },
        block: { code: '{ }', look: '{ }' },
      },
    },
    message: {
      code: 'error[E0425]: cannot find value `totl` in this scope\n --> main.rs:3:20',
      rows: {
        where: { code: 'main.rs:3:20', look: 'file:line:column' },
        what: { code: 'cannot find value', look: 'cannot find value' },
        when: { code: 'before it runs', look: 'check', note: 'Nothing has run yet.' },
      },
    },
  },
  labs: {
    hello: {
      code: prog`
fn main() {
    println!("Hello, world!");
}
`,
      out: 'Hello, world!\n',
    },
    swapped: {
      code: prog`
fn main() {
    println!("To: Mumbai");
    println!("From: Pune");
    println!("NexoraGuru Express");
}
`,
      out: 'To: Mumbai\nFrom: Pune\nNexoraGuru Express\n',
    },
    loading: {
      code: prog`
fn main() {
    print!("Loading");
    print!("...");
    println!("done");
}
`,
      out: 'Loading...done\n',
    },
    'switched-off': {
      code: prog`
fn main() {
    println!("Pune");
    // println!("Lonavala");
    println!("Mumbai"); // last stop
}
`,
      out: 'Pune\nMumbai\n',
    },
    change: {
      code: prog`
fn main() {
    println!("Change: {}", 100 - 30 + 20);
}
`,
      out: 'Change: 90\n',
    },
  },
  breaks: {
    typo: {
      code: prog`
fn main() {
    println!("start");
    prinltn!("end");
}
`,
      line: 3,
      kind: 'compile',
      shows: 'error: cannot find macro `prinltn` in this scope\n --> main.rs:3:5\n  |\n3 |     prinltn!("end");\n  |     ^^^^^^^',
      match: 'cannot find macro `prinltn`',
      why: 'Every name is checked before the program starts, so even "start" is not printed. Spell it println.',
      fix: prog`
fn main() {
    println!("start");
    println!("end");
}
`,
      out: 'start\nend\n',
    },
    'open-quote': {
      code: prog`
fn main() {
    println!("From: Pune);
}
`,
      line: 2,
      kind: 'compile',
      shows: 'error[E0765]: unterminated double quote string\n --> main.rs:2:14\n  |\n2 |       println!("From: Pune);\n  |  ______________^\n3 | | }\n  | |__^',
      match: 'unterminated double quote string',
      why: 'The text never ends, so the rest of the line is swallowed. Nothing runs. Close the text with a second quote.',
      fix: prog`
fn main() {
    println!("From: Pune");
}
`,
      out: 'From: Pune\n',
    },
    'inner-quotes': {
      code: prog`
fn main() {
    println!("She said "go"");
}
`,
      line: 2,
      kind: 'compile',
      shows: 'error: expected `,`, found `""`\n --> main.rs:2:27\n  |\n2 |     println!("She said "go"");\n  |                           ^^ expected `,`',
      match: 'expected `,`',
      why: 'The second quote ends the text early. What follows makes no sense as code. Write \\" for a quote inside text.',
      fix: prog`
fn main() {
    println!("She said \"go\"");
}
`,
      out: 'She said "go"\n',
    },
    layout: {
      code: prog`
fn main() {
    println!("Pune")
    println!("Mumbai");
}
`,
      line: 2,
      kind: 'compile',
      shows: 'error: expected `;`, found `println`\n --> main.rs:2:21\n  |\n2 |     println!("Pune")\n  |                     ^ help: add `;` here\n3 |     println!("Mumbai");\n  |     ------- unexpected token',
      match: 'expected `;`',
      why: 'Without the semicolon, two statements run together. End the first statement with a semicolon.',
      fix: prog`
fn main() {
    println!("Pune");
    println!("Mumbai");
}
`,
      out: 'Pune\nMumbai\n',
    },
    'wrong-name': {
      code: prog`
fn main() {
    let total = 70 + 90;
    println!("{}", totl);
}
`,
      line: 3,
      kind: 'compile',
      shows: 'error[E0425]: cannot find value `totl` in this scope\n --> main.rs:3:20\n  |\n3 |     println!("{}", totl);\n  |                    ^^^^\n  |\nhelp: a local variable with a similar name exists\n  |\n3 |     println!("{}", total);\n  |                       +',
      match: 'cannot find value `totl`',
      why: 'No name totl exists. The message gives the line, and often the name you meant. The name is total.',
      fix: prog`
fn main() {
    let total = 70 + 90;
    println!("{}", total);
}
`,
      out: '160\n',
    },
  },
  arrange: {
    total: {
      before: 'fn main() {',
      lines: [
        '    print!("{{Total: |Total:\\n|Total:\\t}}");',
        '    println!("{}", 92 + 85);',
        '    println!("\\"pass\\"");',
      ],
      after: '}',
      out: 'Total: 177\n"pass"\n',
    },
    ticket: {
      lines: [
        'fn main() {',
        '    println!("NexoraGuru Express");',
        '    {{println!|println|print!}}("From: Pune");',
        '    println!("To: Mumbai");',
        '}',
      ],
      out: 'NexoraGuru Express\nFrom: Pune\nTo: Mumbai\n',
    },
  },
  makes: {
    'two-lines': {
      starter: prog`
fn main() {
    println!("I can code");
    // your code here
}
`,
      idiom: 'One `println!` for each line of output.',
    },
    board: {
      starter: prog`
fn main() {
    // your code here
}
`,
      idiom: 'One `println!` for each line is the usual style.',
    },
    'marks-table': {
      starter: prog`
fn main() {
    println!("Name Marks");
    // your code here
}
`,
      idiom: 'A raw text needs no backslash for its quotes: `r#"Result: "pass""#`.',
    },
    quiet: {
      starter: prog`
fn main() {
    println!("Marks saved");
    println!("debug: step 2");
    println!("Goodbye");
}
`,
      idiom: 'Switch a line off while you test. Before you share the program, delete it.',
    },
    'fix-change': {
      starter: prog`
fn main() {
    // This part reads paid, first and second.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let paid: i32 = parts.next().unwrap().parse().unwrap();
    let first: i32 = parts.next().unwrap().parse().unwrap();
    let second: i32 = parts.next().unwrap().parse().unwrap();

    println!("Change: {}", paid - first + second);
}
`,
      idiom: '`paid - first - second` is right too. Choose the one that reads like your thought.',
    },
  },
  questions: {
    'pf-runs-when': { answer: 0, explain: 'Every name is checked before the program starts, whether or not its line would run.' },
    'pf-anat-main': { answer: 0, explain: 'The program starts at main, wherever main is in the file.' },
    'pf-print-end': { code: 'print!("A");\nprintln!("B");\nprintln!("C");' },
    'pf-layout-inside': { code: 'println!("5 // 2");', options: ['5 // 2', '5', '2', 'Nothing: it is an error'], answer: 0, miss: ['', 'Nothing is cut off: the mark is inside the quotes.', 'Nothing is worked out: it is a text.', 'Any character may stand between quotes, this mark too.'], explain: 'Inside quotes, // is just text. It starts a comment only outside them.' },
    'pf-err-line': { code: 'error: expected `;`\n --> main.rs:17:9' },
  },
}
export default pack
