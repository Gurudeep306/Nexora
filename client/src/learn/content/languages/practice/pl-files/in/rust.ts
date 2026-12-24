import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    'on-top': {
      starter: prog`
use std::fs;

fn main() {
    // This part reads the new message, and puts the rest into news.txt.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let (fresh, rest) = text.split_once('\n').unwrap();
    fs::write("news.txt", rest).unwrap();

    // your code here
    println!("new: {fresh}");

    // This part prints the file, with line numbers.
    for (i, line) in fs::read_to_string("news.txt").unwrap().lines().enumerate() {
        println!("{} {line}", i + 1);
    }
}
`,
      idiom: '`fs::write` always starts from empty. To add at the end, there is `OpenOptions::new().append(true)`.',
    },
    settings: {
      starter: prog`
use std::fs;

fn main() {
    // This part reads the name, and puts the rest into settings.txt.
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let (name, rest) = input.split_once('\n').unwrap();
    fs::write("settings.txt", rest).unwrap();

    let value = "not set"; // your code here
    println!("{value}");
}
`,
      idiom: '`value` only points into `text`. No copy is made, and the compiler makes sure that `text` stays alive.',
    },
    unpaid: {
      starter: prog`
use std::fs;

fn main() {
    // This part puts the words of each input line into a file, one on each line.
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = input.lines();
    fs::write("class.txt", lines.next().unwrap().replace(' ', "\n")).unwrap();
    fs::write("paid.txt", lines.next().unwrap().replace(' ', "\n")).unwrap();

    // your code here
}
`,
      idiom: 'The set only points into `done`. So `done` has to live as long as the set does.',
    },
    chat: {
      starter: prog`
use std::fs;

fn main() {
    // This part puts the input into chat.txt.
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    fs::write("chat.txt", input).unwrap();

    let best = "nobody";
    let most = 0; // your code here
    println!("{best} {most}");
}
`,
      idiom: 'For a very large file, `BufReader::new(file).lines()` gives one line at a time.',
    },
  },
}
export default pack
