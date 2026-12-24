import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    initials: {
      starter: prog`
fn main() {
    // This part reads first and last.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let first = parts.next().unwrap();
    let last = parts.next().unwrap();

    // your code here
}
`,
      idiom: '`[0..1]` counts bytes. For names in any script, ask `first.chars().next()`.',
    },
    seat: {
      starter: prog`
fn main() {
    // This part reads row and seat.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let row: u8 = parts.next().unwrap().parse().unwrap();
    let seat: u8 = parts.next().unwrap().parse().unwrap();

    // your code here
}
`,
      idiom: "`char::from(b'A' + row - 1)` is the same step, spelled out.",
    },
    'check-digit': {
      starter: prog`
fn main() {
    // This part reads code.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let code = text.trim();

    // your code here
}
`,
      idiom: 'With `chars()` it is `c.to_digit(10)`, which also notices a character that is no digit.',
    },
    hidden: {
      starter: prog`
fn main() {
    // This part reads code.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let code = text.trim();

    // your code here
}
`,
      idiom: '`[..2]` is the start up to position 2, `[n - 2..]` all from there to the end.',
    },
  },
}
export default pack
