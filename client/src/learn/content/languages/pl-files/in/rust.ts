import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-file-write': prog`
{ // list.txt holds old text     // @start
let mut f =
    File::create("list.txt")?;   // @open
for word in words {
    writeln!(f, "{word}")?;      // @put
}
}                                // @close
// the end                       // @done`,
    'pl-file-lines': prog`
let f = File::open("prices.txt")?;
let mut total = 0;               // @start
for line in BufReader::new(f)
    .lines()                     // @end
{
    total += number(&line?)?;    // @read
}
println!("{total}");             // @done`,
    'pl-file-close': prog`
// in read_all(name)
let f = File::open(name)?;       // @open
for line in lines_of(&f) {
    check(&line?)?;              // @read,fail
}
Ok(())
// f ends, on every way out      // @close

// in the caller
println!("all read");            // @done
// or, if it got an Err
println!("bad line");            // @tell`,
    'pl-file-missing': prog`
let best =                       // @start
    match read_to_string(name) { // @look
        Ok(text) => text,        // @found
        Err(_) =>                // @fail
            "0".to_string(),     // @plan
    };
println!("{best}");              // @done`,
  },
  syntax: {
    write: [
      '{\n    let mut f = ',
      ['File::create', 'for writing: starts from empty'],
      '("list.txt")',
      ['?', 'on failure: hand the error back'],
      ';\n    ',
      ['writeln!(f,', 'println, but into the file'],
      ' "tea")?;\n',
      ['}', 'f ends here, and the file is closed'],
    ],
    lines: [
      'let f = File::open("prices.txt")?;\nfor line in ',
      ['BufReader::new(f)', 'reads larger pieces, for speed'],
      ['.lines()', 'one line each time round, no newline'],
      ' {\n    println!("{}", ',
      ['line?', 'each read can fail, so each is a Result'],
      ');\n}',
    ],
    close: [
      'fn total() -> Result<i32, Box<dyn Error>> {\n    let ',
      ['f', 'f owns the open file'],
      ' = File::open("marks.txt")?;\n    let n = work(&f)',
      ['?', 'may leave the function here'],
      ';\n    Ok(n)\n',
      ['}', 'either way f ends, and closes its file'],
    ],
    missing: [
      'let best = match ',
      ['fs::read_to_string', 'hands back the text, or an error'],
      '("best.txt") {\n    Ok(text) => text,\n    Err(e) if e.kind() == ',
      ['ErrorKind::NotFound', 'only this reason: no such file'],
      ' => ',
      ['"0".to_string()', 'the plan for the first run'],
      ',\n    Err(e) => ',
      ['return Err(e)', 'any other reason is passed on'],
      ',\n};',
    ],
  },
  bridge: {
    write: {
      code: prog`
let mut f = File::create("list.txt")?;
writeln!(f, "tea")?;`,
      rows: {
        write: { code: 'File::create("list.txt")', look: 'Create', note: 'Small files: `fs::write(name, text)`.' },
        add: { code: 'File::options().append(true).open(name)', look: 'append' },
        all: { code: 'fs::read_to_string("list.txt")', look: 'read in one call' },
      },
    },
    lines: {
      code: prog`
for line in BufReader::new(f).lines() {
    println!("{}", line?);
}`,
      rows: {
        loop: { code: 'for line in reader.lines()', look: 'for line', means: 'each is a Result' },
        mark: { code: 'cut off by lines', look: 'cut off', note: '`read_line` keeps it.' },
        stop: { code: 'by itself', look: 'by itself' },
      },
    },
    close: {
      code: prog`
{
    let f = File::open("list.txt")?;
    work(&f)?;
}`,
      rows: {
        how: { code: 'write nothing', look: 'nothing' },
        when: { code: 'when its owner ends', look: 'block', note: 'Mostly the end of the block. `drop(f)` closes it sooner.' },
        forget: { code: 'can’t happen', look: 'can’t happen' },
      },
    },
    missing: {
      code: prog`
let text = fs::read_to_string("best.txt");
if text.is_err() {
    println!("no such file");
}`,
      rows: {
        says: { code: 'Err(e)', look: 'Err' },
        only: { code: 'e.kind() == ErrorKind::NotFound', look: 'by its kind' },
        ask: { code: 'Path::new("best.txt").exists()', look: 'exists' },
      },
    },
  },
  labs: {
    write: {
      code: prog`
use std::fs::{self, File};
use std::io::{self, Write};

fn main() -> io::Result<()> {
    {
        let mut f = File::create("list.txt")?;
        writeln!(f, "tea")?;
        writeln!(f, "milk")?;
    }
    {
        let mut f = File::create("list.txt")?;
        writeln!(f, "rice")?;
    }
    print!("{}", fs::read_to_string("list.txt")?);
    Ok(())
}
`,
      out: 'rice\n',
    },
    lines: {
      code: prog`
use std::fs::{self, File};
use std::io::{self, BufRead, BufReader};

fn main() -> io::Result<()> {
    fs::write("list.txt", "tea\n\nmilk\n")?;

    let mut count = 0;
    let f = File::open("list.txt")?;
    for line in BufReader::new(f).lines() {
        count += 1;
        println!("{count} {}", line?);
    }
    println!("{count} lines");
    Ok(())
}
`,
      out: '1 tea\n2 \n3 milk\n3 lines\n',
    },
    close: {
      code: prog`
use std::error::Error;
use std::fs::{self, File};
use std::io::{BufRead, BufReader};

struct Marks {
    file: File,
}

impl Drop for Marks {
    fn drop(&mut self) {        // runs when a Marks ends
        println!("closed");
    }
}

fn read_marks() -> Result<(), Box<dyn Error>> {
    let marks = Marks { file: File::open("marks.txt")? };
    for line in BufReader::new(&marks.file).lines() {
        let n: i32 = line?.parse()?;
        println!("{n}");
    }
    Ok(())
}

fn main() {
    fs::write("marks.txt", "80\nx\n").unwrap();
    if read_marks().is_err() {
        println!("bad line");
    }
}
`,
      out: '80\nclosed\nbad line\n',
    },
    missing: {
      code: prog`
use std::fs;
use std::io::{self, ErrorKind};

fn visit() -> io::Result<()> {
    let mut n: i32 = match fs::read_to_string("visits.txt") {
        Ok(text) => text.parse().unwrap_or(0),
        Err(e) if e.kind() == ErrorKind::NotFound => 0,
        Err(e) => return Err(e),
    };
    n += 1;
    fs::write("visits.txt", n.to_string())?;
    println!("visit {n}");
    Ok(())
}

fn main() -> io::Result<()> {
    let _ = fs::remove_file("visits.txt");  // so that this is the first run
    visit()?;
    visit()
}
`,
      out: 'visit 1\nvisit 2\n',
    },
  },
  breaks: {
    write: {
      code: prog`
use std::fs;
use std::io;

fn main() -> io::Result<()> {
    fs::write("list.txt", "tea\n")?;
    fs::write("list.txt", "milk\n")?;
    print!("{}", fs::read_to_string("list.txt")?);
    Ok(())
}
`,
      kind: 'wrong',
      line: 6,
      shows: 'milk\n',
      why: 'The second `fs::write` starts from empty again, and tea is gone. To add at the end, open the file with `append(true)`.',
      fix: prog`
use std::fs;
use std::io::{self, Write};

fn main() -> io::Result<()> {
    fs::write("list.txt", "tea\n")?;
    let mut f = fs::File::options().append(true).open("list.txt")?;
    writeln!(f, "milk")?;
    print!("{}", fs::read_to_string("list.txt")?);
    Ok(())
}
`,
      out: 'tea\nmilk\n',
    },
    lines: {
      code: prog`
use std::fs::{self, File};
use std::io::{self, BufRead, BufReader};

fn main() -> io::Result<()> {
    fs::write("list.txt", "tea\nmilk\ntea\n")?;

    let (mut lines, mut tea) = (0, 0);
    let mut reader = BufReader::new(File::open("list.txt")?);
    let mut line = String::new();
    while reader.read_line(&mut line)? > 0 {
        lines += 1;
        if line == "tea" {
            tea += 1;
        }
        line.clear();
    }
    println!("{lines} lines, {tea} tea");
    Ok(())
}
`,
      kind: 'wrong',
      line: [12, 10],
      shows: '3 lines, 0 tea\n',
      why: '`read_line` keeps the newline, so line is `"tea\\n"`, and that is not equal to `"tea"`. `trim_end` cuts it off.',
      fix: prog`
use std::fs::{self, File};
use std::io::{self, BufRead, BufReader};

fn main() -> io::Result<()> {
    fs::write("list.txt", "tea\nmilk\ntea\n")?;

    let (mut lines, mut tea) = (0, 0);
    let mut reader = BufReader::new(File::open("list.txt")?);
    let mut line = String::new();
    while reader.read_line(&mut line)? > 0 {
        lines += 1;
        if line.trim_end() == "tea" {
            tea += 1;
        }
        line.clear();
    }
    println!("{lines} lines, {tea} tea");
    Ok(())
}
`,
      out: '3 lines, 2 tea\n',
    },
    close: {
      code: prog`
use std::fs::{self, File};
use std::io::{self, BufWriter, Write};

fn main() -> io::Result<()> {
    let mut f = BufWriter::new(File::create("list.txt")?);
    writeln!(f, "tea")?;
    writeln!(f, "milk")?;

    let text = fs::read_to_string("list.txt")?;
    println!("{} lines", text.lines().count());
    Ok(())
}
`,
      kind: 'wrong',
      line: [7, 5, 6],
      shows: '0 lines\n',
      why: 'f lives until the end of main. Until then both words wait in its buffer, and the file on the disk is empty.',
      fix: prog`
use std::fs::{self, File};
use std::io::{self, BufWriter, Write};

fn main() -> io::Result<()> {
    {
        let mut f = BufWriter::new(File::create("list.txt")?);
        writeln!(f, "tea")?;
        writeln!(f, "milk")?;
    }

    let text = fs::read_to_string("list.txt")?;
    println!("{} lines", text.lines().count());
    Ok(())
}
`,
      out: '2 lines\n',
    },
    missing: {
      code: prog`
use std::fs;

fn main() {
    let best = fs::read_to_string("best.txt").unwrap();
    println!("best: {best}");
}
`,
      kind: 'runtime',
      line: 4,
      shows: "thread 'main' panicked at main.rs:4:47:\ncalled `Result::unwrap()` on an `Err` value: Os { code: 2, kind: NotFound, message: \"No such file or directory\" }",
      match: 'kind: NotFound',
      why: '`unwrap` ends the program, and shows the reason: NotFound. On the first run that is normal, so plan for it.',
      fix: prog`
use std::fs;

fn main() {
    let best = fs::read_to_string("best.txt").unwrap_or("0".to_string());
    println!("best: {best}");
}
`,
      out: 'best: 0\n',
    },
  },
  arrange: {
    add: {
      before: prog`
use std::fs::{self, File};
use std::io::{self, Write};

fn main() -> io::Result<()> {
    fs::write("list.txt", "old\n")?;
`,
      lines: [
        '    fs::write("list.txt", {{"tea\\n"|"milk\\n"}})?;',
        '    let mut f = File::options().{{append(true)|write(true)}}.open("list.txt")?;',
        '    writeln!(f, "milk")?;',
        '    print!("{}", fs::read_to_string("list.txt")?);',
      ],
      free: [[0, 1]],
      after: prog`
    Ok(())
}
`,
      out: 'tea\nmilk\n',
    },
    safe: {
      before: prog`
use std::fs::{self, File};
use std::io::Read;

fn close(f: File) {
    drop(f);
    println!("closed");
}

fn main() {
    for mark in ["7", "x"] {
        fs::write("mark.txt", mark).unwrap();
        let mut text = String::new();
`,
      lines: [
        '        let mut f = File::open("mark.txt").unwrap();',
        '        f.read_to_string(&mut text).unwrap();',
        '        match {{text.parse::<i32>()|text}} {',
        '            Ok(n) => println!("{n}"),',
        '            {{Err(_)|None}} => println!("no number"),',
        '        }',
        '        close(f);',
      ],
      free: [[3, 4]],
      after: '    }\n}\n',
      out: '7\nclosed\nno number\nclosed\n',
    },
  },
  makes: {
    save: {
      idiom: '`fs::write("list.txt", words.join("\\n"))` does it in one call.',
      starter: prog`
use std::fs::File;
use std::io::{self, BufRead, BufReader, Write};

fn main() -> io::Result<()> {
    let text = io::read_to_string(io::stdin())?;
    {
        let mut f = File::create("list.txt")?;
        for word in text.split_whitespace().skip(1) {
            // write the word, on a line of its own
            write!(f, "{}", &word[..0])?;
        }
    }

    let f = File::open("list.txt")?;
    for (i, line) in BufReader::new(f).lines().enumerate() {
        println!("{} {}", i + 1, line?);
    }
    Ok(())
}
`,
    },
    total: {
      idiom: '`line.split_once(\' \')` gives Some of two parts, or None for an empty line.',
      starter: prog`
use std::fs::{self, File};
use std::io::{self, BufRead, BufReader};

fn main() -> io::Result<()> {
    fs::write("prices.txt", io::read_to_string(io::stdin())?)?;

    let mut items = 0;
    let mut total = 0;
    let f = File::open("prices.txt")?;
    for line in BufReader::new(f).lines() {
        let line = line?;
        // an empty line, or an item such as "tea 20"
        items += line.len();
        total += 0;
    }
    println!("{items} {total}");
    Ok(())
}
`,
    },
    sum: {
      idiom: 'In real programs leave the closing to the end of the block.',
      starter: prog`
use std::error::Error;
use std::fs::{self, File};
use std::io::{self, BufRead, BufReader};

fn close(f: File) {
    drop(f);
    println!("closed");
}

fn total_of(f: &File) -> Result<i32, Box<dyn Error>> {
    let mut total = 0;
    for line in BufReader::new(f).lines() {
        total += line?.parse::<i32>()?;
    }
    Ok(total)
}

fn main() -> io::Result<()> {
    fs::write("marks.txt", io::read_to_string(io::stdin())?)?;

    let f = File::open("marks.txt")?;
    match total_of(&f) {
        Ok(total) => println!("{total}"),
        Err(_) => {
            println!("bad line");
            return Ok(());      // what about close?
        }
    }
    close(f);
    Ok(())
}
`,
    },
    best: {
      idiom: '`fs::write` replaces the whole file in one call.',
      starter: prog`
use std::fs;
use std::io;

fn main() -> io::Result<()> {
    let input = io::read_to_string(io::stdin())?;
    let mut words = input.split_whitespace();
    let old = words.next().unwrap();        // "none", or what best.txt holds
    let score: i32 = words.next().unwrap().parse().unwrap();
    if old == "none" {
        let _ = fs::remove_file("best.txt");
    } else {
        fs::write("best.txt", format!("{old}\n"))?;
    }

    // read best.txt if it exists, and save score if it is better
    let _ = score;              // delete this line when you use score

    match fs::read_to_string("best.txt") {
        Ok(text) => print!("{text}"),
        Err(_) => println!("no file"),
    }
    Ok(())
}
`,
    },
  },
}
export default pack
