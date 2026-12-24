import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const MAIN = 'fn main() -> io::Result<()> {\n'
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/ {4}Ok\(\(\)\)\n}\n$/, () => lines + '    Ok(())\n}\n')
const read = prog`
use std::io;

fn main() -> io::Result<()> {
    let input = io::read_to_string(io::stdin())?;
    let mut words = input.split_whitespace();
    let month = words.next().unwrap();
    let count: usize = words.next().unwrap().parse().unwrap();
    let mut good = Vec::new();
    for i in 1..=count {
        let name = words.next().unwrap();
        match words.next().unwrap().parse::<i32>() {
            Ok(amount) => good.push(format!("{name} {amount}")),
            Err(_) => println!("Line {i}: not a number"),
        }
    }
    println!("Good lines: {}", good.len());
    Ok(())
}
`
const check = swap(
  read,
  [MAIN, `fn to_amount(text: &str) -> Result<i32, String> {
    match text.parse::<i32>() {
        Err(_) => Err("not a number".to_string()),
        Ok(amount) if amount <= 0 => Err("not above 0".to_string()),
        Ok(amount) => Ok(amount),
    }
}

${MAIN}`],
  ['match words.next().unwrap().parse::<i32>() {', 'match to_amount(words.next().unwrap()) {'],
  ['Err(_) => println!("Line {i}: not a number")', 'Err(reason) => println!("Line {i}: {reason}")'],
)
const save = more(swap(check, ['use std::io;\n', 'use std::fs::File;\nuse std::io::{self, BufRead, BufReader, Write};\n']), String.raw`
    let path = format!("{month}.txt");
    {
        let mut f = File::create(&path)?;
        for line in &good {
            writeln!(f, "{line}")?;
        }
    }

    let mut lines = 0;
    let mut total = 0;
    for line in BufReader::new(File::open(&path)?).lines() {
        lines += 1;
        total += line?.split(' ').nth(1).unwrap().parse::<i32>().unwrap();
    }
    println!("{path}: lines {lines}, sum {total}");
`)
const find = more(
  swap(save, [MAIN, `fn most(month: &str) -> io::Result<String> {
    let mut best_name = "nobody".to_string();
    let mut best = 0;
    for line in BufReader::new(File::open(format!("{month}.txt"))?).lines() {
        let line = line?;
        let (name, amount) = line.split_once(' ').unwrap();
        let amount: i32 = amount.parse().unwrap();
        if amount > best {
            best_name = name.to_string();
            best = amount;
        }
    }
    Ok(format!("most from {best_name}, {best}"))
}

${MAIN}`]),
  `
    let wanted = words.next().unwrap();
    match most(wanted) {
        Ok(answer) => println!("{wanted}: {answer}"),
        Err(e) if e.kind() == io::ErrorKind::NotFound => println!("{wanted}: no file"),
        Err(e) => return Err(e),
    }
`,
)

const solutions: PackSolutions = {
  // The month is not needed yet, and the compiler says so about a name without the underscore.
  read: swap(read, ['let month', 'let _month']),
  check: swap(check, ['let month', 'let _month']),
  save,
  find,
  second: prog`
fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut best = 0;
    let mut second = 0;
    for word in input.split_whitespace() {
        let mark: i32 = word.parse().unwrap();
        if mark > best {
            second = best;
            best = mark;
        } else if mark < best && mark > second {
            second = mark;
        }
    }
    println!("{second}");
}
`,
  warmest: prog`
use std::fs::{self, File};
use std::io::{self, BufRead, BufReader};

fn main() -> io::Result<()> {
    fs::write("room.txt", io::read_to_string(io::stdin())?)?;

    let mut readings: Vec<i32> = Vec::new();
    let mut errors = 0;
    for line in BufReader::new(File::open("room.txt")?).lines() {
        let line = line?;
        if line.is_empty() {
            continue;
        }
        match line.parse() {
            Ok(n) => readings.push(n),
            Err(_) => errors += 1,
        }
    }
    match readings.iter().max() {
        Some(warmest) => println!("{warmest} {errors}"),
        None => println!("no readings"),
    }
    Ok(())
}
`,
}
export default solutions
