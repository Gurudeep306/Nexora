import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    station: {
      starter: prog`
fn main() {
    // This part reads the line s.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let s = text.trim_end();

    println!("{s}"); // your code here
}
`,
      idiom: "`split_once` hands back both halves or `None`, so a missing bracket can't be forgotten.",
    },
    surname: {
      starter: prog`
fn main() {
    // This part reads the line s.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let s = text.trim_end();

    println!("{s}"); // your code here
}
`,
      idiom: '`match` makes you say what happens to a name without a space. Nobody can be forgotten.',
    },
    playlist: {
      starter: prog`
fn main() {
    // This part reads the songs.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let songs: Vec<&str> = text.split_whitespace().collect();

    println!("{}", songs[0]); // your code here
}
`,
      idiom: '`{:02}` means: at least two digits, filled up with a 0.',
    },
    lakhs: {
      starter: prog`
fn main() {
    // This part reads the number as a text.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let digits = text.trim_end();

    println!("{digits}"); // your code here
}
`,
      idiom: '`push` adds one character at the end of a `String`, `push_str` a whole text.',
    },
  },
}
export default pack
