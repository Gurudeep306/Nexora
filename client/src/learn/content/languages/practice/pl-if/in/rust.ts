import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    pump: {
      starter: prog`
fn main() {
    // This part reads level.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let level: i32 = text.trim().parse().unwrap();

    // your code here
}
`,
      idiom: 'Two borders instead of one keep a pump from switching on and off all day.',
    },
    month: {
      starter: prog`
fn main() {
    // This part reads month.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let month: i32 = text.trim().parse().unwrap();

    // your code here
}
`,
      idiom: 'A `match` can group them: `4 | 6 | 9 | 11 => 30`.',
    },
    'last-bus': {
      starter: prog`
fn main() {
    // This part reads hour and minute.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let hour: i32 = parts.next().unwrap().parse().unwrap();
    let minute: i32 = parts.next().unwrap().parse().unwrap();

    // your code here
}
`,
      idiom: 'Do the sum once, give it a name, then ask about it. That beats a chain of hours and minutes.',
    },
    'ride-home': {
      starter: prog`
fn main() {
    // This part reads km.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let km: i32 = text.trim().parse().unwrap();

    // your code here
}
`,
      idiom: '`50 + 12 * (km - 4).max(0)` works out the taxi without an `if`.',
    },
  },
}
export default pack
