import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'rust',
  starter: prog`
use std::io;

fn main() -> io::Result<()> {
    let input = io::read_to_string(io::stdin())?;
    let mut words = input.split_whitespace();
    let _month = words.next().unwrap();
    let count: usize = words.next().unwrap().parse().unwrap();
    let good = 0;
    for _i in 1..=count {
        let _name = words.next().unwrap();
        let _text = words.next().unwrap();
    }
    println!("Good lines: {good}");
    Ok(())
}
`,
  idioms: {
    read: '`match` on the `Result`: `Ok(amount)` and `Err(_)` each get their own line.',
    check: '`Result<i32, String>`: an amount, or else the reason as a text.',
    save: 'The file closes itself at the brace where its variable ends. `?` hands every error on.',
    find: '`e.kind() == io::ErrorKind::NotFound` asks for this one reason.',
    second: 'Sorting would do it too. Finding a mistake is another skill.',
    warmest: '`max()` gives an `Option`: `None` if there is no reading at all.',
  },
  tasks: {
    second: { starter: prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut best = 0;
    let mut second = 0;
    for word in input.split_whitespace() {
        let mark: i32 = word.parse().unwrap();
        if mark > best {
            best = mark;
        } else if mark > second {
            second = mark;
        }
    }
    println!("{second}");
}
` },
    warmest: { starter: prog`
use std::fs::{self, File};
use std::io::{self, BufRead, BufReader};

fn main() -> io::Result<()> {
    fs::write("room.txt", io::read_to_string(io::stdin())?)?;

    for line in BufReader::new(File::open("room.txt")?).lines() {
        println!("{}", line?);
    }
    Ok(())
}
` },
  },
  questions: {
    way: { top: 'fn work(n: i32) -> Result<(), String> {\n    print!("1 ");\n    if n < 0 {\n        return Err("below 0".to_string());\n    }\n    print!("2 ");\n    Ok(())\n}', code: 'if work({=n}).is_err() {\n    print!("3 ");\n}\nprintln!("4");' },
    modes: { top: 'use std::fs;\nuse std::io::Write;', code: 'fs::write("list.txt", "{=a}\\n").unwrap();\nfs::write("list.txt", "{=b}\\n").unwrap();\nlet mut f = fs::File::options().append(true).open("list.txt").unwrap();\nwriteln!(f, "{=c}").unwrap();\n\nprint!("{}", fs::read_to_string("list.txt").unwrap());' },
    trace: { code: 'let xs = [{=a}, {=b}, {=c}, {=d}];\nlet mut best = xs[0];\nfor x in xs {\n    if x > best {\n        best = x;\n    }\n    print!("{best} ");\n}' },
    menu: { top: 'fn price(item: &str) -> Result<i32, String> {\n    match item {\n        "tea" => Ok(20),\n        "milk" => Ok(30),\n        _ => Err("not on the menu".to_string()),\n    }\n}\n\nfn total(items: &[&str]) -> Result<i32, String> {\n    let mut result = 0;\n    for item in items {\n        result += price(item)?;\n    }\n    Ok(result)\n}', code: 'match total(&["tea", "{=x}", "milk"]) {\n    Ok(t) => println!("{t}"),\n    Err(_) => println!("no bill"),\n}' },
    warmer: { code: 'let xs = [{=a}, {=b}, {=c}, {=d}];\nlet mut warmer = 0;\nfor i in 1..xs.len() {\n    if xs[i] > xs[0] {\n        warmer += 1;\n    }\n}\nprintln!("{warmer}");', line: 4, fix: '    if xs[i] > xs[i - 1] {', why: 'Every day is compared with the first one. The day before it is at place `i - 1`.' },
    blank: { top: 'use std::fs;', code: 'fs::write("list.txt", "{=text}").unwrap();\n\nlet mut number = 0;\nfor line in fs::read_to_string("list.txt").unwrap().lines() {\n    number += 1;\n    if line.is_empty() {\n        continue;\n    }\n    print!("{number} ");\n}' },
    refuse: { top: 'fn take(balance: &mut i32, n: i32) -> Result<(), String> {\n    if n > *balance {\n        return Err("refused".to_string());\n    }\n    *balance -= n;\n    Ok(())\n}', code: 'let mut balance = {=b};\nif let Err(e) = take(&mut balance, -5) {\n    print!("{e} ");\n}\nprintln!("{balance}");', line: 2, fix: '    if n <= 0 || n > *balance {', why: '−5 is not more than the balance, so it gets through. Taking −5 away even adds 5.' },
    missing: { top: 'use std::fs;', code: 'fs::write("best.txt", "70").unwrap();\n\nlet best = match fs::read_to_string("{=f}") {\n    Ok(text) => text.parse().unwrap(),\n    Err(_) => 5,\n};\nprintln!("{best}");' },
    hidden: { code: 'let words = ["{=a}", "x", "{=b}"];\nlet mut total = 0;\nfor word in words {\n    total += word.parse::<i32>().unwrap_or(0);\n}\nprintln!("{}", total / 3);' },
  },
}
export default pack
