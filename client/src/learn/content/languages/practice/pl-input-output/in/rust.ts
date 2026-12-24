import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    'price-tag': {
      starter: prog`
fn main() {
    let mut item = String::new();
    std::io::stdin().read_line(&mut item).unwrap();

    // your code here
}
`,
      idiom: '`read_line` keeps the line end, so `trim()` comes with almost every read.',
    },
    date: {
      starter: prog`
fn main() {
    // your code here
}
`,
      idiom: '`parts.join("/")` puts a slash between all pieces.',
    },
    plates: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();

    // your code here: text.lines() gives the lines one by one
    println!("{}", text);
}
`,
      idiom: "`text.split_once('\\n')` cuts off the first line in one step.",
    },
    tickets: {
      starter: prog`
fn main() {
    // your code here
}
`,
      idiom: '`text.lines()` drops the line ends, so nothing is left behind.',
    },
  },
}
export default pack
