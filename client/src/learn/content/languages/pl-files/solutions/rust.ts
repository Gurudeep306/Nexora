import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  save: prog`
use std::fs::File;
use std::io::{self, BufRead, BufReader, Write};

fn main() -> io::Result<()> {
    let text = io::read_to_string(io::stdin())?;
    {
        let mut f = File::create("list.txt")?;
        for word in text.split_whitespace().skip(1) {
            writeln!(f, "{word}")?;
        }
    }

    let f = File::open("list.txt")?;
    for (i, line) in BufReader::new(f).lines().enumerate() {
        println!("{} {}", i + 1, line?);
    }
    Ok(())
}
`,
  total: prog`
use std::fs::{self, File};
use std::io::{self, BufRead, BufReader};

fn main() -> io::Result<()> {
    fs::write("prices.txt", io::read_to_string(io::stdin())?)?;

    let mut items = 0;
    let mut total = 0;
    let f = File::open("prices.txt")?;
    for line in BufReader::new(f).lines() {
        let line = line?;
        if line.is_empty() {
            continue;
        }
        items += 1;
        total += line.split(' ').nth(1).unwrap().parse::<i32>().unwrap();
    }
    println!("{items} {total}");
    Ok(())
}
`,
  sum: prog`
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
        Err(_) => println!("bad line"),
    }
    close(f);
    Ok(())
}
`,
  best: prog`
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

    let best: i32 = match fs::read_to_string("best.txt") {
        Ok(text) => text.trim().parse().unwrap(),
        Err(_) => -1,                       // lower than any score
    };
    if score > best {
        fs::write("best.txt", format!("{score}\n"))?;
    }

    match fs::read_to_string("best.txt") {
        Ok(text) => print!("{text}"),
        Err(_) => println!("no file"),
    }
    Ok(())
}
`,
}
export default solutions
