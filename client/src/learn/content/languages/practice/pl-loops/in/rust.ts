import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    'digits-back': {
      starter: prog`
fn main() {
    // This part reads n.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut n: i32 = text.trim().parse().unwrap();

    // your code here
}
`,
      idiom: '`loop { …; if n == 0 { break; } }` tests at the end, so the two lines are written once.',
    },
    rain: {
      starter: prog`
fn main() {
    // This part reads rain.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let rain: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    // your code here
}
`,
      idiom: '`rain.iter().sum()` is the total, and `filter(…).count()` finds the wet days.',
    },
    over: {
      starter: prog`
fn main() {
    // This part reads balls.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let balls: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    // your code here
}
`,
      idiom: 'A number that means something else, like -1 here, is called a sentinel. Test for it first.',
    },
    'runner-up': {
      starter: prog`
fn main() {
    // This part reads scores.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let scores: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    // your code here
}
`,
      idiom: '`scores.iter().filter(|&&s| s < highest).max()` gives an `Option`: found or `None`.',
    },
  },
}
export default pack
