import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'on-top': prog`
use std::fs;

fn main() {
    // This part reads the new message, and puts the rest into news.txt.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (fresh, rest) = text.split_once('\n').unwrap();
    fs::write("news.txt", rest).unwrap();

    let old = fs::read_to_string("news.txt").unwrap();
    fs::write("news.txt", format!("{fresh}\n{old}")).unwrap();

    // This part prints the file, with line numbers.
    for (i, line) in fs::read_to_string("news.txt").unwrap().lines().enumerate() {
        println!("{} {line}", i + 1);
    }
}
`,
  settings: prog`
use std::fs;

fn main() {
    // This part reads the name, and puts the rest into settings.txt.
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let (name, rest) = input.split_once('\n').unwrap();
    fs::write("settings.txt", rest).unwrap();

    let text = fs::read_to_string("settings.txt").unwrap();
    let start = format!("{name}=");
    let mut value = "not set";
    for line in text.lines() {
        if let Some(after) = line.strip_prefix(&start) {
            value = after;
        }
    }
    println!("{value}");
}
`,
  unpaid: prog`
use std::collections::HashSet;
use std::fs;

fn main() {
    // This part puts the words of each input line into a file, one on each line.
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = input.lines();
    fs::write("class.txt", lines.next().unwrap().replace(' ', "\n")).unwrap();
    fs::write("paid.txt", lines.next().unwrap().replace(' ', "\n")).unwrap();

    let done = fs::read_to_string("paid.txt").unwrap();
    let paid: HashSet<&str> = done.lines().collect();

    let mut missing = 0;
    for name in fs::read_to_string("class.txt").unwrap().lines() {
        if !paid.contains(name) {
            println!("{name}");
            missing += 1;
        }
    }
    if missing == 0 {
        println!("all paid");
    }
}
`,
  chat: prog`
use std::fs;

fn main() {
    // This part puts the input into chat.txt.
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    fs::write("chat.txt", input).unwrap();

    let text = fs::read_to_string("chat.txt").unwrap();
    let mut best = "nobody";
    let mut most = 0;
    let mut name = "";
    let mut count = 0;
    for line in text.lines() {
        if let Some((before, _)) = line.split_once(": ") {
            name = before;
            count = 0;
        }
        count += 1;
        if count > most {
            most = count;
            best = name;
        }
    }
    println!("{best} {most}");
}
`,
}
export default solutions
