import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    'number-rows': {
      starter: prog`
fn main() {
    // This part reads n.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: i32 = text.trim().parse().unwrap();

    // your code here
}
`,
      idiom: 'Text can repeat itself: `r.to_string().repeat(r)`, with `r` as a `usize`.',
    },
    cross: {
      starter: prog`
fn main() {
    // This part reads n.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: i32 = text.trim().parse().unwrap();

    // your code here
}
`,
      idiom: 'Counting from 0, the second diagonal is `r + c == n - 1`. Check a corner by hand and you know which.',
    },
    bars: {
      starter: prog`
fn main() {
    // This part reads sold.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let sold: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    // your code here
}
`,
      idiom: '`"*".repeat(books as usize)` takes the place of the inner loop.',
    },
    calendar: {
      starter: prog`
fn main() {
    // This part reads first and days.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let first: i32 = parts.next().unwrap().parse().unwrap();
    let days: i32 = parts.next().unwrap().parse().unwrap();

    // your code here
}
`,
      idiom: '`" ".repeat(3 * (first - 1))` makes all the empty places at once, with a `usize`.',
    },
  },
}
export default pack
