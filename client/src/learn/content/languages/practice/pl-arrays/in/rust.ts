import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    hills: {
      starter: prog`
fn main() {
    // This part reads road.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let road: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    let hills = 0; // your code here
    println!("{hills}");
}
`,
      idiom: '`road.windows(3)` hands out three neighbours at a time, with no positions to get wrong.',
    },
    'slot-in': {
      starter: prog`
fn main() {
    // This part reads child and line.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let child: i32 = words.next().unwrap().parse().unwrap();
    let mut line: Vec<i32> = words.map(|word| word.parse().unwrap()).collect();

    // your code here
    for height in &line {
        print!("{height} ");
    }
    println!();
}
`,
      idiom: '`line.partition_point(|&x| x <= child)` finds the place in a sorted list, by halving.',
    },
    counter: {
      starter: prog`
fn main() {
    // This part reads digits.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut digits: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    // your code here
    for digit in &digits {
        print!("{digit} ");
    }
    println!();
}
`,
      idiom: "A `usize` can't go below 0. So `i` counts the digits left, and `i - 1` is the last one.",
    },
    'fair-cut': {
      starter: prog`
fn main() {
    // This part reads pieces.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let pieces: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    let cut = 0; // your code here
    if cut > 0 {
        println!("{cut}");
    } else {
        println!("none");
    }
}
`,
      idiom: '"Maybe there is one" is usually an `Option`: `Some(cut)` or `None`, instead of a 0 with a meaning.',
    },
  },
}
export default pack
